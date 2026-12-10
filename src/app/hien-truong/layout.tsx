import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { notifications } from "@/lib/db/schema";
import { getT, requireActor } from "@/lib/session";
import { FieldTabs } from "@/components/field/tabs";
import "./field.css";

export const metadata = { title: "Hiện trường" };

/** Vùng (field) — mobile-first, khung hai lớp theo Apple HIG (ADR 0006): nền xám nhóm + thanh tab kính nổi; chữ thân 17px, nút 56dp */
export default async function FieldLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor(["worker", "farm_lead"]);
  const { t } = await getT();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(notifications).where(and(eq(notifications.userId, actor.id), isNull(notifications.readAt)));
  return (
    <div className="hf-root">
      <div className="hf-app">
        {children}
        <FieldTabs alertCount={n} labels={{ today: t("field.today"), tanks: t("field.tanks"), scan: t("field.scan"), alerts: t("field.alerts"), me: t("field.me") }} />
      </div>
    </div>
  );
}
