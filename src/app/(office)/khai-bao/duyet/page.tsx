import type { ReactNode } from "react";
import { db } from "@/lib/db/client";
import { fmtDate, fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { approvalInbox } from "@/server/queries-approvals";
import { Badge, Card, CardBody, CardHeader, Empty, PageHeader, Table } from "@/components/ui";
import { DecideButtons } from "@/components/declare/decide";
import { RevisionDiff } from "@/components/declare/revision";

export const metadata = { title: "Chờ duyệt" };
export const dynamic = "force-dynamic";

/** Mọi vai trò mở được: người duyệt có thể được khai đích danh (NV0f). Chỉ hiện chứng từ của đúng người này. */
export default async function ApprovalsPage() {
  const actor = await requireActor();
  const { locale } = await getT();
  const box = await approvalInbox(db, actor);
  const item = (key: string, x: { title: string; level: number; levels: number; sub: string; reason?: string | null; buttons: ReactNode; body: ReactNode }) => (
    <Card key={key} className="mb-4">
      <CardHeader title={x.title} right={x.buttons} />
      <CardBody>
        <p className="mb-3 flex flex-wrap items-center gap-2 text-[13px] text-fg-2">{x.levels > 1 ? <Badge tone="acc">Cấp {x.level}/{x.levels}</Badge> : null}{x.sub}</p>
        {x.reason ? <p className="mb-3 text-[14px]"><span className="font-medium">Lý do sửa:</span> {x.reason}</p> : null}
        {x.body}
      </CardBody>
    </Card>
  );
  return (
    <>
      <PageHeader title="Chờ duyệt" meta={box.total ? `${box.total} mục đang chờ bạn` : undefined} />
      {!box.total ? <Card><Empty title="Không có mục nào chờ bạn duyệt" /></Card> : null}
      {box.declarations.map((x) => {
        const title = `${x.title}: ${x.r.label}`;
        return item(`d${x.r.id}`, {
          ...x, title, reason: x.r.reason, sub: `${x.r.before ? "Sửa" : "Thêm mới"} · ${x.by} gửi ${fmtDate(locale, x.r.createdAt)}`,
          buttons: <DecideButtons kind="declaration" id={x.r.id} title={title} />,
          body: <RevisionDiff fields={x.fields} lookups={x.lookups} before={x.r.before} after={x.r.payload} />,
        });
      })}
      {box.plans.map((x) => {
        const title = `Kế hoạch ${x.p.month.slice(5)}/${x.p.month.slice(0, 4)} · ${x.farm}`;
        return item(`p${x.p.id}`, {
          ...x, title, sub: `${x.by ?? "—"} gửi ${fmtDate(locale, x.p.submittedAt)} · tổng thu dự kiến ${fmtNum(locale, x.lines.reduce((a, l) => a + l.l.harvestQty, 0))} PL`,
          buttons: <DecideButtons kind="plan" id={x.p.id} title={title} />,
          body: (
            <Table head={["Bể", "Ngày thả", "Số thả", "Ngày thu", "Số thu dự kiến"]}>
              {x.lines.map(({ l, tank }) => <tr key={l.id}><td className="font-medium">{tank}</td><td>{fmtDate(locale, l.stockDate)}</td><td className="text-right">{fmtNum(locale, l.stockQty)}</td><td>{fmtDate(locale, l.harvestDate)}</td><td className="text-right">{fmtNum(locale, l.harvestQty)}</td></tr>)}
            </Table>
          ),
        });
      })}
      {box.counts.map((x) => {
        const title = `Kiểm kê ${x.c.code} · ${x.warehouse}`;
        return item(`c${x.c.id}`, {
          ...x, title, sub: `${x.by ?? "—"} đếm · ${x.lines.length} dòng lệch`,
          buttons: <DecideButtons kind="count" id={x.c.id} title={title} canReturn={false} />,
          body: (
            <Table head={["Vật tư", "Sổ", "Thực", "Chênh lệch"]}>
              {x.lines.map(({ l, name, unit }) => <tr key={l.id}><td className="font-medium">{name}</td><td className="text-right">{fmtNum(locale, l.bookQty, 1)} {unit}</td><td className="text-right">{fmtNum(locale, l.actualQty!, 1)} {unit}</td><td className="text-right font-semibold">{l.actualQty! > l.bookQty ? "+" : ""}{fmtNum(locale, l.actualQty! - l.bookQty, 1)} {unit}</td></tr>)}
            </Table>
          ),
        });
      })}
    </>
  );
}
