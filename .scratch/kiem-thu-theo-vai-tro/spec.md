# Spec: Kiểm thử bản đã deploy theo từng vai trò, từng chức năng

**Status:** can-nguoi

Lý do `can-nguoi`: đây là kế hoạch dò lỗi chạy trực tiếp trong phiên làm việc, không giao agent tự động. Tầng Vercel cần người gõ mật khẩu cho từng tài khoản; kết quả là báo cáo lỗi để người dùng chọn lỗi nào sửa.

Nguồn: yêu cầu của người dùng ngày 2026-12-02 và các quyết định chốt trong phiên grill cùng ngày. Oracle để phân xử "đúng/sai": ba-spec 11 (flow NV0–NV16, AC-1..58, luật R1–R20), design-spec 12 (màn S1–S18, M1–M5, ma trận trạng thái), bảng phân quyền (app-map 05) và bảng route × vai trò (app-map 01).

## Problem Statement

Hệ thống vừa được deploy lên Vercel (bản `c209073`) và vừa có 7 tài khoản theo phòng ban. Trước khi giao cho người của Đắc Lộc dùng thử, chưa ai đi hết từng vai trò qua từng chức năng trên bản đang chạy:

- 142 test tự động chỉ kiểm tầng nghiệp vụ trên cơ sở dữ liệu trong bộ nhớ, không kiểm bản đang chạy với Supabase.
- Các kịch bản E2E chỉ chạy được ở máy cục bộ; hai kịch bản mới nhất (trang Cơ sở, Giấy xác nhận) chưa từng chạy.
- Ba vai trò mới (R&D, Kỹ thuật, Phụ trách ATSH) và các tài khoản phòng ban chưa từng được đăng nhập thử theo đúng quyền.
- Người dùng không biết bản đang chạy có lỗi gì khi thao tác thật: màn không tải, nút không ăn, vào được màn không thuộc quyền, thông báo sai, dữ liệu tạo xong không thấy.

## Solution

Một lượt kiểm thử có hệ thống theo ma trận **vai trò × màn × thao tác**, chạy trên hai tầng, cho ra một **báo cáo lỗi** để người dùng đọc và chọn lỗi cần sửa. Lượt này chỉ tìm và báo, không sửa code.

**Tầng A — bản Vercel (Supabase dữ liệu mẫu).** Người dùng gõ mật khẩu cho từng tài khoản trong khung trình duyệt; phần thao tác và kiểm do AI làm. Được ghi dữ liệu thử theo điều kiện ở mục Implementation Decisions.

**Tầng B — bản cục bộ (Postgres riêng + dữ liệu seed, cùng commit).** AI tự đăng nhập bằng mật khẩu seed. Dùng cho những gì không nên hoặc không thể làm ở tầng A: bộ test tự động, tạo người dùng, khoá sau 5 lần sai, hiện trường mất mạng rồi đồng bộ.

Kết quả bàn giao, cùng thư mục với spec này:

1. Báo cáo lỗi: danh sách lỗi xếp theo mức nặng nhẹ, kèm bảng phủ (ô nào của ma trận đã kiểm, ô nào chưa kiểm được và vì sao).
2. Danh sách mọi bản ghi thử đã tạo trên Supabase.
3. Kết quả bộ test tự động ở tầng B.

## User Stories

Chung cho mọi vai trò:

