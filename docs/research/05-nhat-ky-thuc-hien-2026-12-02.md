---
title: Nhật ký thực hiện — lô giấy xác nhận cơ sở nuôi, tài khoản phòng ban, deploy (2026-12-01 đến 2026-12-02)
status: đã deploy lên Vercel (main c209073); còn các việc mở ở §5
last_verified: 2026-12-02
ttl_days: 90
---

> Bản ghi những việc đã làm trong hai ngày, để người sau đọc là nắm được hiện trạng. Quyết định kiến trúc nằm ở ADR ([0004](../decisions/0004-quy-uoc-ten-dang-nhap.md)); hành vi nằm ở [ba-spec 11](../app-map/11-ba-spec-mvp-san-xuat-kho.md) (AC-53..58). **Không ghi mật khẩu hay số liệu thật của giấy xác nhận vào tệp này.**

# 1. Tóm tắt
- Đưa cấu trúc của **Giấy xác nhận cơ sở nuôi** vào hệ thống: cơ sở, giấy, trại, bể có mã số nhận diện + đối tượng nuôi đăng ký, nạp giấy từ tệp, giấy mới thay giấy cũ, chặn mở lô sai đối tượng.
- **Chỉ thông tin cơ sở là dữ liệu thật** (tên tổ chức, mã số doanh nghiệp, địa chỉ, điện thoại, email). Giấy, trại, bể trong repo và trong demo đều là **dữ liệu mẫu cùng cấu trúc** (quyết định của người dùng ngày 2026-12-02).
- Áp migration 0002–0006 lên Supabase, tạo 7 tài khoản phòng ban, đổi đăng nhập sang chữ thường, bỏ nền đỏ cả hàng ở màn Xét nghiệm, deploy Vercel.

# 2. Đã làm
| Việc | Kết quả |
|---|---|
| Lô ticket-flow `giay-xac-nhan-co-so-nuoi` (8 ticket tự động) | 01 loài tôm hùm bông/xanh (mã danh mục II17/II23) + loại trại "nuôi thương phẩm" · 02 khai báo Cơ sở + nhật ký thay đổi dùng chung · 03 bể có diện tích/địa chỉ, thể tích không bắt buộc · 04 nạp giấy + danh sách bể · 05 tệp dữ liệu mẫu · 06 giấy mới thay giấy cũ · 07 trang Cơ sở (giấy, bảng bể theo trại, nạp từ CSV) · 08 chặn mở lô sai đối tượng đăng ký, cảnh báo bể thiếu mã số. Ticket 09 (nạp lên DB đang chạy) **không còn cần** vì quyết định chỉ dùng dữ liệu mẫu |
| Số lần sửa | 04 hai lần (xung đột tài liệu; hai tên trại cùng mã bị gộp thầm lặng), 06 một lần (dòng lỗi làm bể mất mã số thầm lặng), 07 một lần (xung đột tài liệu); 5 ticket đạt ngay lượt đầu |
| Migration trên Supabase | Áp 0002 đến 0006 ngày 2026-12-02 (một giao dịch, additive, chỉ nới `volume_m3` thành cho phép trống). Kiểm lại: 7 migration đã áp, 3 bảng mới đều bật RLS, dữ liệu cũ không đổi. Không có bản sao lưu trước |
| Dữ liệu | Tệp `scripts/data/giay-xac-nhan-mau.json` (giấy `MẪU-001/2026`, 3 `Trại mẫu`, 10 bể, mã số `99-99999-999999-9-…`); test `tests/cert-data-giay-mau.test.ts`. Supabase **chưa có** cơ sở hay giấy nào |
| Tài khoản phòng ban | 7 tài khoản trên Supabase, mật khẩu mặc định do Đắc Lộc đặt (không ghi ở đây): `qt_it_01` admin · `gd_bgd_01` director · `tp_rnd_01` rnd · `tp_kt_01` technical · `pt_atsh_01` biosecurity · `ktv_xn_01` lab (14 trại) · `tk_kho_01` storekeeper (14 trại). Tài khoản mẫu cũ (`AD01`, `TT01`, `CN001`… và `ADMIN`) giữ nguyên |
| Đăng nhập chữ thường (ADR 0004) | `verifyLogin`/`createUser` chuẩn hoá chữ thường, so khớp `lower(emp_code)`; tài khoản cũ lưu chữ hoa vẫn vào được; ô nhập không tự viết hoa; quy ước tên `chức vụ_phòng ban_stt`; test `tests/login-username.test.ts` |
| Giao diện Xét nghiệm | Bỏ nền đỏ cả hàng của mẫu quá hạn, chỉ giữ chip trạng thái và chip "Quá hạn …" ở cột Hạn |
| Git và deploy | Gộp lô vào `chore/vercel-framework`, rồi push `main` (fast-forward) ba lần; Vercel deploy thành công mỗi lần. Đầu `main`: `c209073` |

