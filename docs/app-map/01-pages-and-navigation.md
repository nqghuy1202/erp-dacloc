# 01 — Pages & navigation

> Load khi: thêm route, đổi điều hướng.
covers: src/app, src/components/shell, src/components/field
last_verified: 2026-12-25
ttl_days: 90

| Route | Màn (design-spec 12) | Vai trò |
|---|---|---|
| /dang-nhap | Đăng nhập (form tên đăng nhập + mật khẩu; khi công tắc đăng nhập nhanh bật có thêm nút phụ "Đăng nhập nhanh" mở hộp thoại danh sách tài khoản — ADR 0005; đã đăng nhập → trang chính vai trò; dưới 640px là bố cục điện thoại: hình bể ương ở đầu màn, hai ô trong một nhóm, nút phụ mở tấm trượt từ đáy — máy chủ dựng cả hai bản, CSS chọn; từ 640px là bản Astryx, từ 1000px chia đôi form và hình) | công khai |
| / | S1 Tổng quan | director, farm_lead, admin |
| /san-xuat/ke-hoach | S17 Kế hoạch | farm_lead, director |
| /san-xuat/trai, /san-xuat/trai/[farmId] | S2 Trại | farm_lead, director, lab |
| /san-xuat/bo-me | S4 Đàn bố mẹ | farm_lead, director, lab |
| /san-xuat/me-de | S5 Mẻ đẻ + mở lô | farm_lead, director |
| /san-xuat/lo, /san-xuat/lo/[id] | S6 Lô ương, S3 Chi tiết lô | farm_lead, director, lab |
| /san-xuat/su-co | S7 Sự cố | farm_lead, director |
| /xet-nghiem, /xet-nghiem/[id] | S8 Hàng đợi mẫu, S9 Phiếu kết quả | lab, farm_lead, director |
| /kho | S10 Tồn kho | storekeeper, farm_lead, director |
| /kho/nhap | S11 Phiếu nhập (danh sách) | storekeeper, director |
| /kho/nhap/moi | S11 Lập phiếu nhập | storekeeper |
| /them | Trang "Thêm" của thanh tab điện thoại | mọi vai trò văn phòng |
| /kho/yeu-cau | S12 Yêu cầu cấp | storekeeper, farm_lead, director |
| /kho/kiem-ke, /kho/kiem-ke/[id] | S13 Kiểm kê | storekeeper, farm_lead, director |
| /truy-xuat, /truy-xuat/[token], /truy-xuat/[token]/tem | S14 Truy xuất + tem QR | mọi vai trò đã đăng nhập |
| /thong-bao | Thông báo, cảnh báo mở | mọi vai trò |
| /khai-bao | S18 Tổng quan khai báo (checklist 21 trang, E5-01) | admin, rnd, technical, biosecurity, storekeeper, farm_lead, director (`DECLARATION_VIEWERS`) |
| /khai-bao/co-so | Khai báo Cơ sở (E5-02): bảng cơ sở + trại đã gắn; mỗi cơ sở có bảng giấy xác nhận (hiệu lực/đã bị thay thế) và bảng bể theo trại của giấy hiệu lực (tổng bể, tổng diện tích); nút "Nạp giấy từ tệp" chỉ admin; trống có hướng dẫn; admin khai/sửa, vai trò khác chỉ xem; chưa đăng nhập → /dang-nhap | mọi vai trò đã đăng nhập (menu chỉ hiện cho `DECLARATION_VIEWERS`) |
| /khai-bao/[trang] | Một route cho 19 trang khai báo còn lại, dựng từ `DEFS` (ADR 0008): be, kho, ca-to, phong-ban, nhan-vien, nghiep-vu · loai, chi-tieu, nguong, lich-mau, quy-trinh · vat-tu, nha-cung-cap, dinh-muc, don-vi · benh, khu-sach-ban, khu-trung, thiet-bi | `DECLARATION_VIEWERS` xem; chỉ phòng được giao thấy nút sửa (doc 05) |
| /khai-bao/duyet | Chờ duyệt: khai báo, kế hoạch, kiểm kê đang chờ người đăng nhập duyệt; so sánh trước/sau | người duyệt của chứng từ |
| /cai-dat/danh-muc | Chuyển hướng sang /khai-bao (S15 cũ, thay từ E5) | — |
| /cai-dat/nguoi-dung | S16 Người dùng & quyền | admin |
| /hien-truong | M1 Hôm nay | worker, farm_lead |
| /hien-truong/be, /hien-truong/be/[tankId] | M3 Bể của tôi (danh sách hai nhóm Đang ương / Không có lô), M2 Ghi nhật ký | worker, farm_lead |
| /hien-truong/canh-bao | M4 Cảnh báo (nhóm cảnh báo, nhãn Khẩn/Theo dõi, nút theo vai trò qua `lib/field/alerts.ts`; ngoại tuyến ẩn Xác nhận) | worker, farm_lead |
| /hien-truong/quet | M5 Quét (6 trạng thái: chờ, đang mở camera, đang quét, bị từ chối quyền, máy chưa hỗ trợ — không khung ngắm, nút Mở là nút chính —, mã lạ) | worker, farm_lead |
| /hien-truong/toi | Tôi (tên, vai trò, mã nhân viên; Trại của tôi cho trưởng trại; ngôn ngữ; giao diện Theo máy/Sáng/Tối; đăng xuất) | worker, farm_lead |

