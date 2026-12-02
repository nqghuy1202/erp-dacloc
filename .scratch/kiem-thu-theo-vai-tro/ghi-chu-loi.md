# Ghi chú phát hiện (bản nháp làm việc, gom vào báo cáo ở ticket 08)

Tầng B = bản cục bộ cổng 3210, Postgres riêng có seed, code giống `main` c209073 (chỉ khác 1 tệp tài liệu).

## Bộ tự động (ticket 01)
- `npm test`: 142/142 đạt. Lint: sạch.
- E2E (cổng 3210): 25 đạt, 9 trượt, 2 bỏ qua. Phân loại 9 kịch bản trượt:
  - office "trưởng trại vào lưới bể trại mình" → LỖI ỨNG DỤNG (L-01).
  - office "đăng nhập sai báo lỗi" → thông báo có hiện nhưng không mang role=alert (L-03).
  - field AC-6 (desktop + mobile, 2 kịch bản) → đang tra.
  - sites "admin khai báo cơ sở" → lỗi của kịch bản: tìm heading "Cơ sở" khớp 2 phần tử khi DB chưa có cơ sở (đụng tiêu đề trạng thái trống "Chưa có cơ sở nào").
  - certificates-page (2 kịch bản) → trượt dây chuyền vì kịch bản sites không tạo được cơ sở.
  - ui-astryx S1 "Xem trại chậm nhất" → kịch bản phụ thuộc ngày: đầu tháng chưa có mốc kế hoạch tới hôm nay nên nút không hiện.
  - ui-astryx S16 ô "Vai trò" → kịch bản lỗi thời: ô chọn giờ là nút, không còn combobox tên "Vai trò".
- Hạ tầng E2E: cấu hình mặc định dùng cổng 3100 và dùng lại server có sẵn; trên máy này cổng 3100 là dự án khác → `npm run test:e2e` test nhầm ứng dụng.

## Cổng quyền (tầng B, 9 vai trò × 23 màn) — khớp bảng phân quyền
- Mọi vai trò: màn ngoài quyền đều bị đưa về trang chính. Không màn nào lỗi 500.
- Ghi chú tài liệu: quản trị vào được MỌI màn kể cả Hiện trường, Kho, Sản xuất; bảng route (app-map 01) không liệt kê admin ở các màn đó.
- Màn ngoài quyền trả HTTP 200 rồi chuyển hướng phía trình duyệt (không phải 307) với các màn văn phòng; cần kiểm thân trang có lộ dữ liệu không (chưa kiểm).

## Lỗi
- **L-01 (Nặng) Trưởng trại: trang "Trại & bể" trắng trơn.** TT01 đăng nhập → URL /san-xuat/trai, vùng nội dung rỗng, không tự sang trại của mình. Bấm menu "Trại & bể" cũng trắng. Tải lại trang (F5) thì sang /san-xuat/trai/4 và hiện đúng. Tái hiện 3 lần. Mong đợi: vào thẳng lưới bể trại mình (S2). E2E office:42 bắt được.
- **L-02 (Vừa, có thể hệ thống) Biểu mẫu mất hết dữ liệu đã nhập khi máy chủ báo lỗi.** S16 Thêm người dùng: mật khẩu 7 ký tự hoặc mã trùng → hiện toast lỗi nhưng mọi ô (mã, họ tên, vai trò, mật khẩu, trại) bị xoá trắng; lỗi không hiện tại ô. Cần kiểm các biểu mẫu khác.
- **L-03 (Nhẹ, a11y) Thông báo sai mật khẩu không có role=alert** nên trình đọc màn hình không đọc.
- **L-04 (Nhẹ) Sắp xếp tên trại theo chữ:** "Trại giống 1, 10, 11, 2…" ở S1 (tiến độ theo trại khi cùng %) và danh sách trại trong S16.
- **L-05 (Nhẹ) S1:** khi chênh lệch = 0 hiện "Vượt 0 PL"; ô "Đạt so với mốc" hiện "—%". Nút "Xem trại chậm nhất" viết cứng tiếng Việt (không qua i18n).

## Đạt (tầng B)
- Đăng nhập mã hoa/thường đều vào; sai 5 lần → lần 6 báo khoá 5 phút, đúng mật khẩu vẫn bị khoá, tài khoản khác không bị ảnh hưởng; mã không tồn tại báo giống sai mật khẩu.
- S16: mã trùng (khác hoa thường) bị từ chối; mật khẩu < 8 ký tự bị từ chối; tạo xong thấy dòng mới, mã chuẩn hoá chữ thường, đăng nhập được.

