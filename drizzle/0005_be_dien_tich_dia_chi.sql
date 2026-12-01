-- E5-02 (spec giấy xác nhận cơ sở nuôi): bể có tên trên giấy, diện tích, địa chỉ, mã số nhận diện (duy nhất khi có giá trị), đối tượng nuôi đăng ký, giấy đang cấp mã (chưa FK, ticket 04); thể tích hết bắt buộc nhưng CHECK đòi có thể tích hoặc diện tích. Additive (nới ràng buộc + cột cho phép trống).
-- Down: ALTER TABLE "tanks" DROP CONSTRAINT "tanks_measure_chk"; DROP INDEX "tanks_ident_code_uq"; ALTER TABLE "tanks" DROP CONSTRAINT "tanks_registered_species_id_species_id_fk";
--   ALTER TABLE "tanks" DROP COLUMN "cert_id", DROP COLUMN "registered_species_id", DROP COLUMN "ident_code", DROP COLUMN "address", DROP COLUMN "area_m2", DROP COLUMN "name_on_cert";
--   ALTER TABLE "tanks" ALTER COLUMN "volume_m3" SET NOT NULL;  (chỉ khi không còn bể volume_m3 trống: UPDATE "tanks" SET "volume_m3" = 20 WHERE "volume_m3" IS NULL; mất thông tin nên là việc RED, cần xác nhận)
ALTER TABLE "tanks" ALTER COLUMN "volume_m3" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "name_on_cert" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "area_m2" double precision;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "ident_code" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "registered_species_id" integer;--> statement-breakpoint
ALTER TABLE "tanks" ADD COLUMN "cert_id" integer;--> statement-breakpoint
ALTER TABLE "tanks" ADD CONSTRAINT "tanks_registered_species_id_species_id_fk" FOREIGN KEY ("registered_species_id") REFERENCES "public"."species"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "tanks_ident_code_uq" ON "tanks" USING btree ("ident_code") WHERE "tanks"."ident_code" is not null;--> statement-breakpoint
ALTER TABLE "tanks" ADD CONSTRAINT "tanks_measure_chk" CHECK ("tanks"."volume_m3" is not null or "tanks"."area_m2" is not null);