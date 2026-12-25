import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import type { DB } from "@/lib/db/types";
import { employees, farms, materials, receipts, tanks, units, userFarms, users, warehouses } from "@/lib/db/schema";
import { assertRole } from "./access";
import { soleApproverOf } from "./approvals";
import { writeAudit } from "./audit";
import { hashPassword, normalizeEmpCode } from "./auth";
import { assertCanEditDeclaration } from "./declarations";
import { SYSTEMS, TANK_KINDS } from "./declare/defs";
import { createReceipt } from "./inventory";
import { AppError, fail } from "./errors";
import { type Actor, ROLES } from "./types";

export type ImportError = { row: number; code?: string; reason: "duplicate_code" | "invalid_row" | "unknown_farm" };

/** Tách CSV đơn giản (dấu phẩy hoặc chấm phẩy, có ngoặc kép) — file Excel lưu dạng CSV */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim().length);
  const sep = lines[0]?.includes(";") && !lines[0].includes(",") ? ";" : ",";
  for (const line of lines) {
    const cells: string[] = []; let cur = ""; let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { cells.push(cur.trim()); cur = ""; } else cur += ch;
    }
    cells.push(cur.trim());
    rows.push(cells);
  }
  return rows;
}

/** Số đo tuỳ chọn: ô trống → undefined; chấp nhận dấu phẩy thập phân ("12,25"); sai kiểu → NaN (bị zod chặn) */
const optNum = (max: number) => z.preprocess((v) => {
  if (v === undefined || v === null || String(v).trim() === "") return undefined;
  if (typeof v === "number") return v;
  return Number(String(v).trim().replace(",", "."));
}, z.number().positive().max(max).optional());
const optText = (max: number) => z.preprocess((v) => (v == null || String(v).trim() === "" ? undefined : String(v).trim()), z.string().max(max).optional());

/** Nhận mã hoặc chữ hiển thị ("pond" hoặc "Ao thương phẩm") */
const choice = (v: string | undefined, list: [string, string][], c: z.RefinementCtx) => {
  if (v === undefined) return undefined;
  const hit = list.find(([k, l]) => [k, l.toLowerCase()].includes(v.toLowerCase()));
  if (!hit) c.addIssue({ code: "custom", message: "Giá trị không có trong danh sách" });
  return hit?.[0];
};

/** Bể phải có ít nhất thể tích hoặc diện tích */
const tankRow = z.object({
  farmCode: z.string().min(1), code: z.string().min(1).max(40),
  volumeM3: optNum(10000), areaM2: optNum(1e7), address: optText(300), nameOnCert: optText(120),
  unitKind: optText(40).transform((v, c) => choice(v, TANK_KINDS.map(([k, l]) => [k, l]), c)), depthM: optNum(50), system: optText(40).transform((v, c) => choice(v, SYSTEMS, c)),
}).refine((r) => r.volumeM3 !== undefined || r.areaM2 !== undefined)
  .refine((r) => { const need = TANK_KINDS.find(([k]) => k === r.unitKind)?.[2]; return !(need === "volume" && r.volumeM3 === undefined) && !(need === "area" && r.areaM2 === undefined); });

export type TankImportRow = { farmCode: string; code: string; volumeM3?: string | number; areaM2?: string | number; address?: string; nameOnCert?: string; unitKind?: string; depthM?: string | number; system?: string };