1. Là người dùng bất kỳ, tôi muốn đăng nhập bằng mã NV gõ hoa hay thường đều vào được, để không bị kẹt vì cách viết.
2. Là người dùng bất kỳ, tôi muốn sau khi đăng nhập được đưa về đúng trang chính của vai trò mình, để bắt đầu việc ngay.
3. Là người dùng bất kỳ, tôi muốn menu chỉ hiện các mục thuộc quyền của mình, để không bấm vào chỗ bị chặn.
4. Là người dùng bất kỳ, tôi muốn khi gõ thẳng địa chỉ một màn không thuộc quyền thì được đưa về trang chính chứ không thấy trang lỗi hay dữ liệu, để quyền được giữ đúng.
5. Là người dùng chưa đăng nhập, tôi muốn mọi màn đều đưa về trang đăng nhập, để dữ liệu không lộ.
6. Là người dùng bất kỳ, tôi muốn đổi VI/EN mà số liệu trên màn giữ nguyên (AC-20), để đọc được bằng ngôn ngữ mình chọn.
7. Là người dùng bất kỳ, tôi muốn đổi sáng/tối mà chữ vẫn đọc rõ, để dùng được ở mọi điều kiện ánh sáng.
8. Là người dùng bất kỳ, tôi muốn đăng xuất xong không quay lại được màn cũ bằng nút lùi, để máy dùng chung an toàn.
9. Là người dùng bất kỳ, tôi muốn xem Thông báo và Truy xuất, để theo dõi cảnh báo và tra lô theo mã.
10. Là người dùng bất kỳ, tôi muốn mỗi màn có trạng thái đang tải, trống, và lỗi rõ ràng, để biết hệ thống đang làm gì.
11. Là người dùng bất kỳ, tôi muốn nhập sai (bỏ trống ô bắt buộc, số âm, số cực lớn, chữ vào ô số) thì được báo lỗi bằng lời ngay tại ô, để sửa được mà không mất dữ liệu đã nhập.
12. Là người dùng bất kỳ, tôi muốn tạo xong thấy ngay cái vừa tạo, để biết thao tác đã thành công.
13. Là người dùng nhập sai mật khẩu 5 lần, tôi muốn được báo đang bị khoá 5 phút, để hiểu vì sao không vào được.

Quản trị (admin, `qt_it_01`):

14. Là quản trị, tôi muốn xem Tổng quan khai báo với 21 trang và mục còn thiếu (AC-37), để biết còn phải khai gì.
15. Là quản trị, tôi muốn khai và sửa Cơ sở (mã duy nhất, tên bắt buộc, email đúng dạng), để hệ thống có thông tin cơ sở.
16. Là quản trị, tôi muốn nạp Giấy xác nhận từ tệp mẫu và thấy số dòng đã lưu cùng dòng lỗi bằng lời (AC-53, 54, 58), để đưa giấy vào hệ thống.
17. Là quản trị, tôi muốn nạp lại cùng tệp mà không nhân đôi dữ liệu (AC-53), để yên tâm khi lỡ nạp hai lần.
18. Là quản trị, tôi muốn khai giấy mới thay giấy cũ và giấy cũ vẫn tra cứu được (AC-55, 56), để theo đúng giấy hiệu lực.
19. Là quản trị, tôi muốn import danh mục bể có dòng lỗi và được báo từng dòng (AC-1), để sửa tệp.
20. Là quản trị, tôi muốn xem và sửa Danh mục, để dữ liệu nền đúng.
21. Là quản trị, tôi muốn tạo người dùng theo quy ước tên, gán vai trò và trại, và bị từ chối khi mã trùng (AC-26, 52), để cấp tài khoản đúng.
22. Là quản trị, tôi muốn không soạn được trang khai báo của phòng khác (AC-28), để trách nhiệm khai báo rõ ràng.

Ban giám đốc (director, `gd_bgd_01`):

23. Là BGĐ, tôi muốn Tổng quan khớp dữ liệu nguồn và xếp hạng trại theo % đạt kế hoạch (AC-19, 22), để nhìn một màn là nắm tình hình.
24. Là BGĐ, tôi muốn duyệt hoặc trả kế hoạch sản xuất (AC-21), để kế hoạch chỉ thành mốc sau khi tôi duyệt.
25. Là BGĐ, tôi muốn duyệt kiểm kê lệch lớn (AC-18), để điều chỉnh tồn có kiểm soát.
26. Là BGĐ, tôi muốn nhận cảnh báo leo thang (AC-10), để xử lý việc trại chưa xác nhận.
27. Là BGĐ, tôi muốn xem mọi trại, lô, bố mẹ, mẻ đẻ, sự cố, xét nghiệm, kho, để theo dõi toàn khu.
28. Là BGĐ, tôi muốn xem Tổng quan khai báo nhưng không soạn được, để chỉ giám sát.
29. Là BGĐ, tôi muốn tra QR của lô thành phẩm thấy đủ chuỗi (AC-14), để trả lời khách và đoàn đánh giá.

Trưởng trại (farm_lead, tài khoản mẫu `TT01`):

