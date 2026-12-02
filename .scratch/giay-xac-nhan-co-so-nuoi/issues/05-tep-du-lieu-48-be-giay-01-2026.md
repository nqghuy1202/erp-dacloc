# 05: Tệp dữ liệu 48 bể của Giấy xác nhận số 01/2026

**What to build:** Dự án có kèm một tệp dữ liệu dựng từ Giấy xác nhận số 01/2026 (UBND xã Xuân Lộc, cấp lần 1 ngày 25/11/2026), dùng được trực tiếp làm đầu vào cho thao tác nạp giấy: thông tin cơ sở (Công ty TNHH Thủy sản Đắc Lộc, mã số doanh nghiệp 4400385898, 34 Nguyễn Đình Chiểu, Phường Tuy Hòa, tỉnh Đắk Lắk, điện thoại và email như trên giấy), thông tin giấy và 48 dòng bể. Nội dung: Trại 1 có 16 bể 12,25 m²; Trại A có 24 bể (bể 1–16: 20 m², bể 17–20: 7 m², bể 21–24: 32,8 m²); Trại B có 8 bể 81,67 m²; mã số nhận diện dạng `66-22057-000001-2-<mã đối tượng>-<số thứ tự>` với số thứ tự chạy liên tục 001–048 theo thứ tự Trại 1, Trại A, Trại B; mã đối tượng: Trại 1 bể 1–8 là II17 và bể 9–16 là II23, Trại A bể 1–12 là II17 và bể 13–24 là II23, Trại B bể 1–4 là II17 và bể 5–8 là II23; địa chỉ mọi bể là "Thôn 4, xã Xuân Lộc, tỉnh Đắk Lắk". Tệp này không được nạp vào dữ liệu mẫu (seed) và không được nạp lên cơ sở dữ liệu đang chạy. Tài liệu nghiên cứu ghi thêm chỗ lệch địa chỉ trụ sở (giấy ghi số 34, ghi chú họp ghi số 35) thành câu hỏi gửi Đắc Lộc.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 04

**Status:** dat

- [x] Test đọc tệp: có đúng 48 dòng bể, mã số nhận diện không trùng, số thứ tự cuối mã chạy liên tục từ 001 tới 048.
- [x] Test đọc tệp: số bể và diện tích theo từng trại đúng như mô tả (16 bể 12,25; 16 bể 20 + 4 bể 7 + 4 bể 32,8; 8 bể 81,67), và mọi dòng có địa chỉ "Thôn 4, xã Xuân Lộc, tỉnh Đắk Lắk".
- [x] Test đọc tệp: phân bố mã đối tượng II17 và II23 theo từng trại đúng như mô tả (tổng 24 bể II17, 24 bể II23).
- [x] Nạp tệp vào cơ sở dữ liệu thử bằng thao tác nạp giấy cho kết quả 48 dòng lưu, 0 dòng lỗi, đúng 3 trại loại "nuôi thương phẩm", 24 bể đăng ký tôm hùm bông và 24 bể đăng ký tôm hùm xanh.
- [x] Dữ liệu mẫu (seed) không tham chiếu tệp này: kịch bản seed hiện có vẫn cho ra số trại và số bể như trước.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 0
- Kết quả test: npx vitest run tests/cert-data-giay-01-2026.test.ts tests/certificates.test.ts tests/smoke.test.ts: 25 test xanh; tsc --noEmit sạch (theo báo cáo agent); review chạy riêng test dữ liệu trên bản sao: 5/5 xanh
- Nhận xét review: ĐẠT; đối chiếu bản scan: 0 sai khác trên 48 dòng (mã II17/II23 từng dòng, diện tích, địa chỉ) và thông tin cơ sở/giấy; ghi chú: test tiêu chí 5 chỉ kiểm seed.ts không tham chiếu tệp (seed không bị sửa); còn hai chỗ ghi '10 câu hỏi' chưa đổi thành 12 (docs/research/02 dòng bảng việc tiếp theo, docs/research/00 dòng 77)
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/05 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 107, test 0, review 89, gộp 0, sửa lại 0, tổng 196
- Các lần trượt: không có
- Chờ và tạm dừng (giây): chờ 145, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Được kiểm bằng: review độc lập ĐẠT, gồm đối chiếu trực tiếp 48 dòng với bản scan giấy gốc (0 sai khác, mọi dòng đọc rõ); agent chạy test dữ liệu, nạp giấy và smoke cùng tsc; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp
