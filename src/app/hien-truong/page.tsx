import Link from "next/link";
import { ArrowRight, Check, ChevronRight, ClipboardList, Clock } from "lucide-react";
import { db } from "@/lib/db/client";
import { lateLabel } from "@/lib/field/late";
import { getT, requireActor } from "@/lib/session";
import { generateDailyTasks, tasksForUser } from "@/server/planning";
import { ymd } from "@/server/util";
import { FieldTop } from "@/components/field/top";
import { OfflineBanner } from "@/components/field/offline-banner";
import { FieldBadge, FieldEmpty, FieldGroup, FieldLinkButton, FieldPlate, FieldRow } from "@/components/field/ui";

export const dynamic = "force-dynamic";

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

export default async function TodayPage() {
  const actor = await requireActor(["worker", "farm_lead"]);
  const { t } = await getT();
  const day = ymd(new Date());
  await generateDailyTasks(db, day); // gọi lười, idempotent (R12)
  const rows = await tasksForUser(db, actor, day);
  const vn = new Date(Date.now() + 7 * 3600e3);
  const nowMin = vn.getUTCHours() * 60 + vn.getUTCMinutes();
  const done = rows.filter((r) => r.task.status === "done");
  const pending = rows.filter((r) => r.task.status === "pending");
  const now = pending.filter((r) => toMin(r.task.slot) <= nowMin + 30);
  const later = pending.filter((r) => toMin(r.task.slot) > nowMin + 30);
  const pct = rows.length ? (done.length / rows.length) * 100 : 0;

  const href = (r: (typeof rows)[number]) => `/hien-truong/be/${r.task.tankId}?task=${r.task.id}&loai=${r.task.kind === "water" ? "nuoc" : "an"}`;
  const next = now[0] ?? later[0]; // Primary M1: "Ghi việc kế tiếp" (design-spec 12 Screen map)

  const Item = ({ r, isDone }: { r: (typeof rows)[number]; isDone?: boolean }) => {
    const late = lateLabel(nowMin - toMin(r.task.slot), isDone ?? false);
    return (
      <FieldRow href={href(r)} plate faded={isDone}>
        <FieldPlate>{r.tankCode}</FieldPlate>
        <span className="hf-grow">
          <span className="hf-t17">{r.task.title}</span>
          {r.task.source === "manual" || late ? (
            <span className="hf-chips">
              {r.task.source === "manual" ? <FieldBadge tone="acc">Trưởng trại giao</FieldBadge> : null}
              {late ? <FieldBadge tone="bad"><Clock size={13} aria-hidden />{late}</FieldBadge> : null}
            </span>
          ) : null}
        </span>
        <span className="hf-time hf-num">{r.task.slot}</span>
        {isDone ? <Check className="hf-check" aria-label="Xong" /> : <ChevronRight className="hf-chev" aria-hidden />}
      </FieldRow>
    );
  };

  return (
    <>
      <FieldTop title={t("field.today")} sub={`${actor.name} · ${day.slice(8, 10)}/${day.slice(5, 7)}`} />
      <OfflineBanner builtAt={new Date().toISOString()} showPending />
      <div className="hf-group hf-mt">
        <div className="hf-summary">
          <div className="hf-big hf-num">Còn {pending.length} <small>/ {rows.length} việc hôm nay</small></div>
          <div className="hf-progress" role="img" aria-label={`Đã xong ${done.length}/${rows.length} việc`}><i style={{ width: `${pct}%` }} /></div>
        </div>
      </div>
      {!rows.length ? (
        <FieldEmpty title="Chưa được giao bể" icon={<ClipboardList aria-hidden />} body={<span>Liên hệ trưởng trại để được giao bể.</span>} />
      ) : null}
      {now.length ? <FieldGroup caption="Bây giờ">{now.map((r) => <Item key={r.task.id} r={r} />)}</FieldGroup> : null}
      {later.length ? <FieldGroup caption="Sau đó">{later.slice(0, 30).map((r) => <Item key={r.task.id} r={r} />)}</FieldGroup> : null}
      {done.length ? (
        <details>
          <summary className="hf-cap flex min-h-11 cursor-pointer items-center">Đã xong · {done.length}</summary>
          <div className="hf-group">{done.map((r) => <Item key={r.task.id} r={r} isDone />)}</div>
        </details>
      ) : null}
      {next ? (
        <div className="hf-cta">
          <FieldLinkButton href={href(next)}>Ghi việc kế tiếp · {next.tankCode}<ArrowRight size={20} aria-hidden /></FieldLinkButton>
        </div>
      ) : null}
    </>
  );
}
