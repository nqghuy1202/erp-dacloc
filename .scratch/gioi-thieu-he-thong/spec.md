# Spec: Tệp PDF giới thiệu hệ thống ERP Đắc Lộc

**Status:** ready-for-agent

Nguồn: yêu cầu của người dùng ngày 2026-12-03 và các quyết định Q1–Q11 chốt trong phiên grill cùng ngày. Người dùng là Nguyễn Quốc Gia Huy, thuộc công ty SDVICO. Tôn trọng ADR 0003 (nhận diện và theme `dacloc`) và ưu tiên số một của Đắc Lộc là an toàn sinh học (họp 2026-11).

## Problem Statement

SDVICO cần một tài liệu ngắn để giới thiệu hệ thống ERP với ban lãnh đạo Đắc Lộc. Hiện chỉ có tài liệu nội bộ (khảo sát, biên bản họp, bản đồ chức năng) viết cho người làm phần mềm, không đưa cho khách đọc được. Ban lãnh đạo cần nắm nhanh hệ thống làm được gì cho công việc của họ mà không phải đăng nhập và tự dò từng màn.

## Solution

Một tệp PDF khổ A4 dọc, 8 đến 12 trang, tiếng Việt, mang logo SDVICO và logo Đắc Lộc, ghi người trình bày Nguyễn Quốc Gia Huy. Tệp đi từ bài toán của Đắc Lộc tới những việc hệ thống làm được, minh hoạ bằng ảnh chụp màn hình thật của hệ thống. Giọng văn giới thiệu, ít thuật ngữ kỹ thuật.

Các phần, theo thứ tự:

1. **Bìa:** tên "Hệ thống ERP Đắc Lộc", dòng phụ "Quản lý sản xuất giống thủy sản và kho vật tư", logo SDVICO, logo Đắc Lộc, dòng "Người trình bày: Nguyễn Quốc Gia Huy, SDVICO", ngày 03/12/2026.
2. **Bài toán của Đắc Lộc:** quản lý khu sản xuất giống thủy sản công nghệ cao, an toàn sinh học là ưu tiên số một, đứng trên quản trị.
3. **Hệ thống làm được gì:** phần chính của tệp, viết kỹ theo từng nhóm chức năng: sản xuất giống từ tôm bố mẹ tới thu hoạch có mã QR; xét nghiệm và việc chặn khi thiếu bằng chứng an toàn; kho vật tư; khai báo, cơ sở và giấy xác nhận cơ sở nuôi; tổng quan cho lãnh đạo.
4. **Hai cách dùng:** web cho văn phòng và ứng dụng hiện trường trên điện thoại, dùng được khi mất mạng rồi tự gửi lại khi có mạng.
5. **Vai trò và phân quyền:** mỗi phòng ban và vị trí thấy đúng phần việc của mình; giao diện song ngữ Việt và Anh.
6. **Liên hệ:** SDVICO và tên người trình bày.

## User Stories

