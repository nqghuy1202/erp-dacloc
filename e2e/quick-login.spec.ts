import { expect, test } from "@playwright/test";
import { login } from "./helpers";

// Đăng nhập nhanh (ticket 02): nút phụ ở trang đăng nhập khi công tắc bật; danh sách không có quản trị.
// Cần seed mẫu: GD01 "Nguyễn Văn An" (ban giám đốc, trang chính "/"), AD01 (quản trị).

test("đăng nhập nhanh: mở hộp thoại, bấm tài khoản không phải quản trị, tới trang chính của vai trò", async ({ page }) => {
  await page.goto("/dang-nhap");
  await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
  const dialog = page.getByRole("dialog", { name: "Đăng nhập nhanh" });
  await expect(dialog).toBeVisible();
  // quản trị không có trong danh sách
  await expect(dialog.getByText("Quản trị hệ thống")).toHaveCount(0);
  await dialog.getByRole("button", { name: /Nguyễn Văn An/ }).click();
  await expect(page).not.toHaveURL(/dang-nhap/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Tổng quan khu sản xuất" })).toBeVisible();
});

test("quản trị tắt công tắc thì trang đăng nhập không còn nút đăng nhập nhanh", async ({ page, browser }) => {
  await login(page, "AD01");
  await page.goto("/cai-dat/nguoi-dung");
  const sw = page.getByRole("switch", { name: /Cho phép đăng nhập nhanh/ });
  await expect(sw).toBeChecked();
  try {
    await sw.click();
    await expect(page.getByText("Đã tắt đăng nhập nhanh").first()).toBeVisible({ timeout: 20_000 });
    const guest = await browser.newContext();
    try {
      const p = await guest.newPage();
      await p.goto("/dang-nhap");
      await expect(p.getByRole("button", { name: "Đăng nhập", exact: true })).toBeVisible();
      await expect(p.getByRole("button", { name: "Đăng nhập nhanh" })).toHaveCount(0);
    } finally {
      await guest.close();
    }
  } finally {
    // trả công tắc về mặc định (bật) để các kịch bản khác không bị ảnh hưởng
    if (!(await sw.isChecked())) {
      await sw.click();
      await expect(page.getByText("Đã bật đăng nhập nhanh").first()).toBeVisible({ timeout: 20_000 });
    }
  }
});
