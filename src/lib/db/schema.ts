import { sql } from "drizzle-orm";
import {
  type AnyPgColumn, boolean, check, date, doublePrecision, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial,
  text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const created = () => ts("created_at").notNull().defaultNow();

export const roleEnum = pgEnum("role", ["worker", "farm_lead", "lab", "storekeeper", "director", "admin", "rnd", "technical", "biosecurity"]);
export const farmKindEnum = pgEnum("farm_kind", ["broodstock", "hatchery", "grow_out"]);
export const tankStatusEnum = pgEnum("tank_status", ["empty", "rearing", "cleaning", "quarantine"]);

// ───────── Danh mục (NV0)
/** Cơ sở nuôi (pháp nhân/địa điểm đứng tên giấy xác nhận); trại gắn vào cơ sở qua farms.site_id (null = trại mẫu chưa gắn). */
export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  orgName: text("org_name").notNull(),
  businessId: text("business_id"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  createdAt: created(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const farms = pgTable("farms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  kind: farmKindEnum("kind").notNull().default("hatchery"),
  siteId: integer("site_id").references(() => sites.id),
});

export const tanks = pgTable("tanks", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").notNull().references(() => farms.id),
  code: text("code").notNull().unique(),
  /** Thể tích m³; cho phép trống (bể chỉ khai diện tích) — phải có ít nhất volume_m3 hoặc area_m2 (CHECK) */
  volumeM3: doublePrecision("volume_m3").default(20),
  /** Tên bể ghi trên giấy xác nhận cơ sở nuôi */
  nameOnCert: text("name_on_cert"),
  areaM2: doublePrecision("area_m2"),
  address: text("address"),
  /** Ba cột dưới chỉ được ghi qua thao tác nạp giấy (ticket 04), không qua sửa/import bể thường */
  identCode: text("ident_code"),
  registeredSpeciesId: integer("registered_species_id").references(() => species.id),
  certId: integer("cert_id").references(() => siteCertificates.id),
  status: tankStatusEnum("status").notNull().default("empty"),
  /** Loại đơn vị nuôi (TANK_KINDS ở src/server/declare/defs.ts); null = bể có trước E5-02, chưa khai */
  unitKind: text("unit_kind"),
  depthM: doublePrecision("depth_m"),
  system: text("system"),
  zoneId: integer("zone_id").references((): AnyPgColumn => zones.id),
  waterSource: text("water_source"),
  drainTo: text("drain_to"),
  mapPosition: text("map_position"),
  active: boolean("active").notNull().default(true),
}, (t) => [
  index("tanks_farm_idx").on(t.farmId),
  uniqueIndex("tanks_ident_code_uq").on(t.identCode).where(sql`${t.identCode} is not null`),
  check("tanks_measure_chk", sql`${t.volumeM3} is not null or ${t.areaM2} is not null`),
]);

export const species = pgTable("species", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  nameVi: text("name_vi").notNull(),
  nameEn: text("name_en").notNull(),
  /** Mã trong danh mục loài (Phụ lục IV Thông tư 16/2026/TT-BNNMT, bản đọc chưa có số/ngày ban hành); null = loài chưa gắn danh mục */
  catalogCode: text("catalog_code").unique(),
  scientificName: text("scientific_name"),
  standardSurvival: doublePrecision("standard_survival").notNull().default(0.6),
  harvestMinStageSeq: integer("harvest_min_stage_seq").notNull().default(1),
  pcrValidDays: integer("pcr_valid_days").notNull().default(3),
  /** Bản chiếu của các bệnh đã duyệt (bảng diseases); chỉ ghi khi duyệt khai báo bệnh */
  requiredDiseases: text("required_diseases").array().notNull().default(sql`'{}'::text[]`),
  active: boolean("active").notNull().default(true),
});

/** Chuỗi giai đoạn theo loài; feedTimes/waterTimes = lịch mẫu "HH:MM" cho NV15 */
export const stages = pgTable("stages", {
  id: serial("id").primaryKey(),
  speciesId: integer("species_id").notNull().references(() => species.id),
  seq: integer("seq").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  days: integer("days").notNull().default(1),
  feedTimes: text("feed_times").array().notNull().default(sql`'{}'::text[]`),
  waterTimes: text("water_times").array().notNull().default(sql`'{}'::text[]`),
  lossLimitPct: doublePrecision("loss_limit_pct").notNull().default(10),
}, (t) => [uniqueIndex("stages_species_seq").on(t.speciesId, t.seq)]);

