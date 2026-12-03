# Spec: Tệp PowerPoint giới thiệu hệ thống ERP Đắc Lộc

**Status:** ready-for-agent

Nguồn: yêu cầu của người dùng ngày 2026-12-03 và các quyết định Q1–Q6 chốt trong phiên grill cùng ngày. Kế thừa spec và nội dung đã duyệt của tệp PDF giới thiệu (tính năng "giới thiệu hệ thống"). Người dùng là Nguyễn Quốc Gia Huy, thuộc công ty SDVICO. Tôn trọng ADR 0003 (nhận diện và theme `dacloc`) và ưu tiên số một của Đắc Lộc là an toàn sinh học.

## Problem Statement

Người dùng sẽ trình bày hệ thống trước ban lãnh đạo Đắc Lộc. Tệp PDF giới thiệu đã có nhưng được viết để đọc: khổ dọc, nhiều chữ, không hợp để chiếu lên màn hình trong lúc nói. Người dùng cần một bản trình chiếu cùng nội dung, mở được bằng PowerPoint và tự sửa được chữ trước buổi họp.

## Solution

Một tệp PowerPoint khổ ngang 16:9, 12 slide, tiếng Việt, mang logo SDVICO và logo Đắc Lộc, ghi người trình bày Nguyễn Quốc Gia Huy. Mỗi slide một ý, chữ lớn, ít chữ; phần chi tiết nằm trong ghi chú người nói. Nội dung và ảnh lấy từ tệp PDF đã duyệt, không thêm ý mới.

Các slide, theo thứ tự:

1. **Bìa:** "Hệ thống ERP Đắc Lộc", dòng phụ "Quản lý sản xuất giống thủy sản và kho vật tư", hai logo, "Người trình bày: Nguyễn Quốc Gia Huy, SDVICO", ngày 03/12/2026.
2. **Bài toán:** những điều Đắc Lộc cần ở một hệ thống quản lý.
3. **An toàn sinh học là ưu tiên số một:** hệ thống chặn khi chưa có bằng chứng an toàn; các điểm chặn chính.
4. **Toàn cảnh:** chuỗi năm mắt xích từ đàn bố mẹ tới thu hoạch và các nhóm chức năng.
5. **Sản xuất giống:** hồ sơ lô, kèm ảnh.
6. **Xét nghiệm:** kết quả quyết định bước tiếp theo, kèm ảnh.
7. **Kho vật tư:** tồn kho khớp với việc thực tế ở bể, kèm ảnh.
8. **Khai báo và hồ sơ cơ sở:** cơ sở, giấy xác nhận cơ sở nuôi, kèm ảnh.
9. **Tổng quan và truy xuất:** ban giám đốc nhìn toàn khu, tra mã lô và QR, kèm ảnh.
10. **Hai cách dùng:** web văn phòng và ứng dụng hiện trường dùng được khi mất mạng, kèm ảnh điện thoại.
11. **Vai trò và phân quyền:** mỗi vị trí thấy đúng phần việc của mình.
12. **Liên hệ:** SDVICO và tên người trình bày.

## User Stories

1. Là người trình bày, tôi muốn một bản trình chiếu khổ ngang 16:9, để chiếu vừa màn hình và máy chiếu phòng họp.
2. Là người trình bày, tôi muốn mỗi slide chỉ một ý với chữ lớn, để người ngồi xa vẫn đọc được.
3. Là người trình bày, tôi muốn có ghi chú người nói ở từng slide, để nhớ các chi tiết không đưa lên màn hình.
4. Là người trình bày, tôi muốn chữ trên slide là chữ thật, để tự sửa trong PowerPoint trước buổi họp.
5. Là người trình bày, tôi muốn tên mình và SDVICO trên slide bìa và slide liên hệ, để người nghe biết hỏi ai.
6. Là người của SDVICO, tôi muốn logo SDVICO xuất hiện trên bìa và ở góc mỗi slide, để bản trình chiếu mang danh công ty.
7. Là lãnh đạo Đắc Lộc, tôi muốn thấy logo Đắc Lộc trên bìa, để biết bản trình chiếu làm riêng cho cơ sở mình.
8. Là lãnh đạo Đắc Lộc, tôi muốn thấy an toàn sinh học có slide riêng ngay đầu, để biết hệ thống theo đúng ưu tiên của cơ sở.
9. Là lãnh đạo Đắc Lộc, tôi muốn thấy chuỗi sản xuất giống trên một hình, để nắm toàn cảnh trước khi đi vào từng phần.
10. Là lãnh đạo Đắc Lộc, tôi muốn xem ảnh màn hình thật đủ lớn trên slide, để thấy hệ thống đã chạy.
11. Là lãnh đạo Đắc Lộc, tôi muốn mỗi nhóm chức năng có một slide riêng, để dễ hỏi lại từng phần.
12. Là phụ trách kho, phòng xét nghiệm hay quản lý trại, tôi muốn thấy slide về phần việc của mình, để biết hệ thống hỗ trợ gì.
13. Là lãnh đạo Đắc Lộc, tôi muốn thấy bảng vai trò ngắn gọn, để yên tâm về phân quyền.
14. Là người nghe, tôi muốn ảnh có chú thích "số liệu minh hoạ", để không nhầm với số liệu thật của cơ sở.
15. Là người của SDVICO, tôi muốn bản trình chiếu nói đúng những gì tệp PDF đã duyệt nói, để hai tài liệu không lệch nhau.
16. Là người của SDVICO, tôi muốn bản trình chiếu không nêu hiện trạng triển khai, bước tiếp theo, giá, thời hạn, phần mềm kế toán hay tính năng đăng nhập nhanh, theo đúng điều đã chốt.
17. Là người trình bày, tôi muốn màu sắc theo nhận diện Đắc Lộc trong ứng dụng, để slide và sản phẩm nhìn liền một khối.
18. Là người trình bày, tôi muốn tệp mở được bằng Microsoft PowerPoint và các phần mềm tương thích, để chiếu trên máy nào cũng được.
19. Là người trình bày, tôi muốn tệp nằm cạnh tệp PDF, để tìm một chỗ là có cả hai.
20. Là người của SDVICO, tôi muốn dựng lại được tệp từ nguồn, để cập nhật khi nội dung thay đổi.

