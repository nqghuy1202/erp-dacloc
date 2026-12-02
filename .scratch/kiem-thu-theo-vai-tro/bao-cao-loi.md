# Báo cáo kiểm thử theo vai trò — Đắc Lộc ERP (2026-12-02)

Phạm vi: bản Vercel `erp-dacloc.vercel.app` (tầng A, 9 lượt đăng nhập, 8 tài khoản) và bản cục bộ dựng từ cùng mã nguồn với DB mẫu riêng (tầng B). Chỉ tìm và báo lỗi, không sửa code. Chi tiết từng lượt nằm ở `ghi-chu-loi.md` cùng thư mục.

Giới hạn của đợt này:
- Không kèm ảnh chụp; bằng chứng là nội dung màn hình, yêu cầu mạng và mã lỗi ghi trong ghi chú.
- Không dùng điện thoại thật; camera quét QR chưa kiểm được.
- Trên Vercel không có lô TEST (dữ liệu mẫu của `TT01` không có đàn sẵn sàng hay mẻ đang mở), nên mở lô, thu hoạch, chốt phiếu xét nghiệm không dò tay trên Vercel.
- Ở tầng B, huỷ lô, huỷ mẻ, thay giấy, mở lô, thu hoạch, chốt phiếu chưa dò tay; chỉ có kết quả test tự động (đạt).

## 1. Tổng kết

| Mức | Số lỗi | Mã |
|---|---|---|
| Chặn | 1 | L-11 |
| Nặng | 4 | L-01, L-06, L-09, L-17 |
| Vừa | 7 | L-02, L-13, L-14, L-16, L-19, L-22, L-23 |
| Nhẹ | 10 | L-03, L-04, L-05, L-07, L-08, L-10, L-15, L-18, L-20, L-21 |

Cổng quyền: 9 vai trò × 23 màn khớp bảng phân quyền ở cả hai tầng; không thấy màn nào lộ nút ghi ngoài quyền.

Số L-12 không dùng. L-24 đã gộp vào L-11.

## 2. Danh sách lỗi

### Chặn

**L-11 — "Không tải được dữ liệu. Mã lỗi: 3755207555" khi có vài yêu cầu cùng lúc**
- Vai trò/tài khoản: mọi vai trò; thấy ở `TT01`, `tp_rnd_01`, `tp_kt_01`, `pt_atsh_01`. Tầng A (chỉ Vercel).
- Màn: Mẻ đẻ, Chi tiết lô, Tổng quan khai báo, Cơ sở, Thông báo.
- Tái hiện: (a) đăng nhập tài khoản phòng ban → Tổng quan khai báo báo lỗi ngay lần vào đầu (3/3 tài khoản); (b) từ một phiên, gửi 6 yêu cầu đồng thời tới 4 trang → 3/6 lỗi, lặp lại sau 2 giây → 4/6 lỗi; gửi tuần tự sau khi nghỉ 25 giây → 2/2 được.
- Thực tế: lỗi bám theo từng trang trong nhiều phút (`tp_rnd_01`: Thông báo hỏng 7/7; `pt_atsh_01`: Tổng quan khai báo hỏng hơn 10 lần liền, cuối phiên trả HTTP 500), trong khi trang khác vẫn chạy. Ở bản cục bộ, cùng vai trò mở các trang này bình thường.
- Mong đợi: trang tải được khi có vài người dùng cùng lúc (ma trận trạng thái, CLAUDE.md mục 4).
- Nguyên nhân khả dĩ, CHƯA xác nhận bằng log: chuỗi kết nối trỏ pooler Supabase cổng 5432 (session mode, số kết nối có hạn); client đặt `max: 5`, `idle_timeout: 20`; mỗi trang là một hàm serverless, bị đóng băng sau khi trả lời nên không tự đóng kết nối rảnh.
- Việc cần làm trước khi sửa: xem log Vercel theo mã 3755207555. Hướng cân nhắc: cổng 6543 (transaction mode) và `max: 1`.
- Loại: hạ tầng/cấu hình.