1. Là lãnh đạo Đắc Lộc, tôi muốn đọc một tài liệu ngắn bằng tiếng Việt, để nắm hệ thống làm được gì mà không cần đăng nhập.
2. Là lãnh đạo Đắc Lộc, tôi muốn thấy bài toán của chính cơ sở mình được nêu lại đúng, để tin rằng bên làm phần mềm hiểu việc của mình.
3. Là lãnh đạo Đắc Lộc, tôi muốn thấy an toàn sinh học được đặt lên đầu, để biết hệ thống theo đúng ưu tiên của cơ sở.
4. Là lãnh đạo Đắc Lộc, tôi muốn thấy chuỗi sản xuất giống từ bố mẹ tới thu hoạch được mô tả liền mạch, để hình dung hệ thống theo dõi một lô giống ra sao.
5. Là lãnh đạo Đắc Lộc, tôi muốn biết hệ thống chặn việc gì khi thiếu kết quả xét nghiệm, để yên tâm về kiểm soát dịch bệnh.
6. Là lãnh đạo Đắc Lộc, tôi muốn biết mã QR lúc thu hoạch dùng để làm gì, để hiểu giá trị truy xuất nguồn gốc.
7. Là phụ trách kho, tôi muốn thấy phần kho vật tư làm được gì, để biết việc nhập, xuất, kiểm kê được hỗ trợ thế nào.
8. Là phụ trách hồ sơ, tôi muốn thấy phần cơ sở và giấy xác nhận cơ sở nuôi, để biết hồ sơ pháp lý được quản lý ở đâu.
9. Là quản lý trại, tôi muốn biết công nhân ghi việc tại bể bằng điện thoại kể cả khi mất mạng, để tin rằng số liệu hiện trường không bị mất.
10. Là lãnh đạo Đắc Lộc, tôi muốn biết mỗi phòng ban chỉ thấy phần việc của mình, để yên tâm về phân quyền.
11. Là lãnh đạo Đắc Lộc, tôi muốn xem ảnh màn hình thật, để biết đây là hệ thống đã chạy chứ không phải bản vẽ.
12. Là người đọc, tôi muốn mỗi ảnh có một dòng chú thích ngắn, để hiểu ảnh đang cho thấy điều gì.
13. Là người đọc, tôi muốn tệp không dài quá 12 trang, để đọc xong trong một lần.
14. Là người đọc, tôi muốn in tệp ra giấy A4 vẫn rõ chữ và ảnh, để mang vào cuộc họp.
15. Là người của SDVICO, tôi muốn logo SDVICO có trên bìa và chân trang, để tài liệu mang danh công ty.
16. Là người trình bày, tôi muốn tên mình ghi trên bìa và trang liên hệ, để người đọc biết hỏi ai.
17. Là người của SDVICO, tôi muốn tệp chỉ mô tả chức năng đã chạy được, để không hứa điều hệ thống chưa làm.
18. Là người của SDVICO, tôi muốn tệp không nêu giá, thời hạn, hiện trạng triển khai hay bước tiếp theo, để các việc đó được trao đổi riêng.
19. Là người của SDVICO, tôi muốn tệp không nhắc tới phần mềm kế toán của Đắc Lộc, theo đúng yêu cầu đã chốt.
20. Là người của SDVICO, tôi muốn giữ được tệp nguồn để sửa chữ rồi dựng lại PDF, để cập nhật khi hệ thống thay đổi.
21. Là người của SDVICO, tôi muốn màu sắc tài liệu theo nhận diện Đắc Lộc đang dùng trong ứng dụng, để tài liệu và sản phẩm nhìn liền một khối.
22. Là người đọc, tôi muốn ảnh chụp không lộ thông tin thật của ai, để tài liệu chuyển tiếp được.

## Implementation Decisions

