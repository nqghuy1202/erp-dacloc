import { afterEach, describe, expect, it, vi } from "vitest";
import { sql } from "drizzle-orm";
import { users } from "@/lib/db/schema";
import { listQuickLoginAccounts, quickLoginPageState, quickLoginUser } from "@/server/auth";
import { setQuickLoginEnabled } from "@/server/settings";
import { makeDb } from "./helpers";

async function world() {
  const { db } = await makeDb();
  const [admin] = await db.insert(users).values({ empCode: "qt_it_09", name: "Quản trị", passwordHash: "x", role: "admin" }).returning();
  const [w] = await db.insert(users).values({ empCode: "cn_sx_01", name: "Công nhân", passwordHash: "x", role: "worker" }).returning();
  return { db, w, adminActor: { id: admin.id, empCode: admin.empCode, name: admin.name, role: "admin" as const, farmIds: [] } };
}

afterEach(() => vi.restoreAllMocks());

describe("trạng thái đăng nhập nhanh cho trang đăng nhập (ticket 04)", () => {
  it("bảng cài đặt không tồn tại: không ném lỗi, cờ tắt, danh sách rỗng", async () => {
    const { db } = await world();
    vi.spyOn(console, "error").mockImplementation(() => {});
    await db.execute(sql`drop table system_settings`);
    expect(await quickLoginPageState(db)).toEqual({ enabled: false, accounts: [] });
  });

  it("đọc cờ được (bật) nhưng nạp danh sách lỗi: không ném lỗi, cờ tắt, danh sách rỗng", async () => {
    const { db } = await world();
    vi.spyOn(console, "error").mockImplementation(() => {});
    await db.execute(sql`drop table users cascade`);
    expect(await quickLoginPageState(db)).toEqual({ enabled: false, accounts: [] });
  });

  it("kết nối giả luôn ném lỗi: cờ tắt, danh sách rỗng", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const bad = { select: () => { throw new Error("db hỏng"); } } as never;
    expect(await quickLoginPageState(bad)).toEqual({ enabled: false, accounts: [] });
  });

  it("không lỗi: cờ bật trả đúng danh sách của listQuickLoginAccounts; quản trị tắt cờ thì cờ tắt, rỗng", async () => {
    const { db, adminActor } = await world();
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const st = await quickLoginPageState(db, "vi");
    expect(st.enabled).toBe(true);
    expect(st.accounts.length).toBe(2); // gồm cả quản trị
    expect(st.accounts).toEqual(await listQuickLoginAccounts(db, "vi"));
    await setQuickLoginEnabled(db, adminActor, false);
    expect(await quickLoginPageState(db)).toEqual({ enabled: false, accounts: [] });
    expect(err).not.toHaveBeenCalled();
  });

  it("mỗi lần rơi vào nhánh lỗi, lỗi gốc được ghi log đúng một lần", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const boom = new Error("db hỏng");
    await quickLoginPageState({ select: () => { throw boom; } } as never);
    expect(err).toHaveBeenCalledTimes(1);
    expect(err.mock.calls[0]).toContain(boom);
  });

  it("đăng nhập nhanh vẫn từ chối khi bảng cài đặt không tồn tại (không cấp tài khoản)", async () => {
    const { db, w } = await world();
    await db.execute(sql`drop table system_settings`);
    await expect(quickLoginUser(db, w.id)).rejects.toThrow();
  });
});
