"use client";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Check } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { THEME_CHOICES, nextChoice, themeValue, type ThemeChoice } from "@/lib/field/theme";
import { FIELD_BTN, type FieldBtnVariant } from "./ui";

// Điều khiển nhẹ cho PWA hiện trường (không import component Astryx — xem field/ui.tsx).

export function FieldSubmit({ children, variant = "primary", className }: { children: ReactNode; variant?: FieldBtnVariant; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={cn(FIELD_BTN[variant], className)}>
      {pending ? <span className="hf-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

/** Sự kiện đổi sáng/tối — Providers lắng nghe (src/components/providers.tsx). Không import ngữ cảnh để màn hiện trường
 *  không kéo theo chunk Theme/i18n của Astryx (đo: /hien-truong/toi +64% khi import). */
export const THEME_EVENT = "dacloc:theme";

/** Danh sách ba lựa chọn giao diện (Theo máy, Sáng, Tối) ở màn Tôi, dòng đang chọn có dấu tích.
 *  `initial` là giá trị cookie `theme` do server đọc; bấm lại dòng đang chọn thì không làm gì. */
export function FieldThemeToggle({ labels, initial }: { labels: Record<ThemeChoice | "group", string>; initial: ThemeChoice }) {
  const [choice, setChoice] = useState<ThemeChoice>(initial);
  const pick = (c: ThemeChoice) => {
    const next = nextChoice(choice, c);
    if (!next) return;
    setChoice(next);
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: themeValue(next) }));
  };
  return (
    <div className="hf-group" role="group" aria-label={labels.group}>
      {THEME_CHOICES.map((c) => (
        <button key={c} type="button" aria-pressed={c === choice} onClick={() => pick(c)} className="hf-cell">
          <span className="hf-grow hf-t17r">{labels[c]}</span>
          {c === choice ? <Check className="hf-check" aria-hidden /> : null}
        </button>
      ))}
    </div>
  );
}