Điều hướng: sidebar văn phòng gồm các nhóm vận hành, mục Tổng quan khai báo + Chờ duyệt, và mỗi trang khai báo một mục riêng (không gập) dưới 4 tiêu đề A–D, sinh từ `DECLARATION_PAGES` (`src/components/shell/nav.ts`, lọc theo vai trò) dựng bằng Astryx `SideNav` (ADR 0007: nút ☰ ẩn/mở và nhớ lựa chọn; máy tính bảng dọc là dải biểu tượng + ngăn menu; điện thoại là thanh tab nổi + trang `/them`); bottom tabs hiện trường 5 mục (thanh tab nổi dạng kính `FieldTabs`; ô đang chọn tính bởi `activeTab` ở `src/lib/field/tabs.ts`: Hôm nay chỉ khi đường dẫn đúng bằng `/hien-truong`, bốn tab còn lại theo tiền tố; số chưa đọc chỉ ở ô Cảnh báo khi > 0). Khung hiện trường (`hien-truong/layout.tsx`) nạp `field.css` (ADR 0006), không thêm/bớt route; `hien-truong/error.tsx` là màn lỗi hiện trường riêng (nút Thử lại cao 48, nói ngoại tuyến + số dòng chờ khi mất mạng); dải `OfflineBanner` gắn vào từng màn ở các ticket sau. Thanh trên văn phòng (`TopNav`, design-spec 12 §1b) ở đầu mọi màn `(office)`: logo, chuông → `/thong-bao`, sáng/tối (cookie `theme`), menu tài khoản (VI/EN, đăng xuất).