### Nặng

**L-01 — Trưởng trại: trang "Trại & bể" trắng**
- `TT01`, tầng A và B, khổ máy tính 1280px. Đăng nhập hoặc bấm menu "Trại & bể" → URL `/san-xuat/trai`, vùng nội dung rỗng; F5 thì sang đúng trại. Khổ hẹp 520px không bị. Mong đợi: vào thẳng lưới bể trại mình (S2). E2E `office` bắt được. Loại: lỗi ứng dụng.

**L-06 — Lưu nhật ký hiện trường gửi lên máy chủ hai lần (AC-6, AC-7)**
- `CN001`, tầng A và B, màn M2. Bấm Lưu một lần → hai yêu cầu `/api/logs/sync` cùng mã.
- Tầng B: 3/4 lần một yêu cầu bị từ chối với lỗi DB `23505` → "Không lưu được dòng này", không sang bể kế tiếp, dù dòng đã lưu. Tầng A: xác nhận gửi hai lần; 1 lần thử thì lần hai trả `duplicate` nên màn hình đúng.
- Hệ quả: công nhân ghi lại → nhật ký trùng, trừ kho hai lần. Suy từ code (chưa tái hiện): thông báo "Bể này không được giao" / "Vật tư cấm dùng" có thể không bao giờ hiện.
- Nguyên nhân thấy trong code: thao tác xếp hàng tự gọi đồng bộ, biểu mẫu gọi thêm lần nữa; cờ "đang đồng bộ" kiểm trước khi đọc hàng đợi. Loại: lỗi ứng dụng.

**L-09 — Không nạp được Giấy xác nhận có mã `II17` / `II23` (chỉ Vercel)**
- `qt_it_01`, màn Cơ sở. Nạp tệp → "Đối tượng nuôi trong mã số không có trong danh mục loài", 0 dòng lưu. Supabase chỉ có 3 loài; không có giao diện thêm loài. AC-53/55/57 chưa kiểm được trên Vercel. Loại: dữ liệu/migration thiếu.

**L-17 — "Thêm việc" ở Chi tiết lô treo "Đang tải" nhưng việc đã được tạo**
- `TT01`, tầng A, lô L-TG1-B03-0009, 2/2 lần. Yêu cầu bị ngắt (ERR_ABORTED), hộp thoại không đóng, không báo lỗi; công nhân thấy hai việc trùng. Nhiều khả năng là hệ quả của L-11. Loại: lỗi ứng dụng (thiếu xử lý lỗi và chống gửi trùng).

### Vừa

- **L-02 — Biểu mẫu xoá trắng mọi ô khi máy chủ báo lỗi.** Thêm người dùng (tầng B), Khai báo cơ sở (tầng A). Lỗi chỉ hiện ở toast, không tại ô. Design-spec: "lưu lỗi giữ nháp". Form Yêu cầu cấp thì giữ được.
- **L-13 — Kế hoạch nhận số thu dự kiến lớn hơn số thả** (thả 1.000.000, thu 2.000.000 → lưu được). `TT01`.
- **L-14 — Yêu cầu cấp không có trần số lượng** (99.999.999.999 kg được nhận). `TT01`.
- **L-16 — Huỷ yêu cầu cấp không hỏi xác nhận, không hoàn tác.** `TT01`.
- **L-19 — Phiếu nhập kết quả xét nghiệm chọn sẵn "Âm tính" cho mọi chỉ tiêu** (an toàn sinh học, cần BA quyết). `ktv_xn_01`, phiếu XN-5029. Mở phiếu → Chốt → xác nhận là ra phiếu toàn âm tính; phiếu chốt không sửa được và mở khoá thu hoạch.
- **L-22 — Duyệt kiểm kê và Duyệt kế hoạch không hỏi xác nhận, không toast.** `TT01`, `gd_bgd_01`. Dòng kế hoạch chờ duyệt chỉ có số tổng.
- **L-23 — Cảnh báo kho không tự đóng.** Sau khi duyệt, "Kiểm kê KK-2612-JTQ7 … chờ duyệt" vẫn mở; "Âm kho Artemia … -0.5 kg" vẫn mở dù tồn đã dương. Trong code, phần kho không có chỗ đóng cảnh báo.

