# Spec: Đưa Giấy xác nhận cơ sở nuôi số 01/2026 vào khai báo

**Status:** ready-for-agent

Nguồn: Giấy xác nhận số 01/2026 (Mẫu số 27.NT, UBND xã Xuân Lộc cấp lần 1 ngày 25/11/2026) và các quyết định chốt trong phiên grill ngày 2026-12-01. Spec này là một lát của story E5-02 (Cơ sở, Khu–ao–bể) trong bảng story của dự án.

## Problem Statement

Đắc Lộc vừa được cấp Giấy xác nhận cơ sở nuôi cho 48 bể tại Thôn 4, xã Xuân Lộc. Đây là dữ liệu có dấu đầu tiên dự án nhận được về cơ sở vật chất thật của Đắc Lộc, nhưng hệ thống chưa chứa được nó:

- Hệ thống chưa có khái niệm "cơ sở" và chưa có chỗ lưu giấy xác nhận.
- Bể chỉ có mã nội bộ và thể tích m³. Bể chưa có mã số nhận diện do cơ quan cấp, chưa có diện tích m², địa chỉ, và chưa biết bể được đăng ký nuôi đối tượng nào.
- Loại trại chỉ có "bố mẹ" và "giống". Cả 48 bể trên giấy là bể nuôi tôm hùm trên bờ, không thuộc loại nào trong hai loại đó.
- Danh mục loài có một mục "Tôm hùm" chung, trong khi giấy tách rõ tôm hùm bông (mã II17) và tôm hùm xanh (mã II23).
- Dữ liệu trại và bể đang có là mẫu dựng từ số liệu công khai ("3 trại bố mẹ + 11 trại giống"), chưa được Đắc Lộc xác nhận, và tài liệu của dự án đang viết như thể đó là hiện trạng.

Hệ quả: người quản trị không thể khai đúng cơ sở thật, và khi cơ quan quản lý hoặc đoàn đánh giá hỏi "bể này mã số gì, đăng ký nuôi gì" thì hệ thống không trả lời được.

## Solution

Người quản trị khai một Cơ sở, nhập Giấy xác nhận gắn với cơ sở đó, và nạp danh sách bể của giấy bằng một tệp. Sau khi nạp:

- Hệ thống có 3 trại loại "nuôi thương phẩm" (Trại 1, Trại A, Trại B) với 48 bể. Mỗi bể mang mã số nhận diện, diện tích m², địa chỉ và đối tượng nuôi đăng ký đúng như trên giấy.
- Danh mục loài có tôm hùm bông và tôm hùm xanh, mỗi loài kèm mã danh mục và tên khoa học.
- Mọi vai trò xem được giấy và các thông tin này ở trang khai báo; ở những màn đang hiện bể, người dùng thấy mã số nhận diện và diện tích.
- Khi mở lô, hệ thống chặn nếu loài của lô khác đối tượng đăng ký của bể, và cảnh báo nếu bể chưa có mã số nhận diện.

Dữ liệu thật của giấy đi kèm dự án dưới dạng một tệp dữ liệu 48 dòng, được test kiểm đủ và đúng. Lô việc này không đụng cơ sở dữ liệu đang chạy và không sửa dữ liệu mẫu.

## User Stories

