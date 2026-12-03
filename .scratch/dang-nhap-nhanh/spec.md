# Spec: Đăng nhập nhanh từ danh sách tài khoản

**Status:** ready-for-agent

Nguồn: yêu cầu của người dùng ngày 2026-12-02 và các quyết định Q1–Q8 chốt trong phiên grill cùng ngày. Tôn trọng ADR 0001 (RLS bật, không policy), ADR 0003 (design system Astryx, theme `dacloc`), ADR 0004 (quy ước tên đăng nhập `chức vụ_phòng ban_stt`).

## Problem Statement

Người dùng muốn gửi bản demo cho Đắc Lộc để người của Đắc Lộc tự vào xem hệ thống theo từng vị trí công việc. Hiện muốn vào phải biết tên đăng nhập và mật khẩu của từng tài khoản:

- Người xem demo không nhớ và không muốn gõ tên đăng nhập, mật khẩu cho từng tài khoản phòng ban.
- Gửi mật khẩu dùng chung qua Zalo cho nhiều người là việc người dùng không muốn làm.
- Người xem không biết hệ thống có những tài khoản nào, tài khoản nào thuộc phòng ban nào, giữ chức vụ gì, nên không biết nên vào bằng tài khoản nào để xem phần việc của mình.

## Solution

Trang đăng nhập có thêm một nút phụ **"Đăng nhập nhanh"** nằm dưới form tên đăng nhập và mật khẩu. Bấm nút mở một hộp thoại liệt kê các tài khoản, gom nhóm theo phòng ban; mỗi hàng cho biết họ tên, chức vụ và tên đăng nhập. Bấm một hàng là vào thẳng hệ thống bằng tài khoản đó, tới trang chính của vai trò, không gõ gì.

Tài khoản quản trị không nằm trong danh sách và không vào được bằng đường này; quản trị chỉ đăng nhập bằng mật khẩu.

Chức năng mặc định bật. Quản trị có một công tắc **"Cho phép đăng nhập nhanh"** trong khu cài đặt để tắt bất cứ lúc nào; tắt xong thì nút biến mất khỏi trang đăng nhập và máy chủ từ chối mọi yêu cầu đăng nhập nhanh.

Form đăng nhập bằng tên đăng nhập và mật khẩu giữ nguyên.

## User Stories