## Bổ sung sau khi dò hiện trường (tầng B)
- **L-06 (Nặng, AC-6/AC-7) Ghi nhật ký hiện trường: bấm Lưu một lần gửi lên máy chủ HAI lần cùng lúc; một lần "created", lần kia bị từ chối với mã lỗi cơ sở dữ liệu `23505` (trùng khoá).** Tuỳ lần nào về trước, công nhân thấy "Đã lưu · đã đồng bộ" hoặc thấy "Không lưu được dòng này" và KHÔNG sang bể kế tiếp — trong khi dòng đã được lưu thật. Hệ quả: công nhân ghi lại lần nữa → nhật ký trùng, trừ kho hai lần. Tái hiện 3/4 lần ở bể đầu danh sách của CN001 (TG1-B01). Nguyên nhân nhìn thấy ở hàng đợi offline: thao tác xếp hàng tự gọi đồng bộ, biểu mẫu gọi đồng bộ thêm lần nữa; cờ "đang đồng bộ" được kiểm trước khi đọc hàng đợi nên hai lượt cùng lọt. Phía máy chủ, hai yêu cầu trùng mã chạy song song không trả "duplicate" mà trả lỗi 23505. E2E AC-6 (desktop + mobile) trượt vì lỗi này → phân loại: LỖI ỨNG DỤNG.
- Hệ quả phụ của L-06 (suy từ luồng, chưa tái hiện qua giao diện): khi lượt đồng bộ tự động chạy trước, biểu mẫu nhận kết quả rỗng nên các thông báo "Bể này không được giao cho bạn" / "Vật tư cấm dùng" không bao giờ hiện; dòng bị từ chối rời hàng đợi trong im lặng và người dùng thấy "Đã lưu".
- **L-07 (Nhẹ) M2 ở 375px:** dòng phụ đầu trang bị cắt ("≈1,69 tr c…"). Khi mất mạng, lưu xong không sang bể kế tiếp và không thấy toast (spec chưa nói rõ hành vi offline sau khi lưu).
- **L-08 (Nhẹ) Toast "Đã lưu" ở hiện trường tắt sau ~3,5 giây**; kèm L-06 nên dễ không thấy gì.
- Đạt: mất mạng → huy hiệu "Ngoại tuyến · 1 chờ", dòng nằm trong hàng đợi; có mạng lại → tự gửi, hàng đợi về 0, huy hiệu "Đã đồng bộ" (AC-6 phần offline). M1 Hôm nay, M3 Bể của tôi mở được, 5 mục dưới chân có đủ.
- Chưa kiểm ở tầng B: huỷ lô/huỷ mẻ/thay giấy bằng tay (E2E có che bước xác nhận huỷ lô và chốt phiếu — đạt).

## Tầng A — Vercel, quản trị `qt_it_01` (ticket 03)
- Đạt: 23 màn đều mở được (286–945 ms), không lỗi console. Tổng quan khai báo: 21 trang = 6 đủ + 1 thiếu + 14 sắp có; "Bạn soạn 5 trang" đúng nhóm A. Khai báo Cơ sở: tạo `TEST-CS01`, thấy ngay dòng mới + khối giấy "Chưa có giấy". Email sai dạng bị máy chủ từ chối. Người dùng: 46 người, đủ 7 tài khoản phòng ban, quản trị không tự khoá được mình. Đổi VI/EN giữ số liệu (AC-20). Sáng/tối đổi nền, chữ trắng trên nền tối. Đăng xuất xong vào /khai-bao bị đưa về đăng nhập.
- **L-09 (Nặng, chỉ có trên Vercel) Không nạp được Giấy xác nhận nào có tôm hùm bông/xanh.** Nạp tệp có mã số `…-II17-…` và `…-II23-…` → "Đối tượng nuôi trong mã số không có trong danh mục loài", 0 dòng lưu. Danh mục trên Supabase chỉ có 3 loài (Tôm thẻ, Cá chẽm, "Tôm hùm" chung); hai loài II17/II23 của lô giấy xác nhận chưa từng được đưa lên DB đang chạy (chỉ có trong dữ liệu khởi tạo cho DB trống). Giao diện không có chỗ thêm loài. Hệ quả: tệp giấy mẫu của repo cũng không nạp được; AC-53/55/57 chưa kiểm được trên Vercel. Phần báo lỗi theo dòng bằng lời và "không lưu gì khi toàn dòng lỗi" thì đạt (AC-54, AC-58).
- **L-02 xác nhận lần 2 trên Vercel:** form Khai báo cơ sở cũng xoá trắng mọi ô khi máy chủ báo "Email không hợp lệ" → lỗi mang tính hệ thống của các form.
- **L-10 (Nhẹ) Tiếng Anh chưa dịch hết ở Tổng quan:** "11 trại", "Lập kế hoạch", "% kế hoạch tháng", "Chưa có kế hoạch", "Khẩn", tiêu đề bảng "Vật tư / Kho / Tồn / Tối thiểu".
- Ghi nhận dữ liệu (không phải lỗi): tháng 12/2026 chưa có kế hoạch nên Tổng quan trống phần kế hoạch; kho tổng có 3 vật tư tồn 0; tài khoản `ADMIN` "Quản trị (demo)" vẫn hoạt động trên hệ thống thật.
- Dữ liệu thử đã tạo trên Supabase: cơ sở `TEST-CS01` "Cơ sở thử TEST 2026-12-02" (do qt_it_01). Không có giấy, trại hay bể nào được tạo.
- Chưa làm trên Vercel: lướt 375px từng màn (khung trình duyệt đang rộng 520px, bố cục di động đã hiện đúng ở các màn đã mở).