1. Là quản trị hệ thống, tôi muốn khai một Cơ sở với tên tổ chức, mã số doanh nghiệp, địa chỉ, điện thoại, email, để hệ thống có pháp nhân đúng như trên giấy.
2. Là quản trị hệ thống, tôi muốn hệ thống từ chối cơ sở trùng mã, để không có hai bản ghi cho một cơ sở.
3. Là quản trị hệ thống, tôi muốn nhập một Giấy xác nhận gắn với cơ sở, gồm số giấy, lần cấp, ngày cấp, cơ quan cấp, để giấy là một bản ghi tra cứu được.
4. Là quản trị hệ thống, tôi muốn nạp danh sách bể của giấy bằng một tệp, để không phải gõ tay 48 dòng.
5. Là quản trị hệ thống, tôi muốn dòng lỗi trong tệp được trả về kèm số dòng và lý do, còn dòng hợp lệ vẫn được lưu, để tôi sửa đúng chỗ sai.
6. Là quản trị hệ thống, tôi muốn nạp lại cùng một tệp mà không sinh bể trùng, để việc nạp lại là an toàn.
7. Là quản trị hệ thống, tôi muốn trại chưa có trong hệ thống được tạo khi nạp giấy với loại "nuôi thương phẩm", để 3 trại của giấy xuất hiện mà không cần khai trước.
8. Là quản trị hệ thống, tôi muốn hệ thống từ chối mã số nhận diện sai định dạng hoặc trùng với bể khác, để dữ liệu pháp lý không bị bẩn.
9. Là quản trị hệ thống, tôi muốn hệ thống từ chối dòng có mã đối tượng nuôi chưa có trong danh mục loài, để mỗi bể luôn trỏ tới một loài đã biết.
10. Là quản trị hệ thống, tôi muốn nhập giấy mới ghi rõ nó thay thế giấy nào, để giấy cũ chuyển thành "đã bị thay thế" và giấy mới là giấy hiệu lực.
11. Là quản trị hệ thống, tôi muốn khi giấy mới thay giấy cũ thì bể không còn trong giấy mới mất mã số nhận diện hiệu lực, để hệ thống không hiện mã số đã hết giá trị.
12. Là trưởng phòng Kỹ thuật, tôi muốn xem từng bể với mã số nhận diện, diện tích, địa chỉ, đối tượng nuôi đăng ký, để đối chiếu với hiện trường.
13. Là trưởng phòng Kỹ thuật, tôi muốn không sửa tay được mã số nhận diện của bể, để mã số chỉ có một đường vào là giấy xác nhận.
14. Là trưởng phòng Kỹ thuật, tôi muốn khai bể chỉ có diện tích mà không cần thể tích, để không phải bịa độ sâu khi giấy không ghi.
15. Là trưởng trại, tôi muốn thấy diện tích bể ở nơi trước đây hiện thể tích khi bể chưa có thể tích, để vẫn có số đo của bể.
16. Là trưởng trại, tôi muốn hệ thống chặn khi tôi mở lô với loài khác đối tượng đăng ký của bể, để không nuôi sai đối tượng đã đăng ký.
17. Là trưởng trại, tôi muốn thông báo chặn nói rõ bể đăng ký nuôi loài nào, để tôi biết phải chọn bể khác hay loài khác.
18. Là trưởng trại, tôi muốn được cảnh báo khi mở lô ở bể chưa có mã số nhận diện nhưng vẫn làm tiếp được, để công việc không bị đứng vì thiếu giấy.
19. Là ban giám đốc, tôi muốn xem giấy xác nhận hiệu lực của cơ sở cùng số bể và tổng diện tích theo trại, để nắm quy mô đã đăng ký.
20. Là ban giám đốc, tôi muốn xem được giấy đã bị thay thế, để có lịch sử cấp giấy.
21. Là phụ trách an toàn sinh học, tôi muốn xem đối tượng nuôi đăng ký của từng bể, để kiểm soát việc không nuôi lẫn đối tượng.
22. Là người dùng không phải quản trị, tôi muốn chỉ xem được cơ sở và giấy xác nhận mà không sửa được, để dữ liệu pháp lý không bị đổi nhầm.
23. Là người chưa đăng nhập, tôi bị chuyển về trang đăng nhập khi mở trang cơ sở, để dữ liệu không lộ ra ngoài.
24. Là người dùng, tôi muốn trang cơ sở hiện trạng thái trống có hướng dẫn khi chưa có cơ sở hay giấy nào, để biết bước tiếp theo.
25. Là người dùng, tôi muốn thấy trạng thái đang tải và thông báo lỗi rõ ràng khi nạp tệp, để biết thao tác đã xong hay hỏng.
26. Là quản trị hệ thống, tôi muốn sau khi nạp xong thấy ngay giấy vừa nhập với số bể đã nạp, để chắc thao tác đã thành công.
27. Là người dùng, tôi muốn giao diện trang cơ sở và giấy xác nhận có cả tiếng Việt và tiếng Anh, để khớp với phần còn lại của hệ thống.
28. Là quản trị hệ thống, tôi muốn mục "Cơ sở / địa điểm" ở trang Tổng quan Khai báo chuyển sang "đã có" khi có cơ sở, để checklist khai báo phản ánh đúng.
29. Là người chọn loài khi làm việc, tôi muốn thấy tôm hùm bông và tôm hùm xanh là hai loài riêng có mã danh mục, để không gộp hai đối tượng đăng ký khác nhau.
30. Là người đọc tài liệu dự án, tôi muốn tài liệu ghi rõ đâu là dữ liệu có giấy và đâu là giả định từ nguồn công khai, để không nhầm giả định thành hiện trạng.
31. Là người bảo trì, tôi muốn có tệp dữ liệu 48 bể của giấy số 01/2026 đi kèm dự án và được test kiểm, để nạp vào môi trường thật khi được duyệt.
32. Là người bảo trì, tôi muốn mọi thay đổi khai báo cơ sở, giấy và bể ghi lại ai làm, lúc nào, để phục vụ đánh giá.