1. Là người xem demo của Đắc Lộc, tôi muốn thấy một nút "Đăng nhập nhanh" ngay ở trang đăng nhập, để biết có cách vào mà không cần mật khẩu.
2. Là người xem demo, tôi muốn bấm nút đó và thấy danh sách tài khoản, để chọn tài khoản mình muốn xem.
3. Là người xem demo, tôi muốn danh sách gom nhóm theo phòng ban, để tìm nhanh tài khoản của phòng mình.
4. Là người xem demo, tôi muốn mỗi hàng ghi họ tên, chức vụ và tên đăng nhập, để biết tài khoản đó là vị trí nào.
5. Là người xem demo, tôi muốn bấm một hàng là vào hệ thống luôn, để không phải gõ tên đăng nhập hay mật khẩu.
6. Là người xem demo, tôi muốn sau khi bấm thì tới đúng trang chính của vai trò đó, để thấy ngay phần việc của vị trí ấy.
7. Là người xem demo, tôi muốn hàng mình vừa bấm hiện trạng thái đang xử lý và các hàng khác tạm không bấm được, để biết hệ thống đang đăng nhập và không bấm nhầm hai lần.
8. Là người xem demo dùng điện thoại, tôi muốn mỗi hàng đủ cao để bấm bằng ngón tay và danh sách cuộn được trong hộp thoại, để chọn tài khoản không bị trượt tay.
9. Là người xem demo, tôi muốn đóng hộp thoại bằng nút đóng hoặc phím Esc mà không mất gì đã gõ trong form, để quay lại đăng nhập bằng mật khẩu nếu muốn.
10. Là người xem demo, tôi muốn sau khi đăng xuất quay lại trang đăng nhập và mở lại danh sách, để đổi sang tài khoản khác và xem vai trò khác.
11. Là người xem demo dùng giao diện tiếng Anh, tôi muốn nút, tiêu đề hộp thoại, tên phòng ban, chức vụ và thông báo hiện bằng tiếng Anh, để đọc được.
12. Là người xem demo dùng chế độ tối, tôi muốn hộp thoại và danh sách đọc rõ ở chế độ tối, để không bị chói hay mờ chữ.
13. Là người xem demo dùng bàn phím, tôi muốn di chuyển giữa các hàng bằng Tab và chọn bằng Enter, thấy rõ vòng focus, để dùng được không cần chuột.
14. Là người xem demo, tôi muốn tài khoản có tên đăng nhập theo quy ước hiện đúng chức vụ và phòng ban dạng chữ đầy đủ (ví dụ "Trưởng phòng", "R&D"), để không phải tự giải mã chữ viết tắt.
15. Là người xem demo, tôi muốn tài khoản có tên đăng nhập không theo quy ước vẫn hiện trong danh sách kèm nhãn vai trò thay cho chức vụ, để không tài khoản nào bị thiếu.
16. Là người xem demo, tôi muốn các tài khoản không suy ra được phòng ban được gom vào một nhóm riêng có tên rõ ràng, để danh sách không có hàng lạc nhóm.
17. Là người xem demo, tôi muốn nhóm công nhân nằm cuối danh sách, để các tài khoản phòng ban hiện trước.
18. Là người xem demo, tôi muốn thứ tự nhóm và thứ tự hàng trong nhóm ổn định giữa các lần mở, để lần sau tìm đúng chỗ cũ.
19. Là người xem demo, tôi muốn khi danh sách không có tài khoản nào thì hộp thoại nói rõ là chưa có tài khoản để đăng nhập nhanh, để không nhìn vào một hộp trống.
20. Là người xem demo, tôi muốn khi đăng nhập nhanh thất bại (tài khoản vừa bị khoá, chức năng vừa bị tắt, lỗi máy chủ) thì thấy thông báo lỗi ngay trong hộp thoại và vẫn ở lại trang đăng nhập, để biết chuyện gì xảy ra và thử cách khác.
21. Là người xem demo, tôi không muốn thấy tài khoản đã bị khoá trong danh sách, để không bấm vào tài khoản không vào được.
22. Là quản trị hệ thống, tôi muốn tài khoản quản trị không xuất hiện trong danh sách, để chỉ mình tôi đăng nhập được bằng mật khẩu.
23. Là quản trị hệ thống, tôi muốn máy chủ từ chối đăng nhập nhanh vào tài khoản quản trị kể cả khi ai đó gửi thẳng yêu cầu không qua giao diện, để quyền quản trị không lọt qua đường này.
24. Là quản trị hệ thống, tôi muốn máy chủ từ chối đăng nhập nhanh vào tài khoản đã khoá hoặc không tồn tại, để đường này không rộng hơn danh sách đang hiện.
25. Là quản trị hệ thống, tôi muốn có công tắc "Cho phép đăng nhập nhanh" trong khu cài đặt, để tự bật tắt chức năng mà không cần sửa code hay deploy.
26. Là quản trị hệ thống, tôi muốn công tắc mặc định ở trạng thái bật khi hệ thống chưa từng lưu cài đặt này, để bản demo dùng được ngay sau khi cập nhật.
27. Là quản trị hệ thống, tôi muốn tắt công tắc là có hiệu lực ngay ở lần tải trang đăng nhập kế tiếp, để ẩn chức năng tức thì khi không cần nữa.
28. Là quản trị hệ thống, tôi muốn khi công tắc tắt thì nút "Đăng nhập nhanh" không hiện ở trang đăng nhập, để người ngoài không biết chức năng từng tồn tại.
29. Là quản trị hệ thống, tôi muốn khi công tắc tắt thì máy chủ từ chối mọi yêu cầu đăng nhập nhanh và không trả danh sách tài khoản, để việc ẩn là thật chứ không chỉ giấu nút.
30. Là quản trị hệ thống, tôi muốn chỉ vai trò quản trị thấy và đổi được công tắc, để tài khoản vào bằng đăng nhập nhanh không tự bật lại được.
31. Là quản trị hệ thống, tôi muốn sau khi đổi công tắc thấy ngay trạng thái mới và một xác nhận đã lưu, để chắc thao tác đã ăn.
32. Là quản trị hệ thống, tôi muốn mỗi lần đổi công tắc được ghi vào nhật ký (ai đổi, lúc nào, trước và sau), để truy lại được.
33. Là quản trị hệ thống, tôi muốn phiên đăng nhập nhanh giống hệt phiên đăng nhập thường (cùng thời hạn, cùng quyền theo vai trò và trại được phân), để mọi kiểm quyền sẵn có vẫn đúng.
34. Là quản trị hệ thống, tôi muốn thao tác của người vào bằng đăng nhập nhanh được ghi nhật ký theo tài khoản được chọn như bình thường, để nhật ký không có loại người dùng lạ.
35. Là quản trị hệ thống, tôi muốn danh sách tự phản ánh việc thêm, khoá, đổi vai trò tài khoản ở màn "Người dùng & quyền", để không phải bảo trì danh sách riêng.
36. Là người dùng đăng nhập bằng mật khẩu, tôi muốn form đăng nhập, thông báo sai mật khẩu và khoá sau 5 lần sai vẫn hoạt động như cũ, để chức năng mới không làm hỏng đường đăng nhập chính.
37. Là người đã đăng nhập, tôi muốn khi mở trang đăng nhập vẫn được đưa về trang chính của mình như cũ, để hành vi sẵn có không đổi.

