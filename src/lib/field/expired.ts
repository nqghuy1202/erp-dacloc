/** Phiên hết hạn: cờ cố định trên địa chỉ trang đăng nhập + câu chữ banner. Toàn hàm thuần (test ở tests/field-expired.test.ts). */

/** Địa chỉ trang đăng nhập kèm cờ "phiên hết hạn" — giá trị cố định, trang không chép gì từ địa chỉ. */
export const EXPIRED_PARAM = "phien";
export const EXPIRED_VALUE = "het-han";
export const LOGIN_PATH = "/dang-nhap";
export const LOGIN_EXPIRED_PATH = `${LOGIN_PATH}?${EXPIRED_PARAM}=${EXPIRED_VALUE}`;

/** Trang cần đăng nhập mà không có người dùng hợp lệ → nơi chuyển tới. Có dấu phiên (hết hạn, hỏng, tài khoản không còn dùng được) → kèm cờ;
 *  không có dấu phiên (mở lần đầu, vừa đăng xuất) → không cờ. Có người dùng → null (không chuyển hướng). */
export function unauthRedirectPath(hasSessionToken: boolean, hasUser: boolean): string | null {
  if (hasUser) return null;
  return hasSessionToken ? LOGIN_EXPIRED_PATH : LOGIN_PATH;
}

/** Chỉ đúng giá trị cố định mới hiện banner; mảng (tham số lặp), thẻ HTML, giá trị khác hay thiếu → không. */
export const showExpiredBanner = (param: unknown): boolean => param === EXPIRED_VALUE;

/** Câu chữ banner; số dòng chờ không phải số nguyên dương hữu hạn (0, âm, NaN, không phải số) → chỉ câu đầu. */
export function expiredBannerText(pending: unknown): string {
  const head = "Phiên đã hết hạn. Đăng nhập lại để tiếp tục.";
  if (typeof pending !== "number" || !Number.isInteger(pending) || pending <= 0) return head;
  return `${head} ${pending} dòng chờ đồng bộ vẫn được giữ.`;
}
