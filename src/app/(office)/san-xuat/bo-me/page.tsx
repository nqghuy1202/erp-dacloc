import { db } from "@/lib/db/client";
import { fmtDate, fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { BROOD_PAGE, broodstockList, speciesList, visibleFarms } from "@/server/queries-production";
import { Badge, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { StatusBadge } from "@/components/status";
import { ReceiveSheet } from "./forms";

export const metadata = { title: "Đàn bố mẹ" };
export const dynamic = "force-dynamic";

const STATUSES = [["quarantine", "Cách ly"], ["ready", "Sẵn sàng"], ["culled", "Loại bỏ"]] as const;

export default async function BroodstockPage({ searchParams }: { searchParams: Promise<{ trang?: string; q?: string; farm?: string; status?: string }> }) {
  const actor = await requireActor(["farm_lead", "director", "lab"]);
  const { locale } = await getT();
  const sp = await searchParams;
  const page = Math.max(1, Math.floor(Number(sp.trang) || 1));
  const isLead = actor.role === "farm_lead" || actor.role === "admin";
  const status = STATUSES.some(([k]) => k === sp.status) ? sp.status : undefined;
  const [broodFarms, sps] = await Promise.all([visibleFarms(db, actor, "broodstock"), isLead ? speciesList(db) : Promise.resolve([])]);
  const farmId = broodFarms.find((f) => String(f.id) === sp.farm)?.id;
  const { rows, total } = await broodstockList(db, actor, { page, q: sp.q, farmId, status });
  const farmOpts = broodFarms.map((f) => ({ id: f.id, name: f.name }));
  const canReceive = isLead && farmOpts.length > 0 && sps.length > 0;
  const now = Date.now();

  return (
    <>
      <PageHeader title="Đàn bố mẹ" meta={`${fmtNum(locale, total)} đàn`}
        actions={canReceive ? <ReceiveSheet farms={farmOpts} species={sps} /> : null} />
      <SearchTable search="Tìm mã đàn, trại, nguồn" noun="đàn"
        server={{ page, pageSize: BROOD_PAGE, total, q: sp.q ?? "" }}
        empty={canReceive ? <ReceiveSheet farms={farmOpts} species={sps} /> : undefined}
        filters={[
          { name: "farm", label: "Trại", value: farmId ? String(farmId) : "all", initial: "all", options: [{ value: "all", label: "Tất cả trại" }, ...farmOpts.map((f) => ({ value: String(f.id), label: f.name }))] },
          { name: "status", label: "Trạng thái", value: status ?? "all", initial: "all", options: [{ value: "all", label: "Tất cả trạng thái" }, ...STATUSES.map(([value, label]) => ({ value, label }))] },
        ]}
        cols={[{ label: "Mã đàn" }, { label: "Loài" }, { label: "Trại" }, { label: "Nguồn", phone: "note" }, { label: "Đực / cái", phone: "value" }, { label: "Trạng thái", phone: "status" }, { label: "Ngày nhận" }, { label: "Kết quả đầu vào", phone: "actions" }]}>
        {rows.map(({ b, farmName, speciesName, test }) => {
          const pos = test?.results.filter((r) => r.positive).map((r) => r.indicator) ?? [];
          const overdue = test?.status === "pending" && test.dueAt.getTime() < now;
          return (
            <tr key={b.id}>
              <td className="font-semibold">{b.code}</td>
              <td>{speciesName}</td>
              <td>{farmName}</td>
              <td className="max-w-72 truncate" title={b.source}>{[b.source, b.origin, b.line && `dòng ${b.line}`].filter(Boolean).join(" · ")}</td>
              <td className="text-right">{fmtNum(locale, b.males)} / {fmtNum(locale, b.females)}</td>
              <td><StatusBadge status={b.status} locale={locale} /></td>
              <td>{fmtDate(locale, b.receivedAt)}</td>
              <td>
                {!test ? <Badge tone="warn">Chưa có phiếu</Badge>
                  : test.status === "pending" ? <Badge tone={overdue ? "bad" : "warn"}>{overdue ? "Quá hạn" : "Chờ kết quả"} · {fmtDate(locale, test.dueAt).slice(0, 5)}</Badge>
                    : test.status === "void" ? <Badge>Đã huỷ</Badge>
                      : pos.length ? <Badge tone="bad">Dương tính: {pos.join(", ")}</Badge> : <Badge tone="ok">Âm tính</Badge>}
              </td>
            </tr>
          );
        })}
      </SearchTable>
    </>
  );
}
