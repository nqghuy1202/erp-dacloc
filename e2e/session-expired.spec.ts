import { expect, test } from "@playwright/test";

// Phiên hết hạn (ticket 10): dấu phiên rác → về /dang-nhap kèm cờ + banner; không dấu phiên → không cờ; cờ lạ → không banner, không chép chữ từ địa chỉ.
const EXPIRED = "Phiên đã hết hạn. Đăng nhập lại để tiếp tục.";

test("dấu phiên rác: về trang đăng nhập kèm cờ và hiện banner", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "dl_session", value: "rac.rac.rac", url: baseURL! }]);
  await page.goto("/hien-truong");
  await expect(page).toHaveURL(/\/dang-nhap\?phien=het-han$/);
  await expect(page.getByText(EXPIRED).first()).toBeAttached();
});

test("không có dấu phiên: về trang đăng nhập không cờ, không banner", async ({ page }) => {
  await page.goto("/hien-truong");
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByText(EXPIRED)).toHaveCount(0);
});

test("cờ mang giá trị lạ: không banner, chữ của địa chỉ không hiện lên trang", async ({ page }) => {
  await page.goto("/dang-nhap?phien=%3Cb%3Eabc123%3C%2Fb%3E");
  await expect(page.getByText(EXPIRED)).toHaveCount(0);
  await expect(page.getByText("abc123")).toHaveCount(0);
});
