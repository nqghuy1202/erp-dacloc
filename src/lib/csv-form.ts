import "server-only";
import { str } from "@/lib/action";
import { parseCsv } from "@/server/catalog";
import { fail } from "@/server/errors";

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 5000;
/** Cột của tệp: `name` là khoá trong kết quả; tiêu đề trong tệp ghi `name` hoặc `label` đều được */
export type CsvCol = { name: string; label?: string; required?: boolean };

/** Đọc CSV từ file tải lên hoặc ô dán; dòng đầu là tiêu đề, phải có đủ cột bắt buộc */
export async function readCsv(f: FormData, cols: CsvCol[]): Promise<Record<string, string>[]> {
  const file = f.get("file");
  let text = "";
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) fail("invalid_input", "File quá lớn (tối đa 2 MB)");
    text = await file.text();
  } else text = str(f, "text");
  if (!text.trim()) fail("invalid_input", "Chọn file CSV hoặc dán nội dung");
  const [head, ...rows] = parseCsv(text);
  const key = (head ?? []).map((h) => {
    const t = h.replace(/^\uFEFF/, "").trim().toLowerCase();
    return cols.find((c) => c.name.toLowerCase() === t || c.label?.toLowerCase() === t)?.name;
  });
  const missing = cols.filter((c) => c.required && !key.includes(c.name));
  if (missing.length) fail("invalid_input", `File không đúng mẫu, thiếu cột: ${missing.map((c) => c.label ?? c.name).join(", ")}`);
  if (rows.length > MAX_ROWS) fail("invalid_input", `Tối đa ${MAX_ROWS} dòng mỗi lần`);
  return rows.map((cells) => Object.fromEntries(key.flatMap((k, i) => (k ? [[k, cells[i] ?? ""]] : []))));
}
