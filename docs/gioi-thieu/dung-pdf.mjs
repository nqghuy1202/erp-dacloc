// Dựng tệp PDF giới thiệu từ trang HTML cùng thư mục, bằng Chromium của Playwright đã cài sẵn trong repo.
// Chạy ở gốc repo: node docs/gioi-thieu/dung-pdf.mjs
import { chromium } from "playwright";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(join(dir, "gioi-thieu-he-thong.html")).href, { waitUntil: "load" });
  // Mỗi trang là một khối cố định khổ A4; nội dung tràn khỏi khối là lỗi trình bày, báo ngay thay vì cắt im lặng.
  const tran = await page.evaluate(() => [...document.querySelectorAll(".trang")]
    .map((t, i) => ({ trang: i + 1, thua: t.scrollHeight - t.clientHeight })).filter((t) => t.thua > 1));
  if (tran.length) throw new Error(`Nội dung tràn trang: ${JSON.stringify(tran)}`);
  const out = join(dir, "gioi-thieu-he-thong-erp-dac-loc.pdf");
  await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
  console.log(`Đã dựng ${out}`);
} finally {
  await browser.close();
}
