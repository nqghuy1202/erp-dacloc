import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import type { DB } from "@/lib/db/types";
import { farms, sites } from "@/lib/db/schema";
import { writeAudit } from "./audit";
import { assertCanEditDeclaration } from "./declarations";
import { fail } from "./errors";
import type { Actor } from "./types";

/** Chuỗi tuỳ chọn: bỏ khoảng trắng đầu/cuối, rỗng → null. */
const optional = (max: number) => z.string().trim().max(max).transform((v) => v || null).nullish().transform((v) => v ?? null);

export const siteInput = z.object({
  code: z.string().trim().min(1, "Nhập mã cơ sở").max(20).transform((v) => v.toUpperCase()),
  orgName: z.string().trim().min(1, "Nhập tên tổ chức").max(200),
  businessId: optional(30),
  address: optional(300),
  phone: optional(30),
  email: z.string().trim().max(120).email("Email không hợp lệ").or(z.literal("")).transform((v) => v || null).nullish().transform((v) => v ?? null),
});
export type SiteInput = z.input<typeof siteInput>;

const parse = (input: SiteInput) => {
  const p = siteInput.safeParse(input);
  if (!p.success) fail("invalid_input", p.error.issues[0]?.message ?? "Thông tin cơ sở không hợp lệ");
  return p.data!;
};

const snapshot = (s: typeof sites.$inferSelect) => ({
  code: s.code, orgName: s.orgName, businessId: s.businessId, address: s.address, phone: s.phone, email: s.email,
});

/** Mọi vai trò đã đăng nhập đều xem được (cổng đăng nhập ở trang); kèm các trại đã gắn. */
export async function listSites(db: DB) {
  const [rows, fs] = await Promise.all([
    db.select().from(sites).orderBy(asc(sites.code)),
    db.select({ id: farms.id, code: farms.code, name: farms.name, siteId: farms.siteId }).from(farms).orderBy(asc(farms.code)),
  ]);
  return rows.map((s) => ({ ...s, farms: fs.filter((f) => f.siteId === s.id) }));
}

export async function createSite(db: DB, actor: Actor, input: SiteInput) {
  assertCanEditDeclaration(actor, "sites");
  const v = parse(input);
  return db.transaction(async (tx) => {
    const [dup] = await tx.select({ id: sites.id }).from(sites).where(eq(sites.code, v.code));
    if (dup) fail("duplicate_code", `Mã cơ sở ${v.code} đã tồn tại`);
    const [s] = await tx.insert(sites).values(v).returning();
    await writeAudit(tx as unknown as DB, actor, { action: "create", entity: "site", entityId: s.id, after: snapshot(s) });
    return s;
  });
}

export async function updateSite(db: DB, actor: Actor, id: number, input: SiteInput) {
  assertCanEditDeclaration(actor, "sites");
  const v = parse(input);
  return db.transaction(async (tx) => {
    const [cur] = await tx.select().from(sites).where(eq(sites.id, id));
    if (!cur) fail("not_found", "Không tìm thấy cơ sở");
    const [dup] = await tx.select({ id: sites.id }).from(sites).where(eq(sites.code, v.code));
    if (dup && dup.id !== id) fail("duplicate_code", `Mã cơ sở ${v.code} đã tồn tại`);
    const before = snapshot(cur!);
    if (JSON.stringify(before) === JSON.stringify(v)) return cur!;
    const [s] = await tx.update(sites).set({ ...v, updatedAt: sql`now()` }).where(eq(sites.id, id)).returning();
    await writeAudit(tx as unknown as DB, actor, { action: "update", entity: "site", entityId: id, before, after: snapshot(s) });
    return s;
  });
}

/** Gắn trại vào cơ sở (siteId = null để bỏ gắn). Trại mẫu chưa gắn vẫn hợp lệ. */
export async function setFarmSite(db: DB, actor: Actor, farmId: number, siteId: number | null) {
  assertCanEditDeclaration(actor, "sites");
  await db.transaction(async (tx) => {
    const [f] = await tx.select().from(farms).where(eq(farms.id, farmId));
    if (!f) fail("not_found", "Không tìm thấy trại");
    if (siteId !== null) {
      const [s] = await tx.select({ id: sites.id }).from(sites).where(eq(sites.id, siteId));
      if (!s) fail("not_found", "Không tìm thấy cơ sở");
    }
    if (f!.siteId === siteId) return;
    await tx.update(farms).set({ siteId }).where(eq(farms.id, farmId));
    await writeAudit(tx as unknown as DB, actor, { action: "update", entity: "farm", entityId: farmId, before: { siteId: f!.siteId }, after: { siteId } });
  });
}
