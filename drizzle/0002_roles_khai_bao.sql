-- E5-01 (ADR 0002, ba-spec R15): thêm vai trò U7 R&D, U8 Kỹ thuật, U9 Phụ trách ATSH. Additive, không đụng dữ liệu cũ.
-- Down (Postgres không xoá được giá trị enum): chỉ làm khi không còn users.role thuộc 3 giá trị này —
--   CREATE TYPE role_old AS ENUM ('worker','farm_lead','lab','storekeeper','director','admin');
--   ALTER TABLE users ALTER COLUMN role TYPE role_old USING role::text::role_old;
--   DROP TYPE role; ALTER TYPE role_old RENAME TO role;
ALTER TYPE "public"."role" ADD VALUE 'rnd';--> statement-breakpoint
ALTER TYPE "public"."role" ADD VALUE 'technical';--> statement-breakpoint
ALTER TYPE "public"."role" ADD VALUE 'biosecurity';
