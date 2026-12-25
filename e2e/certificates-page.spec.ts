import { expect, test } from "@playwright/test";
import { login } from "./helpers";

/** E5-02 (AC-57, AC-58) — Khai báo > Cơ sở: giấy xác nhận + bảng bể theo trại + nạp từ tệp. Quản trị nạp được; vai trò khác chỉ xem; chưa đăng nhập về đăng nhập. Cần DB demo đã chạy migration và có ít nhất một cơ sở. */

const RUN = Date.now().toString().slice(-6); // mỗi lần chạy một mã, một trại và một bể, chạy lại không trùng
const IDENT = `99-99999-${RUN}-9-II17-${RUN.slice(3)}`;
const CSV = [
  "farmName,tankName,identCode,areaM2,address",
  `Trại E2E ${RUN},Bể ${RUN} – Trại E2E,${IDENT},"12,25","Ấp 1"`,
  "Trại E2E,Bể 2 – Trại E2E,not-a-code,30,",
].join("\n");

test("chưa đăng nhập vào /khai-bao/co-so thì về trang đăng nhập", async ({ page }) => {
  await page.goto("/khai-bao/co-so");
  await expect(page).toHaveURL(/dang-nhap/);
});

test("admin nạp giấy từ tệp: thấy số dòng đã lưu, dòng lỗi bằng lời, giấy và bể ngay trên trang", async ({ page }) => {
  const certNo = `E2E-${Date.now().toString().slice(-6)}`;
  await login(page, "AD01");
  await page.goto("/khai-bao/co-so");
  await page.getByRole("button", { name: "Nạp giấy từ tệp" }).first().click();
  await page.getByLabel("Số giấy").fill(certNo);
  await page.getByLabel("Ngày cấp").fill("2026-11-20");
  await page.getByLabel("Cơ quan cấp").fill("Chi cục thử e2e");
  await page.getByLabel("Tệp CSV").setInputFiles({ name: "giay.csv", mimeType: "text/csv", buffer: Buffer.from(CSV, "utf8") });
  await page.getByRole("button", { name: "Nạp giấy", exact: true }).click();
  await expect(page.getByRole("dialog").locator("div[role=status]")).toContainText("1 dòng đã lưu, 1 dòng lỗi");
  await expect(page.getByRole("dialog").locator("div[role=status]")).toContainText("Mã số nhận diện không đúng mẫu");
  await expect(page.locator(`tr[data-cert="${certNo}"]`)).toContainText("Hiệu lực");
  await expect(page.locator(`tr[data-tank-ident="${IDENT}"]`)).toContainText("12,25 m²");
});

test("BGĐ chỉ xem: thấy giấy và bảng bể nhưng không có thao tác nạp giấy", async ({ page }) => {
  await login(page, "GD01");
  await page.goto("/khai-bao/co-so");
  await expect(page.getByText("Giấy xác nhận cơ sở nuôi").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Nạp giấy từ tệp/ })).toHaveCount(0);
});