export const waterThresholds = pgTable("water_thresholds", {
  id: serial("id").primaryKey(),
  stageId: integer("stage_id").notNull().references(() => stages.id),
  param: text("param").notNull(), // ph | temp | salinity | do
  min: doublePrecision("min").notNull(),
  max: doublePrecision("max").notNull(),
}, (t) => [uniqueIndex("thr_stage_param").on(t.stageId, t.param)]);

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  unit: text("unit").notNull(),
  group: text("group").notNull().default("feed"), // feed | chemical | drug | probiotic | other
  banned: boolean("banned").notNull().default(false),
  minStock: doublePrecision("min_stock").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const warehouses = pgTable("warehouses", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  farmId: integer("farm_id").references(() => farms.id), // null = kho tổng
  address: text("address"),
  active: boolean("active").notNull().default(true),
});

// ───────── Người dùng & quyền (R1)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  empCode: text("emp_code").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull(),
  active: boolean("active").notNull().default(true),
  /** Tài khoản gắn vào hồ sơ nhân viên, tối đa một tài khoản mỗi nhân viên (AC-52) */
  employeeId: integer("employee_id").unique().references((): AnyPgColumn => employees.id),
  createdAt: created(),
});

export const userFarms = pgTable("user_farms", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  farmId: integer("farm_id").notNull().references(() => farms.id),
}, (t) => [primaryKey({ columns: [t.userId, t.farmId] })]);

export const tankWorkers = pgTable("tank_workers", {
  tankId: integer("tank_id").notNull().references(() => tanks.id),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.tankId, t.userId] })]);

// ───────── Sản xuất
export const broodstocks = pgTable("broodstocks", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  farmId: integer("farm_id").notNull().references(() => farms.id),
  tankId: integer("tank_id").references(() => tanks.id),
  speciesId: integer("species_id").notNull().references(() => species.id),
  source: text("source").notNull(),
  origin: text("origin").notNull().default(""),
  line: text("line").notNull().default(""),
  males: integer("males").notNull(),
  females: integer("females").notNull(),
  quarantineDoc: text("quarantine_doc").notNull().default(""),
  status: text("status").notNull().default("quarantine"), // quarantine | ready | culled
  receivedAt: ts("received_at").notNull().defaultNow(),
});

export const spawnBatches = pgTable("spawn_batches", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  broodstockId: integer("broodstock_id").notNull().references(() => broodstocks.id),
  spawnedAt: ts("spawned_at").notNull().defaultNow(),
  femalesSpawned: integer("females_spawned").notNull(),
  nauplius: integer("nauplius").notNull(),
  remaining: integer("remaining").notNull(),
  status: text("status").notNull().default("open"), // open | used | cancelled
  cancelReason: text("cancel_reason"),
});

export const lots = pgTable("lots", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  farmId: integer("farm_id").notNull().references(() => farms.id),
  tankId: integer("tank_id").notNull().references(() => tanks.id),
  speciesId: integer("species_id").notNull().references(() => species.id),
  batchId: integer("batch_id").references(() => spawnBatches.id),
  parentLotIds: integer("parent_lot_ids").array().notNull().default(sql`'{}'::int[]`),
  stageId: integer("stage_id").notNull().references(() => stages.id),
  stageStartedAt: ts("stage_started_at").notNull().defaultNow(),
  stockedAt: ts("stocked_at").notNull().defaultNow(),
  stockedQty: integer("stocked_qty").notNull(),
  estimatedQty: integer("estimated_qty").notNull(),
  expectedHarvestAt: date("expected_harvest_at", { mode: "string" }),
  status: text("status").notNull().default("rearing"), // rearing | harvested | cancelled
  costTotal: doublePrecision("cost_total").notNull().default(0),
  closedAt: ts("closed_at"),
  /** Quy trình và phiên bản lúc mở lô (AC-34) */
  processId: integer("process_id").references((): AnyPgColumn => processes.id),
  processVersion: integer("process_version"),
}, (t) => [
  index("lots_farm_idx").on(t.farmId),
  // R4: tối đa 1 lô đang ương mỗi bể
  uniqueIndex("lots_one_rearing_per_tank").on(t.tankId).where(sql`status = 'rearing'`),
]);

