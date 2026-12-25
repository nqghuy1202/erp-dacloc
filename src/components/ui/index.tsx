import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { Button as AxButton } from "@astryxdesign/core/Button";
import { Badge as AxBadge } from "@astryxdesign/core/Badge";
import { Card as AxCard } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { ChevronLeft } from "lucide-react";
import { cn } from "./cn";

// Lớp mỏng trên Astryx (design-spec 12 §3, v5): giữ API cũ để các màn không phải đổi, hình do theme `dacloc` quyết.

type Variant = "primary" | "secondary" | "ghost" | "danger";
const AX_VARIANT = { primary: "primary", secondary: "secondary", ghost: "ghost", danger: "destructive" } as const;

export { buttonParts, textOf } from "./text";
import { buttonParts, textOf } from "./text";

const full = (c?: string) => (c && /(^|\s)w-full(\s|$)/.test(c) ? "100%" : undefined);

type BtnProps = {
  variant?: Variant; size?: "sm" | "md" | "lg"; className?: string; children?: ReactNode;
  "aria-label"?: string; "aria-describedby"?: string; title?: string;
};

export function Button({ variant = "secondary", size, className, children, disabled, onClick, type = "button", name, value, form, ...rest }: BtnProps & {
  disabled?: boolean; onClick?: ComponentProps<"button">["onClick"]; type?: "button" | "submit" | "reset"; name?: string; value?: string; form?: string;
}) {
  const label = rest["aria-label"] ?? textOf(children);
  const bp = buttonParts(children);
  return (
    <AxButton icon={bp.icon} isIconOnly={bp.iconOnly} label={label} variant={AX_VARIANT[variant]} size={size} isDisabled={disabled} type={type} name={name} value={value} form={form}
      onClick={onClick as never} tooltip={rest.title} aria-describedby={rest["aria-describedby"]} className={className} width={full(className)}>
      {bp.content}
    </AxButton>
  );
}

/** Nút dạng liên kết — Astryx render qua LinkProvider (next/link) đặt ở Providers. */
export function LinkButton({ variant = "secondary", size, className, children, href, ...rest }: BtnProps & { href: string; prefetch?: boolean }) {
  const label = rest["aria-label"] ?? textOf(children);
  const bp = buttonParts(children);
  return (
    <AxButton icon={bp.icon} isIconOnly={bp.iconOnly} href={href} label={label} variant={AX_VARIANT[variant]} size={size} tooltip={rest.title} className={className} width={full(className)}>
      {bp.content}
    </AxButton>
  );
}

export function Card({ className, children, id }: { className?: string; children?: ReactNode; id?: string }) {
  return <AxCard padding={0} id={id} className={className}>{children}</AxCard>;
}

export function CardHeader({ title, right, className }: { title: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn("dau-the flex flex-wrap items-center gap-2 px-4 pt-4", className)}>
      <Heading level={2} className="!text-[17px]">{title}</Heading>
      {right ? <div className="ml-auto flex items-center gap-2 text-[13px] text-fg-2">{right}</div> : null}
    </div>
  );
}

export const CardBody = ({ className, ...p }: ComponentProps<"div">) => <div {...p} className={cn("than-the p-4", className)} />;

/** ok xanh lá · warn vàng · bad đỏ · acc xanh dương (đang chạy) · neu xám nhạt · off xám đậm (đã huỷ). */
export type Tone = "ok" | "warn" | "bad" | "acc" | "neu" | "off";
const AX_TONE = { ok: "green", warn: "yellow", bad: "red", acc: "blue", neu: "neutral", off: "purple" } as const;
/** Nhãn trạng thái dạng viên: chấm tròn (hoặc icon) + chữ; hình do theme `dacloc` quyết (component `badge`). */
export function Badge({ tone = "neu", children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return <AxBadge variant={AX_TONE[tone]} label={icon ? children : <><span aria-hidden className="nhan-cham" />{children}</>} icon={icon} className={className} />;
}

/**
 * Đầu trang (ADR 0007): dải trắng dính trên cùng — tên trang, dòng phụ, nút bên phải; `children` là dải thẻ chuyển nằm dưới tiêu đề.
 * `crumb` là liên kết về trang cha: chỉ hiện trên điện thoại, vì màn rộng đã có đường dẫn ở thanh trên.
 */
export function PageHeader({ title, meta, actions, crumb, children }: { title: ReactNode; meta?: ReactNode; actions?: ReactNode; crumb?: ReactNode; children?: ReactNode }) {
  return (
    <header className="dau-trang">
      {isValidElement(crumb) ? <div className="dau-trang-ve sm:hidden"><ChevronLeft size={20} aria-hidden />{crumb}</div> : null}
      <div className="dau-trang-hang">
        <div className="min-w-0">
          <Heading level={1}>{title}</Heading>
          {meta ? <div className="dau-trang-phu">{meta}</div> : null}
        </div>
        {actions ? <div className="dau-trang-nut">{actions}</div> : null}
      </div>
      {children}
    </header>
  );
}

/** Trạng thái trống: 1 cụm ngắn + 1 CTA (design-spec 12 ma trận trạng thái). */
export function Empty({ title, action, icon }: { title: string; action?: ReactNode; icon?: ReactNode }) {
  return <div className="py-8"><EmptyState title={title} icon={icon} actions={action} isCompact /></div>;
}

export function Stat({ label, value, sub, tone }: { label: ReactNode; value: ReactNode; sub?: ReactNode; tone?: "bad" | "ok" }) {
  return (
    <Card className="p-4">
      <div className="text-[13px] text-fg-2">{label}</div>
      <div className={cn("num mt-1 text-2xl font-semibold", tone === "bad" && "text-bad", tone === "ok" && "text-ok")}>{value}</div>
      {sub ? <div className="mt-1 text-xs text-fg-2">{sub}</div> : null}
    </Card>
  );
}

/** Bảng tĩnh (server) kiểu lưới. Cần ô tìm, sắp xếp, phân trang → dùng `SearchTable` (ui/search-rows.tsx). */
export function Table({ head, children, className }: { head: ReactNode[]; children: ReactNode; className?: string }) {
  return (
    <div className={cn("bang-cuon", className)}>
      <table className="bang">
        <thead><tr>{head.map((h, i) => <th scope="col" key={i}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export { Progress } from "./progress";