## Implementation Decisions

**Cài đặt hệ thống (mới)**

- Thêm một bảng cài đặt hệ thống dạng khoá–giá trị, mỗi khoá một hàng, có thời điểm và người sửa gần nhất. Migration chỉ thêm bảng (tier YELLOW), bật RLS và không có policy theo ADR 0001, kèm down migration.
- Khoá đầu tiên là cờ cho phép đăng nhập nhanh. Không có hàng nghĩa là **bật** (mặc định của Q1); migration không cần chèn dữ liệu.
- Dịch vụ nghiệp vụ có hai thao tác: đọc cờ (không cần đăng nhập, vì trang đăng nhập phải đọc) và đặt cờ (chỉ vai trò quản trị, ghi nhật ký trước/sau bằng cơ chế nhật ký dùng chung). Bảng cài đặt được thêm vào danh sách đối tượng nhật ký nếu danh sách đó là tập đóng.
- Không dựng khung cài đặt tổng quát: chỉ làm đủ cho một cờ này.

**Suy phòng ban và chức vụ từ tên đăng nhập**

- Một hàm thuần nhận tên đăng nhập và vai trò, trả về mã chức vụ và mã phòng ban theo bảng viết tắt của ADR 0004 (`chức vụ_phòng ban_stt`). Chỉ nhận khi tên có đúng ba đoạn, đoạn chức vụ có trong bảng và đoạn cuối là số.
- Đoạn phòng ban không có trong bảng nhưng chức vụ là công nhân hoặc trưởng trại thì coi là mã trại: phòng ban hiển thị là "Sản xuất" kèm mã trại viết hoa.
- Tên không khớp quy ước (tài khoản cũ như `AD01`, `CN001`): chức vụ hiển thị bằng nhãn vai trò sẵn có, phòng ban để trống và hàng thuộc nhóm "Khác".
- Nhãn chức vụ và phòng ban có đủ hai ngôn ngữ VI/EN trong bộ chữ dùng chung; bảng mã của ADR 0004 là nguồn duy nhất, khi ADR thêm mã thì thêm ở một chỗ.
- Không đổi bảng người dùng.

**Danh sách tài khoản đăng nhập nhanh**

- Một truy vấn đọc trả các tài khoản đang hoạt động, loại vai trò quản trị, mỗi hàng gồm: định danh, họ tên, tên đăng nhập, vai trò, mã chức vụ và mã phòng ban đã suy. Không bao giờ trả dữ liệu mật khẩu.
- Khi cờ tắt, truy vấn trả danh sách rỗng và trang đăng nhập không gọi tới phần hiển thị.
- Thứ tự: nhóm theo phòng ban theo thứ tự của bảng ADR 0004 (Ban giám đốc trước), nhóm "Khác" kế cuối, mọi tài khoản vai trò công nhân nằm cuối cùng; trong nhóm xếp theo tên đăng nhập.

**Đăng nhập nhanh**

