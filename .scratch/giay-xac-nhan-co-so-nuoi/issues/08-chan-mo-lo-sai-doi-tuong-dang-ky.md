# 08: Chặn mở lô sai đối tượng đăng ký, cảnh báo bể thiếu mã số

**What to build:** Khi trưởng trại mở lô ở một bể đã có đối tượng nuôi đăng ký mà loài của lô khác đối tượng đó, hệ thống chặn và thông báo nêu rõ bể đăng ký nuôi loài nào. Khi bể chưa có mã số nhận diện, lô vẫn mở được nhưng người dùng thấy cảnh báo "bể chưa có mã số nhận diện". Bể có mã số và loài khớp thì mở lô như trước, không cảnh báo. Quy tắc nằm ở chính thao tác mở lô dùng chung, áp cho mọi nơi gọi. Thông báo chặn và cảnh báo có tiếng Việt và tiếng Anh.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 03

**Status:** dat

- [x] Mở lô loài tôm thẻ ở bể đăng ký tôm hùm bông bị từ chối với một mã lỗi riêng cho "sai đối tượng đăng ký"; không lô nào được tạo, bể vẫn trống, số còn lại của mẻ không đổi.
- [x] Thông báo của lỗi đó chứa tên loài đã đăng ký của bể, ở cả tiếng Việt và tiếng Anh.
- [x] Mở lô ở bể không có mã số nhận diện thành công và kết quả mang cảnh báo thiếu mã số.
- [x] Mở lô ở bể có mã số nhận diện với loài khớp đối tượng đăng ký thành công và không có cảnh báo.
- [x] Toàn bộ test mở lô hiện có vẫn qua (bể mẫu không có mã số vẫn mở lô được).

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 0
- Kết quả test: npx vitest run tests/open-lot-registered-species.test.ts tests/production.test.ts tests/bug-fix-ui-format-2026-11-19.test.ts tests/bug-fix-m1-stream-2026-11-15.test.ts tests/inventory-planning.test.ts: 34 test xanh; tsc --noEmit và eslint không lỗi (theo báo cáo agent)
- Nhận xét review: ĐẠT; ghi chú: cảnh báo thiếu mã số chỉ nằm trong toast thành công tự tắt sau 3,5 giây rồi form chuyển trang nên có thể bị bỏ lỡ (nên có dải cảnh báo bền ở bước sau); chuỗi thành công 'Đã mở lô …' vẫn cố định tiếng Việt (có từ trước); lỗi sai đối tượng chỉ ra đúng ngôn ngữ qua openLotAction, nơi gọi mới phải tự dựng lại thông báo theo ngôn ngữ
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/08 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 274, test 0, review 73, gộp 0, sửa lại 0, tổng 347
- Các lần trượt: không có
- Chờ và tạm dừng (giây): chờ 18, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Được kiểm bằng: review độc lập ĐẠT (đọc code và test, không chạy lại vitest); agent chạy test liên quan (openLot và các test gọi openLot) và tsc/eslint; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp
