import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { and, eq, ne, sql } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import type { Locale } from "@/lib/i18n";
import { users } from "@/lib/db/schema";
import { deriveAccountLabels } from "./account-labels";
import { loadActor } from "./access";
import { fail } from "./errors";
import { isQuickLoginEnabled } from "./settings";
import type { Actor } from "./types";

export const SESSION_COOKIE = "dl_session";
const MAX_AGE = 60 * 60 * 12; // 12 giờ

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET phải dài ≥ 32 ký tự");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);

/** Tên đăng nhập chuẩn hoá: chữ thường, bỏ khoảng trắng hai đầu (ADR 0004). Dùng chung cho đăng nhập, tạo tài khoản và khoá đăng nhập sai. */
export const normalizeEmpCode = (s: string) => s.trim().toLowerCase();

export async function verifyLogin(db: DB, empCode: string, password: string) {
  const code = normalizeEmpCode(empCode);
  if (!code || !password) return null;
  // so khớp không phân biệt hoa thường: tài khoản cũ lưu chữ hoa (AD01…) vẫn đăng nhập được bằng chữ thường
  const [u] = await db.select().from(users).where(sql`lower(${users.empCode}) = ${code}`);
  // so sánh cả khi không có user để thời gian phản hồi như nhau
  const ok = await bcrypt.compare(password, u?.passwordHash ?? "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvali");
  return u && u.active && ok ? u : null;
}

export async function signSession(userId: number) {
  return new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
}

export async function readSession(token: string | undefined): Promise<number | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return typeof payload.uid === "number" ? payload.uid : null;
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = MAX_AGE;

/** Một thông báo cho mọi lý do từ chối đăng nhập nhanh — không lộ tài khoản có tồn tại, bị khoá hay là quản trị. */
export const QUICK_LOGIN_DENIED = "Không đăng nhập nhanh được tài khoản này";

export type QuickLoginAccount = { id: number; empCode: string; name: string; position: string; department: string };

/** Danh sách cho hộp thoại đăng nhập nhanh: tài khoản đang hoạt động, không phải quản trị; rỗng khi công tắc tắt. Không bao giờ chọn cột mật khẩu.
 *  Thứ tự: nhóm phòng ban theo bảng ADR 0004, "Khác" kế cuối, công nhân cuối cùng; trong nhóm theo tên đăng nhập. */
export async function listQuickLoginAccounts(db: DB, locale: Locale = "vi"): Promise<QuickLoginAccount[]> {
  if (!(await isQuickLoginEnabled(db))) return [];
  const rows = await db.select({ id: users.id, empCode: users.empCode, name: users.name, role: users.role })
    .from(users).where(and(eq(users.active, true), ne(users.role, "admin")));
  return rows
    .map((r) => ({ r, l: deriveAccountLabels(r.empCode, r.role, locale) }))
    .sort((a, b) =>
      Number(a.r.role === "worker") - Number(b.r.role === "worker")
      || a.l.groupRank - b.l.groupRank
      || a.l.department.localeCompare(b.l.department, "vi")
      || a.r.empCode.toLowerCase().localeCompare(b.r.empCode.toLowerCase()))
    .map(({ r, l }) => ({ id: r.id, empCode: r.empCode, name: r.name, position: l.position, department: l.department }));
}

/** Trạng thái đăng nhập nhanh cho trang đăng nhập: cờ + danh sách. Đọc cờ hoặc nạp danh sách lỗi (bảng cài đặt chưa có, truy vấn lỗi…)
 *  thì trả cờ tắt + danh sách rỗng và ghi lỗi gốc ra log máy chủ một lần, để form mật khẩu luôn hiện. Không thử lại, không đặt hạn chờ. */
export async function quickLoginPageState(db: DB, locale: Locale = "vi"): Promise<{ enabled: boolean; accounts: QuickLoginAccount[] }> {
  try {
    if (!(await isQuickLoginEnabled(db))) return { enabled: false, accounts: [] };
    return { enabled: true, accounts: await listQuickLoginAccounts(db, locale) };
  } catch (e) {
    console.error("[dang-nhap] không nạp được trạng thái đăng nhập nhanh, ẩn nút", e);
    return { enabled: false, accounts: [] };
  }
}

/** Đăng nhập nhanh không mật khẩu. Kiểm lần lượt: công tắc bật → tài khoản tồn tại → đang hoạt động → không phải quản trị;
 *  sai bước nào cũng `forbidden` cùng một thông báo. Không đụng bộ đếm khoá đăng nhập sai (chỉ `login` quản bộ đếm). */
export async function quickLoginUser(db: DB, userId: number): Promise<Actor> {
  if (!(await isQuickLoginEnabled(db))) fail("forbidden", QUICK_LOGIN_DENIED);
  // id cột serial là int4: số lớn hơn trần làm Postgres báo lỗi vượt kiểu, nên chặn ở đây để vẫn trả cùng lỗi từ chối
  const [u] = Number.isInteger(userId) && userId > 0 && userId <= 2147483647 ? await db.select({ id: users.id, role: users.role, active: users.active }).from(users).where(eq(users.id, userId)) : [];
  if (!u || !u.active || u.role === "admin") fail("forbidden", QUICK_LOGIN_DENIED);
  const actor = await loadActor(db, userId);
  if (!actor) fail("forbidden", QUICK_LOGIN_DENIED);
  return actor!;
}
