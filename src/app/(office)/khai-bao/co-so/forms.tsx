"use client";
import { useActionState, useEffect } from "react";
import { Building2, Download, FileUp, Pencil } from "lucide-react";
import { ActionForm, Sheet, Submit, toast, type ActionState } from "@/components/ui/client";
import { Badge, Table } from "@/components/ui";
import { Field, Input, Select } from "@/components/ui/fields";

type Act = (prev: ActionState, f: FormData) => Promise<ActionState>;

export type SiteValues = { id: number; code: string; orgName: string; businessId: string | null; address: string | null; phone: string | null; email: string | null };
export type SiteLabels = {
  add: string; edit: string; editTitle: string; save: string;
  code: string; orgName: string; businessId: string; address: string; phone: string; email: string;
};

/** Một Sheet cho cả khai báo mới (không có `site`) lẫn sửa (có `site`). */
export function SiteSheet({ action, labels, site }: { action: Act; labels: SiteLabels; site?: SiteValues }) {
  const editing = !!site;
  return (
    <Sheet
      title={editing ? labels.editTitle : labels.add}
      variant={editing ? "secondary" : "primary"}
      trigger={editing ? <><Pencil size={16} />{labels.edit}<span className="sr-only"> {site.orgName}</span></> : <><Building2 size={16} />{labels.add}</>}
    >
      {(close) => (
        <ActionForm action={action} onDone={close} resetOnSuccess={!editing} className="flex flex-col gap-4">
          {site ? <input type="hidden" name="id" value={site.id} /> : null}
          <Field label={labels.code}><Input name="code" required maxLength={20} pattern="[A-Za-z0-9_\-]+" autoCapitalize="characters" autoComplete="off" className="uppercase" defaultValue={site?.code} /></Field>
          <Field label={labels.orgName}><Input name="orgName" required maxLength={200} autoComplete="off" defaultValue={site?.orgName} /></Field>
          <Field label={labels.businessId}><Input name="businessId" maxLength={30} autoComplete="off" defaultValue={site?.businessId ?? ""} /></Field>
          <Field label={labels.address}><Input name="address" maxLength={300} autoComplete="off" defaultValue={site?.address ?? ""} /></Field>
          <Field label={labels.phone}><Input name="phone" type="tel" maxLength={30} autoComplete="off" defaultValue={site?.phone ?? ""} /></Field>
          <Field label={labels.email}><Input name="email" type="email" maxLength={120} autoComplete="off" defaultValue={site?.email ?? ""} /></Field>
          <Submit>{labels.save}</Submit>
        </ActionForm>
      )}
    </Sheet>
  );
}

export type CertLabels = {
  open: string; title: string; site: string; certNo: string; issueNo: string; issuedOn: string; issuer: string;
  file: string; fileHint: string; template: string; submit: string;
  errors: string; errRow: string; errIdent: string; errReason: string; unknownReason: string;
  /** mã lý do → chữ giải thích (đủ cả tiếng Việt lẫn tiếng Anh theo ngôn ngữ đang chọn) */
  reasons: Record<string, string>;
};
type CertErr = { row: number; ident?: string; reason: string };
type CertResult = { saved: number; errors: CertErr[] };

/** Nạp giấy từ tệp: chỉ Quản trị thấy (trang không dựng khi không có quyền). Giữ Sheet mở để hiện số dòng đã lưu + dòng lỗi. */
export function CertImportSheet({ action, labels, sites }: { action: Act; labels: CertLabels; sites: { id: number; label: string }[] }) {
  return (
    <Sheet title={labels.title} variant="primary" trigger={<><FileUp size={16} />{labels.open}</>}>
      {() => <CertImportForm action={action} labels={labels} sites={sites} />}
    </Sheet>
  );
}

function CertImportForm({ action, labels, sites }: { action: Act; labels: CertLabels; sites: { id: number; label: string }[] }) {
  const [state, formAction] = useActionState(action, {} as ActionState);
  const result = (state as { data?: CertResult }).data;
  useEffect(() => { if (state.ok && state.message) toast(state.message); }, [state]);
  return (
    <div className="flex flex-col gap-4">
      <form action={formAction} className="flex flex-col gap-4">
        <Field label={labels.site}>
          <Select name="siteId" required defaultValue={String(sites[0]?.id ?? "")}>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        </Field>
        <Field label={labels.certNo}><Input name="certNo" required maxLength={60} autoComplete="off" /></Field>
        <Field label={labels.issueNo}><Input name="issueNo" type="number" required min={1} max={999} step={1} defaultValue={1} inputMode="numeric" /></Field>
        <Field label={labels.issuedOn}><Input name="issuedOn" type="date" required /></Field>
        <Field label={labels.issuer}><Input name="issuer" required maxLength={200} autoComplete="off" /></Field>
        <Field label={labels.file} hint={labels.fileHint}><Input type="file" name="file" required accept=".csv,text/csv" className="py-2" /></Field>
        <a href="/mau-nap-giay.csv" download className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-accent-ink hover:underline"><Download size={16} />{labels.template}</a>
        <Submit>{labels.submit}</Submit>
        {state.error ? <p role="alert" className="rounded-ctl bg-bad-soft px-3 py-2 text-[13px] font-medium text-bad-ink">{state.error}</p> : null}
      </form>
      {state.ok && state.message ? (
        <div role="status" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
            <Badge tone={result?.saved ? "ok" : "warn"}>{state.message}</Badge>
          </div>
          {result?.errors.length ? (
            <>
              <h3 className="text-[13px] font-semibold">{labels.errors}</h3>
              <Table head={[labels.errRow, labels.errIdent, labels.errReason]}>
                {result.errors.map((e) => (
                  <tr key={`${e.row}-${e.reason}`}>
                    <td className="text-right">{e.row + 1}</td>
                    <td className="max-w-40 truncate font-mono" title={e.ident}>{e.ident || "—"}</td>
                    <td className="!whitespace-normal">{labels.reasons[e.reason] ?? labels.unknownReason}</td>
                  </tr>
                ))}
              </Table>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
