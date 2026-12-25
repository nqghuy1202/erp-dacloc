/** Lời báo lỗi của một ô, theo ràng buộc của trình duyệt (required/min/max/pattern…). Tách riêng để kiểm thử không cần DOM. */
export type FieldProblem = {
  kind: "select" | "input"; label: string; vi: boolean;
  v: Partial<Pick<ValidityState, "valueMissing" | "rangeUnderflow" | "rangeOverflow" | "tooShort" | "tooLong" | "patternMismatch" | "typeMismatch" | "badInput" | "stepMismatch">>;
  min?: string; max?: string; minLength?: number; fallback?: string;
};

/** "Tên trại" → "tên trại"; giữ nguyên chữ viết tắt ("PCR"). */
const lower = (s: string) => (s.length > 1 && s[1] === s[1].toUpperCase() && s[1] !== s[1].toLowerCase() ? s : s.charAt(0).toLowerCase() + s.slice(1));

export function fieldMessage({ kind, label, vi, v, min, max, minLength, fallback }: FieldProblem): string {
  const name = lower(label);
  if (v.valueMissing) return kind === "select" ? (vi ? `Chọn ${name}` : `Choose ${name}`) : vi ? `Nhập ${name}` : `Enter ${name}`;
  if (v.rangeUnderflow) return vi ? `Từ ${min} trở lên` : `Must be ${min} or more`;
  if (v.rangeOverflow) return vi ? `Không quá ${max}` : `Must be ${max} or less`;
  if (v.tooShort) return vi ? `Cần ít nhất ${minLength} ký tự` : `At least ${minLength} characters`;
  if (v.patternMismatch || v.typeMismatch || v.badInput) return vi ? `${label} không đúng định dạng` : `${label} has the wrong format`;
  if (v.stepMismatch) return vi ? "Nhập số nguyên" : "Enter a whole number";
  return fallback || (vi ? `${label} chưa đúng` : `${label} is not valid`);
}
