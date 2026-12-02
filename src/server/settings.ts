import { eq } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { systemSettings } from "@/lib/db/schema";
import { writeAudit } from "./audit";
import { fail } from "./errors";
import type { Actor } from "./types";

/** Khoá cờ "cho phép đăng nhập nhanh". Chưa có hàng nghĩa là BẬT (mặc định đã chốt trong spec). */
export const QUICK_LOGIN_KEY = "quick_login_enabled";

/** Đọc cờ; không cần đăng nhập vì trang đăng nhập phải đọc. Giá trị lạ trong DB coi như mặc định (bật). */
export async function isQuickLoginEnabled(db: DB): Promise<boolean> {
  const [row] = await db.select({ value: systemSettings.value }).from(systemSettings).where(eq(systemSettings.key, QUICK_LOGIN_KEY));
  return typeof row?.value === "boolean" ? row.value : true;
}

/** Đặt cờ — chỉ quản trị. Mỗi lần ĐỔI giá trị ghi một dòng nhật ký (trước/sau) cùng transaction; đặt lại đúng giá trị hiện tại thì không ghi gì. */
export async function setQuickLoginEnabled(db: DB, actor: Actor, enabled: boolean): Promise<boolean> {
  if (actor.role !== "admin") fail("forbidden", "Chỉ quản trị mới đổi được cài đặt này");
  if (typeof enabled !== "boolean") fail("invalid_input", "Giá trị cài đặt không hợp lệ");
  return db.transaction(async (tx) => {
    const before = await isQuickLoginEnabled(tx as unknown as DB);
    if (before === enabled) return enabled;
    await tx.insert(systemSettings).values({ key: QUICK_LOGIN_KEY, value: enabled, updatedBy: actor.id })
      .onConflictDoUpdate({ target: systemSettings.key, set: { value: enabled, updatedBy: actor.id, updatedAt: new Date() } });
    await writeAudit(tx as unknown as DB, actor, { action: "update", entity: "system_setting", entityId: QUICK_LOGIN_KEY, before: { enabled: before }, after: { enabled } });
    return enabled;
  });
}
