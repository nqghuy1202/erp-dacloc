# 12 — Design-spec: MVP Sản xuất giống + Kho (Đắc Lộc)
> Load khi: task chạm UI của sản xuất (trại/bể/lô/nhật ký), xét nghiệm, kho, tổng quan BGĐ, truy xuất QR, cài đặt danh mục.
covers: src/app/(office), src/app/hien-truong, src/components, src/app/globals.css, themes/dacloc
last_verified: 2026-12-25
ttl_days: 90

> Oracle GIAO DIỆN. Oracle HÀNH VI là [11-ba-spec-mvp-san-xuat-kho.md](11-ba-spec-mvp-san-xuat-kho.md) — mọi màn dưới đây phục vụ một nghiệp vụ NV0–NV13 và phải làm được các AC tương ứng. Tham chiếu hình: [docs/research/00-discovery-dac-loc.md](../research/00-discovery-dac-loc.md) §4.

## 0. Quyết định nền
- **Stack [STACK]** (v5): Next.js (App Router) + React + Tailwind 4 + **design system Astryx** (`@astryxdesign/core`, theme `dacloc`) + lucide-react — thay shadcn/ui ([ADR 0003](../decisions/0003-design-system-astryx.md)). Văn phòng dùng component Astryx; PWA `(field)` dùng bản nhẹ chỉ theo token (`src/components/field/ui.tsx`) để giữ JS. Chart: SVG riêng theo token.
- **Hai không gian**: `Văn phòng` (web, desktop-first, dạng bảng gọn — tinh thần VANTUS) và `Hiện trường` (PWA mobile-first cho công nhân/trưởng trại tại bể — tinh thần Gummi app). Dashboard dùng thẻ số liệu lớn + ảnh/biểu đồ; màn nghiệp vụ dùng bảng.
- **IA theo bộ phận** [DEF]: Tổng quan · Sản xuất · Xét nghiệm · Kho · Cài đặt. Mỗi bộ phận có dashboard KPI riêng + thao tác vào/ra của nó; BGĐ có tổng quan rollup.
- **Phạm vi trại**: bộ chọn trại toàn cục ở đầu vùng làm việc; người chỉ có 1 trại không thấy bộ chọn (R1).

## 0b. Nguyên tắc tổ chức thông tin (vòng 2 — [docs/research/01-ui-info-architecture-refs.md](../research/01-ui-info-architecture-refs.md))
1. Mỗi màn trả lời đúng 1 câu hỏi (cột "User đến để làm gì" của Screen map); khối đầu màn là câu trả lời.
2. Tóm tắt → đối tượng → chi tiết: KPI → trại → bể → lô → nhật ký, mỗi bậc 1 chạm.
3. Trạng thái = chữ + icon + màu, một bộ từ vựng chung (§3 Badge).
4. Thời gian là thông tin: hàng đợi và việc luôn có "còn / quá X giờ".
5. Tiến trình lô là timeline giai đoạn, không chỉ một badge.
6. Cảnh báo khẩn không chiếm chỗ màn: số trên chuông ở đầu vùng làm việc + thông báo đẩy; danh sách đầy đủ trong khối cảnh báo của S1 và M4.
7. Mật độ vừa phải: 6–8 khối/màn văn phòng; chi tiết mở khi bấm.

## Thang người dùng
| Loại user | Muốn thấy gì | Truyền tải | Action tiếp |
|---|---|---|---|
| U1 Công nhân bể (quen, mobile, tay ướt, ngoài trời) | Bể nào của tôi cần làm gì ngay bây giờ | Danh sách việc theo giờ, mã bể chữ to, trạng thái đồng bộ luôn hiện | Ghi cho ăn / đo nước trong ≤ 15 giây |
| U2 Trưởng trại (quen, mobile + desktop) | Trại tôi có gì bất thường, lô nào sắp thu, vật tư còn đủ không | Cảnh báo mở đứng đầu, lưới bể theo trạng thái, lô theo giai đoạn | Xử lý cảnh báo → mở lô / thu hoạch / yêu cầu vật tư |
| U3 Kỹ thuật viên lab (quen, desktop) | Mẫu nào đang chờ kết quả, lô nào cần xét nghiệm trước thu | Hàng đợi mẫu sắp theo hạn, kết quả từng chỉ tiêu âm/dương rõ | Nhập và chốt phiếu kết quả |
| U4 Thủ kho (quen, desktop + mobile) | Yêu cầu nào chờ cấp, vật tư nào dưới mức tối thiểu / sắp hết hạn | Hàng đợi yêu cầu, tồn theo lô hạn dùng | Cấp phát / tạo phiếu nhập |
| U5 Ban giám đốc (đọc là chính, desktop + mobile) | Toàn khu đang có bao nhiêu PL, tỷ lệ sống, sản lượng, rủi ro | 4 KPI lớn + xu hướng, bản đồ trại tô theo cảnh báo | Mở trại có vấn đề / tra QR |
| U6 Quản trị (power, desktop) | Danh mục đủ chưa, ai có quyền gì | Bảng danh mục + kết quả import | Thêm / import danh mục |
| Người dùng mới (lần đầu, mọi role) | Bắt đầu từ đâu | Danh sách 3–4 bước theo vai trò (chỉ khi dữ liệu trống) | Bước thiết lập đầu tiên |

> Từ 25/12/2026 khung, danh sách, form, ba cỡ màn và đăng nhập của vùng văn phòng theo [ADR 0007](../decisions/0007-giao-dien-van-phong-theo-sdvico.md); mục §1, §1b, §3, Platform dưới đây khác ADR 0007 thì theo ADR.

## 1. Điều hướng
- **Desktop sidebar** (văn phòng, Astryx `SideNav` trong `AppShell`): 5 mục cấp 1, tối đa 2 cấp; nhóm có mục con mở/đóng được, nhóm chứa trang hiện tại mở sẵn. Nút "Thu gọn thanh bên" ở chân → rail chỉ icon (mục con mở dạng flyout), nhớ lựa chọn ở localStorage:
  - Tổng quan
  - Sản xuất → Kế hoạch · Trại & bể · Đàn bố mẹ · Mẻ đẻ · Lô ương · Sự cố
  - Xét nghiệm → Hàng đợi mẫu · Phiếu kết quả
  - Kho → Tồn kho · Phiếu nhập · Yêu cầu cấp · Kiểm kê
  - Chờ duyệt · Tổng quan khai báo
  - 21 trang khai báo, mỗi trang một mục cấp 1 có biểu tượng riêng, xếp dưới 4 tiêu đề Tổ chức · Đối tượng nuôi · Nguồn vật tư · An toàn sinh học; mỗi người chỉ thấy trang mình soạn, Quản trị thấy hết. Điện thoại: nằm trong trang Thêm
  - Chân sidebar: chỉ còn ô tra mã lô/QR (chuông, sáng/tối, ngôn ngữ, tài khoản chuyển lên thanh header §1b). Mục hiển thị theo quyền (công nhân không thấy Kho/Cài đặt).
- **Mobile bottom tabs** (hiện trường, ≤ 5): `Hôm nay` · `Bể` · `Quét` · `Cảnh báo` · `Tôi`. Trưởng trại thêm lối vào lô/kho qua `Tôi → Trại của tôi` (không vượt 5 tab).
- **Tablet/mobile** (< breakpoint của AppShell): sidebar chuyển vào ngăn menu do `AppShell` dựng (nút "Mở điều hướng" trên thanh trên, bẫy focus, Esc đóng); bảng giữ tối đa 6 cột, cột còn lại vào trang chi tiết.

