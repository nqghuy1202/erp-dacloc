"use client";
// Điều khiển dựng trên Astryx cho vùng văn phòng. Hiện trường dùng src/components/field/{ui,client}.tsx (nhẹ).
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal, useFormStatus } from "react-dom";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button as AxButton } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { useVi } from "@/components/locale";
import { useEffectiveDark, useThemeMode } from "@/components/theme-mode";
import { spreadTheme } from "@/components/theme-transition";
import { buttonParts, textOf } from "./text";

export { ActionForm, Toaster, toast, type ActionState } from "./form";

/** Hộp thoại đang bọc form: nút gửi tự đứng trong hàng nút dính đáy, kèm nút Đóng (điện thoại: thanh trên cùng Huỷ · tên · nút gửi). */
const SheetCtx = createContext<{ title: string; close: () => void } | null>(null);

/** Đưa hộp thoại ra gốc theme: danh sách có hai bản (bảng, dòng điện thoại) ẩn hiện theo bề rộng, hộp thoại nằm trong bản bị ẩn sẽ biến mất khi xoay máy. */
const toRoot = (dialog: ReactNode) => createPortal(dialog, document.querySelector("[data-astryx-theme]") ?? document.body);

function FormActions({ children }: { children: ReactNode }) {
  const sheet = useContext(SheetCtx);
  const vi = useVi();
  if (!sheet) return children;
  return (
    <div className="hang-nut">
      <AxButton label={vi ? "Đóng" : "Close"} variant="secondary" onClick={sheet.close} />
      <span aria-hidden className="hang-nut-ten">{sheet.title}</span>
      {children}
    </div>
  );
}

export function Submit({ children, variant = "primary", className, disabled }: { children: ReactNode; variant?: "primary" | "secondary" | "danger"; className?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  const bp = buttonParts(children);
  const v = variant === "danger" ? "destructive" : variant;
  const inSheet = !!useContext(SheetCtx);
  return (
    <FormActions>
      <AxButton icon={bp.icon} isIconOnly={bp.iconOnly} type="submit" label={textOf(children)} variant={v} isLoading={pending} isDisabled={disabled} className={className}
        width={!inSheet && className?.includes("w-full") ? "100%" : undefined}>
        {bp.content}
      </AxButton>
    </FormActions>
  );
}

/**
 * Nút gửi cho hành động KHÔNG đảo được (design-spec 12 §3): bấm → AlertDialog nêu hậu quả bằng số → xác nhận mới gửi form.
 * Dùng trong form (ActionForm); kiểm ô bắt buộc trước khi mở hộp; hộp đóng khi server trả kết quả (lỗi hiện dưới form).
 */
export function ConfirmSubmit({ children, title, description, actionLabel, variant = "primary", look, label, className, disabled }: {
  children: ReactNode; title: string; description: string; actionLabel?: string; variant?: "primary" | "danger"; className?: string; disabled?: boolean;
  /** Kiểu của nút mở hộp khi nó đứng lặp ở mọi dòng bảng (nút xác nhận vẫn theo `variant`) */ look?: "secondary" | "ghost"; /** nhãn cho nút chỉ có icon */ label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // chỉ dựng hộp sau lần mở đầu
  const bp = buttonParts(children);
  const inSheet = !!useContext(SheetCtx);
  const anchor = useRef<HTMLSpanElement>(null);
  const { pending } = useFormStatus();
  const was = useRef(false);
  useEffect(() => { if (was.current && !pending) setOpen(false); was.current = pending; }, [pending]);
  const form = () => anchor.current?.closest("form") ?? null;
  const ask = () => { const f = form(); if (f && !f.checkValidity()) { f.reportValidity(); return; } setUsed(true); setOpen(true); };
  return (
    <FormActions>
      <span ref={anchor} hidden />
      <AxButton icon={bp.icon} isIconOnly={bp.iconOnly} label={label ?? textOf(children)} variant={look ?? (variant === "danger" ? "destructive" : "primary")} isDisabled={disabled} onClick={ask} className={className}
        width={!inSheet && className?.includes("w-full") ? "100%" : undefined}>
        {bp.content}
      </AxButton>
      {used ? toRoot(<AlertDialog isOpen={open} onOpenChange={(o) => { if (!pending) setOpen(o); }} title={title} description={description}
        actionLabel={actionLabel ?? textOf(children)} cancelLabel="Quay lại" actionVariant={variant === "danger" ? "destructive" : "primary"}
        isActionLoading={pending} onAction={() => form()?.requestSubmit()} />) : null}
    </FormActions>
  );
}

/** Sheet = hộp thoại Thêm/Sửa giữa màn (640px, hai cột ô, hàng nút dính đáy); điện thoại phủ kín màn. purpose "form": bấm ra ngoài
 *  không mất dữ liệu đã nhập. Nội dung chỉ dựng khi mở (form mới mỗi lần mở). */
export function Sheet({ trigger, title, children, variant = "primary", triggerClass }: { trigger: ReactNode; title: string; children: (close: () => void) => ReactNode; variant?: "primary" | "secondary"; triggerClass?: string }) {
  const [open, setOpen] = useState(false);
  const [n, setN] = useState(0); // tăng mỗi lần mở → form mới (giữ nội dung trong lúc đóng để hộp chạy hiệu ứng thoát)
  const close = () => setOpen(false);
  const bp = buttonParts(trigger);
  return (
    <>
      <AxButton icon={bp.icon} isIconOnly={bp.iconOnly} label={textOf(trigger) || title} variant={variant} onClick={() => { setN((x) => x + 1); setOpen(true); }} className={triggerClass}>
        {bp.content}
      </AxButton>
      {n > 0 ? toRoot(<Dialog isOpen={open} onOpenChange={setOpen} width={640} maxHeight="85dvh" purpose="form" padding={0} className="hop-thoai">
        <Layout height="fill" padding={0}
          header={<DialogHeader title={title} onOpenChange={setOpen} />}
          content={<LayoutContent padding={0}><SheetCtx.Provider value={{ title, close }}><div key={n} className="hop-thoai-than">{children(close)}</div></SheetCtx.Provider></LayoutContent>} />
      </Dialog>) : null}
    </>
  );
}

/** Nút icon đổi sáng/tối cho thanh header; nhãn nêu hành động sẽ xảy ra. Chưa chọn thì theo hệ điều hành. */
export function ThemeIconButton({ toDark, toLight }: { toDark: string; toLight: string }) {
  const { setMode } = useThemeMode();
  const dark = useEffectiveDark();
  const label = dark ? toLight : toDark;
  return <IconButton label={label} tooltip={label} variant="ghost" icon={dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />} onClick={(e) => spreadTheme(e.currentTarget as HTMLElement, () => setMode(dark ? "light" : "dark"))} />;
}


/** Ma trận trạng thái — lỗi tải: thông báo + Thử lại (dùng trong các error.tsx của vùng văn phòng). */
export function ErrorState({ reset, digest }: { reset: () => void; digest?: string }) {
  return (
    <div role="alert" className="rounded-card border border-line bg-surface py-8">
      <EmptyState title="Không tải được dữ liệu" description={`Kiểm tra kết nối rồi thử lại.${digest ? ` Mã lỗi: ${digest}` : ""}`} isCompact
        actions={<AxButton label="Thử lại" variant="primary" icon={<RotateCcw size={16} aria-hidden />} onClick={reset} />} />
    </div>
  );
}
