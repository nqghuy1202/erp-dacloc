# 03: Kiểm giao diện đăng nhập nhanh trên trình duyệt

**What to build:** Một lượt kiểm trên trình duyệt với bản chạy cục bộ (cơ sở dữ liệu cục bộ, dữ liệu seed), sau khi ticket 01 và 02 đã gộp. Đi qua hộp thoại đăng nhập nhanh ở trang đăng nhập và công tắc ở màn "Người dùng & quyền", đối chiếu với spec (mục "Giao diện trang đăng nhập", "Giao diện công tắc quản trị") và ghi lại ảnh chụp. Lỗi tìm thấy được sửa ngay trong lượt này nếu là lỗi hiển thị nhỏ; lỗi hành vi thì báo lại để người dùng quyết.

**Blocked by:** 01, 02

**Status:** can-nguoi

Lý do `can-nguoi`: không có tiêu chí nào kiểm được bằng lệnh test của repo; cần mở trình duyệt, nhìn bằng mắt và người dùng duyệt ảnh chụp. Cần quyết: giao diện đã "dễ nhìn, đơn giản, dễ sử dụng" đúng ý người dùng chưa.

**Vùng chạm:** trang-dang-nhap, man-nguoi-dung

- [ ] Trang đăng nhập ở cỡ máy tính và cỡ điện thoại: nút "Đăng nhập nhanh" nằm dưới form, hộp thoại mở được, danh sách gom theo phòng ban, công nhân cuối, cuộn được trong hộp thoại, hàng cao đủ để bấm.
- [ ] Bấm một tài khoản không phải quản trị thì tới đúng trang chính của vai trò; hàng đang xử lý hiện trạng thái đang tải; đăng xuất quay lại chọn được tài khoản khác. Không có tài khoản quản trị trong danh sách.
- [ ] Chế độ sáng và chế độ tối đều đọc rõ; giao diện tiếng Việt và tiếng Anh đều đủ chữ; dùng được bằng bàn phím (Tab, Enter, Esc) và thấy vòng focus.
- [ ] Quản trị tắt công tắc: thấy xác nhận đã lưu, trang đăng nhập không còn nút; bật lại thì nút hiện lại. Vai trò khác không thấy công tắc.
- [ ] Bảng điều khiển trình duyệt không có lỗi ở trang đăng nhập và màn "Người dùng & quyền"; form đăng nhập bằng mật khẩu vẫn dùng được.