30. Là trưởng trại, tôi muốn chỉ thấy trại mình được gán, để không sửa nhầm trại khác.
31. Là trưởng trại, tôi muốn tiếp nhận đàn bố mẹ và đàn chưa có kết quả thì không dùng được (AC-2, 3), để giữ an toàn sinh học.
32. Là trưởng trại, tôi muốn ghi mẻ đẻ và mở lô ương, bị chặn khi thả vượt số Nauplius, bể đang có lô, bể chờ vệ sinh, bể đăng ký loài khác (AC-4, 5, 31, mục E5-02), để lô mở đúng.
33. Là trưởng trại, tôi muốn thấy cảnh báo khi bể thiếu mã số nhận diện, để biết cần bổ sung.
34. Là trưởng trại, tôi muốn xem chi tiết lô với nhật ký, xét nghiệm, sự cố, để quyết định.
35. Là trưởng trại, tôi muốn thu hoạch lô, bị chặn khi không có PCR âm tính hợp lệ, và khi được thì có lô thành phẩm kèm QR, bể về chờ vệ sinh (AC-12, 13), để hàng xuất an toàn.
36. Là trưởng trại, tôi muốn mở, xử lý và đóng sự cố (NV7), để ghi lại việc đã làm.
37. Là trưởng trại, tôi muốn lập và gửi duyệt kế hoạch tháng (NV14), để có mốc so sánh.
38. Là trưởng trại, tôi muốn tạo yêu cầu cấp vật tư (NV9), để kho cấp phát.
39. Là trưởng trại, tôi muốn huỷ lô và huỷ mẻ có bước xác nhận, để không huỷ nhầm.
40. Là trưởng trại, tôi muốn dùng màn hiện trường như công nhân và giao việc đột xuất (AC-24), để việc đến đúng người.

Công nhân (worker, tài khoản mẫu `CN001`):

41. Là công nhân, tôi muốn vào thẳng màn Hôm nay trên điện thoại và thấy việc của mình, để biết phải làm gì.
42. Là công nhân, tôi muốn chỉ thấy và chỉ ghi được bể được giao (AC-8), để không ghi nhầm.
43. Là công nhân, tôi muốn ghi cho ăn, chỉ số nước, và chỉ số ngoài ngưỡng thì tạo cảnh báo (AC-9), để trại biết sớm.
44. Là công nhân, tôi muốn ghi khi mất mạng rồi tự đồng bộ, không trừ kho hai lần (AC-6, 7), để làm được ở chỗ sóng yếu.
45. Là công nhân, tôi muốn xem và xác nhận cảnh báo của bể mình, để dừng leo thang.
46. Là công nhân, tôi muốn mở màn Quét và màn Tôi (ngôn ngữ, giao diện, đăng xuất), để dùng đủ 5 mục dưới chân màn.
47. Là công nhân, tôi muốn nút bấm đủ lớn và không bị bàn phím che ở khổ 375×812, để thao tác bằng một tay.
48. Là công nhân, tôi muốn không vào được bất kỳ màn văn phòng nào, để quyền được giữ đúng.

Xét nghiệm (lab, `ktv_xn_01`):

49. Là kỹ thuật viên, tôi muốn thấy hàng đợi mẫu với mẫu quá hạn đánh dấu bằng chip, không tô nền cả hàng, để ưu tiên đúng.
50. Là kỹ thuật viên, tôi muốn nhập và chốt phiếu kết quả có bước xác nhận, PCR dương tính thì mở sự cố (AC-11), để kết quả có hiệu lực.
51. Là kỹ thuật viên, tôi muốn huỷ phiếu có bước xác nhận, để sửa sai.
52. Là kỹ thuật viên, tôi muốn xem trại, bố mẹ, lô để đối chiếu mẫu nhưng không sửa được, để chỉ làm đúng phần mình.
53. Là kỹ thuật viên, tôi muốn không vào được Kho, Kế hoạch, Mẻ đẻ, Sự cố, Khai báo, Cài đặt, để quyền được giữ đúng.

Thủ kho (storekeeper, `tk_kho_01`):

