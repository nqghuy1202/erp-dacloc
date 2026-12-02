# 03: Bể có diện tích, địa chỉ, tên trên giấy; thể tích không bắt buộc

**What to build:** Bể có thêm tên trên giấy, diện tích m², địa chỉ, và sẵn chỗ lưu mã số nhận diện, đối tượng nuôi đăng ký, giấy xác nhận đang cấp mã (ba trường sau chỉ được ghi qua thao tác nạp giấy ở ticket 04). Thể tích không còn bắt buộc: bể phải có ít nhất một trong hai số đo thể tích hoặc diện tích. Trưởng phòng Kỹ thuật khai hoặc import bể chỉ có diện tích được. Ở các màn đang hiện thể tích bể, khi thể tích trống thì hiện diện tích (m²) thay thế, đúng định dạng số theo ngôn ngữ đang chọn.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 02

**Status:** dat

- [x] Import một bể chỉ có diện tích (không thể tích) được lưu; đọc lại thấy diện tích đúng và thể tích trống.
- [x] Import một bể không có cả thể tích lẫn diện tích trả về dòng lỗi "dòng không hợp lệ", trong khi các dòng hợp lệ cùng tệp vẫn được lưu.
- [x] Import bể theo định dạng cũ (chỉ có thể tích) vẫn hoạt động như trước và toàn bộ test hiện có vẫn qua.
- [x] Hàm hiển thị số đo bể trả thể tích kèm đơn vị m³ khi có thể tích, trả diện tích kèm đơn vị m² khi thể tích trống, với dấu thập phân đúng theo tiếng Việt và tiếng Anh (ví dụ 12,25 m² và 12.25 m²).

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 0
- Kết quả test: npx vitest run tests/tank-measure.test.ts tests/production.test.ts tests/smoke.test.ts tests/helpers-pure.test.ts: 31 test xanh; tsc --noEmit sạch (theo báo cáo agent)
- Nhận xét review: ĐẠT; ghi chú: chưa có màn nào hiện thể tích bể nên mới có hàm fmtTankSize; import bể vẫn chỉ admin, technical chưa có đường khai/sửa bể (để E5-02 phần màn bể); volume_m3 vẫn default(20) nên ticket 04 phải truyền volumeM3 null tường minh; cần test cho unique một phần tanks_ident_code_uq ở ticket 04; lỗi invalid_row chưa nêu lý do chi tiết
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/03 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 294, test 0, review 97, gộp 1, sửa lại 0, tổng 392
- Các lần trượt: không có
- Chờ và tạm dừng (giây): chờ 20, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Được kiểm bằng: review độc lập ĐẠT (đã chạy lại test tank-measure trên bản sao, kiểm unique một phần trên PGlite); agent chạy test liên quan (tank-measure, production AC-1, smoke có kiểm RLS) và tsc; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp
