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
