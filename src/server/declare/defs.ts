import { and, asc, eq, ne, type SQL, sql } from "drizzle-orm";
import type { PgTableWithColumns, AnyPgColumn } from "drizzle-orm/pg-core";
import type { DB } from "@/lib/db/types";
import {
  careParams, declarationRevisions, departments, diseases, disinfections, employees, equipment, farms, lots, materialNorms, materials, paramFrequencies, positions, processes,
  receiptLines, receipts, requestLines, shifts, species, stages, stockCountLines, stockTx, suppliers, tanks, tasks, units, waterThresholds, warehouses, workflows, zones, broodstocks, logs, users, type WorkflowLevel,
} from "@/lib/db/schema";
import { assertFarm } from "../access";
import { isNumberingPattern, soleApproverOf, usableApprovers, WORKFLOWS, type WorkflowKey } from "../approvals";
import { writeAudit } from "../audit";
import type { DeclarationKey } from "../declarations";
import { fail } from "../errors";
import type { Actor, Role } from "../types";
import type { Field, Lookups, Values } from "./fields";

export type DefId =
  | "farms" | "tanks" | "warehouses" | "shifts" | "departments" | "positions" | "employees" | "workflows"
  | "species" | "stages" | "params" | "frequencies" | "thresholds" | "schedules" | "processes"
  | "materials" | "materialBan" | "suppliers" | "norms" | "units" | "diseases" | "zones" | "disinfection" | "equipment";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- bảng khác nhau có cột khác nhau; mọi bảng ở đây đều có cột id
type AnyTable = PgTableWithColumns<any>;
export type Row = Record<string, unknown> & { id: number };
type Ctx = { tx: DB; id: number | null; v: Values; cur: Row | null };

export interface Def {
  id: DefId;
  page: DeclarationKey;
  title: string;
  noun: string;
  table: AnyTable;
  fields: Field[] | ((db: DB) => Promise<Field[]>);
  /** Hẹp hơn người soạn của trang (vd Vật tư: ATSH chỉ đặt cờ cấm) */
  editors?: Role[];
  /** false = danh sách cố định, chỉ sửa */
  create?: false;
  approval?: true;
  /** Các bộ ô không được trùng, không phân biệt hoa thường; mặc định [["code"]] */
  unique?: string[][];
  /** Mã là khoá ở bảng khác nên không đổi sau khi tạo */
  lockedCode?: true;
  /** Có danh sách này = được xoá khi không bảng nào tham chiếu (R14) */
  refs?: AnyPgColumn[];
  /** Nơi dùng không có khoá ngoại, kiểm thêm trước khi xoá */
  inUse?: (tx: DB, row: Row) => Promise<boolean>;
  importable?: true;
  order?: AnyPgColumn[];
  /** Tên mục khi bảng không có mã và tên */
  label?: (row: Row, lk: Lookups) => string;
  /** Nguồn cho label khi nó không nằm trong ô nhập */
  labelFields?: Field[];
  read?: (row: Row) => Values;
  toRow?: (v: Values) => Record<string, unknown>;
  /** Thay cho ghi vào `table` */
  write?: (tx: DB, id: number, v: Values) => Promise<void>;
  load?: (db: DB) => Promise<Row[]>;
  check?: (c: Ctx) => Promise<void>;
  scope?: (actor: Actor, v: Values) => void;
  beforeDeactivate?: (tx: DB, row: Row) => Promise<void>;
  after?: (tx: DB, id: number, v: Values, created: boolean, actor: Actor) => Promise<void>;
}

const code = (c: "upper" | "lower" | "keep" = "upper", hint?: string): Field => ({ name: "code", label: "Mã", type: "code", case: c, required: true, hint });
const name = (label = "Tên", max = 120): Field => ({ name: "name", label, type: "text", max, required: true });

/** Loại đơn vị nuôi và số đo bắt buộc (AC-25) */
export const TANK_KINDS: [string, string, "volume" | "area" | "any"][] = [
  ["larval", "Bể ấu trùng", "volume"], ["broodstock", "Bể nuôi vỗ", "volume"], ["pond", "Ao thương phẩm", "area"],
  ["lobster", "Bể tôm hùm", "any"], ["snail", "Bể ốc", "any"], ["fish", "Bể cá", "any"], ["other", "Khác", "any"],
];
const KIND_CHOICES = TANK_KINDS.map(([v, l]) => [v, l] as [string, string]);
export const SYSTEMS: [string, string][] = [["ras", "RAS (tuần hoàn)"], ["biofloc", "Biofloc / Green House"], ["earth", "Ao đất"], ["lined", "Lót bạt"], ["flow", "Nước chảy"], ["other", "Khác"]];
export const MATERIAL_GROUPS: [string, string][] = [["feed", "Thức ăn"], ["chemical", "Hoá chất"], ["drug", "Thuốc"], ["probiotic", "Vi sinh"], ["other", "Khác"]];
export const EVIDENCE: [string, string][] = [["none", "Không cần bằng chứng"], ["pcr_negative", "Phiếu PCR âm tính"], ["document", "Số biên bản hoặc chứng từ"]];

