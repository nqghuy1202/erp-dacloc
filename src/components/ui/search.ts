import type { ReactNode } from "react";

/** Chuẩn hoá để tìm không dấu: "Lô ương" khớp "lo uong". */
export function fold(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
}

/** Lọc dòng theo từ khoá — mọi từ phải xuất hiện trong chữ tìm của dòng. */
export function matchRows<T extends { search?: string }>(rows: T[], q: string): T[] {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return rows;
  return rows.filter((r) => { const hay = fold(r.search ?? ""); return words.every((w) => hay.includes(w)); });
}

/** Nút React gửi từ server có thể là khối "lười" (React tách phần lớn ra gói riêng) → mở ra để đọc chữ bên trong. */
type Lazy = { _init: (p: unknown) => ReactNode; _payload: unknown };
const unwrap = (n: ReactNode): ReactNode => (n && typeof n === "object" && "_init" in n ? (n as unknown as Lazy)._init((n as unknown as Lazy)._payload) : n);

/** Chữ để tìm của một nút React: gom children và nhãn (`label`/`title`, vd Badge Astryx) — dùng cho bảng tĩnh có ô tìm. */
export function searchText(node: ReactNode): string {
  const n = unwrap(node);
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(searchText).join(" ");
  if (typeof n === "object" && "props" in n) {
    const p = n.props as { children?: ReactNode; label?: ReactNode; title?: ReactNode };
    return [searchText(p.label), searchText(p.title), searchText(p.children)].filter(Boolean).join(" ");
  }
  return "";
}

/** Giá trị để sắp xếp một ô từ chữ hiển thị: ngày và số thành số, ô trống thành null. Kiểu Việt "31/12/2026", "1.322.200,5 kg"; tiếng Anh "12/31/2026", "1,322,200.5 kg". */
export function sortValue(text: string, vi = true): string | number | null {
  const s = text.replace(/\s+/g, " ").trim();
  if (!s || s === "—") return null;
  const d = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?/);
  if (d) return Date.UTC(+d[3], +d[vi ? 2 : 1] - 1, +d[vi ? 1 : 2], +(d[4] ?? 0), +(d[5] ?? 0));
  // đổi số tiếng Anh về dấu kiểu Việt rồi đọc một cách
  const v = vi ? s : s.replace(/[.,]/g, (c) => (c === "," ? "." : ","));
  const n = v.match(/^([-+]?\d{1,3}(?:\.\d{3})+|[-+]?\d+)(,\d+)?(?=$|[\s%])/);
  if (n) return Number(n[1].replace(/\./g, "") + (n[2] ?? "").replace(",", "."));
  return fold(s);
}

/** So sánh cho sắp xếp cột: số trước chữ, ô trống luôn ở cuối dù tăng hay giảm. */
export function compareCells(a: string | number | null, b: string | number | null, dir: 1 | -1): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  if (typeof a === "number" && typeof b === "number") return (a - b) * dir;
  if (typeof a !== typeof b) return (typeof a === "number" ? -1 : 1) * dir;
  return String(a).localeCompare(String(b), "vi", { numeric: true }) * dir;
}
