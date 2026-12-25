import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { auditLog, farms, siteCertificates, sites, species, tanks, users, warehouses } from "@/lib/db/schema";
import { importCertificate, farmCodeFromName, type CertTankRow } from "@/server/certificates";
import { importTanks } from "@/server/catalog";
import { seedCatalog } from "@/server/catalog-seed";
import { ROLES, type Actor } from "@/server/types";
import { makeDb } from "./helpers";

/** Bối cảnh gọn: chưa có trại nào, một cơ sở, một quản trị. */
async function lean() {
  const { db } = await makeDb();
  await seedCatalog(db);
  const [u] = await db.insert(users).values({ empCode: "AD01", name: "AD01", passwordHash: "x", role: "admin" }).returning();
  const admin: Actor = { id: u.id, empCode: "AD01", name: "AD01", role: "admin", farmIds: [] };
  const [site] = await db.insert(sites).values({ code: "CS01", orgName: "Cơ sở một" }).returning();
  const [site2] = await db.insert(sites).values({ code: "CS02", orgName: "Cơ sở hai" }).returning();
  return { db, admin, site, site2 };
}
type Lean = Awaited<ReturnType<typeof lean>>;

const HEADER = (siteId: number) => ({ siteId, certNo: "GXN-001", issueNo: 1, issuedOn: "2026-11-20", issuer: "Chi cục Thuỷ sản Khánh Hoà" });
const ROWS: CertTankRow[] = [
  { farmName: "Trại 1", tankName: "Bể 1 – Trại 1", identCode: "99-99999-999999-9-II17-001", areaM2: "12,25", address: "Ấp 1, Cam Lâm" },
  { farmName: "Trại 1", tankName: "Bể 2 – Trại 1", identCode: "99-99999-999999-9-II17-002", areaM2: 30, address: "Ấp 1, Cam Lâm" },
  { farmName: "Trại 2", tankName: "Bể 1 – Trại 2", identCode: "99-99999-999999-9-II23-001", areaM2: 45.5, address: "Ấp 2, Cam Lâm" },
];
const codeOf = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code; } };
const counts = async (w: Lean) => ({
  farms: (await w.db.select().from(farms)).length,
  tanks: (await w.db.select().from(tanks)).length,
  certs: (await w.db.select().from(siteCertificates)).length,
  audit: (await w.db.select().from(auditLog)).length,
});
const specId = async (w: Lean, catalogCode: string) => (await w.db.select().from(species).where(eq(species.catalogCode, catalogCode)))[0].id;

