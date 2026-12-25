import { describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { alerts, careParams, declarationRevisions, paramFrequencies, processes, species, stages, tanks, tasks, waterThresholds } from "@/lib/db/schema";
import { lotProcess, thresholdsForLot } from "@/server/declare/effects";
import { decideRevision } from "@/server/declare/service";
import { generateDailyTasks } from "@/server/planning";
import { completeLotStep, voidTest } from "@/server/production";
import { w, rnd, err, save, lastRev, approve, valuesOf, newLot, pcr, water } from "./declare-world";

describe("NV0b/NV0e ngưỡng, quy trình, chỉ tiêu", () => {
  it("AC-29 + R13: ngưỡng chỉ hiệu lực sau duyệt, chặt hơn áp ngay, nới lỏng không áp cho lô cũ", async () => {
    const lot = await newLot(0), id = lot.stageId;
    const v = await valuesOf("thresholds", id);
    expect(v.ph).toEqual([7.5, 8.5]);
    expect((await save(rnd, "thresholds", { ...v, ph: ["7,8", "8,3"] }, id)).status).toBe("pending");
    expect(await err(save(rnd, "thresholds", { ...v, ph: [7, 8] }, id))).toBe("revision_pending");
    await water(w.tanks[0].id, { ph: 7.6 });
    expect(await w.db.select().from(alerts).where(eq(alerts.type, "water_out_of_range"))).toHaveLength(0);
    await approve();
    expect((await valuesOf("thresholds", id)).ph).toEqual([7.8, 8.3]);
    await water(w.tanks[0].id, { ph: 7.6 });
    expect(await w.db.select().from(alerts).where(eq(alerts.type, "water_out_of_range"))).toHaveLength(1);
    // nới ra 6–9: lô cũ vẫn theo 7,8–8,3, lô mở sau theo 6–9
    await save(rnd, "thresholds", { ...v, ph: [6, 9] }, id);
    await approve();
    const ph = async (l: { stockedAt: Date }) => { const t = (await thresholdsForLot(w.db, l, [id])).find((x) => x.param === "ph")!; return [t.min, t.max]; };
    expect(await ph(lot)).toEqual([7.8, 8.3]);
    expect(await ph(await newLot(1))).toEqual([6, 9]);
    expect((await w.db.select().from(declarationRevisions)).map((r) => r.version)).toEqual([2, 3]);
  });

  it("trả lại cần lý do; bản trả lại không đổi giá trị; người soạn không tự duyệt", async () => {
    await save(rnd, "thresholds", { ...(await valuesOf("thresholds", w.stage.M1)), ph: [7, 8] }, w.stage.M1);
    const { id } = await lastRev();
    expect(await err(decideRevision(w.db, rnd, id, "approve"))).toBe("forbidden");
    expect(await err(decideRevision(w.db, w.actors.admin, id, "approve"))).toBe("forbidden");
    expect(await err(decideRevision(w.db, w.actors.director, id, "return"))).toBe("invalid_input");
    await decideRevision(w.db, w.actors.director, id, "return", "Sai số");
    expect((await valuesOf("thresholds", w.stage.M1)).ph).toEqual([7.5, 8.5]);
    expect(await lastRev()).toMatchObject({ status: "returned", returnReason: "Sai số" });
  });

  it("AC-36: loài chưa có giai đoạn có ngưỡng không mở được lô", async () => {
    await newLot(0);
    for (const s of await w.db.select().from(stages).where(eq(stages.speciesId, w.van.id))) await w.db.delete(waterThresholds).where(eq(waterThresholds.stageId, s.id));
    expect(await err(newLot(1))).toBe("species_not_configured");
    const s = await save(rnd, "species", { code: "OC", nameVi: "Ốc hương", nameEn: "Babylonia", standardSurvival: 55, harvestMinStageSeq: 1, pcrValidDays: 7 });
    expect((await w.db.select().from(species).where(eq(species.id, s.id!)))[0].standardSurvival).toBeCloseTo(0.55);
    expect((await valuesOf("species", s.id!)).standardSurvival).toBe(55);
  });

  it("AC-35: độ mặn hằng tuần, pH hằng ngày; việc Đo nước chung còn khi chưa khai hết chỉ tiêu; chạy lại không trùng", async () => {
    const lot = await newLot(0);
    await w.db.update(tanks).set({ unitKind: "larval" }).where(eq(tanks.id, w.tanks[0].id));
    const ps = await w.db.select().from(careParams);
    const freq = (c: string, everyDays: number) => save(rnd, "frequencies", { paramId: ps.find((p) => p.code === c)!.id, unitKind: "larval", everyDays, times: "07:00" });
    await freq("salinity", 7); await freq("ph", 1);
    const day = (i: number) => new Date(lot.stockedAt.getTime() + 7 * 3600e3 + i * 86400e3).toISOString().slice(0, 10);
    for (let i = 0; i < 7; i++) { await generateDailyTasks(w.db, day(i)); await generateDailyTasks(w.db, day(i)); }
    const n = async (param: string) => (await w.db.select().from(tasks).where(and(eq(tasks.lotId, lot.id), eq(tasks.kind, "water"), eq(tasks.param, param)))).length;
    expect([await n("salinity"), await n("ph"), await n("")]).toEqual([1, 7, 14]);
    await freq("temp", 1); await freq("do", 1);
    await generateDailyTasks(w.db, day(8));
    expect(await n("")).toBe(14);
    expect(await w.db.select().from(paramFrequencies)).toHaveLength(4);
  });

  it("chỉ tiêu mới khai ghi được ở nhật ký, có ngưỡng và giới hạn đo riêng; mã lạ bị bỏ qua", async () => {
    const lot = await newLot(0);
    await save(rnd, "params", { code: "kiem", name: "Độ kiềm", unit: "mg/L", hardMin: 0, hardMax: 500, seq: 5 });
    await save(rnd, "thresholds", { ...(await valuesOf("thresholds", lot.stageId)), kiem: [100, 150] }, lot.stageId);
    await approve();
    expect((await water(w.tanks[0].id, { kiem: 90, la: 1 }))[0]).toMatchObject({ status: "created", alerts: ["water_out_of_range"] });
    expect((await water(w.tanks[0].id, { kiem: 900 }))[0].error).toBe("value_out_of_bounds");
    expect((await water(w.tanks[0].id, { la: 1 }))[0].error).toBe("invalid_input");
    expect((await w.db.select().from(alerts).where(eq(alerts.type, "water_out_of_range")))[0].title).toContain("Độ kiềm 90");
  });

  const step = (code: string, evidence = "none", validDays: number | null = null) => ({ code, name: `Bước ${code}`, input: null, output: null, evidence, validDays });
  const process = (steps: unknown[]) => ({ code: "QT1", name: "Tôm thẻ", speciesId: w.van.id, steps });

  it("AC-33: thiếu PCR thì không hoàn tất được bước; có PCR thì được; huỷ phiếu sau đó báo ATSH", async () => {
    await save(rnd, "processes", process([step("THA"), step("PL", "pcr_negative", 3), step("BB", "document")]));
    await approve();
    const lot = await newLot(0);
    const run = (c: string, ev?: string) => completeLotStep(w.db, w.actors.lead1, lot.id, c, ev);
    try { await run("PL"); expect.unreachable(); } catch (e) { expect(e).toMatchObject({ code: "control_point_unmet", detail: { evidence: "pcr_negative" } }); }
    expect((await lotProcess(w.db, lot))!.steps.find((s) => s.code === "PL")!.done).toBeNull();
    expect(await err(run("BB"))).toBe("control_point_unmet");
    await run("BB", "BB-12");
    const t = await pcr(lot.id);
    await run("PL");
    await voidTest(w.db, w.actors.lab, t.id, "Nhầm mẫu");
    expect((await lotProcess(w.db, lot))!.steps.find((s) => s.code === "PL")!.done).not.toBeNull();
    expect(await w.db.select().from(alerts).where(eq(alerts.type, "evidence_void"))).toHaveLength(1);
  });

  it("AC-34: bỏ bước kiểm chỉ áp lô mở sau; thêm điểm kiểm soát áp ngay cho lô cũ", async () => {
    const l0 = await newLot(3);
    expect(await lotProcess(w.db, l0)).toBeNull();
    await save(rnd, "processes", process([step("THA"), step("KIEM", "document")]));
    await approve();
    const l400 = await newLot(0);
    const [p] = await w.db.select().from(processes);
    await save(rnd, "processes", process([step("THA")]), p.id);
    await approve();
    const l401 = await newLot(1);
    const codes = async (l: typeof l400) => (await lotProcess(w.db, l))!.steps.map((s) => `${s.code}:${s.evidence}`);
    expect([l400.processVersion, l401.processVersion]).toEqual([1, 2]);
    expect(await codes(l400)).toEqual(["THA:none", "KIEM:document"]);
    expect(await codes(l401)).toEqual(["THA:none"]);
    expect(await w.db.select().from(declarationRevisions)).toHaveLength(2);
    await save(rnd, "processes", process([step("THA", "document"), step("THU", "pcr_negative")]), p.id);
    await approve();
    expect(await codes(l401)).toEqual(["THA:document", "THU:pcr_negative"]);
    expect(await codes(l400)).toEqual(["THA:document", "KIEM:document", "THU:pcr_negative"]);
    expect(await err(save(rnd, "processes", { ...process([step("A")]), code: "QT2" }))).toBe("duplicate_code");
  });
});
