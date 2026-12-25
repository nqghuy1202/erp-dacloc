"use client";
import { createContext, useActionState, useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type FormEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { useVi } from "@/components/locale";
import { fieldMessage } from "./validity";

// Phần form/toast KHÔNG phụ thuộc Astryx — dùng chung văn phòng + PWA hiện trường (giữ bundle hiện trường nhẹ, design-spec 12 §Platform).

export type ActionState = { ok?: boolean; message?: string; error?: string; at?: number };
type Act = (prev: ActionState, f: FormData) => Promise<ActionState>;

/** Ô nhập (ui/fields.tsx `Field`) báo lỗi ràng buộc cho form: form đưa con trỏ tới ô lỗi đầu tiên và gom mọi lỗi vào một thông báo. */
export const FormErrorsCtx = createContext<{ report: (el: HTMLElement, message: string) => void } | null>(null);

/** Lỗi máy chủ trả về → thông báo góc trên bên phải, không chen vào form. */
export function useErrorToast(state: ActionState, from: RefObject<Element | null>) {
  useEffect(() => { if (state.error) toast(state.error, "bad", { from: from.current }); }, [state, from]);
}

/** Gom lỗi ràng buộc của một lần bấm gửi: con trỏ về ô lỗi đầu tiên, một thông báo liệt kê từng ô.
 *  `onInvalid` (gắn vào `onInvalidCapture` của form) lo các ô không nằm trong `Field`: lưới nhập, trang đăng nhập. */
export function useInvalidToast(from: RefObject<Element | null>) {
  const vi = useVi();
  const found = useRef<string[]>([]);
  const report = useCallback((el: HTMLElement, message: string) => {
    found.current.push(message);
    if (found.current.length > 1) return; // trình duyệt báo lần lượt theo thứ tự trên màn: chỉ ô đầu nhận con trỏ
    el.focus();
    setTimeout(() => {
      const all = [...new Set(found.current)];
      found.current = [];
      if (all.length === 1) { toast(all[0], "bad", { from: from.current }); return; }
      const rest = all.length - SHOWN;
      const lines = rest > 0 ? [...all.slice(0, SHOWN), vi ? `và ${rest} ô nữa` : `and ${rest} more`] : all;
      toast(vi ? "Bạn nhập thiếu thông tin hoặc có ô chưa đúng" : "Some information is missing or not valid", "bad", { from: from.current, lines });
    }, 0);
  }, [from, vi]);
  const onInvalid = (e: FormEvent) => {
    const el = e.target as HTMLInputElement;
    if (el.closest(".o-nhap")) return; // Field tự báo
    e.preventDefault();
    const label = (el.getAttribute("aria-label") ?? el.labels?.[0]?.textContent ?? "").trim();
    report(el, fieldMessage({ kind: "input", label, vi, v: el.validity, min: el.min, max: el.max, minLength: el.minLength, fallback: el.validationMessage }));
  };
  return { report, onInvalid };
}
const SHOWN = 4; // số ô nêu tên trong một thông báo

/** Form gọi server action; thành công và lỗi đều báo ở góc trên bên phải (action → expectation) */
export function ActionForm({ action, children, className, onDone, resetOnSuccess = true }: {
  action: Act; children: ReactNode; className?: string; onDone?: (s: ActionState) => void; resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, {} as ActionState);
  const ref = useRef<HTMLFormElement>(null);
  useErrorToast(state, ref);
  const done = useRef(onDone);
  done.current = onDone;
  const seen = useRef<number | undefined>(undefined);
  useEffect(() => {
    // chỉ phản ứng 1 lần mỗi kết quả (at) — tránh toast lặp khi onDone đổi tham chiếu
    if (!state.at || seen.current === state.at) return;
    seen.current = state.at;
    if (state.ok) { toast(state.message ?? "Đã lưu"); if (resetOnSuccess) ref.current?.reset(); done.current?.(state); }
  }, [state, resetOnSuccess]);

  const { report, onInvalid } = useInvalidToast(ref);
  const ctx = useMemo(() => ({ report }), [report]);
  return (
    <FormErrorsCtx.Provider value={ctx}>
      <form ref={ref} action={formAction} className={className} onInvalidCapture={onInvalid}>{children}</form>
    </FormErrorsCtx.Provider>
  );
}

// ───────── Toast
type T = { id: number; text: string; tone: "ok" | "bad"; lines?: string[]; from?: Element | null };
let push: ((t: T) => void) | null = null;
/** `from`: phần tử gây ra thông báo. Nó nằm trong hộp thoại thì thông báo gắn vào hộp thoại đó, vì hộp thoại chặn thao tác với mọi thứ bên ngoài. */
export function toast(text: string, tone: "ok" | "bad" = "ok", more?: { from?: Element | null; lines?: string[] }) {
  push?.({ id: Date.now() + Math.random(), text, tone, ...more });
}

const OK_MS = 4000;

/** Thông báo văn phòng (Lucian #435, xem components/lucian/NOTICE): thành công tự tắt sau 4 giây, dừng đếm khi rê chuột hoặc
 *  đang ở trong; lỗi ở lại tới khi bấm đóng. */
function OfficeToast({ t, close }: { t: T; close: (id: number) => void }) {
  const vi = useVi();
  const [paused, setPaused] = useState(false);
  const left = useRef(OK_MS);
  useEffect(() => {
    if (t.tone === "bad" || paused) return;
    const from = Date.now();
    const timer = setTimeout(() => close(t.id), left.current);
    return () => { clearTimeout(timer); left.current -= Date.now() - from; };
  }, [t, paused, close]);
  const leave = (e: PointerEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(document.activeElement)) setPaused(false); };
  const blur = (e: FocusEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(":hover")) setPaused(false); };
  return (
    <div className="u435-t is-in" data-kieu={t.tone === "bad" ? "loi" : "thanh-cong"} onPointerEnter={() => setPaused(true)} onPointerLeave={leave} onFocus={() => setPaused(true)} onBlur={blur}>
      <span className="u435-ic" aria-hidden><span className="ok"><svg viewBox="0 0 24 24"><path d={t.tone === "bad" ? "M12 7v6M12 17v.01" : "m6 12.5 4 4 8-9"} /></svg></span></span>
      <span className="u435-tx"><b>{t.text}</b>{t.lines?.map((l) => <span key={l}>{l}</span>)}</span>
      <button type="button" className="u435-x" aria-label={vi ? "Đóng thông báo" : "Dismiss"} onClick={() => close(t.id)}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      {t.tone === "ok" ? <span className="u435-pb" aria-hidden><i style={{ animationDuration: `${OK_MS}ms` }} data-dung={paused ? "co" : undefined} /></span> : null}
    </div>
  );
}

