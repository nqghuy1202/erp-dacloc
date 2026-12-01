import { count, eq, type SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { DB } from "@/lib/db/types";
import { materials, sites, species, tanks, users, warehouses, waterThresholds } from "@/lib/db/schema";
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
  group: DeclarationGroup;
  label: string;
  /** R15: chỉ các vai trò này sửa được; không có vai trò "sửa tất cả", admin cũng không vượt. */
  editors: Role[];
  /** R13: nhóm cần duyệt (NV0e). "partial" = chỉ một thao tác cần duyệt (bỏ cờ cấm vật tư). */
  approval: boolean | "partial";
  /** Story sẽ dựng trang; trang đã có thì `built: true`. */
  story: string;
  built: boolean;
}

/**
 * Ma trận trang khai báo × người soạn (R15). Gán phòng ban là đề xuất mặc định, chờ Đắc Lộc xác nhận (research 03 §5.1).
 * `built: true` = đã có bảng dữ liệu đếm được; trang sửa riêng vẫn dựng ở story ghi bên cạnh.
 */
export const DECLARATION_PAGES: DeclarationPage[] = [
  { key: "sites", group: "A", label: "Cơ sở / địa điểm", editors: ["admin"], approval: false, story: "E5-02", built: true },
  { key: "tanks", group: "A", label: "Khu – ao – bể", editors: ["technical"], approval: false, story: "E5-02", built: true },
  { key: "warehouses", group: "A", label: "Kho", editors: ["storekeeper"], approval: false, story: "E5-02", built: true },
  { key: "shifts", group: "A", label: "Ca / tổ sản xuất", editors: ["farm_lead"], approval: false, story: "E5-07", built: false },
  { key: "departments", group: "A", label: "Phòng ban & chức vụ", editors: ["admin"], approval: false, story: "E5-08", built: false },
  { key: "employees", group: "A", label: "Nhân viên", editors: ["admin"], approval: false, story: "E5-08", built: false },
  { key: "users", group: "A", label: "Người dùng & quyền", editors: ["admin"], approval: false, story: "E1-01", built: true },
  { key: "workflows", group: "A", label: "Khai báo nghiệp vụ", editors: ["admin"], approval: false, story: "E5-08", built: false },
  { key: "species", group: "B", label: "Loài & giai đoạn", editors: ["rnd"], approval: false, story: "E5-04", built: true },
  { key: "params", group: "B", label: "Chỉ tiêu theo dõi & tần suất đo", editors: ["rnd"], approval: false, story: "E5-04", built: false },
  { key: "thresholds", group: "B", label: "Ngưỡng cảnh báo", editors: ["rnd"], approval: true, story: "E5-04", built: true },
  { key: "schedules", group: "B", label: "Lịch mẫu theo giai đoạn", editors: ["rnd"], approval: false, story: "E5-07", built: false },
  { key: "processes", group: "B", label: "Quy trình sản xuất", editors: ["rnd", "biosecurity"], approval: true, story: "E5-05", built: false },
  { key: "materials", group: "C", label: "Vật tư", editors: ["storekeeper", "biosecurity"], approval: "partial", story: "E5-03", built: true },
  { key: "suppliers", group: "C", label: "Nhà cung cấp", editors: ["storekeeper"], approval: false, story: "E5-03", built: false },
  { key: "norms", group: "C", label: "Định mức vật tư theo giai đoạn", editors: ["farm_lead"], approval: false, story: "E5-03", built: false },
  { key: "units", group: "C", label: "Đơn vị tính & quy đổi", editors: ["storekeeper"], approval: false, story: "E5-02", built: false },
  { key: "diseases", group: "D", label: "Bệnh & chỉ tiêu xét nghiệm", editors: ["biosecurity"], approval: true, story: "E5-06", built: false },
  { key: "zones", group: "D", label: "Khu sạch–bẩn & điểm kiểm soát ra vào", editors: ["biosecurity"], approval: true, story: "E5-06", built: false },
  { key: "disinfection", group: "D", label: "Hoá chất khử trùng & vệ sinh bể", editors: ["biosecurity"], approval: true, story: "E5-06", built: false },
  { key: "equipment", group: "D", label: "Thiết bị", editors: ["technical"], approval: false, story: "E5-07", built: false },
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

export type CompletenessStatus = "ok" | "missing" | "not_built";
export interface CompletenessRow extends DeclarationPage { count: number | null; status: CompletenessStatus }

const COUNTERS: Partial<Record<DeclarationKey, [PgTable, SQL?]>> = {
  sites: [sites],
  tanks: [tanks],
  warehouses: [warehouses],
  users: [users, eq(users.active, true)],
  species: [species],
  thresholds: [waterThresholds],
  materials: [materials],
};

/** AC-37: mỗi trang khai báo có bao nhiêu bản ghi hiệu lực; trang chưa dựng báo "not_built" (không giả là đủ hay thiếu). */
export async function declarationCompleteness(db: DB): Promise<CompletenessRow[]> {
  return Promise.all(DECLARATION_PAGES.map(async (p) => {
    const c = COUNTERS[p.key];
    if (!p.built || !c) return { ...p, count: null, status: "not_built" as const };
    const [r] = await db.select({ n: count() }).from(c[0]).where(c[1]);
    const n = Number(r?.n ?? 0);
    return { ...p, count: n, status: n > 0 ? "ok" as const : "missing" as const };
  }));
}
