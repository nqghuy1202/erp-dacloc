# src/app — routes

> Load khi: thêm/sửa màn, server action, API route. Đối chiếu design-spec 12 (Screen map) và 01-pages-and-navigation.

Quy ước: page là Server Component (`export const dynamic = "force-dynamic"`), gọi `requireActor(roles)`; ghi qua server action trong `actions.ts` cùng thư mục, luôn `return run(...)` + `revalidatePath`. Form dùng `ActionForm`/`Sheet` (src/components/ui/client.tsx); vùng `hien-truong/` chỉ import `@/components/field/*` + `ui/form` (không kéo JS Astryx — ADR 0003).

| Thư mục | Màn |
|---|---|
| layout.tsx · layers.css · globals.css | Gốc: `layers.css` import ĐẦU TIÊN (thứ tự cascade layer), `globals.css` = Tailwind 4 + CSS Astryx + ánh xạ token app → Astryx; `Providers` + `data-theme` từ cookie; đăng ký `public/sw.js` chỉ khi production (dev: SW cache-first giữ JS cũ) |
| dang-nhap/ | Đăng nhập mã NV — chia đôi tràn khung: form bên trái, hình các bể ương nhìn từ trên xuống bên phải (`scene.tsx`, `scene.css`, trang trí); máy tính bảng dọc: hình ở trên; Astryx TextInput, nút mắt "Hiện mật khẩu" trong ô, lỗi báo ở góc trên bên phải; sai thì giữ mã NV, xoá mật khẩu; ô mã NV không tự viết hoa, đăng nhập không phân biệt hoa thường (ADR 0004) |
| dang-nhap/quick-login.tsx | Nút phụ "Đăng nhập nhanh" + hộp thoại Astryx (Dialog, ô tìm không dấu theo tên/mã qua `filterAccounts`, List/ListItem gom nhóm phòng ban qua `lib/field/accounts.ts`, form gửi `userId` tới `quickLogin`); chỉ render khi công tắc bật (ADR 0005); bản màn rộng (từ 640px) |
| dang-nhap/expired-banner.tsx | `ExpiredBanner({ variant: "mobile" \| "wide" })` — banner "Phiên đã hết hạn…" (client; số dòng chờ đọc từ `subscribe` của `lib/outbox.ts`); `page.tsx` chỉ hiện khi `?phien=het-han` đúng giá trị cố định (`showExpiredBanner`), không chép chữ từ địa chỉ; `requireActor` thêm cờ khi có dấu phiên mà không có người dùng |
| dang-nhap/mobile.tsx | Bản điện thoại (< 640px) của trang đăng nhập, lớp nhẹ `hf-*` (không Astryx): `MobileLoginForm` (nhóm hai ô, nút Hiện mật khẩu 44, nút Đăng nhập 56, lỗi báo ở góc trên bên phải) và `MobileQuickLogin` (tấm trượt từ đáy, ô tìm, gom nhóm phòng ban, đóng bằng nút/Esc/chạm nền). `page.tsx` dựng cả hai bản, CSS chọn bản; dùng chung action `login`/`quickLogin` |
| actions.ts | login, quickLogin, logout, setLocale (cookie phiên đặt ở một hàm chung `setSessionCookie`) |
| (office)/layout.tsx | Khung văn phòng (`shell/frame.tsx`, ADR 0007): menu theo vai trò, chuông, sáng/tối, tài khoản |
| (office)/them | Trang "Thêm" của thanh tab điện thoại: tài khoản, thông báo, mọi mục menu, giao diện, ngôn ngữ, đăng xuất |
| (office)/page.tsx | S1 Tổng quan |
| (office)/san-xuat/{trai,lo,bo-me,me-de,su-co,ke-hoach} | S2, S6/S3, S4, S5, S7, S17 |
| (office)/xet-nghiem | S8, S9 |
| (office)/kho/{,nhap,nhap/moi,yeu-cau,kiem-ke} | S10–S13 (`nhap` = danh sách, `nhap/moi` = lập phiếu) |
| (office)/truy-xuat | S14 (+ /tem in tem) |
| (office)/thong-bao | Thông báo & cảnh báo |
| (office)/khai-bao | S18 Tổng quan khai báo (E5-01) |
| (office)/khai-bao/co-so | Khai báo Cơ sở (E5-02): bảng + Sheet khai/sửa, chỉ admin sửa; mỗi cơ sở có bảng giấy xác nhận + bảng bể theo trại (giấy hiệu lực); Sheet "Nạp giấy từ tệp" (CSV, chỉ admin) hiện số dòng đã lưu + dòng lỗi bằng lời |
| (office)/khai-bao/[trang] | Mọi trang khai báo còn lại, dựng từ `DEFS` bằng `components/declare/*`; route tĩnh (co-so, duyet) thắng route này |
| (office)/khai-bao/duyet | Chờ duyệt |
| (office)/cai-dat/{danh-muc,nguoi-dung} | danh-muc chỉ còn chuyển hướng sang /khai-bao; S16 (có công tắc "Cho phép đăng nhập nhanh" ở đầu trang, chỉ admin) |
| hien-truong/ | M1 Hôm nay (page.tsx: tóm tắt Còn x / y + tiến độ, nhóm Bây giờ/Sau đó/Đã xong bằng `FieldGroup`/`FieldRow`, nhãn Trễ qua `lib/field/late.ts`, `OfflineBanner`, nút `hf-cta`), be/ M3 (danh sách hai nhóm Đang ương / Không có lô qua `lib/field/tanks.ts`, chỉ dòng đang ương bấm được, `OfflineBanner`), be/[tankId] M2 (thanh đầu biển mã bể, phân đoạn Cho ăn/Nước/Hao hụt, thức ăn chọn trong danh sách dấu tích, hai màn bị chặn có nút Về Bể của tôi; luật lưu qua `lib/field/log.ts`), canh-bao M4 (một `FieldGroup`, nhãn mức độ + nút qua `lib/field/alerts.ts`, `OfflineBanner` kèm "Xác nhận cần có mạng", `AckButton` ẩn khi mất mạng), quet M5 (`scanner.tsx`: phần hiển thị từng trạng thái qua `lib/field/scan.ts`, khung ngắm `hf-finder`, dải báo quyền camera / máy chưa hỗ trợ, lỗi mã lạ và lỗi mạng dưới ô, chặn gửi lặp), toi M6 (nhóm Trại của tôi cho trưởng trại, Ngôn ngữ và Giao diện là danh sách dấu tích, Đăng xuất riêng; lựa chọn giao diện qua `lib/field/theme.ts`); `layout.tsx` nạp `field.css` (bảng kiểu hiện trường, lớp `hf-*`, biến `--hf-*`, ADR 0006) và dựng khung `hf-root` + thanh tab nổi; `loading.tsx` = khung xương; `error.tsx` = màn lỗi hiện trường riêng (hf-empty, nút Thử lại 48, mã lỗi; ngoại tuyến nêu số dòng chờ) |
| api/ | logs/sync, cron/daily, resolve, qr/[token] — xem app-map 04 |
