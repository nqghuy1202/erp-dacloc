import type { Locale } from "@/lib/i18n";
import { fmtDate } from "@/lib/i18n";
import { Badge, Card, CardBody, CardHeader, Table } from "@/components/ui";
import { displayValue, type Field, type Lookups, type Values } from "@/server/declare/fields";
import type { Revision } from "@/server/declare/service";
import { cn } from "@/components/ui/cn";

const ACTIVE: Field = { name: "active", label: "Tình trạng", type: "text", max: 20 };

/** Các ô có thay đổi giữa bản đang dùng và bản đề nghị; mục mới thì hiện mọi ô có giá trị */
export function RevisionDiff({ fields, lookups, before, after }: { fields: Field[]; lookups: Lookups; before: Values | null; after: Values }) {
  const text = (f: Field, v: Values) => (f === ACTIVE ? (v.active === false ? "Ngừng sử dụng" : "Đang dùng") : displayValue(f, v[f.name], lookups));
  const rows = [...fields, ...("active" in after ? [ACTIVE] : [])]
    .map((f) => ({ f, old: before ? text(f, before) : "—", now: text(f, after) }))
    .filter((r) => (before ? r.old !== r.now : r.now !== "—"));
  return (
    <Table head={before ? ["Nội dung", "Đang dùng", "Đề nghị"] : ["Nội dung", "Đề nghị"]}>
      {rows.map(({ f, old, now }) => (
        <tr key={f.name}>
          <td className="align-top font-medium">{f.label}</td>
          {before ? <td className="!whitespace-pre-line align-top text-fg-2">{old}</td> : null}
          <td className="!whitespace-pre-line align-top">{now}</td>
        </tr>
      ))}
    </Table>
  );
}

const STATUS = { pending: ["warn", "Chờ duyệt"], approved: ["ok", "Đã duyệt"], returned: ["bad", "Trả lại"] } as const;

export function RevisionList({ locale, title, fields, lookups, revisions }: { locale: Locale; title: string; fields: Field[]; lookups: Lookups; revisions: { r: Revision; by: string }[] }) {
  if (!revisions.length) return null;
  return (
    <Card className="mt-4">
      <CardHeader title={title} right={`${revisions.filter((x) => x.r.status === "pending").length} bản chờ duyệt`} />
      <CardBody>
        <ul className="flex flex-col">
          {revisions.map(({ r, by }) => {
            const [tone, label] = STATUS[r.status as keyof typeof STATUS] ?? ["neu", r.status];
            return (
              <li key={r.id} data-revision={r.id} className={cn("border-t border-line py-2 first:border-t-0")}>
                <details>
                  <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-medium">{r.label}</span><Badge tone={tone}>{label}</Badge>
                    <span className="text-[13px] text-fg-2">Bản {r.version} · {by} · {fmtDate(locale, r.createdAt)}</span>
                    {r.returnReason ? <span className="w-full text-[13px] text-bad-ink">Lý do trả lại: {r.returnReason}</span> : null}
                  </summary>
                  {r.reason ? <p className="mb-2 text-[13px]">Lý do sửa: {r.reason}</p> : null}
                  <RevisionDiff fields={fields} lookups={lookups} before={r.before} after={r.payload} />
                </details>
              </li>
            );
          })}
        </ul>
      </CardBody>
    </Card>
  );
}
