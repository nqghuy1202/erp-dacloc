"use client";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps, type ReactNode } from "react";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { useVi } from "@/components/locale";
import { cn } from "./cn";
import { FormErrorsCtx } from "./form";
import { readOptions } from "./options";
import { fieldMessage } from "./validity";

// Ô nhập dùng chung trên Astryx (design-spec 12 §3, v5) — GIỮ API cũ (name/defaultValue/value/onChange kiểu sự kiện)
// để form server action không phải đổi: giá trị gửi qua `htmlName` (Astryx render input/hidden input có name).
// Ngày/số/giờ/tệp giữ ô native: bàn phím số + lịch hệ điều hành tốt hơn trên điện thoại, và ràng buộc min/max/step của trình duyệt.

type Ctx = { label: string; describedBy?: string; invalid?: boolean; clear?: () => void };
const FieldCtx = createContext<Ctx | null>(null);

/**
 * Nhãn + gợi ý/lỗi cho đúng một ô bên trong. Nhãn hiển thị ở đây; ô Astryx nhận cùng nhãn (ẩn) làm tên trợ năng.
 * Dấu * và "Tùy chọn" do globals.css đặt theo ràng buộc `required` thật của ô. Bấm nút gửi mà ô chưa đúng (sự kiện `invalid`
 * của trình duyệt, thay bóng thoại mặc định): ô viền đỏ, lời báo ở góc trên bên phải (ui/form.tsx), dưới ô chỉ còn chữ cho trình đọc màn hình;
 * sửa ô thì hết đỏ. `error` là tình trạng của dữ liệu (vd kho không đủ), luôn hiện dưới ô. Hiệu ứng: Lucian #403 (components/lucian/NOTICE).
 */
export function Field({ label, children, hint, error }: { label: string; children: ReactNode; hint?: ReactNode; error?: string }) {
  const id = useId();
  const vi = useVi();
  const form = useContext(FormErrorsCtx);
  const root = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<string | null>(null);
  const clear = useCallback(() => setFound(null), []);
  useEffect(() => {
    const el = root.current;
    if (!el || !form) return;
    const onInvalid = (e: Event) => {
      const c = e.target as HTMLInputElement;
      e.preventDefault();
      const message = fieldMessage({ kind: c.dataset.kind === "select" ? "select" : "input", label, vi, v: c.validity, min: c.min, max: c.max, minLength: c.minLength, fallback: c.validationMessage });
      setFound(message);
      form.report(c, message);
    };
    el.addEventListener("invalid", onInvalid, true); // `invalid` không nổi bọt nên bắt ở pha capture
    el.addEventListener("input", clear);
    return () => { el.removeEventListener("invalid", onInvalid, true); el.removeEventListener("input", clear); };
  }, [form, label, vi, clear]);
  const shown = found ?? error;
  const note = shown || hint ? `${id}-note` : undefined;
  return (
    <FieldCtx.Provider value={{ label, describedBy: note, invalid: !!shown, clear }}>
      <div ref={root} className={cn("o-nhap ux u403 u403-n flex flex-col gap-1.5", shown && "is-err")}>
        <span aria-hidden className="nhan text-[13px] font-medium text-fg-2">{label}</span>
        <div className="u403-n-o">{children}</div>
        {found ? <span id={note} className="sr-only">{found}</span> : <p id={error ? note : undefined} className={cn("u403-nmsg", error && "is-on")} aria-live="polite">{error ?? ""}</p>}
        {!error && hint ? <span id={found ? undefined : note} className="-mt-1.5 text-xs text-fg-2">{hint}</span> : null}
      </div>
    </FieldCtx.Provider>
  );
}

/** Nhãn trợ năng: aria-label riêng của ô (hai ô chung một Field), rồi Field, rồi placeholder. */
function useLabel(p: { "aria-label"?: string; placeholder?: string; name?: string }) {
  const ctx = useContext(FieldCtx);
  return { ctx, label: p["aria-label"] ?? ctx?.label ?? p.placeholder ?? p.name ?? "" };
}

/** Giữ giá trị cho ô không kiểm soát và trả về giá trị ban đầu khi form bị reset (ActionForm reset sau khi lưu). */
function useUncontrolled(initial: string) {
  const [v, setV] = useState(initial);
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const form = anchor.current?.closest("form");
    if (!form) return;
    const reset = () => setV(initial);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [initial]);
  return { v, setV, anchor: <span ref={anchor} hidden /> };
}

/** Gọi onChange kiểu sự kiện cũ (`e.target.value`) từ callback giá trị của Astryx. */
const fakeEvent = <T,>(value: string) => ({ target: { value }, currentTarget: { value } }) as unknown as ChangeEvent<T>;

