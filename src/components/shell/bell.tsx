import Link from "next/link";
import { Bell as BellIcon } from "lucide-react";

/** Cảnh báo khẩn: số trên chuông (design-spec §0b.6). `label` đã dịch, vd "3 thông báo chưa đọc". */
export function Bell({ count, label, href = "/thong-bao" }: { count: number; label: string; href?: string }) {
  return (
    <Link href={href} aria-label={label} title={label} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-ctl text-fg hover:bg-[var(--color-overlay-hover)]">
      <BellIcon size={18} aria-hidden />
      {count > 0 ? <span aria-hidden className="num absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-bad-fill px-1 text-[11px] font-bold text-white">{count > 99 ? "99+" : count}</span> : null}
    </Link>
  );
}
