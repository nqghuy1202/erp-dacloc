import type { MsgKey } from "@/lib/i18n";
import type { Role } from "@/server/types";
import { DECLARATION_PAGES, DECLARATION_VIEWERS, type DeclarationGroup } from "@/server/declarations";

export type NavItem = { href: string; key: MsgKey; roles?: Role[]; children?: NavItem[]; icon: "home" | "fish" | "flask" | "box" | "cog" | "phone" | "qr" | "building" | "sprout" | "package" | "shield" };
/** Mục cấp một thuộc một nhóm menu: việc hằng ngày (không tiêu đề), nghiệp vụ, thiết lập. */
export type NavGroup = NavItem & { section: "daily" | "work" | "setup" };

/** Nhóm con của Khai báo: mỗi người thấy trang mình soạn, Quản trị thấy hết; trang khác mở từ Tổng quan khai báo (ADR 0002). */
const declareGroup = (group: DeclarationGroup, icon: NavItem["icon"]): NavGroup => {
  const pages = DECLARATION_PAGES.filter((p) => p.group === group);
  return { section: "setup", href: pages[0].href, key: `nav.declare${group}`, icon, roles: [...new Set(pages.flatMap((p) => p.editors))],
    children: pages.map((p) => ({ href: p.href, key: `decl.${p.key}`, icon, roles: p.editors })) };
};

const PROD: Role[] = ["farm_lead", "director", "lab"];
export const NAV: NavGroup[] = [
  { section: "daily", href: "/", key: "nav.overview", icon: "home", roles: ["director", "farm_lead"] },
  { section: "daily", href: "/truy-xuat", key: "nav.trace", icon: "qr" },
  { section: "daily", href: "/hien-truong", key: "nav.field", icon: "phone", roles: ["farm_lead", "worker"] },
  { section: "work", href: "/san-xuat/trai", key: "nav.production", icon: "fish", roles: PROD, children: [
    { href: "/san-xuat/ke-hoach", key: "nav.plan", icon: "fish", roles: ["farm_lead", "director"] },
    { href: "/san-xuat/trai", key: "nav.farms", icon: "fish", roles: PROD },
    { href: "/san-xuat/bo-me", key: "nav.broodstock", icon: "fish", roles: PROD },
    { href: "/san-xuat/me-de", key: "nav.spawn", icon: "fish", roles: ["farm_lead", "director"] },
    { href: "/san-xuat/lo", key: "nav.lots", icon: "fish", roles: PROD },
    { href: "/san-xuat/su-co", key: "nav.incidents", icon: "fish", roles: ["farm_lead", "director"] },
  ] },
  { section: "work", href: "/xet-nghiem", key: "nav.lab", icon: "flask", roles: ["lab", "farm_lead", "director"] },
  { section: "work", href: "/kho", key: "nav.inventory", icon: "box", roles: ["storekeeper", "farm_lead", "director"], children: [
    { href: "/kho", key: "nav.stock", icon: "box", roles: ["storekeeper", "farm_lead", "director"] },
    { href: "/kho/nhap", key: "nav.receipts", icon: "box", roles: ["storekeeper", "director"] },
    { href: "/kho/yeu-cau", key: "nav.requests", icon: "box", roles: ["storekeeper", "farm_lead", "director"] },
    { href: "/kho/kiem-ke", key: "nav.counts", icon: "box", roles: ["storekeeper", "farm_lead", "director"] },
  ] },
  // người duyệt có thể được khai đích danh, kể cả phòng xét nghiệm
  { section: "setup", href: "/khai-bao/duyet", key: "nav.approvals", icon: "cog", roles: [...DECLARATION_VIEWERS, "lab"] },
  { section: "setup", href: "/khai-bao", key: "nav.declareOverview", icon: "cog", roles: DECLARATION_VIEWERS },
  declareGroup("A", "building"), declareGroup("B", "sprout"), declareGroup("C", "package"), declareGroup("D", "shield"),
];

export const allowed = (item: NavItem, role: Role) => role === "admin" || !item.roles || item.roles.includes(role);
