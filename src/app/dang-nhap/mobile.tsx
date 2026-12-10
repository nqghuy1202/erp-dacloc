"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Users } from "lucide-react";
import { FieldSubmit } from "@/components/field/client";
import { FieldBanner } from "@/components/field/ui";
import { groupByDepartment, type QuickAccount } from "@/lib/field/accounts";
import { login, quickLogin } from "../actions";

// Bản điện thoại (< 768px) của trang đăng nhập: lớp nhẹ `hf-*` của field.css, KHÔNG import Astryx (ADR 0006).
// Dùng chung action `login` và `quickLogin` với bản màn rộng; CSS (md:hidden) chọn bản hiển thị, không đo cỡ màn bằng JS.

type FormLabels = { empCode: string; password: string; showPassword: string; submit: string };

/** Nhóm hai ô Mã nhân viên + Mật khẩu, nút Đăng nhập 56, câu lỗi bằng chữ ngay trên nhóm ô. */
export function MobileLoginForm({ labels }: { labels: FormLabels }) {
  const [state, action] = useActionState(login, {});
  const [empCode, setEmpCode] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  // Sai thông tin: giữ mã nhân viên, xoá mật khẩu để gõ lại (state.at đổi mỗi lần server trả lỗi).
  useEffect(() => { if (state.error) setPassword(""); }, [state.error, state.at]);
  const Eyes = reveal ? EyeOff : Eye;
  return (
    <form action={action}>
      {state.error ? <div className="mb-3"><FieldBanner tone="err" title={state.error} /></div> : null}
      <div className="hf-group">
        <div className="hf-field-row">
          <label htmlFor="m-empCode">{labels.empCode}</label>
          <input id="m-empCode" name="empCode" value={empCode} onChange={(e) => setEmpCode(e.target.value)} required
            autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" />
        </div>
        <div className="hf-field-row">
          <label htmlFor="m-password">{labels.password}</label>
          <input id="m-password" name="password" type={reveal ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required
            autoComplete="current-password" enterKeyHint="go" />
          <button type="button" className="hf-ibtn" aria-pressed={reveal} aria-label={labels.showPassword} onClick={() => setReveal((r) => !r)}>
            <Eyes size={20} aria-hidden />
          </button>
        </div>
      </div>
      <div className="hf-pad hf-mt">
        <FieldSubmit>{labels.submit}</FieldSubmit>
      </div>
    </form>
  );
}

type SheetLabels = { open: string; title: string; hint: string; empty: string; other: string; signingIn: string; close: string };

/** Nút phụ "Đăng nhập nhanh" + tấm trượt từ đáy: tài khoản gom theo phòng ban, chạm một dòng là gửi `quickLogin`.
 *  Đang gửi: dòng vừa chạm có vòng quay, dòng khác khóa, không đóng được. Đóng bằng nút, Esc, chạm nền. */
export function MobileQuickLogin({ accounts, labels }: { accounts: QuickAccount[]; labels: SheetLabels }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(quickLogin, {});
  const [picked, setPicked] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const close = () => { if (!pending) { setOpen(false); opener.current?.focus(); } };
  useEffect(() => {
    if (!open) return;
    sheet.current?.querySelector<HTMLElement>("button")?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if (!pending) { setOpen(false); opener.current?.focus(); } return; }
      if (e.key !== "Tab" || !sheet.current) return;
      // Giữ tiêu điểm trong tấm trượt (nền phía sau không thao tác được).
      const els = [...sheet.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
      if (els.length === 0) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, pending]);
  return (
    <>
      <button ref={opener} type="button" className="hf-btn hf-plain hf-h48 mt-1.5" onClick={() => setOpen(true)}>
        <Users size={20} aria-hidden />{labels.open}
      </button>
      {open ? (
        <>
          <button type="button" className="hf-dimmer" tabIndex={-1} aria-label={labels.close} onClick={close} />
          <div ref={sheet} className="hf-sheet hf-slide" role="dialog" aria-modal="true" aria-label={labels.title}>
            <div className="hf-grab" aria-hidden />
            <div className="hf-sheet-head">
              <b>{labels.title}</b>
              <button type="button" className="hf-gbtn" aria-label={labels.close} disabled={pending} onClick={close}>
                <span aria-hidden>×</span>
              </button>
            </div>
            <form action={action} className="hf-sheet-scroll">
              <p className="hf-foot">{labels.hint}</p>
              {state.error ? <div className="mt-3"><FieldBanner tone="err" title={state.error} /></div> : null}
              {accounts.length === 0 ? <p className="hf-foot">{labels.empty}</p> : groupByDepartment(accounts).map((g, i) => (
                <section key={`${g.department}|${i}`}>
                  <h3 className="hf-cap">{g.department || labels.other}</h3>
                  <div className="hf-group">
                    {g.items.map((a) => (
                      <button key={a.id} type="submit" name="userId" value={a.id} className="hf-cell" disabled={pending && picked !== a.id} aria-busy={pending && picked === a.id}
                        onClick={() => { if (!pending) setPicked(a.id); }}>
                        <span className="hf-grow">
                          <span className="hf-t17r">{a.name}</span>
                          <span className="hf-t15">{a.position} · <span className="hf-mono">{a.empCode}</span></span>
                        </span>
                        {pending && picked === a.id ? <span className="hf-spin" role="status" aria-label={labels.signingIn} /> : null}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </form>
          </div>
        </>
      ) : null}
    </>
  );
}