/** Nhật ký bể (NV4). id do máy khách sinh → đồng bộ idempotent (R8) */
export const logs = pgTable("logs", {
  id: uuid("id").primaryKey(),
  lotId: integer("lot_id").notNull().references(() => lots.id),
  tankId: integer("tank_id").notNull().references(() => tanks.id),
  userId: integer("user_id").notNull().references(() => users.id),
  kind: text("kind").notNull(), // feed | water | loss | stage | note
  recordedAt: ts("recorded_at").notNull(),
  syncedAt: ts("synced_at").notNull().defaultNow(),
  suspectTime: boolean("suspect_time").notNull().default(false),
  materialId: integer("material_id").references(() => materials.id),
  qty: doublePrecision("qty"),
  data: jsonb("data").$type<Record<string, number | string | null>>().notNull().default({}),
  taskId: integer("task_id"),
}, (t) => [index("logs_lot_idx").on(t.lotId, t.recordedAt)]);

export const labTests = pgTable("lab_tests", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  subjectType: text("subject_type").notNull(), // lot | broodstock
  subjectId: integer("subject_id").notNull(),
  kind: text("kind").notNull().default("pcr"), // pcr | micro | quality
  lab: text("lab").notNull().default("Lab nội bộ"),
  sampledAt: ts("sampled_at").notNull().defaultNow(),
  dueAt: ts("due_at").notNull(),
  status: text("status").notNull().default("pending"), // pending | final | void
  results: jsonb("results").$type<{ indicator: string; positive: boolean }[]>().notNull().default([]),
  finalizedAt: ts("finalized_at"),
  finalizedBy: integer("finalized_by").references(() => users.id),
  voidReason: text("void_reason"),
}, (t) => [index("lab_subject_idx").on(t.subjectType, t.subjectId)]);

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // water_out_of_range | test_positive | pcr_positive | loss_high | negative_stock | sample_overdue | request_overdue | plan_pending | count_pending
  severity: text("severity").notNull().default("warn"), // warn | bad
  farmId: integer("farm_id").references(() => farms.id),
  lotId: integer("lot_id").references(() => lots.id),
  tankId: integer("tank_id").references(() => tanks.id),
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  status: text("status").notNull().default("open"), // open | ack | closed
  escalated: boolean("escalated").notNull().default(false),
  dedupeKey: text("dedupe_key"),
  createdAt: created(),
  ackAt: ts("ack_at"),
  ackBy: integer("ack_by").references(() => users.id),
}, (t) => [uniqueIndex("alerts_dedupe").on(t.dedupeKey).where(sql`status <> 'closed'`)]);

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  alertId: integer("alert_id").references(() => alerts.id),
  title: text("title").notNull(),
  readAt: ts("read_at"),
  createdAt: created(),
}, (t) => [index("notif_user_idx").on(t.userId)]);

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  lotId: integer("lot_id").notNull().references(() => lots.id),
  alertId: integer("alert_id").references(() => alerts.id),
  cause: text("cause").notNull(), // water | pcr_positive | loss
  status: text("status").notNull().default("open"), // open | resolved
  action: text("action"), // monitor | treat | cull
  note: text("note"),
  createdAt: created(),
  resolvedAt: ts("resolved_at"),
  resolvedBy: integer("resolved_by").references(() => users.id),
});

export const finishedLots = pgTable("finished_lots", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  qrToken: text("qr_token").notNull().unique(),
  sourceLotIds: integer("source_lot_ids").array().notNull(),
  qty: integer("qty").notNull(),
  stageCode: text("stage_code").notNull(),
  survivalRate: doublePrecision("survival_rate").notNull(),
  harvestedAt: ts("harvested_at").notNull().defaultNow(),
  harvestedBy: integer("harvested_by").references(() => users.id),
  pcrTestId: integer("pcr_test_id").references(() => labTests.id),
});

// ───────── Kho
export const stockLots = pgTable("stock_lots", {
  id: serial("id").primaryKey(),
  warehouseId: integer("warehouse_id").notNull().references(() => warehouses.id),
  materialId: integer("material_id").notNull().references(() => materials.id),
  supplierLot: text("supplier_lot").notNull().default(""),
  expiry: date("expiry", { mode: "string" }),
  qtyRemaining: doublePrecision("qty_remaining").notNull(),
  unitCost: doublePrecision("unit_cost").notNull().default(0),
}, (t) => [index("stock_lots_wh_mat").on(t.warehouseId, t.materialId)]);