## Implementation Decisions

**Phạm vi dữ liệu**

- Thêm bảng Cơ sở: mã, tên tổ chức, mã số doanh nghiệp, địa chỉ, điện thoại, email. Trại gắn vào cơ sở qua một cột cho phép trống; trại mẫu hiện có không bị ép gắn.
- Thêm bảng Giấy xác nhận: cơ sở, số giấy, lần cấp, ngày cấp, cơ quan cấp, trạng thái (hiệu lực / đã bị thay thế), giấy bị nó thay thế. Số giấy không trùng trong cùng cơ quan cấp.
- Bể có thêm các cột cho phép trống: tên trên giấy, mã số nhận diện (không trùng), diện tích m², địa chỉ, đối tượng nuôi đăng ký (trỏ tới loài), giấy xác nhận đang cấp mã cho bể.
- Thể tích của bể chuyển thành cho phép trống. Bể phải có ít nhất một trong hai số đo: thể tích hoặc diện tích.
- Loại trại thêm giá trị "nuôi thương phẩm". Hai giá trị cũ giữ nguyên.
- Loài có thêm hai cột cho phép trống: mã danh mục và tên khoa học. Thêm hai loài: tôm hùm bông (II17, *Panulirus ornatus*) và tôm hùm xanh (II23, *Panulirus versicolor*). Hai loài mới dùng lại chuỗi giai đoạn và ngưỡng giả định của mục "Tôm hùm" hiện có, vì lô này chưa có quy trình nuôi của Đắc Lộc.
- Mục "Tôm hùm" chung và loài tôm thẻ, cá chẽm hiện có giữ nguyên, không xoá, không đổi tên.
- Mọi thay đổi schema là thêm bảng, thêm cột cho phép trống, thêm giá trị enum hoặc nới ràng buộc. Bảng mới bật RLS trong migration. Mỗi migration có kèm cách quay lui.

**Mã số nhận diện**

- Định dạng: sáu đoạn nối bằng dấu gạch, theo mẫu trên giấy `AA-BBBBB-CCCCCC-D-XXnn-NNN`. Đoạn thứ năm là mã đối tượng nuôi (số La Mã của nhóm + số thứ tự trong nhóm của Phụ lục IV). Đoạn cuối là số thứ tự bể trong giấy.
- Đối tượng nuôi đăng ký của bể được suy ra từ đoạn thứ năm và phải khớp một loài có mã danh mục đó.
- Mã số nhận diện chỉ được ghi qua thao tác nhập giấy. Thao tác sửa bể thông thường không nhận trường này.

**Nạp giấy**

- Một thao tác nghiệp vụ nhận: thông tin giấy + danh sách dòng (trại, tên bể trên giấy, mã số nhận diện, diện tích, địa chỉ). Chỉ quản trị hệ thống được gọi.
- Trại chưa có thì tạo với loại "nuôi thương phẩm" và gắn vào cơ sở của giấy. Bể chưa có thì tạo; bể đã có (khớp mã số nhận diện) thì cập nhật, nên nạp lại không sinh trùng.
- Mã nội bộ của trại và bể do hệ thống sinh theo quy ước đang dùng (mã trại + số bể hai chữ số); tên trên giấy được giữ nguyên ở cột tên.
- Kết quả trả về số dòng đã lưu và danh sách dòng lỗi (số dòng, lý do), theo cùng kiểu kết quả của thao tác import bể hiện có. Lý do lỗi mới: mã số sai định dạng, mã số trùng, mã đối tượng nuôi không có trong danh mục loài, thiếu diện tích.
- Khi giấy mới khai là thay thế một giấy cũ: giấy cũ chuyển "đã bị thay thế"; bể thuộc giấy cũ mà không có trong giấy mới bị gỡ mã số nhận diện và đối tượng đăng ký. Toàn bộ chạy trong một giao dịch.