## Tầng A — Vercel, trưởng trại `TT01` (ticket 04, đang làm)
- **L-01 xác nhận trên Vercel ở khổ máy tính (1280px):** bấm menu "Trại & bể" → trang trắng, URL /san-xuat/trai. Ở khổ hẹp (520px, menu ngăn kéo) thì chuyển đúng sang trại của mình.
- **L-11 (Vừa, không ổn định) Mẻ đẻ báo "Không tải được dữ liệu. Mã lỗi: 3755207555"** ở lần mở đầu (console: lỗi render phía máy chủ); mở lại lần hai thì được. Thấy 1 lần trong 3 lần mở. Màn lỗi có nút Thử lại, hoạt động đúng.
- **L-13 (Vừa) Kế hoạch nhận số thu dự kiến lớn hơn số thả** (thả 1.000.000, thu 2.000.000 → lưu nháp được). Ngày thu trước ngày thả thì bị chặn đúng ("Ngày thu trước ngày thả").
- **L-14 (Vừa) Yêu cầu cấp không có trần số lượng:** 99.999.999.999 kg Artemia được nhận và hiện trong hàng chờ.
- **L-15 (Nhẹ) Thông báo lỗi tiếng Anh thô:** số lượng âm hoặc chữ → "Number must be greater than 0".
- **L-16 (Vừa) Huỷ yêu cầu cấp không hỏi xác nhận, không có hoàn tác:** bấm "Huỷ" là huỷ ngay.
- Đạt: trại khác (/san-xuat/trai/5) → "Không có quyền với trại này" + nút về trại mình; phiếu nhập, Danh mục, Người dùng bị đưa về trang chính; yêu cầu cấp chỉ thấy của trại mình; vật tư cấm không có trong danh sách chọn; form yêu cầu cấp giữ dữ liệu khi lỗi; kế hoạch: lưu nháp → "Nháp v1", gửi duyệt → "Chờ duyệt" và khoá sửa; tạo xong thấy ngay dòng mới.
- Chưa kiểm được trên Vercel: mở lô (TT01 không có đàn sẵn sàng và không có mẻ đang mở — dữ liệu mẫu đã cũ, mọi lô TG1 quá hạn thu từ 22–29/11) → AC-4/5/31, mở lô sai đối tượng, thu hoạch (AC-12/13) chuyển sang kiểm ở tầng B.
- Ghi nhận: lô quá hạn thu vẫn mang nhãn "Sắp thu" kèm "Quá 3 ngày"; giai đoạn hiển thị không tự tiến theo ngày ("N · ngày 26/22").
- Dữ liệu thử đã tạo trên Supabase (TT01, Trại giống 1): kế hoạch tháng 12/2026 của TG1 (1 dòng, bể TG1-B24, thả 1.000.000 ngày 20/12, thu 600.000 ngày 28/12) — trạng thái Chờ duyệt; yêu cầu cấp `YC-2612-9YF7` (99.999.999.999 kg, ĐÃ HUỶ); yêu cầu cấp `YC-2612-FRS8` (Artemia 2 kg, chờ xử lý).
- **L-11 cập nhật (nâng lên Nặng, không ổn định):** cùng mã lỗi 3755207555 xuất hiện lần 2 ở Chi tiết lô (/san-xuat/lo/13) ngay sau khi mở liên tiếp 4 màn; mở lại thì được. Giả thuyết (chưa xác minh được vì không xem được log Vercel): ứng dụng nối Supabase qua cổng pooler 5432 (chế độ session, giới hạn số kết nối) trong khi mỗi tiến trình giữ tới 5 kết nối → hết kết nối khi có vài yêu cầu đồng thời. Cần xem log Vercel theo mã lỗi để xác nhận.
- **L-17 (Nặng, không ổn định) "Thêm việc" ở Chi tiết lô treo mãi ở "Đang tải":** lô L-TG1-B03-0009, điền giờ 15:30 + tên việc → bấm Thêm việc → yêu cầu gửi đi bị ngắt giữa chừng (ERR_ABORTED), hộp thoại không đóng, không báo lỗi, chờ 20 giây vẫn treo. Tái hiện 2/2 ở lô 9; ở lô 13 thì hộp thoại đóng bình thường sau ~3 giây. Chưa biết việc có được tạo hay không (kiểm ở màn công nhân).
- Đạt: Chi tiết lô (S3) hiện đủ giai đoạn, điều kiện thu hoạch, nhật ký; nút Thu hoạch bị khoá (aria-disabled) kèm lý do "PCR hết hiệu lực" khi phiếu PCR hết hạn (AC-12 ở tầng màn). Sự cố, Đàn bố mẹ, Mẻ đẻ có trạng thái trống rõ ràng.
- Ghi nhận: Tổng quan của trưởng trại hiện tiến độ của cả 11 trại (không chỉ trại mình) — hỏi BA có đúng ý không. Thêm việc xong không thấy việc vừa tạo trên trang lô.
- Dữ liệu thử thêm trên Supabase (TT01): việc đột xuất "TEST 2026-12-02 kiểm tra sục khí" 15:30 ngày 02/12 cho lô L-TG1-B04-0013 (1 việc, có thể đã tạo) và lô L-TG1-B03-0009 (0–2 việc, chưa rõ vì yêu cầu bị ngắt).