## Implementation Decisions

- **Dạng tệp:** PowerPoint (`.pptx`), khổ 16:9, 12 slide. Chữ là hộp chữ thật, sửa được; ảnh màn hình và logo là ảnh chèn; không xuất slide thành ảnh phẳng.
- **Cách tạo:** một script dựng tệp bằng thư viện `pptxgenjs`. Thư viện được cài vào thư mục tạm của phiên, ngoài repo; không thêm dependency vào dự án (người dùng đã cho phép cài, Q4). Script dựng lưu trong thư mục tài liệu giới thiệu để dựng lại được; ghi chú đi kèm nêu rõ cần cài thư viện ở đâu trước khi chạy.
- **Nội dung:** rút gọn từ tệp PDF đã duyệt; mỗi slide một tiêu đề và tối đa khoảng năm ý ngắn. Câu chi tiết của tệp PDF chuyển vào ghi chú người nói của slide tương ứng. Không thêm chức năng, số liệu hay cam kết nào ngoài tệp PDF.
- **Ảnh và logo:** dùng lại sáu ảnh màn hình và hai logo đã có trong thư mục tài liệu giới thiệu; không tải lại, không chụp lại. Ảnh giữ đúng tỷ lệ, có chú thích ngắn kèm "số liệu minh hoạ". Logo SDVICO chỉ dùng cỡ nhỏ vì độ phân giải thấp.
- **Trình bày:** màu chủ đạo xanh của theme `dacloc`, nền sáng, chữ đậm đủ tương phản khi chiếu. Slide bìa nền xanh đậm giống bìa tệp PDF. Mỗi slide nội dung có logo SDVICO nhỏ và số slide ở chân. Bảng vai trò chỉ dùng đường kẻ, không tô nền cả hàng. Dùng phông có sẵn trên cả macOS và Windows để ít lệch khi mở ở máy khác.
- **Những thứ không xuất hiện:** như tệp PDF: hiện trạng triển khai, bước tiếp theo, mốc thời gian, giá, cam kết, Vietsun, đăng nhập nhanh, chức danh hay cách liên hệ chưa được cung cấp.
- **Giá trị cố định:** ngày trên bìa 03/12/2026, ghi tay trong nguồn.
- **Không chạm mã ứng dụng:** không sửa route, service, schema, migration hay cấu hình build.
- **Quyền:** không commit, không gửi tệp ra ngoài khi người dùng chưa bảo.

## Testing Decisions

- Lệnh test của repo không kiểm được nội dung và phần nhìn của tệp PowerPoint; đây là việc chỉ thêm tài liệu, thuộc ca miễn test "doc-only" của repo.
- Cổng kiểm là người dùng duyệt bằng mắt. Trước khi đưa duyệt, người làm tự kiểm các điểm khách quan trên chính tệp đã dựng: mở được, khổ 16:9, đủ 12 slide đúng thứ tự, đủ sáu ảnh và hai logo, chữ tiếng Việt không vỡ dấu, không có chữ tràn khỏi slide hay đè lên ảnh, slide nào cũng có ghi chú người nói, không chứa nội dung đã loại.
- Kiểm bằng cách chuyển tệp sang ảnh từng slide qua LibreOffice rồi xem từng slide. Giới hạn: không có Microsoft PowerPoint trên máy làm, nên khi mở bằng PowerPoint có thể lệch nhẹ về phông chữ và xuống dòng; việc này người dùng tự xem khi duyệt.
- Lệnh test và lint hiện có của repo vẫn phải xanh.

## Out of Scope

- Hiệu ứng chuyển slide, hoạt hình, video, âm thanh.
- Bản tiếng Anh, bản Keynote hay Google Slides.
- Viết lại nội dung khác với tệp PDF đã duyệt; chụp lại ảnh màn hình.
- Gửi tệp cho Đắc Lộc, đưa lên web.

## Further Notes

- Ticket của việc này đặt `can-nguoi`: cần người dùng duyệt chữ trên từng slide, ghi chú người nói, bố cục ảnh và logo.
- Dữ liệu trong ảnh là dữ liệu mẫu đã được chỉnh cho giống một ngày làm việc bình thường (xem ghi chú của ticket tệp PDF).
