import { expect, test } from "@playwright/test";
import { login } from "./helpers";

/** E5-02 — trang Khai báo > Cơ sở: chỉ Quản trị khai/sửa, vai trò khác chỉ xem, chưa đăng nhập về trang đăng nhập. Cần DB demo đã chạy migration 0004. */

test("chưa đăng nhập vào /khai-bao/co-so thì về trang đăng nhập", async ({ page }) => {
  await page.goto("/khai-bao/co-so");
  await expect(page).toHaveURL(/dang-nhap/);
});

test("admin khai báo cơ sở, thấy ngay dòng vừa tạo, Tổng quan chuyển sang đủ, rồi sửa được", async ({ page }) => {
  const code = `E2E${Date.now().toString().slice(-6)}`;
  await login(page, "AD01");
  await page.goto("/khai-bao/co-so");
  await expect(page.getByRole("heading", { name: "Cơ sở", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Khai báo cơ sở" }).first().click();
  await page.getByLabel("Mã cơ sở").fill(code);
  await page.getByLabel("Tên tổ chức").fill("Cơ sở thử e2e");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  const row = page.locator(`tr[data-site="${code}"]`);
  await expect(row).toContainText("Cơ sở thử e2e");

  await page.goto("/khai-bao");
  await expect(page.locator('tr[data-key="sites"]')).toHaveAttribute("data-status", "ok");

  await page.goto("/khai-bao/co-so");
  await page.locator(`tr[data-site="${code}"]`).getByRole("button", { name: /Sửa/ }).click();
  await page.getByLabel("Tên tổ chức").fill("Cơ sở thử e2e (đã sửa)");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.locator(`tr[data-site="${code}"]`)).toContainText("đã sửa");
});

test("BGĐ chỉ xem: không có nút khai báo hay sửa", async ({ page }) => {
  await login(page, "GD01");
  await page.goto("/khai-bao/co-so");
  await expect(page.getByText("Bạn chỉ xem. Chỉ Quản trị hệ thống khai báo và sửa cơ sở")).toBeVisible();
  await expect(page.getByRole("button", { name: /Khai báo cơ sở|Sửa/ })).toHaveCount(0);
});
