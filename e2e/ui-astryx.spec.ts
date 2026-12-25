import { expect, test, type Page } from "@playwright/test";
import { login } from "./helpers";

// Giai đoạn 1 chuyển UI sang Astryx (design-spec 12 v5): khung AppShell, bảng Lô ương tìm/sắp xếp, M1 nút việc kế tiếp.
// Ảnh nghiệm thu lưu ở docs/app-map/_screens/astryx/ (design-spec 12 §Nghiệm thu).
const SHOT = "docs/app-map/_screens/astryx";
const shot = (page: Page, name: string, fullPage = true) => page.screenshot({ path: `${SHOT}/${name}.png`, fullPage });

async function setTheme(page: Page, mode: "light" | "dark") {
  await page.context().addCookies([{ name: "theme", value: mode, domain: new URL(page.url()).hostname, path: "/" }]);
  await page.goto(page.url(), { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
}

test("S1 tổng quan: khung Astryx + nút chính 'Xem trại chậm nhất'", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await login(page, "GD01");
  await expect(page.getByRole("navigation", { name: "Điều hướng chính" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Xem trại chậm nhất/ })).toBeVisible();
  await setTheme(page, "light");
  await shot(page, "S1-1280-sang");
  await setTheme(page, "dark");
  await shot(page, "S1-1280-toi");
  await setTheme(page, "light");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  await shot(page, "S1-375-sang");
});

test("S6 lô ương: tìm không dấu lọc dòng, cột sắp xếp được", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await login(page, "GD01");
  await setTheme(page, "light");
  await page.goto("/san-xuat/lo?farm=all&status=all");
  const rows = page.locator("tbody tr");
  const before = await rows.count();
  test.skip(before === 0, "DB mẫu chưa có lô");
  await shot(page, "S6-1280-sang");
  const firstCode = (await rows.first().locator("td").nth(1).innerText()).trim();
  await page.getByRole("searchbox", { name: "Tìm mã lô, bể, trại" }).fill(firstCode.toLowerCase());
  await expect(page).toHaveURL(/[?&]q=/);
  await expect(rows.first()).toContainText(firstCode);
  expect(await rows.count()).toBeLessThanOrEqual(before);
  await page.getByRole("searchbox", { name: "Tìm mã lô, bể, trại" }).fill("zzz-khong-co");
  await expect(page.getByRole("heading", { name: "Không có lô nào khớp bộ lọc" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Tìm mã lô, bể, trại" }).fill("");
  const est = page.getByRole("columnheader", { name: /Ước lượng/ });
  await est.getByRole("button").click();
  await expect(est).toHaveAttribute("aria-sort", /ascending|descending/);
  await setTheme(page, "dark");
  await shot(page, "S6-1280-toi");
});

test("khung: ẩn menu bằng nút trên thanh đầu và nhớ lựa chọn sau khi tải lại", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await login(page, "GD01");
  const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
  await page.getByRole("button", { name: "Ẩn menu" }).click();
  await expect(nav).toBeHidden();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Mở menu" })).toBeVisible();
  await expect(nav).toBeHidden();
  await page.getByRole("button", { name: "Mở menu" }).click();
  await expect(nav).toBeVisible();
});

test("khung máy tính bảng dọc: dải biểu tượng, mở menu đầy đủ đè lên nội dung", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1194 });
  await login(page, "GD01");
  await page.getByRole("button", { name: "Mở menu" }).click();
  const menu = page.getByRole("dialog", { name: "Điều hướng chính" });
  await menu.getByRole("link", { name: "Tra mã lô / QR" }).click();
  await expect(page).toHaveURL(/truy-xuat/);
  await expect(menu).toBeHidden();
  await shot(page, "khung-834", false);
});

test("danh sách máy chủ: ô tìm theo địa chỉ khi đi bằng menu, đổi lọc ngay sau khi gõ không mất từ khoá", async ({ page }) => {
  await login(page, "GD01");
  await page.goto("/san-xuat/lo?q=tg1-b0");
  const box = page.getByRole("searchbox", { name: "Tìm mã lô, bể, trại" });
  await expect(box).toHaveValue("tg1-b0");
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: "Lô ương" }).click();
  await expect(box).toHaveValue("");
  await page.waitForTimeout(600); // quá thời gian chờ gõ: không được tự ghi lại từ khoá cũ
  await expect(page).not.toHaveURL(/q=/);
  await box.fill("tg2");
  await page.getByRole("combobox", { name: "Trạng thái" }).click();
  await page.getByRole("option", { name: "Mọi trạng thái" }).click();
  await expect(page).toHaveURL(/status=all/);
  await expect(page).toHaveURL(/q=tg2/);
  await expect(box).toHaveValue("tg2");
});

test("điện thoại: xoay ngang khi đang nhập, hộp thoại và chữ đã gõ còn nguyên", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "AD01");
  await page.goto("/cai-dat/nguoi-dung");
  await page.getByRole("button", { name: "Sửa trại" }).filter({ visible: true }).first().click();
  const dialog = page.getByRole("dialog");
  const box = dialog.getByRole("checkbox").first();
  const was = await box.isChecked();
  await box.click();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(box).toBeVisible();
  expect(await box.isChecked()).toBe(!was);
});