## Tầng A — Vercel, công nhân `CN001` (ticket 04)
- Đạt: vào thẳng Hôm nay (68 việc hôm nay → cron sinh việc hằng ngày đang chạy trên Vercel); 5 mục dưới chân mở được; chỉ thấy 9 bể được giao; mọi màn văn phòng bị đưa về /hien-truong (Cơ sở, Truy xuất, Thông báo thì xem được đúng như bảng quyền); pH 9,3 báo "Ngoài ngưỡng" ngay tại ô (AC-9); ghi chỉ số nước pH 8,0 → "Đã lưu · đã đồng bộ" rồi sang bể kế tiếp; nút ở màn Cảnh báo đều ≥ 44px; không tràn ngang ở 375px; việc đột xuất của trưởng trại đến đúng công nhân của bể (AC-24).
- **L-06 xác nhận trên Vercel:** một lần bấm Lưu vẫn gửi 2 yêu cầu đồng bộ cùng mã; lần này yêu cầu thứ hai về sau nên máy chủ trả "duplicate" và giao diện báo đúng. Nhánh "Không lưu được dòng này" (hai yêu cầu chạm nhau) chưa tái hiện trên Vercel trong 1 lần thử; ở tầng B tái hiện 3/4.
- **L-17 cập nhật:** công nhân thấy HAI việc "TEST 2026-12-02 kiểm tra sục khí" cho bể TG1-B03 → cả hai lần "treo" đều đã tạo việc trên máy chủ. Tức là: việc được tạo nhưng hộp thoại treo, người dùng bấm lại → việc trùng.
- **L-18 (Nhẹ) Số thập phân sai định dạng tiếng Việt** ở cảnh báo âm kho: "Tồn sổ -0.5 kg" (phải là -0,5).
- Ghi nhận (hỏi BA): công nhân thấy cả cảnh báo "Kế hoạch chờ duyệt" và "Âm kho" của trại ở màn Cảnh báo của mình.
- Dữ liệu thử thêm trên Supabase (CN001): 1 dòng nhật ký nước pH 8,0 cho bể TG1-B01 lúc ~12:5x ngày 02/12.

