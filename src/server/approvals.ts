import { and, asc, eq, inArray, like, ne, or, sql } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import {
  alerts, approvals, approvalSteps, type ApprovalLevel, docCounters, employees, receipts, requests, stockCounts, users, workflows,
} from "@/lib/db/schema";
import { raiseAlert } from "./alerts";
import { fail } from "./errors";
import type { Actor, Role } from "./types";
import { makeCode, ymd } from "./util";

/** Nghiệp vụ có cấu hình (NV0f). `roles`: người duyệt khi chưa khai cấp; `metric`: số dùng cho điều kiện bỏ qua cấp; `prefix`: có đánh số chứng từ. */
export const WORKFLOWS = {
  declaration: { label: "Khai báo cần duyệt", roles: ["director"], metric: null, prefix: null },
  plan: { label: "Kế hoạch sản xuất", roles: ["director"], metric: "Tổng số thả (con)", prefix: null },
  count: { label: "Kiểm kê lệch", roles: ["farm_lead", "director"], metric: "Độ lệch lớn nhất (%)", prefix: "KK" },
  receipt: { label: "Phiếu nhập kho", roles: null, metric: null, prefix: "PN" },
  request: { label: "Yêu cầu cấp vật tư", roles: null, metric: null, prefix: "YC" },
} as const satisfies Record<string, { label: string; roles: Role[] | null; metric: string | null; prefix: string | null }>;
export type WorkflowKey = keyof typeof WORKFLOWS;
export type ApprovalKey = "declaration" | "plan" | "count";
type Approval = typeof approvals.$inferSelect;

const defaultLevels = (key: ApprovalKey): ApprovalLevel[] => [{ roles: [...WORKFLOWS[key].roles] }];

async function approverUserIds(db: DB, level: ApprovalLevel) {
  if (!("employeeIds" in level)) return [];
  const rows = await db.select({ id: users.id }).from(users).innerJoin(employees, eq(employees.id, users.employeeId))
    .where(and(inArray(users.employeeId, level.employeeIds), eq(users.active, true), eq(employees.active, true)));
  return rows.map((r) => r.id);
}

async function notifyLevel(db: DB, a: Approval, title: string, farmId: number | null) {
  const level = a.levels[a.currentLevel - 1];
  await raiseAlert(db, {
    type: `${a.workflowKey}_pending`, farmId, title, dedupeKey: `${a.workflowKey}:${a.docId}:${a.currentLevel}`,
    notifyRoles: "roles" in level ? level.roles as Role[] : [], notifyUserIds: await approverUserIds(db, level),
  });
}

/** Gửi duyệt: chụp lại các cấp đang khai (R22), bỏ cấp chưa tới ngưỡng. Trả null khi nghiệp vụ không cần cấp nào. */
export async function openApproval(db: DB, actor: Actor, key: ApprovalKey, doc: { id: number; title: string; metric?: number; farmId?: number | null; createdBy?: number | null }) {
  const [wf] = await db.select().from(workflows).where(eq(workflows.key, key));
  const levels: ApprovalLevel[] = !wf || wf.mode === "default" ? defaultLevels(key)
    : wf.mode === "none" ? []
      : wf.levels.filter((l) => l.minValue == null || (doc.metric ?? 0) >= l.minValue)
        .map((l) => ({ employeeIds: [l.primaryId, ...(l.backupId ? [l.backupId] : [])] }));
  if (!levels.length) {
    // khai báo cần duyệt luôn có ít nhất một cấp (R21)
    if (key !== "declaration") return null;
    levels.push(...defaultLevels(key));
  }
  const by = { createdBy: doc.createdBy ?? actor.id, submittedBy: actor.id };
  // cấp chỉ còn chính người gửi thì không ai duyệt hay trả lại được: chặn ngay lúc gửi
  for (const [i, l] of levels.entries()) {
    if ("employeeIds" in l && !(await approverUserIds(db, l)).some((id) => id !== by.createdBy && id !== by.submittedBy)) {
      fail("sole_approver", `Cấp duyệt ${i + 1} của “${WORKFLOWS[key].label}” không có ai khác ngoài người gửi. Nhờ Quản trị khai thêm người thay ở trang Khai báo nghiệp vụ`);
    }
  }
  const [a] = await db.insert(approvals).values({ workflowKey: key, docId: doc.id, levels, ...by }).returning();
  await notifyLevel(db, a, doc.title, doc.farmId ?? null);
  return a;
}