const exists = async (tx: DB, table: AnyTable, where: SQL | undefined) => (await tx.select({ x: sql`1` }).from(table).where(where).limit(1)).length > 0;
const rearingIn = (tx: DB, tankId: number) => exists(tx, lots, and(eq(lots.tankId, tankId), eq(lots.status, "rearing")));

/** Loài còn thiếu bệnh này thì thêm, thừa thì bỏ; các bệnh khác giữ nguyên */
async function projectDisease(tx: DB, v: Values) {
  const ids = v.active === false ? [] : v.speciesIds as number[];
  // khoá dòng loài: hai bệnh được duyệt cùng lúc không ghi đè danh sách của nhau
  for (const s of await tx.select().from(species).orderBy(asc(species.id)).for("update")) {
    const has = s.requiredDiseases.includes(String(v.code)), want = ids.includes(s.id);
    if (has === want) continue;
    await tx.update(species).set({ requiredDiseases: want ? [...s.requiredDiseases, String(v.code)] : s.requiredDiseases.filter((d) => d !== v.code) }).where(eq(species.id, s.id));
  }
}

const stageLabel = (lk: Lookups, id: unknown) => lk.stages?.find((s) => s.value === String(id))?.label ?? `#${String(id)}`;
const stageRef: Field = { name: "stageId", label: "Giai đoạn", type: "ref", from: "stages", required: true };

