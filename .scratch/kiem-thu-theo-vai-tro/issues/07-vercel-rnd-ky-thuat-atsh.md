# 07: Vercel — R&D, Kỹ thuật, Phụ trách ATSH

**What to build:** Trên bản Vercel, đăng nhập lần lượt ba tài khoản phòng ban mới (`tp_rnd_01`, `tp_kt_01`, `pt_atsh_01`) và kiểm rằng mỗi phòng thấy đúng phần khai báo của mình, chỉ xem được phần của phòng khác, và bị chặn ở mọi màn ngoài quyền.

**Blocked by:** 03

**Status:** can-nguoi

Cần người: người dùng gõ mật khẩu của ba tài khoản (3 lần).

**Vùng chạm:** bản Vercel, báo cáo kiểm thử

- [ ] Mỗi tài khoản sau đăng nhập về Tổng quan khai báo; menu chỉ có các mục thuộc quyền; Thông báo và Truy xuất mở được
- [ ] Tổng quan khai báo (S18) hiện 21 trang, chỉ rõ trang nào thuộc phòng đang đăng nhập và trang nào còn thiếu (AC-37); số đếm khớp với cơ sở và giấy mẫu đã tạo ở ticket 03
- [ ] Trang Cơ sở: xem được cơ sở, giấy xác nhận và bảng bể theo trại; không có nút khai, sửa hay "Nạp giấy từ tệp" (AC-28, AC-54)
- [ ] Trang khai báo chưa xây hiện rõ là chưa có, không dẫn tới trang lỗi hay trang trắng
- [ ] Cổng quyền cho cả ba tài khoản: gõ thẳng địa chỉ Tổng quan điều hành, mọi màn Sản xuất, Xét nghiệm, Kho, Danh mục, Người dùng, Hiện trường thì về trang chính, không lộ dữ liệu; mỗi lỗi tái hiện lần hai rồi ghi theo định dạng của spec

## Comments

- 2026-12-02: Xong một phần. Cổng quyền 3 tài khoản khớp; AC-37 đạt với R&D và Kỹ thuật. L-11 nâng lên Chặn (tái hiện có chủ đích). Tổng quan khai báo của ATSH chưa xem được vì L-11 chặn suốt lượt.
