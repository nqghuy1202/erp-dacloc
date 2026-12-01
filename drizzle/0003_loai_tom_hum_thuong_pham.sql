-- E5-02 (spec giấy xác nhận cơ sở nuôi): loại trại "nuôi thương phẩm" + mã danh mục/tên khoa học của loài. Additive.
-- Down: ALTER TABLE "species" DROP CONSTRAINT "species_catalog_code_unique"; ALTER TABLE "species" DROP COLUMN "scientific_name", DROP COLUMN "catalog_code";
--   Giá trị enum không xoá được: chỉ làm khi không còn farms.kind = 'grow_out', rồi dựng lại kiểu như ghi ở 0002_roles_khai_bao.sql
--   (CREATE TYPE farm_kind_old AS ENUM ('broodstock','hatchery'); ALTER TABLE farms ALTER COLUMN kind DROP DEFAULT; ... TYPE farm_kind_old USING kind::text::farm_kind_old; SET DEFAULT 'hatchery'; DROP TYPE farm_kind; RENAME).
ALTER TYPE "public"."farm_kind" ADD VALUE 'grow_out';--> statement-breakpoint
ALTER TABLE "species" ADD COLUMN "catalog_code" text;--> statement-breakpoint
ALTER TABLE "species" ADD COLUMN "scientific_name" text;--> statement-breakpoint
ALTER TABLE "species" ADD CONSTRAINT "species_catalog_code_unique" UNIQUE("catalog_code");