### Nhẹ

- **L-03** Thông báo sai mật khẩu không có `role=alert`.
- **L-04** Tên trại xếp theo chữ (1, 10, 11, 2).
- **L-05** Tổng quan: "Vượt 0 PL", "Đạt so với mốc —%"; nút "Xem trại chậm nhất" viết cứng tiếng Việt.
- **L-07** M2 ở 375px cắt chữ dòng phụ; offline lưu xong không sang bể kế tiếp.
- **L-08** Toast "Đã lưu" ở hiện trường tắt sau khoảng 3,5 giây.
- **L-10** Tổng quan tiếng Anh còn chữ Việt ("11 trại", "Lập kế hoạch", "Khẩn", tiêu đề bảng vật tư…).
- **L-15** Lỗi tiếng Anh thô "Number must be greater than 0".
- **L-18** "Tồn sổ -0.5 kg" trong cảnh báo âm kho (phải là -0,5).
- **L-20** Biên bản kiểm kê tô nền cam cả hàng cho dòng lệch (trùng việc đã biết số 7).
- **L-21** Phiếu nhập ở khổ hẹp: bảng dòng vật tư phải cuộn ngang; danh sách chọn vật tư mở lệch ra ngoài màn hình khi bảng đang cuộn.

## 3. Bảng phủ vai trò × nhóm màn (tầng A, Vercel)

Ký hiệu: Đạt · Lỗi (mã) · Chặn đúng = bị đẩy về trang chính · Chưa = chưa kiểm được (lý do).

| Vai trò (tài khoản) | Tổng quan | Sản xuất | Xét nghiệm | Kho | Danh mục, Người dùng | Khai báo | Thông báo, Truy xuất | Hiện trường |
|---|---|---|---|---|---|---|---|---|
| Quản trị (`qt_it_01`) | Lỗi L-10 | Đạt (chỉ mở màn) | Đạt (chỉ mở màn) | Đạt (chỉ mở màn) | Đạt | Lỗi L-02, L-09 | Đạt | Đạt (mở được) |
| Trưởng trại (`TT01`) | Đạt | Lỗi L-01, L-11, L-13, L-17; mở lô, thu hoạch: Chưa (không có đàn/mẻ) | Chặn đúng | Lỗi L-14, L-15, L-16, L-22 | Chặn đúng | Đạt (chỉ xem) | Lỗi L-23 | Chặn đúng |
| Công nhân (`CN001`) | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Cơ sở: Đạt (chỉ xem) | Lỗi L-18 | Lỗi L-06, L-07, L-08; quét QR: Chưa (camera) |
| Xét nghiệm (`ktv_xn_01`) | Chặn đúng | Trại, Bố mẹ, Lô: Đạt (chỉ xem); còn lại Chặn đúng | Lỗi L-19; chốt/huỷ phiếu: Chưa (không đụng phiếu mẫu) | Chặn đúng | Chặn đúng | Tổng quan: Chặn đúng; Cơ sở: Đạt | Đạt | Chặn đúng |
| Thủ kho (`tk_kho_01`) | Chặn đúng | Chặn đúng | Chặn đúng | Lỗi L-20, L-21; AC-15/16/18 Đạt | Chặn đúng | Đạt (chỉ xem) | Đạt | Chặn đúng |
| Ban giám đốc (`gd_bgd_01`) | Lỗi L-05 | Đạt (chỉ xem); duyệt kế hoạch Lỗi L-22 | Đạt (chỉ xem) | Đạt (chỉ xem) | Chặn đúng | Đạt (chỉ xem) | Lỗi L-23 | Chặn đúng |
| R&D (`tp_rnd_01`) | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Lỗi L-11; nội dung Đạt | Thông báo: Lỗi L-11; Truy xuất: Đạt | Chặn đúng |
| Kỹ thuật (`tp_kt_01`) | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Lỗi L-11; nội dung Đạt | Đạt | Chặn đúng |
| ATSH (`pt_atsh_01`) | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Chặn đúng | Tổng quan: Chưa (L-11 chặn suốt lượt); Cơ sở: Đạt | Đạt | Chặn đúng |

