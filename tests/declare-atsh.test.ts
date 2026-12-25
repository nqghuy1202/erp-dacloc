import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { diseases, finishedLots, lots, species, tanks, zones } from "@/lib/db/schema";
import { setDeclaredActive } from "@/server/declare/service";
import { harvestLot, moveLot } from "@/server/production";
import { w, err, save, approve, valuesOf, newLot, pcr, safety } from "./declare-world";

describe("NV0d an toàn sinh học", () => {
  it("AC-30: thêm bệnh bắt buộc áp ngay cho lô đang chạy; bỏ bệnh chỉ áp lô mở sau", async () => {
    const lot = await newLot(0);
    await w.db.update(lots).set({ stageId: w.stage.PL12 }).where(eq(lots.id, lot.id));
    await pcr(lot.id);
    await save(safety, "diseases", { code: "nhpv", name: "Hoại tử gan tuỵ", speciesIds: [w.van.id] });
    expect((await w.db.select().from(species).where(eq(species.id, w.van.id)))[0].requiredDiseases).not.toContain("NHPV");
    await approve();
    const harvest = () => harvestLot(w.db, w.actors.lead1, { lotId: lot.id, countedQty: 500_000 });
    try { await harvest(); expect.unreachable(); } catch (e) { expect(e).toMatchObject({ code: "pcr_missing_disease", detail: { disease: "NHPV" } }); }
    expect(await w.db.select().from(finishedLots)).toHaveLength(0);
    const [d] = await w.db.select().from(diseases).where(eq(diseases.code, "NHPV"));
    await save(safety, "diseases", { ...(await valuesOf("diseases", d.id)), speciesIds: [] }, d.id);
    await approve();
    expect(await err(harvest())).toBe("pcr_missing_disease");
    await pcr(lot.id);
    await harvest();
    expect(await w.db.select().from(finishedLots)).toHaveLength(1);
  });

  it("AC-31: bể chờ vệ sinh không nhận lô mới", async () => {
    await w.db.update(tanks).set({ status: "cleaning" }).where(eq(tanks.id, w.tanks[0].id));
    expect(await err(newLot(0))).toBe("tank_not_ready");
    expect(await w.db.select().from(lots)).toHaveLength(0);
  });

  it("AC-32: không chuyển lô từ khu mức thấp sang khu mức cao; cùng mức hoặc thấp hơn thì được", async () => {
    for (const [code, level] of [["K-BAN", 1], ["K-SACH", 3]] as const) { await save(safety, "zones", { code, name: code, level }); await approve(); }
    const [dirty, clean] = (await w.db.select().from(zones)).sort((a, b) => a.level - b.level);
    await w.db.update(tanks).set({ zoneId: dirty.id }).where(eq(tanks.id, w.tanks[0].id));
    await w.db.update(tanks).set({ zoneId: clean.id }).where(eq(tanks.id, w.tanks[1].id));
    const lot = await newLot(0);
    expect(await err(moveLot(w.db, w.actors.lead1, lot.id, w.tanks[1].id))).toBe("zone_level_blocked");
    expect((await w.db.select().from(lots))[0].tankId).toBe(w.tanks[0].id);
    expect(await err(moveLot(w.db, w.actors.lead1, lot.id, w.tanks[4].id))).toBe("invalid_input");
    expect(await err(moveLot(w.db, w.actors.lead2, lot.id, w.tanks[2].id))).toBe("forbidden");
    await moveLot(w.db, w.actors.lead1, lot.id, w.tanks[2].id);
    const st = async (i: number) => (await w.db.select().from(tanks).where(eq(tanks.id, w.tanks[i].id)))[0].status;
    expect([await st(0), await st(2)]).toEqual(["cleaning", "rearing"]);
    expect(await err(setDeclaredActive(w.db, safety, "zones", clean.id, false))).toBe("in_use");
  });
});
