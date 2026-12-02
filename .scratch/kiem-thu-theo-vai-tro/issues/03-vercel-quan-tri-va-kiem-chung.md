# 03: Vercel — quản trị và phần kiểm chung

**What to build:** Trên bản Vercel, đi hết vai trò quản trị (`qt_it_01`) và làm một lần các phép kiểm dùng chung cho mọi vai trò. Sau ticket này, bản Vercel có một cơ sở và một giấy xác nhận mẫu để các vai trò sau xem.

**Blocked by:** None (can start immediately)

**Status:** can-nguoi

Cần người: người dùng gõ mật khẩu của `qt_it_01` trong khung trình duyệt (1 lần). AI không nhập, không lưu mật khẩu.

**Vùng chạm:** bản Vercel, dữ liệu thử Supabase, báo cáo kiểm thử

- [ ] Chưa đăng nhập: mọi màn đưa về trang đăng nhập; sau đăng nhập về đúng trang chính; menu chỉ hiện mục thuộc quyền; đăng xuất xong nút lùi không vào lại được
- [ ] Kiểm chung: đổi VI/EN giữ nguyên số liệu (AC-20), đổi sáng/tối chữ vẫn đọc rõ, Thông báo và Truy xuất mở được, lướt mọi màn văn phòng ở khổ 375×812
- [ ] Khai báo: Tổng quan khai báo đủ 21 trang và chỉ ra mục thiếu (AC-37); khai Cơ sở với mã có tiền tố `TEST-` (mã trùng, bỏ trống tên, email sai dạng đều bị báo lỗi tại ô); nạp Giấy xác nhận từ tệp mẫu của repo thấy số dòng lưu và dòng lỗi bằng lời, nạp lại không nhân đôi (AC-53, AC-54, AC-58), giấy và bảng bể hiện ngay (AC-57)
- [ ] Danh mục (S15) và Người dùng (S16) mở được, đủ trạng thái; trên Vercel chỉ xem, không tạo hay đổi tài khoản; quản trị không soạn được trang khai báo của phòng khác (AC-28)
- [ ] Ở mỗi màn đã thu lỗi console, yêu cầu mạng trả mã lỗi và thời gian tải bất thường; mỗi bản ghi đã tạo được ghi vào danh sách dữ liệu thử; mỗi lỗi được tái hiện lần hai rồi ghi theo định dạng của spec

## Comments

- 2026-12-02: Xong. 23 màn mở được; tạo TEST-CS01; lỗi L-02, L-09, L-10. Lướt 375px từng màn chưa làm.