/** AC-1, AC-25: dòng hợp lệ được lưu, dòng lỗi trả về kèm lý do. KHÔNG nhận/ghi mã số nhận diện, đối tượng đăng ký, giấy xác nhận (chỉ thao tác nạp giấy ghi) */
export async function importTanks(db: DB, actor: Actor, rows: TankImportRow[]) {
  assertCanEditDeclaration(actor, "tanks");
  const allFarms = await db.select().from(farms);
  const codes = rows.map((r) => String(r.code).trim().toUpperCase());
  const existing = new Set((await db.select({ code: tanks.code }).from(tanks).where(inArray(tanks.code, codes.length ? codes : ["~"]))).map((r) => r.code));
  const seen = new Set<string>();
  const errors: ImportError[] = [];
  const ok: (typeof tanks.$inferInsert)[] = [];
  rows.forEach((r, i) => {
    const p = tankRow.safeParse(r);
    if (!p.success) return errors.push({ row: i + 1, code: String(r.code ?? ""), reason: "invalid_row" });
    const code = p.data.code.toUpperCase();
    const farm = allFarms.find((f) => f.code.toUpperCase() === p.data.farmCode.toUpperCase());
    if (!farm) return errors.push({ row: i + 1, code, reason: "unknown_farm" });
    if (existing.has(code) || seen.has(code)) return errors.push({ row: i + 1, code, reason: "duplicate_code" });
    seen.add(code);
    // chỉ có diện tích → thể tích để trống (không rơi về mặc định 20 của DB)
    ok.push({
      farmId: farm.id, code, volumeM3: p.data.volumeM3 ?? null, areaM2: p.data.areaM2 ?? null,
      address: p.data.address ?? null, nameOnCert: p.data.nameOnCert ?? null,
      unitKind: p.data.unitKind, depthM: p.data.depthM, system: p.data.system,
    });
  });
  if (ok.length) await db.transaction(async (tx) => {
    const saved = await tx.insert(tanks).values(ok).returning();
    await writeAudit(tx as unknown as DB, actor, ...saved.map((t, i) => ({ action: "create" as const, entity: "tanks", entityId: t.id, after: ok[i] })));
  });
  return { saved: ok.length, errors };
}

const materialRow = z.object({
  code: z.string().min(1).max(40), name: z.string().min(1).max(120), unit: z.string().min(1).max(10),
  group: z.enum(["feed", "chemical", "drug", "probiotic", "other"]).default("other"),
  minStock: z.coerce.number().min(0).default(0), banned: z.union([z.boolean(), z.string()]).transform((x) => x === true || /^(1|x|true|có|co)$/i.test(String(x))).default(false),
});

export async function importMaterials(db: DB, actor: Actor, rows: Record<string, string>[]) {
  if (actor.role !== "storekeeper") fail("forbidden", "Phần này do Thủ kho soạn");
  const existing = new Set((await db.select({ code: materials.code }).from(materials)).map((r) => r.code));
  const errors: ImportError[] = []; const ok: z.output<typeof materialRow>[] = []; const seen = new Set<string>();
  rows.forEach((r, i) => {
    const p = materialRow.safeParse(r);
    if (!p.success) return errors.push({ row: i + 1, code: r.code, reason: "invalid_row" });
    const code = p.data.code.toUpperCase();
    if (existing.has(code) || seen.has(code)) return errors.push({ row: i + 1, code, reason: "duplicate_code" });
    seen.add(code); ok.push({ ...p.data, code });
  });
  if (ok.length) await db.transaction(async (tx) => {
    // đơn vị tính lạ trong tệp được thêm vào danh mục để form Vật tư chọn được
    const known = new Map((await tx.select({ code: units.code }).from(units)).map((u) => [u.code.toLowerCase(), u.code]));
    const fresh = new Map<string, { code: string; name: string }>();
    for (const m of ok) {
      const k = m.unit.toLowerCase();
      if (!known.has(k)) { known.set(k, m.unit); fresh.set(k, { code: m.unit, name: m.unit }); }
      m.unit = known.get(k)!; // "Kg" trong tệp ghi về đúng mã đã khai "kg"
    }
    const newUnits = fresh.size ? await tx.insert(units).values([...fresh.values()]).returning() : [];
    const saved = await tx.insert(materials).values(ok).returning();
    await writeAudit(tx as unknown as DB, actor,
      ...newUnits.map((u) => ({ action: "create" as const, entity: "units", entityId: u.id, after: { code: u.code, name: u.name } })),
      ...saved.map((m, i) => ({ action: "create" as const, entity: "materials", entityId: m.id, after: ok[i] })));
  });
  return { saved: ok.length, errors };
}

