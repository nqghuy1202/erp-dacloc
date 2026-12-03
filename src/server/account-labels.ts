import { ROLE_LABEL } from "@/components/roles";
import type { Locale } from "@/lib/i18n";

type Bi = { vi: string; en: string };

/** Bảng viết tắt chức vụ của ADR 0004 — NGUỒN DUY NHẤT của mã chức vụ (hiển thị chức vụ ở đăng nhập nhanh). */
export const POSITION_CODES: Record<string, Bi> = {
  gd: { vi: "Giám đốc", en: "Director" },
  pgd: { vi: "Phó giám đốc", en: "Deputy director" },
  tp: { vi: "Trưởng phòng", en: "Department head" },
  pp: { vi: "Phó phòng", en: "Deputy head" },
  pt: { vi: "Phụ trách", en: "Person in charge" },
  tk: { vi: "Thủ kho", en: "Storekeeper" },
  ktv: { vi: "Kỹ thuật viên", en: "Technician" },
  tt: { vi: "Trưởng trại", en: "Farm lead" },
  cn: { vi: "Công nhân", en: "Worker" },
  nv: { vi: "Nhân viên", en: "Staff" },
  qt: { vi: "Quản trị", en: "Administrator" },
};

/** Bảng viết tắt phòng ban của ADR 0004; THỨ TỰ KHAI BÁO là thứ tự nhóm trong danh sách (Ban giám đốc trước). */
export const DEPARTMENT_CODES: Record<string, Bi> = {
  bgd: { vi: "Ban giám đốc", en: "Board of directors" },
  rnd: { vi: "R&D", en: "R&D" },
  kt: { vi: "Kỹ thuật", en: "Engineering" },
  atsh: { vi: "An toàn sinh học", en: "Biosecurity" },
  xn: { vi: "Xét nghiệm", en: "Laboratory" },
  kho: { vi: "Kho vật tư", en: "Materials warehouse" },
  it: { vi: "Quản trị hệ thống", en: "System administration" },
  sx: { vi: "Sản xuất", en: "Production" },
};

const DEPT_ORDER = Object.keys(DEPARTMENT_CODES);
/** Chức vụ mà đoạn phòng ban lạ được hiểu là mã trại (ADR 0004: "Trại cụ thể"). */
const FARM_POSITIONS = new Set(["cn", "tt"]);
const FARM_CODE = /^[a-z0-9]+$/;

export type AccountLabels = {
  position: string;
  /** Rỗng khi tên không theo quy ước. */
  department: string;
  /** Thứ hạng nhóm: theo bảng phòng ban; nhóm "Khác" ngay sau mọi phòng ban. */
  groupRank: number;
};

/** Suy chức vụ + phòng ban từ tên đăng nhập `chức vụ_phòng ban_stt`; không khớp quy ước → nhãn vai trò, phòng ban trống, nhóm "Khác". */
export function deriveAccountLabels(empCode: string, role: string, locale: Locale = "vi"): AccountLabels {
  const other: AccountLabels = { position: ROLE_LABEL[role] ?? role, department: "", groupRank: DEPT_ORDER.length };
  const parts = empCode.trim().toLowerCase().split("_");
  if (parts.length !== 3) return other;
  const [pos, dept, stt] = parts;
  if (!Object.hasOwn(POSITION_CODES, pos) || !/^\d+$/.test(stt)) return other;
  const position = POSITION_CODES[pos][locale];
  if (Object.hasOwn(DEPARTMENT_CODES, dept)) {
    return { position, department: DEPARTMENT_CODES[dept][locale], groupRank: DEPT_ORDER.indexOf(dept) };
  }
  if (FARM_POSITIONS.has(pos) && FARM_CODE.test(dept)) {
    return { position, department: `${DEPARTMENT_CODES.sx[locale]} ${dept.toUpperCase()}`, groupRank: DEPT_ORDER.indexOf("sx") };
  }
  return other;
}
