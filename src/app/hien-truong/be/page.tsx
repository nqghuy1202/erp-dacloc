import { ChevronRight, ClipboardList, TriangleAlert } from "lucide-react";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { alerts, logs, lots, stages, tankWorkers, tanks } from "@/lib/db/schema";
import { requireActor } from "@/lib/session";
import { FieldTop } from "@/components/field/top";
import { OfflineBanner } from "@/components/field/offline-banner";
import { FieldBadge, FieldEmpty, FieldGroup, FieldPlate, FieldRow } from "@/components/field/ui";
import { groupTanks, type TankItem } from "@/lib/field/tanks";

export const dynamic = "force-dynamic";

export default async function MyTanksPage() {
  const actor = await requireActor(["worker", "farm_lead"]);
  const tankRows = actor.role === "worker"
    ? await db.select({ t: tanks }).from(tankWorkers).innerJoin(tanks, eq(tanks.id, tankWorkers.tankId)).where(eq(tankWorkers.userId, actor.id))
    : await db.select({ t: tanks }).from(tanks).where(actor.farmIds.length ? inArray(tanks.farmId, actor.farmIds) : sql`true`);
  const ids = tankRows.map((r) => r.t.id);
  const lotRows = ids.length ? await db.select({ l: lots, st: stages }).from(lots).innerJoin(stages, eq(stages.id, lots.stageId)).where(and(inArray(lots.tankId, ids), eq(lots.status, "rearing"))) : [];
  const lastWater = ids.length ? await db.selectDistinctOn([logs.tankId], { tankId: logs.tankId, data: logs.data, at: logs.recordedAt }).from(logs)
    .where(and(inArray(logs.tankId, ids), eq(logs.kind, "water"))).orderBy(logs.tankId, desc(logs.recordedAt)) : [];
  const open = ids.length ? await db.select({ tankId: alerts.tankId, title: alerts.title }).from(alerts).where(and(inArray(alerts.tankId, ids), sql`${alerts.status} <> 'closed'`)) : [];
  const { rearing, idle } = groupTanks(tankRows.map(({ t }) => ({
    id: t.id,
    code: t.code,
    hasLot: lotRows.some((r) => r.l.tankId === t.id),
    stageName: lotRows.find((r) => r.l.tankId === t.id)?.st.name,
    status: t.status,
    water: lastWater.find((x) => x.tankId === t.id)?.data,
    alertTitle: open.find((a) => a.tankId === t.id)?.title,
  })));
  const Item = ({ x, href }: { x: TankItem; href?: string }) => (
    <FieldRow href={href} plate>
      <FieldPlate>{x.code}</FieldPlate>
      <span className="hf-grow">
        <span className="hf-t17">{x.sub}</span>
        {x.waterLine ? <span className="hf-t15 hf-num">{x.waterLine}</span> : null}
        {x.alertLabel ? <span className="hf-chips"><FieldBadge tone="bad"><TriangleAlert size={13} aria-hidden />{x.alertLabel}</FieldBadge></span> : null}
      </span>
      {href ? <ChevronRight className="hf-chev" aria-hidden /> : null}
    </FieldRow>
  );
  return (
    <>
      <FieldTop title="Bể của tôi" sub={`${rearing.length} bể đang ương`} />
      <OfflineBanner builtAt={new Date().toISOString()} />
      {!rearing.length && !idle.length ? (
        <FieldEmpty title="Chưa được giao bể" icon={<ClipboardList aria-hidden />} body={<span>Liên hệ trưởng trại để được giao bể.</span>} />
      ) : null}
      {rearing.length ? <FieldGroup caption="Đang ương">{rearing.map((x) => <Item key={x.id} x={x} href={`/hien-truong/be/${x.id}`} />)}</FieldGroup> : null}
      {idle.length ? <FieldGroup caption="Không có lô">{idle.map((x) => <Item key={x.id} x={x} />)}</FieldGroup> : null}
    </>
  );
}
