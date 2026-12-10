import { describe, expect, it } from "vitest";
import { groupByDepartment, type QuickAccount } from "@/lib/field/accounts";

const acc = (id: number, department: string): QuickAccount => ({ id, empCode: `nv${id}`, name: `Người ${id}`, position: "Công nhân", department });

describe("gom tài khoản đăng nhập nhanh theo phòng ban", () => {
  it("ba tài khoản Trại giống 1, Trại giống 1, Kho thành hai nhóm đúng thứ tự, 2 và 1 tài khoản", () => {
    const g = groupByDepartment([acc(1, "Trại giống 1"), acc(2, "Trại giống 1"), acc(3, "Kho")]);
    expect(g.map((x) => [x.department, x.items.map((a) => a.id)])).toEqual([["Trại giống 1", [1, 2]], ["Kho", [3]]]);
  });
  it("phòng ban trống đứng cuối thành một nhóm riêng tên trống (giao diện ghi Khác)", () => {
    const g = groupByDepartment([acc(1, "Kho"), acc(2, ""), acc(3, "")]);
    expect(g).toHaveLength(2);
    expect(g[1].department).toBe("");
    expect(g[1].items.map((a) => a.id)).toEqual([2, 3]);
  });
  it("hai tài khoản cùng phòng ban nhưng không liền nhau thành hai nhóm riêng", () => {
    const g = groupByDepartment([acc(1, "Kho"), acc(2, "Trại giống 1"), acc(3, "Kho")]);
    expect(g.map((x) => x.department)).toEqual(["Kho", "Trại giống 1", "Kho"]);
    expect(g.map((x) => x.items.length)).toEqual([1, 1, 1]);
  });
  it("danh sách rỗng không có nhóm nào", () => {
    expect(groupByDepartment([])).toEqual([]);
  });
});