## 1b. Thanh header văn phòng (`TopNav` trong `src/components/shell/frame.tsx`)
Một thanh duy nhất trên đầu vùng làm việc của mọi màn `(office)`; thay chân sidebar cũ và thanh logo riêng của mobile. Màn hiện trường `/hien-truong` dùng `FieldTop` riêng (tiêu đề lớn 34, hoặc nút quay lại + tiêu đề giữa; viên đồng bộ dạng kính ở góc phải), không dùng thanh này; thanh tab dưới là `FieldTabs` nổi dạng kính (ADR 0006).

| Vị trí | Phần tử | Việc | Ghi chú |
|---|---|---|---|
| Trái | Nút mở điều hướng (chỉ mobile/tablet, do AppShell dựng) | Mở ngăn menu | Desktop không còn nút ẩn sidebar ở header — thay bằng nút "Thu gọn thanh bên" ở chân SideNav (v5) |
| Trái | Logo + "Đắc Lộc" | Luôn hiện, bấm về `/` | `TopNavHeading` |
| Phải | Chuông | Số cảnh báo chưa đọc → `/thong-bao` | Badge đỏ, `99+` khi > 99, ẩn khi 0 (đúng §0b.6) |
| Phải | Sáng/tối | Một nút icon đổi theme, nhãn nêu hành động ("Chuyển sang giao diện tối") | Icon mặt trăng ở sáng, mặt trời ở tối |
| Phải | Tài khoản | Nút tròn chữ cái đầu + (≥ 768px) tên và vai trò → popover | Popover: tên, vai trò · mã NV, ngôn ngữ VI/EN, Đăng xuất |

- **User**: mọi vai trò văn phòng (U2–U6). Muốn thấy: còn cảnh báo không, mình đang đăng nhập là ai. Step tiếp: bấm chuông khi có số. Primary: không có (thanh điều hướng, không phải màn nhiệm vụ).
- **Nhãn đồng bộ**: các nút chỉ có icon, nhãn nằm ở `aria-label`/tooltip; nhóm bên phải đều là ô 44×44 (tài khoản cao 44, rộng hơn ở ≥ 768px).
- **Action → expectation**: đổi sáng/tối → đổi ngay, không tải lại; chuyển VI/EN → nhãn đổi tại chỗ (đã có, §4); Đăng xuất → về `/dang-nhap`; ẩn sidebar → nội dung giãn rộng, mở lại giữ nguyên trang đang xem.
- **Trạng thái**: chưa login → layout chuyển về đăng nhập (không có header); chuông 0 → không badge; tên 60 ký tự → cắt `truncate`, đủ tên trong popover; popover đóng bằng Esc, bấm ngoài, hoặc chọn xong, trả focus về nút; không bắt buộc hover; `localStorage` chặn/trống → mặc định sidebar hiện, theme theo hệ điều hành; mobile có `safe-area-inset-top`.
- **Kích thước**: theo `AppShell` biến thể `elevated` (thanh trên + thanh bên nền `body`, vùng nội dung nổi nền `surface` bo góc); vùng an toàn do AppShell xử lý (`viewport-fit=cover`). Nút icon theo cỡ Astryx (36px desktop; Astryx nới vùng chạm ≥ 44px khi `pointer: coarse`). Contrast theo token sáng/tối.

## Flows (đường đi qua màn, map từ ba-spec §5)
| Flow | Đường đi |
|---|---|
| Tiếp nhận bố mẹ (NV1) | S4 Tiếp nhận đàn → S8 (U3) → S9 chốt → S4 đàn `Sẵn sàng` / `Loại bỏ` |
| Sản xuất lô (NV2→NV3) | S4 → S5 Tạo mẻ đẻ → Mở lô ương → S2 bể nổi bật |
| Kế hoạch (NV14) | S17 U2 sao chép tháng trước → sửa lô → Gửi duyệt → U5 S17 Duyệt → S1 có mốc |
| Việc hằng ngày (NV15) | S1 tự sinh → U2 S2/S3 Thêm việc đột xuất → U1 M1 |
| Ghi hằng ngày (NV4) | M1 → M2 Lưu → M2 bể kế tiếp … (hoặc M5 quét QR bể → M2) |
| Cảnh báo (NV4→NV7) | M2 ngoài ngưỡng → M4 (U2) Xác nhận → S7 Xử lý → (S12 yêu cầu vật tư) → S3 |
| Thu hoạch (NV5→NV6→NV13) | S8 → S9 chốt âm tính → S3 Thu hoạch → S14 In tem QR |
| Vật tư (NV8→NV9→NV10) | S10 → S11 Chốt phiếu nhập · U2 S12 Gửi yêu cầu → U4 S12 Cấp phát → tự trừ theo M2 |
| Kiểm kê (NV11) | S10 → S13 nhập số thực → Gửi duyệt → U2 S13 Duyệt → S10 |
| Thiết lập (NV0) | S18 → S19 khai từng mục hoặc nạp tệp → (nhóm cần duyệt) S20 → S16 Thêm người dùng → S1 |

