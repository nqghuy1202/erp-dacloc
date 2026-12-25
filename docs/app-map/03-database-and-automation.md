# 03 — Database & automation

> Load khi: đổi schema, migration, RLS, cron/việc nền.
covers: src/lib/db, drizzle, scripts/migrate.mjs, scripts/seed.ts, src/app/api/cron
last_verified: 2026-12-25
ttl_days: 90

Nguồn schema: `src/lib/db/schema.ts` → `npm run db:generate` → `drizzle/NNNN_*.sql` → `npm run db:migrate`.

| Nhóm | Bảng | Ghi chú |
|---|---|---|
| Danh mục | farms, tanks, species, stages, water_thresholds, materials, warehouses | stages mang lịch mẫu cho ăn/đo nước (NV15); `0003_loai_tom_hum_thuong_pham.sql` (E5-02, additive): enum `farm_kind` thêm `grow_out`, `species.catalog_code` (duy nhất, cho phép trống) + `scientific_name`; cách down ghi trong file |
| Cơ sở & nhật ký | sites, audit_log | `0004_co_so_nhat_ky.sql` (E5-02, additive, bật RLS): `sites` (mã duy nhất, tên tổ chức, mã số DN, địa chỉ, điện thoại, email), `farms.site_id` cho phép trống (trại mẫu không bị ép gắn), `audit_log` chỉ thêm (ai, hành động, đối tượng, trước/sau jsonb, lúc nào) dùng chung cho mọi khai báo (ADR 0002); cách down ghi trong file |
| Cài đặt hệ thống | system_settings | `0007_cai_dat_he_thong.sql` (đăng nhập nhanh ticket 01, additive YELLOW, bật RLS, không policy, không chèn dữ liệu): khoá (PK) – giá trị jsonb – người sửa – lúc sửa gần nhất; mỗi khoá một hàng; chưa có hàng `quick_login_enabled` = BẬT. Down: `DROP TABLE "system_settings"` (ghi trong file) |
| Bể: số đo & địa chỉ | tanks | `0005_be_dien_tich_dia_chi.sql` (E5-02, additive): `volume_m3` hết NOT NULL, thêm `name_on_cert`, `area_m2`, `address`, `ident_code` (duy nhất khi có giá trị), `registered_species_id` (FK loài), `cert_id` (số nguyên trống; FK thêm ở 0006) và CHECK `tanks_measure_chk` (có thể tích hoặc diện tích); ba cột cuối chỉ ghi qua thao tác nạp giấy; cách down ghi trong file |
| Giấy xác nhận | site_certificates | `0006_giay_xac_nhan_co_so_nuoi.sql` (E5-02, additive, bật RLS): `site_certificates` (FK `sites`, số giấy + cơ quan cấp duy nhất, lần cấp, ngày cấp kiểu date, trạng thái `active`/`superseded` mặc định `active` có CHECK, `replaces_cert_id` FK tự tham chiếu cho phép trống, người tạo, lúc tạo) và FK `tanks.cert_id` → giấy; chỉ ghi qua `importCertificate` (src/server/certificates.ts); cách down ghi trong file |
| Người dùng | users, user_farms, tank_workers | quyền theo trại (R1), bể giao công nhân; enum `role` thêm `rnd`, `technical`, `biosecurity` ở `0002_roles_khai_bao.sql` (E5-01, additive; cách down ghi trong file) |
| Sản xuất | broodstocks, spawn_batches, lots, logs, lab_tests, incidents, finished_lots | `lots_one_rearing_per_tank` (R4); logs.id = UUID máy khách (R8) |
| Cảnh báo | alerts, notifications | `alerts_dedupe` trên dedupe_key khi chưa đóng |
| Kho | stock_lots, stock_tx, receipts(+lines), requests(+lines), stock_counts(+lines) | tồn = Σ stock_tx; `stock_tx_ref` (ref_key, material) → tiêu hao idempotent |
| Kế hoạch | plans, plan_lines, tasks | `tasks_auto_unique` (R12; từ 0008 thêm cột `param`: mỗi chỉ tiêu đo một việc) |
| Khai báo | departments, positions, employees, shifts, workflows, care_params, param_frequencies, processes, suppliers, material_norms, units, diseases, zones, disinfections, equipment | `0008_khai_bao_day_du.sql` (E5, YELLOW, bật RLS mọi bảng mới; ADR 0008). Thêm cột: `active` cho species/materials/warehouses/tanks, loại–độ sâu–hệ thống–khu–nguồn nước cho `tanks`, `lots.process_id/process_version`, `receipts.supplier_id`, `users.employee_id` (duy nhất). Chép sẵn đơn vị tính và bệnh từ dữ liệu đang có; cột cũ giữ nguyên. Cách down ghi trong file (mất dữ liệu đã khai: RED) |
| Phiên bản & duyệt | declaration_revisions, approvals, approval_steps, lot_steps, lot_moves, doc_counters | mỗi mục tối đa một bản chờ (`declaration_revisions_one_pending`, `approvals_one_pending`); 0008 mở sẵn bản duyệt cho kế hoạch và kiểm kê đang chờ từ trước; `lot_moves` để dòng nhật ký ghi lúc mất mạng vào đúng lô đã chuyển bể |

