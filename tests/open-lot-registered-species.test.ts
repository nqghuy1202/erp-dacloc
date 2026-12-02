import { beforeEach, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { labTests, lots, spawnBatches, tanks } from "@/lib/db/schema";
import { createSpawnBatch, finalizeTest, openLot, receiveBroodstock, speciesMismatchMessage } from "@/server/production";
import { makeWorld, type World } from "./helpers";

let w: World;
beforeEach(async () => { w = await makeWorld(); });

async function batchOf(speciesId: number) {
  const b = await receiveBroodstock(w.db, w.actors.lead1, { farmId: w.farms.bm.id, speciesId, source: "NCC", males: 100, females: 100 });
  const [t] = await w.db.select().from(labTests).where(and(eq(labTests.subjectType, "broodstock"), eq(labTests.subjectId, b.id)));
  await finalizeTest(w.db, w.actors.lab, t.id, { results: t.results.map((r) => ({ ...r, positive: false })) });
  return createSpawnBatch(w.db, w.actors.lead1, { broodstockId: b.id, femalesSpawned: 10, nauplius: 100_000 });
}

const lobo = () => w.cat.species.find((s) => s.catalogCode === "II17")!;
const open = (batchId: number, tankId: number) => openLot(w.db, w.actors.lead1, { batchId, tankId, qty: 1000, workerIds: [w.actors.worker1.id] });

describe("mở lô: đối tượng đăng ký và mã số nhận diện của bể", () => {
  it("lô tôm thẻ ở bể đăng ký tôm hùm bông bị từ chối species_mismatch, không đổi gì", async () => {
    const batch = await batchOf(w.van.id);
    await w.db.update(tanks).set({ registeredSpeciesId: lobo().id, identCode: "MS-01" }).where(eq(tanks.id, w.tanks[0].id));
    await expect(open(batch.id, w.tanks[0].id)).rejects.toMatchObject({ code: "species_mismatch" });
    expect(await w.db.select().from(lots)).toHaveLength(0);
    const [t] = await w.db.select().from(tanks).where(eq(tanks.id, w.tanks[0].id));
    expect(t.status).toBe("empty");
    const [b] = await w.db.select().from(spawnBatches).where(eq(spawnBatches.id, batch.id));
    expect(b.remaining).toBe(100_000);
    expect(b.status).toBe("open");
  });

  it("thông báo nêu tên loài đã đăng ký, cả tiếng Việt và tiếng Anh", async () => {
    const batch = await batchOf(w.van.id);
    await w.db.update(tanks).set({ registeredSpeciesId: lobo().id }).where(eq(tanks.id, w.tanks[0].id));
    const err = await open(batch.id, w.tanks[0].id).catch((e) => e);
    expect(err.message).toContain("Tôm hùm bông");
    expect(speciesMismatchMessage("vi", err.detail)).toContain("Tôm hùm bông");
    expect(speciesMismatchMessage("en", err.detail)).toContain("Ornate spiny lobster");
    expect(speciesMismatchMessage("en", err.detail)).not.toContain("Tôm hùm bông");
  });

  it("bể không có mã số nhận diện: mở lô thành công, kèm cảnh báo thiếu mã số", async () => {
    const batch = await batchOf(w.van.id);
    const lot = await open(batch.id, w.tanks[0].id);
    expect(lot.code).toBeTruthy();
    expect(lot.warnings).toEqual(["ident_code_missing"]);
  });

  it("bể có mã số và loài khớp: mở lô thành công, không cảnh báo", async () => {
    const batch = await batchOf(lobo().id);
    await w.db.update(tanks).set({ registeredSpeciesId: lobo().id, identCode: "MS-01" }).where(eq(tanks.id, w.tanks[0].id));
    const lot = await open(batch.id, w.tanks[0].id);
    expect(lot.speciesId).toBe(lobo().id);
    expect(lot.warnings).toEqual([]);
  });
});