## Screen map
| # | Màn | Type | Vào từ | User đến để làm gì | Step tiếp theo | Primary | NV / AC |
|---|---|---|---|---|---|---|---|
| S1 | Tổng quan khu | read | Đăng nhập (U5), sidebar | Sản xuất có đạt kế hoạch không, trại nào chậm | Mở trại chậm nhất | Xem trại chậm nhất | NV12 · AC-19, AC-20, AC-22 |
| S17 | Kế hoạch sản xuất | product | sidebar Sản xuất, S1 | U2 lập lịch thả/thu lô tháng; U5 duyệt | Gửi duyệt / Duyệt | Gửi duyệt (U2) / Duyệt (U5) | NV14 · AC-21 |
| S2 | Trại (lưới bể) | product | S1, sidebar Sản xuất | Bể nào sắp thu, bể nào đang lệch | Mở bể cần xử lý | Mở lô ương | NV3 · AC-5 |
| S3 | Chi tiết lô ương | product | S2, S6, cảnh báo, QR | Lô đang ở giai đoạn nào và đang chờ gì để thu | Thu hoạch khi đủ điều kiện | Thu hoạch | NV4–NV6 · AC-12, AC-13 |
| S4 | Đàn bố mẹ (danh sách + chi tiết) | product | sidebar | Tiếp nhận đàn mới, theo dõi cách ly | Gửi mẫu xét nghiệm đầu vào | Tiếp nhận đàn | NV1 · AC-2, AC-3 |
| S5 | Mẻ đẻ | product | S4 (đàn sẵn sàng), sidebar | Ghi mẻ đẻ, số Nauplius, phân vào bể | Mở lô ương từ mẻ | Tạo mẻ đẻ | NV2, NV3 · AC-4 |
| S6 | Lô ương (danh sách) | product | sidebar | Lọc lô theo trại/giai đoạn/ngày dự kiến thu | Mở chi tiết lô | Mở lô ương | NV3 |
| S7 | Sự cố | product | cảnh báo, S3 | Xác nhận và xử lý sự cố | Đóng sự cố với hành động | Xử lý sự cố | NV7 · AC-10, AC-11 |
| S8 | Hàng đợi mẫu (lab) | product | đăng nhập U3, sidebar | Thấy mẫu chờ kết quả theo hạn | Nhập kết quả | Nhập kết quả | NV5 |
| S9 | Phiếu kết quả xét nghiệm | product | S8, S3, S4 | Nhập từng chỉ tiêu và chốt | Về hàng đợi, mẫu kế tiếp | Chốt phiếu | NV5 · AC-3, AC-11 |
| S10 | Tồn kho | product | đăng nhập U4, sidebar | Xem tồn theo kho/vật tư/lô hạn dùng, mức tối thiểu | Tạo phiếu nhập hoặc cấp phát | Tạo phiếu nhập | NV8, NV10 · AC-17 |
| S11 | Phiếu nhập | product | S10 | Ghi hàng NCC về | Chốt phiếu, về tồn kho | Chốt phiếu nhập | NV8 · AC-15 |
| S12 | Yêu cầu cấp vật tư | product | S10, S7, mobile `Tôi` (U2) | U2 tạo yêu cầu; U4 cấp phát FEFO | Yêu cầu kế tiếp trong hàng đợi | Cấp phát (U4) / Gửi yêu cầu (U2) | NV9 · AC-16 |
| S13 | Kiểm kê | product | S10 | Nhập số đếm thực, xem chênh lệch, duyệt | Duyệt / gửi duyệt | Gửi duyệt (U4) / Duyệt (U2) | NV11 · AC-18 |
| S14 | Truy xuất lô | read | ô tra sidebar, tab `Quét`, URL QR | Xem chuỗi nguồn gốc của lô thành phẩm | In / chia sẻ tem QR | In tem QR | NV13 · AC-14 |
| S16 | Người dùng & quyền | product | sidebar Khai báo | Gán vai trò và trại | Mời người kế tiếp | Thêm người dùng | NV0 · AC-8 |
| S18 | Tổng quan khai báo | read | sidebar Khai báo; trang chính của U7–U9 | Mục nào còn thiếu, ai soạn trang nào | Mở trang khai báo của mình | Mở (mọi mục); thẻ "Chờ bạn duyệt" | NV0 · AC-37 |
| S19 | Trang khai báo (`/khai-bao/[trang]`, một khung cho 19 danh mục) | product | sidebar 4 nhóm khai báo, S18 | Xem danh sách, thêm hoặc sửa mục của phòng mình | Mục vừa lưu hiện trong bảng, hoặc nhãn Chờ duyệt | Thêm mục; nhóm cần duyệt: Gửi duyệt | NV0a–NV0f · AC-25..37, 41, 49..52 |
| S20 | Chờ duyệt (`/khai-bao/duyet`) | product | sidebar Chờ duyệt, thẻ ở S18 | Quyết định khai báo, kế hoạch, kiểm kê đang chờ mình; thấy trước và sau | Mục chờ kế tiếp | Duyệt / Trả lại kèm lý do | NV0e, NV0f · AC-29, AC-41 |
| M1 | Hôm nay (mobile) | product | mở app U1/U2 | Việc nào phải làm ngay, còn bao nhiêu việc | Chạm 1 việc để ghi | Ghi việc kế tiếp | NV4 |
| M2 | Ghi nhật ký bể (mobile) | product | M1, M3, quét QR bể | Ghi cho ăn / nước / hao hụt nhanh | Bể kế tiếp trong danh sách | Lưu | NV4 · AC-6, AC-8, AC-9 |
| M3 | Bể của tôi (mobile) | product | tab `Bể` | Danh sách hai nhóm (không còn lưới): "Đang ương" (bể có lô, xếp theo mã; biển mã, giai đoạn, pH và nhiệt độ lần đo gần nhất hoặc "Chưa đo nước", nhãn đỏ có biểu tượng và chữ khi có cảnh báo, mũi tên) và "Không có lô" (trống/chờ vệ sinh, xếp theo mã, không mũi tên, không bấm) | Mở ghi nhật ký | Ghi nhật ký | NV4 |
| M4 | Cảnh báo (mobile) | product | tab, thông báo đẩy | Xem và xác nhận cảnh báo (một nhóm, mỗi cảnh báo một dòng: nhãn Khẩn đỏ / Theo dõi cam kèm biểu tượng, thời gian, tiêu đề, chi tiết, không viền đỏ cả thẻ; công nhân có "Đo lại" khi gắn bể, trưởng trại có "Mở lô" khi gắn lô và "Xác nhận" nhuộm nhẹ khi đang mở; khi ngoại tuyến hiện dải ngoại tuyến kèm "Xác nhận cần có mạng" và nút Xác nhận ẩn, có mạng lại hiện lại; luật nút ở `lib/field/alerts.ts`) | Mở S7/S3 tương ứng | Xác nhận | NV7 · AC-9, AC-10 |
| M5 | Quét (mobile) | product | tab `Quét` | Quét QR bể (→ M2) hoặc QR lô (→ S14) | Màn đích | Quét | NV4, NV13 |
| M6 | Tôi (mobile) | product | tab `Tôi` | Kiểu trang Cài đặt: đầu màn là tên, vai trò, mã nhân viên; trưởng trại có nhóm "Trại của tôi" (Lưới bể & lô, Yêu cầu vật tư) kèm chú thích mở ở giao diện văn phòng; Ngôn ngữ là danh sách có dấu tích; Giao diện có ba lựa chọn Theo máy, Sáng, Tối (mặc định Theo máy khi chưa chọn; Theo máy xóa cookie `theme`; ánh xạ ở `lib/field/theme.ts`); nút Đăng xuất chữ đỏ nằm riêng ở cuối | Văn phòng (dòng Trại của tôi) | Đổi ngôn ngữ / giao diện / Đăng xuất | NV0 |

## 2. Layout & mật độ (từng màn chính)
- **S1 Tổng quan** (trả lời: đạt kế hoạch chưa, trại nào chậm):
  1. Khối đầu toàn chiều ngang: **Sản lượng thu tháng thực / kế hoạch** — nhãn "PL thu hoạch tháng này", số lớn 40px "68,2 / 300 triệu PL", thanh tiến độ có vạch "kế hoạch tới hôm nay" (chú thích không gọi tên màu — vạch đổi màu theo giao diện tối), chữ trạng thái "Chậm 4,1 triệu PL" hoặc "Vượt …". Đơn vị luôn viết "triệu" (2026-11-19).
  2. Hàng 3 KPI phụ (20–24px): Lô đang ương · PL ước lượng trong bể · Tỷ lệ sống TB 30 ngày.
  3. Hai cột: trái = **Tiến độ theo trại** — thanh ngang 14 trại xếp % đạt tăng dần, vạch mốc chung, trại dưới mốc > 10 điểm có nhãn "Chậm"; bấm thanh → S2. Phải = **Cảnh báo mở** (tất cả, sắp theo mức độ rồi thời gian, tối đa 6 + "Tất cả").
  4. Hàng cuối: sản lượng 12 tuần thực vs kế hoạch (cột + đường) · vật tư dưới mức tối thiểu (5 dòng).
  Budget: 7 khối. Chưa có kế hoạch duyệt → khối 1 hiện sản lượng thực + "Chưa có kế hoạch tháng 11" + liên kết S17.
