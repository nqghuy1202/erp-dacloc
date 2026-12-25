import { and, asc, desc, eq, gt, inArray, max, sql } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { declarationRevisions, materials, users } from "@/lib/db/schema";
import { decide, openApproval } from "../approvals";
import { writeAudit } from "../audit";
import { assertCanEditDeclaration, canEditDeclaration } from "../declarations";
import { AppError, fail } from "../errors";
import type { Actor } from "../types";
import { DEFS, type Def, type DefId, type Row } from "./defs";
import { type Field, type Lookups, parseAll, type Values } from "./fields";
import { loadLookups } from "./lookups";

/** Khung chung của mọi trang khai báo (ADR 0008): đọc, thêm/sửa, ngừng dùng, xoá, gửi duyệt, áp bản đã duyệt. */

export type Revision = typeof declarationRevisions.$inferSelect;
export type SaveResult = { id: number | null; status: "saved" | "unchanged" | "pending"; label: string };

export const fieldsOf = async (db: DB, def: Def): Promise<Field[]> => (typeof def.fields === "function" ? def.fields(db) : def.fields);
export const canEditDef = (actor: Actor, def: Def) => canEditDeclaration(actor.role, def.page) && (!def.editors || def.editors.includes(actor.role));
function assertCanEdit(actor: Actor, def: Def) {
  assertCanEditDeclaration(actor, def.page);
  if (!canEditDef(actor, def)) fail("forbidden", "Phần này do phòng ban khác soạn");
}

const loadRows = async (db: DB, def: Def): Promise<Row[]> => (def.load ? def.load(db) : await db.select().from(def.table).orderBy(...(def.order ?? [asc(def.table.id)])) as Row[]);
async function loadRow(db: DB, def: Def, id: number): Promise<Row> {
  const row = def.load ? (await def.load(db)).find((r) => r.id === id) : (await db.select().from(def.table).where(eq(def.table.id, id)))[0] as Row | undefined;
  return row ?? fail("not_found", `Không tìm thấy ${def.noun}`);
}
const hasActive = (def: Def) => !def.load && "active" in def.table;
const valuesOf = (def: Def, fields: Field[], row: Row): Values => {
  const r = def.read ? def.read(row) : row;
  return Object.fromEntries(fields.map((f) => [f.name, r[f.name] ?? null]));
};
const labelOf = (def: Def, row: Row, lk: Lookups) => def.label?.(row, lk) ?? [row.code, row.name].filter(Boolean).join(" · ");

/** So sánh không phụ thuộc thứ tự khoá (jsonb của Postgres tự xếp lại khoá) */
const canon = (v: unknown): unknown => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, canon(x)])) : v);
const same = (a: unknown, b: unknown) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

export async function listDeclared(db: DB, id: DefId) {
  const def = DEFS[id];
  const fields = await fieldsOf(db, def);
  const [rows, lookups, revisions] = await Promise.all([
    loadRows(db, def), loadLookups(db, [...fields, ...(def.labelFields ?? [])]),
    def.approval ? db.select({ r: declarationRevisions, by: users.name }).from(declarationRevisions).innerJoin(users, eq(users.id, declarationRevisions.createdBy))
      .where(eq(declarationRevisions.entity, id)).orderBy(desc(declarationRevisions.id)).limit(50) : [],
  ]);
  return {
    def, fields, lookups, revisions,
    rows: rows.map((r) => ({
      id: r.id, active: hasActive(def) ? Boolean(r.active) : true, label: labelOf(def, r, lookups), values: valuesOf(def, fields, r),
      pending: revisions.some((x) => x.r.entityId === r.id && x.r.status === "pending"),
    })),
    hasActive: hasActive(def),
  };
}

async function assertUnique(tx: DB, def: Def, id: number | null, v: Values) {
  for (const set of def.unique ?? [["code"]]) {
    if (set.some((k) => v[k] == null)) continue;
    const conds = set.map((k) => (typeof v[k] === "string" ? sql`lower(${def.table[k]}) = ${String(v[k]).toLowerCase()}` : eq(def.table[k], v[k])));
    const dup = await tx.select({ id: def.table.id }).from(def.table).where(and(...conds));
    if (dup.some((d) => d.id !== id)) fail("duplicate_code", set.includes("code") ? `Mã ${String(v.code)} đã tồn tại` : `Đã có ${def.noun} trùng với mục này`);
  }
}

