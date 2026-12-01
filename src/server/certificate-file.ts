import type { MsgKey } from "@/lib/i18n";
import { parseCsv } from "./catalog";
import type { CertRowReason, CertTankRow } from "./certificates";
import { fail } from "./errors";

/**
 * Tệp CSV nạp Giấy xác nhận (E5-02, NV0a): dòng đầu là tiêu đề; cột bắt buộc farmName, tankName, identCode, areaM2;
 * cột tuỳ chọn address. Hàm thuần: chỉ đọc chữ → danh sách dòng cho `importCertificate` (diện tích giữ nguyên chuỗi,
 * importCertificate tự đọc dấu phẩy thập phân).
 */

export const CERT_FILE_MAX_BYTES = 2 * 1024 * 1024;
export const CERT_FILE_MAX_ROWS = 5000;
export const CERT_FILE_REQUIRED = ["farmName", "tankName", "identCode", "areaM2"] as const;
const OPTIONAL = ["address"] as const;

/**
 * Khoá chữ giải thích từng lý do lỗi theo dòng. Kiểu Record buộc trình biên dịch đòi khoá mới
 * mỗi khi `CertRowReason` thêm lý do (không lý do nào hiện ra dưới dạng mã thô).
 */
export const CERT_REASON_KEYS: Record<CertRowReason, MsgKey> = {
  missing_farm_name: "cert.reason.missing_farm_name",
  missing_tank_name: "cert.reason.missing_tank_name",
  bad_ident_format: "cert.reason.bad_ident_format",
  unknown_species_code: "cert.reason.unknown_species_code",
  bad_area: "cert.reason.bad_area",
  duplicate_ident_in_file: "cert.reason.duplicate_ident_in_file",
  ident_taken: "cert.reason.ident_taken",
  tank_other_farm: "cert.reason.tank_other_farm",
  farm_other_site: "cert.reason.farm_other_site",
  code_conflict: "cert.reason.code_conflict",
  farm_code_conflict: "cert.reason.farm_code_conflict",
};

/** Mã lý do lạ (phiên bản lệch) → null để giao diện nêu chữ chung thay vì lộ mã thô. */
export const certReasonKey = (reason: string): MsgKey | null =>
  Object.prototype.hasOwnProperty.call(CERT_REASON_KEYS, reason) ? CERT_REASON_KEYS[reason as CertRowReason] : null;

export function parseCertificateCsv(text: string): CertTankRow[] {
  if (typeof text !== "string" || !text.trim()) fail("invalid_input", "Chọn tệp CSV giấy xác nhận");
  if (text.length > CERT_FILE_MAX_BYTES) fail("invalid_input", "Tệp quá lớn (tối đa 2 MB)");
  const [head, ...rows] = parseCsv(text);
  const cols = (head ?? []).map((h) => h.trim().toLowerCase());
  const missing = CERT_FILE_REQUIRED.filter((c) => !cols.includes(c.toLowerCase()));
  if (missing.length) fail("invalid_input", `Tệp không đúng mẫu: thiếu cột ${missing.join(", ")}`);
  if (!rows.length) fail("invalid_input", "Tệp chưa có dòng bể nào");
  if (rows.length > CERT_FILE_MAX_ROWS) fail("invalid_input", `Tối đa ${CERT_FILE_MAX_ROWS} dòng mỗi lần nạp`);
  const at = (name: string) => cols.indexOf(name.toLowerCase());
  const idx = Object.fromEntries([...CERT_FILE_REQUIRED, ...OPTIONAL].map((c) => [c, at(c)])) as Record<string, number>;
  const cell = (cells: string[], c: string) => (idx[c] >= 0 ? (cells[idx[c]] ?? "") : "");
  return rows.map((cells) => ({
    farmName: cell(cells, "farmName"),
    tankName: cell(cells, "tankName"),
    identCode: cell(cells, "identCode"),
    areaM2: cell(cells, "areaM2"),
    address: cell(cells, "address"),
  }));
}