- **S2 Trại** (trả lời: bể nào sắp thu, bể nào lệch): dải 4 số đầu (Đang ương · Sắp thu 3 ngày · Bể lệch · Bể trống); thanh lọc; lưới thẻ bể (desktop 6 cột / tablet 4 / mobile 2) theo mẫu Horizon: mã bể 18px + nhãn trạng thái chữ, giai đoạn ("PL12"), **thanh tiến độ ngày tuổi / ngày dự kiến thu** ("ngày 21/22 · thu 08/11"), dòng phụ số ước lượng; viền trái màu chỉ khi lệch (kèm chữ "pH 9,1"). Bể trống hiện mờ + "Trống".
- **S3 Chi tiết lô** (trả lời: lô ở đâu, chờ gì): đầu trang mã lô + badge + nút Thu hoạch. Hai cột: trái = **Timeline giai đoạn dọc** (Nauplius → Zoea → Mysis → PL → Thu hoạch; mỗi mốc có ngày, mốc hiện tại nổi bật, mốc tương lai có ngày dự kiến); phải = **Điều kiện thu hoạch** checklist (PCR âm tính còn hiệu lực · đạt giai đoạn · ngày dự kiến) với Đạt/Chờ/Không đạt, rồi dải 4 số (Số thả · Ước lượng · Tỷ lệ sống · Chi phí/triệu PL). Dưới: tab `Nhật ký` · `Chỉ số nước` (mini-chart từng chỉ tiêu, dải ngưỡng) · `Xét nghiệm` · `Nguồn gốc`.
- **S17 Kế hoạch**: bảng lô dự kiến theo tháng (bể, ngày thả, số thả, ngày thu, số thu dự kiến), tổng cố định đầu bảng, trạng thái kế hoạch (Nháp · Chờ duyệt · Đã duyệt · Trả lại); sao chép tháng trước.
- **Bảng nghiệp vụ** (S4, S6, S8, S10–S13, S15, S16): hàng 48px, cột số căn phải tabular-nums, ≤ 7 cột desktop, lọc + tìm ở đầu, hành động phụ trong menu ⋯ cuối dòng, phân trang 50 dòng.
- **Form nhập** (phiếu nhập, phiếu kết quả, tiếp nhận đàn): Sheet bên phải trên desktop (giữ ngữ cảnh bảng), toàn màn trên mobile. Form > 8 trường hoặc nhiều dòng chi tiết (phiếu nhập, kiểm kê) → trang riêng.
- **M1 Hôm nay**: đầu màn số lớn "Còn 4/12 việc" + thanh tiến độ ngày; nhóm Bây giờ (gồm việc trễ, nhãn Trễ chỉ hiện khi trễ quá 60 phút, ghi giờ và phút: "Trễ 1 giờ 1 phút", "Trễ 2 giờ 11 phút", tròn giờ thì "Trễ 2 giờ"; việc đã xong hoặc chưa tới giờ không có nhãn; hàm `lateLabel` ở `src/lib/field/late.ts`, không dùng `fmtSpan` vì hàm đó làm tròn giờ; trễ báo bằng nhãn có biểu tượng, không tô cả dòng) · Sau đó · Đã xong (thu gọn kèm số đếm; dòng đã xong dùng chữ phụ và dấu tích, không làm mờ); việc đột xuất có nhãn "Trưởng trại giao"; mỗi dòng mở đầu bằng biển mã bể; nút "Ghi việc kế tiếp · mã bể" nằm trên thanh tab, mất khi hết việc; chưa được giao bể: "Chưa được giao bể" + hướng dẫn liên hệ trưởng trại, không có nút chính; dải ngoại tuyến kèm số dòng chờ.
- **M2 Ghi nhật ký**: thanh đầu có nút quay lại và biển mã bể làm tiêu đề, dòng giai đoạn · ngày tuổi · số con ước lượng bên dưới; chọn loại bằng phân đoạn 3 lựa chọn cao 48 (Cho ăn · Nước · Hao hụt). Cho ăn: thức ăn chọn trong danh sách có dấu tích (không còn viên bấm), thức ăn lần trước chọn sẵn; lượng chỉnh bằng hai nút tròn cộng trừ 56 (bước 0,1) và ô số 56 chữ 22, dòng "Lần trước …". Nước: bốn ô chỉ số, mỗi ô có nhãn và ngưỡng của giai đoạn; ô ngoài ngưỡng có viền đỏ, biểu tượng và chữ "Ngoài ngưỡng a–b" mà vẫn lưu được; ô phi lý ghi "Giá trị phi lý" và chặn lưu. Hao hụt: một ô phần trăm, quy ngay ra số con. Nút "Lưu · sang <mã bể kế tiếp>" cao 56 nằm trên thanh tab (`hf-cta`), đang lưu thì khóa và có vòng quay; thông báo nổi kiểu kính sau khi lưu. Hai màn bị chặn (bể không được giao, bể không có lô đang ương) có câu giải thích và nút "Về Bể của tôi". Các phép tính của biểu mẫu là hàm thuần ở `src/lib/field/log.ts`. Sau lưu tự chuyển bể kế tiếp, giữ loại ghi.

## 3. Component (shadcn)
| Nhu cầu | Component | Ghi chú |
|---|---|---|
| Danh sách nghiệp vụ | `DataTable` (Astryx Table + tìm + sắp xếp, `ui/data-table.tsx`) cho S6; `SearchTable` (bảng tĩnh + ô tìm, `ui/search-rows.tsx`) cho S4, S8, S10–S13, S15, S16 | tìm không dấu phía trình duyệt trên trang đã tải; lọc theo trại/giai đoạn/trạng thái vẫn ở server (form GET). Bảng chi tiết (S3, S13 chi tiết, S14) và khối "vật tư dưới mức" S1 giữ `Table` tĩnh. `DataTable` dưới `md` thành danh sách thẻ (2026-11-19); `SearchTable` chưa — nợ: bảng tĩnh vẫn cuộn ngang ở 375px, nâng khi chuyển các màn đó sang DataTable. S6 ẩn cột Trạng thái khi đã lọc một trạng thái; S10 lọc kho bằng ô chọn; S3 nút "Thêm việc" nằm ở tab Nhật ký (hàng đầu trang ≤ 3 nút) |
| Lưới bể / trại | Card nhỏ dạng `<button>` | toàn thẻ bấm được, có focus ring |
| Form ngắn | `Sheet` = Astryx `Drawer` phải, rộng 520px, toàn màn < 640px, `purpose="form"` (bấm ra ngoài không đóng, Esc đóng) | form dựng lại mỗi lần mở |
| Ô nhập | `Field` + `Input`/`Select`/`Textarea` (`ui/fields.tsx`) = Astryx `TextInput`/`Selector`/`TextArea`, giữ API native (name/defaultValue) qua `htmlName` | Selector > 8 lựa chọn có ô tìm; mobile mở dạng bottom sheet (`presentation="adaptive"`). Ô ngày/số/giờ/tệp giữ input native (bàn phím số, lịch hệ điều hành, min/max/step) |
| Xác nhận không đảo được (chốt phiếu, huỷ lô) | `ConfirmSubmit` (Astryx AlertDialog, `ui/client.tsx`) | nêu hậu quả bằng số: "Huỷ lô L-100 — 820.000 con"; nút Quay lại là focus mặc định; kiểm ô bắt buộc trước khi hỏi. Áp: chốt/huỷ phiếu xét nghiệm, huỷ lô (sự cố), huỷ mẻ, thu hoạch, chốt phiếu nhập, từ chối yêu cầu |
| Trạng thái | Badge Astryx (`variant` success/warning/error/green/neutral) ≤ 2 từ | `Chậm` · `Đúng tiến độ` · `Trễ` · `Đang ương` · `Cách ly` · `Sẵn sàng` · `Loại bỏ` · `Chờ cấp` · `Đã chốt` · `Chờ duyệt` |
| Thông báo kết quả | Toast riêng (`ui/form.tsx`, không phụ thuộc Astryx để dùng ở PWA) | xoá/huỷ được → toast có Hoàn tác 10 giây |
| Biểu đồ | shadcn chart / Recharts | đường cho chỉ số nước, cột cho sản lượng |
| Tab trong trang | Tabs | 2–6 tab, không lồng |
| Chọn trại | Select ở đầu vùng làm việc | |
| Cảnh báo khẩn | Chuông + số đếm ở đầu vùng làm việc; Popover danh sách | thông báo đẩy trên mobile; không banner chiếm chỗ |
| Tiến độ | Progress + vạch mốc (custom theo token) | luôn kèm chữ % và chữ trạng thái |
| Ngày | Date picker, định dạng dd/MM/yyyy (vi) · MMM d, yyyy (en) | |

