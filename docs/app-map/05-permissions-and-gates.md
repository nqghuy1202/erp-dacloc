# 05 — Phân quyền

> Load khi: đổi vai trò, phạm vi trại, cổng truy cập màn.
covers: src/server/access.ts, src/server/auth.ts, src/server/settings.ts, src/server/declarations.ts, src/server/declare, src/server/approvals.ts, src/lib/session.ts, src/components/shell/nav.ts
last_verified: 2026-12-25
ttl_days: 90

Đăng nhập mã NV + mật khẩu (bcrypt), phiên JWT 12h cookie httpOnly. Mã NV chuẩn hoá chữ thường, không phân biệt hoa thường khi đăng nhập (ADR 0004; tài khoản cũ lưu chữ hoa vẫn vào được). Sai 5 lần → khoá 5 phút (theo mã NV đã chuẩn hoá, bộ nhớ tiến trình — `// nợ: khoá chỉ trong 1 tiến trình, chuyển sang bảng DB khi chạy nhiều instance`).

| Vai trò | Trang chính | Phạm vi trại | Ghi |
|---|---|---|---|
| worker | /hien-truong | trại được gán; chỉ bể được giao (assertCanLogTank) | nhật ký |
| farm_lead | /san-xuat/trai | trại được gán | bố mẹ, mẻ, lô, thu hoạch, sự cố, yêu cầu vật tư, kế hoạch, duyệt kiểm kê |
| lab | /xet-nghiem | trại được gán | chốt/huỷ phiếu |
| storekeeper | /kho | trại được gán + kho tổng | nhập, cấp phát, kiểm kê |
| director | / | mọi trại | duyệt kế hoạch, duyệt kiểm kê, nhận leo thang |
| admin | / | mọi trại | cơ sở, phòng ban, nhân viên, nghiệp vụ, người dùng; qua mọi assertRole (KHÔNG qua cổng khai báo) |
| rnd (U7 R&D) | /khai-bao | không gán trại (khai báo dùng chung) | loài & giai đoạn, chỉ tiêu, ngưỡng, lịch mẫu, quy trình |
| technical (U8 Kỹ thuật) | /khai-bao | không gán trại | khu–ao–bể, thiết bị |
| biosecurity (U9 Phụ trách ATSH) | /khai-bao | không gán trại | bệnh, khu sạch–bẩn, khử trùng, cờ cấm vật tư, điểm kiểm soát quy trình |

**Cổng khai báo (R15, E5-01)**: ma trận trang × phòng soạn ở `DECLARATION_PAGES` (`src/server/declarations.ts`); service ghi khai báo gọi `assertCanEditDeclaration(actor, key)` — không có vai trò sửa tất cả, admin chỉ soạn nhóm A (cơ sở, phòng ban, nhân viên, người dùng, nghiệp vụ). BGĐ xem Tổng quan khai báo, không soạn. Gán phòng ban là đề xuất mặc định chờ Đắc Lộc xác nhận (research 03 §5.1). Trang Cơ sở (E5-02): chỉ admin tạo/sửa cơ sở và gắn trại (`createSite`, `updateSite`, `setFarmSite` gọi `assertCanEditDeclaration(actor, "sites")`); mọi vai trò đã đăng nhập xem được; mọi thay đổi ghi `audit_log` cùng transaction. Test: `tests/declarations.test.ts`, `tests/sites.test.ts`, `e2e/declarations.spec.ts`, `e2e/sites.spec.ts`.

**Khai báo chung (ADR 0008)**: mọi lượt ghi qua `src/server/declare/service.ts`, kiểm `DECLARATION_PAGES` rồi tới `editors` riêng của danh mục (trang Vật tư: thủ kho soạn, ATSH chỉ đặt/bỏ cờ cấm). Trưởng trại chỉ sửa ca/tổ của trại mình. Trang cho xem với `DECLARATION_VIEWERS`, người không soạn không thấy nút.

**Duyệt (R21, R22)**: `src/server/approvals.ts`. Người lập và người bấm gửi không duyệt được, kể cả admin; cấp chỉ có chính họ thì bị chặn ngay lúc gửi (`sole_approver`). Chưa khai cấp duyệt: khai báo → director; kế hoạch → director; kiểm kê → farm_lead, director (admin duyệt thay được kế hoạch và kiểm kê, không duyệt thay khai báo). Đã khai cấp: chỉ nhân viên đích danh hoặc người thay, xét qua `users.employee_id`; các cấp chụp lại lúc gửi.

**Cờ "Cho phép đăng nhập nhanh" (ticket 01)**: công tắc ở `/cai-dat/nguoi-dung`, chỉ admin thấy và đổi (page `requireActor(["admin"])`, action `setQuickLoginAction` gọi lại `requireActor`, service `setQuickLoginEnabled` từ chối mọi vai trò khác bằng `forbidden`, kể cả gọi trực tiếp). Đọc cờ (`isQuickLoginEnabled`) không cần đăng nhập để trang đăng nhập đọc được. Chưa có hàng `system_settings` = bật. Mỗi lần đổi ghi `audit_log` (entity `system_setting`, trước/sau). Test: `tests/system-settings.test.ts`.

