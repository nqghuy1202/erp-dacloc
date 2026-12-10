/** Câu chữ ngoại tuyến của hiện trường (hàm thuần, giờ Việt Nam UTC+7 không có giờ mùa hè; thời điểm hiện tại là đầu vào). */
const VN_OFFSET_MS = 7 * 3600_000;
const p2 = (n: number) => String(n).padStart(2, "0");

/** Đọc thời điểm; trả null khi thiếu hoặc không đọc được. */
function toMs(v: string | number | Date | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const ms = v instanceof Date ? v.getTime() : new Date(v).getTime();
  return Number.isFinite(ms) ? ms : null;
}

/** Số dòng chờ hợp lệ (nguyên dương), ngược lại 0. */
const validPending = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) && n >= 1 ? Math.floor(n) : 0);

/** Dải ngoại tuyến: "Đang ngoại tuyến" + (", lần đồng bộ lúc HH:mm" [+ " ngày dd/MM" khi khác ngày VN]) + (". N dòng chờ sẽ tự gửi khi có mạng"). */
export function offlineBannerText(builtAt: string | number | Date | null | undefined, now: string | number | Date, pending = 0): string {
  let text = "Đang ngoại tuyến";
  const b = toMs(builtAt);
  if (b !== null) {
    const bv = new Date(b + VN_OFFSET_MS);
    const n = toMs(now);
    const nv = n === null ? null : new Date(n + VN_OFFSET_MS);
    const hm = `${p2(bv.getUTCHours())}:${p2(bv.getUTCMinutes())}`;
    // Ở tương lai (đồng hồ lệch) hoặc cùng ngày VN: chỉ ghi giờ.
    const sameDay = nv === null || b > (n as number) || (bv.getUTCFullYear() === nv.getUTCFullYear() && bv.getUTCMonth() === nv.getUTCMonth() && bv.getUTCDate() === nv.getUTCDate());
    text += `, lần đồng bộ lúc ${hm}${sameDay ? "" : ` ngày ${p2(bv.getUTCDate())}/${p2(bv.getUTCMonth() + 1)}`}`;
  }
  const p = validPending(pending);
  if (p) text += `. ${p} dòng chờ sẽ tự gửi khi có mạng`;
  return text;
}

/** Câu hướng dẫn của màn lỗi khi ngoại tuyến; nêu số dòng đã ghi vẫn được giữ khi có dòng chờ. */
export function offlineErrorText(pending = 0): string {
  const p = validPending(pending);
  return `Đang ngoại tuyến, hãy kết nối lại rồi bấm Thử lại.${p ? ` ${p} dòng đã ghi vẫn được giữ trên máy.` : ""}`;
}
