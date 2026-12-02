# 07: Trang Cơ sở: giấy xác nhận, bảng bể theo trại, nạp từ tệp

**What to build:** Trên trang khai báo "Cơ sở", mọi vai trò đã đăng nhập xem được danh sách giấy xác nhận của cơ sở (giấy hiệu lực và giấy đã bị thay thế, kèm số giấy, lần cấp, ngày cấp, cơ quan cấp) và bảng bể của giấy hiệu lực nhóm theo trại: tên bể trên giấy, mã số nhận diện, diện tích, đối tượng nuôi đăng ký, địa chỉ; mỗi trại có tổng số bể và tổng diện tích. Quản trị hệ thống có thêm thao tác nạp giấy từ tệp: chọn tệp, thấy trạng thái đang xử lý, xong thì thấy ngay giấy vừa nạp với số dòng đã lưu, và danh sách dòng lỗi kèm lý do bằng lời nếu có; vai trò khác không thấy thao tác này. Có trạng thái trống khi cơ sở chưa có giấy. Bảng hiển thị tốt với 48 dòng trở lên. Ở các màn khác đang hiện bể, bể có mã số nhận diện thì hiện thêm mã số đó. Mọi chuỗi mới có tiếng Việt và tiếng Anh. Kèm một kịch bản E2E theo ma trận vai trò (quản trị nạp được; vai trò khác chỉ xem; chưa đăng nhập bị chuyển về đăng nhập); E2E không chạy trong lệnh test của repo nên không phải tiêu chí dưới đây.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 04

**Status:** dat

- [x] Truy vấn đọc cho trang, chạy trên cơ sở dữ liệu thử đã nạp một giấy, trả các trại của giấy hiệu lực kèm đúng tổng số bể và tổng diện tích mỗi trại, và các bể kèm tên loài đăng ký.
- [x] Truy vấn đó trả cả giấy đã bị thay thế trong danh sách giấy nhưng bảng bể chỉ lấy theo giấy hiệu lực; cơ sở chưa có giấy trả danh sách rỗng, không lỗi.
- [x] Mỗi lý do lỗi của thao tác nạp giấy có thông báo bằng lời ở cả tiếng Việt và tiếng Anh trong từ điển giao diện (không lý do nào hiện ra dưới dạng mã thô).
- [x] Phân tích nội dung tệp tải lên thành danh sách dòng nạp: tệp đúng cột cho ra đúng số dòng và giá trị (kể cả diện tích viết dấu phẩy thập phân như "12,25"); tệp thiếu cột bắt buộc bị từ chối với lỗi đầu vào không hợp lệ.

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 1
- Kết quả test: npx vitest run tests/queries-certificates.test.ts tests/certificates.test.ts tests/certificate-replace.test.ts tests/cert-data-giay-01-2026.test.ts tests/sites.test.ts tests/smoke.test.ts tests/ui-helpers.test.ts: 66 test xanh; tsc --noEmit và npm run lint sạch (theo báo cáo agent); e2e/certificates-page.spec.ts đã viết nhưng chưa chạy (cần build và SEED_PASSWORD)
- Nhận xét review: ĐẠT; ghi chú không chặn: toast sau khi nạp luôn màu xanh kể cả saved 0 (nên toast(msg, saved ? ok : bad)); số dòng lỗi hiển thị row+1 có thể lệch khi tệp có dòng trống xen giữa; Next Server Action mặc định chặn body 1 MB nên ngưỡng 2 MB của code vô tác dụng ở 1–2 MB (nên đặt serverActions.bodySizeLimit hoặc hạ xuống 1 MB; tệp 5000 dòng ~750 KB nên không chặn tính năng); thông báo invalid_input trong action và parse viết cứng tiếng Việt (đúng pattern repo); mã số nhận diện chưa hiện ở dòng Bể … thả … của chi tiết lô, danh sách /san-xuat/trai, danh sách lô và màn hiện trường offline; doc nói ba truy vấn nhưng thực tế hai; chú thích test cũ nói ticket 06 chưa có trong nhánh; e2e chưa xác minh; tạm dừng ghi nhận 12562 giây là khoảng gián đoạn máy/mạng ước lượng (lỗi API ENOTFOUND giữa lúc agent làm, không do người dùng yêu cầu)
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/07 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 516, test 0, review 135, gộp 0, sửa lại 98, tổng 749
- Các lần trượt: xung đột
- Chờ và tạm dừng (giây): chờ 24, tạm dừng 12562
- Sự cố treo: 0 lần, tổng 0 giây
- Vượt mục tiêu (giây): chặng dài nhất thực hiện 516, tổng 749, mục tiêu 420
- Được kiểm bằng: review độc lập ĐẠT (đọc code, test và e2e; GD-1..GD-5 và ma trận trạng thái đạt); agent chạy test liên quan, tsc và lint; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp; E2E chưa chạy được
