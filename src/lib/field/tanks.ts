/** Màn Bể của tôi (M3): tách bể thành hai nhóm và định dạng dòng chỉ số nước. Hàm thuần, không đụng DB. */

export type TankInput = {
  id: number;
  code: string;
  /** Có lô đang ương (status rearing) hay không. */
  hasLot: boolean;
  /** Tên giai đoạn của lô đang ương. */
  stageName?: string | null;
  /** Trạng thái bể (cleaning = chờ vệ sinh). */
  status: string;
  /** Dữ liệu lần đo nước gần nhất (khóa ph, temp; có thể thiếu khóa); null khi chưa từng đo. */
  water?: Record<string, unknown> | null;
  /** Tiêu đề cảnh báo đang mở đầu tiên của bể; null khi không có. */
  alertTitle?: string | null;
};

export type TankItem = {
  id: number;
  code: string;
  /** Giai đoạn (bể đang ương) hoặc "Chờ vệ sinh" / "Trống". */
  sub: string;
  /** Dòng chỉ số nước; chỉ có ở bể đang ương. */
  waterLine: string | null;
  /** Nhãn cảnh báo (phần trước dấu chấm giữa của tiêu đề); null khi không có cảnh báo. */
  alertLabel: string | null;
};

export type TankGroups = { rearing: TankItem[]; idle: TankItem[] };

const num = (v: unknown): string => (typeof v === "number" && Number.isFinite(v) ? String(v).replace(".", ",") : "—");

/** "pH 7,8 · 29,5°C"; chỉ số thiếu ghi "—"; chưa có lần đo ghi "Chưa đo nước". */
export function waterLine(water: Record<string, unknown> | null | undefined): string {
  if (!water) return "Chưa đo nước";
  return `pH ${num(water.ph)} · ${num(water.temp)}°C`;
}

/** Hai nhóm theo mã bể: đang ương (có lô) và không có lô (trống, chờ vệ sinh). */
export function groupTanks(tanks: readonly TankInput[]): TankGroups {
  const byCode = [...tanks].sort((a, b) => a.code.localeCompare(b.code));
  const out: TankGroups = { rearing: [], idle: [] };
  for (const t of byCode) {
    const alertLabel = t.alertTitle ? t.alertTitle.split(" · ")[0] : null;
    if (t.hasLot) out.rearing.push({ id: t.id, code: t.code, sub: t.stageName ?? "", waterLine: waterLine(t.water), alertLabel });
    else out.idle.push({ id: t.id, code: t.code, sub: t.status === "cleaning" ? "Chờ vệ sinh" : "Trống", waterLine: null, alertLabel });
  }
  return out;
}
