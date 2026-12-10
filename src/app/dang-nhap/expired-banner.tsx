"use client";
import { useEffect, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { FieldBanner } from "@/components/field/ui";
import { expiredBannerText } from "@/lib/field/expired";
import { subscribe } from "@/lib/outbox";

/** Banner "Phiên đã hết hạn" của trang đăng nhập. Số dòng chờ đọc phía trình duyệt từ hàng chờ trên máy (cùng `subscribe` với viên đồng bộ);
 *  lỗi đọc hàng chờ → 0 → chỉ câu đầu. Chữ cố định, không lấy gì từ địa chỉ. `mobile`: lớp nhẹ hf-*; `wide`: Astryx. */
export function ExpiredBanner({ variant }: { variant: "mobile" | "wide" }) {
  const [pending, setPending] = useState(0);
  useEffect(() => subscribe((s) => setPending(s.pending)), []);
  const text = expiredBannerText(pending);
  return variant === "mobile"
    ? <div className="mb-3"><FieldBanner tone="warn" title={text} /></div>
    : <Banner status="warning" title={text} collapsible={false} />;
}
