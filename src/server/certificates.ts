import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import type { DB } from "@/lib/db/types";
import { farms, siteCertificates, sites, species, tanks, warehouses } from "@/lib/db/schema";
import { writeAudit } from "./audit";
import { assertCanEditDeclaration } from "./declarations";
import { fail } from "./errors";
import type { Actor } from "./types";

/**
 * Nạp Giấy xác nhận cơ sở nuôi kèm danh sách dòng bể (E5-02). Đây là đường DUY NHẤT ghi mã số nhận diện,
 * đối tượng nuôi đăng ký và giấy của bể (importTanks / sửa bể thường không ghi được các cột này).
 */

/** Lý do lỗi theo dòng (mỗi lý do một mã riêng để màn hình nêu đúng nguyên nhân). */
export type CertRowReason =
  | "missing_farm_name" | "missing_tank_name"
  | "bad_ident_format"        // mã số không đúng mẫu sáu đoạn
  | "unknown_species_code"    // đoạn 5 không có trong danh mục loài
  | "bad_area"                // thiếu / sai / ngoài giới hạn diện tích
  | "duplicate_ident_in_file" // mã số lặp trong cùng tệp
  | "ident_taken"             // mã số đã thuộc bể của giấy khác
  | "tank_other_farm"         // mã số đã thuộc bể ở trại khác
  | "farm_other_site"         // trại đã thuộc cơ sở khác
  | "code_conflict"           // mã nội bộ sinh ra trùng bể khác
  | "farm_code_conflict";     // hai tên trại khác nhau trong tệp sinh cùng mã trại
export type CertImportError = { row: number; ident?: string; reason: CertRowReason };

export interface CertTankRow { farmName: string; tankName: string; identCode: string; areaM2?: string | number | null; address?: string | null }

/** AA-BBBBB-CCCCCC-D-XXnn-NNN (ví dụ 99-99999-999999-9-II17-001, số mẫu). Chỉ kiểm định dạng; chỉ diễn giải đoạn 5. */
const IDENT_RE = /^(\d{2})-(\d{5})-(\d{6})-(\d)-([IVX]{1,4}\d{2})-(\d{3})$/;
const MAX_AREA_M2 = 1e7;
const MAX_ROWS = 5000;