Kiểm trước khi deploy: 142 test (Vitest + PGlite) và lint xanh. Các kịch bản E2E mới (`e2e/sites.spec.ts`, `e2e/certificates-page.spec.ts`) đã viết nhưng **chưa chạy** (cần build, mật khẩu seed và DB đã áp migration).

# 3. Số đo của lô (từ `tf-lo tong-hop`)
8 ticket đạt, trung bình 459,5 giây/ticket, trung vị 378,5 giây, đạt ngay lượt đầu 5/8, 8 lượt kiểm đầy đủ đều xanh (tổng 246 giây). Tổng thời gian đồng hồ của lô gồm một lần gián đoạn máy/mạng khoảng 12.560 giây (lỗi API làm hai agent dừng giữa chừng), đã ghi vào mục tạm dừng; số tạm dừng của lô cộng trùng lần gián đoạn này hai lần.

# 4. Hiện trạng
- Supabase: 46 tài khoản (39 mẫu + 7 phòng ban), 14 trại mẫu, 300 bể mẫu, chưa có cơ sở/giấy.
- Máy cục bộ: container thử, tệp `.env.development.local` và dữ liệu thử đã xoá. `main` cục bộ còn cũ (chưa cập nhật từ origin), push dùng `git push origin HEAD:main`.
- Chưa commit: `.claude/ticket-flow.json` và các tệp ticket trong `.scratch/` (kết quả chạy lô).

# 5. Việc còn mở
1. **Số liệu thật vẫn nằm trong lịch sử git đã push**: các commit của lô (ticket 05 và commit gộp) và `.scratch/.../spec.md` cùng các ticket (commit cấu hình ticket-flow). Xoá khỏi lịch sử cần viết lại lịch sử và force-push; chưa làm, chờ người dùng quyết.
2. Chưa có màn **đổi mật khẩu**; mật khẩu mặc định dùng chung đang ở trên hệ thống thật.
3. Ràng buộc duy nhất `lower(emp_code)` ở DB (nợ ghi trong `src/server/catalog.ts`): làm ở migration kế tiếp.
4. Tài khoản **trưởng trại** và **công nhân** thật chưa tạo (phải gắn từng trại; trại thật chưa có). Hai tài khoản lab/kho chỉ gán 14 trại hiện có, trại mới phải gán thêm.
5. Cảnh báo "bể chưa có mã số nhận diện" nằm trong toast tự tắt sau 3,5 giây, dễ bỏ lỡ; nên có dải cảnh báo bền.
6. Mã số nhận diện chưa hiện ở màn hiện trường offline, danh sách lô, dòng "Bể … thả …" của chi tiết lô.
7. Màn Kiểm kê kho và dòng làm nổi bật ở trang Kho vẫn tô nền cả hàng (chưa đổi theo yêu cầu "chỉ chip trạng thái").
8. Chưa có nút gắn trại vào cơ sở trên giao diện (`setFarmSite` mới ở tầng nghiệp vụ); import bể vẫn chỉ quản trị (trưởng phòng Kỹ thuật chưa có đường khai/sửa bể).
9. Ngưỡng tệp tải lên 2 MB của code vô tác dụng ở 1–2 MB vì Next.js mặc định chặn 1 MB.
10. Hai câu hỏi gửi Đắc Lộc đã ghi ở [research 02](02-hop-dac-loc-2026-11.md) (§5, câu 11 và 12); còn hai chỗ ghi "10 câu hỏi" chưa sửa thành 12.

# 6. Cách làm lại các thao tác chính
- Áp migration lên Supabase: `npm run db:migrate` (đọc `DATABASE_URL` trong `.env.local`); **cần người dùng cho phép từng lần**, vì ghi vào DB đang phục vụ Vercel.
- Deploy: push lên `main`; Vercel build tự chạy. Code dùng cột mới thì áp migration TRƯỚC khi push.
- Tạo tài khoản theo quy ước: dùng form Cài đặt → Người dùng (hoặc `createUser`), tên theo ADR 0004; mật khẩu tối thiểu 8 ký tự.
- Chạy thử cục bộ không đụng Supabase: dựng Postgres riêng bật SSL (app luôn kết nối `ssl: require`), đặt `DATABASE_URL` trong `.env.development.local` (git bỏ qua), chạy `db:migrate` và `db:seed` với `DATABASE_URL` đó; xong xoá tệp và container.

**Last Updated**: 2026-12-02
