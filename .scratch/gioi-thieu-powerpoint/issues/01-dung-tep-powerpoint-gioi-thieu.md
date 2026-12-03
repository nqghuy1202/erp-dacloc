# 01: Dựng tệp PowerPoint giới thiệu hệ thống ERP Đắc Lộc

**What to build:** Một tệp PowerPoint khổ 16:9, 12 slide, tiếng Việt, để người dùng trình chiếu trước ban lãnh đạo Đắc Lộc, đúng thứ tự slide và các quyết định trong `spec.md` cùng thư mục tính năng. Nội dung rút gọn từ tệp PDF giới thiệu đã duyệt; câu chi tiết chuyển vào ghi chú người nói. Dùng lại sáu ảnh màn hình và hai logo đã có trong thư mục tài liệu giới thiệu. Tạo bằng một script dùng thư viện `pptxgenjs` cài ở thư mục tạm ngoài repo (người dùng đã cho phép); lưu script để dựng lại được và ghi cách chạy vào ghi chú đi kèm thư mục. Gửi tệp cho người dùng duyệt.

Không chạm mã ứng dụng, không thêm dependency vào dự án, không thêm ý mới so với tệp PDF, không chụp lại ảnh.

**Blocked by:** không

**Status:** dat

Lý do `can-nguoi`: lệnh test của repo không kiểm được nội dung và phần nhìn của tệp PowerPoint. Cần người dùng quyết: chữ trên từng slide, ghi chú người nói, bố cục ảnh và logo đã ổn chưa; tệp mở bằng Microsoft PowerPoint có lệch phông hay xuống dòng không.

**Vùng chạm:** tai-lieu-gioi-thieu

- [x] Tệp mở được, khổ 16:9, đủ 12 slide đúng thứ tự của spec, chữ tiếng Việt không vỡ dấu, không có chữ tràn khỏi slide hay đè lên ảnh (kiểm trên ảnh từng slide chuyển từ chính tệp đã dựng).
- [x] Slide bìa có tên hệ thống, dòng phụ, logo SDVICO, logo Đắc Lộc, dòng "Người trình bày: Nguyễn Quốc Gia Huy, SDVICO" và ngày 03/12/2026 ghi cố định; mỗi slide nội dung có logo SDVICO nhỏ và số slide.
- [x] Đủ sáu ảnh màn hình của tệp PDF, giữ đúng tỷ lệ, có chú thích kèm "số liệu minh hoạ"; chữ trên slide là chữ thật sửa được; slide nào cũng có ghi chú người nói.
- [x] Tệp không chứa: hiện trạng triển khai, bước tiếp theo, mốc thời gian, giá, cam kết, Vietsun, đăng nhập nhanh, ý nào không có trong tệp PDF đã duyệt.
- [x] Dựng lại được bằng lệnh đã ghi trong ghi chú đi kèm; lệnh test và lint của repo vẫn xanh; người dùng đã duyệt nội dung và phần nhìn.
## Comments

- 2026-12-03: Đã dựng bản đầu, 12 slide khổ 16:9, khoảng 2,8 MB, chưa commit. Đã chuyển tệp sang ảnh từng slide qua LibreOffice và xem cả 12 slide: đúng thứ tự, đủ sáu ảnh và hai logo, chữ không vỡ dấu, không tràn hay đè lên ảnh; slide nào cũng có ghi chú người nói. Trong lúc làm đã sửa ba lỗi trình bày (bảng vai trò vỡ cột, vài ý mất dấu đầu dòng, thẻ trống nhiều). Tiêu chí 1 đến 4 quan sát thấy đạt; chưa tích vì chờ người dùng duyệt.
  - Chưa kiểm trên Microsoft PowerPoint (máy không có); phông Arial, có thể lệch nhẹ xuống dòng.
  - Thư viện `pptxgenjs` cài ở thư mục tạm của phiên, ngoài repo; không đổi `package.json`.
- 2026-12-03: Người dùng đã duyệt nội dung và phần nhìn. Tích đủ năm tiêu chí, chuyển trạng thái `dat`. Chưa commit. Việc xem trên Microsoft PowerPoint vẫn chưa ai kiểm ngoài người dùng.

**Giao diện:** màu chủ đạo theo theme `dacloc` (ADR 0003), nền sáng, tương phản đủ khi chiếu; bảng chỉ dùng đường kẻ, không tô nền cả hàng.

**Tài liệu:** việc này chỉ thêm tài liệu, không sửa code. Nếu có chạm tệp code thì tìm doc trong `docs/app-map/` có trường `covers:` chứa tệp đó và cập nhật trong cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook). Không commit, không gửi tệp ra ngoài khi người dùng chưa bảo.
