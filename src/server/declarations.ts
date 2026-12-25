import { count, eq, sql, type SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { DB } from "@/lib/db/types";
import {
  careParams, departments, diseases, disinfections, employees, equipment, materialNorms, materials, processes, shifts, sites, species, stages, suppliers, tanks, units,
  users, warehouses, waterThresholds, workflows, zones,
} from "@/lib/db/schema";
import { fail } from "./errors";
import type { Actor, Role } from "./types";

/** Nhóm trang khai báo (ba-spec 11 Flow NV0, research 03 §3). */
export type DeclarationGroup = "A" | "B" | "C" | "D";

export type DeclarationKey =
  | "sites" | "tanks" | "warehouses" | "shifts" | "departments" | "employees" | "users" | "workflows"
  | "species" | "params" | "thresholds" | "schedules" | "processes"
  | "materials" | "suppliers" | "norms" | "units"
  | "diseases" | "zones" | "disinfection" | "equipment";

export interface DeclarationPage {
  key: DeclarationKey;
  href: string;
  group: DeclarationGroup;
  label: string;
  /** R15: chỉ các vai trò này sửa được; không có vai trò "sửa tất cả", admin cũng không vượt. */
  editors: Role[];
  /** R13: nhóm cần duyệt (NV0e). "partial" = chỉ một thao tác cần duyệt (bỏ cờ cấm vật tư). */
  approval: boolean | "partial";
}

/**
 * Ma trận trang khai báo × người soạn (R15). Gán phòng ban là đề xuất mặc định, chờ Đắc Lộc xác nhận (research 03 §5.1).
 */
export const DECLARATION_PAGES: DeclarationPage[] = [
  { key: "sites", href: "/khai-bao/co-so", group: "A", label: "Cơ sở / địa điểm", editors: ["admin"], approval: false },
  { key: "tanks", href: "/khai-bao/be", group: "A", label: "Khu – ao – bể", editors: ["technical"], approval: false },
  { key: "warehouses", href: "/khai-bao/kho", group: "A", label: "Kho", editors: ["storekeeper"], approval: false },
  { key: "shifts", href: "/khai-bao/ca-to", group: "A", label: "Ca / tổ sản xuất", editors: ["farm_lead"], approval: false },
  { key: "departments", href: "/khai-bao/phong-ban", group: "A", label: "Phòng ban & chức vụ", editors: ["admin"], approval: false },
  { key: "employees", href: "/khai-bao/nhan-vien", group: "A", label: "Nhân viên", editors: ["admin"], approval: false },
  { key: "users", href: "/cai-dat/nguoi-dung", group: "A", label: "Người dùng & quyền", editors: ["admin"], approval: false },
  { key: "workflows", href: "/khai-bao/nghiep-vu", group: "A", label: "Khai báo nghiệp vụ", editors: ["admin"], approval: false },
  { key: "species", href: "/khai-bao/loai", group: "B", label: "Loài & giai đoạn", editors: ["rnd"], approval: false },
  { key: "params", href: "/khai-bao/chi-tieu", group: "B", label: "Chỉ tiêu theo dõi & tần suất đo", editors: ["rnd"], approval: false },
  { key: "thresholds", href: "/khai-bao/nguong", group: "B", label: "Ngưỡng cảnh báo", editors: ["rnd"], approval: true },
  { key: "schedules", href: "/khai-bao/lich-mau", group: "B", label: "Lịch mẫu theo giai đoạn", editors: ["rnd"], approval: false },
  { key: "processes", href: "/khai-bao/quy-trinh", group: "B", label: "Quy trình sản xuất", editors: ["rnd", "biosecurity"], approval: true },
  { key: "materials", href: "/khai-bao/vat-tu", group: "C", label: "Vật tư", editors: ["storekeeper", "biosecurity"], approval: "partial" },
  { key: "suppliers", href: "/khai-bao/nha-cung-cap", group: "C", label: "Nhà cung cấp", editors: ["storekeeper"], approval: false },
  { key: "norms", href: "/khai-bao/dinh-muc", group: "C", label: "Định mức vật tư theo giai đoạn", editors: ["farm_lead"], approval: false },
  { key: "units", href: "/khai-bao/don-vi", group: "C", label: "Đơn vị tính & quy đổi", editors: ["storekeeper"], approval: false },
  { key: "diseases", href: "/khai-bao/benh", group: "D", label: "Bệnh & chỉ tiêu xét nghiệm", editors: ["biosecurity"], approval: true },
  { key: "zones", href: "/khai-bao/khu-sach-ban", group: "D", label: "Khu sạch–bẩn & điểm kiểm soát ra vào", editors: ["biosecurity"], approval: true },
  { key: "disinfection", href: "/khai-bao/khu-trung", group: "D", label: "Hoá chất khử trùng & vệ sinh bể", editors: ["biosecurity"], approval: true },
  { key: "equipment", href: "/khai-bao/thiet-bi", group: "D", label: "Thiết bị", editors: ["technical"], approval: false },
];

export const GROUP_LABEL: Record<DeclarationGroup, string> = {
  A: "Tổ chức & vị trí", B: "Đối tượng nuôi & quy trình", C: "Vật tư & nguồn cung", D: "An toàn sinh học & thiết bị",
};

/** Vai trò soạn ít nhất một trang khai báo. */
export const DECLARATION_EDITORS: Role[] = [...new Set(DECLARATION_PAGES.flatMap((p) => p.editors))];
/** Xem Tổng quan Khai báo: người soạn + BGĐ (người duyệt mặc định, chỉ xem — R15). */
export const DECLARATION_VIEWERS: Role[] = [...DECLARATION_EDITORS, "director"];

const PAGE = new Map(DECLARATION_PAGES.map((p) => [p.key, p]));

export function canEditDeclaration(role: Role, key: DeclarationKey) {
  return PAGE.get(key)!.editors.includes(role);
}

/** Cổng ghi của mọi trang khai báo (R15) — gọi ở đầu service, không thay bằng assertRole (assertRole cho admin vượt). */
export function assertCanEditDeclaration(actor: Actor, key: DeclarationKey) {
  if (!canEditDeclaration(actor.role, key)) fail("forbidden", `Trang “${PAGE.get(key)!.label}” không thuộc phòng ban của bạn — chỉ xem`);
}

export type CompletenessStatus = "ok" | "missing";
export interface CompletenessRow extends DeclarationPage { count: number; status: CompletenessStatus }

/** Bảng đếm + điều kiện "đang hiệu lực" của từng trang */
const COUNTERS: Record<DeclarationKey, [PgTable, SQL?]> = {
  sites: [sites], tanks: [tanks, eq(tanks.active, true)], warehouses: [warehouses, eq(warehouses.active, true)], shifts: [shifts, eq(shifts.active, true)],
  departments: [departments, eq(departments.active, true)], employees: [employees, eq(employees.active, true)], users: [users, eq(users.active, true)], workflows: [workflows],
  species: [species, eq(species.active, true)], params: [careParams, eq(careParams.active, true)], thresholds: [waterThresholds],
  schedules: [stages, sql`cardinality(${stages.feedTimes}) + cardinality(${stages.waterTimes}) > 0`], processes: [processes, eq(processes.active, true)],
  materials: [materials, eq(materials.active, true)], suppliers: [suppliers, eq(suppliers.active, true)], norms: [materialNorms, eq(materialNorms.active, true)], units: [units, eq(units.active, true)],
  diseases: [diseases, eq(diseases.active, true)], zones: [zones, eq(zones.active, true)], disinfection: [disinfections, eq(disinfections.active, true)], equipment: [equipment, eq(equipment.active, true)],
};

/** AC-37: mỗi trang khai báo có bao nhiêu bản ghi hiệu lực. */
export async function declarationCompleteness(db: DB): Promise<CompletenessRow[]> {
  return Promise.all(DECLARATION_PAGES.map(async (p) => {
    const [table, where] = COUNTERS[p.key];
    const [r] = await db.select({ n: count() }).from(table).where(where);
    const n = Number(r?.n ?? 0);
    return { ...p, count: n, status: n > 0 ? "ok" as const : "missing" as const };
  }));
}