<!-- re-verified: 2026-12-10 23:50 - /dang-nhap nhận cờ `?phien=het-han` (đúng giá trị cố định) → banner "Phiên đã hết hạn" ở cả hai bản, kèm số dòng chờ đọc phía trình duyệt; không thêm route -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 03: chỉ bỏ import Link thừa ở màn Hôm nay; route, vai trò, mục tab không đổi -->
<!-- re-verified: 2026-12-10 23:30 - nút đóng tấm trượt nới vùng chạm lên 44px, hình không đổi; route, điều hướng, vai trò không đổi -->
<!-- re-verified: 2026-12-10 23:00 - /dang-nhap thêm bản điện thoại dưới 768px (hình tôm giống, nhóm ô, tấm trượt Đăng nhập nhanh); không thêm route, vai trò không đổi -->
<!-- re-verified: 2026-12-10 - màn Hôm nay (/hien-truong) đổi nội dung: nhóm danh sách, biển mã bể, nhãn Trễ giờ và phút, dải ngoại tuyến; route, vai trò, mục tab không đổi -->
<!-- re-verified: 2026-12-10 - khung hiện trường đổi dáng (thanh tab nổi, thanh đầu, màn chờ tải khung xương); route, vai trò, mục tab không đổi -->
<!-- re-verified: 2026-12-03 06:35 - sửa hiển thị nhỏ ở công tắc và hộp thoại đăng nhập nhanh (vùng chạm, khoảng đệm); route, điều hướng, vai trò không đổi -->
<!-- re-verified: 2026-11-13 16:40 - đổi icon nút menu header sang 3 gạch; route, điều hướng, vai trò không đổi -->
<!-- re-verified: 2026-11-15 20:00 - khung văn phòng chuyển sang Astryx AppShell/SideNav/TopNav (ADR 0003); route, vai trò, mục điều hướng không đổi -->
<!-- re-verified: 2026-11-15 20:15 - giai đoạn 2 Astryx: không thêm/bớt route; trang lỗi dùng ErrorState chung; điều hướng, vai trò không đổi -->
<!-- re-verified: 2026-12-01 18:30 - E5-02 bể: chỉ đổi cột import ở trang Cài đặt/Danh mục (thêm cột tuỳ chọn), không thêm/đổi route hay menu -->
<!-- re-verified: 2026-12-01 16:40 - trang Trại & bể và Danh mục chỉ đổi nhãn loại trại qua t(farm.kind.*); không thêm/đổi route -->
<!-- re-verified: 2026-12-01 17:30 - thêm route /khai-bao/co-so và mục menu "Cơ sở" (nav.ts); Tổng quan khai báo trỏ tới trang; các route khác không đổi -->
<!-- re-verified: 2026-12-01 22:30 - E5-02: /khai-bao/co-so thêm giấy xác nhận + bảng bể + nạp tệp; /san-xuat/trai/[farmId] và /san-xuat/lo/[id] hiện thêm mã số nhận diện của bể (khi có); không thêm route -->
<!-- re-verified: 2026-12-01 19:00 - không thêm route; /san-xuat/me-de chỉ đổi thông báo của thao tác Mở lô (lỗi sai đối tượng đăng ký, cảnh báo thiếu mã số) -->
<!-- re-verified: 2026-12-02 23:30 - sửa bộ chọn e2e và khoá React của hộp thoại đăng nhập nhanh; route, điều hướng không đổi -->
<!-- re-verified: 2026-12-02 23:10 - không thêm route; /dang-nhap thêm nút phụ Đăng nhập nhanh (ADR 0005) -->
<!-- re-verified: 2026-12-02 11:00 - không thêm route, không đổi điều hướng; /dang-nhap và /cai-dat/nguoi-dung chỉ đổi thuộc tính ô nhập mã NV (không tự viết hoa, gợi ý tp_rnd_01) và chuẩn hoá chữ thường ở đăng nhập (ADR 0004) -->
<!-- re-verified: 2026-12-02 12:00 - không thêm route, không đổi điều hướng; /xet-nghiem chỉ bỏ nền đỏ cả hàng của mẫu quá hạn -->
<!-- re-verified: 2026-12-02 22:55 - đối chiếu tickets 01 đăng nhập nhanh: không thêm route, không đổi điều hướng; /cai-dat/nguoi-dung vẫn chỉ admin (chỉ thêm mục công tắc trong trang) -->
<!-- re-verified: 2026-12-03 00:10 - route và điều hướng không đổi, /dang-nhap vẫn công khai, chỉ đổi cách nạp trạng thái đăng nhập nhanh -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 02: màn lỗi hiện trường dựng bằng FieldEmpty mở rộng; route và điều hướng không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 04: M3 thành danh sách hai nhóm; route và điều hướng không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 05: route và điều hướng không đổi; hai màn bị chặn có nút Về Bể của tôi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: M4 Cảnh báo đổi nội dung màn; route và điều hướng không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: chỉ gom luật mạng của nút Xác nhận thành ackVisible, nút ẩn tới khi biết trạng thái mạng; không đổi route, luồng, hộp thoại hay bố cục -->
<!-- re-verified: 2026-12-10 - ticket 07 sửa lại: tách luồng tra mã M5 ra lib/field/scan.ts (lookupCode); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 - ticket 07 ghi chú: sau khi quét được mã, bộ quét về trạng thái chờ (không còn video đứng hình); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 - màn Tôi đổi nội dung: nhóm danh sách, giao diện ba lựa chọn Theo máy/Sáng/Tối; route, vai trò, mục tab không đổi -->
<!-- re-verified: 2026-12-10 23:00 - ticket 08 sửa lại: tách luật bấm lại lựa chọn và nhận sự kiện giao diện thành hàm thuần có test; màn, luồng, biểu mẫu không đổi -->
<!-- re-verified: 2026-12-10 23:30 - ticket 08 ghi chú: chuỗi nhóm Trại của tôi ở màn Tôi chuyển sang từ điển vi/en; luồng, biểu mẫu, bố cục không đổi -->
<!-- re-verified: 2026-12-25 16:21 - đăng nhập nhanh thêm tài khoản quản trị vào danh sách; route, điều hướng không đổi -->
