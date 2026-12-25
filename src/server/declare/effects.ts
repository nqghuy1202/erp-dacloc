import { and, asc, eq, gte, inArray } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { declarationRevisions, lots, lotSteps, processes, type ProcessStep, species, waterThresholds, zones } from "@/lib/db/schema";
import { approvedSince } from "./service";

/** R13: bản chặt hơn áp ngay cho mọi lô; bản nới lỏng chỉ áp cho lô mở sau khi duyệt. Các hàm ở đây tính luật đang áp cho MỘT lô. */
type Lot = Pick<typeof lots.$inferSelect, "stockedAt" | "speciesId">;
export type LotThreshold = { stageId: number; param: string; min: number; max: number };

/** Ngưỡng của lô = bản hiện hành thu hẹp theo các bản từng có hiệu lực từ lúc thả */
export async function thresholdsForLot(db: DB, lot: Pick<Lot, "stockedAt">, stageIds: number[]): Promise<LotThreshold[]> {
  if (!stageIds.length) return [];
  const [now, revs] = await Promise.all([
    db.select().from(waterThresholds).where(inArray(waterThresholds.stageId, stageIds)),
    approvedSince(db, "thresholds", lot.stockedAt, stageIds),
  ]);
  const out = new Map(now.map((t) => [`${t.stageId}:${t.param}`, { stageId: t.stageId, param: t.param, min: t.min, max: t.max }]));
  for (const r of revs) for (const [param, old] of Object.entries(r.before ?? {})) {
    if (!Array.isArray(old)) continue;
    const key = `${r.entityId}:${param}`, cur = out.get(key);
    const min = Math.max(cur?.min ?? -Infinity, old[0]), max = Math.min(cur?.max ?? Infinity, old[1]);
    // hai khoảng không giao nhau: không có khoảng nào thoả cả hai, dùng bản hiện hành
    if (min < max) out.set(key, { stageId: r.entityId!, param, min, max });
  }
  return [...out.values()];
}

/** Bệnh bắt buộc của lô = danh sách hiện hành + bệnh đã bỏ sau khi lô mở */
export async function requiredDiseasesForLot(db: DB, lot: Lot): Promise<string[]> {
  const [[sp], revs] = await Promise.all([db.select().from(species).where(eq(species.id, lot.speciesId)), approvedSince(db, "diseases", lot.stockedAt)]);
  const dropped = revs.filter((r) => r.before && r.before.active !== false && (r.before.speciesIds as number[]).includes(lot.speciesId)).map((r) => String(r.before!.code));
  return [...new Set([...sp.requiredDiseases, ...dropped])];
}

/** Mức an toàn của khu; chưa khai khu = 0, thấp nhất (R17). Có `side`: tính cả các mức từng có từ lúc lô mở, khu đích lấy mức cao nhất, khu nguồn lấy mức thấp nhất. */
export async function zoneLevel(db: DB, zoneId: number | null, lot: Pick<Lot, "stockedAt">, side: "from" | "to") {
  if (zoneId == null) return 0;
  const [z] = await db.select().from(zones).where(eq(zones.id, zoneId));
  const past = (await approvedSince(db, "zones", lot.stockedAt, [zoneId])).flatMap((r) => (r.before ? [Number(r.before.level)] : []));
  return side === "to" ? Math.max(z.level, ...past) : Math.min(z.level, ...past);
}

export type LotStep = ProcessStep & { done: typeof lotSteps.$inferSelect | null };

const RANK = { none: 0, document: 1, pcr_negative: 2 } as const;

/** Các bước lô phải theo: phiên bản lúc mở lô, cộng mọi điểm kiểm soát được thêm hay siết ở các phiên bản sau, kể cả khi bản sau nữa đã bỏ (R13, AC-34) */
export async function lotProcess(db: DB, lot: Pick<typeof lots.$inferSelect, "id" | "processId" | "processVersion">): Promise<{ name: string; version: number; steps: LotStep[] } | null> {
  if (!lot.processId) return null;
  const [[p], done] = await Promise.all([
    db.select({ id: processes.id, name: processes.name, steps: processes.steps, version: processes.version, pcrDays: species.pcrValidDays }).from(processes).innerJoin(species, eq(species.id, processes.speciesId)).where(eq(processes.id, lot.processId)),
    db.select().from(lotSteps).where(eq(lotSteps.lotId, lot.id)),
  ]);
  const at = lot.processVersion ?? p.version;
  let own = p.steps;
  if (p.version !== at) {
    const revs = await db.select().from(declarationRevisions).where(and(eq(declarationRevisions.entity, "processes"), eq(declarationRevisions.entityId, p.id),
      eq(declarationRevisions.status, "approved"), gte(declarationRevisions.version, at))).orderBy(asc(declarationRevisions.version));
    // số ngày bỏ trống nghĩa là theo hạn PCR của loài
    const days = (s: ProcessStep) => s.validDays ?? p.pcrDays;
    const stricter = (a: ProcessStep, b: ProcessStep) => RANK[a.evidence] > RANK[b.evidence] || (a.evidence === "pcr_negative" && b.evidence === "pcr_negative" && days(a) < days(b));
    own = revs[0].payload.steps as ProcessStep[];
    for (const r of revs.slice(1)) {
      if (r.payload.active === false) continue;
      const points = (r.payload.steps as ProcessStep[]).filter((s) => s.evidence !== "none");
      own = own.map((s) => { const n = points.find((x) => x.code === s.code); return n && stricter(n, s) ? { ...s, evidence: n.evidence, validDays: n.validDays } : s; });
      own = [...own, ...points.filter((n) => !own.some((s) => s.code === n.code))];
    }
  }
  return { name: p.name, version: at, steps: own.map((s) => ({ ...s, done: done.find((d) => d.stepCode === s.code) ?? null })) };
}