- Một thao tác nghiệp vụ nhận định danh tài khoản và trả tài khoản nếu được phép, theo đúng thứ tự kiểm: cờ đang bật → tài khoản tồn tại → đang hoạt động → không phải quản trị. Sai ở bước nào cũng từ chối bằng lỗi "không có quyền" với cùng một thông báo, không tiết lộ lý do cụ thể.
- Tầng route nhận định danh từ form, kiểm là số nguyên dương, gọi thao tác trên, rồi cấp phiên bằng đúng cơ chế cấp phiên của đăng nhập thường (cùng cookie, cùng thời hạn 12 giờ, cùng thuộc tính bảo mật) và chuyển tới trang chính của vai trò. Phần đặt cookie phiên dùng chung giữa hai đường đăng nhập, không chép lại.
- Đăng nhập nhanh không đụng tới bộ đếm khoá đăng nhập sai của đường mật khẩu.

**Giao diện trang đăng nhập**

- Nút phụ (không phải nút chính) "Đăng nhập nhanh" đặt dưới thẻ form, chỉ render khi cờ bật và máy chủ đã nạp danh sách. Nút và hàng cao tối thiểu 48px.
- Hộp thoại dùng thành phần hộp thoại của Astryx; danh sách dùng thành phần danh sách/hàng (không bọc từng tài khoản bằng thẻ), tiêu đề nhóm là tên phòng ban. Mỗi hàng: họ tên là dòng chính, chức vụ và tên đăng nhập là dòng phụ. Nội dung cuộn trong hộp thoại khi dài.
- Mỗi hàng là một nút gửi form; trong lúc chờ, hàng đó hiện trạng thái đang tải và các hàng khác bị vô hiệu.
- Ma trận trạng thái: cờ tắt (không có nút) · danh sách rỗng (hộp thoại nói chưa có tài khoản để đăng nhập nhanh) · đang gửi · lỗi (thông báo lỗi trong hộp thoại, không đóng hộp thoại) · chế độ tối · bàn phím (Tab, Enter, Esc, vòng focus còn nguyên).
- Chỉ dùng thành phần và token của theme `dacloc`; không màu hay kích thước viết tay.

**Trang đăng nhập chịu lỗi cơ sở dữ liệu (bổ sung 2026-12-02, sau lượt review lô; người dùng duyệt Q1–Q4)**

- Trang đăng nhập không được hỏng vì đường đăng nhập nhanh. Khi đọc cờ hoặc nạp danh sách tài khoản gặp bất kỳ lỗi nào (bảng cài đặt chưa có, mất kết nối, hết kết nối), lượt tải đó coi như cờ tắt: không có nút "Đăng nhập nhanh", form tên đăng nhập và mật khẩu vẫn hiện và dùng được.
- Không hiện thông báo nào cho khách về lỗi này; lỗi được ghi vào log máy chủ. Không thử lại, không đặt thời hạn chờ riêng.
- Phần "đọc cờ và danh sách cho trang đăng nhập, lỗi thì trả về tắt và danh sách rỗng" nằm ở tầng nghiệp vụ để test được trên cơ sở dữ liệu thử; trang chỉ gọi nó.
- Chỉ áp cho trang đăng nhập. Thao tác đăng nhập nhanh vẫn từ chối khi không đọc được cờ. Màn "Người dùng & quyền" giữ nguyên: đọc cờ lỗi thì màn báo lỗi, không hiện trạng thái giả.

**Giao diện công tắc quản trị**

- Đặt trong màn "Người dùng & quyền" của khu cài đặt (màn vốn chỉ quản trị vào được), thành một mục riêng phía trên bảng người dùng: công tắc "Cho phép đăng nhập nhanh" kèm một dòng mô tả hệ quả ("Ai có đường link đều vào được mọi tài khoản không phải quản trị mà không cần mật khẩu").
- Đổi công tắc lưu ngay, hiện trạng thái đang lưu, xong thì hiện xác nhận; lỗi thì công tắc trở về trạng thái cũ kèm thông báo.

**Tài liệu phải cập nhật cùng code**

- App-map: dialog/form (hộp thoại đăng nhập nhanh, công tắc), database (bảng cài đặt, migration), permission (đường đăng nhập nhanh, ai đổi được công tắc), user flow (flow demo), trang và điều hướng nếu mô tả trang đăng nhập đổi.
- ADR mới ghi quyết định có đường đăng nhập không mật khẩu, phạm vi loại trừ quản trị, công tắc và mặc định bật; ADR 0004 bổ sung một dòng rằng bảng viết tắt còn được dùng để hiển thị chức vụ, phòng ban.
- CLAUDE.md của các module có thêm tệp.

