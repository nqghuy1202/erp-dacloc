import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { materials, receipts, suppliers, units } from "@/lib/db/schema";
import { importMaterials, importOpeningStock } from "@/server/catalog";
import { deleteDeclared, importDeclared, setDeclaredActive, setMaterialBanned } from "@/server/declare/service";
import { createReceipt, stockOf } from "@/server/inventory";
import { w, err, save, approve, tech, safety } from "./declare-world";

describe("NV0c vật tư & nguồn cung", () => {
  it("AC-26: mã trùng khác hoa thường bị từ chối", async () => {
    await save(w.actors.store, "suppliers", { code: "NCC-01", name: "A" });
    expect(await err(save(w.actors.store, "suppliers", { code: "ncc-01", name: "B" }))).toBe("duplicate_code");
    expect(await w.db.select().from(suppliers)).toHaveLength(1);
  });

  it("AC-27: vật tư có phiếu không xoá được, ngừng thì phiếu mới từ chối còn phiếu cũ giữ nguyên", async () => {
    const id = w.cat.materials.EDTA.id, rc = { supplier: "A", lines: [{ materialId: id, qty: 5, unitCost: 10 }] };
    await createReceipt(w.db, w.actors.store, rc);
    expect(await err(deleteDeclared(w.db, w.actors.store, "materials", id))).toBe("in_use");
    await setDeclaredActive(w.db, w.actors.store, "materials", id, false);
    expect(await err(createReceipt(w.db, w.actors.store, rc))).toBe("invalid_input");
    expect(await w.db.select().from(receipts)).toHaveLength(1);
    const fresh = await save(w.actors.store, "materials", { code: "MOI", name: "Mới", unit: "kg", group: "feed", minStock: 0 });
    await deleteDeclared(w.db, w.actors.store, "materials", fresh.id!);
    expect(await w.db.select().from(materials).where(eq(materials.code, "MOI"))).toHaveLength(0);
  });

  it("phiếu nhập theo nhà cung cấp đã khai; nhà cung cấp đã ngừng bị từ chối", async () => {
    const s = await save(w.actors.store, "suppliers", { code: "NCC-01", name: "Công ty A" });
    const lines = [{ materialId: w.cat.materials.EDTA.id, qty: 5, unitCost: 10 }];
    expect(await createReceipt(w.db, w.actors.store, { supplierId: s.id!, lines })).toMatchObject({ supplier: "Công ty A", supplierId: s.id });
    await setDeclaredActive(w.db, w.actors.store, "suppliers", s.id!, false);
    expect(await err(createReceipt(w.db, w.actors.store, { supplierId: s.id!, lines }))).toBe("invalid_input");
  });

  it("đơn vị quy đổi: cần đủ gốc và hệ số; đơn vị đang dùng không xoá được", async () => {
    const [kg] = await w.db.select().from(units).where(eq(units.code, "kg"));
    expect(await err(save(w.actors.store, "units", { code: "bao25", name: "Bao 25 kg", baseUnitId: kg.id }))).toBe("invalid_input");
    await save(w.actors.store, "units", { code: "bao25", name: "Bao 25 kg", baseUnitId: kg.id, factor: "25" });
    expect(await err(deleteDeclared(w.db, w.actors.store, "units", kg.id))).toBe("in_use");
    await importMaterials(w.db, w.actors.store, [{ code: "Z1", name: "Z", unit: "chai" }]);
    expect(await w.db.select().from(units).where(eq(units.code, "chai"))).toHaveLength(1);
  });

  it("tồn đầu kỳ cộng tồn một lần, nhập lại bị từ chối", async () => {
    const rows = [{ warehouseCode: "KT", materialCode: "EDTA", qty: "12,5", unitCost: "100" }, { warehouseCode: "KT", materialCode: "ABK", qty: "1", unitCost: "1" }];
    expect(await importOpeningStock(w.db, w.actors.store, rows)).toMatchObject({ saved: 1, errors: [{ row: 2 }] });
    expect(await importOpeningStock(w.db, w.actors.store, rows)).toMatchObject({ saved: 0 });
    expect(await stockOf(w.db, w.warehouses.central.id, w.cat.materials.EDTA.id)).toBe(12.5);
  });

  it("cờ cấm: ATSH đặt là có hiệu lực ngay, bỏ thì chờ duyệt; Thủ kho không đặt được", async () => {
    const id = w.cat.materials.EDTA.id, banned = async () => (await w.db.select().from(materials).where(eq(materials.id, id)))[0].banned;
    expect(await err(setMaterialBanned(w.db, w.actors.store, id, true))).toBe("forbidden");
    await setMaterialBanned(w.db, safety, id, true);
    expect(await banned()).toBe(true);
    await setMaterialBanned(w.db, safety, id, false);
    expect(await banned()).toBe(true);
    await approve();
    expect(await banned()).toBe(false);
  });

  it("import thiết bị theo mã trại, dòng sai trả lý do", async () => {
    const r = await importDeclared(w.db, tech, "equipment", [
      { code: "B1", name: "Bơm 1", kind: "Máy bơm", farmId: "t1", status: "ok" }, { code: "B1", name: "Trùng", kind: "pump", status: "ok" }, { code: "B2", name: "x", kind: "pump", farmId: "ZZ", status: "ok" },
    ]);
    expect(r.saved).toBe(1);
    expect(r.errors.map((e) => e.row)).toEqual([2, 3]);
  });
});