- **Dạng nguồn:** một trang HTML tĩnh kèm ảnh, đặt trong một thư mục tài liệu giới thiệu riêng của repo, tách khỏi mã ứng dụng. Trang dùng CSS in ấn (khổ A4 dọc, ngắt trang theo phần, chân trang có logo SDVICO và số trang).
- **Dựng PDF:** dùng trình duyệt của Playwright đã cài sẵn trong repo để in trang HTML ra PDF. Không thêm dependency. Việc dựng lặp lại được bằng một lệnh, ghi trong ghi chú đi kèm thư mục.
- **Không chạm mã ứng dụng:** không sửa route, service, schema, migration hay cấu hình build. Tệp giới thiệu không được ứng dụng phục vụ ra web.
- **Logo SDVICO:** tải một lần đúng tệp logo ở đầu trang chủ sdvico.vn (ảnh PNG vuông 350×350 px, khoảng 88 KB), lưu vào thư mục tài liệu giới thiệu. Chỉ dùng ở cỡ nhỏ trên bìa và chân trang vì độ phân giải thấp. Người dùng gửi tệp gốc nét hơn thì thay vào.
- **Logo Đắc Lộc:** dùng tệp nhận diện đã có trong repo.
- **Màu và chữ:** lấy màu chủ đạo từ theme `dacloc` (ADR 0003); nền trắng, chữ đậm đủ tương phản khi in. Không tô nền cả hàng trong bảng; bảng (nếu có) chỉ dùng đường kẻ.
- **Ảnh chụp màn hình:** sáu màn, chụp từ bản chạy cục bộ nối cơ sở dữ liệu riêng với dữ liệu mẫu, chế độ sáng, tiếng Việt: Tổng quan; một màn sản xuất giống (lô hoặc bể); Xét nghiệm; Kho vật tư; Cơ sở và giấy xác nhận; ứng dụng Hiện trường ở cỡ điện thoại. Không chụp từ bản đang phục vụ người dùng. Mỗi ảnh có chú thích một dòng kèm ghi chú nhỏ "số liệu minh hoạ".
- **Nội dung:** viết từ tài liệu sẵn có của repo (khảo sát, biên bản họp 2026-11, bản đồ chức năng) và đối chiếu với hệ thống đang chạy; chức năng nào chưa có trong hệ thống thì không đưa vào. Không có số liệu bịa, không có lời chứng thực, không có con số hiệu quả.
- **Những thứ không xuất hiện trong tệp:** hiện trạng triển khai, bước tiếp theo, mốc thời gian, giá, cam kết, phần mềm kế toán Vietsun, chức danh hay số điện thoại, email của người trình bày (chưa được cung cấp), tính năng đăng nhập nhanh (chỉ phục vụ demo).
- **Giá trị cố định:** ngày trên bìa là 03/12/2026, ghi tay trong nguồn, không lấy theo giờ hệ thống lúc dựng.
- **Quyền:** tải logo từ sdvico.vn đã được người dùng cho phép. Không commit, không gửi tệp ra ngoài khi người dùng chưa bảo.

## Testing Decisions

- Lệnh test của repo không kiểm được nội dung và phần nhìn của một tệp PDF, nên không thêm test tự động; đây là việc chỉ thêm tài liệu, thuộc ca miễn test "doc-only" của repo.
- Cổng kiểm là người dùng duyệt bằng mắt. Trước khi đưa duyệt, người làm tự kiểm các điểm khách quan: tệp mở được, đúng khổ A4 dọc, số trang trong khoảng 8 đến 12, đủ sáu phần đúng thứ tự, đủ sáu ảnh, hai logo hiện đủ, chữ tiếng Việt không vỡ dấu, không có trang trắng thừa, không có chữ hay ảnh bị cắt ở mép trang, không chứa các nội dung đã loại.
- Kiểm bằng cách mở từng trang của PDF đã dựng (chuyển trang thành ảnh để nhìn), không chỉ nhìn trang HTML.
- Lệnh test và lint hiện có của repo vẫn phải xanh sau khi thêm thư mục tài liệu.

## Out of Scope

- Bản tiếng Anh, bản trình chiếu khổ ngang, bản in thương mại.
- Hướng dẫn sử dụng cho nhân viên, hồ sơ kỹ thuật, báo giá, kế hoạch triển khai.
- Sửa giao diện ứng dụng để ảnh chụp đẹp hơn.
- Đưa tệp lên web, gửi email hay Zalo cho Đắc Lộc.
- Vẽ lại logo SDVICO ở độ phân giải cao.

## Further Notes

- Bản chạy thử cục bộ của lô đăng nhập nhanh (cổng 3210, cơ sở dữ liệu riêng trong Docker, dữ liệu mẫu) đang bật và dùng được để chụp ảnh; tên người trong ảnh là tên mẫu.
- Ticket của việc này đặt `can-nguoi`: cần người dùng duyệt nội dung từng phần, ảnh và logo.
- Suy ra từ câu trả lời Q8: vì bỏ phần hiện trạng, tệp không có câu nào nói hệ thống đang chạy dữ liệu mẫu ngoài ghi chú "số liệu minh hoạ" dưới ảnh.