## Tầng A — Vercel, xét nghiệm `ktv_xn_01` (ticket 05)
- Đạt: đăng nhập về thẳng Xét nghiệm; menu chỉ có Trại & bể, Đàn bố mẹ, Lô ương, Xét nghiệm, Tra mã lô. Cổng quyền khớp bảng: Tổng quan, Mẻ đẻ, Kế hoạch, Sự cố, mọi màn Kho, Danh mục, Người dùng, Tổng quan khai báo, Hiện trường → về /xet-nghiem; Trại, Bố mẹ, Lô, Cơ sở, Thông báo, Truy xuất xem được và không có nút ghi (Trại/Bố mẹ/Cơ sở không có nút nào; Lô chỉ có "Yêu cầu xét nghiệm" — đúng quyền lab trong service). Hàng đợi 7 mẫu chờ, tab Đã chốt 50 phiếu; chip "Quá hạn N ngày" + "Chờ xử lý", nền hàng trong suốt (không tô nền cả hàng — đúng quyết định UI). Phiếu không tồn tại → "Không tìm thấy phiếu" + nút về hàng đợi. Trại không tồn tại → "Không có quyền". Các màn tải 280–530 ms, không gặp L-11 trong lượt này. Không tràn ngang ở 520px. Chốt phiếu có hộp xác nhận "Phiếu đã chốt không sửa được".
- **L-19 (Vừa, an toàn sinh học — hỏi BA) Phiếu nhập kết quả chọn sẵn "Âm tính" cho mọi chỉ tiêu** (WSSV, IHHNV, AHPND, EHP, TSV). Kỹ thuật viên mở phiếu rồi bấm Chốt → xác nhận là ra phiếu toàn âm tính mà chưa hề chọn gì; phiếu chốt không sửa được và mở khoá thu hoạch. Theo ưu tiên "chặn khi thiếu bằng chứng an toàn", mặc định nên là chưa chọn và bắt buộc chọn từng chỉ tiêu. Thấy ở XN-5029 (/xet-nghiem/25). Loại: thiết kế/nghiệp vụ.
- Ghi nhận: `ktv_xn_01` được gán cả 14 trại nên thấy mẫu của mọi trại; hàng đợi có lọc theo trại được gán (đọc code). Mẫu chờ đều quá hạn 25–81 ngày (dữ liệu mẫu cũ).
- Chưa làm trên Vercel (có chủ đích): không chốt, không huỷ phiếu mẫu nào, không bấm "Yêu cầu xét nghiệm" → luồng chốt âm/dương (AC-3, AC-11) kiểm ở tầng B.
- Dữ liệu thử: không tạo gì.

