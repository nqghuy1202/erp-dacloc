import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db/client";
import { fmtDate, fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { canFarm } from "@/server/access";
import { seesAllFarms } from "@/server/types";
import { LOT_PAGE, lotList, lotProgress, stageCodes, visibleFarms } from "@/server/queries-production";
import { LinkButton, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { StatusBadge } from "@/components/status";

export const metadata = { title: "Lô ương" };
export const dynamic = "force-dynamic";

const STATUSES = [["rearing", "Đang ương"], ["harvested", "Đã thu"], ["cancelled", "Đã huỷ"], ["all", "Mọi trạng thái"]] as const;

export default async function LotsPage({ searchParams }: { searchParams: Promise<{ farm?: string; stage?: string; status?: string; trang?: string; q?: string; sap?: string }> }) {
  const actor = await requireActor(["farm_lead", "director", "lab"]);
  const { locale } = await getT();
  const sp = await searchParams;
  const [farmsList, stagesList] = await Promise.all([visibleFarms(db, actor), stageCodes(db)]);

  // Mặc định lọc theo trại đầu tiên với người có phạm vi trại (ma trận S6: 2.000 lô)
  const reqFarm = sp.farm === "all" ? undefined : Number(sp.farm) || undefined;
  const farmId = sp.farm === undefined && !seesAllFarms(actor) ? farmsList[0]?.id : reqFarm && canFarm(actor, reqFarm) ? reqFarm : undefined;
  const stageCode = stagesList.some((s) => s.code === sp.stage) ? sp.stage : undefined;
  const status = sp.status === "all" ? undefined : STATUSES.some(([k]) => k === sp.status) ? sp.status : "rearing";
  const page = Math.max(1, Math.floor(Number(sp.trang) || 1));
  const { rows, total } = await lotList(db, actor, { farmId, stageCode, status, page, q: sp.q, sort: sp.sap });
  const isLead = actor.role === "farm_lead" || actor.role === "admin";

  const allFarms = farmsList.length > 1 || seesAllFarms(actor);

  return (
    <>
      <PageHeader title="Lô ương" meta={`${fmtNum(locale, total)} lô`}
        actions={isLead ? <LinkButton href="/san-xuat/me-de" variant="primary"><Plus size={16} aria-hidden />Mở lô ương</LinkButton> : null} />
      <SearchTable search="Tìm mã lô, bể, trại" noun="lô"
        server={{ page, pageSize: LOT_PAGE, total, q: sp.q ?? "", sort: sp.sap }}
        empty={isLead ? <LinkButton href="/san-xuat/me-de">Mở lô ương</LinkButton> : undefined}
        filters={[
          { name: "farm", label: "Trại", value: farmId ? String(farmId) : "all", initial: seesAllFarms(actor) ? "all" : String(farmsList[0]?.id ?? "all"),
            options: [...(allFarms ? [{ value: "all", label: "Tất cả trại" }] : []), ...farmsList.map((f) => ({ value: String(f.id), label: f.name }))] },
          { name: "stage", label: "Giai đoạn", value: stageCode ?? "all", initial: "all", options: [{ value: "all", label: "Tất cả giai đoạn" }, ...stagesList.map((x) => ({ value: x.code, label: x.name }))] },
          { name: "status", label: "Trạng thái", value: status ?? "all", initial: "rearing", options: STATUSES.map(([value, label]) => ({ value, label })) },
        ]}
        cols={[
          { label: "Mã lô", sortKey: "code" }, { label: "Bể", sortKey: "tank", phone: "hide" }, { label: "Trại" }, { label: "Giai đoạn", sortKey: "stage" },
          { label: "Ngày tuổi", sortKey: "day", phone: "hide" }, { label: "Ước lượng", sortKey: "est", phone: "value" },
          { label: "Dự kiến thu", sortKey: "harvest" }, { label: "Trạng thái", phone: "status" },
        ]}>
        {rows.map(({ lot, tankCode, stage, farmName }) => (
          <tr key={lot.id}>
            <td><Link href={`/san-xuat/lo/${lot.id}`} className="font-semibold text-accent-ink hover:underline">{lot.code}</Link></td>
            <td>{tankCode}</td>
            <td>{farmName}</td>
            <td>{stage.code}</td>
            <td className="text-right">{lot.status === "rearing" ? fmtNum(locale, lotProgress(lot).day) : "—"}</td>
            <td className="text-right">{fmtNum(locale, lot.estimatedQty)}</td>
            <td>{fmtDate(locale, lot.expectedHarvestAt)}</td>
            <td><StatusBadge status={lot.status} locale={locale} /></td>
          </tr>
        ))}
      </SearchTable>
    </>
  );
}
