import { beforeEach } from "vitest";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { declarationRevisions, users, workflows } from "@/lib/db/schema";
import { setUserEmployee } from "@/server/catalog";
import type { DefId } from "@/server/declare/defs";
import type { Values } from "@/server/declare/fields";
import { decideRevision, listDeclared, saveDeclared } from "@/server/declare/service";
import { syncLogs } from "@/server/logs";
import { createSpawnBatch, finalizeTest, openLot, receiveBroodstock, requestLotTest } from "@/server/production";
import type { Actor, Role } from "@/server/types";
import { labTests } from "@/lib/db/schema";
import { makeWorld, type World } from "./helpers";

/** Bối cảnh mới cho mỗi bài kiểm; tệp kiểm đọc các biến này sau beforeEach */
export let w: World;
export let rnd: Actor, tech: Actor, safety: Actor;
beforeEach(async () => {
  w = await makeWorld();
  const mk = async (empCode: string, role: Role): Promise<Actor> => {
    const [u] = await w.db.insert(users).values({ empCode, name: empCode, passwordHash: "x", role }).returning();
    return { id: u.id, empCode, name: empCode, role, farmIds: [] };
  };
  rnd = await mk("RD01", "rnd"); tech = await mk("KT01", "technical"); safety = await mk("AT01", "biosecurity");
});

export const err = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
export const save = (a: Actor, d: DefId, v: Values, id: number | null = null) => saveDeclared(w.db, a, d, id, v);
export const lastRev = async () => (await w.db.select().from(declarationRevisions)).sort((a, b) => b.id - a.id)[0];
export const approve = async (a: Actor = w.actors.director) => decideRevision(w.db, a, (await lastRev()).id, "approve");
export const valuesOf = async (d: DefId, id: number) => (await listDeclared(w.db, d)).rows.find((r) => r.id === id)!.values;

let brood: number | null = null;
beforeEach(() => { brood = null; });
export async function newLot(tankIdx = 0) {
  if (!brood) {
    const b = await receiveBroodstock(w.db, w.actors.lead1, { farmId: w.farms.bm.id, speciesId: w.van.id, source: "SIS", males: 50, females: 100 });
    const [t] = await w.db.select().from(labTests).where(and(eq(labTests.subjectType, "broodstock"), eq(labTests.subjectId, b.id)));
    await finalizeTest(w.db, w.actors.lab, t.id, { results: t.results });
    brood = b.id;
  }
  const m = await createSpawnBatch(w.db, w.actors.lead1, { broodstockId: brood, femalesSpawned: 10, nauplius: 5_000_000 });
  return openLot(w.db, w.actors.lead1, { batchId: m.id, tankId: w.tanks[tankIdx].id, qty: 1_000_000, workerIds: [w.actors.worker1.id] });
}
export const pcr = async (lotId: number) => { const t = await requestLotTest(w.db, w.actors.lead1, lotId); return finalizeTest(w.db, w.actors.lab, t.id, { results: t.results }); };
export const water = (tankId: number, v: Record<string, number>) => syncLogs(w.db, w.actors.lead1, [{ id: randomUUID(), tankId, kind: "water", recordedAt: new Date(), water: v }]);
export async function staff(code: string, user?: Actor) {
  const r = await save(w.actors.admin, "employees", { code, name: `NV ${code}` });
  if (user) await setUserEmployee(w.db, w.actors.admin, user.id, r.id!);
  return r.id!;
}
export const wfId = async (key: string) => (await w.db.select().from(workflows).where(eq(workflows.key, key)))[0].id;