## Tầng A — Vercel, thủ kho `tk_kho_01` (ticket 05)
- Đạt: đăng nhập về Tồn kho; menu chỉ có Kho (4 mục), Khai báo (Tổng quan, Cơ sở), Tra mã lô. Cổng quyền khớp bảng: Tổng quan, mọi màn Sản xuất, Xét nghiệm, Danh mục, Người dùng, Hiện trường → về /kho. Khai báo/Cơ sở/Thông báo chỉ xem, không nút ghi; Tổng quan khai báo ghi "Bạn soạn 4 trang: Kho, Vật tư, Nhà cung cấp, Đơn vị tính" (AC-37). Tồn kho: tồn âm có dấu trừ + chip "Âm kho", KHÔNG tô nền cả hàng (AC-17); số thập phân đúng dấu phẩy ("-0,5 kg").
- AC-15 đạt: trong phiếu nhập, "Kháng sinh K (cấm) · Cấm dùng" hiện trong danh sách nhưng bị khoá, không chọn được. Nút Chốt khoá khi chưa có dòng hợp lệ; có hộp xác nhận "Phiếu đã chốt không sửa được". Chốt xong về Tồn kho, thấy tồn Kho tổng 0 → 5 kg, hạn gần nhất 30/06/2027, toast "Đã chốt phiếu PN-2612-G8TB" (action → expectation đạt).
- AC-16 đạt phần chính: Cấp phát `YC-2612-FRS8` → hộp thoại hiện "Kho tổng còn 5 kg", cấp xong yêu cầu sang "Đã cấp", Kho tổng 5 → 3 kg, Kho Trại giống 1 -0,5 → 1,5 kg. Chưa kiểm được FEFO nhiều lô (chỉ có 1 lô) và cấp vượt số yêu cầu (đã gõ 3 nhưng hệ thống cấp 2 — chưa rõ do ô không nhận hay máy chủ giới hạn; kiểm lại ở tầng B).
- AC-18 đạt đến bước gửi duyệt: Bắt đầu kiểm kê Kho Trại giống 1 → biên bản `KK-2612-JTQ7`; nhập thực 1 kg (sổ 1,5) → "-0,5 kg · -33,3%", "1 dòng lệch > 2%"; Gửi duyệt → "Chờ duyệt", thủ kho không có nút Duyệt, tồn sổ vẫn 1,5 kg (chưa điều chỉnh).
- **L-20 (Nhẹ, đã biết) Biên bản kiểm kê còn tô nền cam cả hàng cho dòng lệch** (nền rgb(255,198,168)) khi đang đếm — trái quyết định "chỉ chip trạng thái, không tô nền cả hàng".
- **L-21 (Nhẹ) Phiếu nhập ở khổ hẹp (520px):** bảng dòng vật tư phải cuộn ngang mới thấy Đơn giá/Lô NCC/Hạn dùng; khi bảng đang cuộn, danh sách chọn vật tư mở ra lệch ngoài màn hình (x âm).
- Ghi nhận (hỏi BA): tồn ở kho trại không hiện "Hạn gần nhất" dù hàng vừa cấp có hạn 30/06/2027 (cột "—"). Phiếu nhập không cho chọn kho — mặc định vào Kho tổng. Tổng quan khai báo nay 7 đủ / 0 thiếu / 14 sắp có.
- Hệ quả lên dữ liệu mẫu: cảnh báo "Âm kho" Artemia ở Kho Trại giống 1 (-0,5 kg) đã hết vì lượng cấp 2 kg bù vào (nay 1,5 kg).
- Dữ liệu thử thêm trên Supabase (tk_kho_01): phiếu nhập `PN-2612-G8TB` (NCC "TEST 2026-12-02 NCC thu", chứng từ TEST-PN-01, Artemia 5 kg × 1.000 đ, lô TEST-LOT-A, hạn 30/06/2027, vào Kho tổng); cấp phát `YC-2612-FRS8` (2 kg Kho tổng → Kho Trại giống 1); biên bản kiểm kê `KK-2612-JTQ7` Kho Trại giống 1 (Chờ duyệt, lệch -0,5 kg Artemia).

## Tầng A — Vercel, trưởng trại `TT01` lượt 2 (ticket 06)
- Đạt (AC-18): trưởng trại thấy biên bản `KK-2612-JTQ7` "Chờ duyệt" kèm nút Duyệt; duyệt xong → "Đã duyệt", tồn Artemia Kho Trại giống 1 từ 1,5 → 1 kg (điều chỉnh chỉ sau khi duyệt). Yêu cầu `YC-2612-FRS8` hiện "Đã cấp", trưởng trại không có nút Cấp phát/Từ chối. Có thông báo "Kiểm kê KK-2612-JTQ7 lệch > 2% · chờ duyệt" gửi tới trưởng trại.
- **L-22 (Vừa) Duyệt kiểm kê không hỏi xác nhận:** bấm "Duyệt" là điều chỉnh tồn kho ngay, không hộp xác nhận, không hoàn tác, không toast (cùng kiểu với L-16).
- **L-23 (Vừa) Cảnh báo kho không tự đóng khi nguyên nhân đã hết:** sau khi duyệt, cảnh báo "Kiểm kê KK-2612-JTQ7 lệch > 2% · chờ duyệt" vẫn nằm ở Cảnh báo mở; cảnh báo "Âm kho Artemia · Kho Trại giống 1 · Tồn sổ -0.5 kg" vẫn mở dù tồn đã là 1 kg. Đọc code: phần kho không có chỗ nào đóng cảnh báo (chỉ kế hoạch có). Hệ quả: danh sách cảnh báo đầy dần các mục đã xử lý, che cảnh báo thật.
- Dữ liệu thử thêm trên Supabase (TT01): biên bản `KK-2612-JTQ7` đã duyệt → tồn Artemia Kho Trại giống 1 = 1 kg.

