import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { auditLog, tanks } from "@/lib/db/schema";
import { importTanks } from "@/server/catalog";
import { setDeclaredActive } from "@/server/declare/service";
import { createReceipt } from "@/server/inventory";
import { w, rnd, err, save, valuesOf, newLot, tech } from "./declare-world";

describe("NV0a khu–ao–bể và quyền", () => {
  it("AC-25: ao thương phẩm bắt buộc diện tích", async () => {
    const pond = { code: "ao-01", farmId: w.farms.t1.id, unitKind: "pond" };
    expect(await err(save(tech, "tanks", pond))).toBe("invalid_input");
    expect(await err(save(tech, "tanks", { ...pond, unitKind: "larval", areaM2: 10 }))).toBe("invalid_input");
    await save(tech, "tanks", { ...pond, areaM2: "5000" });
    const rows = await w.db.select().from(tanks).where(eq(tanks.code, "AO-01"));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ areaM2: 5000, volumeM3: null });
  });

  it("AC-28: Kỹ thuật sửa bể, R&D và quản trị không; nhật ký đúng một dòng; lưu lại y nguyên không ghi thêm", async () => {
    const id = w.tanks[2].id, v = { ...(await valuesOf("tanks", id)), unitKind: "larval" };
    await save(tech, "tanks", { ...v, volumeM3: 25 }, id);
    expect(await err(save(rnd, "tanks", { ...v, volumeM3: 30 }, id))).toBe("forbidden");
    expect(await err(save(w.actors.admin, "tanks", { ...v, volumeM3: 30 }, id))).toBe("forbidden");
    expect(await err(save(tech, "thresholds", {}, w.stage.M1))).toBe("forbidden");
    expect((await save(tech, "tanks", { ...v, volumeM3: 25 }, id)).status).toBe("unchanged");
    expect((await w.db.select().from(tanks).where(eq(tanks.id, id)))[0].volumeM3).toBe(25);
    expect(await w.db.select().from(auditLog).where(eq(auditLog.entity, "tanks"))).toHaveLength(1);
  });

  it("R14: không ngừng bể đang có lô; bể đã ngừng không mở được lô", async () => {
    await newLot(0);
    expect(await err(setDeclaredActive(w.db, tech, "tanks", w.tanks[0].id, false))).toBe("in_use");
    await setDeclaredActive(w.db, tech, "tanks", w.tanks[1].id, false);
    expect(await err(newLot(1))).toBe("invalid_input");
  });

  it("import bể nhận loại theo chữ hoặc mã, dòng sai loại hoặc thiếu số đo bị trả lại", async () => {
    const r = await importTanks(w.db, tech, [
      { farmCode: "T1", code: "X1", areaM2: "900", unitKind: "Ao thương phẩm" }, { farmCode: "T1", code: "X2", areaM2: "9", unitKind: "larval" }, { farmCode: "T1", code: "X3", volumeM3: 9, unitKind: "lạ" },
    ]);
    expect(r).toMatchObject({ saved: 1, errors: [{ row: 2 }, { row: 3 }] });
    expect((await w.db.select().from(tanks).where(eq(tanks.code, "X1")))[0].unitKind).toBe("pond");
  });

  it("kho: không ngừng kho duy nhất của trại hay kho còn tồn; ca/tổ chỉ khai cho trại của mình", async () => {
    expect(await err(setDeclaredActive(w.db, w.actors.store, "warehouses", w.warehouses.t1.id, false))).toBe("in_use");
    const k2 = await save(w.actors.store, "warehouses", { code: "K2", name: "Kho phụ" });
    await createReceipt(w.db, w.actors.store, { warehouseId: k2.id!, supplier: "A", lines: [{ materialId: w.cat.materials.EDTA.id, qty: 1, unitCost: 1 }] });
    expect(await err(setDeclaredActive(w.db, w.actors.store, "warehouses", k2.id!, false))).toBe("in_use");
    const shift = { code: "CA1", name: "Ca sáng", startTime: "6:00", endTime: "14:00" };
    expect(await err(save(w.actors.lead1, "shifts", { ...shift, farmId: w.farms.t2.id }))).toBe("forbidden");
    expect((await save(w.actors.lead1, "shifts", { ...shift, farmId: w.farms.t1.id })).status).toBe("saved");
  });
});