**Nhãn đồng bộ**: tab S3 đều 1–2 từ (`Nhật ký` · `Chỉ số nước` · `Xét nghiệm` · `Nguồn gốc`); bottom tabs đều 1 từ ≤ 8 ký tự ở cả VI/EN (`Today` · `Tanks` · `Scan` · `Alerts` · `Me`). Tiêu đề trang là danh từ, không chấm câu. Số: `1.250.000` (vi) / `1,250,000` (en); số lớn rút gọn ở KPI: `3,5 tr` / `3.5M`, đơn vị PL ghi rõ.

## 4. Action → expectation
| Hành động | Ngay sau đó user thấy |
|---|---|
| Lưu nhật ký (M2) | Toast "Đã lưu · B-03" + chấm đồng bộ (đã đồng bộ / chờ mạng); màn nhảy sang bể kế tiếp; dòng vừa ghi đứng đầu tab Nhật ký của S3 |
| Lưu khi offline | Biểu tượng mây gạch + số dòng chờ ở đầu app; khi có mạng chuyển "Đã đồng bộ" |
| Ghi chỉ số ngoài ngưỡng | Ngay trong form: giá trị tô màu nguy hiểm + chữ "Ngoài ngưỡng 7,5–8,5"; sau lưu cảnh báo xuất hiện ở M4 của trưởng trại |
| Mở lô ương | Về S2, thẻ bể vừa mở được làm nổi 2 giây, badge `Đang ương` |
| Thu hoạch | Sang S14 của lô thành phẩm mới, nút In tem QR là primary |
| Chốt phiếu xét nghiệm | Về S8, mẫu đã chốt biến khỏi hàng đợi; dương tính → banner "Đã mở sự cố cho L-100" có liên kết S7 |
| Chốt phiếu nhập / cấp phát | Về S10, dòng vật tư liên quan làm nổi, số tồn mới hiển thị |
| Huỷ lô / huỷ phiếu | AlertDialog → toast với Hoàn tác 10 giây (trước khi ghi giao dịch thật) |
| Import danh mục | Kết quả: "8 dòng đã lưu · 2 dòng lỗi" + bảng dòng lỗi có lý do, tải lại file lỗi |
| Chuyển VI/EN | Nhãn đổi tại chỗ, không tải lại, giữ vị trí cuộn và bộ lọc |