/** Mọi biến động kho (R8). ref_key duy nhất cho tiêu hao theo nhật ký → idempotent */
export const stockTx = pgTable("stock_tx", {
  id: serial("id").primaryKey(),
  warehouseId: integer("warehouse_id").notNull().references(() => warehouses.id),
  materialId: integer("material_id").notNull().references(() => materials.id),
  stockLotId: integer("stock_lot_id").references(() => stockLots.id),
  qty: doublePrecision("qty").notNull(),
  unitCost: doublePrecision("unit_cost").notNull().default(0),
  type: text("type").notNull(), // receipt | issue_out | issue_in | consume | adjust
  refKey: text("ref_key"),
  lotId: integer("lot_id").references(() => lots.id),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: created(),
}, (t) => [
  index("stock_tx_wh_mat").on(t.warehouseId, t.materialId),
  uniqueIndex("stock_tx_ref").on(t.refKey, t.materialId),
]);

export const receipts = pgTable("receipts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  warehouseId: integer("warehouse_id").notNull().references(() => warehouses.id),
  supplier: text("supplier").notNull(),
  supplierId: integer("supplier_id").references((): AnyPgColumn => suppliers.id),
  docNo: text("doc_no").notNull().default(""),
  status: text("status").notNull().default("final"), // final | void
  createdBy: integer("created_by").references(() => users.id),
  createdAt: created(),
});

export const receiptLines = pgTable("receipt_lines", {
  id: serial("id").primaryKey(),
  receiptId: integer("receipt_id").notNull().references(() => receipts.id, { onDelete: "cascade" }),
  materialId: integer("material_id").notNull().references(() => materials.id),
  qty: doublePrecision("qty").notNull(),
  unitCost: doublePrecision("unit_cost").notNull(),
  supplierLot: text("supplier_lot").notNull().default(""),
  expiry: date("expiry", { mode: "string" }),
});

export const requests = pgTable("requests", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  farmId: integer("farm_id").notNull().references(() => farms.id),
  status: text("status").notNull().default("pending"), // pending | partial | fulfilled | rejected | cancelled
  note: text("note").notNull().default(""),
  rejectReason: text("reject_reason"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: created(),
  closedAt: ts("closed_at"),
});

export const requestLines = pgTable("request_lines", {
  id: serial("id").primaryKey(),
  requestId: integer("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
  materialId: integer("material_id").notNull().references(() => materials.id),
  qty: doublePrecision("qty").notNull(),
  issued: doublePrecision("issued").notNull().default(0),
});

export const stockCounts = pgTable("stock_counts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  warehouseId: integer("warehouse_id").notNull().references(() => warehouses.id),
  status: text("status").notNull().default("counting"), // counting | pending_approval | approved
  createdBy: integer("created_by").references(() => users.id),
  createdAt: created(),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: ts("approved_at"),
  note: text("note"),
});

export const stockCountLines = pgTable("stock_count_lines", {
  id: serial("id").primaryKey(),
  countId: integer("count_id").notNull().references(() => stockCounts.id, { onDelete: "cascade" }),
  materialId: integer("material_id").notNull().references(() => materials.id),
  bookQty: doublePrecision("book_qty").notNull(),
  actualQty: doublePrecision("actual_qty"),
  unitCost: doublePrecision("unit_cost").notNull().default(0),
});

// ───────── Kế hoạch & việc (NV14, NV15)
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").notNull().references(() => farms.id),
  month: text("month").notNull(), // YYYY-MM
  version: integer("version").notNull().default(1),
  status: text("status").notNull().default("draft"), // draft | pending | approved | returned | superseded
  returnReason: text("return_reason"),
  submittedAt: ts("submitted_at"),
  approvedAt: ts("approved_at"),
  approvedBy: integer("approved_by").references(() => users.id),
  createdBy: integer("created_by").references(() => users.id),
}, (t) => [uniqueIndex("plans_farm_month_version").on(t.farmId, t.month, t.version)]);

