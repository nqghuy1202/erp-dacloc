# 05: Vercel — xét nghiệm và thủ kho

**What to build:** Trên bản Vercel, kỹ thuật viên xét nghiệm (`ktv_xn_01`) xử lý mẫu của lô TEST, rồi thủ kho (`tk_kho_01`) đi hết chuỗi kho với dữ liệu `TEST-` và cấp phát yêu cầu TEST của trưởng trại. Sau ticket này lô TEST có kết quả PCR hợp lệ và trại có một phiếu kiểm kê TEST chờ duyệt.

**Blocked by:** 04

**Status:** can-nguoi

Cần người: người dùng gõ mật khẩu của `ktv_xn_01` và `tk_kho_01` (2 lần).

**Vùng chạm:** bản Vercel, dữ liệu thử Supabase, báo cáo kiểm thử

- [ ] Xét nghiệm: hàng đợi mẫu (S8) hiện mẫu quá hạn bằng chip, không tô nền cả hàng; nhập và chốt phiếu kết quả cho lô TEST có bước xác nhận (S9); chỉ thao tác trên phiếu của lô TEST, không chốt hay huỷ phiếu mẫu có sẵn
- [ ] Xét nghiệm xem được Trại, Đàn bố mẹ, Lô nhưng không có nút sửa; gõ thẳng địa chỉ Kho, Kế hoạch, Mẻ đẻ, Sự cố, Cài đặt thì về trang chính
- [ ] Thủ kho: tồn kho (S10) hiện kho tổng và kho trại kể cả dòng tồn 0; lập và chốt phiếu nhập TEST có bước xác nhận (S11); vật tư bị cấm không nhập được (AC-15, chỉ thử nếu dữ liệu mẫu đã có vật tư gắn cờ cấm, nếu không ghi "chưa kiểm được")
- [ ] Thủ kho cấp phát yêu cầu TEST theo hạn dùng gần nhất (AC-16), tồn giảm đúng số; lập phiếu kiểm kê TEST có một dòng lệch lớn và phiếu chuyển sang chờ duyệt, tồn chưa đổi (AC-18); gõ thẳng địa chỉ màn Sản xuất, Xét nghiệm, Cài đặt thì về trang chính
- [ ] Trạng thái biên ở các biểu mẫu đã dùng báo lỗi tại ô; mỗi bản ghi đã tạo vào danh sách dữ liệu thử; mỗi lỗi tái hiện lần hai rồi ghi theo định dạng của spec

## Comments

- 2026-12-02: Xong. Xét nghiệm: cổng quyền khớp, L-19; không chốt/huỷ phiếu mẫu. Thủ kho: AC-15/16/18 đạt, L-20, L-21; tạo PN-2612-G8TB, cấp YC-2612-FRS8, KK-2612-JTQ7.
