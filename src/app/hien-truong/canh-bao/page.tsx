import Link from "next/link";
import { BellOff, CircleAlert, Eye } from "lucide-react";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { notifications } from "@/lib/db/schema";
import { alertText, fmtAgo } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { openAlerts } from "@/server/queries";
import { alertActions, severityLabel } from "@/lib/field/alerts";
import { FieldTop } from "@/components/field/top";
import { OfflineBanner } from "@/components/field/offline-banner";
import { FIELD_BTN, FieldBadge, FieldEmpty, FieldGroup, FieldRow } from "@/components/field/ui";
import { AckButton } from "./ack-button";

export const dynamic = "force-dynamic";

export default async function FieldAlertsPage() {
  const actor = await requireActor(["worker", "farm_lead"]);
  const { locale } = await getT();
  const rows = await openAlerts(db, actor, 50);
  await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, actor.id), isNull(notifications.readAt)));
  return (
    <>
      <FieldTop title="Cảnh báo" sub={`${rows.length} đang mở`} />
      <OfflineBanner builtAt={new Date().toISOString()} note={actor.role === "farm_lead" ? "Xác nhận cần có mạng" : undefined} />
      {!rows.length ? (
        <FieldEmpty title="Không có cảnh báo" icon={<BellOff aria-hidden />} role="status" body={<span>Khi bể có chỉ số ngoài ngưỡng, cảnh báo sẽ hiện ở đây.</span>} />
      ) : (
        <FieldGroup>
          {rows.map(({ a, farmName }) => {
            // Nút Xác nhận tự ẩn khi mất mạng ở AckButton; ở đây chỉ quyết định theo vai trò, gắn bể/lô và trạng thái.
            const acts = alertActions({ role: actor.role as "worker" | "farm_lead", hasTank: !!a.tankId, hasLot: !!a.lotId, status: a.status, online: true });
            const urgent = a.severity === "bad";
            return (
              <FieldRow key={a.id}>
                <span className="hf-grow flex flex-col gap-2">
                  <span className="flex items-center gap-2">
                    <FieldBadge tone={urgent ? "bad" : "warn"}>
                      {urgent ? <CircleAlert size={13} aria-hidden /> : <Eye size={13} aria-hidden />}{severityLabel(a.severity)}
                    </FieldBadge>
                    <span className="hf-t15 ml-auto">{fmtAgo(locale, a.createdAt)}</span>
                  </span>
                  <span className="hf-t17">{alertText(a.title)}</span>
                  <span className="hf-t15">{farmName ?? "Toàn khu"} · {a.detail}{a.status === "ack" ? " · đã xác nhận" : ""}</span>
                  {acts.length ? (
                    <span className="flex gap-2">
                      {acts.includes("remeasure") ? <Link href={`/hien-truong/be/${a.tankId}?loai=nuoc`} className={`${FIELD_BTN.tinted} hf-h48 flex-1`}>Đo lại</Link> : null}
                      {acts.includes("openLot") ? <Link href={`/san-xuat/lo/${a.lotId}`} className={`${FIELD_BTN.gray} hf-h48 flex-1`}>Mở lô</Link> : null}
                      {acts.includes("ack") ? <span className="flex-1"><AckButton id={a.id} /></span> : null}
                    </span>
                  ) : null}
                </span>
              </FieldRow>
            );
          })}
        </FieldGroup>
      )}
    </>
  );
}
