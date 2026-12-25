# ADR 0005 — Đăng nhập nhanh không mật khẩu từ danh sách tài khoản

> Load khi: đổi trang đăng nhập, đổi cách cấp phiên, đổi công tắc đăng nhập nhanh, chuẩn bị nhập dữ liệu thật hoặc đưa hệ thống cho người ngoài dùng thử.
covers: src/server/auth.ts, src/server/settings.ts, src/server/account-labels.ts, src/app/actions.ts, src/app/dang-nhap
last_verified: 2026-12-25
ttl_days: 180

## Bối cảnh
Hệ thống đang chạy với dữ liệu MẪU và nhiều tài khoản phòng ban dùng chung một mật khẩu mặc định (ADR 0004). Khi giới thiệu hoặc thử nghiệm, người xem phải gõ tên đăng nhập và mật khẩu cho từng vai trò, chậm và dễ nhầm trên điện thoại. Đắc Lộc muốn bấm một tài khoản trong danh sách là vào luôn.

## Quyết định
| Vùng | Chọn | Lý do |
|---|---|---|
| Đường vào | Nút phụ "Đăng nhập nhanh" dưới form ở `/dang-nhap`; hộp thoại liệt kê tài khoản gom theo phòng ban, bấm một hàng là vào (action `quickLogin`, service `quickLoginUser`) | không gõ gì; form tên đăng nhập + mật khẩu giữ nguyên |
| Có đường không mật khẩu | Đăng nhập nhanh KHÔNG hỏi mật khẩu; cấp phiên đúng cơ chế đăng nhập thường (cùng cookie `dl_session`, 12 giờ, httpOnly, sameSite lax, secure ở production; hàm `setSessionCookie` dùng chung) | không có hai loại phiên để quản |
| Gồm cả quản trị (đổi 2026-12-25) | Danh sách và service nhận mọi vai trò, kể cả `admin`; tài khoản đã khoá vẫn bị từ chối; mọi lý do từ chối cùng mã `forbidden` và một thông báo | user yêu cầu để demo nhanh, sau khi đã được báo rủi ro. Trước đó quản trị bị loại |
| Công tắc, mặc định BẬT | Cờ `quick_login_enabled` ở `system_settings` (ADR 0002 nhật ký; ticket 01); chưa có hàng = bật; admin đổi ở `/cai-dat/nguoi-dung`; tắt thì không có nút, danh sách rỗng và service từ chối kể cả gọi thẳng action | dữ liệu hiện là mẫu nên bật mặc định để dùng thử ngay; công tắc là cách tắt không cần sửa code |
| Không đụng khoá đăng nhập sai | Đăng nhập nhanh không đọc, không tăng, không xoá bộ đếm 5 lần/5 phút của `login` | không có mật khẩu để đoán nên không có gì để đếm; không để người dùng nhanh xoá khoá của tên khác |
| Hiển thị chức vụ, phòng ban | Suy từ tên đăng nhập theo bảng viết tắt ADR 0004 (`src/server/account-labels.ts`, nguồn duy nhất của bảng mã); tên không khớp quy ước → nhãn vai trò, phòng ban trống, nhóm "Khác" | hộp thoại đọc được mà không đổi bảng người dùng |

## RỦI RO và điều kiện bắt buộc
- Khi công tắc BẬT, AI CÓ ĐƯỜNG LINK `/dang-nhap` đều vào được mọi tài khoản, KỂ CẢ QUẢN TRỊ, mà không cần mật khẩu: tạo và khoá tài khoản, đổi quyền, đổi người duyệt.
- Người lạ vào bằng quản trị có thể tạo tài khoản có mật khẩu, tài khoản đó vẫn dùng được sau khi tắt công tắc. Khi tắt phải soát lại danh sách người dùng.
- **PHẢI TẮT công tắc TRƯỚC KHI nhập dữ liệu thật** hoặc mở hệ thống ra ngoài nhóm thử nghiệm. Hiện dữ liệu trong hệ thống là dữ liệu mẫu nên mặc định bật là chấp nhận được; hết dữ liệu mẫu thì công tắc phải tắt.
- Mỗi lần đổi công tắc ghi `audit_log` (entity `system_setting`); đăng nhập nhanh chưa ghi nhật ký riêng cho mỗi lần vào. // nợ: chưa có nhật ký mỗi lần đăng nhập nhanh, thêm khi cần truy vết ai vào bằng tài khoản nào.

## Phương án đã cân nhắc và loại
- Loại quản trị khỏi danh sách: từng chọn, bỏ ngày 2026-12-25 theo yêu cầu của user.
- Chỉ dùng mật khẩu mặc định chung: người xem vẫn phải gõ, và mật khẩu chung lộ ra khi trình diễn.
- Bật bằng biến môi trường: đổi phải deploy lại; công tắc trong hệ thống đổi được ngay và có nhật ký.

## Hệ quả
- Doc cập nhật cùng code: app-map 02 (hộp thoại), 05 (cổng), 06 (flow), `src/server/CLAUDE.md`, `src/app/CLAUDE.md`, ADR 0004 (bảng viết tắt còn dùng để hiển thị).
- Test: `tests/quick-login.test.ts`; e2e `e2e/quick-login.spec.ts` (không thuộc lệnh test của cổng kiểm, cần build và mật khẩu seed).

**Last Updated**: 2026-12-25
