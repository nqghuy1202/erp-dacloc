# 01: Cục bộ — dựng môi trường và chạy bộ tự động

**What to build:** Một bản chạy cục bộ đúng commit của bản Vercel, nối Postgres riêng có dữ liệu seed, không chạm Supabase. Trên đó chạy toàn bộ bộ tự động có sẵn và ghi kết quả, để biết chỗ nào đã có test che và chỗ nào đỏ trước khi dò tay.

**Blocked by:** None (can start immediately)

**Status:** can-nguoi

Lý do `can-nguoi`: ticket không sửa code nên không có tiêu chí kiểm được bằng lệnh test trong worktree của agent; chạy trực tiếp trong phiên. Không cần người quyết gì thêm.

**Vùng chạm:** môi trường cục bộ, báo cáo kiểm thử

- [ ] Bản cục bộ chạy đúng commit đang ở đầu `main` của bản Vercel; ghi mã commit vào kết quả
- [ ] Postgres riêng có SSL đã áp đủ migration và seed; cấu hình kết nối chỉ nằm trong tệp môi trường cục bộ bị git bỏ qua; xác nhận ứng dụng cục bộ không nối Supabase
- [ ] Lệnh test của repo và lint đã chạy; ghi số test đạt/trượt và nguyên văn lỗi nếu có
- [ ] Toàn bộ kịch bản E2E đã chạy, gồm hai kịch bản chưa từng chạy (trang Cơ sở, Giấy xác nhận); ghi đạt/trượt từng kịch bản
- [ ] Mỗi kịch bản hoặc test đỏ được phân loại: lỗi của ứng dụng (chuyển vào báo cáo lỗi) hay lỗi của chính kịch bản (ghi riêng)

## Comments

- 2026-12-02: Xong. npm test 142/142, lint sạch, E2E 25 đạt / 9 trượt / 2 bỏ qua (3 do lỗi ứng dụng L-01, L-06; 1 do L-03; 5 do kịch bản). Môi trường cục bộ đã gỡ.