## Tầng A — Vercel, Ban giám đốc `gd_bgd_01` (ticket 06)
- Đạt: đăng nhập về Tổng quan; menu đủ Tổng quan, Sản xuất (6 mục), Xét nghiệm, Kho (4 mục), Khai báo, Tra mã lô. Cổng quyền khớp bảng: mọi màn xem được, không có nút ghi ở Trại, Bố mẹ, Mẻ đẻ, Chi tiết lô, Sự cố, Xét nghiệm (kể cả phiếu chờ — không có nút Chốt), Phiếu nhập, Yêu cầu cấp, Kiểm kê; Danh mục và Người dùng → về trang chính; Hiện trường → về trang chính. Tổng quan khai báo ghi "Bạn chỉ xem", không nút sửa. 23 màn tải 300–780 ms, không gặp L-11.
- AC-21 đạt: Kế hoạch → mục Chờ duyệt có 1 kế hoạch (Trại giống 1, 12/2026, v1, 600.000 PL) với Duyệt/Trả lại; duyệt xong danh sách chờ về 0, kế hoạch TG1 hiện "Đã duyệt v1", Tổng quan đổi từ "Chưa có kế hoạch tháng" sang "0 / 0,6 triệu PL", Trại giống 1 "0%". Cảnh báo "Kế hoạch chờ duyệt" rời danh sách Cảnh báo mở.
- Truy xuất: mã không tồn tại → "Không tìm thấy lô", ô tra có nhãn.
- **L-22 mở rộng:** Duyệt kế hoạch cũng không hỏi xác nhận, không toast; trên dòng chờ duyệt chỉ có số tổng, phải tự chọn trại ở dưới mới xem được nội dung kế hoạch trước khi duyệt.
- **L-23 xác nhận ở vai trò BGĐ:** Cảnh báo mở vẫn còn "Kiểm kê KK-2612-JTQ7 … chờ duyệt" (đã duyệt) và "Âm kho Artemia … Tồn sổ -0.5 kg" (tồn đã dương).
- **L-05 xác nhận lại:** khi đã có kế hoạch, thẻ S1 hiện "Đạt so với mốc —%" và "Vượt 0 PL" lúc thực tế bằng 0.
- Ghi nhận: thông báo "Leo thang: Kế hoạch 2026-12 · Trại giống 1 chờ duyệt" xuất hiện ~1 phút trước, sát lúc duyệt (kế hoạch gửi 3 giờ trước) — cần xem mốc leo thang có đúng spec không. Trang kế hoạch của BGĐ mặc định mở "Bố mẹ 1" (trại không lập kế hoạch ương). Bảng "Vật tư dưới mức tối thiểu" ở Tổng quan chỉ hiện 5 dòng, không thấy Artemia (3 kg/120 kg).
- Dữ liệu thử trên Supabase (gd_bgd_01): kế hoạch 12/2026 của Trại giống 1 nay ĐÃ DUYỆT (v1).

## Tầng A — Vercel, R&D `tp_rnd_01` (ticket 07)
- Đạt: đăng nhập về Tổng quan khai báo; menu chỉ có Khai báo (Tổng quan, Cơ sở) và Tra mã lô. Cổng quyền khớp bảng: Tổng quan điều hành, mọi màn Sản xuất, Xét nghiệm, Kho, Danh mục, Người dùng, Hiện trường → về /khai-bao. S18 hiện 21 trang (7 đủ / 0 thiếu / 14 sắp có), ghi "Bạn soạn 5 trang: Loài & giai đoạn, Chỉ tiêu theo dõi, Ngưỡng cảnh báo, Lịch mẫu, Quy trình sản xuất" và gắn nhãn "· bạn soạn" đúng 5 dòng (AC-37). Trang chưa xây ghi "Sắp có", không có liên kết → không dẫn tới trang lỗi. Cơ sở: "Bạn chỉ xem", không nút khai/sửa/nạp giấy (AC-28, AC-54); thấy `TEST-CS01`.
- **L-11 lần 3:** ngay sau đăng nhập, Tổng quan khai báo hiện "Không tải được dữ liệu. Mã lỗi: 3755207555"; mở lại thì được.
- **L-24 (Nặng) Trang Thông báo hỏng hoàn toàn với `tp_rnd_01`:** /thong-bao luôn hiện "Không tải được dữ liệu" — 7/7 lần trong ~5 phút, cùng mã lỗi 3755207555 với L-11. Cùng lúc đó /khai-bao và /khai-bao/co-so tải bình thường; vài phút trước `gd_bgd_01` mở Thông báo được. Ở bản cục bộ (nhánh hiện tại, DB mẫu) tài khoản R&D `RD01` mở Thông báo bình thường ("Không có thông báo") → lỗi gắn với dữ liệu/hạ tầng trên Vercel, chưa tìm được nguyên nhân từ code; cần log Vercel theo mã lỗi. Kiểm lại với `tp_kt_01`, `pt_atsh_01`.
- Ghi nhận: mục Cơ sở chỉ có 1 bản ghi là `TEST-CS01` → trên Supabase chưa có cơ sở thật/mẫu nào khác.
- Dữ liệu thử: không tạo gì.

