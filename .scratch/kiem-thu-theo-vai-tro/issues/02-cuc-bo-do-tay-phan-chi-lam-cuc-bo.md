# 02: Cục bộ — dò tay phần chỉ làm ở cục bộ

**What to build:** Dò tay qua trình duyệt, trên bản cục bộ của ticket 01, những chức năng không nên hoặc không thể thử trên bản Vercel: tạo tài khoản, khoá đăng nhập, hiện trường mất mạng, và các thao tác phá huỷ trên dữ liệu mẫu. Xong thì gỡ sạch môi trường cục bộ.

**Blocked by:** 01

**Status:** can-nguoi

Lý do `can-nguoi`: dò tay qua trình duyệt, không có tiêu chí kiểm được bằng lệnh test; chạy trực tiếp trong phiên. Không cần người quyết gì thêm.

**Vùng chạm:** môi trường cục bộ, báo cáo kiểm thử

- [ ] Quản trị tạo người dùng (S16): tên theo quy ước, gán vai trò và trại, mã trùng bị từ chối (AC-26, AC-52), mật khẩu ngắn bị từ chối, tạo xong thấy trong danh sách và đăng nhập được bằng mã gõ hoa lẫn thường
- [ ] Sai mật khẩu 5 lần: lần thứ 6 báo đang khoá bằng lời, không lộ tài khoản có tồn tại hay không; ghi chú hạn chế "khoá trong bộ nhớ một tiến trình" vào báo cáo
- [ ] Hiện trường ở khổ 375×812: ghi nhật ký khi mất mạng, có lại mạng thì tự đồng bộ, đồng bộ lặp không trừ kho hai lần (AC-6, AC-7); công nhân không ghi được bể không được giao (AC-8)
- [ ] Thao tác phá huỷ có bước xác nhận và cho kết quả đúng: huỷ lô, huỷ mẻ, huỷ phiếu xét nghiệm, từ chối yêu cầu cấp, khai giấy mới thay giấy cũ (AC-55, AC-56)
- [ ] Mỗi lỗi tìm thấy được tái hiện lần hai rồi ghi theo định dạng của spec; môi trường cục bộ (container, tệp môi trường, dữ liệu thử) đã gỡ sạch

## Comments

- 2026-12-02: Xong một phần. Cổng quyền 9 vai trò × 23 màn khớp; tìm ra L-01..L-08. Chưa dò tay: mở lô, thu hoạch, chốt phiếu, huỷ lô/mẻ, thay giấy (có test tích hợp đạt).
