import { and, desc, eq } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { auditLog } from "@/lib/db/schema";
import type { Actor } from "./types";

export interface AuditEntry {
  action: "create" | "update" | "delete";
  entity: string;
  entityId: string | number;
  before?: unknown;
  after?: unknown;
}

/** Nhật ký thay đổi của khai báo (ADR 0002): ai, làm gì, trên đối tượng nào, trước/sau. Gọi trong cùng transaction với thay đổi. */
export async function writeAudit(db: DB, actor: Actor, ...entries: AuditEntry[]) {
  if (!entries.length) return;
  await db.insert(auditLog).values(entries.map((e) => ({
    actorId: actor.id, action: e.action, entity: e.entity, entityId: String(e.entityId),
    before: e.before ?? null, after: e.after ?? null,
  })));
}

/** Lịch sử thay đổi của một đối tượng, mới nhất trước. */
export async function auditTrail(db: DB, entity: string, entityId: string | number) {
  return db.select().from(auditLog)
    .where(and(eq(auditLog.entity, entity), eq(auditLog.entityId, String(entityId))))
    .orderBy(desc(auditLog.id));
}
