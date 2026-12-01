# 06: Giấy mới thay thế giấy cũ

**What to build:** Khi quản trị nạp một giấy xác nhận mới và khai nó thay thế một giấy đang hiệu lực của cùng cơ sở, giấy cũ chuyển sang "đã bị thay thế" và vẫn tra cứu được, giấy mới là giấy hiệu lực. Bể có trong giấy mới mang mã số nhận diện theo giấy mới. Bể thuộc giấy cũ mà không có trong giấy mới bị gỡ mã số nhận diện và đối tượng đăng ký, nhưng bể và lịch sử của nó vẫn còn. Toàn bộ là một thao tác trọn vẹn: lỗi giữa chừng thì không có gì thay đổi.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] Nạp giấy B khai thay thế giấy A: giấy A có trạng thái "đã bị thay thế", giấy B có trạng thái "hiệu lực" và ghi nhận giấy nó thay thế là A.
- [ ] Bể có trong A nhưng không có trong B không còn mã số nhận diện và đối tượng đăng ký; bể vẫn tồn tại.
- [ ] Bể có trong cả A và B mang mã số nhận diện, diện tích theo B và trỏ tới giấy B.
- [ ] Khai thay thế một giấy không tồn tại, đã bị thay thế, hoặc thuộc cơ sở khác bị từ chối và không dữ liệu nào đổi (giấy cũ vẫn hiệu lực, bể giữ nguyên mã số).

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).
