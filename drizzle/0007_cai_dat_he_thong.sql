-- Đăng nhập nhanh ticket 01: bảng cài đặt hệ thống khoá–giá trị (mỗi khoá một hàng, người và lúc sửa gần nhất). Additive (YELLOW), KHÔNG chèn dữ liệu: chưa có hàng quick_login_enabled nghĩa là BẬT. Bảng mới BẬT RLS, không policy (ADR 0001).
-- Down: DROP TABLE "system_settings";  (mất giá trị cài đặt đã đặt, về mặc định; xoá hàng audit_log entity='system_setting' nếu muốn sạch hẳn)
CREATE TABLE "system_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "system_settings" ADD CONSTRAINT "system_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "system_settings" ENABLE ROW LEVEL SECURITY;