async function validate(tx: DB, def: Def, id: number | null, v: Values, cur: Row | null) {
  if (cur && def.lockedCode && cur.code !== v.code) fail("invalid_input", "Mã này không đổi được sau khi tạo");
  await assertUnique(tx, def, id, v);
  await def.check?.({ tx, id, v, cur });
}

/** Ghi thẳng vào bảng hiệu lực; trả id */
async function write(tx: DB, actor: Actor, def: Def, id: number | null, v: Values, version?: number): Promise<number> {
  let rowId = id;
  if (def.write) await def.write(tx, id!, v);
  else {
    const row = { ...(def.toRow ? def.toRow(v) : v), ...(version && "version" in def.table ? { version } : {}) };
    if (id) await tx.update(def.table).set(row).where(eq(def.table.id, id));
    else [{ id: rowId }] = await tx.insert(def.table).values(row).returning() as { id: number }[];
  }
  await def.after?.(tx, rowId!, v, !id, actor);
  return rowId!;
}

/** Thêm (id = null) hoặc sửa. Nhóm cần duyệt chỉ tạo bản nháp chờ duyệt (R13). byCode: lựa chọn ghi bằng mã (import CSV). */
export async function saveDeclared(db: DB, actor: Actor, defId: DefId, id: number | null, raw: Values, opts: { reason?: string; byCode?: boolean } = {}): Promise<SaveResult> {
  const def = DEFS[defId];
  assertCanEdit(actor, def);
  if (!id && def.create === false) fail("invalid_input", `Không thêm ${def.noun} ở trang này được`);
  return db.transaction(async (txRaw) => {
    const tx = txRaw as unknown as DB;
    const fields = await fieldsOf(tx, def);
    const lk = await loadLookups(tx, [...fields, ...(def.labelFields ?? [])]);
    const cur = id ? await loadRow(tx, def, id) : null;
    const before = cur ? valuesOf(def, fields, cur) : null;
    const v = parseAll(fields, raw, lk, before, opts.byCode);
    if (cur) def.scope?.(actor, before!);
    def.scope?.(actor, v);
    const label = labelOf(def, { ...cur, ...v, id: id ?? 0 }, lk);
    if (before && same(before, v)) return { id, status: "unchanged", label };
    await validate(tx, def, id, v, cur);
    if (def.approval) {
      await submitRevision(tx, actor, def, id, label, before && withActive(def, cur!, before), withActive(def, cur, v), opts.reason);
      return { id, status: "pending", label };
    }
    const rowId = await write(tx, actor, def, id, v);
    await writeAudit(tx, actor, { action: id ? "update" : "create", entity: defId, entityId: rowId, before: before ?? undefined, after: v });
    return { id: rowId, status: "saved", label };
  });
}

const withActive = (def: Def, cur: Row | null, v: Values): Values => (hasActive(def) && def.id !== "materialBan" ? { ...v, active: cur ? cur.active : true } : v);

async function submitRevision(tx: DB, actor: Actor, def: Def, id: number | null, label: string, before: Values | null, payload: Values, reason?: string) {
  const open = await tx.select().from(declarationRevisions).where(and(eq(declarationRevisions.entity, def.id), eq(declarationRevisions.status, "pending")));
  const clash = open.find((r) => (id ? r.entityId === id : payload.code != null && r.payload.code === payload.code));
  if (clash) fail("revision_pending", `${label} đang có bản chờ duyệt, đợi duyệt xong rồi sửa tiếp`);
  const [last] = id ? await tx.select({ v: max(declarationRevisions.version) }).from(declarationRevisions)
    .where(and(eq(declarationRevisions.entity, def.id), eq(declarationRevisions.entityId, id), eq(declarationRevisions.status, "approved"))) : [{ v: null }];
  // bản có sẵn trước khi có duyệt được tính là phiên bản 1
  const version = id ? (last.v ?? 1) + 1 : 1;
  const [rev] = await tx.insert(declarationRevisions).values({
    entity: def.id, entityId: id, version, label, before, payload, reason: reason?.trim().slice(0, 500) || null, createdBy: actor.id,
  }).returning();
  await openApproval(tx, actor, "declaration", { id: rev.id, title: revisionTitle(def, rev) });
  return rev;
}
const revisionTitle = (def: Def, r: Pick<Revision, "label">) => `${def.title}: ${r.label} chờ duyệt`;