Kiểm chung: đổi VI/EN giữ số liệu (lỗi L-10), sáng/tối, đăng xuất đạt; khoá 5 lần sai đạt ở tầng B. Lướt khổ 375px từng màn văn phòng chưa làm (khung trình duyệt rộng 520px; bố cục di động hiện đúng ở các màn đã mở).

## 4. Dữ liệu thử đã tạo trên Supabase

| Loại | Mã / mô tả | Trại hoặc kho | Tài khoản tạo | Trạng thái |
|---|---|---|---|---|
| Cơ sở | `TEST-CS01` "Cơ sở thử TEST 2026-12-02" | chưa gắn trại | `qt_it_01` | còn |
| Kế hoạch tháng | 12/2026, bể TG1-B24, thả 1.000.000, thu 600.000 | Trại giống 1 | `TT01` | đã duyệt bởi `gd_bgd_01` |
| Yêu cầu cấp | `YC-2612-9YF7` (99.999.999.999 kg Artemia) | Trại giống 1 | `TT01` | đã huỷ |
| Yêu cầu cấp | `YC-2612-FRS8` (Artemia 2 kg) | Trại giống 1 | `TT01` | đã cấp bởi `tk_kho_01` |
| Việc đột xuất | "TEST 2026-12-02 kiểm tra sục khí" 15:30, 2 việc trùng | lô L-TG1-B03-0009 | `TT01` | còn |
| Việc đột xuất | cùng tên, 1 việc (có thể đã tạo) | lô L-TG1-B04-0013 | `TT01` | chưa xác nhận |
| Nhật ký nước | pH 8,0 | bể TG1-B01 | `CN001` | còn |
| Phiếu nhập | `PN-2612-G8TB`, NCC "TEST 2026-12-02 NCC thu", Artemia 5 kg, lô TEST-LOT-A | Kho tổng | `tk_kho_01` | đã chốt |
| Biên bản kiểm kê | `KK-2612-JTQ7`, lệch -0,5 kg Artemia | Kho Trại giống 1 | `tk_kho_01` | đã duyệt bởi `TT01` |

Hệ quả lên dữ liệu mẫu: tồn Artemia Kho tổng 0 → 3 kg; Kho Trại giống 1 từ -0,5 → 1 kg (hết âm kho); Tổng quan tháng 12 có kế hoạch 0,6 triệu PL. Không tạo hay đổi tài khoản, không nạp giấy, không chốt hay huỷ phiếu xét nghiệm mẫu.

## 5. Mười việc đã biết trong nhật ký 2026-12-02

| # | Việc | Hiện trạng qua đợt kiểm |
|---|---|---|
| 1 | Số liệu thật còn trong lịch sử git | Không thuộc phạm vi kiểm giao diện |
| 2 | Chưa có màn đổi mật khẩu | Còn (không thấy mục đổi mật khẩu trong menu tài khoản; chưa rà kỹ) |
| 3 | Ràng buộc duy nhất `lower(emp_code)` ở DB | Chưa kiểm ở DB; ở giao diện mã trùng khác hoa thường bị từ chối (tầng B) |
| 4 | Tài khoản trưởng trại, công nhân thật chưa tạo | Còn: chỉ có tài khoản mẫu `TT..`, `CN..` |
| 5 | Cảnh báo "bể chưa có mã số nhận diện" nằm trong toast | Chưa kiểm được (không mở được lô trên Vercel) |
| 6 | Mã số nhận diện chưa hiện ở hiện trường, danh sách lô | Chưa kiểm được (Supabase chưa có giấy xác nhận, xem L-09) |
| 7 | Kiểm kê và Kho còn tô nền cả hàng | Kiểm kê: còn (L-20). Tồn kho: bảng thường không tô; dòng làm nổi bật sau khi chốt phiếu chưa kiểm |
| 8 | Chưa có nút gắn trại vào cơ sở; Kỹ thuật chưa có đường khai bể | Còn: `TEST-CS01` "Chưa gắn trại"; "Khu – ao – bể" không có nút Mở cho `tp_kt_01` |
| 9 | Ngưỡng tệp tải lên 1 MB | Chưa kiểm |
| 10 | Câu hỏi gửi Đắc Lộc | Không thuộc phạm vi |