54. Là thủ kho, tôi muốn xem tồn kho tổng và kho trại, kể cả dòng tồn 0, để biết thiếu gì.
55. Là thủ kho, tôi muốn lập và chốt phiếu nhập có bước xác nhận, vật tư bị cấm thì không nhập được (AC-15), để hàng vào kho an toàn.
56. Là thủ kho, tôi muốn cấp phát yêu cầu theo hạn dùng gần nhất và từ chối có lý do (AC-16), để hàng cũ ra trước.
57. Là thủ kho, tôi muốn lập kiểm kê, lệch lớn thì chờ duyệt mới điều chỉnh (AC-18), để tồn sổ khớp tồn thật.
58. Là thủ kho, tôi muốn xem Tổng quan khai báo, để biết danh mục vật tư đã đủ chưa.
59. Là thủ kho, tôi muốn không vào được màn Sản xuất, Xét nghiệm, Cài đặt, để quyền được giữ đúng.

R&D (`tp_rnd_01`), Kỹ thuật (`tp_kt_01`), Phụ trách ATSH (`pt_atsh_01`):

60. Là trưởng phòng R&D, Kỹ thuật hoặc ATSH, tôi muốn sau đăng nhập về Tổng quan khai báo và thấy các trang thuộc phòng mình, để biết phần mình phải khai.
61. Là trưởng phòng, tôi muốn xem trang Cơ sở nhưng không có nút khai, sửa hay nạp giấy, để chỉ quản trị sửa được.
62. Là trưởng phòng, tôi muốn các trang khai báo chưa xây hiện rõ là chưa có chứ không dẫn tới trang lỗi, để không tưởng hệ thống hỏng.
63. Là trưởng phòng, tôi muốn không vào được Sản xuất, Kho, Xét nghiệm, Cài đặt, Hiện trường, để quyền được giữ đúng.
64. Là trưởng phòng, tôi muốn vẫn dùng được Thông báo và Truy xuất, để theo dõi chung.

Luồng xuyên vai trò (mỗi luồng đi hết một vòng ở tầng A):

65. Là Đắc Lộc, tôi muốn một lô đi trọn từ mẻ đẻ → mở lô → nhật ký → xét nghiệm → thu hoạch → truy xuất QR qua đúng các vai trò, để chắc chuỗi sản xuất chạy được.
66. Là Đắc Lộc, tôi muốn vật tư đi trọn từ nhập kho → yêu cầu → cấp phát → tiêu hao → kiểm kê → duyệt lệch, để chắc chuỗi kho chạy được.
67. Là Đắc Lộc, tôi muốn kế hoạch đi từ lập → gửi → duyệt → hiện ở Tổng quan, để chắc chuỗi kế hoạch chạy được.
68. Là Đắc Lộc, tôi muốn chỉ số ngoài ngưỡng đi từ nhật ký → cảnh báo → xác nhận hoặc leo thang → Thông báo của BGĐ, để chắc chuỗi cảnh báo chạy được.

## Implementation Decisions

