"use client";
import { Building2, Pencil } from "lucide-react";
import { ActionForm, Sheet, Submit, type ActionState } from "@/components/ui/client";
import { Field, Input } from "@/components/ui/fields";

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
