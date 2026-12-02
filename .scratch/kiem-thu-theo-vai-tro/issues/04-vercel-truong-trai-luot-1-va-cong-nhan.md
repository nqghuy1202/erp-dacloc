# 04: Vercel — trưởng trại lượt 1 và công nhân

**What to build:** Trên bản Vercel, trưởng trại mẫu (`TT01`) mở đầu chuỗi sản xuất, kế hoạch và yêu cầu vật tư bằng dữ liệu `TEST-` trong trại của mình; rồi công nhân mẫu (`CN001`) dùng màn hiện trường ở khổ điện thoại. Sau ticket này có một lô TEST đang ương, một kế hoạch TEST chờ duyệt, một yêu cầu cấp TEST chờ cấp phát.

**Blocked by:** 03

**Status:** can-nguoi

Cần người: người dùng gõ mật khẩu của `TT01` và `CN001` (2 lần). Nếu hai tài khoản mẫu không còn vào được trên Vercel thì hai vai trò này chỉ kiểm ở cục bộ và bảng phủ ghi rõ.

**Vùng chạm:** bản Vercel, dữ liệu thử Supabase, báo cáo kiểm thử

- [ ] Trưởng trại chỉ thấy trại được gán; cổng quyền: gõ thẳng địa chỉ màn ngoài quyền (phiếu nhập kho, Danh mục, Người dùng) thì về trang chính
- [ ] Sản xuất: tiếp nhận đàn bố mẹ TEST và đàn chưa có kết quả không dùng được (AC-2); ghi mẻ đẻ TEST; mở lô TEST bị chặn đúng khi thả vượt số Nauplius, bể đang có lô, bể chờ vệ sinh, bể đăng ký loài khác (AC-4, AC-5, AC-31); bể thiếu mã số nhận diện thì có cảnh báo; mở lô xong thấy lô ở danh sách và chi tiết lô
- [ ] Trưởng trại lập và gửi duyệt kế hoạch tháng TEST (NV14), tạo yêu cầu cấp vật tư TEST (NV9), mở một sự cố TEST (NV7), giao một việc đột xuất cho công nhân (AC-24); thử thu hoạch lô TEST khi chưa có PCR âm tính phải bị chặn (AC-12)
- [ ] Công nhân ở khổ 375×812: vào thẳng Hôm nay, thấy việc được giao, 5 mục dưới chân màn đều mở được, chỉ thấy bể được giao (AC-8), ghi cho ăn và chỉ số nước, chỉ số ngoài ngưỡng tạo cảnh báo (AC-9), xác nhận cảnh báo; nút đủ lớn, không bị bàn phím che; không vào được màn văn phòng nào
- [ ] Trạng thái biên ở các biểu mẫu đã dùng (bỏ trống, số âm, số cực lớn, chữ vào ô số) báo lỗi tại ô và không mất dữ liệu đã nhập; mỗi bản ghi đã tạo vào danh sách dữ liệu thử; mỗi lỗi tái hiện lần hai rồi ghi theo định dạng của spec

## Comments

- 2026-12-02: Xong. Trưởng trại: L-01, L-11, L-13..L-17. Công nhân: L-06 (xác nhận gửi hai lần), L-17 (việc trùng), L-18. Mở lô/thu hoạch chưa kiểm được trên Vercel (không có đàn/mẻ).
