"use client";
import { useEffect, useState } from "react";
import { CloudOff, TriangleAlert } from "lucide-react";
import { subscribe } from "@/lib/outbox";
import { offlineErrorText } from "@/lib/field/offline";
import { FieldEmpty } from "@/components/field/ui";

/** Màn lỗi hiện trường (viết riêng, không dùng thẻ của văn phòng): nằm trong khung có thanh tab; ngoại tuyến thì nói số dòng đã ghi vẫn được giữ. */
export default function OfficeError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [net, setNet] = useState({ online: true, pending: 0 });
  useEffect(() => { console.error(error); }, [error]);
  useEffect(() => subscribe((s) => setNet({ online: s.online, pending: s.pending })), []);
  const Icon = net.online ? TriangleAlert : CloudOff;
  return (
    <FieldEmpty role="alert" icon={<Icon aria-hidden />} title="Không tải được dữ liệu"
      body={<><span>{net.online ? "Kiểm tra kết nối rồi thử lại." : offlineErrorText(net.pending)}</span><span>Mã lỗi: {error.digest ?? "—"}</span></>}
      action={<button type="button" onClick={reset} className="hf-btn hf-h48">Thử lại</button>} />
  );
}
