# src/components

> Load khi: thêm/sửa UI dùng chung. Hệ thiết kế: Astryx, theme `dacloc` ([ADR 0003](../../docs/decisions/0003-design-system-astryx.md), design-spec 12 §5). Tra component: `npx astryx search "<cần gì>"`, `npx astryx component <Tên>`.
> Luật: văn phòng dùng component Astryx; PWA hiện trường KHÔNG import `@astryxdesign/core` (chỉ `field/*`, `ui/form.tsx`, `ui/progress.tsx`, `ui/cn.ts`, `theme-mode.tsx`, `roles.ts`) — đo bundle bằng `npm run build` trước khi đổi. Trang đăng nhập có hai bản trong cùng trang: bản điện thoại (< 768px, `app/dang-nhap/mobile.tsx` + `hero.tsx`) dùng lớp nhẹ `hf-*` và `field/*`, KHÔNG nhập Astryx; bản màn rộng (từ 768px, `form.tsx`, `quick-login.tsx`) giữ Astryx. Máy chủ dựng cả hai, CSS (`md:hidden` / `hidden md:flex`) chọn bản hiển thị.

| File | Việc |
|---|---|
| providers.tsx | Gốc giao diện: `Theme` Astryx `dacloc` (mode từ cookie `theme`), i18n Astryx `vi-VN`/`en`, `LinkProvider` next/link; nghe sự kiện `dacloc:theme` |
| theme-mode.tsx | Ngữ cảnh sáng/tối (`useThemeMode`, `useEffectiveDark`) — không import Astryx |
| ui/index.tsx | Button, LinkButton, Card(+Header/Body), Badge, PageHeader, Empty, Stat (bọc Astryx, giữ API cũ); Table tĩnh |
| ui/client.tsx | Submit, ConfirmSubmit (AlertDialog), Sheet (Drawer), ThemeIconButton, ErrorState (Astryx) + re-export ActionForm/toast/Toaster |
| ui/fields.tsx | Field, Input, Select, Textarea trên Astryx (TextInput/Selector/TextArea), giữ API native; import trực tiếp, KHÔNG qua index |
| ui/options.ts | readOptions: `<option>/<optgroup>` → options của Selector (hàm thuần, có unit test) |
| ui/form.tsx | ActionForm (useActionState + toast), Toaster/toast — không phụ thuộc Astryx; dưới `/hien-truong` thông báo nổi dùng lớp kính `hf-toast` |
| ui/data-table.tsx | DataTable: Astryx Table + ô tìm không dấu + sắp xếp cột phía trình duyệt (cột/dòng truyền từ server); dưới `md` thành danh sách thẻ (cột đầu = tiêu đề, còn lại "nhãn: giá trị") |
| ui/search.ts · text.ts | fold/matchRows/searchText (tìm không dấu) · textOf (nhãn chữ từ children) · buttonParts (icon đầu children → prop `icon` của Astryx Button; mọi wrapper nút dùng, KHÔNG truyền icon vào children Astryx) — hàm thuần, có unit test |
| ui/search-rows.tsx | SearchTable: bảng tĩnh + ô tìm lọc dòng phía trình duyệt — import trực tiếp |
| ui/progress.tsx | Progress có vạch mốc (theo token) |
| ui/cn.ts | nối className |
| brand.tsx | BrandLogo (logo Đắc Lộc, luôn nằm trên ô trắng bo góc `--app-logo-bg` để đứng được trên nền tối), BrandWave (dải sóng màn đăng nhập) |
| status.tsx · roles.ts | StatusBadge (bộ từ vựng trạng thái chung) · ROLE_LABEL (tách riêng cho hiện trường) |
| shell/nav.ts | Danh mục điều hướng văn phòng theo vai trò |
| shell/frame.tsx | Shell: Astryx AppShell + TopNav (logo, chuông/sáng-tối/tài khoản) + SideNav (thu gọn thành rail, nhớ ở localStorage; mobile ngăn menu tự động) |
| shell/account-menu.tsx · bell.tsx · initials.ts | Popover tài khoản (tên/vai trò/ngôn ngữ/đăng xuất), chuông số cảnh báo, chữ cái đầu |
| field/ui.tsx · client.tsx | Bản nhẹ cho PWA theo lớp `hf-*` của `app/hien-truong/field.css` (ADR 0006): FieldBadge, FieldEmpty (title, icon, `body`, `action`, `role` tuỳ chọn), FieldLinkButton (56dp), `FIELD_BTN` (primary, tinted nhuộm nhẹ, gray/secondary xám, danger), FieldPlate (biển mã bể), FieldGroup + FieldRow (nhóm danh sách), FieldBanner (dải báo err/warn/ok) · FieldSubmit, FieldThemeToggle (danh sách ba lựa chọn Theo máy/Sáng/Tối có dấu tích, nhận `initial` từ cookie; phát `dacloc:theme`, `system` xóa cookie) |
| field/offline-banner.tsx | `OfflineBanner({ builtAt, showPending, note })` — dải "Đang ngoại tuyến" dùng `FieldBanner`, nghe `outbox.subscribe`, chỉ hiện khi mất mạng, không gửi yêu cầu; câu chữ ở `lib/field/offline.ts` |
| field/tabs.tsx · top.tsx · sync-badge.tsx | Thanh tab nổi dạng kính 5 ô (ô chọn tính ở `lib/field/tabs.ts`), thanh đầu `FieldTop` (mặc định tiêu đề lớn 34; `variant="back"` + `backHref`/`backLabel` = nút quay lại + tiêu đề giữa; `left` giữ tương thích), viên đồng bộ dạng kính (nhãn ở `lib/field/sync.ts`) |
| charts/weekly.tsx | Biểu đồ sản lượng tuần (SVG, màu theo biến Astryx) |