describe("E5-02 nạp Giấy xác nhận + danh sách bể", () => {
  it("giấy ba dòng hai trại chưa có: tạo hai trại nuôi thương phẩm gắn cơ sở, ba bể đúng mã số/diện tích/địa chỉ/tên/đối tượng đăng ký", async () => {
    const w = await lean();
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    expect(r).toMatchObject({ saved: 3, errors: [], createdFarms: 2, createdTanks: 3 });

    const fs = await w.db.select().from(farms);
    expect(fs.map((f) => [f.code, f.kind, f.siteId]).sort()).toEqual([["T1", "grow_out", w.site.id], ["T2", "grow_out", w.site.id]]);
    expect((await w.db.select().from(warehouses)).filter((k) => k.farmId !== null).map((k) => k.code).sort()).toEqual(["K-T1", "K-T2"]);

    const [cert] = await w.db.select().from(siteCertificates);
    expect(cert).toMatchObject({ siteId: w.site.id, certNo: "GXN-001", issueNo: 1, issuedOn: "2026-11-20", issuer: HEADER(1).issuer, status: "active", replacesCertId: null, createdBy: w.admin.id });
    expect(r.certId).toBe(cert.id);

    const ts = await w.db.select().from(tanks);
    const t = (ident: string) => ts.find((x) => x.identCode === ident)!;
    expect(ts).toHaveLength(3);
    expect(t(ROWS[0].identCode)).toMatchObject({ code: "T1-B01", nameOnCert: "Bể 1 – Trại 1", areaM2: 12.25, address: "Ấp 1, Cam Lâm", volumeM3: null, certId: cert.id, registeredSpeciesId: await specId(w, "II17") });
    expect(t(ROWS[1].identCode)).toMatchObject({ code: "T1-B02", areaM2: 30, registeredSpeciesId: await specId(w, "II17") });
    expect(t(ROWS[2].identCode)).toMatchObject({ code: "T2-B01", areaM2: 45.5, address: "Ấp 2, Cam Lâm", registeredSpeciesId: await specId(w, "II23") });
    const [a] = await w.db.select().from(auditLog);
    expect(a).toMatchObject({ actorId: w.admin.id, action: "create", entity: "site_certificate", entityId: String(cert.id) });
    expect(a.after).toMatchObject({ savedTanks: 3 });
  });

  it("nạp lại đúng dữ liệu lần hai: không tăng số trại, bể, giấy", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    const before = await counts(w);
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    expect(r).toMatchObject({ saved: 3, errors: [], createdFarms: 0, createdTanks: 0 });
    expect(await counts(w)).toEqual({ ...before, audit: before.audit + 1 });
  });

  it("nạp lại với diện tích/địa chỉ đổi: bể cũ được cập nhật, không sinh bể mới", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    await importCertificate(w.db, w.admin, HEADER(w.site.id), [{ ...ROWS[0], areaM2: "99,5", address: "Địa chỉ mới" }]);
    const ts = await w.db.select().from(tanks);
    expect(ts).toHaveLength(3);
    expect(ts.find((x) => x.code === "T1-B01")).toMatchObject({ areaM2: 99.5, address: "Địa chỉ mới" });
  });

  it("tệp lẫn dòng sai: từng dòng lỗi đúng số dòng + đúng lý do, dòng hợp lệ vẫn lưu", async () => {
    const w = await lean();
    const rows: CertTankRow[] = [
      { ...ROWS[0] },                                                                        // 1 ok
      { ...ROWS[1], identCode: "99-99999-999999-9-II17" },                                   // 2 sai định dạng
      { ...ROWS[1], tankName: "Bể 3 – Trại 1", identCode: ROWS[0].identCode },               // 3 trùng trong tệp
      { ...ROWS[1], tankName: "Bể 4 – Trại 1", identCode: "99-99999-999999-9-II99-004" },    // 4 mã đối tượng không có trong danh mục
      { ...ROWS[1], tankName: "Bể 5 – Trại 1", identCode: "99-99999-999999-9-II17-005", areaM2: "" }, // 5 thiếu diện tích
      { ...ROWS[1], tankName: "Bể 6 – Trại 1", identCode: "99-99999-999999-9-II17-006", areaM2: "-3" }, // 6 diện tích sai
      { ...ROWS[1], farmName: "  ", identCode: "99-99999-999999-9-II17-007" },               // 7 thiếu tên trại
      { ...ROWS[1], tankName: "", identCode: "99-99999-999999-9-II17-008" },                 // 8 thiếu tên bể
      { ...ROWS[2] },                                                                        // 9 ok
    ];
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), rows);
    expect(r.saved).toBe(2);
    expect(r.errors.map((e) => [e.row, e.reason])).toEqual([
      [2, "bad_ident_format"], [3, "duplicate_ident_in_file"], [4, "unknown_species_code"],
      [5, "bad_area"], [6, "bad_area"], [7, "missing_farm_name"], [8, "missing_tank_name"],
    ]);
    expect((await w.db.select().from(tanks)).map((t) => t.identCode).sort()).toEqual([ROWS[0].identCode, ROWS[2].identCode]);
  });

  it("mã số chặt chẽ: chuỗi tuỳ ý, thiếu/dư đoạn, chữ thường vẫn nhận (chuẩn hoá hoa)", async () => {
    const w = await lean();
    const bad = ["abc", "99-99999-999999-9-II17-0001", "99-99999-999999-92-II17-001", "99-99999-999999-9-17-001", "99-99999-999999-9-II17-001-9", "99_99999_999999_9_II17_001"];
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), [
      ...bad.map((identCode, i) => ({ ...ROWS[0], tankName: `Bể ${i + 1}`, identCode })),
      { ...ROWS[0], identCode: ROWS[0].identCode.toLowerCase() },
    ]);
    expect(r.errors.map((e) => e.reason)).toEqual(bad.map(() => "bad_ident_format"));
    expect(r.saved).toBe(1);
    expect((await w.db.select().from(tanks))[0].identCode).toBe(ROWS[0].identCode);
  });

  it("toàn dòng lỗi: không tạo giấy, trại, bể", async () => {
    const w = await lean();
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), [{ ...ROWS[0], areaM2: undefined }]);
    expect(r).toMatchObject({ saved: 0, certId: null });
    expect(r.errors).toHaveLength(1);
    expect(await counts(w)).toEqual({ farms: 0, tanks: 0, certs: 0, audit: 0 });
  });

  it("đầu vào không hợp lệ bị từ chối và không ghi gì: ngày cấp sai, thiếu số giấy, không dòng, cơ sở lạ", async () => {
    const w = await lean();
    expect(await codeOf(importCertificate(w.db, w.admin, { ...HEADER(w.site.id), issuedOn: "2026-02-30" }, ROWS))).toBe("invalid_input");
    expect(await codeOf(importCertificate(w.db, w.admin, { ...HEADER(w.site.id), issuedOn: "20/11/2026" }, ROWS))).toBe("invalid_input");
    expect(await codeOf(importCertificate(w.db, w.admin, { ...HEADER(w.site.id), certNo: " " }, ROWS))).toBe("invalid_input");
    expect(await codeOf(importCertificate(w.db, w.admin, { ...HEADER(w.site.id), issuer: "" }, ROWS))).toBe("invalid_input");
    expect(await codeOf(importCertificate(w.db, w.admin, HEADER(w.site.id), []))).toBe("invalid_input");
    expect(await codeOf(importCertificate(w.db, w.admin, HEADER(9999), ROWS))).toBe("not_found");
    expect(await counts(w)).toEqual({ farms: 0, tanks: 0, certs: 0, audit: 0 });
  });

  it("mã số đã thuộc giấy khác bị chặn (ident_taken); số giấy của cơ sở khác bị chặn; dòng khác trong tệp vẫn lưu", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    const h2 = { ...HEADER(w.site.id), certNo: "GXN-002" };
    const r = await importCertificate(w.db, w.admin, h2, [ROWS[0], { ...ROWS[0], tankName: "Bể 9 – Trại 1", identCode: "99-99999-999999-9-II17-009" }]);
    expect(r.errors).toEqual([{ row: 1, ident: ROWS[0].identCode, reason: "ident_taken" }]);
    expect(r.saved).toBe(1);
    expect(await codeOf(importCertificate(w.db, w.admin, HEADER(w.site2.id), ROWS))).toBe("duplicate_code");
    const old = (await w.db.select().from(tanks).where(eq(tanks.identCode, ROWS[0].identCode)))[0];
    expect(old.certId).not.toBe(r.certId);
  });

  it("trại đã thuộc cơ sở khác không bị đổi ngầm; trại có sẵn chưa gắn cơ sở thì được gắn, không đổi loại", async () => {
    const w = await lean();
    await w.db.insert(farms).values([{ code: "T1", name: "Trại giống 1", kind: "hatchery", siteId: w.site2.id }, { code: "T2", name: "Trại giống 2", kind: "hatchery" }]);
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    expect(r.errors).toEqual([{ row: 1, ident: ROWS[0].identCode, reason: "farm_other_site" }, { row: 2, ident: ROWS[1].identCode, reason: "farm_other_site" }]);
    expect(r.saved).toBe(1);
    const fs = await w.db.select().from(farms);
    expect(fs.find((f) => f.code === "T1")).toMatchObject({ siteId: w.site2.id, kind: "hatchery" });
    expect(fs.find((f) => f.code === "T2")).toMatchObject({ siteId: w.site.id, kind: "hatchery" });
  });

  it("mã bể nội bộ trùng bể khác: dòng bị báo code_conflict, không ghi đè", async () => {
    const w = await lean();
    const [f] = await w.db.insert(farms).values({ code: "T1", name: "Trại giống 1", kind: "hatchery" }).returning();
    await w.db.insert(tanks).values({ farmId: f.id, code: "T1-B01" });
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), [ROWS[0], ROWS[1]]);
    expect(r.errors).toEqual([{ row: 1, ident: ROWS[0].identCode, reason: "code_conflict" }]);
    expect((await w.db.select().from(tanks).where(eq(tanks.code, "T1-B01")))[0].identCode).toBeNull();
  });

  it("giấy đã bị thay thế không nhận thêm dòng", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    await w.db.update(siteCertificates).set({ status: "superseded" });
    expect(await codeOf(importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS))).toBe("invalid_input");
  });

  it("hai tên trại khác nhau cùng mã trong tệp: dòng sau báo farm_code_conflict, không gộp thầm lặng, không tạo bể cho dòng đó", async () => {
    const w = await lean();
    const rows: CertTankRow[] = [
      { ...ROWS[0], farmName: "Trại An", tankName: "Bể 1 – Trại An" },                                                  // 1 ok
      { ...ROWS[1], farmName: "Trại Ánh", tankName: "Bể 1 – Trại Ánh", identCode: "99-99999-999999-9-II17-002" },       // 2 cùng mã TA, tên khác
      { ...ROWS[1], farmName: "  trại   an ", tankName: "Bể 2 – Trại An", identCode: "99-99999-999999-9-II17-003" },    // 3 cùng tên (chuẩn hoá) → ok
      { ...ROWS[2] },                                                                                                    // 4 ok
    ];
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), rows);
    expect(r.errors).toEqual([{ row: 2, ident: rows[1].identCode, reason: "farm_code_conflict" }]);
    expect(r.saved).toBe(3);
    expect((await w.db.select().from(farms)).map((f) => f.code).sort()).toEqual(["T2", "TA"]);
    expect((await w.db.select().from(tanks)).map((t) => t.identCode).sort()).toEqual([rows[0].identCode, rows[2].identCode, rows[3].identCode].sort());
  });

  it("số bể trong mã nội bộ bỏ phần trùng tên trại: 'Trại 2 – Bể 7' → T2-B07, 'Bể 1 – Trại 1' → T1-B01; nạp lại không sinh trùng", async () => {
    const w = await lean();
    const rows: CertTankRow[] = [
      { ...ROWS[0], farmName: "Trại 2", tankName: "Trại 2 – Bể 7" },
      { ...ROWS[1], farmName: "Trại 1", tankName: "Bể 1 – Trại 1" },
    ];
    await importCertificate(w.db, w.admin, HEADER(w.site.id), rows);
    expect((await w.db.select().from(tanks)).map((t) => t.code).sort()).toEqual(["T1-B01", "T2-B07"]);
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), rows);
    expect(r).toMatchObject({ saved: 2, errors: [], createdTanks: 0 });
  });

  it("mã số sai định dạng quá dài được cắt 80 ký tự khi trả về", async () => {
    const w = await lean();
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), [{ ...ROWS[0], identCode: "x".repeat(500) }]);
    expect(r.errors[0].ident).toHaveLength(80);
  });

  it("mỗi vai trò không phải quản trị bị từ chối vì không có quyền và không ghi gì", async () => {
    const w = await lean();
    const before = await counts(w);
    const checked: string[] = [];
    for (const role of ROLES.filter((r) => r !== "admin")) {
      expect(await codeOf(importCertificate(w.db, { ...w.admin, role }, HEADER(w.site.id), ROWS))).toBe("forbidden");
      checked.push(role);
    }
    expect(checked).toHaveLength(8);
    expect(await counts(w)).toEqual(before);
    expect(before).toEqual({ farms: 0, tanks: 0, certs: 0, audit: 0 });
  });

  it("lỗi hệ thống giữa chừng: transaction hoàn tác, không còn giấy/trại/bể nào", async () => {
    const w = await lean();
    // kho K-T2 đã tồn tại → chèn kho của trại mới thứ hai vi phạm unique, sau khi giấy, trại T1 và kho K-T1 đã chèn
    await w.db.insert(warehouses).values({ code: "K-T2", name: "Kho có sẵn" });
    await expect(importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS)).rejects.toThrow();
    expect(await counts(w)).toEqual({ farms: 0, tanks: 0, certs: 0, audit: 0 });
  });
});