/** Ngừng / dùng lại (R14). Nhóm cần duyệt cũng phải qua duyệt. */
export async function setDeclaredActive(db: DB, actor: Actor, defId: DefId, id: number, active: boolean, reason?: string): Promise<SaveResult> {
  const def = DEFS[defId];
  assertCanEdit(actor, def);
  if (!hasActive(def)) fail("invalid_input", `Không ngừng sử dụng ${def.noun} được`);
  return db.transaction(async (txRaw) => {
    const tx = txRaw as unknown as DB;
    const fields = await fieldsOf(tx, def);
    const lk = await loadLookups(tx, fields);
    const cur = await loadRow(tx, def, id);
    const v = valuesOf(def, fields, cur);
    def.scope?.(actor, v);
    const label = labelOf(def, cur, lk);
    if (cur.active === active) return { id, status: "unchanged", label };
    if (!active) await def.beforeDeactivate?.(tx, cur);
    if (def.approval) {
      const next = { ...v, active };
      await def.check?.({ tx, id, v: next, cur });
      await submitRevision(tx, actor, def, id, label, { ...v, active: cur.active }, next, reason);
      return { id, status: "pending", label };
    }
    await tx.update(def.table).set({ active }).where(eq(def.table.id, id));
    await writeAudit(tx, actor, { action: "update", entity: defId, entityId: id, before: { active: cur.active }, after: { active } });
    return { id, status: "saved", label };
  });
}

/** AC-27: chỉ xoá mục chưa nơi nào dùng */
export async function deleteDeclared(db: DB, actor: Actor, defId: DefId, id: number): Promise<string> {
  const def = DEFS[defId];
  assertCanEdit(actor, def);
  if (!def.refs) fail("invalid_input", `Không xoá ${def.noun} được, hãy ngừng sử dụng`);
  return db.transaction(async (txRaw) => {
    const tx = txRaw as unknown as DB;
    const fields = await fieldsOf(tx, def);
    const cur = await loadRow(tx, def, id);
    const v = valuesOf(def, fields, cur);
    def.scope?.(actor, v);
    let used = defId === "units" && (await tx.select({ id: materials.id }).from(materials).where(eq(materials.unit, String(cur.code))).limit(1)).length > 0;
    used ||= await def.inUse?.(tx, cur) ?? false;
    for (const col of def.refs!) used ||= (await tx.select({ x: sql`1` }).from(col.table).where(eq(col, id)).limit(1)).length > 0;
    if (used) fail("in_use", `${labelOf(def, cur, await loadLookups(tx, fields))} đang được dùng nên không xoá được${hasActive(def) ? ", hãy chọn Ngừng sử dụng" : ""}`);
    try {
      await tx.delete(def.table).where(eq(def.table.id, id));
    } catch (e) {
      if ((e as { code?: string }).code === "23503") fail("in_use"); // khoá ngoại ngoài danh sách refs
      throw e;
    }
    await writeAudit(tx, actor, { action: "delete", entity: defId, entityId: id, before: v });
    return labelOf(def, cur, {});
  });
}

/** Đặt cờ cấm có hiệu lực ngay (R7, R13); bỏ cờ cấm phải qua duyệt */
export async function setMaterialBanned(db: DB, actor: Actor, id: number, banned: boolean, reason?: string): Promise<SaveResult> {
  if (!banned) return saveDeclared(db, actor, "materialBan", id, { banned: "no" }, { reason });
  assertCanEdit(actor, DEFS.materialBan);
  return db.transaction(async (txRaw) => {
    const tx = txRaw as unknown as DB;
    const cur = await loadRow(tx, DEFS.materialBan, id);
    const label = labelOf(DEFS.materialBan, cur, {});
    if (cur.banned) return { id, status: "unchanged", label };
    await tx.update(materials).set({ banned: true }).where(eq(materials.id, id));
    await writeAudit(tx, actor, { action: "update", entity: "materialBan", entityId: id, before: { banned: "no" }, after: { banned: "yes" } });
    return { id, status: "saved", label };
  });
}