## Tầng A — Vercel, Kỹ thuật `tp_kt_01` (ticket 07)
- Đạt: về Tổng quan khai báo; menu chỉ Khai báo + Tra mã lô; cổng quyền khớp bảng (mọi màn ngoài quyền → /khai-bao). S18: "Bạn soạn 2 trang: Khu – ao – bể, Thiết bị", nhãn "· bạn soạn" đúng 2 dòng (AC-37). Cơ sở chỉ xem. Thông báo mở được 4/4 ("Không có thông báo").
- Ghi nhận: "Khu – ao – bể" có 300 bản ghi, trạng thái Đủ, là trang phòng Kỹ thuật soạn nhưng không có nút "Mở" (chỉ trang Cơ sở có) → phòng Kỹ thuật chưa có chỗ nào để soạn phần của mình; hỏi BA có đúng phạm vi đợt này không.
- **L-11 NÂNG LÊN CHẶN — tái hiện được có chủ đích.** Mã lỗi 3755207555 xuất hiện: ngay sau đăng nhập ở /khai-bao (2/2 với tp_rnd_01 và tp_kt_01), /khai-bao/co-so 2 lần liền, và /thong-bao 7/7 với tp_rnd_01 (L-24 là cùng lỗi này, gộp vào L-11). Phép thử: từ một phiên, gửi 6 yêu cầu ĐỒNG THỜI tới 4 route (/khai-bao, /khai-bao/co-so, /thong-bao, /truy-xuat) → 3/6 lỗi; lặp lại sau 2 giây → 4/6 lỗi; còn gửi tuần tự sau khi nghỉ 25 giây thì 2/2 được. Vậy lỗi do tải đồng thời, không do dữ liệu của tài khoản. Khớp giả thuyết: chuỗi kết nối trỏ pooler Supabase cổng 5432 (session mode, số kết nối giới hạn), mỗi hàm serverless của Vercel giữ tới 5 kết nối trong 20 giây (cấu hình client: max 5, idle_timeout 20) → vài hàm chạy cùng lúc là hết chỗ. Hướng sửa cần cân nhắc: dùng cổng transaction mode 6543 (đã có prepare:false) và hạ max xuống 1 cho môi trường serverless. Vẫn cần log Vercel để thấy thông điệp gốc. Hệ quả thực tế: vài người dùng cùng lúc (hoặc một người mở nhanh nhiều màn) là gặp màn lỗi; với thao tác ghi thì sinh L-17 (treo nhưng đã ghi → trùng).
- Lưu ý môi trường: dev server cổng 3000 của dự án (đã khởi động lại theo yêu cầu) cũng nối cùng pooler này khi có người mở trang.

## Tầng A — Vercel, Phụ trách ATSH `pt_atsh_01` (ticket 07)
- Đạt: về /khai-bao; menu chỉ Khai báo + Tra mã lô; cổng quyền khớp bảng (18 màn ngoài quyền → /khai-bao; Hiện trường → /khai-bao). Thông báo mở được ("Không có thông báo"). Truy xuất mở được.
- **L-11 kéo dài:** ngay sau đăng nhập /khai-bao báo mã lỗi 3755207555 (3/3 tài khoản phòng ban gặp ở lần vào đầu tiên). Với tài khoản này, /khai-bao và /khai-bao/co-so lỗi LIÊN TỤC hơn 5 phút (khoảng 10 lần mở, cách nhau 5–30 giây, kể cả khi không còn yêu cầu đồng thời), trong khi /thong-bao và /truy-xuat vẫn được. Lỗi bám theo từng route trong một quãng dài, không theo tài khoản (tp_rnd_01: /thong-bao hỏng, /khai-bao được; pt_atsh_01: ngược lại). Bổ sung giả thuyết: mỗi route là một hàm serverless riêng; hàm bị Vercel "đóng băng" sau khi trả lời nên không chạy được bộ hẹn giờ đóng kết nối rảnh (idle_timeout 20 giây) → kết nối session-mode bị giữ mãi, hàm mới không xin được chỗ.
- Chưa kiểm được (bị L-11 chặn): nội dung S18 của ATSH ("Bạn soạn N trang", nhãn "bạn soạn") và trang Cơ sở chỉ-xem của ATSH. Sẽ thử lại một lần ở cuối phiên.
- Dữ liệu thử: không tạo gì.
