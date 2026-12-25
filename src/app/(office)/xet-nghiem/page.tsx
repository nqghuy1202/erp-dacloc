import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { db } from "@/lib/db/client";
import { fmtDate, fmtSpan, fmtTime } from "@/lib/i18n";
import { getT, requireActor } from "@/lib/session";
import { LAB_PAGE, labQueue } from "@/server/queries-lab";
import { Badge, LinkButton, PageHeader } from "@/components/ui";
import { SearchTable } from "@/components/ui/search-rows";
import { StatusBadge } from "@/components/status";

export const metadata = { title: "Xét nghiệm" };
export const dynamic = "force-dynamic";

const KIND: Record<string, string> = { pcr: "PCR", micro: "Vi sinh", quality: "Chất lượng PL" };

/** "Còn 2 giờ" / "Quá hạn 3 giờ" (ma trận S8: mẫu quá hạn đỏ + chữ) */
function dueText(due: Date, now: Date) {
  const ms = due.getTime() - now.getTime();
  const m = Math.round(Math.abs(ms) / 60000);
  const span = fmtSpan("vi", m);
  return { overdue: ms < 0, text: ms < 0 ? `Quá hạn ${span}` : `Còn ${span}` };
}

export default async function LabQueuePage({ searchParams }: { searchParams: Promise<{ tab?: string; trang?: string; q?: string; done?: string; inc?: string }> }) {
  const actor = await requireActor(["lab", "farm_lead", "director"]);
  const { locale } = await getT();
  const sp = await searchParams;
  const tab = sp.tab === "done" ? "done" : "pending";
  const page = Math.max(1, Number.parseInt(sp.trang ?? "1", 10) || 1);
  const { rows: list, total } = await labQueue(db, actor, { tab, page, q: sp.q });
  const canEnter = actor.role === "lab" || actor.role === "admin";
  const now = new Date();

  return (
    <>
      <PageHeader title="Xét nghiệm" meta={tab === "pending" ? `${total} mẫu chờ kết quả` : `${total} phiếu đã chốt`}>
        <nav aria-label="Trạng thái phiếu" className="the-chuyen">
          {([["pending", "Chờ kết quả"], ["done", "Đã chốt"]] as const).map(([k, label]) => <Link key={k} href={`/xet-nghiem?tab=${k}`} aria-current={tab === k ? "page" : undefined}>{label}</Link>)}
        </nav>
      </PageHeader>

      {sp.inc ? (
        <div role="status" className="!mb-4 !mt-0 flex flex-wrap items-center gap-2 rounded-card border border-line bg-bad-soft px-4 py-3 text-[14px] text-bad-ink">
          <AlertTriangle size={18} aria-hidden />
          <span className="font-medium">Đã mở sự cố cho {sp.inc}</span>
          <Link href="/san-xuat/su-co" className="ml-auto font-medium underline">Xem sự cố</Link>
        </div>
      ) : null}

      <SearchTable key={tab} search="Tìm mã phiếu, đối tượng, lab" noun={tab === "pending" ? "mẫu chờ" : "phiếu đã chốt"} server={{ page, pageSize: LAB_PAGE, total, q: sp.q ?? "" }}
        cols={[{ label: "Mã phiếu" }, { label: "Đối tượng" }, { label: "Trại" }, { label: "Loại" }, { label: "Lab", phone: "note" }, { label: "Ngày mẫu", phone: "note" }, { label: tab === "pending" ? "Hạn" : "Ngày chốt", phone: "status" }, { label: "Trạng thái", phone: tab === "pending" ? "hide" : "status" }, { label: "", phone: "actions" }]}>
        {list.map(({ t, lotId, lotCode, broodCode, farmName }) => {
          const due = dueText(t.dueAt, now);
          const subject = lotCode
            ? <Link href={`/san-xuat/lo/${lotId}`} className="font-medium text-accent-ink hover:underline">{lotCode}</Link>
            : broodCode
              ? <Link href={`/san-xuat/bo-me?q=${encodeURIComponent(broodCode)}`} className="font-medium text-accent-ink hover:underline">Đàn {broodCode}</Link>
              : <Badge tone="warn">Thiếu đối tượng</Badge>;
          return (
            <tr key={t.id}>
              <td className="font-semibold">{t.code}</td>
              <td>{subject}</td>
              <td>{farmName ?? "—"}</td>
              <td>{KIND[t.kind] ?? t.kind}</td>
              <td className="max-w-[160px] truncate" title={t.lab}>{t.lab}</td>
              <td>{fmtDate(locale, t.sampledAt)} {fmtTime(locale, t.sampledAt)}</td>
              <td>
                {tab === "pending"
                  ? due.overdue ? <Badge tone="bad">{due.text}</Badge> : <span>{due.text}</span>
                  : t.finalizedAt ? `${fmtDate(locale, t.finalizedAt)} ${fmtTime(locale, t.finalizedAt)}` : "—"}
              </td>
              <td>
                <StatusBadge status={t.status} />
                {t.status === "final" && t.results.some((r) => r.positive) ? <Badge tone="bad" className="ml-1">Dương tính</Badge> : null}
              </td>
              <td className="text-right">
                <LinkButton href={`/xet-nghiem/${t.id}`} size="sm">
                  {tab === "pending" && canEnter ? "Nhập kết quả" : "Xem"}
                </LinkButton>
              </td>
            </tr>
          );
        })}
      </SearchTable>
    </>
  );
}