const OPENING_DOC = "TON-DAU-KY";
/** Import tồn đầu kỳ: mỗi kho một phiếu nhập số chứng từ TON-DAU-KY, chỉ nhập một lần để không cộng tồn hai lần */
export async function importOpeningStock(db: DB, actor: Actor, rows: Record<string, string>[]) {
  if (actor.role !== "storekeeper") fail("forbidden", "Phần này do Thủ kho soạn");
  const [whs, mats, done] = await Promise.all([
    db.select().from(warehouses), db.select().from(materials), db.select({ warehouseId: receipts.warehouseId }).from(receipts).where(eq(receipts.docNo, OPENING_DOC)),
  ]);
  const errors: { row: number; code: string; reason: string }[] = [];
  const by = new Map<number, { row: number; code: string; line: { materialId: number; qty: number; unitCost: number; supplierLot: string; expiry?: string } }[]>();
  rows.forEach((r, i) => {
    const bad = (reason: string) => { errors.push({ row: i + 1, code: r.materialCode ?? "", reason }); };
    const wh = whs.find((w) => w.active && w.code.toLowerCase() === (r.warehouseCode ?? "").trim().toLowerCase());
    const m = mats.find((x) => x.code.toLowerCase() === (r.materialCode ?? "").trim().toLowerCase());
    const qty = Number((r.qty ?? "").replace(",", ".")), unitCost = Number((r.unitCost || "0").replace(",", "."));
    if (!wh) return bad("Không có mã kho đang dùng");
    if (done.some((d) => d.warehouseId === wh.id)) return bad("Kho này đã nhập tồn đầu kỳ");
    if (!m) return bad("Không có mã vật tư");
    if (m.banned || !m.active) return bad(m.banned ? "Vật tư cấm dùng" : "Vật tư đã ngừng sử dụng");
    if (!(qty > 0) || !(unitCost >= 0)) return bad("Số lượng hoặc đơn giá sai");
    if (r.expiry && !/^\d{4}-\d{2}-\d{2}$/.test(r.expiry)) return bad("Hạn dùng cần dạng năm-tháng-ngày");
    by.set(wh.id, [...(by.get(wh.id) ?? []), { row: i + 1, code: m.code, line: { materialId: m.id, qty, unitCost, supplierLot: r.supplierLot ?? "", expiry: r.expiry || undefined } }]);
  });
  let saved = 0;
  for (const [warehouseId, list] of by) {
    try {
      await db.transaction(async (txRaw) => {
        const tx = txRaw as unknown as DB;
        // khoá kho rồi kiểm lại: bấm nạp hai lần cùng lúc không cộng tồn hai lần
        await tx.select({ id: warehouses.id }).from(warehouses).where(eq(warehouses.id, warehouseId)).for("update");
        const [again] = await tx.select({ id: receipts.id }).from(receipts).where(and(eq(receipts.warehouseId, warehouseId), eq(receipts.docNo, OPENING_DOC)));
        if (again) fail("invalid_input", "Kho này đã nhập tồn đầu kỳ");
        await createReceipt(tx, actor, { warehouseId, supplier: "Tồn đầu kỳ", docNo: OPENING_DOC, lines: list.map((x) => x.line) });
      });
      saved += list.length;
    }
    catch (e) { if (!(e instanceof AppError)) throw e; errors.push(...list.map((x) => ({ row: x.row, code: x.code, reason: (e as AppError).message }))); }
  }
  return { saved, errors: errors.sort((a, b) => a.row - b.row) };
}

export const farmInput = z.object({ code: z.string().trim().min(1).max(20), name: z.string().trim().min(1).max(80), kind: z.enum(["broodstock", "hatchery", "grow_out"]) });

export async function createFarm(db: DB, actor: Actor, input: z.input<typeof farmInput>) {
  assertRole(actor, ["admin"]);
  const v = farmInput.parse(input);
  const code = v.code.toUpperCase();
  const [dup] = await db.select().from(farms).where(eq(farms.code, code));
  if (dup) fail("duplicate_code", "Mã trại đã tồn tại");
  return db.transaction(async (tx) => {
    const [f] = await tx.insert(farms).values({ ...v, code }).returning();
    await tx.insert(warehouses).values({ code: `K-${code}`, name: `Kho ${v.name}`, farmId: f.id });
    return f;
  });
}

export const userInput = z.object({
  empCode: z.string().trim().min(2).max(20).regex(/^[A-Za-z0-9_-]+$/),
  name: z.string().trim().min(1).max(80),
  role: z.enum(ROLES),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự").max(72),
  farmIds: z.array(z.coerce.number().int().positive()).default([]),
  employeeId: z.coerce.number().int().positive().optional(),
});

