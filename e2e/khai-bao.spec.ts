import { expect, test, type Page } from "@playwright/test";
import { login } from "./helpers";

/** E5-03..08: các trang khai báo dựng bằng khung chung (ADR 0008). Mã sinh theo giờ chạy để chạy lại trên cùng DB demo. */
test.use({ actionTimeout: 8_000 });
const tag = Date.now().toString(36).toUpperCase();

const as = async (page: Page, empCode: string, path: string) => { await page.context().clearCookies(); await login(page, empCode); await page.goto(path); };
/** Chọn trong ô chọn (Astryx Selector) theo nhãn của ô */
async function pick(page: Page, label: string, option: string | RegExp) {
  await page.getByRole("dialog").getByRole("combobox", { name: label }).or(page.getByRole("dialog").getByRole("button", { name: label })).first().click();
  await page.getByRole("option", { name: option }).first().click();
}
const row = (page: Page, text: string) => page.getByRole("row").filter({ hasText: text });

test("Thủ kho khai nhà cung cấp, sửa, ngừng dùng rồi thấy ở phiếu nhập", async ({ page }) => {
  await as(page, "KH01", "/khai-bao/nha-cung-cap");
  await page.getByRole("button", { name: "Thêm nhà cung cấp" }).first().click();
  const box = page.getByRole("dialog");
  await box.getByRole("textbox").first().fill(`ncc-${tag}`);
  await box.getByLabel("Tên nhà cung cấp").fill(`Công ty Thử ${tag}`);
  await box.getByLabel("Email").fill("sai-dinh-dang@x");
  await box.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Email không hợp lệ")).toBeVisible();
  // máy chủ báo lỗi thì những gì đã gõ vẫn còn
  await expect(box.getByLabel("Tên nhà cung cấp")).toHaveValue(`Công ty Thử ${tag}`);
  await box.getByLabel("Email").fill("lienhe@vidu.vn");
  await box.getByRole("button", { name: "Lưu" }).click();
  await expect(row(page, `NCC-${tag}`)).toBeVisible();
  await page.goto("/kho/nhap/moi");
  await page.getByRole("combobox", { name: "Nhà cung cấp" }).or(page.getByRole("button", { name: "Nhà cung cấp" })).first().click();
  await expect(page.getByRole("option", { name: new RegExp(`Công ty Thử ${tag}`) })).toBeVisible();
  await page.goto("/khai-bao/nha-cung-cap");
  await row(page, `NCC-${tag}`).getByRole("button", { name: "Ngừng" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Ngừng" }).click();
  await expect(row(page, `NCC-${tag}`).getByText("Đã ngừng", { exact: true })).toBeVisible();
});

test("ATSH thêm khu, BGĐ duyệt thì có hiệu lực; người khác chỉ xem", async ({ page }) => {
  await as(page, "AT01", "/khai-bao/khu-sach-ban");
  await page.getByRole("button", { name: "Thêm khu" }).first().click();
  const box = page.getByRole("dialog");
  await box.getByRole("textbox").first().fill(`KHU-${tag}`);
  await box.getByLabel("Tên khu").fill("Khu ấu trùng");
  await box.getByLabel("Mức an toàn").fill("3");
  await box.getByLabel("Lý do").fill("Khai lần đầu");
  await box.getByRole("button", { name: "Gửi duyệt" }).click();
  await expect(page.locator("li[data-revision]").filter({ hasText: `KHU-${tag}` }).getByText("Chờ duyệt")).toBeVisible();
  await expect(row(page, `KHU-${tag}`)).toHaveCount(0);

  await as(page, "GD01", "/khai-bao/duyet");
  const title = `Khu sạch–bẩn & điểm kiểm soát ra vào: KHU-${tag} · Khu ấu trùng`;
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.getByRole("button", { name: `Duyệt ${title}` }).click();
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);
  await page.goto("/khai-bao/khu-sach-ban");
  await expect(row(page, `KHU-${tag}`).getByText("Đang dùng", { exact: true })).toBeVisible();
  await expect(page.locator("[data-readonly=zones]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Thêm khu" })).toHaveCount(0);
});

test("Kỹ thuật thêm ao cần diện tích, chọn khu đã duyệt", async ({ page }) => {
  await as(page, "KT01", "/khai-bao/be");
  await page.getByRole("button", { name: "Thêm bể" }).first().click();
  const box = page.getByRole("dialog");
  await box.getByRole("textbox").first().fill(`AO-${tag}`);
  await pick(page, "Trại", /TG1 ·/);
  await pick(page, "Loại", "Ao thương phẩm");
  await box.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Ao thương phẩm cần diện tích (m²)")).toBeVisible();
  await box.getByLabel("Diện tích (m²)").fill("1200,5");
  await box.getByRole("button", { name: "Lưu" }).click();
  await expect(box).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Tìm bể" }).fill(`AO-${tag}`);
  await expect(row(page, `AO-${tag}`)).toContainText("1.200,5 m²");
});

test("Quản trị thấy từng trang khai báo là một mục menu riêng nhưng không sửa trang của phòng khác", async ({ page }) => {
  await as(page, "AD01", "/khai-bao/nhan-vien");
  const menu = page.getByRole("navigation", { name: "Điều hướng chính" });
  for (const g of ["Khu – ao – bể", "Danh sách kho", "Ngưỡng cảnh báo", "Đơn vị tính", "Thiết bị"]) await expect(menu.getByRole("link", { name: g, exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Nhân viên", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: "Thêm nhân viên" }).first()).toBeVisible();
  await page.goto("/khai-bao/nguong");
  await expect(page.locator("[data-readonly=thresholds]")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Sửa/ })).toHaveCount(0);
});