const NATIVE = new Set(["date", "number", "time", "file", "datetime-local", "month", "hidden", "checkbox", "radio"]);
const FIELD = "o-goc min-h-8 w-full rounded-ctl border border-line-strong bg-surface px-3 text-fg placeholder:text-fg-2 disabled:opacity-60 aria-[invalid=true]:border-bad";
const TEXT_TYPES = new Set(["text", "password", "email", "search", "tel", "url"]);

export function Input(p: ComponentProps<"input">) {
  const { ctx, label } = useLabel(p);
  const type = p.type ?? "text";
  const { v, setV, anchor } = useUncontrolled(p.defaultValue == null ? "" : String(p.defaultValue));
  if (NATIVE.has(type) || !TEXT_TYPES.has(type)) {
    return <input {...p} aria-label={p["aria-label"] ?? ctx?.label} aria-describedby={ctx?.describedBy} aria-invalid={p["aria-invalid"] ?? (ctx?.invalid || undefined)} className={cn(FIELD, p.className)} />;
  }
  const controlled = p.value !== undefined;
  const { name, required, maxLength, minLength, pattern, autoComplete, autoCapitalize, inputMode, placeholder, disabled, readOnly, className, onChange, id } = p;
  // thuộc tính native (maxLength/pattern/required…) đi qua rest props tới thẻ <input> của Astryx → trình duyệt vẫn kiểm tra
  const native = { required, maxLength, minLength, pattern, autoComplete, id, "aria-describedby": ctx?.describedBy } as Record<string, unknown>;
  return (
    <>
      {anchor}
      <TextInput label={label} isLabelHidden type={type as "text"} value={controlled ? String(p.value ?? "") : v} htmlName={name}
        onChange={(val) => { if (!controlled) setV(val); onChange?.(fakeEvent<HTMLInputElement>(val)); }}
        isRequired={!!required} isDisabled={disabled} isReadOnly={readOnly} placeholder={placeholder} inputMode={inputMode}
        autoCapitalize={autoCapitalize as "off"} status={ctx?.invalid || p["aria-invalid"] ? { type: "error" } : undefined}
        width="100%" controlClassName={cn(className?.includes("text-right") && "[&_input]:text-right", className?.includes("uppercase") && "[&_input]:uppercase")}
        {...native} />
    </>
  );
}

export function Textarea(p: ComponentProps<"textarea">) {
  const { ctx, label } = useLabel(p);
  const { v, setV, anchor } = useUncontrolled(p.defaultValue == null ? "" : String(p.defaultValue));
  const controlled = p.value !== undefined;
  return (
    <>
      {anchor}
      <TextArea label={label} isLabelHidden value={controlled ? String(p.value ?? "") : v} htmlName={p.name}
        onChange={(val) => { if (!controlled) setV(val); p.onChange?.(fakeEvent<HTMLTextAreaElement>(val)); }}
        isRequired={!!p.required} isDisabled={p.disabled} placeholder={p.placeholder} rows={p.rows}
        maxLength={p.maxLength} htmlMaxLength={p.maxLength} status={ctx?.invalid ? { type: "error" } : undefined}
        aria-describedby={ctx?.describedBy} {...({ required: p.required } as Record<string, unknown>)} />
    </>
  );
}

export function Select(p: ComponentProps<"select">) {
  const { ctx, label } = useLabel(p);
  const { options, placeholder, count } = readOptions(p.children, !!p.required);
  const { v, setV, anchor } = useUncontrolled(p.defaultValue == null ? "" : String(p.defaultValue));
  const controlled = p.value !== undefined;
  const value = controlled ? String(p.value ?? "") : v;
  return (
    <>
      {anchor}
      {/* Selector chỉ có ô ẩn (type=hidden) nên trình duyệt không kiểm `required`: ô vô hình này nhận phần kiểm, con trỏ chuyển sang nút chọn */}
      {p.required && !p.disabled ? (
        <input className="o-kiem" data-kind="select" tabIndex={-1} aria-hidden required value={value} onChange={() => {}}
          onFocus={(e) => e.currentTarget.parentElement?.querySelector<HTMLElement>("button, [role=combobox]")?.focus()} />
      ) : null}
      <Selector label={label} isLabelHidden options={options as never} value={value === "" && placeholder !== undefined && !options.some((o) => !("type" in o) && o.value === "") ? undefined : value}
        placeholder={placeholder ?? "Chọn…"} htmlName={p.name} hasSearch={count > 8} searchPlaceholder="Tìm…" emptySearchText="Không có kết quả"
        onChange={(val) => { const s = val == null ? "" : String(val); if (!controlled) setV(s); ctx?.clear?.(); p.onChange?.(fakeEvent<HTMLSelectElement>(s)); }}
        isRequired={!!p.required} isDisabled={p.disabled} presentation="adaptive"
        status={ctx?.invalid ? { type: "error" } : undefined} width="100%" containerClassName={p.className} />
    </>
  );
}