export async function createUser(db: DB, actor: Actor, input: z.input<typeof userInput>) {
  assertRole(actor, ["admin"]);
  const v = userInput.parse(input);
  const empCode = normalizeEmpCode(v.empCode); // tên đăng nhập luôn lưu chữ thường (ADR 0004)
  // nợ: unique của emp_code chỉ theo đúng chữ; trùng khác hoa/thường chỉ chặn ở đây (lower()), nâng cấp: unique index lower(emp_code) ở migration kế tiếp
  const [dup] = await db.select().from(users).where(sql`lower(${users.empCode}) = ${empCode}`);
  if (dup) fail("duplicate_code", "Mã nhân viên đã tồn tại");
  if (v.employeeId) await assertFreeEmployee(db, v.employeeId);
  return db.transaction(async (tx) => {
    const [u] = await tx.insert(users).values({ empCode, employeeId: v.employeeId, name: v.name, role: v.role, passwordHash: await hashPassword(v.password) }).returning();
    if (v.farmIds.length) await tx.insert(userFarms).values(v.farmIds.map((farmId) => ({ userId: u.id, farmId })));
    await writeAudit(tx as unknown as DB, actor, { action: "create", entity: "user", entityId: u.id, after: { empCode, name: v.name, role: v.role, farmIds: v.farmIds, employeeId: v.employeeId ?? null } });
    return u;
  });
}

/** AC-52: mỗi nhân viên tối đa một tài khoản */
async function assertFreeEmployee(db: DB, employeeId: number) {
  const [e] = await db.select().from(employees).where(eq(employees.id, employeeId));
  if (!e?.active) fail("invalid_input", "Nhân viên không còn hoạt động");
  const [owner] = await db.select({ empCode: users.empCode }).from(users).where(eq(users.employeeId, employeeId));
  if (owner) fail("account_exists", `${e.name} đã có tài khoản ${owner.empCode}`);
}

/** Gắn tài khoản có sẵn vào hồ sơ nhân viên (null = gỡ) */
export async function setUserEmployee(db: DB, actor: Actor, userId: number, employeeId: number | null) {
  assertRole(actor, ["admin"]);
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u) return fail("not_found", "Không tìm thấy tài khoản");
  if (u.employeeId === employeeId) return;
  if (employeeId) await assertFreeEmployee(db, employeeId);
  if (u.employeeId) await assertNotSoleApprover(db, u.employeeId);
  await db.transaction(async (tx) => {
    await tx.update(users).set({ employeeId }).where(eq(users.id, userId));
    await writeAudit(tx as unknown as DB, actor, { action: "update", entity: "user", entityId: userId, before: { employeeId: u.employeeId }, after: { employeeId } });
  });
}

async function assertNotSoleApprover(db: DB, employeeId: number) {
  const wf = await soleApproverOf(db, employeeId);
  if (wf) fail("sole_approver", `Tài khoản này là người duyệt duy nhất còn hoạt động của “${wf}”. Khai người duyệt khác trước`);
}

/** R1 edge: đổi trại → mất quyền trại cũ ngay; nhật ký cũ giữ tác giả */
export async function setUserFarms(db: DB, actor: Actor, userId: number, farmIds: number[]) {
  assertRole(actor, ["admin"]);
  await db.transaction(async (tx) => {
    const old = await tx.delete(userFarms).where(eq(userFarms.userId, userId)).returning();
    if (farmIds.length) await tx.insert(userFarms).values(farmIds.map((farmId) => ({ userId, farmId })));
    await writeAudit(tx as unknown as DB, actor, { action: "update", entity: "user", entityId: userId, before: { farmIds: old.map((x) => x.farmId) }, after: { farmIds } });
  });
}

export async function setUserActive(db: DB, actor: Actor, userId: number, active: boolean) {
  assertRole(actor, ["admin"]);
  if (userId === actor.id && !active) fail("invalid_input", "Không thể tự khoá tài khoản của mình");
  if (!active) {
    const [u] = await db.select({ employeeId: users.employeeId }).from(users).where(eq(users.id, userId));
    if (u?.employeeId) await assertNotSoleApprover(db, u.employeeId);
  }
  await db.transaction(async (tx) => {
    await tx.update(users).set({ active }).where(eq(users.id, userId));
    await writeAudit(tx as unknown as DB, actor, { action: "update", entity: "user", entityId: userId, before: { active: !active }, after: { active } });
  });
}
