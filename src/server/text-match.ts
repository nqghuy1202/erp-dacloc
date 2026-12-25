import { sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

const FROM = "àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ";
const TO = "aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd";

/** Điều kiện tìm không dấu trên nhiều cột: mọi từ của `q` phải có trong chữ ghép của các cột (khớp cách tìm phía trình duyệt, ui/search.ts). */
export function textMatch(q: string, cols: AnyPgColumn[]): SQL {
  const hay = sql`translate(lower(concat_ws(' ', ${sql.join(cols.map((c) => sql`${c}`), sql`, `)})), ${FROM}, ${TO})`;
  const words = q.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().trim().split(/\s+/).filter(Boolean).slice(0, 8);
  return words.length ? sql`(${sql.join(words.map((w) => sql`position(${w} in ${hay}) > 0`), sql` and `)})` : sql`true`;
}