export const planLines = pgTable("plan_lines", {
  id: serial("id").primaryKey(),
  planId: integer("plan_id").notNull().references(() => plans.id, { onDelete: "cascade" }),
  tankId: integer("tank_id").notNull().references(() => tanks.id),
  stockDate: date("stock_date", { mode: "string" }).notNull(),
  stockQty: integer("stock_qty").notNull(),
  harvestDate: date("harvest_date", { mode: "string" }).notNull(),
  harvestQty: integer("harvest_qty").notNull(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  lotId: integer("lot_id").notNull().references(() => lots.id),
  tankId: integer("tank_id").notNull().references(() => tanks.id),
  day: date("day", { mode: "string" }).notNull(),
  slot: text("slot").notNull(), // HH:MM
  kind: text("kind").notNull(), // feed | water | custom
  /** Chỉ tiêu cần đo (AC-35); rỗng = việc theo lịch mẫu của giai đoạn */
  param: text("param").notNull().default(""),
  title: text("title").notNull(),
  source: text("source").notNull().default("auto"), // auto | manual
  assigneeId: integer("assignee_id").references(() => users.id),
  status: text("status").notNull().default("pending"), // pending | done | cancelled
  doneAt: ts("done_at"),
  createdBy: integer("created_by").references(() => users.id),
}, (t) => [
  index("tasks_day_idx").on(t.day),
  // R12: việc tự sinh không trùng
  uniqueIndex("tasks_auto_unique").on(t.lotId, t.kind, t.param, t.day, t.slot).where(sql`source = 'auto'`),
]);

export const RLS_TABLES = [
  "farms", "tanks", "species", "stages", "water_thresholds", "materials", "warehouses", "users", "user_farms",
  "tank_workers", "broodstocks", "spawn_batches", "lots", "logs", "lab_tests", "alerts", "notifications",
  "incidents", "finished_lots", "stock_lots", "stock_tx", "receipts", "receipt_lines", "requests",
  "request_lines", "stock_counts", "stock_count_lines", "plans", "plan_lines", "tasks",
] as const;

/** Nhật ký thay đổi của mọi khai báo (ADR 0002): ai, làm gì, trên đối tượng nào, trước/sau, lúc nào. Chỉ thêm, không sửa/xoá. */
export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  actorId: integer("actor_id").notNull().references(() => users.id),
  action: text("action").notNull(), // create | update | delete
  entity: text("entity").notNull(), // vd "site"
  entityId: text("entity_id").notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  at: created(),
}, (t) => [index("audit_log_entity_idx").on(t.entity, t.entityId)]);

/**
 * Cài đặt hệ thống dạng khoá–giá trị (đăng nhập nhanh, ticket 01): mỗi khoá một hàng; CHƯA có hàng = dùng mặc định của khoá đó.
 * nợ: chỉ phục vụ một cờ boolean, chưa có khung cài đặt tổng quát; thêm khoá thứ hai thì tách kiểu giá trị theo khoá ở src/server/settings.ts.
 */
export const systemSettings = pgTable("system_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: integer("updated_by").notNull().references(() => users.id),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

/**
 * Giấy xác nhận cơ sở nuôi (E5-02): gắn với cơ sở; các bể thuộc giấy qua tanks.cert_id.
 * status: active (hiệu lực, mặc định) | superseded (đã bị giấy khác thay — ticket 06 ghi, replaces_cert_id nằm ở giấy MỚI trỏ về giấy cũ).
 */
export const siteCertificates = pgTable("site_certificates", {
  id: serial("id").primaryKey(),
  siteId: integer("site_id").notNull().references(() => sites.id),
  certNo: text("cert_no").notNull(),
  issueNo: integer("issue_no").notNull().default(1),
  issuedOn: date("issued_on", { mode: "string" }).notNull(),
  issuer: text("issuer").notNull(),
  status: text("status").notNull().default("active"),
  replacesCertId: integer("replaces_cert_id").references((): AnyPgColumn => siteCertificates.id),
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: created(),
}, (t) => [
  uniqueIndex("site_certificates_no_issuer_uq").on(t.certNo, t.issuer),
  index("site_certificates_site_idx").on(t.siteId),
  check("site_certificates_status_chk", sql`${t.status} in ('active', 'superseded')`),
]);

// ───────── Khai báo (E5-02..08, ADR 0002, ADR 0008)
const active = () => boolean("active").notNull().default(true);
const intArray = (name: string) => integer(name).array().notNull().default(sql`'{}'::int[]`);

export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  baseUnitId: integer("base_unit_id").references((): AnyPgColumn => units.id),
  /** 1 đơn vị này = factor × đơn vị gốc */
  factor: doublePrecision("factor"),
  active: active(),
});

