-- E5-02..08: bảng cho mọi trang khai báo, duyệt nhiều cấp, phiên bản khai báo, đánh số chứng từ (ADR 0002, ADR 0008).
-- Chỉ thêm bảng/cột (YELLOW); chỉ mục tasks_auto_unique tạo lại có thêm cột param, dữ liệu tasks không đổi. Bảng mới BẬT RLS.
-- Down: DROP các bảng tạo ở đây + các cột thêm ở đây, tạo lại tasks_auto_unique (lot_id, kind, day, slot). Mất dữ liệu đã khai: việc RED, cần xác nhận.
CREATE TABLE "approval_steps" (
	"id" serial PRIMARY KEY NOT NULL,
	"approval_id" integer NOT NULL,
	"level" integer NOT NULL,
	"approver_id" integer NOT NULL,
	"decision" text NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approvals" (
	"id" serial PRIMARY KEY NOT NULL,
	"workflow_key" text NOT NULL,
	"doc_id" integer NOT NULL,
	"levels" jsonb NOT NULL,
	"current_level" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_by" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "care_params" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"unit" text,
	"hard_min" double precision DEFAULT 0 NOT NULL,
	"hard_max" double precision NOT NULL,
	"seq" integer DEFAULT 100 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "care_params_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "declaration_revisions" (
	"id" serial PRIMARY KEY NOT NULL,
	"entity" text NOT NULL,
	"entity_id" integer,
	"version" integer NOT NULL,
	"label" text NOT NULL,
	"before" jsonb,
	"payload" jsonb NOT NULL,
	"reason" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"return_reason" text,
	"created_by" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "departments_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "diseases" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"method" text,
	"sample_type" text,
	"species_ids" integer[] DEFAULT '{}'::int[] NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "diseases_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "disinfections" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"material_id" integer,
	"target" text NOT NULL,
	"concentration" text,
	"contact_minutes" integer,
	"steps" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "disinfections_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "doc_counters" (
	"key" text PRIMARY KEY NOT NULL,
	"last" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "employees" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"department_id" integer,
	"position_id" integer,
	"site_id" integer,
	"farm_id" integer,
	"shift_id" integer,
	"phone" text,
	"email" text,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "employees_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "equipment" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"farm_id" integer,
	"tank_id" integer,
	"serial" text,
	"bought_on" date,
	"maintain_every_days" integer,
	"last_maintained_on" date,
	"status" text DEFAULT 'ok' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "equipment_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "lot_steps" (
	"lot_id" integer NOT NULL,
	"step_code" text NOT NULL,
	"evidence" text,
	"test_id" integer,
	"done_by" integer NOT NULL,
	"done_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lot_steps_lot_id_step_code_pk" PRIMARY KEY("lot_id","step_code")
);
--> statement-breakpoint
CREATE TABLE "material_norms" (
	"id" serial PRIMARY KEY NOT NULL,
	"stage_id" integer NOT NULL,
	"material_id" integer NOT NULL,
	"qty_per_million_day" double precision NOT NULL,
	"note" text,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "param_frequencies" (
	"id" serial PRIMARY KEY NOT NULL,
	"param_id" integer NOT NULL,
	"unit_kind" text NOT NULL,
	"every_days" integer DEFAULT 1 NOT NULL,
	"times" text[] NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "positions" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"department_id" integer,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "positions_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "processes" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"species_id" integer NOT NULL,
	"steps" jsonb NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "processes_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "shifts" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"farm_id" integer NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"lead_employee_id" integer,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "shifts_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "suppliers" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"tax_id" text,
	"contact" text,
	"phone" text,
	"email" text,
	"address" text,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "suppliers_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "units" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"base_unit_id" integer,
	"factor" double precision,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "units_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "workflows" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"mode" text DEFAULT 'default' NOT NULL,
	"levels" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"numbering" text,
	CONSTRAINT "workflows_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "zones" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"farm_id" integer,
	"level" integer NOT NULL,
	"checkpoints" text,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "zones_code_unique" UNIQUE("code")
);
--> statement-breakpoint
DROP INDEX "tasks_auto_unique";--> statement-breakpoint
ALTER TABLE "lots" ADD COLUMN "process_id" integer;--> statement-breakpoint
ALTER TABLE "lots" ADD COLUMN "process_version" integer;--> statement-breakpoint
ALTER TABLE "materials" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "receipts" ADD COLUMN "supplier_id" integer;--> statement-breakpoint
ALTER TABLE "species" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "unit_kind" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "depth_m" double precision;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "system" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "zone_id" integer;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "water_source" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "drain_to" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "map_position" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "param" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "employee_id" integer;--> statement-breakpoint
ALTER TABLE "warehouses" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "warehouses" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "approval_steps" ADD CONSTRAINT "approval_steps_approval_id_approvals_id_fk" FOREIGN KEY ("approval_id") REFERENCES "public"."approvals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approval_steps" ADD CONSTRAINT "approval_steps_approver_id_users_id_fk" FOREIGN KEY ("approver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "declaration_revisions" ADD CONSTRAINT "declaration_revisions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "disinfections" ADD CONSTRAINT "disinfections_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_position_id_positions_id_fk" FOREIGN KEY ("position_id") REFERENCES "public"."positions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_shift_id_shifts_id_fk" FOREIGN KEY ("shift_id") REFERENCES "public"."shifts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_tank_id_tanks_id_fk" FOREIGN KEY ("tank_id") REFERENCES "public"."tanks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_steps" ADD CONSTRAINT "lot_steps_lot_id_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "public"."lots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_steps" ADD CONSTRAINT "lot_steps_test_id_lab_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."lab_tests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_steps" ADD CONSTRAINT "lot_steps_done_by_users_id_fk" FOREIGN KEY ("done_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_norms" ADD CONSTRAINT "material_norms_stage_id_stages_id_fk" FOREIGN KEY ("stage_id") REFERENCES "public"."stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_norms" ADD CONSTRAINT "material_norms_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "param_frequencies" ADD CONSTRAINT "param_frequencies_param_id_care_params_id_fk" FOREIGN KEY ("param_id") REFERENCES "public"."care_params"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "positions" ADD CONSTRAINT "positions_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "processes" ADD CONSTRAINT "processes_species_id_species_id_fk" FOREIGN KEY ("species_id") REFERENCES "public"."species"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_lead_employee_id_employees_id_fk" FOREIGN KEY ("lead_employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "units" ADD CONSTRAINT "units_base_unit_id_units_id_fk" FOREIGN KEY ("base_unit_id") REFERENCES "public"."units"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zones" ADD CONSTRAINT "zones_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "approvals_one_pending" ON "approvals" USING btree ("workflow_key","doc_id") WHERE status = 'pending';--> statement-breakpoint
CREATE INDEX "declaration_revisions_entity_idx" ON "declaration_revisions" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "declaration_revisions_one_pending" ON "declaration_revisions" USING btree ("entity","entity_id") WHERE status = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "material_norms_uq" ON "material_norms" USING btree ("stage_id","material_id");--> statement-breakpoint
CREATE UNIQUE INDEX "param_frequencies_uq" ON "param_frequencies" USING btree ("param_id","unit_kind");--> statement-breakpoint
ALTER TABLE "lots" ADD CONSTRAINT "lots_process_id_processes_id_fk" FOREIGN KEY ("process_id") REFERENCES "public"."processes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "receipts" ADD CONSTRAINT "receipts_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tanks" ADD CONSTRAINT "tanks_zone_id_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "public"."zones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "tasks_auto_unique" ON "tasks" USING btree ("lot_id","kind","param","day","slot") WHERE source = 'auto';--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_employee_id_unique" UNIQUE("employee_id");--> statement-breakpoint
ALTER TABLE "approval_steps" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "approvals" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "care_params" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "declaration_revisions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "departments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "diseases" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "disinfections" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "doc_counters" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "employees" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "equipment" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "lot_steps" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "material_norms" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "param_frequencies" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "positions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "processes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "shifts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "suppliers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "units" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "workflows" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "zones" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "lot_moves" (
	"id" serial PRIMARY KEY NOT NULL,
	"lot_id" integer NOT NULL,
	"from_tank_id" integer NOT NULL,
	"to_tank_id" integer NOT NULL,
	"moved_by" integer NOT NULL,
	"moved_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "approvals" ADD COLUMN "submitted_by" integer;--> statement-breakpoint
ALTER TABLE "lot_moves" ADD CONSTRAINT "lot_moves_lot_id_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "public"."lots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_moves" ADD CONSTRAINT "lot_moves_from_tank_id_tanks_id_fk" FOREIGN KEY ("from_tank_id") REFERENCES "public"."tanks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_moves" ADD CONSTRAINT "lot_moves_to_tank_id_tanks_id_fk" FOREIGN KEY ("to_tank_id") REFERENCES "public"."tanks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_moves" ADD CONSTRAINT "lot_moves_moved_by_users_id_fk" FOREIGN KEY ("moved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lot_moves_from_idx" ON "lot_moves" USING btree ("from_tank_id","moved_at");--> statement-breakpoint
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lot_moves" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Bốn chỉ tiêu nước vốn nằm cứng trong code, giữ nguyên giới hạn đo
INSERT INTO "care_params" ("code","name","unit","hard_min","hard_max","seq") VALUES
  ('ph','pH',NULL,0,14,1),('temp','Nhiệt độ','°C',0,45,2),('salinity','Độ mặn','‰',0,60,3),('do','DO','mg/L',0,30,4);
--> statement-breakpoint
INSERT INTO "workflows" ("key") VALUES ('declaration'),('plan'),('count'),('receipt'),('request');
--> statement-breakpoint
-- Chép từ dữ liệu đang có sang bảng mới; cột cũ giữ nguyên
INSERT INTO "units" ("code","name") SELECT DISTINCT "unit","unit" FROM "materials";
--> statement-breakpoint
INSERT INTO "diseases" ("code","name","species_ids")
  SELECT d, d, array_agg(s."id" ORDER BY s."id") FROM "species" s, unnest(s."required_diseases") AS d GROUP BY d;
--> statement-breakpoint
-- Chứng từ đang chờ duyệt từ trước: mở bản duyệt theo vai trò mặc định để hiện ở trang Chờ duyệt
INSERT INTO "approvals" ("workflow_key","doc_id","levels","created_by")
  SELECT 'plan', "id", '[{"roles":["director"]}]'::jsonb, "created_by" FROM "plans" WHERE "status" = 'pending'
  UNION ALL SELECT 'count', "id", '[{"roles":["farm_lead","director"]}]'::jsonb, "created_by" FROM "stock_counts" WHERE "status" = 'pending_approval';
