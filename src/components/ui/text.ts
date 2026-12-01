import { Fragment, isValidElement, type ReactNode } from "react";

/** Nhãn chữ của children (Astryx Button bắt buộc `label` cho trợ năng). */
export function textOf(n: ReactNode): string {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("").trim();
  if (typeof n === "object" && "props" in n) return textOf((n.props as { children?: ReactNode }).children);
  return "";
}


/**
 * Tách icon đầu khỏi children cho Astryx Button (bug-fix-button-icon 2026-11-19):
 * Astryx coi `children` là nội dung thay cho nhãn, nên `<Plus/>Chữ` bị xếp chồng và tràn khỏi nút.
 * Phần tử đầu không có chữ (icon) → prop `icon`; chỉ có icon → nút chỉ-icon; phần còn lại toàn chữ → để Astryx tự in `label`.
 */
export function buttonParts(children: ReactNode): { icon?: ReactNode; iconOnly: boolean; content?: ReactNode } {
  // Fragment `<><Icon/>Chữ</>` (cách viết trigger của Sheet) → mở ra như mảng children
  if (isValidElement(children) && children.type === Fragment) return buttonParts((children.props as { children?: ReactNode }).children);
  const list = (Array.isArray(children) ? children : [children]).filter((c) => c != null && c !== false && c !== "");
  const first = list[0];
  const isIcon = isValidElement(first) && textOf(first) === "";
  const rest = isIcon ? list.slice(1) : list;
  const restIsText = rest.every((c) => typeof c === "string" || typeof c === "number");
  return {
    icon: isIcon ? first : undefined,
    iconOnly: isIcon && rest.length === 0,
    content: restIsText ? undefined : rest,
  };
}
