import { expect, test } from "@playwright/test";
import { login } from "./helpers";

// Đăng nhập nhanh (ticket 02): nút phụ ở trang đăng nhập khi công tắc bật; danh sách gồm cả quản trị (ADR 0005).
// Cần seed mẫu: GD01 "Nguyễn Văn An" (ban giám đốc, trang chính "/"), AD01 (quản trị).

test("đăng nhập nhanh: mở hộp thoại, bấm một tài khoản, tới trang chính của vai trò", async ({ page }) => {
  await page.goto("/dang-nhap");
  await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
  const dialog = page.getByRole("dialog", { name: "Đăng nhập nhanh" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /Nguyễn Văn An/ }).click();
  await expect(page).not.toHaveURL(/dang-nhap/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Tổng quan khu sản xuất" })).toBeVisible();
});

test("đăng nhập nhanh bằng tài khoản Quản trị", async ({ page }) => {
  await page.goto("/dang-nhap");
  await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
  await page.getByRole("dialog", { name: "Đăng nhập nhanh" }).getByRole("button", { name: /Quản trị hệ thống/ }).first().click();
  await expect(page).not.toHaveURL(/dang-nhap/, { timeout: 20_000 });
  await page.goto("/cai-dat/nguoi-dung");
  await expect(page.getByRole("heading", { name: "Người dùng & quyền" })).toBeVisible();
});

test.describe("điện thoại 375", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("đăng nhập nhanh bằng tấm trượt: gom nhóm, Esc đóng, chạm tài khoản tới trang chính của vai", async ({ page }) => {
    await page.goto("/dang-nhap");
    // bản điện thoại: nhóm hai ô nhập; bản màn rộng bị ẩn
    await expect(page.locator("#m-empCode")).toBeVisible();
    await expect(page.locator("#empCode")).toBeHidden();
    await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
    const sheet = page.getByRole("dialog", { name: "Đăng nhập nhanh" });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("heading").first()).toBeVisible();
    await expect(sheet.getByRole("button", { name: /Quản trị hệ thống/ }).first()).toBeAttached();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
    await sheet.getByRole("button", { name: /Nguyễn Văn An/ }).click();
    await expect(page).not.toHaveURL(/dang-nhap/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Tổng quan khu sản xuất" })).toBeVisible();
  });
});

test("hộp đăng nhập nhanh: tìm không dấu theo tên hoặc mã, không khớp thì nói rõ, mở lại thì ô tìm trống", async ({ page }) => {
  await page.goto("/dang-nhap");
  await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
  const dialog = page.getByRole("dialog", { name: "Đăng nhập nhanh" });
  const box = dialog.getByRole("searchbox", { name: "Tìm tên hoặc mã nhân viên" });
  await box.fill("nguyen van an");
  await expect(dialog.getByText("GD01")).toBeVisible();
  await expect(dialog.getByText("KH01")).toHaveCount(0);
  await box.press("Enter"); // Enter trong ô tìm không gửi form
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await box.fill("zzz");
  await expect(dialog.getByText("Không có tài khoản nào khớp.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Đăng nhập nhanh" }).click();
  await expect(box).toHaveValue("");
});

test("đăng nhập lỗi: bỏ trống hoặc sai đều báo ở góc trên bên phải, form không có câu lỗi", async ({ page }) => {
  await page.goto("/dang-nhap");
  const submit = page.getByRole("button", { name: "Đăng nhập", exact: true });
  await submit.click();
  await expect(page.getByRole("alert").filter({ hasText: "Nhập mã nhân viên" })).toContainText("Nhập mật khẩu");
  await page.locator("#empCode").fill(`sai${Date.now()}`);
  await page.locator("#password").fill("sai");
  await submit.click();
  const alert = page.getByRole("alert").filter({ hasText: "Mã nhân viên hoặc mật khẩu không đúng" });
  await expect(alert).toBeVisible();
  await expect(page.locator("form").getByText("không đúng")).toHaveCount(0);
  const box = (await alert.boundingBox())!;
  expect(box.y).toBeLessThan(40);
  expect(page.viewportSize()!.width - box.x - box.width).toBeLessThan(32);
  await page.locator("#password").pressSequentially("x"); // bắt đầu sửa thì thông báo tự tắt
  await expect(alert).toHaveCount(0);
});

test("nút mắt hiện và ẩn mật khẩu", async ({ page }) => {
  await page.goto("/dang-nhap");
  const eye = page.getByRole("button", { name: "Hiện mật khẩu" });
  await eye.click();
  await expect(page.locator("#password")).toHaveAttribute("type", "text");
  await eye.click();
  await expect(page.locator("#password")).toHaveAttribute("type", "password");
});

test("màn rộng 1280 dùng bản hai nửa, ẩn bản điện thoại", async ({ page }) => {
  await page.goto("/dang-nhap");
  await expect(page.locator("#m-empCode")).toBeHidden();
  await expect(page.locator("#empCode")).toBeVisible();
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
