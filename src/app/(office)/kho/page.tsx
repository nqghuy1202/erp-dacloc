import { Plus } from "lucide-react";
import { db } from "@/lib/db/client";
import { fmtDate, fmtNum } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { stockList } from "@/server/inventory";
import { Badge, LinkButton, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { cn } from "@/components/ui/cn";

export const metadata = { title: "Tồn kho" };
export const dynamic = "force-dynamic";

export default async function StockPage({ searchParams }: { searchParams: Promise<{ wh?: string; tt?: string; hl?: string }> }) {
  const actor = await requireActor(["storekeeper", "farm_lead", "director"]);
  const { locale } = await getT();
  const sp = await searchParams;
  const whId = Number(sp.wh) > 0 ? Number(sp.wh) : undefined;
  const highlight = new Set((sp.hl ?? "").split(",").map(Number).filter((n) => n > 0));
  const { warehouses, rows } = await stockList(db, actor, whId);
  const canReceive = actor.role === "storekeeper" || actor.role === "admin";
  const whName = new Map(warehouses.map((w) => [w.id, w.name]));
  const state = (r: (typeof rows)[number]) => (r.negative ? "am" : r.belowMin ? "thap" : "du");
  const tt = ["am", "thap", "du"].includes(sp.tt ?? "") ? sp.tt : undefined;
  const sorted = rows.filter((r) => !tt || state(r) === tt).sort((a, b) =>
    Number(highlight.has(b.materialId)) - Number(highlight.has(a.materialId)) || // vật tư vừa nhập lên đầu
    Number(b.negative) - Number(a.negative) || Number(b.belowMin) - Number(a.belowMin) || a.material.name.localeCompare(b.material.name, "vi"));
  const neg = rows.filter((r) => r.negative).length;
  const low = rows.filter((r) => r.belowMin && !r.negative).length;
  const createBtn = canReceive ? <LinkButton href="/kho/nhap/moi" variant="primary"><Plus size={16} />Tạo phiếu nhập</LinkButton> : null;

  return (
    <>
      <PageHeader title="Tồn kho" meta={`${rows.length} dòng tồn · ${neg} âm kho · ${low} dưới mức`} actions={createBtn} />

      <SearchTable search="Tìm vật tư, kho" noun="dòng tồn"
        empty={canReceive ? <LinkButton href="/kho/nhap/moi">Thêm phiếu nhập đầu tiên</LinkButton> : undefined}
        filters={[
          { name: "wh", label: "Kho", value: whId ? String(whId) : "all", initial: "all", options: [{ value: "all", label: "Tất cả kho" }, ...warehouses.map((w) => ({ value: String(w.id), label: w.name }))] },
          { name: "tt", label: "Trạng thái", value: tt ?? "all", initial: "all", options: [{ value: "all", label: "Tất cả trạng thái" }, { value: "am", label: "Âm kho" }, { value: "thap", label: "Dưới mức" }, { value: "du", label: "Đủ" }] },
        ]}
        cols={[{ label: "Vật tư" }, { label: "Mã" }, { label: "Kho" }, { label: "Tồn", phone: "value" }, { label: "Tối thiểu", phone: "note" }, { label: "Hạn gần nhất", phone: "note" }, { label: "Trạng thái", phone: "status" }]}>
        {sorted.map((r) => (
          <tr key={`${r.warehouseId}-${r.materialId}`} className={highlight.has(r.materialId) ? "bg-accent-soft" : undefined}>
            <td className="font-medium">{r.material.name}</td>
            <td>{r.material.code}</td>
            <td>{whName.get(r.warehouseId) ?? "—"}</td>
            <td className={cn("text-right font-medium", r.negative && "text-bad")}>{fmtNum(locale, r.qty, 1)} {r.material.unit}</td>
            <td className="text-right">{fmtNum(locale, r.material.minStock)} {r.material.unit}</td>
            <td>{fmtDate(locale, r.nextExpiry)}</td>
            <td>
              <span className="inline-flex flex-wrap gap-1">
                {r.negative ? <Badge tone="bad">Âm kho</Badge> : r.belowMin ? <Badge tone="warn">Dưới mức</Badge> : <Badge tone="ok">Đủ</Badge>}
                {r.material.banned ? <Badge tone="bad">Cấm dùng</Badge> : null}
              </span>
            </td>
          </tr>
        ))}
      </SearchTable>
    </>
  );
}