## Testing Decisions

Test tốt ở đây kiểm hành vi nhìn từ ngoài: gọi dịch vụ với một cơ sở dữ liệu thật trong bộ nhớ và xem kết quả trả về hoặc mã lỗi, không kiểm cách bên trong truy vấn hay tên hàm phụ.

Đường nối kiểm thử, ưu tiên đường sẵn có:

1. **Tầng dịch vụ nghiệp vụ với PGlite** (đường nối chính, sẵn có). Kiểm được bằng `npm test`:
   - Hàm suy chức vụ/phòng ban: tên theo quy ước, mã trại, tên cũ không theo quy ước, tên ba đoạn nhưng mã lạ, chữ hoa.
   - Danh sách: loại quản trị, loại tài khoản khoá, thứ tự nhóm và hàng, công nhân cuối, rỗng khi cờ tắt, không lộ dữ liệu mật khẩu.
   - Đăng nhập nhanh: thành công với tài khoản hợp lệ; từ chối quản trị, tài khoản khoá, định danh không tồn tại, cờ tắt; mọi ca từ chối cùng một mã lỗi.
   - Cài đặt: mặc định bật khi chưa có hàng; quản trị tắt rồi đọc lại thấy tắt, bật lại được; vai trò khác đổi bị từ chối; mỗi lần đổi có một dòng nhật ký với giá trị trước và sau.
   - Tiền lệ: bộ test tên đăng nhập (dựng thế giới nhỏ bằng helper tạo DB, kiểm mã lỗi bằng hàm bọc), bộ test khai báo và cơ sở cho phần phân quyền và nhật ký.
2. **Bộ chữ VI/EN**: mọi mã chức vụ và phòng ban trong bảng đều có nhãn ở cả hai ngôn ngữ, kiểm bằng test thuần cùng kiểu với các test helper thuần sẵn có.
3. **E2E Playwright** (sẵn có, không nằm trong `npm test`): một kịch bản vào trang đăng nhập, mở hộp thoại, bấm một tài khoản không phải quản trị, tới đúng trang chính; một kịch bản quản trị tắt công tắc rồi trang đăng nhập không còn nút. Viết kèm ticket giao diện nhưng không dùng làm tiêu chí cổng kiểm vì cần build và mật khẩu seed.

Không thêm đường nối mới.

## Out of Scope

- Thêm cột phòng ban, chức vụ vào bảng người dùng hoặc màn quản lý nhân sự.
- Dải báo "bản demo" sau khi đăng nhập, hay đánh dấu phiên là phiên demo.
- Giới hạn tần suất, CAPTCHA hay danh sách IP cho đường đăng nhập nhanh.
- Đặt lại dữ liệu mẫu sau khi người xem demo sửa.
- Màn đổi mật khẩu, và việc đổi tên tài khoản cũ sang quy ước ADR 0004.
- Áp migration lên Supabase và push `main` để lên `erp-dacloc.vercel.app`: làm sau khi lô xong, xin phép người dùng từng việc.
- PWA hiện trường: không thêm đường đăng nhập nhanh riêng; công nhân vào qua cùng trang đăng nhập.

## Further Notes

- Rủi ro đã được người dùng chấp nhận (Q1): khi công tắc bật, ai có đường link đều vào được mọi tài khoản không phải quản trị và sửa được dữ liệu mẫu trong phạm vi quyền của vai trò đó. Dữ liệu thật duy nhất trong hệ thống là thông tin cơ sở, và chỉ vai trò quản trị sửa được thông tin cơ sở, nên đường đăng nhập nhanh không sửa được nó (vẫn đọc được).
- Trước khi Đắc Lộc nhập dữ liệu thật, quản trị cần tắt công tắc. Dòng mô tả cạnh công tắc và ADR mới ghi rõ điều này.
- Thứ tự triển khai lên bản đang chạy: áp migration bảng cài đặt trước, rồi mới deploy code. Vì không có hàng nghĩa là bật, chức năng hoạt động ngay sau deploy mà không cần thao tác dữ liệu.
- Danh sách tài khoản là công khai với mọi người mở trang đăng nhập khi công tắc bật (họ tên, tên đăng nhập, vai trò). Với tài khoản đặt theo vị trí như ADR 0004 thì không lộ danh tính cá nhân; tài khoản mang tên người thật thì có.