async function employeeIdOf(db: DB, actor: Actor) {
  const [u] = await db.select({ employeeId: users.employeeId }).from(users).innerJoin(employees, eq(employees.id, users.employeeId)).where(and(eq(users.id, actor.id), eq(employees.active, true)));
  return u?.employeeId ?? null;
}

const isAuthor = (a: Pick<Approval, "createdBy" | "submittedBy">, userId: number) => a.createdBy === userId || a.submittedBy === userId;
function allowed(a: Pick<Approval, "levels" | "currentLevel" | "createdBy" | "submittedBy" | "workflowKey">, actor: Actor, employeeId: number | null) {
  if (isAuthor(a, actor.id)) return false; // R21
  const level = a.levels[a.currentLevel - 1];
  if ("employeeIds" in level) return employeeId != null && level.employeeIds.includes(employeeId);
  // Quản trị được duyệt thay ở kế hoạch và kiểm kê như trước; khai báo thì không (R15)
  return level.roles.includes(actor.role) || (actor.role === "admin" && a.workflowKey !== "declaration");
}

export async function pendingApproval(db: DB, key: ApprovalKey, docId: number) {
  const [a] = await db.select().from(approvals).where(and(eq(approvals.workflowKey, key), eq(approvals.docId, docId), eq(approvals.status, "pending")));
  return a ?? null;
}

/** Các chứng từ đang chờ đúng người này duyệt */
export async function approvalsFor(db: DB, actor: Actor) {
  const [rows, employeeId] = await Promise.all([
    db.select().from(approvals).where(eq(approvals.status, "pending")).orderBy(asc(approvals.createdAt)),
    employeeIdOf(db, actor),
  ]);
  return rows.filter((a) => allowed(a, actor, employeeId));
}

export async function canDecide(db: DB, actor: Actor, key: ApprovalKey, docId: number) {
  const a = await pendingApproval(db, key, docId);
  return !!a && allowed(a, actor, await employeeIdOf(db, actor));
}

/**
 * Ghi một lượt duyệt. "next" = còn cấp sau, chứng từ vẫn chờ.
 * `named`: người duyệt được khai đích danh, nơi gọi không cần xét quyền theo trại.
 */
export async function decide(tx: DB, actor: Actor, key: ApprovalKey, docId: number, decision: "approve" | "return", opts: { reason?: string; title: string; farmId?: number | null; createdBy: number | null }) {
  if (decision === "return" && !opts.reason?.trim()) fail("invalid_input", "Cần lý do trả lại");
  let [a] = await tx.select().from(approvals)
    .where(and(eq(approvals.workflowKey, key), eq(approvals.docId, docId), eq(approvals.status, "pending"))).for("update");
  // chứng từ gửi trước khi có bảng approvals: duyệt theo vai trò mặc định
  if (!a) [a] = await tx.insert(approvals).values({ workflowKey: key, docId, levels: defaultLevels(key), createdBy: opts.createdBy }).returning();
  if (!allowed(a, actor, await employeeIdOf(tx, actor))) {
    fail("forbidden", isAuthor(a, actor.id) ? "Người tạo không tự duyệt chứng từ của mình" : "Bạn không phải người duyệt của cấp này");
  }
  const named = "employeeIds" in a.levels[a.currentLevel - 1];
  await tx.insert(approvalSteps).values({ approvalId: a.id, level: a.currentLevel, approverId: actor.id, decision, reason: opts.reason?.trim() || null });
  await tx.update(alerts).set({ status: "closed" }).where(and(or(like(alerts.dedupeKey, `${key}:${docId}:%`), eq(alerts.dedupeKey, `${key}:${docId}`)), sql`${alerts.status} <> 'closed'`));
  if (decision === "approve" && a.currentLevel < a.levels.length) {
    const [next] = await tx.update(approvals).set({ currentLevel: a.currentLevel + 1 }).where(eq(approvals.id, a.id)).returning();
    await notifyLevel(tx, next, opts.title, opts.farmId ?? null);
    return { result: "next" as const, named };
  }
  const result = decision === "approve" ? "approved" as const : "returned" as const;
  await tx.update(approvals).set({ status: result }).where(eq(approvals.id, a.id));
  return { result, named };
}

