import Link from "next/link";
import { db } from "@/lib/db/client";
import { fmtAgo, fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { centralWarehouse, stockList } from "@/server/inventory";
import { farmsInScope, materialsAll, requestQueue } from "@/server/queries-admin";
import { Badge, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { StatusBadge } from "@/components/status";
import { CancelRequestButton, IssueSheet, NewRequestSheet, RejectSheet } from "./forms";
import { cancelReq, issueReq, rejectReq, sendRequest } from "./actions";

export const metadata = { title: "Yêu cầu cấp vật tư" };
export const dynamic = "force-dynamic";

const DAY = 86400e3;

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const actor = await requireActor(["storekeeper", "farm_lead", "director"]);
  const { locale } = await getT();
  const isLead = actor.role === "farm_lead" || actor.role === "admin";
  const isKeeper = actor.role === "storekeeper" || actor.role === "admin";
  const tab = (await searchParams).tab === "done" ? "done" : "open";
  const queue = await requestQueue(db, actor);
  const open = queue.filter((q) => q.r.status === "pending" || q.r.status === "partial");
  const closed = queue.filter((q) => !open.includes(q));

  const [farms, mats] = isLead ? await Promise.all([farmsInScope(db, actor), materialsAll(db)]) : [[], []];
  const available = new Map<number, number>();
  if (isKeeper && open.length) {
    const central = await centralWarehouse(db).catch(() => null);
    if (central) for (const r of (await stockList(db, actor, central.id)).rows) available.set(r.materialId, r.qty);
  }
  const now = new Date();

  const lineText = (q: (typeof queue)[number]) => q.lines.map(({ l, m }) => (
    <div key={l.id}>
      {m.name} · {l.issued > 0 && l.issued < l.qty
        ? <>Đã cấp {fmtNum(locale, l.issued, 1)}/{fmtNum(locale, l.qty, 1)} {m.unit}</>
        : <>{fmtNum(locale, l.qty, 1)} {m.unit}</>}
    </div>
  ));

  const create = isLead && farms.length ? (
    <NewRequestSheet action={sendRequest} farms={farms.map((f) => ({ id: f.id, name: f.name }))}
      materials={mats.filter((m) => !m.banned).map((m) => ({ id: m.id, name: m.name, unit: m.unit }))} />
  ) : null;

  return (
    <>
      <PageHeader title="Yêu cầu cấp vật tư" meta={`${open.length} chờ xử lý, cũ nhất trước`} actions={create}>
        <nav aria-label="Trạng thái yêu cầu" className="the-chuyen">
          {([["open", "Chờ xử lý"], ["done", "Đã đóng gần đây"]] as const).map(([k, label]) => <Link key={k} href={`/kho/yeu-cau?tab=${k}`} aria-current={tab === k ? "page" : undefined}>{label}</Link>)}
        </nav>
      </PageHeader>
      {tab === "open" ? (
        <SearchTable key="open" search="Tìm mã, trại, vật tư" noun="yêu cầu chờ" empty={create}
          cols={[{ label: "Mã" }, { label: "Trại" }, { label: "Vật tư" }, { label: "Chờ", sort: false }, { label: "Trạng thái", phone: "status" }, { label: "", phone: "actions" }]}>
          {open.map((q, i) => {
            const overdue = now.getTime() - q.r.createdAt.getTime() > DAY;
            return (
              <tr key={q.r.id}>
                <td className="font-semibold">{q.r.code}{q.r.note ? <div className="max-w-48 truncate text-xs font-normal text-fg-2" title={q.r.note}>{q.r.note}</div> : null}</td>
                <td>{q.farmName}</td>
                <td>{lineText(q)}</td>
                <td><span className="inline-flex items-center gap-2">{fmtAgo(locale, q.r.createdAt, now)}{overdue ? <Badge tone="warn">Quá 24 giờ</Badge> : null}</span></td>
                <td><StatusBadge status={q.r.status} locale={locale} /></td>
                <td>
                  <div className="flex justify-end gap-2">
                    {isKeeper ? (
                      <>
                        <IssueSheet action={issueReq} id={q.r.id} code={q.r.code} farmName={q.farmName} primary={i === 0 && !isLead} locale={locale}
                          lines={q.lines.map(({ l, m }) => ({ materialId: m.id, name: m.name, unit: m.unit, qty: l.qty, issued: l.issued, available: available.get(m.id) ?? 0 }))} />
                        <RejectSheet action={rejectReq} id={q.r.id} code={q.r.code} />
                      </>
                    ) : null}
                    {isLead && q.r.status === "pending" ? <CancelRequestButton action={cancelReq} id={q.r.id} /> : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </SearchTable>
      ) : (
        <SearchTable key="done" search="Tìm mã, trại, vật tư" noun="yêu cầu đã đóng"
          cols={[{ label: "Mã" }, { label: "Trại" }, { label: "Vật tư" }, { label: "Gửi", sort: false }, { label: "Trạng thái", phone: "status" }]}>
          {closed.map((q) => (
            <tr key={q.r.id}>
              <td className="font-semibold">{q.r.code}</td>
              <td>{q.farmName}</td>
              <td>{lineText(q)}</td>
              <td>{fmtAgo(locale, q.r.createdAt, now)}</td>
              <td>
                <StatusBadge status={q.r.status} locale={locale} />
                {q.r.rejectReason ? <div className="max-w-56 truncate text-xs text-fg-2" title={q.r.rejectReason}>{q.r.rejectReason}</div> : null}
              </td>
            </tr>
          ))}
        </SearchTable>
      )}
    </>
  );
}