describe("E5-02 mã số nhận diện và đối tượng đăng ký chỉ ghi qua nạp giấy", () => {
  it("importTanks (kể cả cột lạ) và import trùng mã không đổi mã số/đối tượng/giấy của bể thuộc giấy", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    const snap = async () => (await w.db.select().from(tanks).where(eq(tanks.code, "T1-B01")))[0];
    const before = await snap();
    expect(before.identCode).toBe(ROWS[0].identCode);

    const hack = { identCode: "HACK", registeredSpeciesId: 999, certId: 999 };
    const r = await importTanks(w.db, { ...w.admin, role: "technical" }, [{ farmCode: "T1", code: "T1-B01", volumeM3: 5, ...hack } as never]);
    expect(r.errors.map((e) => e.reason)).toEqual(["duplicate_code"]);
    expect(await snap()).toEqual(before);

    const r2 = await importTanks(w.db, { ...w.admin, role: "technical" }, [{ farmCode: "T1", code: "T1-B77", volumeM3: 10, ...hack } as never]);
    expect(r2.saved).toBe(1);
    expect((await w.db.select().from(tanks).where(eq(tanks.code, "T1-B77")))[0]).toMatchObject({ identCode: null, registeredSpeciesId: null, certId: null, volumeM3: 10 });
    expect(await snap()).toEqual(before);
  });

  it("DB chặn mã số trùng (unique một phần); nhiều bể không có mã số vẫn lưu được", async () => {
    const w = await lean();
    const [f] = await w.db.insert(farms).values({ code: "T1", name: "Trại 1", kind: "grow_out" }).returning();
    await w.db.insert(tanks).values([{ farmId: f.id, code: "A1" }, { farmId: f.id, code: "A2" }, { farmId: f.id, code: "A3", identCode: "X-1" }]);
    await expect(w.db.insert(tanks).values({ farmId: f.id, code: "A4", identCode: "X-1" })).rejects.toThrow();
    expect((await w.db.select().from(tanks)).filter((t) => t.identCode === null)).toHaveLength(2);
  });
});

describe("farmCodeFromName", () => {
  it("lấy chữ cái đầu mỗi từ, giữ số, bỏ dấu tiếng Việt", () => {
    expect(farmCodeFromName("Trại 1")).toBe("T1");
    expect(farmCodeFromName("Trại Đông Nam 12")).toBe("TDN12");
    expect(farmCodeFromName(" – ")).toBe("");
  });
});
