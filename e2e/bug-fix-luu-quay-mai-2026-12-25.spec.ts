import { expect, test } from "@playwright/test";
import { login } from "./helpers";

// Hồi quy: máy chủ đã trả kết quả nhưng React không vẽ ra: lưu xong nút quay mãi, trưởng trại đăng nhập thấy nội dung trắng
// (components/shell/wake.tsx). Lỗi lúc có lúc không nên mỗi ca làm vài lượt.

test("lưu cơ sở ba lần liên tiếp: lần nào ngăn cũng đóng và dòng mới hiện", async ({ page }) => {
  await login(page, "AD01");
  for (let i = 0; i < 3; i++) {
    const code = `LQM${Date.now().toString().slice(-7)}`;
    await page.goto("/khai-bao/co-so");
    await page.getByRole("button", { name: "Khai báo cơ sở" }).first().click();
    await page.getByLabel("Mã cơ sở").fill(code);
    await page.getByLabel("Tên tổ chức").fill("Cơ sở thử lưu");
    await page.getByRole("button", { name: "Lưu", exact: true }).click();
    await expect(page.locator(`tr[data-site="${code}"]`)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

for (const n of [1, 2, 3]) {
  test(`trưởng trại một trại đăng nhập là thấy ngay lưới bể (lượt ${n})`, async ({ page }) => {
    await login(page, "TT01");
    await expect(page).toHaveURL(/\/san-xuat\/trai\/\d+/);
    await expect(page.getByText("TG1-B01").first()).toBeVisible();
  });
}
