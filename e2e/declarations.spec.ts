import { expect, test } from "@playwright/test";
import { login } from "./helpers";

/**
 * E5-01 — Tổng quan khai báo + ma trận vai trò (AC-28 phần quyền màn, AC-37 phần đã dựng).
 * Ca RD01/KT01/AT01 cần DB demo đã chạy migration 0002 và có 3 tài khoản này (scripts/seed.ts tạo khi seed DB trống).
 */

test("AC-37 admin mở Tổng quan khai báo: Kho đủ, Cơ sở đã dựng (có hoặc thiếu), Cơ sở sắp có không còn", async ({ page }) => {
  await login(page, "AD01");
  await page.goto("/khai-bao");
  await expect(page.getByRole("heading", { name: "Tổng quan khai báo" })).toBeVisible();
  await expect(page.locator('tr[data-key="warehouses"]')).toHaveAttribute("data-status", "ok");
  await expect(page.locator('tr[data-key="sites"]')).not.toHaveAttribute("data-status", "not_built");
  await expect(page.locator("tr[data-key]")).toHaveCount(21);
});

test("BGĐ thấy menu Khai báo và chỉ xem", async ({ page }) => {
  await login(page, "GD01");
  await page.goto("/khai-bao");
  await expect(page.getByText("Bạn chỉ xem. Mỗi trang do phòng ban phụ trách sửa")).toBeVisible();
  await expect(page.getByText("· bạn soạn")).toHaveCount(0);
});

test("công nhân không vào được Tổng quan khai báo", async ({ page }) => {
  await login(page, "CN001");
  await page.goto("/khai-bao");
  await expect(page).toHaveURL(/hien-truong/);
});

for (const [empCode, mine] of [["RD01", "Ngưỡng cảnh báo"], ["KT01", "Khu – ao – bể"], ["AT01", "Bệnh & chỉ tiêu xét nghiệm"]] as const) {
  test(`${empCode} đăng nhập vào thẳng Khai báo, thấy trang mình soạn, không vào được Kho`, async ({ page }) => {
    await login(page, empCode);
    await expect(page).toHaveURL(/\/khai-bao$/);
    await expect(page.getByRole("row").filter({ hasText: mine }).getByText("· bạn soạn")).toBeVisible();
    await page.goto("/kho");
    await expect(page).toHaveURL(/\/khai-bao$/);
  });
}
