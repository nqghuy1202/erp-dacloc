import { fail } from "../errors";

/** Nguồn lựa chọn nạp từ DB (lookups.ts); giá trị là id, riêng unitCodes là mã đơn vị. */
export type Source = "farms" | "sites" | "zones" | "tanks" | "departments" | "positions" | "employees" | "shifts" | "species" | "stages" | "params" | "materials" | "units" | "unitCodes";
export type Option = { value: string; label: string; code: string; active: boolean };
export type Lookups = Partial<Record<Source, Option[]>>;

type Base = { name: string; label: string; required?: boolean; hint?: string; /** không hiện thành cột ở danh sách */ hidden?: boolean };
export type Field = Base & (
  | { type: "code"; case: "upper" | "lower" | "keep" }
  | { type: "text" | "textarea"; max: number }
  | { type: "email" }
  | { type: "int" | "num" | "percent"; min?: number; max: number; unit?: string }
  | { type: "date" | "time" | "times" }
  /** cặp [thấp, cao]; bỏ trống cả hai = không đặt */
  | { type: "range"; min: number; max: number; unit?: string }
  | { type: "choice"; choices: [string, string][] }
  | { type: "ref"; from: Source }
  | { type: "refs"; from: Source }
  | { type: "rows"; cols: Field[]; maxRows: number; addLabel: string }
);

export type Values = Record<string, unknown>;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CODE = /^[\p{L}\p{N}_./³²%-]+$/u;
const bad = (msg: string): never => fail("invalid_input", msg);

/** Đọc một ô thô (chuỗi từ form/CSV hoặc giá trị có kiểu) theo khai báo ô. `cur` = giá trị đang lưu: lựa chọn đã ngừng vẫn giữ được nếu không đổi. */
export function parseField(f: Field, raw: unknown, lk: Lookups, cur?: unknown, byCode = false): unknown {
  if (f.type === "rows") {
    let rows: unknown = raw;
    if (typeof raw === "string") { try { rows = JSON.parse(raw || "[]"); } catch { rows = null; } }
    if (!Array.isArray(rows) || rows.some((r) => !r || typeof r !== "object")) return bad(`${f.label}: dữ liệu không hợp lệ`);
    if (rows.length > f.maxRows) bad(`${f.label}: tối đa ${f.maxRows} dòng`);
    if (f.required && !rows.length) bad(`${f.label}: cần ít nhất 1 dòng`);
    const curRows = Array.isArray(cur) ? cur as Values[] : [];
    return (rows as Values[]).map((r, i) => Object.fromEntries(f.cols.map((c) => {
      // giá trị cũ của cột ở mọi dòng: đổi thứ tự dòng không làm mất lựa chọn đã ngừng
      const kept = curRows.map((x) => x[c.name]).find((v) => v != null && String(v) === String(r[c.name] ?? ""));
      return [c.name, parseField({ ...c, label: `${f.label}, dòng ${i + 1}, ${c.label}` }, r[c.name], lk, kept, byCode)];
    })));
  }
  if (f.type === "range") {
    const [lo, hi] = (Array.isArray(raw) ? raw : []).map((x) => (x == null || String(x).trim() === "" ? null : Number(String(x).trim().replace(",", "."))));
    if (lo == null && hi == null) return f.required ? bad(`Nhập ${lower(f.label)}`) : null;
    if (lo == null || hi == null || !Number.isFinite(lo) || !Number.isFinite(hi)) return bad(`${f.label}: nhập đủ hai số thấp nhất và cao nhất`);
    if (lo >= hi) bad(`${f.label}: số thấp nhất phải nhỏ hơn số cao nhất`);
    if (lo < f.min || hi > f.max) bad(`${f.label}: nằm trong khoảng ${show(f.min)} đến ${show(f.max)}`);
    return [lo, hi];
  }
  if (f.type === "refs") {
    const list = (Array.isArray(raw) ? raw : raw == null || raw === "" ? [] : String(raw).split(/[,;]/)).map((x) => String(x).trim()).filter(Boolean);
    const curIds = Array.isArray(cur) ? cur : [];
    const ids = [...new Set(list.map((v) => pick(f.label, lk[f.from], v, curIds.find((c) => String(c) === v), byCode)))].map(Number).sort((a, b) => a - b);
    if (f.required && !ids.length) bad(`${f.label}: chọn ít nhất 1 mục`);
    return ids;
  }
  if (f.type === "times") {
    const list = [...new Set((Array.isArray(raw) ? raw.map(String) : String(raw ?? "").split(/[\s,;]+/)).map((x) => x.trim()).filter(Boolean).map((x) => x.padStart(5, "0")))].sort();
    const wrong = list.find((x) => !TIME.test(x));
    if (wrong) bad(`${f.label}: giờ “${wrong}” không đúng dạng HH:MM`);
    if (f.required && !list.length) bad(`${f.label}: nhập ít nhất 1 giờ`);
    return list;
  }
  const s = raw == null ? "" : String(raw).trim();
  if (!s) return f.required || f.type === "code" ? bad(`Nhập ${lower(f.label)}`) : null;
  switch (f.type) {
    case "code": {
      const v = f.case === "upper" ? s.toUpperCase() : f.case === "lower" ? s.toLowerCase() : s;
      if (v.length > 40 || !CODE.test(v)) bad(`${f.label}: tối đa 40 ký tự, không có khoảng trắng`);
      return v;
    }
    case "text": case "textarea": return s.length > f.max ? bad(`${f.label}: tối đa ${f.max} ký tự`) : s;
    case "email": return s.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : bad(`${f.label} không hợp lệ`);
    case "int": case "num": case "percent": {
      const n = Number(s.replace(",", "."));
      const min = f.min ?? 0;
      if (!Number.isFinite(n) || (f.type === "int" && !Number.isInteger(n))) bad(`${f.label}: nhập ${f.type === "int" ? "số nguyên" : "số"}`);
      if (n < min || n > f.max) bad(`${f.label}: từ ${show(min)} đến ${show(f.max)}`);
      return n;
    }
    case "date": return DATE.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s) ? s : bad(`${f.label}: ngày không hợp lệ`);
    case "time": return TIME.test(s.padStart(5, "0")) ? s.padStart(5, "0") : bad(`${f.label}: giờ không đúng dạng HH:MM`);
    case "choice": {
      const c = f.choices.find(([v, l]) => v === s || (byCode && l.toLowerCase() === s.toLowerCase()));
      return c ? c[0] : bad(`${f.label}: giá trị “${s}” không có trong danh sách`);
    }
    case "ref": { const v = pick(f.label, lk[f.from], s, cur, byCode); return f.from === "unitCodes" ? v : Number(v); }
  }
}

