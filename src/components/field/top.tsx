import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { SyncBadge } from "./sync-badge";

type Props = { title: ReactNode; sub?: ReactNode; left?: ReactNode } & (
  | { variant?: "large"; backHref?: undefined; backLabel?: undefined }
  | { variant: "back"; backHref: string; backLabel: string }
);

/** Thanh đầu hiện trường. `large` (mặc định): nút/viên trên thanh dính, tiêu đề lớn 34 bên dưới (màn cấp đầu).
 *  `back`: nút quay lại kính bên trái, tiêu đề giữa, viên đồng bộ bên phải (màn con, vd Ghi nhật ký).
 *  `left` (tương thích bản cũ) là nút tùy ý đặt đầu thanh. */
export function FieldTop({ title, sub, left, variant = "large", backHref, backLabel }: Props) {
  if (variant === "back") {
    return (
      <header className="hf-top">
        <div className="hf-bar">
          <Link href={backHref!} className="hf-gbtn hf-glass" aria-label={`Quay lại ${backLabel}`}><ChevronLeft size={22} aria-hidden /></Link>
          {left}
          <span className="hf-bar-title">{title}</span>
          <SyncBadge />
        </div>
        {sub ? <p className="hf-sub text-center">{sub}</p> : null}
      </header>
    );
  }
  return (
    <>
      <header className="hf-top"><div className="hf-bar">{left}<SyncBadge /></div></header>
      <h1 className="hf-large">{title}</h1>
      {sub ? <p className="hf-sub">{sub}</p> : null}
    </>
  );
}