- **Phiên bản được kiểm:** bản đang chạy trên Vercel ứng với đầu `main` lúc bắt đầu; tầng B chạy đúng cùng commit. Trong lúc kiểm không deploy bản mới; nếu có thì ghi lại mốc đổi trong báo cáo.
- **Đăng nhập tầng A:** người dùng gõ mật khẩu trong khung trình duyệt cho 9 tài khoản (10 lần, `TT01` hai lượt): `qt_it_01`, `gd_bgd_01`, `tp_rnd_01`, `tp_kt_01`, `pt_atsh_01`, `ktv_xn_01`, `tk_kho_01`, `TT01` (trưởng trại mẫu), `CN001` (công nhân mẫu). AI không nhập, không lưu, không ghi mật khẩu ở bất kỳ đâu. Mọi việc của một vai trò gom vào một phiên đăng nhập; luồng xuyên vai trò xếp thứ tự sao cho số lần đổi tài khoản ít nhất, phần phụ thuộc vai trò đến sau thì chờ lượt của vai trò đó.
- **Thứ tự vai trò tầng A:** quản trị → trưởng trại lượt 1 → công nhân → xét nghiệm → thủ kho → trưởng trại lượt 2 (thu hoạch, duyệt kiểm kê) → BGĐ → R&D → Kỹ thuật → ATSH. Thứ tự này để dữ liệu thử của vai trò trước là đầu vào của vai trò sau; thủ kho đứng sau trưởng trại để cấp phát yêu cầu cấp TEST chứ không đụng yêu cầu mẫu có sẵn. Người dùng gõ mật khẩu tổng cộng 10 lần.
- **Ghi dữ liệu tầng A (đã được người dùng cho phép ngày 2026-12-02):** mọi bản ghi tạo ra mang tiền tố `TEST-` ở mã hoặc ghi chú "test 2026-12-02"; chỉ thao tác trong trại mẫu của `TT01`; không sửa, không xoá, không huỷ bản ghi mẫu có sẵn; không tạo hay đổi tài khoản; không nạp giấy thật. Nạp Giấy xác nhận dùng tệp dữ liệu mẫu của repo. Mỗi bản ghi tạo ra được ghi ngay vào danh sách bàn giao.
- **Việc chỉ làm ở tầng B:** tạo người dùng, khoá sau 5 lần sai, hiện trường mất mạng rồi đồng bộ (AC-6, 7), các thao tác phá huỷ trên dữ liệu mẫu (huỷ lô, huỷ mẻ, thay giấy), lệnh test, lint và toàn bộ kịch bản E2E.
- **Tầng B không chạm Supabase:** Postgres riêng có SSL, áp migration và seed lên đó, cấu hình kết nối để trong tệp môi trường cục bộ bị git bỏ qua; xong thì gỡ sạch tệp và container.
- **Ba lớp kiểm cho mỗi vai trò:** (1) luồng chính theo flow của ba-spec; (2) cổng quyền: mỗi màn ngoài quyền được thử bằng cách gõ thẳng địa chỉ, mong đợi về trang chính của vai trò; (3) trạng thái biên theo ma trận trạng thái của design-spec: trống, đang tải, lỗi, nhập sai, dữ liệu cực đoan.
- **Kiểm chung một lần:** VI/EN, sáng/tối, đăng xuất, chưa đăng nhập, Thông báo, Truy xuất.
- **Dấu hiệu kỹ thuật thu kèm ở mỗi màn:** lỗi trong console của trình duyệt, yêu cầu mạng trả mã lỗi, màn tải quá chậm (ghi số giây).
- **Thiết bị:** màn văn phòng ở khổ máy tính, cộng một lượt lướt mọi màn ở khổ 375×812; màn hiện trường ở khổ 375×812. Không dùng điện thoại thật.
- **Định dạng một lỗi trong báo cáo:** mã lỗi (số thứ tự), tiêu đề một dòng, vai trò và tài khoản, tầng, màn (mã S/M), bước tái hiện đánh số, mong đợi kèm dẫn chiếu AC/luật/design-spec, thực tế, ảnh chụp, mức nặng nhẹ, loại.
- **Mức nặng nhẹ:** *Chặn* — thao tác an toàn sinh học cho qua khi thiếu bằng chứng (mở lô sai đối tượng, thu hoạch thiếu PCR, vật tư cấm nhập được, đàn chưa có kết quả dùng được), lộ dữ liệu hoặc vượt quyền, mất dữ liệu · *Nặng* — luồng chính của một vai trò không đi hết được · *Vừa* — có đường vòng, hoặc trạng thái/thông báo sai · *Nhẹ* — hiển thị, nhãn, chính tả, lệch design-spec.
- **Loại lỗi:** sai hành vi so với spec · thiếu trạng thái · sai quyền · hiển thị · hiệu năng · spec chưa nói (ghi riêng thành câu hỏi cho BA, không tính là lỗi).
- **Điều đã biết không báo lại là lỗi mới:** mười việc còn mở trong nhật ký thực hiện 2026-12-02 (chưa có màn đổi mật khẩu, chưa có nút gắn trại vào cơ sở, ngưỡng tệp 1 MB, Kiểm kê và Kho còn tô nền cả hàng…). Báo cáo chỉ xác nhận chúng còn hay hết, gom ở một mục riêng.
- **Điểm dừng:** nếu gặp lỗi mức Chặn làm hỏng dữ liệu mẫu hoặc lộ dữ liệu thì dừng ghi ở tầng A, báo người dùng ngay rồi mới đi tiếp.
- **Sau báo cáo:** người dùng chọn lỗi cần sửa; các lỗi đó thành spec và ticket của một lô sau. Ticket sửa lỗi theo đúng quy tắc của repo: test hồi quy đặt tên theo quy ước bug-fix, cập nhật tài liệu ghép trong cùng commit, không sửa và không bỏ qua hook commit.

## Testing Decisions

