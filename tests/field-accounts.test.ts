import { describe, expect, it } from "vitest";
import { filterAccounts, groupByDepartment, type QuickAccount } from "@/lib/field/accounts";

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

describe("tìm tài khoản đăng nhập nhanh", () => {
  const list: QuickAccount[] = [
    { id: 1, empCode: "gd01", name: "Nguyễn Văn An", position: "Ban giám đốc", department: "" },
    { id: 2, empCode: "KH01", name: "Đỗ Văn Hải", position: "Thủ kho", department: "Kho" },
  ];
  const ids = (q: string) => filterAccounts(list, q).map((a) => a.id);
  it("không phân biệt dấu, hoa thường; tìm được theo tên, mã, chức vụ, phòng ban", () => {
    expect([ids("nguyen an"), ids("GD01"), ids("kh01"), ids("do hai"), ids("thu kho"), ids("01")]).toEqual([[1], [1], [2], [2], [2], [1, 2]]);
  });
  it("ô trống giữ nguyên danh sách; một từ không khớp là loại, chữ an không khớp giữa chữ Văn", () => {
    expect([ids("  "), ids("an kho")]).toEqual([[1, 2], []]);
  });
});
