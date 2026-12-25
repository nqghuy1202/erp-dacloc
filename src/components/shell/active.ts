export type NavLeaf = { href: string; label: string };
export type NavItemView = NavLeaf & { icon: string; section: "daily" | "work" | "setup"; children?: NavLeaf[] };

const under = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));

/** Trang đang mở trong menu: liên kết dài nhất chứa địa chỉ, để "/kho/nhap" không làm sáng luôn cả "/kho". */
export function currentHref(items: NavItemView[], path: string): string | null {
  const hrefs = items.flatMap((i) => (i.children ? i.children.map((c) => c.href) : [i.href])).filter((h) => under(path, h));
  return hrefs.sort((a, b) => b.length - a.length)[0] ?? null;
}

/** Đường dẫn trên thanh đầu: nhóm › trang. */
export function trail(items: NavItemView[], current: string | null): { group: NavItemView | null; page: NavLeaf | null } {
  for (const it of items) {
    const c = it.children?.find((x) => x.href === current);
    if (c) return { group: it, page: c };
    if (!it.children && it.href === current) return { group: null, page: it };
  }
  return { group: null, page: null };
}

/** Thanh tab điện thoại: tối đa 4 mục đầu + "Thêm". Hiện trường và tra mã nằm trong "Thêm". */
export function phoneTabs(items: NavItemView[]): NavItemView[] {
  return items.filter((i) => i.href !== "/hien-truong" && i.href !== "/truy-xuat").slice(0, 4);
}
