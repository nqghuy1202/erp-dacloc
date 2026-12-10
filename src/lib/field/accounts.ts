/** Tài khoản đăng nhập nhanh: gom theo phòng ban cho cả bản màn rộng (hộp thoại Astryx) và bản điện thoại (tấm trượt). Hàm thuần, không đụng DB. */

export type QuickAccount = { id: number; empCode: string; name: string; position: string; department: string };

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
