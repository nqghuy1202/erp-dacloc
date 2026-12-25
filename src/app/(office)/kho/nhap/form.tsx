"use client";
import { useCallback, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { ActionForm, type ActionState, ConfirmSubmit } from "@/components/ui/client";
import { Button, Card, CardBody, CardHeader, LinkButton, PageHeader } from "@/components/ui";
import { gridKeys } from "@/components/ui/grid-keys";
import { Field, Input, Select } from "@/components/ui/fields";
import { fmtNum, type Locale } from "@/lib/i18n";

type Mat = { id: number; name: string; code: string; unit: string; banned: boolean };
type Line = { key: number; materialId: string; qty: string; unitCost: string; supplierLot: string; expiry: string };
type Act = (prev: ActionState, f: FormData) => Promise<ActionState>;

let seq = 1;
const blank = (): Line => ({ key: seq++, materialId: "", qty: "", unitCost: "", supplierLot: "", expiry: "" });
const n = (s: string) => { const v = Number(s.replace(",", ".")); return Number.isFinite(v) ? v : 0; };

export function ReceiptForm({ action, materials, suppliers, locale, crumb }: { action: Act; materials: Mat[]; suppliers: { id: number; code: string; name: string }[]; locale: Locale; crumb: ReactNode }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>(() => [blank()]);
  const [head, setHead] = useState({ supplier: "", docNo: "" });
  const set = (key: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const total = lines.reduce((a, l) => a + n(l.qty) * n(l.unitCost), 0);
  const unit = (id: string) => materials.find((m) => String(m.id) === id)?.unit ?? "";
  const payload = lines.filter((l) => l.materialId).map((l) => ({
    materialId: Number(l.materialId), qty: n(l.qty), unitCost: n(l.unitCost), supplierLot: l.supplierLot, expiry: l.expiry,
  }));

  const onDone = useCallback((s: ActionState) => {
    const ids = ((s as { data?: { materialIds?: number[] } }).data?.materialIds ?? []).join(",");
    setLines([blank()]);
    setHead({ supplier: "", docNo: "" });
    router.push(ids ? `/kho?hl=${ids}` : "/kho");
  }, [router]);

  return (
    <ActionForm action={action} onDone={onDone} className="trang-form">
      <PageHeader title="Lập phiếu nhập" crumb={crumb} meta={`${payload.length} dòng · tổng ${fmtNum(locale, total)} đ`}
        actions={<>
          <LinkButton href="/kho/nhap">Đóng</LinkButton>
          <ConfirmSubmit disabled={!payload.length} title="Chốt phiếu nhập" actionLabel="Chốt phiếu"
            description={`Cộng ${payload.length} dòng vật tư vào tồn kho, tổng ${fmtNum(locale, total)} đ. Phiếu đã chốt không sửa được.`}>Chốt phiếu nhập</ConfirmSubmit>
        </>} />
      <Card className="mb-6">
        <CardHeader title="Thông tin chung" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          {suppliers.length ? (
            <Field label="Nhà cung cấp">
              <Select name="supplierId" required value={head.supplier} onChange={(e) => setHead((h) => ({ ...h, supplier: e.target.value }))}>
                <option value="">Chọn nhà cung cấp</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
              </Select>
            </Field>
          ) : <Field label="Nhà cung cấp"><Input name="supplier" required maxLength={120} autoComplete="organization" value={head.supplier} onChange={(e) => setHead((h) => ({ ...h, supplier: e.target.value }))} /></Field>}
          <Field label="Số chứng từ"><Input name="docNo" maxLength={60} value={head.docNo} onChange={(e) => setHead((h) => ({ ...h, docNo: e.target.value }))} /></Field>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={`Danh sách vật tư (${lines.length})`} right={<span className="text-xs max-sm:hidden">Bấm vào ô để sửa. Tab sang ô kế, Enter xuống dòng dưới, Esc bỏ thay đổi.</span>} />
        <CardBody>
          <div className="bang-cuon">
            <table className="bang luoi" {...gridKeys}>
              <thead><tr><th scope="col" className="stt">STT</th><th scope="col">Vật tư</th><th scope="col">Số lượng</th><th scope="col">Đơn giá (đ)</th><th scope="col">Lô NCC</th><th scope="col">Hạn dùng</th><th scope="col">Thành tiền</th><th scope="col">Xoá</th></tr></thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={l.key}>
                    <td className="stt">{i + 1}</td>
                    <td className="o-chinh min-w-56" data-nhan="Vật tư">
                      <Select aria-label={`Vật tư dòng ${i + 1}`} value={l.materialId} onChange={(e) => set(l.key, { materialId: e.target.value })} required>
                        <option value="">Chọn vật tư</option>
                        {materials.map((m) => (
                          <option key={m.id} value={m.id} disabled={m.banned}>{m.name} ({m.unit}){m.banned ? " · Cấm dùng" : ""}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="min-w-28" data-nhan="Số lượng">
                      <div className="o-dv">
                        <div><Input aria-label={`Số lượng dòng ${i + 1}`} inputMode="decimal" value={l.qty} onChange={(e) => set(l.key, { qty: e.target.value })} required className="text-right" /></div>
                        <span>{unit(l.materialId)}</span>
                      </div>
                    </td>
                    <td className="min-w-32" data-nhan="Đơn giá (đ)"><Input aria-label={`Đơn giá dòng ${i + 1}`} inputMode="numeric" value={l.unitCost} onChange={(e) => set(l.key, { unitCost: e.target.value })} required className="text-right" /></td>
                    <td className="min-w-28" data-nhan="Lô NCC"><Input aria-label={`Lô NCC dòng ${i + 1}`} value={l.supplierLot} maxLength={60} onChange={(e) => set(l.key, { supplierLot: e.target.value })} /></td>
                    <td className="min-w-36" data-nhan="Hạn dùng"><Input aria-label={`Hạn dùng dòng ${i + 1}`} type="date" value={l.expiry} onChange={(e) => set(l.key, { expiry: e.target.value })} /></td>
                    <td className="text-right font-semibold" data-nhan="Thành tiền">{fmtNum(locale, n(l.qty) * n(l.unitCost))} đ</td>
                    <td className="o-xoa">
                      <Button variant="ghost" aria-label={`Xoá dòng ${i + 1}`} disabled={lines.length === 1}
                        onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}><Trash2 size={16} /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <Button onClick={() => setLines((ls) => [...ls, blank()])}><Plus size={16} />Thêm dòng vật tư</Button>
            <div className="num text-right"><span className="text-[13px] text-fg-2">Tổng tiền · {payload.length} dòng</span> <strong className="text-[17px]">{fmtNum(locale, total)} đ</strong></div>
          </div>
        </CardBody>
      </Card>
      <input type="hidden" name="lines" value={JSON.stringify(payload)} />
    </ActionForm>
  );
}