export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  taxId: text("tax_id"),
  contact: text("contact"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  active: active(),
});

export const materialNorms = pgTable("material_norms", {
  id: serial("id").primaryKey(),
  stageId: integer("stage_id").notNull().references(() => stages.id),
  materialId: integer("material_id").notNull().references(() => materials.id),
  /** Lượng cho 1 triệu con mỗi ngày (AC-42) */
  qtyPerMillionDay: doublePrecision("qty_per_million_day").notNull(),
  note: text("note"),
  active: active(),
}, (t) => [uniqueIndex("material_norms_uq").on(t.stageId, t.materialId)]);

export const careParams = pgTable("care_params", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // chữ thường, là khoá trong logs.data và water_thresholds.param
  name: text("name").notNull(),
  unit: text("unit"),
  /** Giới hạn vật lý: ngoài khoảng này là nhập sai, không phải vượt ngưỡng */
  hardMin: doublePrecision("hard_min").notNull().default(0),
  hardMax: doublePrecision("hard_max").notNull(),
  seq: integer("seq").notNull().default(100),
  active: active(),
});

export const paramFrequencies = pgTable("param_frequencies", {
  id: serial("id").primaryKey(),
  paramId: integer("param_id").notNull().references(() => careParams.id),
  unitKind: text("unit_kind").notNull(),
  everyDays: integer("every_days").notNull().default(1),
  times: text("times").array().notNull(),
  active: active(),
}, (t) => [uniqueIndex("param_frequencies_uq").on(t.paramId, t.unitKind)]);

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  active: active(),
});

export const positions = pgTable("positions", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  departmentId: integer("department_id").references(() => departments.id),
  active: active(),
});

export const shifts = pgTable("shifts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  farmId: integer("farm_id").notNull().references(() => farms.id),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  leadEmployeeId: integer("lead_employee_id").references((): AnyPgColumn => employees.id),
  active: active(),
});

export const employees = pgTable("employees", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  departmentId: integer("department_id").references(() => departments.id),
  positionId: integer("position_id").references(() => positions.id),
  siteId: integer("site_id").references(() => sites.id),
  farmId: integer("farm_id").references(() => farms.id),
  shiftId: integer("shift_id").references(() => shifts.id),
  phone: text("phone"),
  email: text("email"),
  active: active(),
});

export const diseases = pgTable("diseases", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // cũng là tên chỉ tiêu trên phiếu xét nghiệm
  name: text("name").notNull(),
  method: text("method"),
  sampleType: text("sample_type"),
  /** Loài bắt buộc xét nghiệm bệnh này */
  speciesIds: intArray("species_ids"),
  active: active(),
  version: integer("version").notNull().default(1),
});

export const zones = pgTable("zones", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  farmId: integer("farm_id").references(() => farms.id),
  /** Mức an toàn: 1 thấp nhất (R17) */
  level: integer("level").notNull(),
  checkpoints: text("checkpoints"),
  active: active(),
  version: integer("version").notNull().default(1),
});

export const disinfections = pgTable("disinfections", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  materialId: integer("material_id").references(() => materials.id),
  target: text("target").notNull(),
  concentration: text("concentration"),
  contactMinutes: integer("contact_minutes"),
  steps: text("steps").notNull(),
  active: active(),
  version: integer("version").notNull().default(1),
});

export const equipment = pgTable("equipment", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").notNull(),
  farmId: integer("farm_id").references(() => farms.id),
  tankId: integer("tank_id").references(() => tanks.id),
  serial: text("serial"),
  boughtOn: date("bought_on", { mode: "string" }),
  maintainEveryDays: integer("maintain_every_days"),
  lastMaintainedOn: date("last_maintained_on", { mode: "string" }),
  status: text("status").notNull().default("ok"), // ok | repair | broken
  active: active(),
});

export type ProcessStep = {
  code: string; name: string; input: string | null; output: string | null;
  evidence: "none" | "pcr_negative" | "document"; validDays: number | null;
};
export const processes = pgTable("processes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  speciesId: integer("species_id").notNull().references(() => species.id),
  steps: jsonb("steps").$type<ProcessStep[]>().notNull(),
  active: active(),
  version: integer("version").notNull().default(1),
});

