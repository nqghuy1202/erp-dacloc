# 08: Chặn mở lô sai đối tượng đăng ký, cảnh báo bể thiếu mã số

**What to build:** Khi trưởng trại mở lô ở một bể đã có đối tượng nuôi đăng ký mà loài của lô khác đối tượng đó, hệ thống chặn và thông báo nêu rõ bể đăng ký nuôi loài nào. Khi bể chưa có mã số nhận diện, lô vẫn mở được nhưng người dùng thấy cảnh báo "bể chưa có mã số nhận diện". Bể có mã số và loài khớp thì mở lô như trước, không cảnh báo. Quy tắc nằm ở chính thao tác mở lô dùng chung, áp cho mọi nơi gọi. Thông báo chặn và cảnh báo có tiếng Việt và tiếng Anh.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Mở lô loài tôm thẻ ở bể đăng ký tôm hùm bông bị từ chối với một mã lỗi riêng cho "sai đối tượng đăng ký"; không lô nào được tạo, bể vẫn trống, số còn lại của mẻ không đổi.
- [ ] Thông báo của lỗi đó chứa tên loài đã đăng ký của bể, ở cả tiếng Việt và tiếng Anh.
- [ ] Mở lô ở bể không có mã số nhận diện thành công và kết quả mang cảnh báo thiếu mã số.
- [ ] Mở lô ở bể có mã số nhận diện với loài khớp đối tượng đăng ký thành công và không có cảnh báo.
- [ ] Toàn bộ test mở lô hiện có vẫn qua (bể mẫu không có mã số vẫn mở lô được).

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).
