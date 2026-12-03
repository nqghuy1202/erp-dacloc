# 01: Dựng tệp PDF giới thiệu hệ thống ERP Đắc Lộc

**What to build:** Một tệp PDF khổ A4 dọc, 8 đến 12 trang, tiếng Việt, giới thiệu hệ thống với ban lãnh đạo Đắc Lộc, đúng sáu phần và các quyết định trong `spec.md` cùng thư mục tính năng. Làm trọn một lượt: tải logo SDVICO (đã được người dùng cho phép) và lưu vào thư mục tài liệu giới thiệu; chụp sáu ảnh màn hình từ bản chạy cục bộ với dữ liệu mẫu; viết nguồn là một trang HTML tĩnh có CSS in ấn; dựng PDF bằng trình duyệt của Playwright đã cài sẵn; ghi lại lệnh dựng trong ghi chú đi kèm thư mục; gửi tệp PDF cho người dùng duyệt.

Nội dung viết từ tài liệu sẵn có của repo và đối chiếu với hệ thống đang chạy; chức năng chưa có thì không đưa vào. Không chạm mã ứng dụng, không thêm dependency.

**Blocked by:** không

**Status:** dat

Lý do `can-nguoi`: lệnh test của repo không kiểm được nội dung và phần nhìn của tệp PDF. Cần người dùng quyết: nội dung từng phần đã đúng ý chưa, sáu ảnh và hai logo đã ổn chưa, giọng văn đã hợp với ban lãnh đạo Đắc Lộc chưa.

**Vùng chạm:** tai-lieu-gioi-thieu

- [x] Tệp PDF mở được, khổ A4 dọc, 8 đến 12 trang, không có trang trắng thừa, không có chữ hay ảnh bị cắt ở mép trang, chữ tiếng Việt không vỡ dấu (kiểm trên từng trang của PDF đã dựng, không chỉ trên trang HTML).
- [x] Đủ sáu phần đúng thứ tự của spec; bìa có tên hệ thống, dòng phụ, logo SDVICO, logo Đắc Lộc, dòng "Người trình bày: Nguyễn Quốc Gia Huy, SDVICO" và ngày 03/12/2026 ghi cố định; chân trang có logo SDVICO và số trang.
- [x] Đủ sáu ảnh màn hình thật (Tổng quan, sản xuất giống, Xét nghiệm, Kho vật tư, Cơ sở và giấy xác nhận, Hiện trường cỡ điện thoại), chế độ sáng, tiếng Việt, chụp từ bản chạy cục bộ với dữ liệu mẫu; mỗi ảnh có chú thích một dòng và ghi chú "số liệu minh hoạ".
- [x] Tệp không chứa: hiện trạng triển khai, bước tiếp theo, mốc thời gian, giá, cam kết, Vietsun, đăng nhập nhanh, số liệu hay lời chứng thực bịa, chức danh và cách liên hệ chưa được cung cấp.
- [x] Dựng lại được bằng một lệnh đã ghi trong ghi chú đi kèm; lệnh test và lint của repo vẫn xanh; người dùng đã duyệt nội dung và phần nhìn.

## Comments

- 2026-12-03: Đã dựng bản đầu, 11 trang A4 dọc, khoảng 1,7 MB, chưa commit. Đã xem từng trang của PDF (chuyển thành ảnh): đủ sáu phần đúng thứ tự, đủ sáu ảnh có chú thích và ghi chú "số liệu minh hoạ", hai logo hiện đủ, chữ không vỡ dấu, không tràn hay cắt mép; lệnh dựng tự báo lỗi nếu nội dung tràn trang. Lint sạch, 142 test xanh (nhánh `chore/vercel-framework`). Tiêu chí 1 đến 4 quan sát thấy đạt; chưa tích vì chờ người dùng duyệt nội dung và phần nhìn.
  - Ảnh chụp từ bản chạy cục bộ cổng 3210 (cơ sở dữ liệu riêng trong Docker). Màn Cơ sở lúc đầu trống nên đã nạp cơ sở và giấy xác nhận mẫu của repo vào cơ sở dữ liệu thử đó.
  - Cần người dùng biết: dữ liệu mẫu cho ra ảnh kém đẹp (Tổng quan 0% và mọi trại "Chậm", mẫu xét nghiệm đều "Quá hạn", vật tư đều "Dưới mức", việc hiện trường "Trễ 5 giờ"); ảnh Cơ sở hiện tên, mã số doanh nghiệp, địa chỉ, điện thoại, email của Đắc Lộc lấy từ tệp mẫu của repo; logo Đắc Lộc trong repo chỉ 115×125 px.
- 2026-12-03 (người dùng bảo làm đẹp dữ liệu mẫu rồi chụp lại): đã chỉnh cơ sở dữ liệu thử cục bộ cho giống một ngày làm việc bình thường, chụp lại cả sáu ảnh và dựng lại PDF (11 trang, khoảng 1,6 MB); đã xem lại các trang có ảnh. Không chạm Supabase, không sửa seed hay mã ứng dụng.
  - Thu hoạch 8 lô đủ điều kiện ở 8 trại bằng đúng hàm thu hoạch của hệ thống (Tổng quan: 11,2 triệu PL, đạt 89% so với mốc, còn hai trại "Chậm").
  - Sửa thẳng bằng SQL: hạn của 10 mẫu xét nghiệm đang chờ (còn một mẫu quá hạn 2 giờ); đóng 9 cảnh báo cũ, hai cảnh báo còn lại mới 25 và 50 phút; đánh dấu xong các việc khung 02:00 và 06:00; hạ mức tồn tối thiểu của vật tư cho hợp với tồn mẫu và thêm hai giao dịch xuất để còn hai dòng "Dưới mức".
  - Ảnh hồ sơ lô đổi sang một lô khác của Trại giống 1 vì lô cũ đã được thu hoạch.
- 2026-12-03: Người dùng đã duyệt nội dung và phần nhìn của bản hai. Tích đủ năm tiêu chí, chuyển trạng thái `dat`. Chưa commit.

**Giao diện:** màu chủ đạo theo theme `dacloc` (ADR 0003), nền trắng, tương phản đủ để in; bảng (nếu có) chỉ dùng đường kẻ, không tô nền cả hàng.

**Tài liệu:** việc này chỉ thêm tài liệu, không sửa code. Nếu có chạm tệp code thì tìm doc trong `docs/app-map/` có trường `covers:` chứa tệp đó và cập nhật trong cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook). Không commit, không gửi tệp ra ngoài khi người dùng chưa bảo.
