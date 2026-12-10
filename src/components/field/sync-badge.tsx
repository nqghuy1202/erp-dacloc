"use client";
import { Cloud, CloudOff, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { flush, subscribe } from "@/lib/outbox";
import { syncLabel, syncOk, type SyncState } from "@/lib/field/sync";
import { cn } from "@/components/ui/cn";

/** Trạng thái đồng bộ luôn hiện (design-spec M1–M4): viên kính góc trên phải; bấm là đồng bộ lại. */
export function SyncBadge() {
  const [s, setS] = useState<SyncState>({ pending: 0, online: true, syncing: false });
  useEffect(() => subscribe(setS), []);
  const ok = syncOk(s), label = syncLabel(s);
  return (
    <button type="button" onClick={() => void flush()} aria-label={`${label}. Bấm để đồng bộ lại`}
      className={cn("hf-pill hf-glass", ok ? "hf-ok" : "hf-warn")}>
      {s.syncing ? <RefreshCw size={16} className="animate-spin" aria-hidden /> : ok ? <Cloud size={16} aria-hidden /> : <CloudOff size={16} aria-hidden />}{label}
    </button>
  );
}
