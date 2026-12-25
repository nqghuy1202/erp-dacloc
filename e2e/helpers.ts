import { expect, type Page } from "@playwright/test";

export const PASSWORD = process.env.SEED_PASSWORD ?? "";

export async function login(page: Page, empCode: string) {
  if (!PASSWORD) throw new Error("Cần SEED_PASSWORD (mật khẩu tài khoản mẫu)");
  await page.goto("/dang-nhap");
  // hai bản form cùng nằm trong trang, CSS chọn bản theo cỡ màn (#m-* cho điện thoại)
  await page.locator("#empCode, #m-empCode").filter({ visible: true }).fill(empCode);
  await page.locator("#password, #m-password").filter({ visible: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /^(Đăng nhập|Sign in)$/ }).click();
  // DB cloud (Supabase) có thể chậm ở lần đăng nhập đầu sau khi khởi động
  await expect(page).not.toHaveURL(/dang-nhap/, { timeout: 20_000 });
}
