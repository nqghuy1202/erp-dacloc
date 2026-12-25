import { asc, eq, inArray } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { farms, materials, planLines, plans, stockCountLines, stockCounts, tanks, users, warehouses } from "@/lib/db/schema";
import { approvalsFor } from "./approvals";
import { DEFS, type DefId } from "./declare/defs";
import { loadLookups } from "./declare/lookups";
import { fieldsOf, revisionsByIds } from "./declare/service";
import type { Actor } from "./types";

/** Mọi chứng từ đang chờ đúng người này duyệt, kèm nội dung để quyết định ngay (không cần quyền mở trang gốc). */
export async function approvalInbox(db: DB, actor: Actor) {
  const mine = await approvalsFor(db, actor);
  const ids = (key: string) => mine.filter((a) => a.workflowKey === key).map((a) => a.docId);
  const step = (key: string, id: number) => { const a = mine.find((x) => x.workflowKey === key && x.docId === id)!; return { level: a.currentLevel, levels: a.levels.length }; };
  const [planIds, countIds] = [ids("plan"), ids("count")];
  const [revs, planRows, lineRows, countRows, countLines] = await Promise.all([
    revisionsByIds(db, ids("declaration")),
    planIds.length ? db.select({ p: plans, farm: farms.name, by: users.name }).from(plans).innerJoin(farms, eq(farms.id, plans.farmId)).leftJoin(users, eq(users.id, plans.createdBy)).where(inArray(plans.id, planIds)).orderBy(asc(plans.submittedAt)) : [],
    planIds.length ? db.select({ l: planLines, tank: tanks.code }).from(planLines).innerJoin(tanks, eq(tanks.id, planLines.tankId)).where(inArray(planLines.planId, planIds)).orderBy(asc(planLines.stockDate)) : [],
    countIds.length ? db.select({ c: stockCounts, warehouse: warehouses.name, by: users.name }).from(stockCounts).innerJoin(warehouses, eq(warehouses.id, stockCounts.warehouseId)).leftJoin(users, eq(users.id, stockCounts.createdBy)).where(inArray(stockCounts.id, countIds)).orderBy(asc(stockCounts.createdAt)) : [],
    countIds.length ? db.select({ l: stockCountLines, name: materials.name, unit: materials.unit }).from(stockCountLines).innerJoin(materials, eq(materials.id, stockCountLines.materialId)).where(inArray(stockCountLines.countId, countIds)).orderBy(asc(materials.name)) : [],
  ]);
  const shape = new Map(await Promise.all([...new Set(revs.map((x) => x.r.entity as DefId))].map(async (id) => {
    const fields = await fieldsOf(db, DEFS[id]);
    return [id, { title: DEFS[id].title, fields, lookups: await loadLookups(db, fields) }] as const;
  })));
  return {
    total: mine.length,
    declarations: revs.map(({ r, by }) => ({ r, by, ...shape.get(r.entity as DefId)!, ...step("declaration", r.id) })),
    plans: planRows.map((x) => ({ ...x, lines: lineRows.filter((l) => l.l.planId === x.p.id), ...step("plan", x.p.id) })),
    counts: countRows.map((x) => ({ ...x, lines: countLines.filter((l) => l.l.countId === x.c.id && l.l.actualQty != null && l.l.actualQty !== l.l.bookQty), ...step("count", x.c.id) })),
  };
}
