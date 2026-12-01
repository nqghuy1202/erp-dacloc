import { describe, expect, it } from "vitest";
import { lowStock } from "@/server/queries";
import { centralWarehouse, createReceipt, stockList } from "@/server/inventory";
import { makeWorld } from "./helpers";

// bug-fix-stock-zero 2026-11-19: S10 Tồn kho chỉ hiện vật tư đã có stock_tx → vật tư chưa từng nhập (tồn 0, dưới mức)
// biến mất, S10 báo "0 dưới mức" trong khi S1 báo 5 vật tư dưới mức.
describe("bug-fix stock-zero 2026-11-19: tồn kho tổng gồm cả vật tư chưa từng nhập", () => {
  it("vật tư có mức tối thiểu, chưa nhập lần nào → có dòng tồn 0, dưới mức; khớp danh sách dưới mức của S1", async () => {
    const w = await makeWorld();
    const central = await centralWarehouse(w.db);
    await createReceipt(w.db, w.actors.store, { supplier: "N", lines: [{ materialId: w.cat.materials.FRIP2.id, qty: 500, unitCost: 1 }] });

    const { rows } = await stockList(w.db, w.actors.store, central.id);
    const art = rows.find((r) => r.material.code === "ART90");
    expect(art).toMatchObject({ qty: 0, belowMin: true, negative: false });
    expect(rows.find((r) => r.material.code === "FRIP2")).toMatchObject({ qty: 500, belowMin: false });
    expect(rows.some((r) => r.material.banned)).toBe(false);
    expect(rows.filter((r) => r.material.code === "ART90")).toHaveLength(1);

    const s10Below = rows.filter((r) => r.belowMin).map((r) => r.material.code).sort();
    const s1Below = (await lowStock(w.db, w.actors.director, 100)).map((r) => r.m.code).sort();
    expect(s10Below).toEqual(s1Below);
  });

  it("lọc theo kho trại → không chèn dòng tồn 0 của kho tổng", async () => {
    const w = await makeWorld();
    const { rows } = await stockList(w.db, w.actors.store, w.warehouses.t1.id);
    expect(rows).toHaveLength(0);
  });
});