const isoDate = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày cấp phải dạng YYYY-MM-DD")
  .refine((s) => { const d = new Date(`${s}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; }, "Ngày cấp không hợp lệ");

export const certInput = z.object({
  siteId: z.number().int().positive(),
  certNo: z.string().trim().min(1, "Nhập số giấy").max(60),
  issueNo: z.number().int().min(1, "Lần cấp từ 1").max(999).default(1),
  issuedOn: isoDate,
  issuer: z.string().trim().min(1, "Nhập cơ quan cấp").max(200),
  /** Giấy đang hiệu lực của cùng cơ sở mà giấy này thay thế; trống = không thay thế (E5-06). */
  replacesCertId: z.number().int().positive().optional(),
});
export type CertInput = z.input<typeof certInput>;

const stripVi = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d");

/** Mã trại từ tên trên giấy: chữ cái đầu mỗi từ, giữ nguyên số ("Trại 1" → "T1"). Rỗng nếu tên không có chữ/số. */
export const farmCodeFromName = (name: string) =>
  stripVi(name).toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean).map((w) => (/^\d+$/.test(w) ? w : w[0])).join("").slice(0, 16);

/** Tên chuẩn hoá để so hai tên trại: bỏ dấu, chữ hoa, gộp khoảng trắng. */
const normName = (s: string) => stripVi(s).toUpperCase().replace(/\s+/g, " ").trim();

/**
 * Mã bể nội bộ: mã trại + "-B" + số bể hai chữ số. Số bể lấy từ tên bể trên giấy SAU KHI bỏ phần trùng tên trại
 * ("Trại 2 – Bể 7" → 7, "Bể 1 – Trại 1" → 1); không có số thì lấy từ đoạn cuối của mã số.
 */
const tankCodeOf = (farmCode: string, farmName: string, tankName: string, ident: string) => {
  const rest = normName(tankName).split(normName(farmName)).join(" ");
  const n = Number(/\d+/.exec(rest)?.[0] ?? ident.slice(-3));
  return `${farmCode}-B${String(n).padStart(2, "0")}`;
};

function parseArea(v: unknown): number | undefined {
  if (v === undefined || v === null || String(v).trim() === "") return undefined;
  const n = typeof v === "number" ? v : Number(String(v).trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 && n <= MAX_AREA_M2 ? n : undefined;
}
const text = (v: unknown, max: number) => { const s = v == null ? "" : String(v).trim(); return s ? s.slice(0, max) : null; };

export async function importCertificate(db: DB, actor: Actor, header: CertInput, rows: CertTankRow[]) {
  assertCanEditDeclaration(actor, "sites");
  const h = certInput.safeParse(header);
  if (!h.success) fail("invalid_input", h.error.issues[0]?.message ?? "Thông tin giấy không hợp lệ");
  const v = h.data!;
  if (!Array.isArray(rows) || rows.length === 0) fail("invalid_input", "Giấy chưa có dòng bể nào");
  if (rows.length > MAX_ROWS) fail("invalid_input", `Tối đa ${MAX_ROWS} dòng mỗi lần nạp`);

  return db.transaction(async (tx) => {
    const [site] = await tx.select({ id: sites.id }).from(sites).where(eq(sites.id, v.siteId));
    if (!site) fail("not_found", "Không tìm thấy cơ sở");
    const [cert] = await tx.select().from(siteCertificates).where(and(eq(siteCertificates.certNo, v.certNo), eq(siteCertificates.issuer, v.issuer)));
    if (cert && cert.siteId !== v.siteId) fail("duplicate_code", `Giấy ${v.certNo} của ${v.issuer} đã thuộc cơ sở khác`);
    if (cert && cert.status !== "active") fail("invalid_input", `Giấy ${v.certNo} đã bị thay thế, không nạp thêm`);

    // Thay thế giấy cũ: kiểm giấy cũ trước mọi ghi; mọi lỗi ở đây là `fail` nên transaction không để lại gì.
    // Cơ sở khác dùng `invalid_input` (cùng mã với giấy đã bị thay thế; không lộ giấy của cơ sở khác là có tồn tại).
    let old: typeof siteCertificates.$inferSelect | undefined;
    if (v.replacesCertId !== undefined) {
      [old] = await tx.select().from(siteCertificates).where(eq(siteCertificates.id, v.replacesCertId));
      if (!old) fail("not_found", "Không tìm thấy giấy cần thay thế");
      if (old!.siteId !== v.siteId) fail("invalid_input", "Giấy cần thay thế không thuộc cơ sở này");
      if (old!.status !== "active") fail("invalid_input", "Giấy cần thay thế đã bị thay thế");
      if (cert && cert.id === old!.id) fail("invalid_input", "Giấy không thể thay thế chính nó");
      if (cert && cert.replacesCertId != null && cert.replacesCertId !== old!.id) fail("invalid_input", "Giấy này đã thay thế một giấy khác");
    }

    const speciesByCode = new Map((await tx.select({ id: species.id, catalogCode: species.catalogCode }).from(species)).flatMap((s) => (s.catalogCode ? [[s.catalogCode, s.id] as const] : [])));
    const farmByCode = new Map((await tx.select().from(farms)).map((f) => [f.code, f]));
    const idents = rows.map((r) => String(r?.identCode ?? "").trim().toUpperCase()).filter((s) => IDENT_RE.test(s));
    const byIdent = new Map((idents.length ? await tx.select().from(tanks).where(inArray(tanks.identCode, idents)) : []).map((t) => [t.identCode!, t]));
    const takenCodes = new Set((await tx.select({ code: tanks.code }).from(tanks)).map((t) => t.code));

    const errors: CertImportError[] = [];
    const seenIdent = new Set<string>();
    const seenCode = new Set<string>();
    const farmNameByCode = new Map<string, string>(); // mã trại → tên chuẩn hoá của dòng hợp lệ đầu tiên trong tệp
    const ok: { farmName: string; farmCode: string; tankName: string; ident: string; speciesId: number; area: number; address: string | null; existing?: typeof tanks.$inferSelect; code: string }[] = [];
    rows.forEach((r, i) => {
      const row = i + 1;
      const ident = String(r?.identCode ?? "").trim().toUpperCase();
      const bad = (reason: CertRowReason) => { errors.push({ row, ident: ident.slice(0, 80) || undefined, reason }); };
      const farmName = text(r?.farmName, 80);
      const farmCode = farmName ? farmCodeFromName(farmName) : "";
      if (!farmName || !farmCode) return bad("missing_farm_name");
      const tankName = text(r?.tankName, 120);
      if (!tankName) return bad("missing_tank_name");
      const m = IDENT_RE.exec(ident);
      if (!m) return bad("bad_ident_format");
      const speciesId = speciesByCode.get(m[5]);
      if (!speciesId) return bad("unknown_species_code");
      const area = parseArea(r.areaM2);
      if (area === undefined) return bad("bad_area");
      if (seenIdent.has(ident)) return bad("duplicate_ident_in_file");
      const existing = byIdent.get(ident);
      if (existing && existing.certId !== cert?.id && existing.certId !== old?.id) return bad("ident_taken");
      const farm = farmByCode.get(farmCode);
      if (farm?.siteId != null && farm.siteId !== v.siteId) return bad("farm_other_site");
      if (existing && existing.farmId !== farm?.id) return bad("tank_other_farm");
      // hai tên trại khác nhau trong tệp mà cùng mã → dòng đến sau báo lỗi, không gộp thầm lặng
      const seenFarm = farmNameByCode.get(farmCode);
      if (seenFarm !== undefined && seenFarm !== normName(farmName)) return bad("farm_code_conflict");
      const code = existing?.code ?? tankCodeOf(farmCode, farmName, tankName, ident);
      if (!existing && (takenCodes.has(code) || seenCode.has(code))) return bad("code_conflict");
      farmNameByCode.set(farmCode, normName(farmName));
      seenIdent.add(ident); seenCode.add(code);
      ok.push({ farmName, farmCode, tankName, ident, speciesId, area, address: text(r.address, 300), existing, code });
    });
    // Khai thay thế mà có BẤT KỲ dòng lỗi: từ chối toàn bộ, chưa ghi gì. Dòng lỗi vẫn là bể có trong giấy mới,
    // gỡ mã số vì lỗi gõ thì không phục hồi được (importCertificate là đường duy nhất ghi ident_code).
    if (!ok.length || (old && errors.length)) return { certId: null as number | null, saved: 0, createdFarms: 0, createdTanks: 0, errors };

    // ── ghi: giấy
    let certRow = cert;
    let certAction: "create" | "update" = "create";
    if (!certRow) {
      [certRow] = await tx.insert(siteCertificates).values({ ...v, replacesCertId: old?.id ?? null, createdBy: actor.id }).returning();
    } else {
      certAction = "update";
      if (certRow.issueNo !== v.issueNo || certRow.issuedOn !== v.issuedOn || (old && certRow.replacesCertId !== old.id)) {
        [certRow] = await tx.update(siteCertificates).set({ issueNo: v.issueNo, issuedOn: v.issuedOn, ...(old ? { replacesCertId: old.id } : {}) }).where(eq(siteCertificates.id, certRow.id)).returning();
      }
    }
    const certId = certRow!.id;

    // ── ghi: trại (tạo loại nuôi thương phẩm + kho trại; trại có sẵn chưa gắn cơ sở thì gắn)
    let createdFarms = 0;
    for (const o of ok) {
      const f = farmByCode.get(o.farmCode);
      if (!f) {
        const [nf] = await tx.insert(farms).values({ code: o.farmCode, name: o.farmName, kind: "grow_out", siteId: v.siteId }).returning();
        await tx.insert(warehouses).values({ code: `K-${nf.code}`, name: `Kho ${nf.name}`, farmId: nf.id });
        farmByCode.set(nf.code, nf); createdFarms++;
      } else if (f.siteId == null) {
        await tx.update(farms).set({ siteId: v.siteId }).where(eq(farms.id, f.id));
        farmByCode.set(f.code, { ...f, siteId: v.siteId });
      }
    }

    // ── ghi: bể (volumeM3 null tường minh, cột DB còn default 20)
    const fresh = ok.filter((o) => !o.existing).map((o) => ({
      farmId: farmByCode.get(o.farmCode)!.id, code: o.code, volumeM3: null, areaM2: o.area, address: o.address,
      nameOnCert: o.tankName, identCode: o.ident, registeredSpeciesId: o.speciesId, certId,
    }));
    if (fresh.length) await tx.insert(tanks).values(fresh);
    for (const o of ok) {
      if (o.existing) await tx.update(tanks).set({ areaM2: o.area, address: o.address, nameOnCert: o.tankName, registeredSpeciesId: o.speciesId, certId }).where(eq(tanks.id, o.existing.id));
    }

    // ── thay thế: giấy cũ → superseded; bể còn trỏ giấy cũ (bể chung đã chuyển sang giấy mới ở trên) bị gỡ mã số/đối tượng/giấy, bể giữ nguyên
    let unlinkedTanks = 0;
    if (old) {
      const gone = await tx.update(tanks).set({ identCode: null, registeredSpeciesId: null, certId: null }).where(eq(tanks.certId, old.id)).returning({ id: tanks.id });
      unlinkedTanks = gone.length;
      await tx.update(siteCertificates).set({ status: "superseded" }).where(eq(siteCertificates.id, old.id));
      await writeAudit(tx as unknown as DB, actor, {
        action: "update", entity: "site_certificate", entityId: old.id,
        before: { status: "active" }, after: { status: "superseded", replacedBy: certId, unlinkedTanks },
      });
    }

    await writeAudit(tx as unknown as DB, actor, {
      action: certAction, entity: "site_certificate", entityId: certId,
      after: { certNo: v.certNo, issueNo: v.issueNo, issuedOn: v.issuedOn, issuer: v.issuer, savedTanks: ok.length, createdTanks: fresh.length, createdFarms, ...(old ? { replacesCertId: old.id, unlinkedTanks } : {}) },
    });
    return { certId: certId as number | null, saved: ok.length, createdFarms, createdTanks: fresh.length, errors };
  });
}