export const DEFS: Record<DefId, Def> = {
  // ───────── A. Tổ chức & vị trí
  farms: {
    id: "farms", page: "sites", title: "Trại", noun: "trại", table: farms, order: [farms.code],
    fields: [code(), name("Tên trại", 80),
      { name: "kind", label: "Loại trại", type: "choice", required: true, choices: [["hatchery", "Trại ương"], ["broodstock", "Trại bố mẹ"], ["grow_out", "Trại nuôi thương phẩm"]] },
      { name: "siteId", label: "Thuộc cơ sở", type: "ref", from: "sites" }],
    after: async (tx, id, v, created, actor) => {
      if (!created) return;
      const kho = { code: `K-${v.code}`, name: `Kho ${v.name}`, farmId: id };
      const [w] = await tx.insert(warehouses).values(kho).returning();
      await writeAudit(tx, actor, { action: "create", entity: "warehouses", entityId: w.id, after: kho });
    },
  },
  tanks: {
    id: "tanks", page: "tanks", title: "Khu – ao – bể", noun: "bể", table: tanks, order: [tanks.code],
    fields: [code(), { name: "farmId", label: "Trại", type: "ref", from: "farms", required: true },
      { name: "unitKind", label: "Loại", type: "choice", choices: KIND_CHOICES, required: true, hint: "Bể ấu trùng, bể nuôi vỗ cần thể tích; ao thương phẩm cần diện tích" },
      { name: "volumeM3", label: "Thể tích", type: "num", min: 0.01, max: 100000, unit: "m³" },
      { name: "areaM2", label: "Diện tích", type: "num", min: 0.01, max: 1e7, unit: "m²" },
      { name: "depthM", label: "Độ sâu", type: "num", min: 0.01, max: 50, unit: "m", hidden: true },
      { name: "system", label: "Hệ thống nuôi", type: "choice", choices: SYSTEMS, hidden: true },
      { name: "zoneId", label: "Khu sạch–bẩn", type: "ref", from: "zones" },
      { name: "waterSource", label: "Nguồn nước cấp", type: "text", max: 120, hidden: true },
      { name: "drainTo", label: "Nơi thải nước", type: "text", max: 120, hidden: true },
      { name: "mapPosition", label: "Vị trí trên sơ đồ khu", type: "text", max: 60, hidden: true },
      { name: "address", label: "Địa chỉ", type: "text", max: 300, hidden: true }],
    refs: [lots.tankId, broodstocks.tankId, equipment.tankId, logs.tankId],
    check: async ({ tx, id, v, cur }) => {
      const need = TANK_KINDS.find(([k]) => k === v.unitKind)?.[2];
      if (need === "volume" && v.volumeM3 == null) fail("invalid_input", "Loại bể này cần thể tích (m³)");
      if (need === "area" && v.areaM2 == null) fail("invalid_input", "Ao thương phẩm cần diện tích (m²)");
      if (v.volumeM3 == null && v.areaM2 == null) fail("invalid_input", "Nhập thể tích hoặc diện tích");
      if (v.zoneId != null) {
        const [z] = await tx.select().from(zones).where(eq(zones.id, v.zoneId as number));
        if (z?.farmId != null && z.farmId !== v.farmId) fail("invalid_input", `Khu ${z.code} không thuộc trại đã chọn`);
      }
      if (cur && cur.farmId !== v.farmId && await exists(tx, lots, eq(lots.tankId, id!))) fail("in_use", "Bể đã có lô, không chuyển sang trại khác được");
      if (cur && cur.zoneId !== v.zoneId && await rearingIn(tx, id!)) fail("in_use", "Bể đang có lô ương, chưa đổi khu được");
    },
    beforeDeactivate: async (tx, r) => { if (await rearingIn(tx, r.id)) fail("in_use", "Bể đang có lô ương, chưa ngừng được"); },
  },
  warehouses: {
    id: "warehouses", page: "warehouses", title: "Kho", noun: "kho", table: warehouses, order: [warehouses.code],
    fields: [code(), name("Tên kho"), { name: "farmId", label: "Kho của trại", type: "ref", from: "farms", hint: "Bỏ trống nếu là kho tổng" }, { name: "address", label: "Vị trí", type: "text", max: 300 }],
    refs: [stockTx.warehouseId, receipts.warehouseId],
    check: async ({ tx, id, v, cur }) => {
      if (cur && cur.farmId !== v.farmId && await exists(tx, stockTx, eq(stockTx.warehouseId, id!))) fail("in_use", "Kho đã có giao dịch, không đổi trại được");
      if (cur && cur.active && cur.farmId !== v.farmId) await assertNotLastWarehouse(tx, cur);
    },
    beforeDeactivate: async (tx, r) => {
      await assertNotLastWarehouse(tx, r);
      const left = await tx.select({ m: stockTx.materialId }).from(stockTx).where(eq(stockTx.warehouseId, r.id)).groupBy(stockTx.materialId).having(sql`abs(sum(${stockTx.qty})) > 1e-9`);
      if (left.length) fail("in_use", `Kho còn ${left.length} vật tư chưa hết tồn, chưa ngừng được`);
    },
  },
  shifts: {
    id: "shifts", page: "shifts", title: "Ca / tổ sản xuất", noun: "ca, tổ", table: shifts, order: [shifts.code],
    fields: [code(), name("Tên ca, tổ"), { name: "farmId", label: "Trại", type: "ref", from: "farms", required: true },
      { name: "startTime", label: "Bắt đầu", type: "time", required: true }, { name: "endTime", label: "Kết thúc", type: "time", required: true, hint: "Sớm hơn giờ bắt đầu nghĩa là qua đêm" },
      { name: "leadEmployeeId", label: "Tổ trưởng", type: "ref", from: "employees" }],
    refs: [employees.shiftId], scope: (actor, v) => assertFarm(actor, v.farmId as number),
  },
  departments: { id: "departments", page: "departments", title: "Phòng ban", noun: "phòng ban", table: departments, order: [departments.code], fields: [code(), name("Tên phòng ban")], refs: [positions.departmentId, employees.departmentId] },
  positions: {
    id: "positions", page: "departments", title: "Chức vụ", noun: "chức vụ", table: positions, order: [positions.code], refs: [employees.positionId],
    fields: [code(), name("Tên chức vụ"), { name: "departmentId", label: "Phòng ban", type: "ref", from: "departments" }],
  },
  employees: {
    id: "employees", page: "employees", title: "Nhân viên", noun: "nhân viên", table: employees, order: [employees.code], importable: true, refs: [users.employeeId, shifts.leadEmployeeId],
    fields: [code(), name("Họ tên", 80), { name: "departmentId", label: "Phòng ban", type: "ref", from: "departments" }, { name: "positionId", label: "Chức vụ", type: "ref", from: "positions" },
      { name: "siteId", label: "Cơ sở", type: "ref", from: "sites" }, { name: "farmId", label: "Trại", type: "ref", from: "farms" }, { name: "shiftId", label: "Ca / tổ", type: "ref", from: "shifts" },
      { name: "phone", label: "Điện thoại", type: "text", max: 30 }, { name: "email", label: "Email", type: "email", hidden: true }],
    beforeDeactivate: async (tx, r) => {
      const wf = await soleApproverOf(tx, r.id);
      if (wf) fail("sole_approver", `${r.name} là người duyệt duy nhất còn hoạt động của “${wf}”. Khai người duyệt khác trước khi ngừng`);
    },
  },
  workflows: {
    id: "workflows", page: "workflows", title: "Khai báo nghiệp vụ", noun: "nghiệp vụ", table: workflows, order: [workflows.id], create: false, unique: [],
    label: (r) => WORKFLOWS[r.key as WorkflowKey].label,
    fields: [
      { name: "mode", label: "Cách duyệt", type: "choice", required: true, choices: [["default", "Mặc định theo vai trò"], ["levels", "Theo các cấp khai bên dưới"], ["none", "Không cần duyệt"]],
        hint: "Mặc định: khai báo và kế hoạch do Ban giám đốc duyệt, kiểm kê lệch do Trưởng trại hoặc Ban giám đốc duyệt" },
      { name: "levels", label: "Cấp duyệt", type: "rows", maxRows: 5, addLabel: "Thêm cấp duyệt", cols: [
        { name: "primaryId", label: "Người duyệt chính", type: "ref", from: "employees", required: true },
        { name: "backupId", label: "Người thay", type: "ref", from: "employees" },
        { name: "minValue", label: "Chỉ duyệt khi từ", type: "num", max: 1e12, hint: "Kế hoạch: tổng số thả. Kiểm kê: % lệch lớn nhất. Bỏ trống là luôn duyệt" }] },
      { name: "numbering", label: "Quy tắc đánh số", type: "text", max: 40, hint: "Ví dụ PN-{YYMM}-{####}. Dùng cho phiếu nhập, yêu cầu cấp, kiểm kê. Bỏ trống thì mã ngẫu nhiên" }],
    check: async ({ tx, v, cur }) => {
      const key = cur!.key as WorkflowKey, wf = WORKFLOWS[key], levels = v.levels as WorkflowLevel[];
      if (!wf.roles && v.mode !== "default") fail("invalid_input", `${wf.label} hiện không có bước duyệt, chỉ đặt được quy tắc đánh số`);
      if (key === "declaration" && v.mode === "none") fail("invalid_input", "Khai báo cần duyệt phải có ít nhất 1 cấp");
      if (v.mode === "levels" && !levels.length) fail("invalid_input", "Khai ít nhất 1 cấp duyệt");
      if (!wf.metric && levels.some((l) => l.minValue != null)) fail("invalid_input", `${wf.label} không có điều kiện theo số lượng, để trống ô “Chỉ duyệt khi từ”`);
      if (v.numbering != null && !wf.prefix) fail("invalid_input", `${wf.label} không có mã chứng từ để đánh số`);
      if (v.numbering != null && !isNumberingPattern(String(v.numbering))) fail("invalid_input", "Quy tắc đánh số gồm chữ hoa, số, dấu gạch và kết thúc bằng {####}, ví dụ PN-{YYMM}-{####}");
      if (v.mode !== "levels") return;
      const usable = new Set(await usableApprovers(tx, levels.flatMap((l) => [l.primaryId, ...(l.backupId ? [l.backupId] : [])])));
      levels.forEach((l, i) => {
        if (l.backupId === l.primaryId) fail("invalid_input", `Cấp ${i + 1}: người thay phải khác người duyệt chính`);
        if (!usable.has(l.primaryId) && !(l.backupId && usable.has(l.backupId))) fail("invalid_input", `Cấp ${i + 1}: người duyệt chưa có tài khoản đang hoạt động. Gắn tài khoản ở trang Người dùng trước`);
      });
    },
  },

  // ───────── B. Đối tượng nuôi & quy trình
  species: {
    id: "species", page: "species", title: "Loài", noun: "loài", table: species, order: [species.id], unique: [["code"], ["catalogCode"]], refs: [stages.speciesId, lots.speciesId, broodstocks.speciesId, processes.speciesId, tanks.registeredSpeciesId],
    inUse: (tx, r) => exists(tx, diseases, sql`${r.id} = any(${diseases.speciesIds})`),
    fields: [code(), { name: "nameVi", label: "Tên tiếng Việt", type: "text", max: 80, required: true }, { name: "nameEn", label: "Tên tiếng Anh", type: "text", max: 80, required: true, hidden: true },
      { name: "scientificName", label: "Tên khoa học", type: "text", max: 120, hidden: true }, { name: "catalogCode", label: "Mã danh mục loài", type: "text", max: 20, hidden: true, hint: "Theo Phụ lục IV, ví dụ II17" },
      { name: "standardSurvival", label: "Tỷ lệ sống chuẩn", type: "percent", min: 0.1, max: 100, required: true, hint: "Phần trăm, dùng để tính số thu dự kiến" },
      { name: "harvestMinStageSeq", label: "Thu từ giai đoạn thứ", type: "int", min: 1, max: 100, required: true, hint: "Số thứ tự giai đoạn sớm nhất được thu hoạch" },
      { name: "pcrValidDays", label: "PCR có hiệu lực", type: "int", min: 1, max: 60, unit: "ngày", required: true }],
    label: (r) => `${r.code} · ${r.nameVi}`,
    read: (r) => ({ ...r, standardSurvival: Math.round(Number(r.standardSurvival) * 1e6) / 1e4 }),
    toRow: (v) => ({ ...v, standardSurvival: Number(v.standardSurvival) / 100 }),
  },
  stages: {
    id: "stages", page: "species", title: "Giai đoạn", noun: "giai đoạn", table: stages, order: [stages.speciesId, stages.seq], unique: [["speciesId", "seq"], ["speciesId", "code"]], refs: [lots.stageId, waterThresholds.stageId, materialNorms.stageId],
    fields: [{ name: "speciesId", label: "Loài", type: "ref", from: "species", required: true }, { name: "seq", label: "Thứ tự", type: "int", min: 1, max: 100, required: true }, code(), name("Tên giai đoạn", 60),
      { name: "days", label: "Số ngày", type: "int", min: 1, max: 1000, required: true }, { name: "lossLimitPct", label: "Hao hụt tối đa mỗi ngày", type: "percent", max: 100, required: true, hint: "Vượt mức này hệ thống tạo cảnh báo" }],
    check: async ({ v, cur }) => { if (cur && cur.speciesId !== v.speciesId) fail("invalid_input", "Không chuyển giai đoạn sang loài khác được, hãy tạo giai đoạn mới"); },
  },
  params: {
    id: "params", page: "params", title: "Chỉ tiêu theo dõi", noun: "chỉ tiêu", table: careParams, order: [careParams.seq, careParams.id], lockedCode: true, refs: [paramFrequencies.paramId],
    // ngưỡng, nhật ký, việc hằng ngày giữ mã chỉ tiêu dạng chữ
    inUse: async (tx, r) => await exists(tx, waterThresholds, eq(waterThresholds.param, String(r.code))) || await exists(tx, tasks, eq(tasks.param, String(r.code)))
      || await exists(tx, logs, and(eq(logs.kind, "water"), sql`jsonb_exists(${logs.data}, ${r.code})`))
      || await exists(tx, declarationRevisions, and(eq(declarationRevisions.entity, "thresholds"), sql`${declarationRevisions.payload} ->> ${r.code}::text is not null`)),
    fields: [code("lower", "Chữ thường, ví dụ kiem, nh3. Không đổi được sau khi tạo"), name("Tên chỉ tiêu", 60), { name: "unit", label: "Đơn vị đo", type: "text", max: 20 },
      { name: "hardMin", label: "Đo được từ", type: "num", min: -1000, max: 1e6, required: true }, { name: "hardMax", label: "Đo được đến", type: "num", min: -1000, max: 1e6, required: true, hint: "Ngoài khoảng này hệ thống coi là nhập sai" },
      { name: "seq", label: "Thứ tự hiện", type: "int", min: 1, max: 999, required: true }],
    check: async ({ v }) => {
      if (!/^[a-z0-9_]{1,20}$/.test(String(v.code))) fail("invalid_input", "Mã chỉ tiêu chỉ gồm chữ thường không dấu, số và gạch dưới, tối đa 20 ký tự");
      if (Number(v.hardMin) >= Number(v.hardMax)) fail("invalid_input", "Giá trị nhỏ nhất phải nhỏ hơn giá trị lớn nhất");
    },
  },
  frequencies: {
    id: "frequencies", page: "params", title: "Tần suất đo", noun: "tần suất", table: paramFrequencies, order: [paramFrequencies.unitKind, paramFrequencies.paramId], unique: [["paramId", "unitKind"]], refs: [],
    fields: [{ name: "paramId", label: "Chỉ tiêu", type: "ref", from: "params", required: true }, { name: "unitKind", label: "Loại đơn vị nuôi", type: "choice", choices: KIND_CHOICES, required: true },
      { name: "everyDays", label: "Đo mỗi", type: "int", min: 1, max: 365, unit: "ngày", required: true, hint: "1 là hằng ngày, 7 là hằng tuần, tính từ ngày thả" }, { name: "times", label: "Giờ đo", type: "times", required: true, hint: "Cách nhau bằng dấu phẩy, ví dụ 06:00, 18:00" }],
    label: (r, lk) => `${lk.params?.find((p) => p.value === String(r.paramId))?.label ?? r.paramId} · ${KIND_CHOICES.find(([k]) => k === r.unitKind)?.[1] ?? r.unitKind}`,
  },
  thresholds: {
    id: "thresholds", page: "thresholds", title: "Ngưỡng cảnh báo", noun: "giai đoạn", table: stages, create: false, approval: true, unique: [], labelFields: [stageRef],
    fields: async (db) => (await db.select().from(careParams).where(eq(careParams.active, true)).orderBy(asc(careParams.seq), asc(careParams.id)))
      .map((p) => ({ name: p.code, label: p.name, type: "range", min: p.hardMin, max: p.hardMax, unit: p.unit ?? undefined })),
    label: (r, lk) => stageLabel(lk, r.id),
    load: async (db) => {
      const [st, thr] = await Promise.all([db.select().from(stages).orderBy(asc(stages.speciesId), asc(stages.seq)), db.select().from(waterThresholds)]);
      return st.map((s) => ({ id: s.id, ...Object.fromEntries(thr.filter((t) => t.stageId === s.id).map((t) => [t.param, [t.min, t.max]])) }));
    },
    write: async (tx, id, v) => {
      for (const [param, r] of Object.entries(v)) {
        await tx.delete(waterThresholds).where(and(eq(waterThresholds.stageId, id), eq(waterThresholds.param, param)));
        if (r) await tx.insert(waterThresholds).values({ stageId: id, param, min: (r as number[])[0], max: (r as number[])[1] });
      }
    },
  },
  schedules: {
    id: "schedules", page: "schedules", title: "Lịch mẫu theo giai đoạn", noun: "giai đoạn", table: stages, order: [stages.speciesId, stages.seq], create: false, unique: [], labelFields: [stageRef],
    label: (r, lk) => stageLabel(lk, r.id),
    fields: [{ name: "feedTimes", label: "Giờ cho ăn", type: "times", hint: "Cách nhau bằng dấu phẩy, ví dụ 06:00, 10:00" }, { name: "waterTimes", label: "Giờ đo nước", type: "times", hint: "Dùng cho chỉ tiêu chưa khai tần suất riêng" }],
  },
  processes: {
    id: "processes", page: "processes", title: "Quy trình sản xuất", noun: "quy trình", table: processes, order: [processes.code], approval: true,
    fields: [code(), name("Tên quy trình"), { name: "speciesId", label: "Loài", type: "ref", from: "species", required: true },
      { name: "steps", label: "Các bước", type: "rows", required: true, maxRows: 40, addLabel: "Thêm bước", cols: [
        { name: "code", label: "Mã bước", type: "code", case: "upper", required: true }, { name: "name", label: "Tên bước", type: "text", max: 120, required: true },
        { name: "input", label: "Đầu vào", type: "text", max: 200 }, { name: "output", label: "Đầu ra", type: "text", max: 200 },
        { name: "evidence", label: "Điểm kiểm soát", type: "choice", choices: EVIDENCE, required: true },
        { name: "validDays", label: "PCR trong vòng", type: "int", min: 1, max: 60, unit: "ngày", hint: "Bỏ trống thì theo hiệu lực PCR của loài" }] }],
    check: async ({ tx, id, v, cur }) => {
      const codes = (v.steps as { code: string }[]).map((s) => s.code);
      if (new Set(codes).size !== codes.length) fail("duplicate_code", "Mã bước bị trùng trong quy trình");
      if (cur && cur.speciesId !== v.speciesId) fail("invalid_input", "Không đổi loài của quy trình, hãy tạo quy trình mới");
      if (v.active !== false && await exists(tx, processes, and(eq(processes.speciesId, v.speciesId as number), eq(processes.active, true), id ? ne(processes.id, id) : undefined))) {
        fail("duplicate_code", "Loài này đã có quy trình đang dùng. Sửa quy trình đó hoặc ngừng nó trước");
      }
    },
  },

  // ───────── C. Vật tư & nguồn cung
  materials: {
    id: "materials", page: "materials", title: "Vật tư", noun: "vật tư", table: materials, order: [materials.name], editors: ["storekeeper"], refs: [stockTx.materialId, receiptLines.materialId, requestLines.materialId, stockCountLines.materialId, logs.materialId, materialNorms.materialId, disinfections.materialId],
    fields: [code(), name("Tên vật tư"), { name: "unit", label: "Đơn vị tính", type: "ref", from: "unitCodes", required: true }, { name: "group", label: "Nhóm", type: "choice", choices: MATERIAL_GROUPS, required: true },
      { name: "minStock", label: "Tồn tối thiểu", type: "num", max: 1e9, required: true }],
    check: async ({ tx, id, v, cur }) => { if (cur && cur.unit !== v.unit && await exists(tx, stockTx, eq(stockTx.materialId, id!))) fail("in_use", "Vật tư đã có giao dịch kho, không đổi đơn vị tính được"); },
  },
  materialBan: {
    id: "materialBan", page: "materials", title: "Cờ cấm vật tư", noun: "vật tư", table: materials, create: false, approval: true, unique: [], editors: ["biosecurity"],
    fields: [{ name: "banned", label: "Cờ cấm", type: "choice", choices: [["yes", "Cấm dùng"], ["no", "Được dùng"]], required: true }],
    read: (r) => ({ banned: r.banned ? "yes" : "no" }), toRow: (v) => ({ banned: v.banned === "yes" }),
  },
  suppliers: {
    id: "suppliers", page: "suppliers", title: "Nhà cung cấp", noun: "nhà cung cấp", table: suppliers, order: [suppliers.code], importable: true, refs: [receipts.supplierId],
    fields: [code(), name("Tên nhà cung cấp"), { name: "taxId", label: "Mã số thuế", type: "text", max: 30 }, { name: "contact", label: "Người liên hệ", type: "text", max: 80 }, { name: "phone", label: "Điện thoại", type: "text", max: 30 },
      { name: "email", label: "Email", type: "email", hidden: true }, { name: "address", label: "Địa chỉ", type: "text", max: 300, hidden: true }],
  },
  norms: {
    id: "norms", page: "norms", title: "Định mức vật tư theo giai đoạn", noun: "định mức", table: materialNorms, order: [materialNorms.stageId, materialNorms.materialId], unique: [["stageId", "materialId"]], refs: [],
    fields: [stageRef, { name: "materialId", label: "Vật tư", type: "ref", from: "materials", required: true }, { name: "qtyPerMillionDay", label: "Lượng cho 1 triệu con mỗi ngày", type: "num", min: 0.000001, max: 1e6, required: true, hint: "Tính theo đơn vị của vật tư" },
      { name: "note", label: "Ghi chú", type: "text", max: 200 }],
    label: (r, lk) => `${stageLabel(lk, r.stageId)} · ${lk.materials?.find((m) => m.value === String(r.materialId))?.label ?? r.materialId}`,
  },
  units: {
    id: "units", page: "units", title: "Đơn vị tính & quy đổi", noun: "đơn vị tính", table: units, order: [units.code], lockedCode: true, refs: [units.baseUnitId],
    fields: [code("keep", "Ví dụ kg, bao25. Không đổi được sau khi tạo"), name("Tên đơn vị", 60), { name: "baseUnitId", label: "Đơn vị gốc", type: "ref", from: "units" }, { name: "factor", label: "Hệ số quy đổi", type: "num", min: 0.000001, max: 1e9, hint: "1 đơn vị này bằng bao nhiêu đơn vị gốc, ví dụ 1 bao25 = 25 kg" }],
    check: async ({ tx, id, v }) => {
      if (String(v.code).length > 10) fail("invalid_input", "Mã đơn vị tối đa 10 ký tự");
      if ((v.baseUnitId == null) !== (v.factor == null)) fail("invalid_input", "Khai đủ cả đơn vị gốc và hệ số, hoặc bỏ trống cả hai");
      if (v.baseUnitId == null) return;
      if (v.baseUnitId === id) fail("invalid_input", "Đơn vị gốc phải khác chính nó");
      const [base] = await tx.select().from(units).where(eq(units.id, v.baseUnitId as number));
      if (base.baseUnitId != null) fail("invalid_input", `${base.code} đã quy đổi theo đơn vị khác, hãy chọn đơn vị gốc của nó`);
      if (id && await exists(tx, units, eq(units.baseUnitId, id))) fail("invalid_input", "Đơn vị này đang là gốc của đơn vị khác, không quy đổi tiếp được");
    },
  },

  // ───────── D. An toàn sinh học & thiết bị
  diseases: {
    id: "diseases", page: "diseases", title: "Bệnh & chỉ tiêu xét nghiệm", noun: "bệnh", table: diseases, order: [diseases.code], approval: true, lockedCode: true,
    fields: [code("upper", "Là tên chỉ tiêu trên phiếu xét nghiệm, ví dụ WSSV. Không đổi được sau khi tạo"), name("Tên bệnh"), { name: "method", label: "Phương pháp", type: "text", max: 80 }, { name: "sampleType", label: "Loại mẫu", type: "text", max: 80 },
      { name: "speciesIds", label: "Bắt buộc với loài", type: "refs", from: "species" }],
    after: async (tx, _id, v) => projectDisease(tx, v),
  },
  zones: {
    id: "zones", page: "zones", title: "Khu sạch–bẩn & điểm kiểm soát ra vào", noun: "khu", table: zones, order: [zones.code], approval: true,
    fields: [code(), name("Tên khu"), { name: "farmId", label: "Trại", type: "ref", from: "farms", hint: "Bỏ trống nếu dùng chung nhiều trại" }, { name: "level", label: "Mức an toàn", type: "int", min: 1, max: 10, required: true, hint: "1 là thấp nhất. Lô không được chuyển từ khu mức thấp sang khu mức cao hơn" },
      { name: "checkpoints", label: "Điểm kiểm soát ra vào", type: "textarea", max: 1000, hint: "Mỗi điểm một dòng, ví dụ hố ngâm ủng, phòng thay đồ" }],
    check: async ({ tx, id, v }) => {
      if (id && v.farmId != null && await exists(tx, tanks, and(eq(tanks.zoneId, id), ne(tanks.farmId, v.farmId as number)))) fail("in_use", "Khu đang có bể thuộc trại khác");
    },
    beforeDeactivate: async (tx, r) => { if (await exists(tx, tanks, and(eq(tanks.zoneId, r.id), eq(tanks.active, true)))) fail("in_use", "Khu còn bể đang dùng, chuyển bể sang khu khác trước"); },
  },
  disinfection: {
    id: "disinfection", page: "disinfection", title: "Hoá chất khử trùng & vệ sinh bể", noun: "quy trình vệ sinh", table: disinfections, order: [disinfections.code], approval: true,
    fields: [code(), name("Tên quy trình"), { name: "materialId", label: "Hoá chất", type: "ref", from: "materials" }, { name: "target", label: "Áp dụng cho", type: "choice", required: true, choices: [["tank", "Bể sau thu hoạch"], ["water", "Nước cấp"], ["tool", "Dụng cụ"], ["person", "Người ra vào"], ["other", "Khác"]] },
      { name: "concentration", label: "Nồng độ", type: "text", max: 60, hint: "Ví dụ 200 ppm" }, { name: "contactMinutes", label: "Thời gian tiếp xúc", type: "int", min: 1, max: 100000, unit: "phút" }, { name: "steps", label: "Các bước", type: "textarea", max: 2000, required: true, hint: "Mỗi bước một dòng" }],
    check: async ({ tx, v }) => {
      if (v.materialId == null) return;
      const [m] = await tx.select().from(materials).where(eq(materials.id, v.materialId as number));
      if (m.banned) fail("banned_material", `${m.name} đang bị cấm dùng`);
    },
  },
  equipment: {
    id: "equipment", page: "equipment", title: "Thiết bị", noun: "thiết bị", table: equipment, order: [equipment.code], importable: true, refs: [],
    fields: [code(), name("Tên thiết bị"), { name: "kind", label: "Loại", type: "choice", required: true, choices: [["pump", "Máy bơm"], ["aerator", "Sục khí, quạt nước"], ["filter", "Lọc, tách bọt"], ["heater", "Gia nhiệt, làm mát"], ["power", "Điện, máy phát"], ["measure", "Máy đo"], ["other", "Khác"]] },
      { name: "farmId", label: "Trại", type: "ref", from: "farms" }, { name: "tankId", label: "Bể", type: "ref", from: "tanks" }, { name: "serial", label: "Số máy", type: "text", max: 60, hidden: true }, { name: "boughtOn", label: "Ngày mua", type: "date", hidden: true },
      { name: "maintainEveryDays", label: "Bảo trì mỗi", type: "int", min: 1, max: 3650, unit: "ngày" }, { name: "lastMaintainedOn", label: "Bảo trì gần nhất", type: "date" },
      { name: "status", label: "Tình trạng", type: "choice", required: true, choices: [["ok", "Đang chạy tốt"], ["repair", "Đang sửa"], ["broken", "Hỏng"]] }],
    check: async ({ tx, v }) => {
      if (v.tankId == null) return;
      const [t] = await tx.select().from(tanks).where(eq(tanks.id, v.tankId as number));
      if (v.farmId != null && t.farmId !== v.farmId) fail("invalid_input", `Bể ${t.code} không thuộc trại đã chọn`);
    },
  },
};

async function assertNotLastWarehouse(tx: DB, r: Row) {
  const same = r.farmId == null ? sql`${warehouses.farmId} is null` : eq(warehouses.farmId, r.farmId as number);
  if (!await exists(tx, warehouses, and(same, eq(warehouses.active, true), ne(warehouses.id, r.id)))) {
    fail("in_use", r.farmId == null ? "Đây là kho tổng duy nhất đang dùng" : "Đây là kho duy nhất của trại, nhật ký cho ăn cần kho này");
  }
}

/** Danh sách nào nằm trên trang nào, theo thứ tự hiện */
export const defsOfPage = (page: DeclarationKey) => Object.values(DEFS).filter((d) => d.page === page && d.id !== "materialBan");
export const isDefId = (s: string): s is DefId => Object.hasOwn(DEFS, s);
