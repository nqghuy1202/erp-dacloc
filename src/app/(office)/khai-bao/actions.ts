"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { type ActionState, num, run, str } from "@/lib/action";
import { readCsv } from "@/lib/csv-form";
import { requireActor } from "@/lib/session";
import { importMaterials, importOpeningStock, importTanks, type TankImportRow } from "@/server/catalog";
import { DEFS, isDefId, type DefId } from "@/server/declare/defs";
import { MATERIAL_COLS, OPENING_COLS, TANK_COLS } from "@/server/declare/import-columns";
import { decideRevision, deleteDeclared, fieldsOf, importDeclared, type SaveResult, saveDeclared, setDeclaredActive, setMaterialBanned } from "@/server/declare/service";
import { fail } from "@/server/errors";
import { approveCount } from "@/server/inventory";
import { reviewPlan } from "@/server/planning";

// Quyền theo phòng ban (R15) và quyền duyệt (R21) kiểm trong service, không kiểm lại ở đây.

const defOf = (f: FormData): DefId => { const d = str(f, "def"); return isDefId(d) ? d : fail("invalid_input", "Trang khai báo không hợp lệ"); };
const idOf = (f: FormData) => { const id = num(f, "id"); return id && Number.isInteger(id) && id > 0 ? id : fail("invalid_input", "Thiếu mã mục"); };
/** Danh mục được dùng ở mọi vùng (bể, kho, hiện trường) */
const done = () => revalidatePath("/", "layout");
const say = (r: SaveResult, verb: string) => (r.status === "pending" ? `Đã gửi duyệt: ${r.label}` : r.status === "unchanged" ? "Không có gì thay đổi" : `${verb} ${r.label}`);

export async function saveDeclaredAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const def = defOf(f);
    const id = str(f, "id") ? idOf(f) : null;
    let values: unknown;
    try { values = JSON.parse(str(f, "values")); } catch { values = null; }
    if (!values || typeof values !== "object" || Array.isArray(values)) fail("invalid_input", "Dữ liệu không hợp lệ");
    const r = await saveDeclared(db, actor, def, id, values as Record<string, unknown>, { reason: str(f, "reason") });
    done();
    return say(r, id ? "Đã lưu" : "Đã thêm");
  });
}

export async function setActiveAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const active = str(f, "active") === "1";
    const r = await setDeclaredActive(db, actor, defOf(f), idOf(f), active, str(f, "reason"));
    done();
    return say(r, active ? "Đã dùng lại" : "Đã ngừng sử dụng");
  });
}

export async function deleteAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const label = await deleteDeclared(db, actor, defOf(f), idOf(f));
    done();
    return `Đã xoá ${label}`;
  });
}

export async function setBannedAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const banned = str(f, "banned") === "1";
    const r = await setMaterialBanned(db, actor, idOf(f), banned, str(f, "reason"));
    done();
    return say(r, "Đã gắn cờ cấm");
  });
}

/** Duyệt / trả lại từ trang Chờ duyệt: khai báo, kế hoạch, biên bản kiểm kê */
export async function decideAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const kind = str(f, "kind"), id = idOf(f), reason = str(f, "reason");
    const decision = str(f, "decision") === "return" ? "return" : "approve";
    if (kind === "declaration") await decideRevision(db, actor, id, decision, reason);
    else if (kind === "plan") await reviewPlan(db, actor, id, decision, reason);
    else if (kind === "count" && decision === "approve") await approveCount(db, actor, id);
    else fail("invalid_input", "Loại chứng từ không hợp lệ");
    done();
    return decision === "return" ? "Đã trả lại" : "Đã duyệt";
  });
}

const summary = (r: { saved: number; errors: unknown[] }) => { done(); return { message: `${r.saved} dòng đã lưu · ${r.errors.length} dòng lỗi`, data: r }; };

export async function importDeclaredAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const def = defOf(f);
    const cols = (await fieldsOf(db, DEFS[def])).map(({ name, label, required }) => ({ name, label, required }));
    return summary(await importDeclared(db, actor, def, await readCsv(f, cols)));
  });
}

export async function importTanksAction(_: ActionState, f: FormData): Promise<ActionState> {
  // cần ít nhất một trong volumeM3/areaM2 ở từng dòng (importTanks kiểm); mã nhận diện, đối tượng đăng ký không đọc ở đây
  return run(async () => summary(await importTanks(db, await requireActor(), await readCsv(f, TANK_COLS) as TankImportRow[])));
}

export async function importMaterialsAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    // cột tuỳ chọn để trống → dùng mặc định của danh mục
    const rows = (await readCsv(f, MATERIAL_COLS)).map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== "")));
    return summary(await importMaterials(db, actor, rows));
  });
}

export async function importOpeningAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => summary(await importOpeningStock(db, await requireActor(), await readCsv(f, OPENING_COLS))));
}