- **Thế nào là một phép kiểm tốt:** chỉ kiểm hành vi người dùng thấy được trên bản đang chạy (đến được màn nào, thấy gì, bấm xong ra gì), không suy từ code. Mỗi phép kiểm có mong đợi dẫn về một dòng của oracle; chỗ oracle không nói thì ghi là "spec chưa nói" chứ không tự đặt chuẩn.
- **Đường nối kiểm (seam):** một đường duy nhất và cao nhất — giao diện qua trình duyệt, đúng như người dùng thật. Tầng A dùng khung trình duyệt của ứng dụng làm việc; tầng B dùng thêm bộ kịch bản E2E có sẵn. Không gọi thẳng action hay cơ sở dữ liệu để "kiểm hộ"; riêng cổng quyền ở tầng dịch vụ đã có test tích hợp che, lượt này chỉ kiểm cổng ở tầng màn.
- **Phần được kiểm:** đủ 9 vai trò; mọi màn trong bảng route × vai trò (Đăng nhập, S1–S18, M1–M5, Thông báo, Truy xuất, Cơ sở); bốn luồng xuyên vai trò.
- **Bộ tự động ở tầng B, chạy trước khi dò tay:** lệnh test của repo, lint, và toàn bộ kịch bản E2E gồm hai kịch bản chưa từng chạy. Kịch bản đỏ được phân loại: lỗi của ứng dụng (vào báo cáo) hay lỗi của chính kịch bản (ghi riêng).
- **Tiền lệ trong repo:** các kịch bản E2E văn phòng, hiện trường, khai báo, cơ sở; test AC-8 theo ma trận vai trò; test đăng nhập không phân biệt hoa thường. Lượt này mở rộng cùng cách kiểm ra đủ 9 vai trò và ra bản Vercel.
- **Bảng phủ:** báo cáo có bảng vai trò × màn, mỗi ô là một trong: đạt · có lỗi (kèm mã lỗi) · bị chặn đúng · chưa kiểm được (kèm lý do). Không ô nào để trống.
- **Kiểm lại:** mỗi lỗi được tái hiện lần thứ hai trước khi ghi vào báo cáo; lỗi chỉ thấy một lần ghi là "không ổn định" kèm điều kiện.

## Out of Scope

- Sửa bất kỳ lỗi nào tìm thấy; viết test hồi quy; đổi tài liệu app-map.
- Deploy, áp migration, tạo hoặc đổi tài khoản trên Supabase, đổi mật khẩu.
- Kiểm trên điện thoại thật; quét QR bằng camera thật; cài PWA lên màn hình chính.
- Kiểm tải, kiểm chịu lỗi, kiểm xâm nhập. Rà bảo mật là một việc riêng.
- Cron hằng ngày (sinh việc, leo thang cảnh báo theo giờ): chỉ quan sát kết quả đã có trên màn, không kích hoạt.
- Các trang khai báo theo phòng ban chưa xây (E5-03..08) và Lệnh sản xuất (NV16) nếu chưa có màn: chỉ kiểm rằng chúng hiện đúng là "chưa có".
- Dọn dữ liệu thử trên Supabase: ứng dụng không có đường xoá; dọn hay giữ do người dùng quyết sau khi đọc danh sách.
- Xoá số liệu thật khỏi lịch sử git (việc mở số 1 của nhật ký).

## Further Notes

- Không ghi mật khẩu hay số liệu thật của Giấy xác nhận vào báo cáo, ảnh chụp chú thích, hay dữ liệu thử; ví dụ chỉ dùng dữ liệu mẫu (`MẪU-001/2026`, `Trại mẫu 1..3`).
- Ưu tiên của Đắc Lộc là an toàn sinh học: khi oracle mơ hồ, mong đợi mặc định là **chặn khi thiếu bằng chứng an toàn**, và lỗi cho qua luôn xếp mức Chặn.
- Tài khoản mẫu `TT01` và `CN001` dùng mật khẩu seed do người dùng giữ; nếu hai tài khoản này không còn vào được trên Vercel thì vai trò trưởng trại và công nhân chỉ kiểm ở tầng B và bảng phủ ghi rõ.
- Khoá 5 lần sai nằm trong bộ nhớ tiến trình; trên Vercel nhiều instance nên hành vi có thể khác tầng B. Không thử trên Vercel để tránh khoá tài khoản thật; ghi chú hạn chế này trong báo cáo.
- Ảnh chụp lưu cùng thư mục, đặt tên theo mã lỗi.
