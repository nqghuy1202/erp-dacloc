import { db } from "@/lib/db/client";
import { fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { DECLARATION_VIEWERS, GROUP_LABEL, type CompletenessRow, type DeclarationGroup, declarationCompleteness } from "@/server/declarations";
import { Badge, Card, CardBody, CardHeader, LinkButton, PageHeader, Stat, Table } from "@/components/ui";
import { ROLE_LABEL } from "@/components/status";

export const metadata = { title: "Tổng quan khai báo" };
export const dynamic = "force-dynamic";

/** Trang sửa đã có (route cũ, chỉ admin vào được) — trang mới theo phòng ban thay dần ở E5-02..08 (ADR 0002). */
const LEGACY_HREF: Partial<Record<CompletenessRow["key"], string>> = {
  tanks: "/cai-dat/danh-muc", materials: "/cai-dat/danh-muc", species: "/cai-dat/danh-muc", thresholds: "/cai-dat/danh-muc",
  users: "/cai-dat/nguoi-dung",
};

/** Trang khai báo mới (mọi vai trò xem được; nút sửa chỉ hiện cho người soạn trong trang). */
const PAGE_HREF: Partial<Record<CompletenessRow["key"], string>> = { sites: "/khai-bao/co-so" };

function StatusCell({ r }: { r: CompletenessRow }) {
  if (r.status === "ok") return <Badge tone="ok">Đủ</Badge>;
  if (r.status === "missing") return <Badge tone="bad">Thiếu</Badge>;
  return <Badge tone="neu">Sắp có</Badge>;
}

export default async function DeclarationOverviewPage() {
  const actor = await requireActor(DECLARATION_VIEWERS);
  const { locale } = await getT();
  const rows = await declarationCompleteness(db);
  const ok = rows.filter((r) => r.status === "ok").length;
  const missing = rows.filter((r) => r.status === "missing");
  const notBuilt = rows.filter((r) => r.status === "not_built").length;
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
        <Stat label="Sắp có" value={fmtNum(locale, notBuilt)} />
      </div>

      {groups.map((g) => (
        <Card key={g} className="mb-4">
          <CardHeader title={`${g} · ${GROUP_LABEL[g]}`} />
          <CardBody>
            <Table head={["Trang", "Phòng soạn", "Cần duyệt", "Số bản ghi", "Trạng thái", ""]}>
              {rows.filter((r) => r.group === g).map((r) => {
                const href = PAGE_HREF[r.key] ?? (actor.role === "admin" ? LEGACY_HREF[r.key] : undefined);
                return (
                  <tr key={r.key} data-key={r.key} data-status={r.status}>
                    <td className="font-medium">
                      {r.label}
                      {r.editors.includes(actor.role) ? <span className="ml-2 text-xs text-fg-2">· bạn soạn</span> : null}
                    </td>
                    <td>{r.editors.map((e) => ROLE_LABEL[e] ?? e).join(", ")}</td>
                    <td>{r.approval === true ? "Có" : r.approval === "partial" ? "Bỏ cờ cấm" : "Không"}</td>
                    <td className="text-right">{r.count === null ? "—" : fmtNum(locale, r.count)}</td>
                    <td><StatusCell r={r} /></td>
                    <td className="text-right">{href ? <LinkButton href={href} size="sm">Mở</LinkButton> : null}</td>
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