function pick(label: string, options: Option[] | undefined, v: string, cur: unknown, byCode: boolean): string {
  const o = options?.find((x) => (byCode ? x.code.toLowerCase() === v.toLowerCase() : x.value === v));
  if (!o) return bad(`${label}: không có “${byCode ? v : "mục đã chọn"}” trong danh mục`);
  if (!o.active && String(cur ?? "") !== o.value) bad(`${label}: “${o.label}” đã ngừng sử dụng`);
  return o.value;
}

export const parseAll = (fields: Field[], raw: Values, lk: Lookups, cur: Values | null, byCode = false): Values =>
  Object.fromEntries(fields.map((f) => [f.name, parseField(f, raw[f.name], lk, cur?.[f.name], byCode)]));

const show = (n: number) => String(n).replace(".", ",");
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Chữ hiển thị của một giá trị (danh sách, so sánh trước/sau khi duyệt) */
export function displayValue(f: Field, v: unknown, lk: Lookups): string {
  if (v == null || v === "" || (Array.isArray(v) && !v.length)) return "—";
  if (f.type === "rows") return (v as Values[]).map((r, i) => `${i + 1}. ${f.cols.map((c) => displayValue(c, r[c.name], lk)).filter((x) => x !== "—").join(" · ")}`).join("\n");
  if (f.type === "refs") return (v as unknown[]).map((x) => optionLabel(lk[f.from], x)).join(", ");
  if (f.type === "ref") return optionLabel(lk[f.from], v);
  if (f.type === "choice") return f.choices.find(([k]) => k === v)?.[1] ?? String(v);
  if (f.type === "range") return `${show((v as number[])[0])}–${show((v as number[])[1])}${f.unit ? ` ${f.unit}` : ""}`;
  if (f.type === "times") return (v as string[]).join(", ");
  if (f.type === "date") return String(v).split("-").reverse().join("/");
  if (f.type === "int" || f.type === "num") return `${Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 6 })}${f.unit ? ` ${f.unit}` : ""}`;
  if (f.type === "percent") return `${show(Number(v))}%`;
  return String(v);
}
const optionLabel = (o: Option[] | undefined, v: unknown) => o?.find((x) => x.value === String(v))?.label ?? `#${String(v)}`;
