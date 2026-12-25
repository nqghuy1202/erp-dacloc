import Link from "next/link";
import { db } from "@/lib/db/client";
import { approvalsFor } from "@/server/approvals";
import { fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { DECLARATION_VIEWERS, GROUP_LABEL, type CompletenessRow, type DeclarationGroup, declarationCompleteness } from "@/server/declarations";
import { Badge, Card, CardBody, CardHeader, LinkButton, PageHeader, Stat, Table } from "@/components/ui";
import { ROLE_LABEL } from "@/components/status";

export const metadata = { title: "Tổng quan khai báo" };
export const dynamic = "force-dynamic";

const StatusCell = ({ r }: { r: CompletenessRow }) => (r.status === "ok" ? <Badge tone="ok">Đủ</Badge> : <Badge tone="bad">Thiếu</Badge>);

export default async function DeclarationOverviewPage() {
  const actor = await requireActor(DECLARATION_VIEWERS);
  const { locale } = await getT();
  const rows = await declarationCompleteness(db);
  const ok = rows.filter((r) => r.status === "ok").length;
  const missing = rows.filter((r) => r.status === "missing");
  const waiting = await approvalsFor(db, actor);
  const mine = rows.filter((r) => r.editors.includes(actor.role));
  const groups = Object.keys(GROUP_LABEL) as DeclarationGroup[];

  return (
    <>
      <PageHeader
        title="Tổng quan khai báo"
        crumb="Khai báo"
        meta={mine.length
          ? `Bạn soạn ${mine.length} trang: ${mine.map((r) => r.label).join(", ")}`
          : "Bạn chỉ xem. Mỗi trang do phòng ban phụ trách sửa"}
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Stat label="Đã có dữ liệu" value={fmtNum(locale, ok)} tone="ok" />
        <Stat label="Còn thiếu" value={fmtNum(locale, missing.length)} tone={missing.length ? "bad" : undefined}
          sub={missing.length ? missing.map((r) => r.label).join(", ") : "Không còn mục thiếu"} />
        <Stat label="Chờ bạn duyệt" value={fmtNum(locale, waiting.length)} sub={waiting.length ? <Link href="/khai-bao/duyet" className="font-medium text-accent-ink hover:underline">Mở danh sách</Link> : undefined} />
      </div>

      {groups.map((g) => (
        <Card key={g} className="mb-4">
          <CardHeader title={`${g} · ${GROUP_LABEL[g]}`} />
          <CardBody>
            <Table head={["Trang", "Phòng soạn", "Cần duyệt", "Số bản ghi", "Trạng thái", ""]}>
              {rows.filter((r) => r.group === g).map((r) => {
                // tài khoản đăng nhập chỉ Quản trị xem được, các trang khác ai cũng xem
                const open = r.key !== "users" || actor.role === "admin";
                return (
                  <tr key={r.key} data-key={r.key} data-status={r.status}>
                    <td className="font-medium">
                      {r.label}
                      {r.editors.includes(actor.role) ? <span className="ml-2 text-xs text-fg-2">· bạn soạn</span> : null}
                    </td>
                    <td>{r.editors.map((e) => ROLE_LABEL[e] ?? e).join(", ")}</td>
                    <td>{r.approval === true ? "Có" : r.approval === "partial" ? "Bỏ cờ cấm" : "Không"}</td>
                    <td className="text-right">{fmtNum(locale, r.count)}</td>
                    <td><StatusCell r={r} /></td>
                    <td className="text-right">{open ? <LinkButton href={r.href} size="sm">Mở<span className="sr-only">{` ${r.label}`}</span></LinkButton> : <span className="text-xs text-fg-2">Chỉ Quản trị</span>}</td>
                  </tr>
                );
              })}
            </Table>
          </CardBody>
        </Card>
      ))}
    </>
  );
}
