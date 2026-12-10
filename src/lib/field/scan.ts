/** Màn Quét (M5): trạng thái bộ quét, phần hiển thị của từng trạng thái và địa chỉ tra mã. */
export type ScanState = "idle" | "starting" | "on" | "denied" | "unsupported";

export type ScanView = {
  /** Vẽ khung ngắm (chưa hỗ trợ thì không vẽ). */
  finder: boolean;
  /** Nút Quét 56 trong khung ngắm. */
  scanButton: boolean;
  /** Vòng quay + "Đang mở camera". */
  waiting: boolean;
  /** Nút đèn 48 dạng kính. */
  torch: boolean;
  /** Câu "Đưa mã QR vào khung". */
  hint: boolean;
  /** Dải báo phía trên khung ngắm. */
  banner: "denied" | "unsupported" | null;
  /** Nút chính của màn: Quét, hoặc Mở khi không quét được. */
  primary: "scan" | "open";
};

export function scanView(state: ScanState): ScanView {
  const unsupported = state === "unsupported";
  return {
    finder: !unsupported,
    scanButton: state === "idle" || state === "denied",
    waiting: state === "starting",
    torch: state === "on",
    hint: state === "on",
    banner: state === "denied" || unsupported ? state : null,
    primary: unsupported ? "open" : "scan",
  };
}

/** Địa chỉ tra mã: mã được cắt khoảng trắng và mã hóa thành đúng một giá trị tham số `code`. Mã trống → null. */
export function resolveHref(base: string, raw: string): string | null {
  const v = raw.trim();
  return v ? `${base}?code=${encodeURIComponent(v)}` : null;
}
