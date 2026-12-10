import { describe, expect, it } from "vitest";
import { syncLabel, syncOk } from "@/lib/field/sync";

const base = { pending: 0, online: true, syncing: false };

describe("syncLabel — nhãn viên đồng bộ theo trạng thái hàng chờ", () => {
  it("0 chờ, có mạng: Đã đồng bộ", () => {
    expect(syncLabel(base)).toBe("Đã đồng bộ");
    expect(syncOk(base)).toBe(true);
  });
  it("3 chờ, mất mạng: Ngoại tuyến · 3 chờ", () => {
    const s = { ...base, pending: 3, online: false };
    expect(syncLabel(s)).toBe("Ngoại tuyến · 3 chờ");
    expect(syncOk(s)).toBe(false);
  });
  it("2 chờ, có mạng: 2 dòng chờ", () => expect(syncLabel({ ...base, pending: 2 })).toBe("2 dòng chờ"));
  it("đang đồng bộ thắng mọi trạng thái khác", () => expect(syncLabel({ ...base, pending: 2, syncing: true })).toBe("Đang đồng bộ"));
  it("có lỗi kèm số dòng chờ", () => {
    const s = { ...base, pending: 1, lastError: "Cần đăng nhập lại" };
    expect(syncLabel(s)).toBe("Cần đăng nhập lại · 1 chờ");
    expect(syncOk(s)).toBe(false);
  });
  it("mất mạng thắng lỗi", () => expect(syncLabel({ pending: 1, online: false, syncing: false, lastError: "x" })).toBe("Ngoại tuyến · 1 chờ"));
});