/** Thông báo lỗi: nổi trên mọi hộp thoại (popover) và tự mất khi hộp thoại chứa nó đóng hoặc khi người dùng bắt đầu sửa form. */
function ErrorToast({ t, close, className }: { t: T; close: (id: number) => void; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { id, from } = t;
  const host = from?.closest("dialog");
  useEffect(() => {
    ref.current?.showPopover?.();
    const gone = () => close(id);
    host?.addEventListener("close", gone);
    from?.addEventListener("input", gone);
    return () => { host?.removeEventListener("close", gone); from?.removeEventListener("input", gone); };
  }, [id, from, host, close]);
  const box = <div ref={ref} popover="manual" role="alert" className={className}><div><OfficeToast t={t} close={close} /></div></div>;
  return host ? createPortal(box, host) : box;
}

export function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  const path = usePathname() ?? "";
  const field = path.startsWith("/hien-truong"); // hiện trường: thông báo nổi kiểu kính (hf-toast)
  const close = useCallback((id: number) => setItems((x) => x.filter((i) => i.id !== id)), []);
  useEffect(() => {
    push = (t) => {
      // lỗi mới thay mọi thông báo cũ; thành công xoá lỗi của lần thử trước
      setItems((x) => (t.tone === "bad" ? [t] : [t, ...x.filter((i) => i.tone === "ok")]));
      if (field) setTimeout(() => close(t.id), 3500); };
    return () => { push = null; };
  }, [field, close]);
  // Sang trang khác thì lỗi của trang trước không còn ý nghĩa
  useEffect(() => { setItems((x) => x.filter((i) => i.tone === "ok")); }, [path]);
  // Sang hiện trường khi còn thông báo của văn phòng: vẫn tự tắt như thông báo ở đây
  useEffect(() => {
    if (!field) return;
    const timer = setTimeout(() => setItems([]), 3500);
    return () => clearTimeout(timer);
  }, [field]);
  if (field) {
    return (
      <div aria-live="polite">
        {items.map((i) => (
          <div key={i.id} role={i.tone === "bad" ? "alert" : "status"} className={`hf-toast hf-glass${i.tone === "bad" ? " hf-bad" : ""}`}>
            {i.tone === "ok" ? <CheckCircle2 aria-hidden /> : <XCircle aria-hidden />}<span>{i.text}</span>
          </div>
        ))}
      </div>
    );
  }
  const box = `ux u435-rg${path === "/dang-nhap" ? " u435-sat" : ""}`;
  return (
    <>
      {items.filter((i) => i.tone === "bad").map((i) => <ErrorToast key={i.id} t={i} close={close} className={box} />)}
      <div aria-live="polite" className={box}>{items.filter((i) => i.tone === "ok").map((i) => <OfficeToast key={i.id} t={i} close={close} />)}</div>
    </>
  );
}