**Quy tắc khi mở lô**

- Bể có đối tượng nuôi đăng ký mà loài của lô khác đối tượng đó: chặn với một mã lỗi riêng, thông báo nêu tên loài đã đăng ký.
- Bể không có mã số nhận diện: không chặn; kết quả mở lô mang một cảnh báo để giao diện hiển thị.
- Quy tắc đặt ở chính thao tác mở lô dùng chung, không đặt ở từng nơi gọi.

**Quyền**

- Trang "Cơ sở / địa điểm" đã có trong ma trận khai báo với người soạn là quản trị hệ thống; giữ nguyên. Nhập giấy xác nhận dùng cùng quyền đó. Mọi vai trò khác chỉ xem.
- Trưởng phòng Kỹ thuật vẫn là người sửa bể (diện tích, thể tích, địa chỉ) theo ma trận hiện có, trừ mã số nhận diện và đối tượng đăng ký.

**Giao diện**

- Một trang khai báo "Cơ sở" trong nhóm Khai báo: thông tin cơ sở, danh sách giấy xác nhận (hiệu lực và đã bị thay thế), bảng bể của giấy theo trại kèm tổng số bể và tổng diện tích mỗi trại, và thao tác nạp giấy từ tệp cho quản trị.
- Dùng component Astryx và theme `dacloc` theo ADR 0003; dữ liệu dày hiển thị dạng bảng.
- Đủ trạng thái: chưa đăng nhập, vai trò chỉ xem, trống, đang tải, lỗi nạp tệp, dữ liệu dài (48 dòng trở lên).
- Các màn đang hiện bể hiển thị thêm mã số nhận diện khi có, và diện tích khi thể tích trống.
- Chuỗi hiển thị mới có cả tiếng Việt và tiếng Anh.

**Tệp dữ liệu của giấy số 01/2026**

- Một tệp dữ liệu 48 dòng dựng từ giấy, đi kèm dự án, dùng được làm đầu vào cho thao tác nạp giấy.
- Nội dung phải đúng: Trại 1 có 16 bể 12,25 m²; Trại A có 24 bể (bể 1–16: 20 m²; bể 17–20: 7 m²; bể 21–24: 32,8 m²); Trại B có 8 bể 81,67 m². Số thứ tự mã chạy liên tục 001–048. Mã đối tượng: Trại 1 bể 1–8 là II17, bể 9–16 là II23; Trại A bể 1–12 là II17, bể 13–24 là II23; Trại B bể 1–4 là II17, bể 5–8 là II23. Địa chỉ mọi bể: Thôn 4, xã Xuân Lộc, tỉnh Đắk Lắk.
- Cơ sở: Công ty TNHH Thủy sản Đắc Lộc, mã số doanh nghiệp 4400385898, địa chỉ 34 Nguyễn Đình Chiểu, Phường Tuy Hòa, tỉnh Đắk Lắk.

**Tài liệu**

- Ba-spec và tài liệu nghiên cứu được sửa để ghi "3 trại bố mẹ + 11 trại giống" là số liệu công khai chưa xác nhận; 3 trại tôm hùm là dữ liệu có giấy.
- Tài liệu nghiên cứu ghi chỗ lệch địa chỉ trụ sở (giấy ghi số 34, ghi chú họp ghi số 35) để hỏi lại Đắc Lộc.
- Ba-spec bổ sung hành vi mới (giấy xác nhận, quy tắc chặn theo đối tượng đăng ký, cảnh báo thiếu mã số) và tiêu chí chấp nhận tương ứng; app-map về route, form, schema, quyền được cập nhật cùng commit với code.
- Nguồn của mã danh mục ghi là "Phụ lục IV Thông tư 16/2026/TT-BNNMT", kèm ghi chú bản đã đọc chưa có số và ngày ban hành.

## Testing Decisions

