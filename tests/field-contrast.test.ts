import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Tương phản của bảng kiểu hiện trường: đọc biến màu từ field.css, trộn lớp trong suốt với nền bên dưới,
// tính tỉ lệ WCAG cho từng cặp chữ/nền (danh sách theo mockup đã duyệt). Mọi cặp phải từ 4,5:1 ở sáng và tối.
const css = readFileSync(path.resolve(import.meta.dirname, "../src/app/hien-truong/field.css"), "utf8");

/** Lấy thân khối đứng sau `selector {` (khối phẳng, không lồng). */
function block(selector: string): string {
  const i = css.indexOf(`${selector} {`);
  if (i < 0) throw new Error(`Thiếu khối ${selector}`);
  return css.slice(i + selector.length + 2, css.indexOf("}", i));
}
function vars(body: string): Record<string, string> {
  return Object.fromEntries([...body.matchAll(/--hf-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const LIGHT = vars(block(":root"));
const DARK = vars(block(':root[data-theme="dark"]'));
const SYSTEM_DARK = vars(block(':root:not([data-theme])'));

type RGBA = [number, number, number, number];
function parse(c: string): RGBA {
  const hex = c.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [parseInt(hex[1].slice(0, 2), 16), parseInt(hex[1].slice(2, 4), 16), parseInt(hex[1].slice(4, 6), 16), 1];
  const m = c.match(/^rgba?\(([^)]+)\)$/);
  if (!m) throw new Error(`Không đọc được màu: ${c}`);
  const p = m[1].split(",").map((x) => parseFloat(x));
  return [p[0], p[1], p[2], p[3] ?? 1];
}
function over(top: RGBA, bottom: RGBA): RGBA {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1) as RGBA;
}
/** Trộn các lớp từ dưới lên; lớp đầu tiên phải đặc. */
function flatten(layers: string[], v: Record<string, string>): RGBA {
  const cols = layers.map((l) => parse(l.startsWith("#") ? l : (v[l] ?? (() => { throw new Error(`Thiếu biến --hf-${l}`); })())));
  if (cols[0][3] !== 1) throw new Error("Lớp nền dưới cùng phải đặc");
  return cols.slice(1).reduce((acc, c) => over(c, acc), cols[0]);
}
const lin = (x: number) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = (c: RGBA) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
function ratio(a: RGBA, b: RGBA) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }

/** [tên, chữ, các lớp nền từ dưới lên]. Chữ/nền viết "#rrggbb" là màu cố định không theo biến. */
type Pair = [string, string, string[]];
const PAIRS: Pair[] = [
  ["nền: chính", "label", ["bg"]], ["nền: phụ (tiêu đề phụ, chú thích)", "label2", ["bg"]],
  ["nền: tiêu đề nhóm đỏ", "red", ["bg"]],
  ["ô: chính", "label", ["cell"]], ["ô: phụ", "label2", ["cell"]], ["ô: dấu tích, nút chữ", "tint-text", ["cell"]], ["ô: nút xóa/lỗi", "red", ["cell"]],
  ["ô: biểu tượng cam", "orange", ["cell"]],
  ["nhóm trong tấm (tối): chính", "label", ["cell2"]], ["nhóm trong tấm: phụ", "label2", ["cell2"]],
  ["nhóm trong tấm: nhấn", "tint-text", ["cell2"]], ["nhóm trong tấm: đỏ", "red", ["cell2"]],
  ["tấm: chính", "label", ["sheet"]], ["tấm: phụ", "label2", ["sheet"]],
  ["kính trên nền: chữ viên đồng bộ", "label", ["bg", "glass"]], ["kính: tab chưa chọn", "label2", ["bg", "glass"]],
  ["kính: biểu tượng đồng bộ ổn", "tint-text", ["bg", "glass"]], ["kính: biểu tượng đồng bộ chờ", "orange", ["bg", "glass"]],
  ["kính: thông báo lỗi", "red", ["bg", "glass"]],
  ["kính: tab đang chọn", "tint-text", ["bg", "glass", "fill"]],
  ["kính trên ô: chữ", "label", ["cell", "glass"]], ["kính trên ô: tab chưa chọn", "label2", ["cell", "glass"]],
  ["kính trên khung ngắm: nút đèn", "label", ["cam", "glass"]],
  ["viên: mặc định", "label", ["cell", "fill2"]], ["viên: đỏ", "red", ["cell", "red-soft"]], ["viên: cam", "orange", ["cell", "orange-soft"]],
  ["viên: xanh lá", "tint-text", ["cell", "tint-soft"]], ["viên: xanh dương", "blue", ["cell", "blue-soft"]],
  ["viên trên nền: mặc định", "label", ["bg", "fill2"]], ["viên trên nền: đỏ", "red", ["bg", "red-soft"]],
  ["viên trên nền: cam", "orange", ["bg", "orange-soft"]], ["viên trên nền: xanh lá", "tint-text", ["bg", "tint-soft"]],
  ["viên trên nền: xanh dương", "blue", ["bg", "blue-soft"]],
  ["viên trong tấm: mặc định", "label", ["cell2", "fill2"]], ["viên trong tấm: đỏ", "red", ["cell2", "red-soft"]],
  ["nút chính", "on-tint", ["tint-fill"]], ["nút xám", "label", ["bg", "fill2"]], ["nút xám trên ô", "label", ["cell", "fill2"]],
  ["nút nhuộm nhẹ", "tint-text", ["bg", "tint-soft"]], ["nút nhuộm nhẹ trên ô", "tint-text", ["cell", "tint-soft"]],
  ["nút nhuộm đỏ nhẹ", "red", ["bg", "red-soft"]], ["nút chữ", "tint-text", ["bg"]],
  ["biển mã bể", "label", ["cell", "fill"]], ["biển mã bể mờ (dòng đã xong)", "label2", ["cell", "fill"]],
  ["nút +/− số", "label", ["cell", "fill2"]],
  ["phân đoạn: nhãn", "label", ["bg", "fill2"]], ["phân đoạn: nhãn trên ô", "label", ["cell", "fill2"]],
  ["ô nhập: chữ", "label", ["bg", "fill"]],
  ["ô nhập trên ô: chữ", "label", ["cell", "fill"]], ["ô nhập trên ô: gợi ý", "label2", ["cell", "fill"]],
  ["ô nhập: lỗi", "red", ["bg"]],
  ["phân đoạn đang chọn", "label", ["cell"]],
  ["thông báo nổi trên ô: nhấn", "tint-text", ["cell", "glass"]], ["thông báo nổi trên ô: lỗi", "red", ["cell", "glass"]],
  ["biểu tượng người dùng", "tint-text", ["cell", "tint-soft"]],
  ["khung ngắm: chữ", "on-cam", ["cam"]],
  ["logo", "#108040", ["#ffffff"]],
];

describe("tương phản bảng kiểu hiện trường (WCAG 4,5:1)", () => {
  it("danh sách có đủ 57 cặp theo mockup", () => expect(PAIRS.length).toBeGreaterThanOrEqual(57));

  it("khối biến màu theo máy tối trùng khối tối chọn tay", () => expect(SYSTEM_DARK).toEqual(DARK));
  it("mọi biến màu của khối sáng đều có giá trị tối", () => expect(Object.keys(DARK).sort()).toEqual(Object.keys(LIGHT).sort()));

  for (const [mode, v] of [["sáng", LIGHT], ["tối", DARK]] as const) {
    it(`mọi cặp chữ/nền đạt từ 4,5:1 ở bản ${mode}`, () => {
      const bad: string[] = [];
      for (const [name, fg, bgLayers] of PAIRS) {
        const bg = flatten(bgLayers, v);
        // chữ trong suốt (label2) được trộn với nền bên dưới trước khi so
        const fgCol = flatten([`#${[0, 1, 2].map((i) => Math.round(bg[i]).toString(16).padStart(2, "0")).join("")}`, fg.startsWith("#") ? fg : fg], v);
        const r = ratio(fgCol, bg);
        if (r < 4.5) bad.push(`${name}: ${r.toFixed(2)}`);
      }
      expect(bad).toEqual([]);
    });
  }

  it("bộ so tỉ lệ đúng công thức WCAG (đen/trắng 21:1, cặp thấp bị bắt)", () => {
    expect(ratio(parse("#000000"), parse("#ffffff"))).toBeCloseTo(21, 5);
    expect(ratio(parse("#777777"), parse("#888888"))).toBeLessThan(4.5);
  });
});