## Ma trận trạng thái
| Màn hình | Chưa login / sai quyền | Trống | Đang tải | Lỗi | Dữ liệu cực đoan |
|---|---|---|---|---|---|
| S1 Tổng quan | Về đăng nhập; role không phải U5/U6 → về trang chính theo role | Hệ thống mới: checklist thiết lập theo vai trò (U6) | Skeleton 4 KPI + lưới | Khối lỗi riêng từng widget + Thử lại; widget khác vẫn hiện | 14 trại × 50 bể; KPI ≥ 1 tỷ rút gọn `1,2 tỷ` |
| S17 Kế hoạch | U1/U3/U4 không thấy | "Chưa có kế hoạch tháng 12" + Sao chép tháng trước / Thêm lô | Skeleton bảng | Lưu lỗi giữ nháp | 40 lô/tháng: tổng cố định đầu bảng |
| S2 Trại | Trại ngoài quyền → 403 "Không có quyền với trại này" + về trại của tôi | "Chưa có bể" + Thêm bể (U6) / liên hệ quản trị (khác) | Skeleton lưới thẻ | Thử lại | 120 bể: lưới cuộn, lọc giữ cố định; mã bể dài cắt + tooltip và hiện đủ ở chi tiết |
| S3 Chi tiết lô | 403 như S2 | Lô mới chưa có nhật ký: "Chưa có nhật ký" + Ghi nhật ký | Skeleton | Thử lại; lô bị xoá → "Lô không tồn tại" + về S6 | 90 ngày × 8 lần ghi/ngày: nhật ký phân trang theo ngày; biểu đồ lấy trung bình theo giờ khi > 500 điểm |
| S4 Đàn bố mẹ | 403 | "Chưa có đàn bố mẹ" + Tiếp nhận đàn | Skeleton bảng | Thử lại | 2.000 con/đàn: số căn phải |
| S5 Mẻ đẻ | 403 | Không có đàn sẵn sàng → "Chưa có đàn sẵn sàng" + về S4 | Skeleton | Thử lại | Số Nauplius 9 chữ số format locale |
| S6 Lô ương | 403 | "Chưa có lô" + Mở lô ương | Skeleton bảng | Thử lại | 2.000 lô: phân trang + lọc theo trại mặc định |
| S7 Sự cố | 403 | "Không có sự cố mở" (trạng thái tốt, không CTA) | Skeleton | Thử lại | Mô tả dài: 3 dòng + xem thêm |
| S8 Hàng đợi mẫu | Chỉ U3/U2/U6 | "Không có mẫu chờ" | Skeleton | Thử lại | Mẫu quá hạn đứng đầu, chỉ chip đỏ "Quá hạn 2 ngày" ở cột Hạn (không tô nền cả hàng; trạng thái nằm ở chip) |
| S9 Phiếu kết quả | Chỉ U3 ghi; U2 xem | — (luôn có mẫu) | Skeleton form | Lưu lỗi: giữ dữ liệu đã nhập, báo trường lỗi | 12 chỉ tiêu: nhóm theo loại |
| S10 Tồn kho | Chỉ U4/U2 (trại mình)/U5/U6 | "Chưa có vật tư" + Tạo phiếu nhập / Import tồn đầu kỳ | Skeleton bảng | Thử lại | Tồn âm hiện đỏ có dấu trừ + badge `Âm kho` (AC-17) |
| S11 Phiếu nhập | Chỉ U4 | Phiếu mới chưa có dòng: "Thêm dòng vật tư" | — | Vật tư cấm: lỗi tại dòng "Vật tư cấm dùng" (AC-15); lưu lỗi giữ nháp | 100 dòng: cuộn trong bảng, tổng tiền cố định đáy |
| S12 Yêu cầu cấp | U2 tạo / U4 cấp | "Không có yêu cầu chờ" | Skeleton | Thử lại | Cấp một phần: hiện "Đã cấp 20/25 kg" |
| S13 Kiểm kê | U4 nhập / U2 duyệt | "Chưa có đợt kiểm kê" + Bắt đầu kiểm kê | Skeleton | Mất mạng giữa chừng: lưu nháp cục bộ | Lệch > 2% tô cảnh báo theo dòng |
| S14 Truy xuất | Nội bộ cần login (QR công khai: phase 2) | Mã không tồn tại: "Không tìm thấy lô" + nhập lại | Skeleton chuỗi | Mắt xích thiếu hiện rõ "Thiếu dữ liệu: phiếu PCR" | Lô Green House nhiều nguồn: chuỗi rẽ nhánh, mỗi nhánh thu gọn được |
| S16 Người dùng | Chỉ U6 | "Mới có bạn" + Thêm người dùng | Skeleton | Thử lại | Tên dài cắt + đủ ở chi tiết |
| S18 Tổng quan khai báo | Người soạn + BGĐ; vai trò khác về trang chính | Mọi mục "Thiếu" (đếm 0), không ẩn dòng | Skeleton chung (office) | ErrorState chung | 21 dòng / 4 nhóm; bảng cuộn ngang ở 375px |
| S19 Trang khai báo | Vai trò ngoài `DECLARATION_VIEWERS` về trang chính; phòng khác chỉ xem, không có nút | Bảng trống kèm nút Thêm cho người soạn | Skeleton chung (office) | Lỗi giữ nguyên chữ đã gõ; mục đang chờ duyệt không sửa tiếp được; nạp tệp hiện từng dòng lỗi | Phân trang 20 dòng; bảng rộng cuộn ngang trong khung |
| S20 Chờ duyệt | Chỉ hiện chứng từ của đúng người duyệt | "Không có mục nào chờ bạn duyệt" | Skeleton chung (office) | Trả lại thiếu lý do thì báo tại ô | Mỗi chứng từ một thẻ |
| M1 Hôm nay | Phiên hết hạn: giữ dữ liệu chờ đồng bộ, yêu cầu đăng nhập lại | "Chưa được giao bể" + liên hệ trưởng trại | Skeleton danh sách | Offline: dùng dữ liệu đã lưu, dải "Đang ngoại tuyến, lần đồng bộ lúc HH:mm" (thêm "ngày dd/MM" khi khác ngày giờ VN; chưa từng tải được: chỉ "Đang ngoại tuyến"; có dòng chờ: thêm "N dòng chờ sẽ tự gửi khi có mạng"). Lỗi tải: màn lỗi hiện trường riêng (tiêu đề "Không tải được dữ liệu", nút Thử lại cao 48, mã lỗi; ngoại tuyến thì nói số dòng đã ghi vẫn được giữ) | 30 bể/người: nhóm theo giờ |
| M2 Ghi nhật ký | Bể không được giao → chặn trước khi nhập (AC-8): câu "Bể này không được giao cho bạn" + nút "Về Bể của tôi", không có biểu mẫu | Bể không có lô đang ương: câu giải thích + nút "Về Bể của tôi" | — | Lưu thất bại → vào hàng chờ đồng bộ, không mất dữ liệu | Giá trị phi lý (pH 14, âm) chặn tại trường |
| M3 Bể của tôi | như M1 | "Chưa được giao bể" + liên hệ trưởng trại (cả hai nhóm rỗng); nhóm rỗng không hiện đề mục | Skeleton | Offline: dải "Đang ngoại tuyến" + dữ liệu lần đồng bộ cuối + giờ | Lần đo thiếu pH hoặc nhiệt độ: chỉ số thiếu ghi "—"; bể không lô có cảnh báo vẫn ở "Không có lô" kèm nhãn |
| M4 Cảnh báo | như M1 | "Không có cảnh báo" kèm một câu giải thích | Skeleton | Offline: danh sách cũ + giờ | 50 cảnh báo: nhóm theo bể |
| M5 Quét | Quyền camera bị từ chối → nhập mã tay | — | Đang mở camera | QR lạ: "Mã không thuộc hệ thống" | Ánh sáng yếu: bật đèn flash |

## 5. Visual tokens
- **Theme Astryx `dacloc`** (v5): nguồn màu duy nhất ở `themes/dacloc/` — sửa bằng `npx astryx experimental theme editor set dacloc …`, xem PNG `… show dacloc --png`; KHÔNG sửa tay `src/themes/` hay `:root`. Tên token cũ của app (`bg-surface`, `text-fg-2`, `bg-accent`, `bg-ok-soft`…) được trỏ vào biến Astryx trong `globals.css` (`@theme reference inline`); màu nền trạng thái đậm đổi tên `bg-ok-fill`/`bg-warn-fill`/`bg-bad-fill` (`text-ok`/`text-bad` giờ là màu chữ đạt 4,5:1). Warning = amber-700 `#b45309` (amber-600 chỉ 2,82:1 với nền, editor từ chối cho mảng màu). Nền trang sáng slate-100 `#f1f5f9`, tối `#0b1120`.
- **Logo**: logo Đắc Lộc tải từ thuysandacloc.vn → `public/brand/logo-dacloc.png` (115×125, component `BrandLogo`). Chạy 04 §2: màu chủ đạo xanh lá rừng `#108040` (S ≈ 78%, L ≈ 28%) thuộc case (a) → **accent = `#108040`**, chữ trắng đo 5,02:1 ✓, trên nền trang 4,80:1 ✓. Logo chỉ đặt trên nền trung tính (sidebar xám than, nền sáng của tem) hoặc dải sóng đăng nhập; không đổi màu logo. Icon app/favicon vẽ lại hình thoi + sóng bằng SVG (`public/icon.svg` → `icon-192/512.png`) vì ảnh gốc quá nhỏ.
- **Neutral**: slate. Nền trang slate-50, thẻ trắng, viền slate-200, chữ phụ slate-500, chữ chính slate-900. **Sidebar = xám than `#36404B`** như thanh menu website (chữ slate-300 7,1:1; mục đang chọn nền accent chữ trắng 5,02:1). Dark: nền slate-950, thẻ slate-900, viền slate-800, chữ slate-100/400; sidebar `#1D232B`; accent dark = `#4AC57A` (9,2:1 trên nền), chữ trên nút accent dark = slate-950.
- **Semantic**: success = **xanh ngọc teal-700 `#0f766e`** (tách họ với accent xanh lá — 04 §1; chữ trên nền ok dùng token `ok-fg`: trắng ở sáng 5,47:1, slate-950 ở tối 10,8:1) · warning amber-600 (chữ trên nền amber dùng amber-950) · danger red-600 · info blue-600. Trạng thái nước luôn có chữ/biểu tượng đi kèm màu.
- **Đăng nhập**: chia đôi tràn khung, form bên trái, bên phải là dãy bể ương tròn nhìn từ trên xuống trên nền xanh rừng sẫm (`dang-nhap/scene.tsx`, màu cố định cho cả sáng và tối, lớp sẫm dần dưới chữ trắng). Máy tính bảng dọc và điện thoại: hình ở trên, form ở dưới.
- **Tem QR in**: đầu tem có logo + "Thủy sản Đắc Lộc"; tem luôn nền trắng chữ đen.
- **Chart categorical** (≤ 6, không dùng semantic): teal-600, indigo-500, orange-500, fuchsia-500, lime-600, sky-500. Dải ngưỡng nước tô nền slate-100.
- **Font**: system font stack; số tabular-nums. Scale theo 04 §3; KPI 32px; mã bể mobile 18px.
- **Spacing**: thang 4/8/12/16/24/32/48; thẻ padding 16 (mobile) / 24 (desktop); bo góc 12px thẻ, 8px control.
- **Icon**: lucide-react duy nhất; không emoji làm icon.
- **Ảnh**: chỉ ở S1 (ảnh trại thực tế làm nền thẻ trại khi có) — không ảnh minh hoạ stock.

