# 06: Vercel — trưởng trại lượt 2 và Ban giám đốc

**What to build:** Trên bản Vercel, trưởng trại mẫu (`TT01`) khép chuỗi sản xuất và kho của dữ liệu TEST (thu hoạch, QR, duyệt kiểm kê), rồi Ban giám đốc (`gd_bgd_01`) duyệt kế hoạch và xem toàn cảnh. Sau ticket này bốn luồng xuyên vai trò của spec đã đi trọn một vòng.

**Blocked by:** 05

**Status:** can-nguoi

Cần người: người dùng gõ mật khẩu của `TT01` (lần hai) và `gd_bgd_01` (2 lần).

**Vùng chạm:** bản Vercel, dữ liệu thử Supabase, báo cáo kiểm thử

- [ ] Trưởng trại thu hoạch lô TEST đã có PCR âm tính hợp lệ: có bước xác nhận, tạo lô thành phẩm kèm QR, bể về chờ vệ sinh và không nhận lô mới (AC-13, AC-31); trang tem và trang truy xuất theo mã mở được
- [ ] Trưởng trại duyệt phiếu kiểm kê TEST lệch lớn và tồn được điều chỉnh đúng (AC-18); yêu cầu cấp TEST hiện trạng thái đã cấp
- [ ] BGĐ: Tổng quan (S1) khớp số liệu ở các màn nguồn và xếp hạng trại theo % đạt kế hoạch (AC-19, AC-22); duyệt kế hoạch TEST và kế hoạch thành mốc (AC-21); thấy mọi trại; Thông báo có cảnh báo leo thang nếu dữ liệu đã có (AC-10)
- [ ] BGĐ tra QR của lô thành phẩm TEST thấy đủ chuỗi từ bố mẹ tới thu hoạch (AC-14); xem Tổng quan khai báo và Cơ sở nhưng không có nút soạn; gõ thẳng địa chỉ Danh mục, Người dùng, Hiện trường thì về trang chính
- [ ] Mỗi bản ghi đã tạo vào danh sách dữ liệu thử; mỗi lỗi tái hiện lần hai rồi ghi theo định dạng của spec; luồng nào trong bốn luồng xuyên vai trò không đi trọn được thì ghi rõ đứt ở bước nào

## Comments

- 2026-12-02: Xong. Trưởng trại duyệt KK-2612-JTQ7 (AC-18 đạt), L-22, L-23. BGĐ duyệt kế hoạch TEST (AC-21 đạt), cổng quyền khớp.