test("form thiếu ô bắt buộc: báo lỗi ở góc trên bên phải, nổi trên hộp thoại, không chen vào ô", async ({ page }) => {
  await login(page, "AD01");
  await page.goto("/cai-dat/nguoi-dung", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Thêm người dùng" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Thêm người dùng" });
  await dialog.getByRole("button", { name: "Thêm người dùng" }).click();
  const alert = page.getByRole("alert").filter({ hasText: "Bạn nhập thiếu thông tin hoặc có ô chưa đúng" });
  await expect(alert).toBeVisible();
  await expect(alert).toContainText("Nhập họ tên");
  await expect(alert).toContainText("Chọn vai trò");
  const box = (await alert.boundingBox())!, view = page.viewportSize()!;
  expect(box.y).toBeLessThan(100);
  expect(view.width - box.x - box.width).toBeLessThan(32);
  // bấm đóng được dù hộp thoại đang chặn phần còn lại, và hộp thoại vẫn mở
  await alert.getByRole("button", { name: "Đóng thông báo" }).click();
  await expect(alert).toHaveCount(0);
  await expect(dialog).toBeVisible();
});

test("lưới nhập phiếu: Enter xuống dòng dưới, Esc trả giá trị cũ", async ({ page }) => {
  await login(page, "KH01");
  await page.goto("/kho/nhap/moi");
  await page.getByRole("button", { name: "Thêm dòng vật tư" }).click();
  const qty = page.getByLabel("Số lượng dòng 1");
  await qty.fill("5");
  await qty.press("Enter");
  await expect(page.getByLabel("Số lượng dòng 2")).toBeFocused();
  await qty.fill("99");
  await qty.press("Escape");
  await expect(qty).toHaveValue("5");
});

test.describe("M1", () => {
// service worker PWA giữ điều hướng /hien-truong khi tải lại trong test → chặn để đo giao diện
test.use({ serviceWorkers: "block" });
test("M1 hôm nay (mobile): nút 'Ghi việc kế tiếp' ở vùng ngón cái", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page, "CN001");
  await page.goto("/hien-truong", { waitUntil: "domcontentloaded" });
  await setTheme(page, "light");
  const next = page.getByRole("link", { name: /Ghi việc kế tiếp/ });
  if (await next.count()) {
    const box = await next.boundingBox();
    expect(box && box.y > 812 / 2).toBeTruthy();
    expect(box && box.height >= 48).toBeTruthy();
  }
  await shot(page, "M1-375-sang");
  await setTheme(page, "dark");
  await shot(page, "M1-375-toi");
});
});

// Giai đoạn 2 (design-spec 12 v5): form trên Astryx — chỉ mở/đóng, KHÔNG gửi (DB mẫu chỉ đọc).
test("S16 thêm người dùng: Sheet là hộp thoại Astryx, ô chọn vai trò mở được, đóng không gửi", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await login(page, "AD01");
  await page.goto("/cai-dat/nguoi-dung", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Thêm người dùng" }).first().click();
  const drawer = page.getByRole("dialog", { name: "Thêm người dùng" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("textbox", { name: "Mã nhân viên" })).toBeVisible();
  await drawer.getByRole("button", { name: /^Vai trò/ }).click();
  await expect(page.getByRole("option").first()).toBeVisible();
  await shot(page, "S16-1280-sheet-sang", false);
  await page.keyboard.press("Escape");
  await drawer.getByRole("button", { name: /Đóng|Close/ }).first().click();
  await expect(drawer).toBeHidden();
});

test("S7 huỷ lô: hỏi xác nhận nêu số con, Quay lại thì không gửi", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await login(page, "TT01");
  await page.goto("/san-xuat/su-co", { waitUntil: "domcontentloaded" });
  const open = page.getByRole("button", { name: "Xử lý sự cố" }).first();
  test.skip((await open.count()) === 0, "Không có sự cố mở");
  await open.click();
  const drawer = page.getByRole("dialog", { name: "Xử lý sự cố" });
  await drawer.getByText("Huỷ lô", { exact: true }).first().click();
  await drawer.getByRole("textbox", { name: "Lý do huỷ" }).fill("kiểm thử giao diện — không gửi");
  await drawer.getByRole("button", { name: "Huỷ lô" }).click();
  const dlg = page.getByRole("alertdialog");
  await expect(dlg).toContainText(/con của lô/);
  await shot(page, "S7-1280-xac-nhan", false);
  await dlg.getByRole("button", { name: "Quay lại" }).click();
  await expect(dlg).toBeHidden();
  await expect(drawer).toBeVisible();
});

test("S4 danh sách: ô tìm lọc dòng bảng tĩnh", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await login(page, "GD01");
  await page.goto("/san-xuat/bo-me", { waitUntil: "domcontentloaded" });
  const box = page.getByRole("searchbox", { name: "Tìm mã đàn, trại, nguồn" });
  test.skip((await box.count()) === 0, "DB mẫu chưa có đàn");
  await box.fill("zzz-khong-co");
  await expect(page.getByRole("heading", { name: "Không có đàn nào khớp bộ lọc" })).toBeVisible();
});

test("S9 chốt phiếu: hỏi xác nhận nêu hậu quả, Quay lại thì không gửi", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await login(page, "XN01");
  await page.goto("/xet-nghiem", { waitUntil: "domcontentloaded" });
  const first = page.locator('a[href^="/xet-nghiem/"]').first();
  test.skip((await first.count()) === 0, "Không có mẫu chờ");
  await page.goto((await first.getAttribute("href"))!, { waitUntil: "domcontentloaded" });
  await page.locator("h1").first().waitFor();
  const confirm = page.getByRole("main").getByRole("button", { name: "Chốt phiếu" });
  test.skip((await confirm.count()) === 0, "Phiếu đã chốt");
  await confirm.click();
  const dlg = page.getByRole("alertdialog");
  await expect(dlg).toContainText("không sửa được");
  await shot(page, "S9-1280-xac-nhan", false);
  await dlg.getByRole("button", { name: "Quay lại" }).click();
  await expect(dlg).toBeHidden();
  await expect(page).toHaveURL(/xet-nghiem\/\d+/);
});
