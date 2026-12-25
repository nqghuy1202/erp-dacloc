"use client";
import { createContext, useActionState, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { ActionForm, ConfirmSubmit, Sheet, Submit, toast, type ActionState } from "@/components/ui/client";
import { useErrorToast } from "@/components/ui/form";
import { Badge, Button, Table } from "@/components/ui";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { deleteAction, saveDeclaredAction, setActiveAction, setBannedAction } from "@/app/(office)/khai-bao/actions";
import type { Field as F, Lookups, Values } from "@/server/declare/fields";

type Act = (prev: ActionState, f: FormData) => Promise<ActionState>;
type DefView = { id: string; noun: string; approval: boolean; canDelete: boolean; fields: F[]; lookups: Lookups };
const DefCtx = createContext<DefView | null>(null);
/** Đưa ô nhập và danh mục chọn xuống mọi dòng một lần, không lặp theo từng dòng */
export const DefProvider = ({ def, children }: { def: DefView; children: ReactNode }) => <DefCtx.Provider value={def}>{children}</DefCtx.Provider>;

/** Giá trị đã lưu → giá trị của ô nhập (chuỗi) */
function toInput(f: F, v: unknown): unknown {
  if (f.type === "rows") return ((v as Values[] | null) ?? []).map((r) => blank(f.cols, r));
  if (f.type === "range") return v ? (v as number[]).map(numText) : ["", ""];
  if (f.type === "refs") return ((v as unknown[] | null) ?? []).map(String);
  if (f.type === "times") return ((v as string[] | null) ?? []).join(", ");
  if (v == null) return "";
  return f.type === "int" || f.type === "num" || f.type === "percent" ? numText(v) : String(v);
}
const numText = (v: unknown) => String(v).replace(".", ",");
const blank = (fields: F[], v: Values = {}): Values => Object.fromEntries(fields.map((f) => [f.name, toInput(f, v[f.name])]));

/** React 19 tự xoá trắng form sau mỗi lần gửi, kể cả khi máy chủ báo lỗi: chặn lại để người dùng không phải nhập lại từ đầu */
function KeepInput() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const form = ref.current?.closest("form");
    const keep = (e: Event) => e.preventDefault();
    form?.addEventListener("reset", keep);
    return () => form?.removeEventListener("reset", keep);
  }, []);
  return <span ref={ref} hidden />;
}

function Control({ f, v, set, lk }: { f: F; v: unknown; set: (v: unknown) => void; lk: Lookups }) {
  const label = f.label + ("unit" in f && f.unit ? ` (${f.unit})` : f.type === "percent" ? " (%)" : "");
  const on = (e: { target: { value: string } }) => set(e.target.value);
  const s = v as string;
  switch (f.type) {
    case "rows": return <RowsEditor f={f} rows={v as Values[]} set={set} lk={lk} />;
    case "range": {
      const [lo, hi] = v as string[];
      return (
        <Field label={label} hint={f.hint}>
          <div className="flex items-center gap-2">
            <Input aria-label={`${f.label} thấp nhất`} inputMode="decimal" placeholder="Từ" value={lo} onChange={(e) => set([e.target.value, hi])} />
            <span aria-hidden>–</span>
            <Input aria-label={`${f.label} cao nhất`} inputMode="decimal" placeholder="Đến" value={hi} onChange={(e) => set([lo, e.target.value])} />
          </div>
        </Field>
      );
    }
    case "refs": {
      const ids = v as string[];
      const opts = (lk[f.from] ?? []).filter((o) => o.active || ids.includes(o.value));
      return (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-[13px] font-medium text-fg-2">{f.label}</legend>
          {opts.length ? opts.map((o) => (
            <label key={o.value} className="flex min-h-10 items-center gap-3 rounded-ctl px-2 hover:bg-surface-2">
              <input type="checkbox" checked={ids.includes(o.value)} className="h-5 w-5 accent-accent"
                onChange={(e) => set(e.target.checked ? [...ids, o.value] : ids.filter((x) => x !== o.value))} />
              <span className="text-[14px]">{o.label}</span>
            </label>
          )) : <span className="text-[13px] text-fg-2">Chưa có mục nào để chọn</span>}
        </fieldset>
      );
    }
    case "ref": case "choice": {
      const opts = f.type === "choice" ? f.choices.map(([value, l]) => ({ value, label: l })) : (lk[f.from] ?? []).filter((o) => o.active || o.value === s);
      return (
        <Field label={label} hint={f.type === "ref" && !opts.length ? "Danh mục này chưa khai mục nào" : f.hint}>
          <Select required={f.required} value={s} onChange={on}>
            <option value="">{f.required ? "Chọn…" : "Không chọn"}</option>
            {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </Field>
      );
    }
    case "textarea": return <Field label={label} hint={f.hint}><Textarea rows={4} required={f.required} maxLength={f.max} value={s} onChange={on} /></Field>;
    case "date": case "time": case "email": return <Field label={label} hint={f.hint}><Input type={f.type} required={f.required} value={s} onChange={on} autoComplete="off" /></Field>;
    case "int": case "num": case "percent": return <Field label={label} hint={f.hint}><Input inputMode={f.type === "int" ? "numeric" : "decimal"} required={f.required} value={s} onChange={on} autoComplete="off" /></Field>;
    default: return <Field label={label} hint={f.hint}><Input required={f.required} maxLength={f.type === "text" ? f.max : f.type === "code" ? 40 : 200} value={s} onChange={on} autoComplete="off" autoCapitalize={f.type === "code" ? "none" : undefined} className={f.type === "code" && f.case === "upper" ? "uppercase" : undefined} /></Field>;
  }
}

function RowsEditor({ f, rows, set, lk }: { f: Extract<F, { type: "rows" }>; rows: Values[]; set: (v: Values[]) => void; lk: Lookups }) {
  const swap = (i: number, j: number) => { const next = [...rows]; [next[i], next[j]] = [next[j], next[i]]; set(next); };
  return (
    <section aria-label={f.label} className="flex flex-col gap-3">
      <h3 className="text-[15px] font-semibold">{f.label}</h3>
      {rows.map((r, i) => (
        <div key={i} role="group" aria-label={`${f.label}, dòng ${i + 1}`} className="rounded-ctl border border-line p-3">
          <div className="mb-2 flex items-center gap-1">
            <span className="mr-auto text-[13px] font-semibold">{i + 1}</span>
            <Button variant="ghost" size="sm" aria-label={`Đưa dòng ${i + 1} lên`} disabled={i === 0} onClick={() => swap(i, i - 1)}><ArrowUp size={16} /></Button>
            <Button variant="ghost" size="sm" aria-label={`Đưa dòng ${i + 1} xuống`} disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}><ArrowDown size={16} /></Button>
            <Button variant="ghost" size="sm" aria-label={`Bỏ dòng ${i + 1}`} onClick={() => set(rows.filter((_, x) => x !== i))}><Trash2 size={16} /></Button>
          </div>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {f.cols.map((c) => <Control key={c.name} f={c} v={r[c.name]} lk={lk} set={(v) => set(rows.map((x, j) => (j === i ? { ...x, [c.name]: v } : x)))} />)}
          </div>
        </div>
      ))}
      <div><Button disabled={rows.length >= f.maxRows} onClick={() => set([...rows, blank(f.cols)])}><Plus size={16} />{f.addLabel}</Button></div>
    </section>
  );
}

