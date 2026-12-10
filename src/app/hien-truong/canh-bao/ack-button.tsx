"use client";
import { useEffect, useState } from "react";
import { ActionForm } from "@/components/ui/form";
import { FieldSubmit } from "@/components/field/client";
import { subscribe } from "@/lib/outbox";
import { ackVisible } from "@/lib/field/alerts";
import { ack } from "./actions";

/** Nút Xác nhận (nhuộm nhẹ, khóa và quay khi đang gửi). Ẩn khi máy mất mạng, hiện lại khi có mạng, không cần tải lại trang. */
export function AckButton({ id }: { id: number }) {
  // null = chưa biết trạng thái mạng: ẩn nút cho tới khi `subscribe` báo, tránh hiện thoáng qua khi mở trang lúc đã ngoại tuyến.
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => subscribe((x) => setOnline(x.online)), []);
  if (!ackVisible(online)) return null;
  return (
    <ActionForm action={ack}>
      <input type="hidden" name="id" value={id} />
      <FieldSubmit variant="tinted" className="hf-h48">Xác nhận</FieldSubmit>
    </ActionForm>
  );
}
