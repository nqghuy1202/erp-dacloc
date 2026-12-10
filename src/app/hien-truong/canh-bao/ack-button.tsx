"use client";
import { useEffect, useState } from "react";
import { ActionForm } from "@/components/ui/form";
import { FieldSubmit } from "@/components/field/client";
import { subscribe } from "@/lib/outbox";
import { alertActions } from "@/lib/field/alerts";
import { ack } from "./actions";

/** Nút Xác nhận (nhuộm nhẹ, khóa và quay khi đang gửi). Ẩn khi máy mất mạng, hiện lại khi có mạng, không cần tải lại trang. */
export function AckButton({ id }: { id: number }) {
  const [online, setOnline] = useState(true);
  useEffect(() => subscribe((x) => setOnline(x.online)), []);
  if (!alertActions({ role: "farm_lead", hasTank: false, hasLot: false, status: "open", online }).includes("ack")) return null;
  return (
    <ActionForm action={ack}>
      <input type="hidden" name="id" value={id} />
      <FieldSubmit variant="tinted" className="hf-h48">Xác nhận</FieldSubmit>
    </ActionForm>
  );
}