## 6. Câu hỏi cho BA ("spec chưa nói")

1. Quản trị vào được mọi màn, kể cả Hiện trường, Kho, Sản xuất; bảng route không ghi.
2. Trưởng trại thấy tiến độ của cả 11 trại ở Tổng quan.
3. Công nhân thấy cảnh báo "Kế hoạch chờ duyệt" và "Âm kho" của trại.
4. Lô quá hạn thu vẫn mang nhãn "Sắp thu"; giai đoạn không tự tiến theo ngày.
5. Tài khoản `ADMIN` "Quản trị (demo)" còn hoạt động trên hệ thống thật.
6. Phiếu xét nghiệm mặc định "Âm tính" (L-19): có bắt buộc chọn từng chỉ tiêu không.
7. Tồn kho trại không hiện "Hạn gần nhất" dù hàng cấp có hạn dùng.
8. Phiếu nhập không cho chọn kho, luôn vào Kho tổng.
9. Cấp phát vượt số yêu cầu bị máy chủ lặng lẽ hạ về số yêu cầu (gõ 3, cấp 2), không báo.
10. Thông báo "Leo thang: Kế hoạch chờ duyệt" xuất hiện khoảng 3 giờ sau khi gửi; đối chiếu mốc leo thang.
11. Trang Kế hoạch của Ban giám đốc mặc định mở trại "Bố mẹ 1".
12. Bảng "Vật tư dưới mức tối thiểu" ở Tổng quan chỉ hiện 5 dòng.
13. Hành vi sau khi lưu nhật ký lúc offline (có sang bể kế tiếp không).
14. Phòng Kỹ thuật chưa có trang nào để soạn dù được ghi "bạn soạn 2 trang".

## 7. Kết quả bộ tự động (tầng B)

- `npm test`: 142/142 đạt. Lint: sạch.
- E2E: 25 đạt, 9 trượt, 2 bỏ qua.
  - Do lỗi ứng dụng (3): L-01 (1 kịch bản), L-06 (2 kịch bản, desktop và mobile).
  - Do L-03 (1): kịch bản chờ `role=alert`.
  - Do kịch bản (5): `sites` khớp hai heading "Cơ sở" khi DB trống; `certificates-page` ×2 trượt dây chuyền; S1 "Xem trại chậm nhất" phụ thuộc ngày đầu tháng; S16 tìm combobox "Vai trò" đã đổi thành nút.
- Cấu hình E2E mặc định dùng cổng 3100, trên máy này đang là dự án khác; `npm run test:e2e` sẽ test nhầm ứng dụng nếu không đặt `E2E_BASE_URL`.
- Các AC chưa dò tay nhưng có test tích hợp đạt: AC-3, AC-4, AC-5, AC-11, AC-12, AC-13, AC-14, AC-16 (FEFO nhiều lô), AC-18.

## 8. Dọn dẹp

- Đã gỡ: container Postgres thử, bản sao ứng dụng và máy chủ cổng 3210, cấu hình `erp-kiemthu-cucbo` trong `.claude/launch.json`.
- Còn chạy: máy chủ dev cổng 3000 của dự án (khởi động lại theo yêu cầu).
- Đã đăng xuất `pt_atsh_01` trên tab Vercel.
- Không commit, không push, không deploy.