Cổng: `requireActor(roles)` ở page (sai vai trò → về trang chính); `assertRole/assertFarm` trong service (chặn thật, kể cả gọi action trực tiếp). Test: AC-8 (integration + e2e).
<!-- re-verified: 2026-11-15 20:00 - session.ts chỉ thêm getThemeMode (cookie theme, không liên quan quyền); nav.ts không đổi; requireActor/canFarm không đổi -->
<!-- re-verified: 2026-12-01 17:30 - nav.ts thêm mục Cơ sở (cùng DECLARATION_VIEWERS); declarations.ts chỉ đổi built của "sites" và thêm bộ đếm; ma trận 21 trang × phòng soạn không đổi -->

**Đăng nhập nhanh không mật khẩu (ticket 02, ADR 0005)**: ở `/dang-nhap` khi công tắc bật. `quickLoginUser` kiểm lần lượt công tắc bật → tài khoản tồn tại → đang hoạt động (từ 2026-12-25 gồm cả `admin`); sai bước nào cũng `forbidden` cùng thông báo `QUICK_LOGIN_DENIED` (không lộ lý do). Action `quickLogin` kiểm `userId` là số nguyên dương rồi cấp phiên bằng `setSessionCookie` dùng chung với `login` (cùng cookie `dl_session`, 12 giờ, httpOnly, sameSite lax, secure ở production). Không đụng bộ đếm khoá 5 lần/5 phút. `listQuickLoginAccounts` không bao giờ chọn cột mật khẩu, loại quản trị và tài khoản khoá, rỗng khi công tắc tắt. `quickLoginPageState` (ticket 04) là đường duy nhất trang đăng nhập dùng: lỗi đọc cờ hoặc nạp danh sách → cờ tắt + danh sách rỗng + log máy chủ; `quickLoginUser` và `isQuickLoginEnabled` vẫn ném/từ chối khi lỗi. Rủi ro: công tắc bật = ai có link vào được mọi tài khoản không phải quản trị; tắt trước khi nhập dữ liệu thật. Test: `tests/quick-login.test.ts`, `tests/quick-login-page-state.test.ts`.

**Phiên hết hạn (ticket 10)**: `requireActor` (hàm dùng chung của mọi trang/action cần đăng nhập) không có người dùng thì xét dấu phiên `dl_session`: có dấu (hết hạn, hỏng, tài khoản bị khoá/không còn) → chuyển tới `/dang-nhap?phien=het-han` (`unauthRedirectPath` ở `src/lib/field/expired.ts`); không có dấu (mở lần đầu, vừa Đăng xuất vì đăng xuất đã xoá dấu) → `/dang-nhap` trần. Sai vai trò và đường API (`getActor` → 401 JSON) không đổi. Trang đăng nhập chỉ so cờ với giá trị cố định, không chép chữ nào từ địa chỉ. Test: `tests/field-expired.test.ts`, `tests/login-username.test.ts`, `e2e/session-expired.spec.ts`.

<!-- re-verified: 2026-12-10 23:50 - requireActor chuyển hướng kèm cờ khi có dấu phiên mà không có người dùng; ma trận quyền không đổi -->
<!-- re-verified: 2026-12-03 00:10 - thêm quickLoginPageState (nuốt lỗi cho trang đăng nhập); ma trận quyền không đổi -->
<!-- re-verified: 2026-12-02 23:30 - quickLoginUser từ chối thêm id > 2147483647 bằng cùng forbidden và cùng thông báo; ma trận quyền không đổi -->
<!-- re-verified: 2026-12-02 23:10 - thêm đường đăng nhập nhanh (auth.ts, actions.ts); access.ts/declarations.ts/session.ts không đổi -->
<!-- re-verified: 2026-12-02 22:50 - thêm settings.ts (cờ đăng nhập nhanh, chỉ admin đặt); access.ts/declarations.ts/session.ts không đổi -->
<!-- re-verified: 2026-12-25 12:35 - nav.ts chỉ chia mục menu thành ba nhóm và đưa Tra mã lô / QR (trước ở chân menu, mọi vai trò thấy) vào danh mục; vai trò của từng mục không đổi. Trang mới: /kho/nhap/moi chỉ storekeeper (admin qua mọi cổng), trùng cổng của action saveReceipt; /them cho mọi vai trò đã đăng nhập, mục hiện theo vai trò. access.ts, auth.ts, session.ts, declarations.ts, settings.ts không đổi -->
<!-- re-verified: 2026-12-25 16:14 - nav.ts bỏ 4 nhóm gập, vai trò thấy từng trang khai báo vẫn lấy từ `editors` của DECLARATION_PAGES; ma trận quyền không đổi -->
<!-- re-verified: 2026-12-25 16:21 - đăng nhập nhanh nhận cả quản trị (ADR 0005); ma trận quyền không đổi -->
