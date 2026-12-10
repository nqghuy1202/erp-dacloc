/** Ngưỡng trễ (phút): chỉ trễ QUÁ ngưỡng mới có nhãn. */
export const LATE_AFTER_MIN = 60;

/** Nhãn "Trễ …" của việc hiện trường, ghi giờ và phút ("Trễ 1 giờ 1 phút", "Trễ 2 giờ" khi tròn giờ).
 *  Trả null khi: việc đã xong, chưa tới giờ, trễ không quá 60 phút, hoặc số phút không phải số hữu hạn.
 *  Hàm thuần; không dùng `fmtSpan` của lib/i18n vì hàm đó làm tròn về giờ. */
export function lateLabel(lateMinutes: unknown, taskDone: boolean): string | null {
  if (taskDone || typeof lateMinutes !== "number" || !Number.isFinite(lateMinutes)) return null;
  const m = Math.floor(lateMinutes);
  if (m <= LATE_AFTER_MIN) return null;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `Trễ ${h} giờ${r ? ` ${r} phút` : ""}`;
}
