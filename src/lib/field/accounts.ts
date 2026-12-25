import { fold } from "@/components/ui/search";

/** Tài khoản đăng nhập nhanh: gom theo phòng ban cho cả bản màn rộng (hộp thoại Astryx) và bản điện thoại (tấm trượt). Hàm thuần, không đụng DB. */

export type QuickAccount = { id: number; empCode: string; name: string; position: string; department: string };

/** Lọc theo tên, mã nhân viên, chức vụ, phòng ban; không phân biệt dấu và hoa thường. Mọi từ gõ vào phải khớp đầu một từ
 *  ("an" ra "An", không ra mọi người đệm "Văn"); riêng mã khớp ở bất kỳ vị trí nào ("01"). */
export function filterAccounts(accounts: QuickAccount[], q: string) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return accounts.filter((a) => {
    const hay = fold(`${a.name} ${a.position} ${a.department}`).split(/\s+/), code = fold(a.empCode);
    return words.every((w) => code.includes(w) || hay.some((x) => x.startsWith(w)));
  });
}

/** Nhóm các hàng LIỀN NHAU cùng phòng ban (server đã xếp thứ tự nhóm); phòng ban trống = một nhóm riêng mang tên trống (giao diện ghi "Khác"). */
export function groupByDepartment(accounts: QuickAccount[]) {
  const groups: { department: string; items: QuickAccount[] }[] = [];
  for (const a of accounts) {
    const last = groups[groups.length - 1];
    if (last && last.department === a.department) last.items.push(a);
    else groups.push({ department: a.department, items: [a] });
  }
  return groups;
}
