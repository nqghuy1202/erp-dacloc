import { Plus } from "lucide-react";
import { db } from "@/lib/db/client";
import { fmtDate, fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { recentReceipts } from "@/server/queries-admin";
import { LinkButton, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { StatusBadge } from "@/components/status";

export const metadata = { title: "Phiếu nhập" };
export const dynamic = "force-dynamic";

export default async function ReceiptsPage() {
  const actor = await requireActor(["storekeeper", "director"]);
  const { locale } = await getT();
  const canCreate = actor.role === "storekeeper" || actor.role === "admin";
  const recent = await recentReceipts(db, 20);
  const create = canCreate ? <LinkButton href="/kho/nhap/moi" variant="primary"><Plus size={16} aria-hidden />Lập phiếu nhập</LinkButton> : null;

  return (
    <>
      <PageHeader title="Phiếu nhập" meta={`${recent.length} phiếu gần đây`} actions={create} />
      <SearchTable search="Tìm mã phiếu, nhà cung cấp, chứng từ" noun="phiếu nhập" empty={create}
        cols={[{ label: "Mã phiếu" }, { label: "Ngày" }, { label: "Nhà cung cấp" }, { label: "Chứng từ", phone: "note" }, { label: "Kho" }, { label: "Số dòng", phone: "note" }, { label: "Tổng tiền", phone: "value" }, { label: "Trạng thái", phone: "status" }]}>
        {recent.map(({ r, warehouse, lines, total }) => (
          <tr key={r.id}>
            <td className="font-semibold">{r.code}</td>
            <td>{fmtDate(locale, r.createdAt)}</td>
            <td className="max-w-56 truncate" title={r.supplier}>{r.supplier}</td>
            <td>{r.docNo || "—"}</td>
            <td>{warehouse}</td>
            <td className="text-right">{fmtNum(locale, lines)}</td>
            <td className="text-right">{fmtNum(locale, total)} đ</td>
            <td><StatusBadge status={r.status} locale={locale} /></td>
          </tr>
        ))}
      </SearchTable>
    </>
  );
}