/** Duyệt hoặc trả lại một bản nháp (NV0e). Cấp cuối duyệt thì bản mới có hiệu lực. */
export async function decideRevision(db: DB, actor: Actor, revisionId: number, decision: "approve" | "return", reason = "") {
  return db.transaction(async (txRaw) => {
    const tx = txRaw as unknown as DB;
    const [rev] = await tx.select().from(declarationRevisions).where(eq(declarationRevisions.id, revisionId)).for("update");
    if (!rev) return fail("not_found", "Không tìm thấy bản chờ duyệt");
    if (rev.status !== "pending") fail("invalid_input", "Bản này đã được xử lý");
    const def = DEFS[rev.entity as DefId];
    const { result } = await decide(tx, actor, "declaration", rev.id, decision, { reason, title: revisionTitle(def, rev), createdBy: rev.createdBy });
    if (result === "next") return { result, label: rev.label };
    if (result === "returned") {
      await tx.update(declarationRevisions).set({ status: "returned", returnReason: reason.trim(), decidedAt: new Date() }).where(eq(declarationRevisions.id, rev.id));
      return { result, label: rev.label };
    }
    const cur = rev.entityId ? await loadRow(tx, def, rev.entityId) : null;
    // danh mục liên quan có thể đã đổi trong lúc chờ
    await validate(tx, def, rev.entityId, rev.payload, cur);
    if (cur?.active === true && rev.payload.active === false) await def.beforeDeactivate?.(tx, cur);
    const id = await write(tx, actor, def, rev.entityId, rev.payload, rev.version);
    await tx.update(declarationRevisions).set({ status: "approved", entityId: id, decidedAt: new Date() }).where(eq(declarationRevisions.id, rev.id));
    await writeAudit(tx, actor, { action: cur ? "update" : "create", entity: def.id, entityId: id, before: rev.before ?? undefined, after: rev.payload });
    return { result, label: rev.label };
  });
}

export async function revisionsByIds(db: DB, ids: number[]) {
  if (!ids.length) return [];
  return db.select({ r: declarationRevisions, by: users.name }).from(declarationRevisions).innerJoin(users, eq(users.id, declarationRevisions.createdBy)).where(inArray(declarationRevisions.id, ids));
}

/** Các bản được duyệt sau một thời điểm, cũ trước (R13: biết lô mở trước đó đang theo giá trị nào) */
export async function approvedSince(db: DB, entity: DefId, since: Date, entityIds?: number[]) {
  return db.select().from(declarationRevisions).where(and(
    eq(declarationRevisions.entity, entity), eq(declarationRevisions.status, "approved"), gt(declarationRevisions.decidedAt, since),
    entityIds ? inArray(declarationRevisions.entityId, entityIds.length ? entityIds : [-1]) : undefined,
  )).orderBy(asc(declarationRevisions.id));
}

/** Import CSV cho danh sách không cần duyệt: dòng hợp lệ được lưu, dòng lỗi trả về kèm lý do */
export async function importDeclared(db: DB, actor: Actor, defId: DefId, rows: Record<string, string>[]) {
  const def = DEFS[defId];
  assertCanEdit(actor, def);
  if (!def.importable) fail("invalid_input", "Trang này không hỗ trợ import");
  let saved = 0;
  const errors: { row: number; code: string; reason: string }[] = [];
  for (const [i, r] of rows.entries()) {
    try { await saveDeclared(db, actor, defId, null, r, { byCode: true }); saved++; }
    catch (e) {
      if (!(e instanceof AppError)) throw e;
      errors.push({ row: i + 1, code: r.code ?? "", reason: e.message });
    }
  }
  return { saved, errors };
}
