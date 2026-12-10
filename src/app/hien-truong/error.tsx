"use client";
import { useEffect, useState } from "react";
import { CloudOff, TriangleAlert } from "lucide-react";
import { subscribe } from "@/lib/outbox";
import { offlineErrorText } from "@/lib/field/offline";

/** Màn lỗi hiện trường (viết riêng, không dùng thẻ của văn phòng): nằm trong khung có thanh tab; ngoại tuyến thì nói số dòng đã ghi vẫn được giữ. */
export default function OfficeError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [net, setNet] = useState({ online: true, pending: 0 });
  useEffect(() => { console.error(error); }, [error]);
  useEffect(() => subscribe((s) => setNet({ online: s.online, pending: s.pending })), []);
  const Icon = net.online ? TriangleAlert : CloudOff;
  return (
    <div role="alert" className="hf-empty">
      <Icon aria-hidden />
      <b>Không tải được dữ liệu</b>
      <span>{net.online ? "Kiểm tra kết nối rồi thử lại." : offlineErrorText(net.pending)}</span>
      <button type="button" onClick={reset} className="hf-btn hf-h48">Thử lại</button>
      <span>Mã lỗi: {error.digest ?? "—"}</span>
    </div>
  );
}
