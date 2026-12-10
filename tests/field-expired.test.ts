import { describe, expect, it } from "vitest";
import { LOGIN_EXPIRED_PATH, LOGIN_PATH, expiredBannerText, showExpiredBanner, unauthRedirectPath } from "@/lib/field/expired";

const HEAD = "Phiên đã hết hạn. Đăng nhập lại để tiếp tục.";

describe("unauthRedirectPath: cờ hết hạn chỉ khi có dấu phiên mà không có người dùng", () => {
  it("có dấu phiên, không có người dùng (hết hạn, rác, khoá, không còn tồn tại) → trang đăng nhập kèm cờ", () => {
    expect(unauthRedirectPath(true, false)).toBe(LOGIN_EXPIRED_PATH);
    expect(LOGIN_EXPIRED_PATH).toBe("/dang-nhap?phien=het-han");
  });
  it("không có dấu phiên (mở lần đầu, vừa đăng xuất) → trang đăng nhập trần, không cờ", () => {
    expect(unauthRedirectPath(false, false)).toBe(LOGIN_PATH);
    expect(LOGIN_PATH).toBe("/dang-nhap");
  });
  it("có người dùng hợp lệ → không chuyển hướng (dù cờ hay dấu phiên thế nào)", () => {
    expect(unauthRedirectPath(true, true)).toBeNull();
    expect(unauthRedirectPath(false, true)).toBeNull();
  });
});

describe("showExpiredBanner: chỉ đúng giá trị cố định", () => {
  it("đúng giá trị cố định → hiện", () => expect(showExpiredBanner("het-han")).toBe(true));
  it("thẻ HTML, đoạn mã, giá trị khác, rỗng → không hiện", () => {
    for (const v of ["<script>alert(1)</script>", "<b>het-han</b>", "HET-HAN", "het-han ", "1", ""]) expect(showExpiredBanner(v)).toBe(false);
  });
  it("thiếu tham số hoặc tham số lặp (mảng) → không hiện", () => {
    expect(showExpiredBanner(undefined)).toBe(false);
    expect(showExpiredBanner(["het-han", "het-han"])).toBe(false);
  });
  it("mở lại nhiều lần cho kết quả như nhau", () => {
    expect([1, 2, 3].map(() => showExpiredBanner("het-han"))).toEqual([true, true, true]);
  });
});

describe("expiredBannerText: câu chữ banner", () => {
  it("3 dòng chờ → câu ví dụ thứ nhất", () => expect(expiredBannerText(3)).toBe(`${HEAD} 3 dòng chờ đồng bộ vẫn được giữ.`));
  it("0 dòng chờ → chỉ câu đầu", () => expect(expiredBannerText(0)).toBe(HEAD));
  it("1 dòng chờ → câu có số 1", () => expect(expiredBannerText(1)).toBe(`${HEAD} 1 dòng chờ đồng bộ vẫn được giữ.`));
  it("âm, không phải số, NaN, vô cực, số lẻ, thiếu → chỉ câu đầu, không ném lỗi", () => {
    for (const v of [-2, "3", NaN, Infinity, 1.5, null, undefined, {}]) expect(expiredBannerText(v)).toBe(HEAD);
  });
});