// ───────── Đánh số chứng từ (R23)
const NUMBERING = /^[A-Z0-9/.-]*(\{(YYYY|YY|YYMM)\}[A-Z0-9/.-]*)?\{#{3,8}\}$/;
export const isNumberingPattern = (p: string) => NUMBERING.test(p) && p.length <= 40;
const DOC_CODE = { count: stockCounts.code, receipt: receipts.code, request: requests.code } as const;

/** Mã kế tiếp theo quy tắc của nghiệp vụ; chưa khai quy tắc thì mã ngẫu nhiên như trước. Số chỉ tăng nên mã đã huỷ không dùng lại. */
export async function nextCode(tx: DB, key: keyof typeof DOC_CODE, now = new Date()): Promise<string> {
  const [wf] = await tx.select({ numbering: workflows.numbering }).from(workflows).where(eq(workflows.key, key));
  if (!wf?.numbering) return makeCode(WORKFLOWS[key].prefix, now);
  const [y, m] = ymd(now).split("-");
  const head = wf.numbering.replace("{YYYY}", y).replace("{YYMM}", y.slice(2) + m).replace("{YY}", y.slice(2));
  const width = head.match(/\{(#+)\}/)![1].length;
  const col = DOC_CODE[key];
  for (;;) {
    const [c] = await tx.insert(docCounters).values({ key: head, last: 1 })
      .onConflictDoUpdate({ target: docCounters.key, set: { last: sql`${docCounters.last} + 1` } }).returning();
    const code = head.replace(/\{#+\}/, String(c.last).padStart(width, "0"));
    const [used] = await tx.select({ code: col }).from(col.table).where(eq(col, code));
    if (!used) return code;
  }
}

/** AC-50: nhân viên này là người duyệt duy nhất còn dùng được của cấp nào không (trả tên nghiệp vụ). Tính cả chứng từ đang chờ. */
export async function soleApproverOf(db: DB, employeeId: number): Promise<string | null> {
  const [wfs, open, accounts] = await Promise.all([
    db.select().from(workflows).where(eq(workflows.mode, "levels")),
    db.select().from(approvals).where(eq(approvals.status, "pending")),
    db.select({ id: users.id, employeeId: users.employeeId }).from(users).where(ne(users.employeeId, employeeId)),
  ]);
  // người lập, người gửi không duyệt được chứng từ của mình nên không tính là còn người (R21)
  const others = (a: Approval, ids: number[]) => ids.filter((id) => !accounts.some((u) => u.employeeId === id && isAuthor(a, u.id)));
  const groups = [
    ...wfs.flatMap((w) => w.levels.map((l) => ({ key: w.key, ids: [l.primaryId, l.backupId].filter((x): x is number => x != null) }))),
    ...open.flatMap((a) => a.levels.slice(a.currentLevel - 1).flatMap((l) => ("employeeIds" in l ? [{ key: a.workflowKey, ids: others(a, l.employeeIds) }] : []))),
  ].filter((g) => g.ids.includes(employeeId));
  if (!groups.length) return null;
  const usable = new Set(await usableApprovers(db, groups.flatMap((g) => g.ids)));
  usable.delete(employeeId);
  const stuck = groups.find((g) => !g.ids.some((id) => usable.has(id)));
  return stuck ? WORKFLOWS[stuck.key as WorkflowKey].label : null;
}

/** Nhân viên đang làm và có tài khoản đang hoạt động */
export async function usableApprovers(db: DB, ids: number[]) {
  if (!ids.length) return [];
  const rows = await db.select({ id: employees.id }).from(employees).innerJoin(users, eq(users.employeeId, employees.id))
    .where(and(inArray(employees.id, ids), eq(employees.active, true), eq(users.active, true)));
  return rows.map((r) => r.id);
}
