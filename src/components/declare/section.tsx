import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { db } from "@/lib/db/client";
import type { Actor } from "@/server/types";
import { DECLARATION_PAGES } from "@/server/declarations";
import { displayValue, type Field, type Lookups, type Values } from "@/server/declare/fields";
import { DEFS, type DefId } from "@/server/declare/defs";
import { MATERIAL_COLS, OPENING_COLS, TANK_COLS } from "@/server/declare/import-columns";
import { canEditDef, listDeclared } from "@/server/declare/service";
import { Badge, Card, CardBody, CardHeader } from "@/components/ui";
import { SearchTable, type Col } from "@/components/ui/search-rows";
import { ROLE_LABEL } from "@/components/status";
import { importDeclaredAction, importMaterialsAction, importOpeningAction, importTanksAction } from "@/app/(office)/khai-bao/actions";
import { AddButton, BanButton, DefProvider, ImportSheet, RowActions } from "./forms";
import { RevisionList } from "./revision";

const names = (cols: { name: string }[]) => cols.map((c) => c.name);

function importers(id: DefId, fields: Field[]): ReactNode {
  if (id === "tanks") return <ImportSheet title="Import bể" action={importTanksAction} columns={names(TANK_COLS)} note="Loại và hệ thống nuôi ghi đúng chữ trong danh sách chọn, ví dụ Ao thương phẩm" />;
  if (id === "materials") {
    return (
      <>
        <ImportSheet title="Import vật tư" action={importMaterialsAction} columns={names(MATERIAL_COLS)} note="group là một trong: feed, chemical, drug, probiotic, other" />
        <ImportSheet title="Nhập tồn đầu kỳ" action={importOpeningAction} columns={names(OPENING_COLS)} note="Mỗi kho chỉ nhập tồn đầu kỳ một lần. Hạn dùng ghi dạng 2027-12-31" />
      </>
    );
  }
  return DEFS[id].importable ? <ImportSheet title={`Import ${DEFS[id].noun}`} action={importDeclaredAction} defId={id} columns={fields.map((f) => f.label)} note="Cột chọn từ danh mục khác thì ghi mã của mục đó" /> : null;
}

/** Một danh sách khai báo (DEFS): bảng, thêm/sửa/ngừng/xoá theo quyền phòng ban, import, lịch sử duyệt. */
export async function DeclareSection({ id, actor, locale, alone }: { id: DefId; actor: Actor; locale: Locale; /** trang chỉ có danh sách này: tên đã ở đầu trang */ alone?: boolean }) {
  const [d, ban] = await Promise.all([listDeclared(db, id), id === "materials" ? listDeclared(db, "materialBan") : null]);
  const { def, fields, lookups } = d;
  const canEdit = canEditDef(actor, def);
  const canBan = !!ban && canEditDef(actor, ban.def);
  const banOf = new Map(ban?.rows.map((r) => [r.id, r]));
  const cols = fields.filter((f) => !f.hidden);
  const titled = cols.find((f) => f.name === "name" || f.name === "nameVi");
  const labelCol = !titled && def.create === false; // danh sách cố định: tên mục không nằm trong ô nhập
  const title = titled ?? (labelCol ? undefined : cols[0]);
  const showStatus = d.hasActive || !!ban || d.rows.some((r) => r.pending);
  const head: Col[] = [
    ...(labelCol ? [{ label: "Tên", phone: "title" as const }] : []),
    ...cols.map((f): Col => ({ label: f.label, phone: f === title ? "title" : f.type === "code" ? "sub" : "note", skipEmpty: true })),
    ...(showStatus ? [{ label: "Tình trạng", phone: "status" as const }] : []),
    ...(canEdit || canBan ? [{ label: "", phone: "actions" as const }] : []),
  ];
  const editors = def.editors ?? DECLARATION_PAGES.find((p) => p.key === def.page)!.editors;
  const add = canEdit && def.create !== false ? <AddButton /> : null;

  return (
    <DefProvider def={{ id, noun: def.noun, approval: !!def.approval, canDelete: !!def.refs, fields, lookups: canEdit ? lookups : {} }}>
      <Card className="mb-4">
        <CardHeader title={alone ? `${d.rows.length} ${def.noun}` : def.title} right={canEdit ? <div className="flex flex-wrap justify-end gap-2">{importers(id, fields)}{add}</div> : <span data-readonly={id}>{canBan ? "Bạn đặt cờ cấm" : "Chỉ xem"} · {editors.map((r) => ROLE_LABEL[r]).join(", ")} soạn{canBan ? " danh mục" : ""}</span>} />
        <CardBody>
          <SearchTable variant="card" search={`Tìm ${def.noun}`} noun={def.noun} cols={head} empty={add}>
            {d.rows.map((r) => {
              const b = banOf.get(r.id);
              const banned = b?.values.banned === "yes";
              return (
                <tr key={r.id} data-row={r.label}>
                  {labelCol ? <td className="font-medium">{r.label}</td> : null}
                  {cols.map((f) => <Cell key={f.name} f={f} v={r.values} lk={lookups} strong={f === title} />)}
                  {showStatus ? (
                    <td>
                      <span className="inline-flex flex-wrap gap-1">
                        {banned ? <Badge tone="bad">Cấm dùng</Badge> : null}
                        {!r.active ? <Badge tone="neu">Đã ngừng</Badge> : d.hasActive && !banned ? <Badge tone="ok">Đang dùng</Badge> : null}
                        {r.pending || b?.pending ? <Badge tone="warn">Chờ duyệt</Badge> : null}
                      </span>
                    </td>
                  ) : null}
                  {canEdit ? <td><RowActions id={r.id} label={r.label} active={r.active} hasActive={d.hasActive} values={r.values} /></td>
                    : canBan ? <td><div className="flex justify-end"><BanButton id={r.id} label={r.label} banned={banned} /></div></td> : null}
                </tr>
              );
            })}
          </SearchTable>
        </CardBody>
      </Card>
      <RevisionList locale={locale} title={ban ? "Yêu cầu bỏ cờ cấm" : `Lịch sử duyệt · ${def.title}`} fields={ban?.fields ?? fields} lookups={ban?.lookups ?? lookups} revisions={ban?.revisions ?? d.revisions} />
    </DefProvider>
  );
}

function Cell({ f, v, lk, strong }: { f: Field; v: Values; lk: Lookups; strong: boolean }) {
  const raw = v[f.name], text = displayValue(f, raw, lk);
  if (f.type === "rows" && Array.isArray(raw) && raw.length) {
    return <td className="!whitespace-normal"><details><summary className="cursor-pointer">{raw.length} dòng</summary><span className="whitespace-pre-line text-[13px]">{text}</span></details></td>;
  }
  const right = f.type === "int" || f.type === "num" || f.type === "percent";
  return <td className={right ? "text-right" : `max-w-64 truncate${strong ? " font-medium" : ""}`} title={text === "—" ? undefined : text}>{text}</td>;
}
