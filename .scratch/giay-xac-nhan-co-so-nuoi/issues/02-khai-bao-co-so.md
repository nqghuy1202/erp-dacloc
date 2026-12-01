# 02: Khai báo Cơ sở

**What to build:** Quản trị hệ thống khai được một Cơ sở (mã, tên tổ chức, mã số doanh nghiệp, địa chỉ, điện thoại, email) và sửa được nó; trại gắn được vào cơ sở (trại mẫu hiện có không bị ép gắn). Mọi vai trò khác chỉ xem. Trang khai báo "Cơ sở" trong nhóm Khai báo hiện thông tin cơ sở, có trạng thái trống kèm hướng dẫn khi chưa có cơ sở, trạng thái đang tải và lỗi; người chưa đăng nhập bị chuyển về trang đăng nhập. Tạo xong thấy ngay cơ sở vừa tạo. Mục "Cơ sở / địa điểm" ở Tổng quan Khai báo chuyển sang "đã có" khi có ít nhất một cơ sở. Mọi thay đổi ghi lại ai làm, lúc nào.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Quản trị tạo cơ sở với đủ thông tin thì đọc lại được đúng các trường; thiếu mã hoặc tên tổ chức bị từ chối với lỗi đầu vào không hợp lệ.
- [ ] Tạo cơ sở thứ hai trùng mã bị từ chối và số cơ sở không tăng.
- [ ] Người dùng thuộc mỗi vai trò không phải quản trị gọi thao tác tạo hoặc sửa cơ sở đều bị từ chối vì không có quyền; đọc cơ sở thì được.
- [ ] Phép tính độ đầy đủ của Tổng quan Khai báo trả mục "Cơ sở / địa điểm" là thiếu khi chưa có cơ sở và là đã có sau khi tạo một cơ sở.
- [ ] Tạo và sửa cơ sở để lại bản ghi nhật ký thay đổi có người thực hiện.

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).
