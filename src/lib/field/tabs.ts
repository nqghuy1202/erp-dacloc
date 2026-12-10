/** Tab của vùng hiện trường: thứ tự hiển thị và đường dẫn gốc của từng tab. */
export const TAB_HREFS = {
  today: "/hien-truong",
  tanks: "/hien-truong/be",
  scan: "/hien-truong/quet",
  alerts: "/hien-truong/canh-bao",
  me: "/hien-truong/toi",
} as const;
export type TabKey = keyof typeof TAB_HREFS;

/** Khóa tab đang chọn từ đường dẫn: Hôm nay chỉ khi đường dẫn đúng bằng gốc; bốn tab còn lại theo tiền tố
 *  (trang ghi nhật ký của một bể làm sáng tab Bể). Không tab nào khớp thì null. */
export function activeTab(path: string): TabKey | null {
  for (const key of Object.keys(TAB_HREFS) as TabKey[]) {
    const href = TAB_HREFS[key];
    if (key === "today" ? path === href : path.startsWith(href)) return key;
  }
  return null;
}