## Ngoại lệ đã duyệt
| Luật | Làm khác | Lý do |
|---|---|---|
| Body UI 14px [DEF] | Vùng `(field)` mobile: body 17px, số nhập 22px, nút chính 56dp (nút phụ 48dp) | AUDIENCE: công nhân đứng ngoài trời, nắng, tay ướt/đeo găng ([ADR 0006](../decisions/0006-giao-dien-hien-truong-apple-hig.md)) |
| Khung hiện trường [DEF] | Hai lớp theo Apple HIG: lớp nội dung nền xám nhóm (`--hf-bg`) + lớp chức năng dạng kính (thanh tab nổi 5 ô, nút quay lại, viên đồng bộ, thông báo nổi, tấm trượt); biển mã bể dạng viên; màu nhấn xanh Đắc Lộc; bảng kiểu riêng `src/app/hien-truong/field.css` (lớp `hf-*`, biến `--hf-*`), có nhánh giảm trong suốt và giảm chuyển động | Mockup đã duyệt (`.scratch/mobile-apple-design/mockups`); ADR 0006 |
| Màn product không trang trí [DEF] | Màn đăng nhập có hình bể ương vẽ SVG (vài bể gợn sóng chậm, đứng yên khi máy tắt chuyển động) | AUDIENCE: nhân sự Đắc Lộc nhận ra ngay công việc của mình trên hệ thống nội bộ; chỉ áp cho màn đăng nhập |
| Desktop dày hơn mobile [DEF] | Bảng văn phòng hàng 48px (không 40); bảng `DataTable` dùng mật độ `balanced` của Astryx | AUDIENCE: nhân sự trại ít quen phần mềm, ưu tiên dễ đọc hơn mật độ |

## Anti-references
- Dashboard tối neon kiểu "control room", gradient tím-xanh, glassmorphism.
- Chữ thuyết minh dài trên UI; emoji trang trí; thẻ KPI hơn 4 cái một hàng.
- Font trang trí (Be Vietnam Pro, Plus Jakarta Sans, Fraunces) — dùng system stack.

## Platform
- **Desktop 1280px** (văn phòng: S1–S16): sidebar 240px, nội dung tối đa 1440px.
- **Tablet 768–1024px**: rail icon, lưới bể 4 cột, form Sheet 480px.
- **Mobile 375px** (hiện trường M1–M5, và S1/S3/S14 responsive cho U2/U5): bottom tabs, mọi thao tác chính chạm được bằng ngón cái (nửa dưới màn).
- PWA cài được trên Android/iOS; offline cho M1–M4; camera cho M5.
- Bất biến: touch target 44/48 · contrast 4.5:1 cả sáng/tối · focus ring `focus-visible` không bị huỷ · không thao tác nào chỉ qua hover · số theo locale.

## Nghiệm thu
Screenshot từng màn ở 375 / 768 / 1280, sáng + tối, đối chiếu từng ô ma trận trạng thái — lưu `docs/app-map/_screens/mvp/<màn>-<cỡ>-<trạng thái>.png`; ảnh giai đoạn Astryx ở `_screens/astryx/` (sinh bởi `e2e/ui-astryx.spec.ts`). Bản thử HTML S1, S3, M1+M2 (số liệu mẫu): [docs/prototypes/mvp-ban-thu.html](../prototypes/mvp-ban-thu.html) — bản xem: https://claude.ai/artifact/Dnk8EyP5BMsMihthGvP9Vh. Chờ user duyệt hướng nhìn trước khi code.

## History
- v1 (2026-11-07): khởi tạo từ ba-spec 11 — 16 màn văn phòng + 5 màn hiện trường.
- v2 (2026-11-07): nguyên tắc tổ chức thông tin §0b; S1 mở đầu kế hoạch/thực tế + xếp hạng trại; S2 thẻ bể có tiến độ tới thu; S3 timeline + checklist thu hoạch; M1 tiến độ việc; thêm S17 Kế hoạch; cảnh báo khẩn qua chuông.
- v3 (2026-11-13): theme nhận diện Đắc Lộc — chạy lại 04 §2 với logo thật: accent teal → xanh lá logo `#108040`, success green → teal (tách họ), sidebar xám than `#36404B`, logo ở sidebar/đăng nhập/tem, icon PWA vẽ lại, đăng nhập có dải sóng. Font giữ system stack (user chọn). Ô mã nhân viên bỏ ép in hoa (server đã chuẩn hoá).
- v4 (2026-11-13): thêm thanh header văn phòng §1b (nút menu, chuông, sáng/tối, tài khoản); chân sidebar chỉ giữ ô tra mã.
- v5 (2026-11-15): chuyển sang design system Astryx (ADR 0003) — giai đoạn 1: nền Tailwind 4 + theme `dacloc`, khung AppShell/SideNav/TopNav (thu gọn thành rail, ngăn menu mobile), component dùng chung bọc Astryx; màn mẫu: S1 thêm primary "Xem trại chậm nhất · <trại>" (đúng Screen map), S6 bảng tìm không dấu + sắp xếp, M1 thêm nút cố định "Ghi việc kế tiếp · <bể>" 56dp ở vùng ngón cái (đúng Screen map). PWA hiện trường + đăng nhập dùng bản nhẹ theo token (JS −1…+2%). Sáng/tối lưu cookie `theme`. Ảnh: `_screens/astryx/`.
- v5.1 (2026-11-15): giai đoạn 2 — ô nhập dùng chung sang Astryx (TextInput/Selector/TextArea), Sheet → Astryx Drawer, hành động không đảo được hỏi qua AlertDialog (`ConfirmSubmit`, mô tả hậu quả bằng số), ô tìm cho 10 bảng danh sách (`SearchTable`), trang lỗi dùng `ErrorState` chung. Không đổi hành vi nghiệp vụ.
- v6 (2026-12-10): nền khung hiện trường theo Apple HIG (ADR 0006; lô mobile-apple-design, ticket 01) — chữ thân 16 → 17, số nhập 20 → 22; khung hai lớp (nền xám nhóm + kính), thanh tab nổi 5 ô, thanh đầu có biến thể tiêu đề lớn và nút quay lại, viên đồng bộ dạng kính, màn chờ tải là khung xương, thêm biển mã bể, nhóm danh sách, dải báo, nút nhuộm nhẹ và nút xám. Nội dung từng màn M1–M5 đổi ở các ticket sau của lô.
- v7 (2026-12-10): M5 Quét có sáu trạng thái (chờ, đang mở camera, đang quét, bị từ chối quyền, máy chưa hỗ trợ, mã lạ); máy chưa hỗ trợ KHÔNG vẽ khung ngắm và không có nút Quét, chỉ còn dải báo, ô nhập mã và nút Mở là nút chính; bị từ chối vẫn giữ khung ngắm + nút Quét để quét lại; lỗi "Mã không thuộc hệ thống" và lỗi mạng hiện dưới ô nhập có biểu tượng và chữ; Mở không gửi lặp khi đang tra. Phần hiển thị: `src/lib/field/scan.ts`.

