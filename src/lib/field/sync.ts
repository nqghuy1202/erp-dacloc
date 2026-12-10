/** Trạng thái hàng chờ đồng bộ (cùng dạng với bản tin của `subscribe` trong src/lib/outbox.ts). */
export type SyncState = { pending: number; online: boolean; syncing: boolean; lastError?: string };

/** Viên đồng bộ "ổn": có mạng, không còn dòng chờ, không lỗi. */
export const syncOk = (s: SyncState): boolean => s.online && s.pending === 0 && !s.lastError;

/** Nhãn viên đồng bộ: đang đồng bộ > đã đồng bộ > ngoại tuyến kèm số chờ > lỗi kèm số chờ > số dòng chờ. */
export function syncLabel(s: SyncState): string {
  if (s.syncing) return "Đang đồng bộ";
  if (syncOk(s)) return "Đã đồng bộ";
  if (!s.online) return `Ngoại tuyến · ${s.pending} chờ`;
  if (s.lastError) return `${s.lastError} · ${s.pending} chờ`;
  return `${s.pending} dòng chờ`;
}
