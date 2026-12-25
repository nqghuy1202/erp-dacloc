"use client";
import { createContext, useActionState, useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { useVi } from "@/components/locale";

// Phần form/toast KHÔNG phụ thuộc Astryx — dùng chung văn phòng + PWA hiện trường (giữ bundle hiện trường nhẹ, design-spec 12 §Platform).

export type ActionState = { ok?: boolean; message?: string; error?: string; at?: number };
type Act = (prev: ActionState, f: FormData) => Promise<ActionState>;

/** Ô nhập (ui/fields.tsx `Field`) báo lỗi ràng buộc cho form: form đưa con trỏ tới ô lỗi đầu tiên và hiện dòng chung. */
export const FormErrorsCtx = createContext<{ report: (id: string, el: HTMLElement) => void; clear: (id: string) => void } | null>(null);

/** Form gọi server action; hiện lỗi tại chỗ, toast khi thành công (action → expectation) */
export function ActionForm({ action, children, className, onDone, resetOnSuccess = true }: {
  action: Act; children: ReactNode; className?: string; onDone?: (s: ActionState) => void; resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, {} as ActionState);
  const vi = useVi();
  const ref = useRef<HTMLFormElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const seen = useRef<number | undefined>(undefined);
  useEffect(() => {
    // chỉ phản ứng 1 lần mỗi kết quả (at) — tránh toast lặp khi onDone đổi tham chiếu
    if (!state.at || seen.current === state.at) return;
    seen.current = state.at;
    if (state.ok) { toast(state.message ?? "Đã lưu"); if (resetOnSuccess) ref.current?.reset(); done.current?.(state); }
  }, [state, resetOnSuccess]);

  const [invalid, setInvalid] = useState<ReadonlySet<string>>(new Set());
  const focusing = useRef(false);
  const report = useCallback((id: string, el: HTMLElement) => {
    setInvalid((s) => (s.has(id) ? s : new Set(s).add(id)));
    // trình duyệt báo lần lượt theo thứ tự trên màn: chỉ ô đầu của mỗi lượt được nhận con trỏ
    if (focusing.current) return;
    focusing.current = true;
    el.focus();
    setTimeout(() => { focusing.current = false; }, 0);
  }, []);
  const clear = useCallback((id: string) => setInvalid((s) => { if (!s.has(id)) return s; const n = new Set(s); n.delete(id); return n; }), []);
  const ctx = useMemo(() => ({ report, clear }), [report, clear]);
  const summary = invalid.size ? (vi ? "Bạn nhập thiếu thông tin hoặc có ô chưa đúng" : "Some information is missing or not valid") : state.error;
  return (
    <FormErrorsCtx.Provider value={ctx}>
      <form ref={ref} action={formAction} className={className}>
        {children}
        {summary ? <p role="alert" className="loi-chung mt-3 rounded-ctl bg-bad-soft px-3 py-2 text-[13px] font-medium text-bad-ink">{summary}</p> : null}
      </form>
    </FormErrorsCtx.Provider>
  );
}

// ───────── Toast
type T = { id: number; text: string; tone: "ok" | "bad" };
let push: ((t: T) => void) | null = null;
export function toast(text: string, tone: "ok" | "bad" = "ok") { push?.({ id: Date.now() + Math.random(), text, tone }); }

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
      <span className="u435-tx"><b>{t.text}</b></span>
      <button type="button" className="u435-x" aria-label={vi ? "Đóng thông báo" : "Dismiss"} onClick={() => close(t.id)}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      {t.tone === "ok" ? <span className="u435-pb" aria-hidden><i style={{ animationDuration: `${OK_MS}ms` }} data-dung={paused ? "co" : undefined} /></span> : null}
    </div>
  );
}

export function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  const field = (usePathname() ?? "").startsWith("/hien-truong"); // hiện trường: thông báo nổi kiểu kính (hf-toast)
  const close = useCallback((id: number) => setItems((x) => x.filter((i) => i.id !== id)), []);
  useEffect(() => {
    push = (t) => { setItems((x) => [t, ...x]); if (field) setTimeout(() => close(t.id), 3500); };
    return () => { push = null; };
  }, [field, close]);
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
  return (
    <div className="ux u435-rg">
      <div role="alert">{items.filter((i) => i.tone === "bad").map((i) => <OfficeToast key={i.id} t={i} close={close} />)}</div>
      <div aria-live="polite">{items.filter((i) => i.tone === "ok").map((i) => <OfficeToast key={i.id} t={i} close={close} />)}</div>
    </div>
  );
}
