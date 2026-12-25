import { flushSync } from "react-dom";

/** Đổi sáng/tối bằng vòng tròn loang từ tâm nút (500ms); trình duyệt không hỗ trợ hoặc người dùng giảm chuyển động thì đổi ngay. */
export function spreadTheme(button: HTMLElement, change: () => void) {
  if (typeof document.startViewTransition !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) { change(); return; }
  const r = button.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => flushSync(change)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 500, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
    );
  }).catch(() => { /* chuyển cảnh bị ngắt: màu vẫn đã đổi */ });
}
