import { describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { alerts, broodstocks, labTests, lots } from "@/lib/db/schema";
import { alertText, fmtCompact, fmtNum, fmtSpan, paramLabel } from "@/lib/i18n";
import { alertShort } from "@/server/queries-production";
import { syncLogs } from "@/server/logs";
import { createSpawnBatch, finalizeTest, openLot, receiveBroodstock } from "@/server/production";
import { makeWorld } from "./helpers";

// bug-fix-ui-format 2026-11-19 (rà soát giao diện M3–M5): "tr" lẫn "triệu", "0,0 kg", "PH 8,7", "Trễ 778 phút".
describe("bug-fix ui-format 2026-11-19: định dạng số, thời gian, nhãn chỉ tiêu", () => {
  it("M3: số rút gọn dùng 'triệu'; số chẵn không in ',0'", () => {
    expect(fmtCompact("vi", 99_100_000)).toBe("99,1 triệu");
    expect(fmtNum("vi", 0, 1)).toBe("0");
    expect(fmtNum("vi", 240, 1)).toBe("240");
    expect(fmtNum("vi", -0.5, 1)).toBe("-0,5");
  });

  it("M5: phút → giờ → ngày", () => {
    expect(fmtSpan("vi", 45)).toBe("45 phút");
    expect(fmtSpan("vi", 778)).toBe("13 giờ");
    expect(fmtSpan("vi", 3 * 1440)).toBe("3 ngày");
    expect(fmtSpan("en", 778)).toBe("13 h");
  });

  it("M4: nhãn chỉ tiêu; tiêu đề cũ đã lưu 'PH' hiện thành 'pH'", () => {
    expect(paramLabel("ph")).toBe("pH");
    expect(paramLabel("lạ")).toBe("lạ");
    expect(alertText("PH 8,7 · bể TG1-B06")).toBe("pH 8,7 · bể TG1-B06");
    expect(alertText("Âm kho Artemia · Kho TG1")).toBe("Âm kho Artemia · Kho TG1");
    expect(alertShort("DO 3,1 · TEMP 33 · bể B-01")).toBe("DO 3,1");
  });

  it("M4: cảnh báo mới ghi 'pH' ngay khi tạo", async () => {
    const w = await makeWorld();
    const b = await receiveBroodstock(w.db, w.actors.lead1, { farmId: w.farms.bm.id, speciesId: w.van.id, source: "X", males: 10, females: 100 });
    const [t] = await w.db.select().from(labTests).where(eq(labTests.subjectId, b.id));
    await finalizeTest(w.db, w.actors.lab, t.id, { results: t.results });
    await w.db.update(broodstocks).set({ status: "ready" }).where(eq(broodstocks.id, b.id));
    const batch = await createSpawnBatch(w.db, w.actors.lead1, { broodstockId: b.id, femalesSpawned: 50, nauplius: 1000 });
    const lot = await openLot(w.db, w.actors.lead1, { batchId: batch.id, tankId: w.tanks[0].id, qty: 1000, workerIds: [w.actors.worker1.id] });
    await w.db.update(lots).set({ stageId: w.stage.M1 }).where(eq(lots.id, lot.id));
    await syncLogs(w.db, w.actors.worker1, [{ id: randomUUID(), tankId: w.tanks[0].id, kind: "water", recordedAt: new Date(), water: { ph: 9.1 } }]);
    const [a] = await w.db.select().from(alerts).where(and(eq(alerts.type, "water_out_of_range"), eq(alerts.lotId, lot.id)));
    expect(a.title).toMatch(/^pH 9,1 · bể /);
    expect(a.detail).toContain("pH 7,5–8,5");
  });
});