function DeclareForm({ id, values, close }: { id?: number; values?: Values; close: () => void }) {
  const def = useContext(DefCtx)!;
  const [v, setV] = useState(() => blank(def.fields, values));
  const [reason, setReason] = useState("");
  return (
    <ActionForm action={saveDeclaredAction} onDone={close} resetOnSuccess={false} className="flex flex-col gap-4">
      <KeepInput />
      <input type="hidden" name="def" value={def.id} />
      <input type="hidden" name="id" value={id ?? ""} />
      <input type="hidden" name="values" value={JSON.stringify(v)} />
      {def.fields.map((f) => <Control key={f.name} f={f} v={v[f.name]} lk={def.lookups} set={(x) => setV((o) => ({ ...o, [f.name]: x }))} />)}
      {def.approval ? <Field label="Lý do" hint="Người duyệt đọc phần này. Thay đổi chỉ có hiệu lực sau khi được duyệt"><Textarea name="reason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} /></Field> : null}
      <Submit>{def.approval ? "Gửi duyệt" : "Lưu"}</Submit>
    </ActionForm>
  );
}

export function AddButton() {
  const { noun } = useContext(DefCtx)!;
  return <Sheet title={`Thêm ${noun}`} trigger={<><Plus size={16} />Thêm {noun}</>}>{(close) => <DeclareForm close={close} />}</Sheet>;
}

/** Nút sửa, ngừng hoặc dùng lại, xoá của một dòng */
export function RowActions({ id, label, active, hasActive, values }: { id: number; label: string; active: boolean; hasActive: boolean; values: Values }) {
  const def = useContext(DefCtx)!;
  const ids = <><input type="hidden" name="def" value={def.id} /><input type="hidden" name="id" value={id} /></>;
  return (
    <div className="flex justify-end gap-2">
      <Sheet title={`Sửa ${label}`} variant="secondary" trigger={<><Pencil size={16} />Sửa<span className="sr-only">{` ${label}`}</span></>}>
        {(close) => <DeclareForm id={id} values={values} close={close} />}
      </Sheet>
      {hasActive ? (
        <ActionForm action={setActiveAction}>
          {ids}<input type="hidden" name="active" value={active ? "0" : "1"} />
          {active ? (
            <ConfirmSubmit variant="danger" look="secondary" title={`Ngừng sử dụng ${label}`} actionLabel={def.approval ? "Gửi duyệt" : "Ngừng"}
              description={`${def.approval ? "Yêu cầu được gửi duyệt trước. " : ""}Mục đã ngừng không chọn được ở chứng từ mới, dữ liệu cũ giữ nguyên. Dùng lại được sau này.`}>Ngừng</ConfirmSubmit>
          ) : <Submit variant="secondary">Dùng lại</Submit>}
        </ActionForm>
      ) : null}
      {def.canDelete ? (
        <ActionForm action={deleteAction}>
          {ids}
          <ConfirmSubmit variant="danger" look="ghost" label={`Xoá ${label}`} title={`Xoá ${label}`} actionLabel="Xoá" description="Chỉ xoá được khi chưa nơi nào dùng mục này. Không hoàn tác được."><Trash2 size={16} /></ConfirmSubmit>
        </ActionForm>
      ) : null}
    </div>
  );
}

/** Cờ cấm: gắn thì áp dụng ngay, bỏ thì phải qua duyệt (R7, R13) */
export function BanButton({ id, label, banned }: { id: number; label: string; banned: boolean }) {
  return (
    <Sheet title={`${banned ? "Bỏ cờ cấm" : "Cấm dùng"} ${label}`} variant="secondary" trigger={<>{banned ? "Bỏ cấm" : "Gắn cấm"}<span className="sr-only">{` ${label}`}</span></>}>
      {(close) => (
        <ActionForm action={setBannedAction} onDone={close} resetOnSuccess={false} className="flex flex-col gap-4">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="banned" value={banned ? "0" : "1"} />
          <p className="text-[14px]">{banned ? "Vật tư dùng lại được sau khi yêu cầu này được duyệt." : "Vật tư bị chặn ngay ở phiếu nhập, yêu cầu cấp và nhật ký cho ăn."}</p>
          {banned ? <Field label="Lý do bỏ cấm"><Textarea name="reason" rows={3} required maxLength={500} /></Field> : null}
          <Submit variant={banned ? "primary" : "danger"}>{banned ? "Gửi duyệt" : "Cấm dùng"}</Submit>
        </ActionForm>
      )}
    </Sheet>
  );
}

type ImportErr = { row: number; code?: string; reason: string };
type Result = { saved: number; errors: ImportErr[] };
const REASON: Record<string, string> = { duplicate_code: "Trùng mã", invalid_row: "Thiếu hoặc sai dữ liệu", unknown_farm: "Không có mã trại" };
const cell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const csvHref = (rows: string[][]) => `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`)}`;

/** Import CSV: file hoặc dán; hiện "N dòng đã lưu · M dòng lỗi" + bảng lỗi (dòng tính cả tiêu đề) */
export function ImportSheet({ action, title, columns, note, defId, template }: { action: Act; title: string; columns: string[]; note?: string; defId?: string; template?: string }) {
  return (
    <Sheet title={title} variant="secondary" trigger={<><Upload size={16} />{title}</>}>
      {() => <ImportForm action={action} columns={columns} note={note} defId={defId} template={template} />}
    </Sheet>
  );
}

function ImportForm({ action, columns, note, defId, template }: { action: Act; columns: string[]; note?: string; defId?: string; template?: string }) {
  const [state, formAction] = useActionState(action, {} as ActionState);
  const form = useRef<HTMLFormElement>(null);
  useErrorToast(state, form);
  const result = (state as { data?: Result }).data;
  useEffect(() => { if (state.ok && state.message) toast(state.message); }, [state]);
  const why = (e: ImportErr) => REASON[e.reason] ?? e.reason;
  return (
    <div className="flex flex-col gap-4">
      <form ref={form} action={formAction} className="flex flex-col gap-4">
        {defId ? <input type="hidden" name="def" value={defId} /> : null}
        <Field label="File CSV" hint={`Cột: ${columns.join(", ")}`}><Input type="file" name="file" accept=".csv,text/csv" className="py-2" /></Field>
        <Field label="Hoặc dán nội dung" hint={note}><Textarea name="text" rows={4} placeholder={columns.join(",")} /></Field>
        <a href={template ?? csvHref([columns])} download={template ? true : "mau-import.csv"} className="inline-flex min-h-10 items-center gap-2 text-[13px] font-medium text-accent-ink hover:underline"><Download size={16} />Tải file mẫu</a>
        <Submit>Import</Submit>
      </form>
      {result ? (
        <div role="status" className="flex flex-col gap-3 pb-6">
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
            <Badge tone="ok">{result.saved} dòng đã lưu</Badge>
            <Badge tone={result.errors.length ? "bad" : "neu"}>{result.errors.length} dòng lỗi</Badge>
            {result.errors.length ? <a href={csvHref([["dong", "ma", "ly_do"], ...result.errors.map((e) => [String(e.row + 1), e.code ?? "", why(e)])])} download="dong-loi-import.csv" className="inline-flex min-h-10 items-center gap-2 px-2 text-accent-ink hover:underline"><Download size={16} />Tải dòng lỗi</a> : null}
          </div>
          {result.errors.length ? (
            <Table head={["Dòng", "Mã", "Lý do"]}>
              {result.errors.map((e, i) => <tr key={i}><td className="text-right">{e.row + 1}</td><td>{e.code || "—"}</td><td className="!whitespace-normal">{why(e)}</td></tr>)}
            </Table>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
