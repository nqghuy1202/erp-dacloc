// Phép tính thuần của biểu mẫu Ghi nhật ký bể (tách khỏi log-form.tsx để khóa bằng test; logic giữ nguyên hiện trạng).

export type WaterParam = "ph" | "temp" | "salinity" | "do";
export type WaterState = "empty" | "invalid" | "out" | "ok";
export type Range = [number, number];

/** Giới hạn đo của từng chỉ tiêu: ngoài khoảng này là giá trị phi lý (chặn lưu). */
export const WATER_LIMITS: Record<WaterParam, Range> = { ph: [0, 14], temp: [0, 45], salinity: [0, 60], do: [0, 30] };

/** Đọc số nhập: nhận dấu phẩy hoặc chấm thập phân; chuỗi trống hoặc không phải số → null (chưa nhập). */
export function parseNum(s: string): number | null {
  const v = Number(s.replace(",", "."));
  return s.trim() === "" || !Number.isFinite(v) ? null : v;
}

/** Hiện số kiểu Việt: làm tròn 2 chữ số thập phân, dấu phẩy. */
export function showNum(n: number): string {
  return String(Math.round(n * 100) / 100).replace(".", ",");
}

/** Phân loại một ô chỉ số nước. Chỉ tiêu không có ngưỡng của giai đoạn thì không bao giờ là "out". */
export function waterState(raw: string, param: WaterParam, threshold?: Range): WaterState {
  const v = parseNum(raw);
  if (v == null) return "empty";
  const [lo, hi] = threshold ?? [-Infinity, Infinity];
  const [minL, maxL] = WATER_LIMITS[param];
  return v < minL || v > maxL ? "invalid" : v < lo || v > hi ? "out" : "ok";
}

export type SaveCheck<T> = { ok: true; value: T } | { ok: false; message: string };

/** Luật lưu "Cho ăn": phải chọn thức ăn và lượng > 0. */
export function checkFeed(materialId: number | undefined, qty: string): SaveCheck<{ materialId: number; qty: number }> {
  const q = parseNum(qty);
  if (!materialId || !q || q <= 0) return { ok: false, message: "Nhập lượng thức ăn > 0" };
  return { ok: true, value: { materialId, qty: q } };
}

/** Luật lưu "Nước": chặn khi có ô phi lý hoặc không có chỉ số nào; ô ngoài ngưỡng vẫn lưu được. */
export function checkWater(raw: Partial<Record<WaterParam, string>>, thresholds: Partial<Record<WaterParam, Range>>): SaveCheck<Partial<Record<WaterParam, number>>> {
  const params = Object.keys(WATER_LIMITS) as WaterParam[];
  if (params.some((k) => waterState(raw[k] ?? "", k, thresholds[k]) === "invalid")) return { ok: false, message: "Có giá trị ngoài giới hạn đo" };
  const w: Partial<Record<WaterParam, number>> = {};
  for (const k of params) { const v = parseNum(raw[k] ?? ""); if (v != null) w[k] = v; }
  if (!Object.keys(w).length) return { ok: false, message: "Nhập ít nhất 1 chỉ số" };
  return { ok: true, value: w };
}

/** Luật lưu "Hao hụt": phần trăm từ 0 đến 100. */
export function checkLoss(raw: string): SaveCheck<number> {
  const l = parseNum(raw);
  if (l == null || l < 0 || l > 100) return { ok: false, message: "Hao hụt từ 0 đến 100%" };
  return { ok: true, value: l };
}

/** Nút cộng trừ: đổi lượng theo bước d, không xuống dưới 0, làm tròn 2 chữ số thập phân. */
export function stepQty(raw: string, d: number): string {
  return showNum(Math.max(0, Math.round(((parseNum(raw) ?? 0) + d) * 100) / 100));
}

/** Quy hao hụt ra số con: ước lượng × phần trăm; ô chưa nhập tính 0. */
export function lossCount(estimated: number, raw: string): number {
  return Math.round(estimated * (parseNum(raw) ?? 0) / 100);
}
