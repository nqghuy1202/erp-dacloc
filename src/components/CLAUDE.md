# src/components

> Load khi: thêm/sửa UI dùng chung. Hệ thiết kế: Astryx, theme `dacloc` ([ADR 0003](../../docs/decisions/0003-design-system-astryx.md), design-spec 12 §5). Tra component: `npx astryx search "<cần gì>"`, `npx astryx component <Tên>`.
> Luật: văn phòng dùng component Astryx; PWA hiện trường KHÔNG import `@astryxdesign/core` (chỉ `field/*`, `ui/form.tsx`, `ui/progress.tsx`, `ui/cn.ts`, `theme-mode.tsx`, `roles.ts`) — đo bundle bằng `npm run build` trước khi đổi. Trang đăng nhập có hai bản trong cùng trang: bản điện thoại (< 640px, `app/dang-nhap/mobile.tsx`) dùng lớp nhẹ `hf-*` và `field/*`, KHÔNG nhập Astryx; bản màn rộng (từ 640px, `form.tsx`, `quick-login.tsx`) giữ Astryx. Máy chủ dựng cả hai, `scene.css` chọn bản hiển thị. Bố cục, danh sách, form văn phòng: [ADR 0007](../../docs/decisions/0007-giao-dien-van-phong-theo-sdvico.md).

| File | Việc |
|---|---|
| providers.tsx | Gốc giao diện: `Theme` Astryx `dacloc` (mode từ cookie `theme`), i18n Astryx `vi-VN`/`en`, `LinkProvider` next/link; nghe sự kiện `dacloc:theme` |
| theme-mode.tsx | Ngữ cảnh sáng/tối (`useThemeMode`, `useEffectiveDark`) — không import Astryx |
| ui/index.tsx | Button, LinkButton, Card(+Header/Body), Badge (chấm màu hoặc `icon`), PageHeader (dải trắng dính trên; `crumb` = liên kết về, chỉ điện thoại; `children` = thẻ chuyển), Empty, Stat; Table tĩnh |
| ui/client.tsx | Submit, ConfirmSubmit (AlertDialog), Sheet (hộp thoại 640px, nút gửi tự vào hàng dính đáy; điện thoại phủ kín màn), ThemeIconButton, ErrorState (Astryx) + re-export ActionForm/toast/Toaster |
| ui/fields.tsx | Field, Input, Select, Textarea trên Astryx (TextInput/Selector/TextArea), giữ API native; import trực tiếp, KHÔNG qua index |
| ui/options.ts | readOptions: `<option>/<optgroup>` → options của Selector (hàm thuần, có unit test) |
| ui/form.tsx · validity.ts | ActionForm (useActionState), Toaster/toast ở góc trên bên phải cho cả thành công và lỗi; `useErrorToast` (lỗi máy chủ), `useInvalidToast` (ô thiếu/sai) dùng được cho form không qua ActionForm; lỗi của form trong hộp thoại gắn vào chính hộp thoại đó (truyền `from`) — không phụ thuộc Astryx; dưới `/hien-truong` thông báo nổi dùng lớp kính `hf-toast` · fieldMessage (lời báo lỗi, hàm thuần) |
| ui/search.ts · text.ts | fold/matchRows/searchText (tìm không dấu), sortValue/compareCells (sắp xếp ô theo ngày, số kiểu Việt) · textOf (nhãn chữ từ children) · buttonParts (icon đầu children → prop `icon` của Astryx Button; mọi wrapper nút dùng, KHÔNG truyền icon vào children Astryx) — hàm thuần, có unit test |
| ui/search-rows.tsx | SearchTable cho mọi danh sách: `cols` (tên cột, vai trò trên điện thoại), `filters`, `server` (tìm/phân trang ở máy chủ), con là các `<tr>` — import trực tiếp |
| ui/grid-keys.ts | gridKeys: Enter xuống dòng, Esc trả giá trị cũ cho lưới nhập `<table className="bang luoi">` |
| ui/progress.tsx | Progress có vạch mốc (theo token) |
| ui/cn.ts | nối className |
| brand.tsx | BrandLogo (logo Đắc Lộc, luôn nằm trên ô trắng bo góc `--app-logo-bg` để đứng được trên nền tối) |
| status.tsx · roles.ts | StatusBadge (bộ từ vựng trạng thái chung) · ROLE_LABEL (tách riêng cho hiện trường) |
| shell/nav.ts · active.ts · icons.ts | Danh mục điều hướng theo vai trò · trang đang mở, đường dẫn, mục của thanh tab (hàm thuần) · biểu tượng |
| shell/frame.tsx · theme-row.tsx | Shell: menu trái ẩn/mở (nhớ ở localStorage), thanh đầu có đường dẫn, dải biểu tượng + ngăn menu ở máy tính bảng, thanh tab nổi ở điện thoại · dòng Sáng/Tối của trang Thêm |
| locale.tsx · theme-transition.ts | `useVi` cho thành phần client · vòng lan khi đổi sáng/tối |
| lucian/ | CSS ô nhập và thông báo nổi lấy từ Lucian (giấy phép ở NOTICE) |
| shell/wake.tsx | Đánh thức React sau mỗi lần tải xong: React kèm Next 15.5 đôi khi không vẽ kết quả đã về (nút Lưu quay mãi, nội dung trắng) |
| shell/account-menu.tsx · bell.tsx · initials.ts | Popover tài khoản (tên/vai trò/ngôn ngữ/đăng xuất), chuông số cảnh báo, chữ cái đầu |
| field/ui.tsx · client.tsx | Bản nhẹ cho PWA theo lớp `hf-*` của `app/hien-truong/field.css` (ADR 0006): FieldBadge, FieldEmpty (title, icon, `body`, `action`, `role` tuỳ chọn), FieldLinkButton (56dp), `FIELD_BTN` (primary, tinted nhuộm nhẹ, gray/secondary xám, danger), FieldPlate (biển mã bể), FieldGroup + FieldRow (nhóm danh sách), FieldBanner (dải báo err/warn/ok) · FieldSubmit, FieldThemeToggle (danh sách ba lựa chọn Theo máy/Sáng/Tối có dấu tích, nhận `initial` từ cookie; phát `dacloc:theme`, `system` xóa cookie) |
| field/offline-banner.tsx | `OfflineBanner({ builtAt, showPending, note })` — dải "Đang ngoại tuyến" dùng `FieldBanner`, nghe `outbox.subscribe`, chỉ hiện khi mất mạng, không gửi yêu cầu; câu chữ ở `lib/field/offline.ts` |
| field/tabs.tsx · top.tsx · sync-badge.tsx | Thanh tab nổi dạng kính 5 ô (ô chọn tính ở `lib/field/tabs.ts`), thanh đầu `FieldTop` (mặc định tiêu đề lớn 34; `variant="back"` + `backHref`/`backLabel` = nút quay lại + tiêu đề giữa; `left` giữ tương thích), viên đồng bộ dạng kính (nhãn ở `lib/field/sync.ts`) |
| charts/weekly.tsx | Biểu đồ sản lượng tuần (SVG, màu theo biến Astryx) |
