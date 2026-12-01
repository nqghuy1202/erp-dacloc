-- E5-02 (spec giấy xác nhận cơ sở nuôi): bảng giấy xác nhận (cơ sở, số giấy + cơ quan cấp duy nhất, lần cấp, ngày cấp, trạng thái hiệu lực/đã bị thay thế, giấy bị thay thế, người tạo) và khoá ngoại tanks.cert_id. Additive; bảng mới BẬT RLS.
-- Down: ALTER TABLE "tanks" DROP CONSTRAINT "tanks_cert_id_site_certificates_id_fk"; UPDATE "tanks" SET "cert_id" = NULL; DROP TABLE "site_certificates";  (mất toàn bộ giấy đã nạp: việc RED, cần xác nhận)
CREATE TABLE "site_certificates" (
	"id" serial PRIMARY KEY NOT NULL,
	"site_id" integer NOT NULL,
	"cert_no" text NOT NULL,
	"issue_no" integer DEFAULT 1 NOT NULL,
	"issued_on" date NOT NULL,
	"issuer" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"replaces_cert_id" integer,
	"created_by" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "site_certificates_status_chk" CHECK ("site_certificates"."status" in ('active', 'superseded'))
);
--> statement-breakpoint
ALTER TABLE "site_certificates" ADD CONSTRAINT "site_certificates_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_certificates" ADD CONSTRAINT "site_certificates_replaces_cert_id_site_certificates_id_fk" FOREIGN KEY ("replaces_cert_id") REFERENCES "public"."site_certificates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_certificates" ADD CONSTRAINT "site_certificates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "site_certificates_no_issuer_uq" ON "site_certificates" USING btree ("cert_no","issuer");--> statement-breakpoint
CREATE INDEX "site_certificates_site_idx" ON "site_certificates" USING btree ("site_id");--> statement-breakpoint
ALTER TABLE "tanks" ADD CONSTRAINT "tanks_cert_id_site_certificates_id_fk" FOREIGN KEY ("cert_id") REFERENCES "public"."site_certificates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_certificates" ENABLE ROW LEVEL SECURITY;