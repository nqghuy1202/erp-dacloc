import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { approvalSteps, employees, plans, stockCounts, users } from "@/lib/db/schema";
import { approvalsFor, canDecide, isNumberingPattern, nextCode } from "@/server/approvals";
import { createUser, setUserActive, setUserEmployee } from "@/server/catalog";
import { setDeclaredActive } from "@/server/declare/service";
import { approveCount, createReceipt, startCount, stockOf, submitCount } from "@/server/inventory";
import { reviewPlan, savePlan, submitPlan } from "@/server/planning";
import { w, err, save, approve, staff, wfId, safety } from "./declare-world";

describe("NV0f nhân viên, duyệt, đánh số", () => {
  it("AC-52: mỗi nhân viên tối đa một tài khoản", async () => {
    const e = await staff("NV-120", w.actors.lead1);
    expect(await err(createUser(w.db, w.actors.admin, { empCode: "moi_01", name: "x", role: "lab", password: "matkhau123", employeeId: e }))).toBe("account_exists");
    expect(await err(setUserEmployee(w.db, w.actors.admin, w.actors.lab.id, e))).toBe("account_exists");
    expect(await w.db.select().from(users).where(eq(users.employeeId, e))).toHaveLength(1);
  });

  it("AC-41, AC-50: duyệt theo người khai đích danh và người thay; không ngừng được người duyệt duy nhất", async () => {
    const a = await staff("NV-A", w.actors.lead2), c = await staff("NV-C", w.actors.store);
    const id = await wfId("declaration");
    const set = (levels: unknown[], mode = "levels") => save(w.actors.admin, "workflows", { mode, levels }, id);
    expect(await err(set([], "none"))).toBe("invalid_input");
    expect(await err(set([]))).toBe("invalid_input");
    expect(await err(set([{ primaryId: await staff("NV-X") }]))).toBe("invalid_input");
    await set([{ primaryId: a }]);
    expect(await err(setDeclaredActive(w.db, w.actors.admin, "employees", a, false))).toBe("sole_approver");
    expect(await err(setUserActive(w.db, w.actors.admin, w.actors.lead2.id, false))).toBe("sole_approver");
    expect((await w.db.select().from(employees).where(eq(employees.id, a)))[0].active).toBe(true);
    await set([{ primaryId: a, backupId: c }]);
    await save(safety, "zones", { code: "K1", name: "Khu 1", level: 1 });
    expect(await err(approve(w.actors.director))).toBe("forbidden");
    expect(await approvalsFor(w.db, w.actors.store)).toHaveLength(1);
    await approve(w.actors.store);
    expect(await w.db.select().from(approvalSteps)).toMatchObject([{ approverId: w.actors.store.id, level: 1 }]);
    await setDeclaredActive(w.db, w.actors.admin, "employees", a, false);
  });

  it("AC-40, AC-51: kế hoạch hai cấp có điều kiện; đổi cấu hình chỉ áp chứng từ gửi sau", async () => {
    const a = await staff("NV-A", w.actors.store), b = await staff("NV-B", w.actors.lab);
    const id = await wfId("plan");
    const plan = async (month: string, stockQty: number) => {
      const p = await savePlan(w.db, w.actors.lead1, { farmId: w.farms.t1.id, month, lines: [{ tankId: w.tanks[0].id, stockDate: `${month}-01`, stockQty, harvestDate: `${month}-20`, harvestQty: 10 }] });
      await submitPlan(w.db, w.actors.lead1, p.id);
      return p.id;
    };
    const st = async (pid: number) => (await w.db.select().from(plans).where(eq(plans.id, pid)))[0].status;
    const old = await plan("2027-01", 100);
    await save(w.actors.admin, "workflows", { mode: "levels", levels: [{ primaryId: a }, { primaryId: b, minValue: 1000 }] }, id);
    const small = await plan("2027-02", 100), big = await plan("2027-03", 5000);
    expect(await canDecide(w.db, w.actors.director, "plan", small)).toBe(false);
    await reviewPlan(w.db, w.actors.director, old, "approve");
    await reviewPlan(w.db, w.actors.store, small, "approve");
    await reviewPlan(w.db, w.actors.store, big, "approve");
    expect([await st(old), await st(small), await st(big)]).toEqual(["approved", "approved", "pending"]);
    expect(await err(reviewPlan(w.db, w.actors.store, big, "approve"))).toBe("forbidden");
    await reviewPlan(w.db, w.actors.lab, big, "approve");
    expect(await st(big)).toBe("approved");
    await save(w.actors.admin, "workflows", { mode: "none", levels: [] }, id);
    expect(await st(await plan("2027-04", 9999))).toBe("approved");
  });

  it("kế hoạch gửi trước khi có bảng duyệt vẫn do Ban giám đốc duyệt được", async () => {
    const [p] = await w.db.insert(plans).values({ farmId: w.farms.t1.id, month: "2027-05", status: "pending", createdBy: w.actors.lead1.id }).returning();
    expect(await err(reviewPlan(w.db, w.actors.lead1, p.id, "approve"))).toBe("forbidden");
    expect((await reviewPlan(w.db, w.actors.director, p.id, "approve")).status).toBe("approved");
  });

  it("kiểm kê lệch theo cấp khai; trưởng trại khác trại không duyệt được ở chế độ mặc định", async () => {
    const X = w.cat.materials.EDTA.id;
    await createReceipt(w.db, w.actors.store, { warehouseId: w.warehouses.t1.id, supplier: "A", lines: [{ materialId: X, qty: 100, unitCost: 1 }] });
    const c = await startCount(w.db, w.actors.store, w.warehouses.t1.id);
    await submitCount(w.db, w.actors.store, c.id, { [X]: 50 });
    expect(await err(approveCount(w.db, w.actors.lead2, c.id))).toBe("forbidden");
    expect((await w.db.select().from(stockCounts))[0].status).toBe("pending_approval");
    await approveCount(w.db, w.actors.lead1, c.id);
    expect(await stockOf(w.db, w.warehouses.t1.id, X)).toBe(50);
  });

  it("AC-49: mã theo quy tắc, tăng liên tiếp, không dùng lại, sang tháng đếm lại", async () => {
    await save(w.actors.admin, "workflows", { mode: "default", levels: [], numbering: "PN-{YYMM}-{####}" }, await wfId("receipt"));
    const at = new Date("2026-12-10T05:00:00Z");
    for (let i = 1; i <= 7; i++) await nextCode(w.db, "receipt", at);
    expect(await nextCode(w.db, "receipt", at)).toBe("PN-2612-0008");
    expect(await nextCode(w.db, "receipt", at)).toBe("PN-2612-0009");
    expect(await nextCode(w.db, "receipt", new Date("2026-12-31T18:00:00Z"))).toBe("PN-2701-0001");
    expect(["PN-{####}", "PN", "{YYMM}", "pn-{####}", "PN-{####}-X"].map(isNumberingPattern)).toEqual([true, false, false, false, false]);
    expect(await err(save(w.actors.admin, "workflows", { mode: "default", levels: [], numbering: "X-{####}" }, await wfId("plan")))).toBe("invalid_input");
  });
});
