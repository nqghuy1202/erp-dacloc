"use client";
import { useEffect, useState } from "react";
import { subscribe } from "@/lib/outbox";
import { offlineBannerText } from "@/lib/field/offline";
import { FieldBanner } from "@/components/field/ui";

/** Dải "Đang ngoại tuyến" dùng chung (design-spec 12): chỉ hiện khi máy báo mất mạng, tự mất khi có mạng lại.
 *  `builtAt` = thời điểm máy chủ dựng trang (ISO); `showPending` thêm câu về số dòng đang chờ; `note` thêm một câu riêng của màn
 *  (vd "Xác nhận cần có mạng" ở Cảnh báo). Không gửi yêu cầu nào. */
export function OfflineBanner({ builtAt, showPending = false, note }: { builtAt?: string; showPending?: boolean; note?: string }) {
  const [s, setS] = useState<{ online: boolean; pending: number; at: number }>({ online: true, pending: 0, at: 0 });
  useEffect(() => subscribe((x) => setS({ online: x.online, pending: x.pending, at: Date.now() })), []);
  if (s.online) return null;
  const text = offlineBannerText(builtAt, s.at, showPending ? s.pending : 0);
  return <FieldBanner tone="warn">{note ? `${text}. ${note}` : text}</FieldBanner>;
}
