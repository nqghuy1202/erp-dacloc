/** Màn Cảnh báo (M4): cảnh báo nào có nút nào và nhãn mức độ. Hàm thuần, không đụng DB. */

export type AlertAction = "remeasure" | "openLot" | "ack";

export type AlertActionInput = {
  role: "worker" | "farm_lead";
  /** Cảnh báo có gắn bể. */
  hasTank: boolean;
  /** Cảnh báo có gắn lô. */
  hasLot: boolean;
  /** Trạng thái cảnh báo: open = đang mở; ack / closed = đã xác nhận / đã đóng. */
  status: string;
  /** Máy đang có mạng; Xác nhận cần có mạng. */
  online: boolean;
};

/** Luật mạng của nút Xác nhận: chỉ hiện khi biết chắc máy có mạng (chưa biết = ẩn). */
export const ackVisible = (online: boolean | null): boolean => online === true;

/** Nút theo thứ tự hiển thị: công nhân chỉ có "Đo lại" (gắn bể); trưởng trại có "Mở lô" (gắn lô) và "Xác nhận" (đang mở và có mạng). */
export function alertActions({ role, hasTank, hasLot, status, online }: AlertActionInput): AlertAction[] {
  const out: AlertAction[] = [];
  if (role === "worker") {
    if (hasTank) out.push("remeasure");
    return out;
  }
  if (hasLot) out.push("openLot");
  if (status === "open" && ackVisible(online)) out.push("ack");
  return out;
}

/** Nhãn mức độ: "bad" là Khẩn; mọi mức khác (kể cả lạ) là Theo dõi. */
export function severityLabel(severity: string | null | undefined): "Khẩn" | "Theo dõi" {
  return severity === "bad" ? "Khẩn" : "Theo dõi";
}
