import { beforeAll, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { makeWorld } from "./helpers";
import { auditLog, systemSettings } from "@/lib/db/schema";
import { isQuickLoginEnabled, QUICK_LOGIN_KEY, setQuickLoginEnabled } from "@/server/settings";
import { AppError } from "@/server/errors";

let w: Awaited<ReturnType<typeof makeWorld>>;
beforeAll(async () => { w = await makeWorld(); });

const rows = () => w.db.select().from(systemSettings).where(eq(systemSettings.key, QUICK_LOGIN_KEY));
const audits = () => w.db.select().from(auditLog).where(eq(auditLog.entity, "system_setting"));

describe("cờ cho phép đăng nhập nhanh", () => {
  it("chưa có hàng nào thì đọc cờ trả về bật", async () => {
    expect(await rows()).toHaveLength(0);
    expect(await isQuickLoginEnabled(w.db)).toBe(true);
  });

  it("tắt rồi đọc lại thấy tắt, bật lại thấy bật, chỉ một hàng cho khoá sau nhiều lần đổi", async () => {
    await setQuickLoginEnabled(w.db, w.actors.admin, false);
    expect(await isQuickLoginEnabled(w.db)).toBe(false);
    await setQuickLoginEnabled(w.db, w.actors.admin, true);
    expect(await isQuickLoginEnabled(w.db)).toBe(true);
    await setQuickLoginEnabled(w.db, w.actors.admin, false);
    expect(await isQuickLoginEnabled(w.db)).toBe(false);
    const r = await rows();
    expect(r).toHaveLength(1);
    expect(r[0].updatedBy).toBe(w.actors.admin.id);
  });

  it("vai trò khác quản trị bị từ chối bằng lỗi không có quyền và cờ không đổi", async () => {
    const before = await isQuickLoginEnabled(w.db);
    const nAudit = (await audits()).length;
    for (const a of [w.actors.director, w.actors.lead1, w.actors.worker1, w.actors.lab, w.actors.store]) {
      const err = await setQuickLoginEnabled(w.db, a, !before).catch((e) => e);
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).code).toBe("forbidden");
    }
    expect(await isQuickLoginEnabled(w.db)).toBe(before);
    expect((await audits()).length).toBe(nAudit);
  });

  it("mỗi lần đổi ghi đúng một dòng nhật ký có người đổi, giá trị trước và sau", async () => {
    const base = (await audits()).length;
    const cur = await isQuickLoginEnabled(w.db);
    await setQuickLoginEnabled(w.db, w.actors.admin, !cur);
    const list = await audits();
    expect(list).toHaveLength(base + 1);
    const last = list[list.length - 1];
    expect(last).toMatchObject({ actorId: w.actors.admin.id, entity: "system_setting", entityId: QUICK_LOGIN_KEY, action: "update", before: { enabled: cur }, after: { enabled: !cur } });
    // đặt lại đúng giá trị hiện tại không phải là một lần đổi
    await setQuickLoginEnabled(w.db, w.actors.admin, !cur);
    expect(await audits()).toHaveLength(base + 1);
  });

  it("lần đổi đầu tiên (chưa có hàng) ghi trước = bật", async () => {
    const fresh = await makeWorld();
    await setQuickLoginEnabled(fresh.db, fresh.actors.admin, false);
    const [a] = await fresh.db.select().from(auditLog).where(eq(auditLog.entity, "system_setting"));
    expect(a.before).toEqual({ enabled: true });
    expect(a.after).toEqual({ enabled: false });
  });

  it("bảng system_settings bật RLS", async () => {
    const r = await w.db.execute(sql`select rowsecurity from pg_tables where schemaname='public' and tablename='system_settings'`);
    expect((r as unknown as { rows: { rowsecurity: boolean }[] }).rows).toEqual([{ rowsecurity: true }]);
  });
});