**RLS**: migration `0001_rls.sql` bật RLS cho 30 bảng (+ `sites`, `audit_log` bật ở 0004, `site_certificates` ở 0006, `system_settings` ở 0007, 21 bảng khai báo, duyệt, lịch sử chuyển bể ở 0008), không policy → API REST anon/authenticated của Supabase không truy cập được. App truy cập bằng role chủ bảng từ server. Test `tests/smoke.test.ts` chặn bảng thiếu RLS.

**Việc nền** (idempotent, gọi lặp an toàn):
| Việc | Gọi bởi | Hàm |
|---|---|---|
| Sinh việc hằng ngày | Vercel Cron 00:00 VN (`vercel.json` 17:00 UTC) + mở `/hien-truong` | `generateDailyTasks` — chèn gộp khối 500 dòng, số lệnh INSERT không tăng theo số lô (M1 gọi mỗi lần mở; mỗi lô một lệnh từng làm M1 trả ~68s với 144 lô, bug-fix-m1-stream 2026-11-15) |
| Leo thang cảnh báo > 2h | Vercel Cron + mở `/` | `runEscalation` |

## History
- v1 (2026-11-07): schema MVP 30 bảng, RLS.
- 2026-12-25: migration 0008 thêm 21 bảng khai báo, duyệt, lịch sử chuyển bể; `generateDailyTasks` sinh việc đo theo tần suất từng chỉ tiêu.
- 2026-11-19: migration 0002 thêm 3 giá trị enum `role` (R&D, Kỹ thuật, Phụ trách ATSH); seed tạo RD01, KT01, AT01.
- 2026-11-15: `generateDailyTasks` chèn gộp thay vì mỗi lô một lệnh (sửa M1 /hien-truong trả chậm ~68s).
<!-- re-verified: 2026-12-01 16:30 - 0003_loai_tom_hum_thuong_pham.sql khớp schema.ts (enum + 2 cột species + unique), không đổi RLS, bảng mới không có -->
<!-- re-verified: 2026-11-15 21:00 - cron /api/cron/daily: CRON_SECRET Bearer, gọi generateDailyTasks + runEscalation, vercel.json 0 17 * * *; runEscalation lười ở (office)/page.tsx; 30 bảng + 30 RLS; index lots_one_rearing_per_tank, alerts_dedupe, stock_tx_ref, tasks_auto_unique có trong 0000_init.sql -->
<!-- re-verified: 2026-12-01 18:30 - 0005_be_dien_tich_dia_chi.sql khớp schema.ts (tanks: volume_m3 nullable, 6 cột mới, unique một phần ident_code, CHECK số đo); không thêm bảng mới nên RLS không đổi -->
<!-- re-verified: 2026-12-01 20:30 - 0006_giay_xac_nhan_co_so_nuoi.sql khớp schema.ts (site_certificates, FK tanks.cert_id) và bật RLS bảng mới; smoke test chặn bảng thiếu RLS xanh -->
<!-- re-verified: 2026-12-01 17:30 - 0004_co_so_nhat_ky.sql khớp schema.ts (sites, audit_log, farms.site_id nullable) và bật RLS cho 2 bảng mới; smoke test chặn bảng thiếu RLS xanh -->

<!-- re-verified: 2026-12-02 22:50 - 0007_cai_dat_he_thong.sql khớp schema.ts (system_settings) và bật RLS; smoke test chặn bảng thiếu RLS xanh -->
