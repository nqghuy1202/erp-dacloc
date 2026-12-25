export type NavLeaf = { href: string; label: string };
/** Thứ tự các nhóm trên menu */
export const SECTIONS = ["daily", "work", "setup", "declareA", "declareB", "declareC", "declareD"] as const;
export type NavSection = (typeof SECTIONS)[number];
export type NavItemView = NavLeaf & { icon: string; section: NavSection; children?: NavLeaf[] };
export type SectionLabels = Partial<Record<NavSection, string>>;
/** Mục khai báo nằm thẳng ở cấp một, tiêu đề nhóm đóng vai nhóm cha */
export const isDeclare = (i: { section: NavSection }) => i.section.startsWith("declare");

const under = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));

/** Trang đang mở trong menu: liên kết dài nhất chứa địa chỉ, để "/kho/nhap" không làm sáng luôn cả "/kho". */
export function currentHref(items: NavItemView[], path: string): string | null {
  const hrefs = items.flatMap((i) => (i.children ? i.children.map((c) => c.href) : [i.href])).filter((h) => under(path, h));
  return hrefs.sort((a, b) => b.length - a.length)[0] ?? null;
}

/** Đường dẫn trên thanh đầu: nhóm › trang. */
export function trail(items: NavItemView[], current: string | null, sections: SectionLabels = {}): { group: { label: string; children: NavLeaf[] } | null; page: NavLeaf | null } {
  for (const it of items) {
    const c = it.children?.find((x) => x.href === current);
    if (c) return { group: { label: it.label, children: it.children! }, page: c };
    if (it.href === current && isDeclare(it)) return { group: { label: sections[it.section] ?? "", children: items.filter((x) => x.section === it.section) }, page: it };
    if (!it.children && it.href === current) return { group: null, page: it };
  }
  return { group: null, page: null };
}

/** Thanh tab điện thoại: tối đa 4 mục đầu + "Thêm". Hiện trường, tra mã và các trang khai báo nằm trong "Thêm". */
export function phoneTabs(items: NavItemView[]): NavItemView[] {
  return items.filter((i) => i.href !== "/hien-truong" && i.href !== "/truy-xuat" && !isDeclare(i)).slice(0, 4);
}