- Test tốt ở đây kiểm hành vi nhìn từ ngoài: gọi thao tác nghiệp vụ với một người dùng có vai trò cụ thể trên cơ sở dữ liệu thử, rồi kiểm kết quả trả về và dữ liệu đọc lại được. Không kiểm cấu trúc bên trong hàm.
- Điểm kiểm chính và duy nhất cho logic: tầng nghiệp vụ, chạy bằng lệnh test của repo trên cơ sở dữ liệu thử trong bộ nhớ. Đây là cách các test khai báo, sản xuất và kho hiện có đang làm; test import bể có dòng lỗi (AC-1) và test ma trận quyền khai báo là mẫu trực tiếp.
- Các hành vi được kiểm ở điểm này: tạo cơ sở và từ chối trùng mã; nạp giấy đủ 48 bể đúng trại, diện tích, loài; nạp lại không sinh trùng; dòng lỗi trả về đúng lý do trong khi dòng hợp lệ vẫn lưu; chỉ quản trị nạp được; giấy mới thay giấy cũ; sửa bể không đổi được mã số nhận diện; bể chỉ có diện tích được chấp nhận; mở lô sai đối tượng bị chặn; mở lô ở bể không mã số có cảnh báo.
- Tệp dữ liệu 48 bể được kiểm bằng test đọc tệp: đủ 48 dòng, số thứ tự 001–048 liên tục, phân bố diện tích và mã đối tượng đúng như mục Implementation Decisions.
- Hiển thị: hàm thuần chọn "diện tích hay thể tích" và định dạng mã số được kiểm bằng unit test, theo mẫu các test helper giao diện hiện có.
- Trang mới có một kịch bản E2E theo ma trận vai trò (quản trị nạp được, vai trò khác chỉ xem, chưa đăng nhập bị chuyển hướng), theo mẫu test E2E khai báo hiện có. E2E cần build và mật khẩu seed nên không nằm trong lệnh test của repo; tiêu chí ticket không dựa vào nó để đặt trạng thái sẵn sàng.
- Test không dùng mạng, dịch vụ ngoài hay giờ hệ thống; ngày cấp giấy là đầu vào cố định.

## Out of Scope

- Luồng nuôi tôm hùm (nhập con giống, thả bể, nuôi, thu hoạch) và mọi quy trình, giai đoạn, ngưỡng thật của tôm hùm: lô việc kế tiếp, cần quy trình của Đắc Lộc.
- Nạp dữ liệu thật lên cơ sở dữ liệu đang chạy, xoá hoặc thay dữ liệu mẫu: bước riêng, cần người dùng duyệt.
- Sửa dữ liệu mẫu (seed): giữ nguyên.
- Nạp toàn bộ Phụ lục IV: chỉ ghi loài Đắc Lộc đang sản xuất.
- Xoá hoặc đổi luồng tôm giống (bố mẹ, mẻ đẻ, lô ương).
- Gộp hoặc ngừng sử dụng mục "Tôm hùm" chung: việc này chạm dữ liệu có thể đã được tham chiếu, cần xác nhận riêng theo ADR 0002.
- Đính kèm tệp scan của giấy.
- Các phần còn lại của E5-02 (loại đơn vị nuôi, hệ thống nuôi, khu sạch–bẩn, kho, đơn vị tính) và các story E5, E6 khác.
- Kết nối hay đồng bộ với cơ sở dữ liệu của cơ quan quản lý.

## Further Notes

- Tiêu đề giấy ghi "nuôi trồng thủy sản lồng bè, đối tượng thủy sản nuôi chủ lực" trong khi bảng liệt kê là "bể". Hệ thống ghi đúng như bảng (bể); không tự diễn giải tiêu đề.
- Ý nghĩa các đoạn đầu của mã số nhận diện (mã tỉnh, mã đơn vị, số cơ sở, đoạn một chữ số) chưa được xác nhận; hệ thống chỉ kiểm định dạng và chỉ diễn giải đoạn mã đối tượng nuôi.
- Hai loài tôm hùm mới mang chuỗi giai đoạn và ngưỡng giả định. Chưa có lô nào chạy trên 48 bể cho tới lô việc tôm hùm, nên giả định này chưa ảnh hưởng vận hành; phải thay khi có quy trình thật.
- Câu cần hỏi Đắc Lộc: địa chỉ trụ sở là số 34 hay 35; ngoài 48 bể tôm hùm, những trại và bể nào khác đang hoạt động và có giấy tờ gì.