**Last Updated**: 2026-11-15
<!-- re-verified: 2026-12-10 23:50 - ma trận "chưa login": trang đăng nhập thêm banner phiên hết hạn (Banner Astryx bản rộng, FieldBanner bản điện thoại) khi địa chỉ mang cờ `phien=het-han`; không đổi layout/token -->
<!-- re-verified: 2026-12-10 23:30 - nút đóng tấm trượt nới vùng chạm lên 44px (đúng quy tắc touch target), hình 36px không đổi -->
<!-- re-verified: 2026-12-10 23:00 - trang đăng nhập thêm bản điện thoại theo mockup đã duyệt (lớp nhẹ hf-*, token --hf-*, nút 56/44/48, tấm trượt); văn phòng và token Astryx không đổi -->
<!-- re-verified: 2026-12-03 06:35 - công tắc đăng nhập nhanh có vùng chạm 44px trên cảm ứng, hộp thoại thêm khoảng đệm trên bằng token; đúng quy tắc touch target, không đổi layout/token/component -->
<!-- re-verified: 2026-12-01 18:30 - E5-02 bể: chỉ đổi danh sách cột trong ImportForm sẵn có và thêm hàm hiển thị số đo bể (chưa có màn hiện thể tích); không đổi layout/token/component -->
<!-- re-verified: 2026-12-01 16:40 - E5-02 chỉ thêm một option Select và đổi nhãn qua từ điển, không đổi layout/token/component -->
<!-- re-verified: 2026-12-01 17:30 - thêm trang Cơ sở dùng Table/Card/Empty/Sheet/ActionForm sẵn có theo GD-1..5 và ma trận trạng thái (trống, tải qua loading.tsx, lỗi qua error.tsx, chỉ xem); không dựng thành phần mới -->
<!-- re-verified: 2026-12-01 22:30 - trang Cơ sở thêm khối giấy xác nhận (Table + Badge) và bảng bể theo trại (Card + Table, truncate cột dài, 48+ dòng cuộn theo trang) cùng Sheet nạp giấy; ma trận trạng thái: trống có hướng dẫn, chỉ xem không thấy thao tác nạp, đang nhập (nút isLoading), lỗi tại chỗ + bảng dòng lỗi; thẻ bể ở S2 và meta lô ở S3 thêm mã số nhận diện (token sẵn có); không dựng thành phần mới -->
<!-- re-verified: 2026-12-01 19:00 - không đổi bố cục/component; thông báo mới dùng ActionForm (lỗi tại chỗ) và toast sẵn có, token màu sẵn có -->
<!-- re-verified: 2026-12-02 11:00 - không đổi bố cục/component/token; ô mã NV ở đăng nhập và thêm người dùng chỉ đổi thuộc tính nhập liệu (autoCapitalize none, bỏ chữ hoa cưỡng bức, placeholder gợi ý) -->
<!-- re-verified: 2026-12-02 12:00 - S8 Hàng đợi mẫu: bỏ nền đỏ cả hàng cho mẫu quá hạn, chỉ giữ chip trạng thái/hạn (ma trận trạng thái S8 sửa ở dòng S8); các màn khác không đổi -->
<!-- re-verified: 2026-12-02 22:55 - S16 Người dùng & quyền thêm một mục công tắc (Switch lưu ngay) phía trên bảng; ma trận trạng thái đủ (đang lưu, lỗi, thành công); không đổi màn khác -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 03: chỉ bỏ import Link thừa ở màn Hôm nay; mô tả M1 không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 02: màn lỗi hiện trường dựng bằng FieldEmpty mở rộng (body, action, role), nội dung và nút Thử lại cao 48 không đổi -->
<!-- re-verified: 2026-12-10 - ticket 04: M3 Bể của tôi từ lưới thành danh sách hai nhóm dùng FieldGroup/FieldRow/FieldPlate/FieldBadge sẵn có, đúng GD-1..5; không thêm token/component -->
<!-- re-verified: 2026-12-10 - ticket 05: M2 Ghi nhật ký dựng lại bằng hf-seg/hf-group/hf-stepper/hf-wcard/hf-cta/hf-toast có sẵn, đúng GD-1..5; số nhập 22, nút 56, phân đoạn 48 -->
<!-- re-verified: 2026-12-10 - M4 Cảnh báo dùng FieldGroup/FieldRow/FieldBadge/FieldBanner và lớp hf-* sẵn có, không thêm component/token; nút Xác nhận ẩn khi ngoại tuyến -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: chỉ gom luật mạng của nút Xác nhận thành ackVisible, nút ẩn tới khi biết trạng thái mạng; không đổi route, luồng, hộp thoại hay bố cục -->
<!-- re-verified: 2026-12-10 - ticket 07: M5 Quét sáu trạng thái, máy chưa hỗ trợ không khung ngắm (v7) -->
<!-- re-verified: 2026-12-10 - ticket 07 sửa lại: tách luồng tra mã M5 ra lib/field/scan.ts (lookupCode); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 - ticket 07 ghi chú: sau khi quét được mã, bộ quét về trạng thái chờ (không còn video đứng hình); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 - màn Tôi (M6) dùng FieldGroup/FieldRow sẵn có; lựa chọn giao diện ba giá trị, không thêm token hay thành phần Astryx -->
<!-- re-verified: 2026-12-10 23:00 - ticket 08 sửa lại: tách luật bấm lại lựa chọn và nhận sự kiện giao diện thành hàm thuần có test; màn, luồng, biểu mẫu không đổi -->
<!-- re-verified: 2026-12-10 23:30 - ticket 08 ghi chú: chuỗi nhóm Trại của tôi ở màn Tôi chuyển sang từ điển vi/en; luồng, biểu mẫu, bố cục không đổi -->
- v10 (2026-12-25): bỏ 4 nhóm con gập mở của Khai báo, mỗi trang là một mục menu riêng (user yêu cầu).
- v9 (2026-12-25): thêm S19 trang khai báo dùng chung và S20 Chờ duyệt (ADR 0008), S15 ngừng dùng.
- v8 (2026-12-25): mọi thông báo lỗi (đăng nhập, form văn phòng, hiện trường, mã lạ ở M5) hiện ở góc trên bên phải thay vì cạnh ô nhập; ô sai viền đỏ, trình đọc màn hình vẫn đọc lỗi của từng ô.
- v6 (2026-12-25): giao diện văn phòng theo sdvico-platform (ADR 0007): menu ẩn/mở, dải biểu tượng máy tính bảng, thanh tab + trang Thêm trên điện thoại, `SearchTable` thay `DataTable`, lập phiếu nhập ở trang riêng, lỗi báo dưới từng ô, đăng nhập hai nửa.
<!-- re-verified: 2026-12-25 16:21 - đăng nhập nhanh thêm tài khoản quản trị vào danh sách; bố cục, trạng thái màn không đổi -->
