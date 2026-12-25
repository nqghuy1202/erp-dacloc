import type { NavSection } from "./active";
import type { NavIcon } from "./icons";
import type { MsgKey } from "@/lib/i18n";
import type { Role } from "@/server/types";
import { DECLARATION_PAGES, DECLARATION_VIEWERS, type DeclarationKey } from "@/server/declarations";

export type NavItem = { href: string; key: MsgKey; roles?: Role[]; children?: NavItem[]; icon: NavIcon };
/** Mục cấp một thuộc một nhóm menu: việc hằng ngày (không tiêu đề), nghiệp vụ, thiết lập, bốn mảng khai báo. */
export type NavGroup = NavItem & { section: NavSection };

const DECLARE_ICON: Record<DeclarationKey, NavIcon> = {
  sites: "building", tanks: "waves", warehouses: "warehouse", shifts: "clock", departments: "network", employees: "users", users: "key", workflows: "stamp",
  species: "sprout", params: "gauge", thresholds: "bellRing", schedules: "calendar", processes: "route",
  materials: "package", suppliers: "truck", norms: "scale", units: "ruler",
  diseases: "bug", zones: "shield", disinfection: "spray", equipment: "wrench",
};
/** Mỗi trang khai báo là một mục riêng: mỗi người thấy trang mình soạn, Quản trị thấy hết; trang khác mở từ Tổng quan khai báo (ADR 0002). */
const DECLARE: NavGroup[] = DECLARATION_PAGES.map((p) => ({ section: `declare${p.group}`, href: p.href, key: `decl.${p.key}`, icon: DECLARE_ICON[p.key], roles: p.editors }));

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
  { section: "setup", href: "/khai-bao/duyet", key: "nav.approvals", icon: "check", roles: [...DECLARATION_VIEWERS, "lab"] },
  { section: "setup", href: "/khai-bao", key: "nav.declareOverview", icon: "cog", roles: DECLARATION_VIEWERS },
  ...DECLARE,
];

export const allowed = (item: NavItem, role: Role) => role === "admin" || !item.roles || item.roles.includes(role);
