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

export type LookupResult =
  | { kind: "empty" }
  | { kind: "busy" }
  | { kind: "href"; href: string }
  | { kind: "unknown" }
  | { kind: "error" };

export type LookupFetch = (url: string, init: { signal: AbortSignal }) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

/** Luồng tra mã: mã trống → empty (không gọi mạng); đang có lần tra chạy (`lock.busy`) → busy (không gọi lần hai);
 *  có `href` → href; không có → unknown ("Mã không thuộc hệ thống"); lỗi mạng, HTTP lỗi hoặc quá 10 giây → error.
 *  `lock` do nơi gọi giữ để chặn gửi lặp; luôn được nhả khi xong, kể cả khi lỗi. */
export async function lookupCode(fetchFn: LookupFetch, base: string, raw: string, lock: { busy: boolean }): Promise<LookupResult> {
  const url = resolveHref(base, raw);
  if (!url) return { kind: "empty" };
  if (lock.busy) return { kind: "busy" };
  lock.busy = true;
  try {
    const r = await fetchFn(url, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) return { kind: "error" };
    const j = (await r.json()) as { href?: string };
    return j.href ? { kind: "href", href: j.href } : { kind: "unknown" };
  } catch {
    return { kind: "error" };
  } finally {
    lock.busy = false;
  }
}
