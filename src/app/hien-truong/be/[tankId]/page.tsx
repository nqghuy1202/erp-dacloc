import Link from "next/link";
import type { ReactNode } from "react";
import { Ban, Grid2x2 } from "lucide-react";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { logs, lots, materials, stages, tankWorkers, tanks, users } from "@/lib/db/schema";
import { requireActor } from "@/lib/session";
import { thresholdsForLot } from "@/server/declare/effects";
import { waterParams } from "@/server/queries-production";
import { assertCanLogTank } from "@/server/access";
import { AppError } from "@/server/errors";
import { FieldTop } from "@/components/field/top";
import { FIELD_BTN, FieldEmpty, FieldPlate } from "@/components/field/ui";
import { LogForm } from "./log-form";

export const dynamic = "force-dynamic";

export default async function LogPage({ params, searchParams }: { params: Promise<{ tankId: string }>; searchParams: Promise<{ task?: string; loai?: string }> }) {
  const actor = await requireActor(["worker", "farm_lead"]);
  const { tankId: raw } = await params;
  const sp = await searchParams;
  const tankId = Number(raw);
  const top = (title: ReactNode, sub?: string) => <FieldTop variant="back" backHref="/hien-truong" backLabel="Hôm nay" title={title} sub={sub} />;
  const toTanks = <Link href="/hien-truong/be" className={`${FIELD_BTN.gray} hf-h48`}>Về Bể của tôi</Link>;
  try {
    if (!Number.isInteger(tankId)) throw new AppError("not_found");
    await assertCanLogTank(db, actor, tankId);
  } catch (e) {
    const msg = e instanceof AppError && e.code === "forbidden" ? "Bể này không được giao cho bạn" : "Không tìm thấy bể";
    const body = e instanceof AppError && e.code === "forbidden" ? "Chỉ ghi được nhật ký cho bể trong danh sách Bể của tôi." : "Bể này không có trong hệ thống.";
    return (<>{top("Ghi nhật ký")}<FieldEmpty role="alert" title={msg} icon={<Ban aria-hidden />} body={<span>{body}</span>} action={toTanks} /></>);
  }
  const [tank] = await db.select().from(tanks).where(eq(tanks.id, tankId));
  const [row] = await db.select({ l: lots, st: stages }).from(lots).innerJoin(stages, eq(stages.id, lots.stageId)).where(and(eq(lots.tankId, tankId), eq(lots.status, "rearing")));
  if (!row) return (<>{top(<FieldPlate large>{tank.code}</FieldPlate>)}<FieldEmpty title="Bể không có lô đang ương" icon={<Grid2x2 aria-hidden />} body={<span>Chỉ ghi nhật ký được khi bể có lô.</span>} action={toTanks} /></>);
  const [thr, params_] = await Promise.all([thresholdsForLot(db, row.l, [row.st.id]), waterParams(db)]);
  const mats = await db.select({ id: materials.id, name: materials.name, unit: materials.unit, group: materials.group }).from(materials)
    .where(and(eq(materials.banned, false), eq(materials.active, true), inArray(materials.group, ["feed", "probiotic", "chemical"])));
  const [lastFeed] = await db.select({ l: logs, name: users.name }).from(logs).innerJoin(users, eq(users.id, logs.userId))
    .where(and(eq(logs.lotId, row.l.id), eq(logs.kind, "feed"))).orderBy(desc(logs.recordedAt)).limit(1);
  const myTanks = actor.role === "worker"
    ? (await db.select({ id: tanks.id, code: tanks.code }).from(tankWorkers).innerJoin(tanks, eq(tanks.id, tankWorkers.tankId)).where(and(eq(tankWorkers.userId, actor.id), eq(tanks.status, "rearing"))))
    : (await db.select({ id: tanks.id, code: tanks.code }).from(tanks).where(and(eq(tanks.farmId, tank.farmId), eq(tanks.status, "rearing"))));
  myTanks.sort((a, b) => a.code.localeCompare(b.code));
  const idx = myTanks.findIndex((t) => t.id === tankId);
  const next = myTanks.length > 1 ? myTanks[(idx + 1) % myTanks.length] : null;
  const ageDays = Math.floor((Date.now() - row.l.stockedAt.getTime()) / 86400e3);
  void sql;
  return (
    <>
      {top(<FieldPlate large>{tank.code}</FieldPlate>, `${row.st.name} · ngày ${ageDays} · ≈${(row.l.estimatedQty / 1e6).toFixed(2).replace(".", ",")} tr con`)}
      <LogForm
        tankId={tankId} taskId={sp.task ? Number(sp.task) : undefined} initialKind={sp.loai === "nuoc" ? "water" : sp.loai === "hh" ? "loss" : "feed"}
        materials={mats} params={params_.filter((p) => p.active).map((p) => ({ code: p.code, name: p.name, unit: p.unit ?? "", limits: [p.hardMin, p.hardMax] }))} thresholds={Object.fromEntries(thr.map((t) => [t.param, [t.min, t.max]]))}
        lastFeed={lastFeed ? { materialId: lastFeed.l.materialId, qty: lastFeed.l.qty, at: lastFeed.l.recordedAt.toISOString(), by: lastFeed.name } : null}
        next={next} estimated={row.l.estimatedQty}
      />
    </>
  );
}
