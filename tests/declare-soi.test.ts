import { describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { auditLog, broodstocks, careParams, lots, logs, materials, plans, species, stockCounts, tanks, units } from "@/lib/db/schema";
import { approvalsFor } from "@/server/approvals";
import { importMaterials, importTanks, setUserActive } from "@/server/catalog";
import { lotProcess } from "@/server/declare/effects";
import { deleteDeclared, setDeclaredActive } from "@/server/declare/service";
import { startCount, submitCount } from "@/server/inventory";
import { syncLogs } from "@/server/logs";
import { reviewPlan, savePlan, submitPlan } from "@/server/planning";
import { moveLot, receiveBroodstock } from "@/server/production";
import { w, rnd, safety, err, save, approve, newLot, staff, wfId } from "./declare-world";

const step = (code: string, evidence = "none", validDays: number | null = null) => ({ code, name: code, input: null, output: null, evidence, validDays });

describe("các ca biên của khai báo và duyệt", () => {
  it("R14: không xoá được chỉ tiêu đang có ngưỡng, loài đang có bệnh khai; chỉ tiêu chưa dùng thì xoá được", async () => {
    const [ph] = await w.db.select().from(careParams).where(eq(careParams.code, "ph"));
    expect(await err(deleteDeclared(w.db, rnd, "params", ph.id))).toBe("in_use");
    const p = await save(rnd, "params", { code: "nh3", name: "NH3", hardMin: 0, hardMax: 10, seq: 9 });
    expect(await err(deleteDeclared(w.db, rnd, "params", p.id!))).toBe("ok");
    const s = await save(rnd, "species", { code: "MOI", nameVi: "Mới", nameEn: "New", standardSurvival: 60, harvestMinStageSeq: 1, pcrValidDays: 3 });
    await save(safety, "diseases", { code: "XYZ", name: "XYZ", speciesIds: [s.id] });
    await approve();
    expect(await err(deleteDeclared(w.db, rnd, "species", s.id!))).toBe("in_use");
  });

  it("R21: không gửi được khi cấp duyệt chỉ có người gửi; không khoá được người còn lại của chứng từ đang chờ", async () => {
    const x = await staff("NV-X", safety), y = await staff("NV-Y", w.actors.store), id = await wfId("declaration");
    await save(w.actors.admin, "workflows", { mode: "levels", levels: [{ primaryId: x }] }, id);
    expect(await err(save(safety, "zones", { code: "K1", name: "K1", level: 1 }))).toBe("sole_approver");
    await save(w.actors.admin, "workflows", { mode: "levels", levels: [{ primaryId: x, backupId: y }] }, id);
    expect(await err(save(safety, "zones", { code: "K1", name: "K1", level: 1 }))).toBe("ok");
    expect(await err(setUserActive(w.db, w.actors.admin, w.actors.store.id, false))).toBe("sole_approver");
    expect(await err(setDeclaredActive(w.db, w.actors.admin, "employees", y, false))).toBe("sole_approver");
    await approve(w.actors.store);
    expect(await err(setUserActive(w.db, w.actors.admin, w.actors.store.id, false))).toBe("ok");
  });

  it("R21: người lập không duyệt được dù người khác bấm gửi; kế hoạch đã duyệt không trả lại được nữa", async () => {
    const p = await savePlan(w.db, w.actors.admin, { farmId: w.farms.t1.id, month: "2027-01", lines: [{ tankId: w.tanks[0].id, stockDate: "2027-01-01", stockQty: 1, harvestDate: "2027-01-20", harvestQty: 1 }] });
    await submitPlan(w.db, w.actors.lead1, p.id);
    expect(await err(reviewPlan(w.db, w.actors.admin, p.id, "approve"))).toBe("forbidden");
    expect(await approvalsFor(w.db, w.actors.admin)).toHaveLength(0);
    await reviewPlan(w.db, w.actors.director, p.id, "approve");
    expect(await err(reviewPlan(w.db, w.actors.director, p.id, "return", "x"))).toBe("plan_not_editable");
    expect((await w.db.select().from(plans))[0].status).toBe("approved");
    const X = w.cat.materials.EDTA.id, c = await startCount(w.db, w.actors.admin, w.warehouses.t1.id);
    await submitCount(w.db, w.actors.store, c.id, { [X]: 5 });
    expect((await w.db.select().from(stockCounts))[0].status).toBe("pending_approval");
    expect(await approvalsFor(w.db, w.actors.admin)).toHaveLength(0);
  });

  it("R13: lô giữ điểm kiểm soát của phiên bản ở giữa; ngày trống tính theo loài", async () => {
    const proc = (steps: unknown[]) => ({ code: "QT", name: "QT", speciesId: w.van.id, steps });
    const r = [proc([step("A"), step("B", "pcr_negative")]), proc([step("A", "document"), step("B", "pcr_negative", 30)]), proc([step("A"), step("B", "pcr_negative", 1)]), proc([step("A"), step("B")])];
    await save(rnd, "processes", r[0]); await approve();
    const lot = await newLot(0), id = lot.processId!;
    const b = async () => (await lotProcess(w.db, lot))!.steps.map((s) => `${s.code}:${s.evidence}:${s.validDays}`);
    await save(rnd, "processes", r[1], id); await approve();
    expect(await b()).toEqual(["A:document:null", "B:pcr_negative:null"]);
    await save(rnd, "processes", r[2], id); await approve();
    await save(rnd, "processes", r[3], id); await approve();
    expect(await b()).toEqual(["A:document:null", "B:pcr_negative:1"]);
    await setDeclaredActive(w.db, rnd, "processes", id, false); await approve();
    expect(await b()).toEqual(["A:document:null", "B:pcr_negative:1"]);
  });

  it("R17: nâng mức khu nguồn không mở đường cho lô đang ở đó", async () => {
    for (const [code, level] of [["N", 1], ["D", 2]] as const) { await save(safety, "zones", { code, name: code, level }); await approve(); }
    await w.db.update(tanks).set({ zoneId: 1 }).where(eq(tanks.id, w.tanks[0].id));
    await w.db.update(tanks).set({ zoneId: 2 }).where(eq(tanks.id, w.tanks[1].id));
    const lot = await newLot(0);
    await save(safety, "zones", { code: "N", name: "N", level: 3 }, 1); await approve();
    expect(await err(moveLot(w.db, w.actors.lead1, lot.id, w.tanks[1].id))).toBe("zone_level_blocked");
  });

  it("chuyển bể: dòng công nhân ghi lúc mất mạng ở bể cũ vẫn vào đúng lô, cả khi bể cũ đã có lô mới", async () => {
    const lot = await newLot(0), before = new Date(Date.now() - 1000);
    await moveLot(w.db, w.actors.lead1, lot.id, w.tanks[1].id);
    const send = (tankId: number, recordedAt: Date) => syncLogs(w.db, w.actors.worker1, [{ id: randomUUID(), tankId, kind: "water", recordedAt, water: { ph: 8 } }]);
    expect((await send(w.tanks[0].id, before))[0]).toMatchObject({ status: "created" });
    expect((await send(w.tanks[0].id, new Date(Date.now() + 1000)))[0].status).toBe("rejected");
    await w.db.update(tanks).set({ status: "empty" }).where(eq(tanks.id, w.tanks[0].id));
    const next = await newLot(0);
    await send(w.tanks[0].id, before); await send(w.tanks[0].id, new Date(Date.now() + 1000));
    const rows = await w.db.select({ lot: logs.lotId, tank: logs.tankId }).from(logs);
    expect(rows.filter((r) => r.lot === lot.id && r.tank === w.tanks[0].id)).toHaveLength(2);
    expect(rows.filter((r) => r.lot === next.id)).toHaveLength(1);
    expect(await w.db.select().from(lots).where(eq(lots.status, "rearing"))).toHaveLength(2);
  });

  it("nạp tệp: đơn vị khác hoa thường ghi về mã đã khai, mọi dòng có nhật ký thay đổi", async () => {
    const [kg] = await w.db.select().from(units).where(eq(units.code, "kg"));
    if (!kg) await save(w.actors.store, "units", { code: "kg", name: "kg" });
    await importMaterials(w.db, w.actors.store, [{ code: "VT-M", name: "M", unit: "KG" }]);
    const [m] = await w.db.select().from(materials).where(eq(materials.code, "VT-M"));
    expect(m.unit).toBe("kg");
    const [tech] = [{ ...w.actors.admin, role: "technical" as const }];
    await importTanks(w.db, tech, [{ farmCode: w.farms.t1.code, code: "MOI-1", volumeM3: 5 }]);
    const has = async (entity: string) => (await w.db.select().from(auditLog).where(and(eq(auditLog.entity, entity), eq(auditLog.action, "create")))).length;
    expect([await has("materials"), await has("tanks")]).toEqual([1, 1]);
  });

  it("R14: loài, bể đã ngừng không nhận đàn hay kế hoạch mới", async () => {
    const plan = { farmId: w.farms.t1.id, month: "2027-02", lines: [{ tankId: w.tanks[0].id, stockDate: "2027-02-01", stockQty: 1, harvestDate: "2027-02-20", harvestQty: 1 }] };
    await w.db.update(tanks).set({ active: false }).where(eq(tanks.id, w.tanks[0].id));
    expect(await err(savePlan(w.db, w.actors.lead1, plan))).toBe("invalid_input");
    await w.db.update(species).set({ active: false }).where(eq(species.id, w.van.id));
    expect(await err(receiveBroodstock(w.db, w.actors.lead1, { farmId: w.farms.bm.id, speciesId: w.van.id, source: "S", males: 1, females: 1 }))).toBe("invalid_input");
    expect(await w.db.select().from(broodstocks)).toHaveLength(0);
  });
});