/** Bước quy trình đã hoàn tất của lô (R18) */
export const lotSteps = pgTable("lot_steps", {
  lotId: integer("lot_id").notNull().references(() => lots.id),
  stepCode: text("step_code").notNull(),
  evidence: text("evidence"),
  testId: integer("test_id").references(() => labTests.id),
  doneBy: integer("done_by").notNull().references(() => users.id),
  doneAt: ts("done_at").notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.lotId, t.stepCode] })]);

/** Lịch sử chuyển bể: dòng nhật ký ghi lúc mất mạng tìm đúng lô theo giờ ghi */
export const lotMoves = pgTable("lot_moves", {
  id: serial("id").primaryKey(),
  lotId: integer("lot_id").notNull().references(() => lots.id),
  fromTankId: integer("from_tank_id").notNull().references(() => tanks.id),
  toTankId: integer("to_tank_id").notNull().references(() => tanks.id),
  movedBy: integer("moved_by").notNull().references(() => users.id),
  movedAt: ts("moved_at").notNull().defaultNow(),
}, (t) => [index("lot_moves_from_idx").on(t.fromTankId, t.movedAt)]);

export type WorkflowLevel = { primaryId: number; backupId: number | null; minValue: number | null };
/** Khai báo nghiệp vụ (NV0f). mode: default = duyệt theo vai trò như trước, levels = theo cấp khai, none = không cần duyệt */
export const workflows = pgTable("workflows", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(), // declaration | plan | count | receipt | request
  mode: text("mode").notNull().default("default"),
  levels: jsonb("levels").$type<WorkflowLevel[]>().notNull().default([]),
  /** vd "PN-{YYMM}-{####}"; null = mã ngẫu nhiên như trước */
  numbering: text("numbering"),
});

/** Số đã cấp theo từng tiền tố đã điền ngày; chỉ tăng (R23) */
export const docCounters = pgTable("doc_counters", {
  key: text("key").primaryKey(),
  last: integer("last").notNull(),
});

/** Cấp duyệt chụp lại lúc gửi (R22): theo nhân viên cụ thể hoặc theo vai trò mặc định */
export type ApprovalLevel = { employeeIds: number[] } | { roles: string[] };
export const approvals = pgTable("approvals", {
  id: serial("id").primaryKey(),
  workflowKey: text("workflow_key").notNull(),
  docId: integer("doc_id").notNull(),
  levels: jsonb("levels").$type<ApprovalLevel[]>().notNull(),
  currentLevel: integer("current_level").notNull().default(1),
  status: text("status").notNull().default("pending"), // pending | approved | returned
  /** R21: cả người lập chứng từ lẫn người bấm gửi đều không được duyệt */
  createdBy: integer("created_by").references(() => users.id),
  submittedBy: integer("submitted_by").references(() => users.id),
  createdAt: created(),
}, (t) => [uniqueIndex("approvals_one_pending").on(t.workflowKey, t.docId).where(sql`status = 'pending'`)]);

export const approvalSteps = pgTable("approval_steps", {
  id: serial("id").primaryKey(),
  approvalId: integer("approval_id").notNull().references(() => approvals.id),
  level: integer("level").notNull(),
  approverId: integer("approver_id").notNull().references(() => users.id),
  decision: text("decision").notNull(), // approve | return
  reason: text("reason"),
  at: created(),
});

/** Bản nháp và lịch sử phiên bản của khai báo cần duyệt (R13): before → payload; entity_id trống khi là mục mới chưa duyệt */
export const declarationRevisions = pgTable("declaration_revisions", {
  id: serial("id").primaryKey(),
  entity: text("entity").notNull(),
  entityId: integer("entity_id"),
  version: integer("version").notNull(),
  label: text("label").notNull(),
  before: jsonb("before").$type<Record<string, unknown> | null>(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  reason: text("reason"),
  status: text("status").notNull().default("pending"), // pending | approved | returned
  returnReason: text("return_reason"),
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: created(),
  decidedAt: ts("decided_at"),
}, (t) => [
  index("declaration_revisions_entity_idx").on(t.entity, t.entityId),
  uniqueIndex("declaration_revisions_one_pending").on(t.entity, t.entityId).where(sql`status = 'pending'`),
]);
