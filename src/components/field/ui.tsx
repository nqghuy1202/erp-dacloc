import Link from "next/link";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

// Bản nhẹ cho PWA hiện trường: dùng lớp `hf-*` của src/app/hien-truong/field.css (ADR 0006), KHÔNG import component Astryx.
// Lý do: dùng component Astryx làm JS màn hiện trường tăng > 30% (đo 2026-11-15: /hien-truong/be/[tankId] 115 → 289 kB) — design-spec 12 §Platform.

export type FieldTone = "ok" | "warn" | "bad" | "acc" | "neu";
const TONE: Record<FieldTone, string> = { ok: "hf-g", warn: "hf-o", bad: "hf-r", acc: "hf-g", neu: "" };
export function FieldBadge({ tone = "neu", children }: { tone?: FieldTone; children: ReactNode }) {
  return <span className={cn("hf-chip", TONE[tone])}>{children}</span>;
}

/** Màn trống/lỗi: biểu tượng + tiêu đề; `body` (các `<span>` hướng dẫn) và `action` (nút, vd `hf-btn hf-h48`) là tuỳ chọn; `role="alert"` cho màn lỗi. */
export function FieldEmpty({ title, icon, body, action, role }: { title: string; icon?: ReactNode; body?: ReactNode; action?: ReactNode; role?: "alert" | "status" }) {
  return (
    <div className="hf-empty" role={role}>
      {icon}
      <b>{title}</b>
      {body}
      {action}
    </div>
  );
}

/** Kiểu nút: primary = nút chính 56dp; tinted = nhuộm màu nhẹ; gray (secondary) = nút xám; danger = nhuộm đỏ nhẹ. */
export const FIELD_BTN = {
  primary: "hf-btn",
  tinted: "hf-btn hf-tinted",
  gray: "hf-btn hf-gray",
  secondary: "hf-btn hf-gray",
  danger: "hf-btn hf-danger",
};
export type FieldBtnVariant = keyof typeof FIELD_BTN;

/** Nút chính 56dp dạng liên kết (Ngoại lệ đã duyệt: nút chính hiện trường 56dp). */
export function FieldLinkButton({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" | "tinted" | "gray" }) {
  return <Link href={href} className={FIELD_BTN[variant]}>{children}</Link>;
}

/** Biển mã bể: dạng viên như tấm biển gắn thành bể; `large` dùng làm tiêu đề thanh trên (không nền). */
export function FieldPlate({ children, large }: { children: ReactNode; large?: boolean }) {
  return <span className={cn("hf-plate", large && "hf-lg")}>{children}</span>;
}

/** Nhóm danh sách bo tròn nền ô; `caption` là tiêu đề nhóm viết hoa nhỏ phía trên. */
export function FieldGroup({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <>
      {caption ? <div className="hf-cap">{caption}</div> : null}
      <div className="hf-group">{children}</div>
    </>
  );
}

/** Dòng trong nhóm: là liên kết khi có `href`, ngược lại là khối thường. `plate` đặt cho dòng có biển mã bể dẫn đầu. */
export function FieldRow({ href, children, plate, faded }: { href?: string; children: ReactNode; plate?: boolean; faded?: boolean }) {
  const cls = cn("hf-cell", plate && "hf-lead-plate", faded && "hf-faded");
  return href ? <Link href={href} className={cls}>{children}</Link> : <div className={cls}>{children}</div>;
}

const BANNER_ICON = { err: CircleAlert, warn: TriangleAlert, ok: CircleCheck } as const;
/** Dải báo (ngoại tuyến, lỗi, cảnh báo): biểu tượng màu theo mức, chữ giữ màu chính để đủ tương phản. */
export function FieldBanner({ tone = "warn", title, children }: { tone?: keyof typeof BANNER_ICON; title?: string; children?: ReactNode }) {
  const Icon = BANNER_ICON[tone];
  return (
    <div role={tone === "err" ? "alert" : "status"} className={cn("hf-banner", `hf-${tone}`)}>
      <Icon size={20} aria-hidden />
      <div>{title ? <b>{title}</b> : null}{children}</div>
    </div>
  );
}
