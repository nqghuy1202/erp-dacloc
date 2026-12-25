import type { KeyboardEvent } from "react";

/** Phím của lưới nhập liệu (`<table className="bang luoi" {...gridKeys}>`): Enter xuống ô cùng cột ở dòng dưới, Esc trả lại giá trị lúc vào ô. */
const before = new WeakMap<HTMLInputElement, string>();
const editable = (t: EventTarget): t is HTMLInputElement => t instanceof HTMLInputElement && t.type !== "hidden" && !t.classList.contains("o-kiem");

export const gridKeys = {
  onFocusCapture: (e: { target: EventTarget }) => { if (editable(e.target)) before.set(e.target, e.target.value); },
  onKeyDown: (e: KeyboardEvent<HTMLTableElement>) => {
    const el = e.target;
    if (!editable(el) || el.getAttribute("role") === "combobox" || e.nativeEvent.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault(); // Enter trong lưới không gửi form
      const cell = el.closest("td");
      const next = cell?.parentElement?.nextElementSibling?.children[cell.cellIndex];
      next?.querySelector<HTMLElement>("input:not([type=hidden]):not(.o-kiem), button")?.focus();
    } else if (e.key === "Escape" && before.has(el) && el.value !== before.get(el)) {
      e.preventDefault();
      e.stopPropagation();
      // đặt qua setter gốc để React nhận thay đổi
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, before.get(el));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  },
};
