/** Lựa chọn giao diện ở màn Tôi: ánh xạ giữa giá trị lưu (cookie `theme`) và lựa chọn đang chọn. */
export const THEME_CHOICES = ["system", "light", "dark"] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

/** Lựa chọn đang chọn từ giá trị đã lưu: chỉ "light"/"dark" được nhận; chưa lưu hoặc giá trị lạ là Theo máy. */
export function themeChoice(stored: string | null | undefined): ThemeChoice {
  return stored === "light" || stored === "dark" ? stored : "system";
}

/** Giá trị phát đi khi chọn: "system" nghĩa là xóa lựa chọn đã lưu (nơi nghe xử lý). */
export function themeValue(choice: ThemeChoice): ThemeChoice {
  return choice;
}

/** Bấm một lựa chọn: trả lựa chọn mới, hoặc null khi trùng lựa chọn đang chọn (gửi lặp, không đổi gì). */
export function nextChoice(current: ThemeChoice, picked: ThemeChoice): ThemeChoice | null {
  return picked === current ? null : picked;
}

/** Nơi nghe sự kiện `dacloc:theme`: nhận "light", "dark", "system"; còn lại (lạ, thiếu, không phải chuỗi) trả null để bỏ qua. */
export function parseThemeEvent(detail: unknown): ThemeChoice | null {
  return detail === "light" || detail === "dark" || detail === "system" ? detail : null;
}
