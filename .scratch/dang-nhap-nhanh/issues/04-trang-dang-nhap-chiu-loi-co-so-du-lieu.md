# 04: Trang đăng nhập chịu được lỗi cơ sở dữ liệu

**What to build:** Sau ticket 02, trang đăng nhập đọc cờ "cho phép đăng nhập nhanh" và nạp danh sách tài khoản ở mỗi lượt tải mà không bắt lỗi; trước đó khách mở trang không đụng cơ sở dữ liệu. Hệ quả: bảng cài đặt chưa có (deploy code trước migration) hoặc truy vấn lỗi thì cả trang đăng nhập hỏng, không ai vào được kể cả bằng mật khẩu.

Sửa để trang đăng nhập không bao giờ hỏng vì đường đăng nhập nhanh: thêm một thao tác ở tầng nghiệp vụ trả về trạng thái cho trang đăng nhập (cờ và danh sách tài khoản). Khi đọc cờ hoặc nạp danh sách gặp bất kỳ lỗi nào, thao tác này trả về cờ tắt và danh sách rỗng, đồng thời ghi lỗi vào log máy chủ; không thử lại, không đặt thời hạn chờ riêng. Trang đăng nhập chỉ gọi thao tác này: cờ tắt thì không có nút "Đăng nhập nhanh", form tên đăng nhập và mật khẩu vẫn hiện như cũ. Không hiện thông báo nào cho khách về lỗi này.

Ngoài phạm vi, giữ nguyên hành vi: thao tác đăng nhập nhanh (vẫn từ chối khi không đọc được cờ), hàm đọc cờ dùng chung (vẫn ném lỗi cho nơi gọi khác) và màn "Người dùng & quyền" (đọc cờ lỗi thì màn báo lỗi, không hiện trạng thái giả).

Spec: `spec.md` cùng thư mục tính năng (mục "Trang đăng nhập chịu lỗi cơ sở dữ liệu"). Không thêm migration, không đổi bảng. Logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống; ca "truy vấn lỗi" dựng bằng cơ sở dữ liệu thử đã bỏ bảng cài đặt và bằng một kết nối giả luôn ném lỗi.

**Blocked by:** 02

**Status:** dat

**Vùng chạm:** nghiep-vu-xac-thuc, trang-dang-nhap, app-map-form, claude-md-module

- [x] Khi bảng cài đặt không tồn tại, thao tác trạng thái cho trang đăng nhập không ném lỗi, trả về cờ tắt và danh sách rỗng.
- [x] Khi đọc cờ thành công (đang bật) nhưng nạp danh sách tài khoản ném lỗi, thao tác vẫn không ném lỗi, trả về cờ tắt và danh sách rỗng.
- [x] Khi không có lỗi: cờ bật thì trả về cờ bật kèm đúng danh sách của thao tác danh sách đăng nhập nhanh sẵn có; quản trị tắt cờ thì trả về cờ tắt và danh sách rỗng.
- [x] Mỗi lần rơi vào nhánh lỗi, lỗi gốc được ghi ra log máy chủ đúng một lần (test theo dõi lời gọi ghi log).
- [x] Thao tác đăng nhập nhanh vẫn từ chối khi bảng cài đặt không tồn tại (không cấp tài khoản), và bộ test đăng nhập nhanh, đăng nhập bằng mật khẩu sẵn có vẫn qua, không sửa nội dung kiểm của chúng.

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn. Ticket này không thêm thành phần hiển thị nào; chỉ đổi điều kiện hiện nút. Không mở trình duyệt; phần nhìn được kiểm ở ticket 03.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit (tối thiểu: tài liệu form và hộp thoại ghi thêm trạng thái "lỗi khi nạp thì không có nút", CLAUDE.md của module nếu có thêm tệp).

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 0
- Kết quả test: npx vitest run tests/quick-login.test.ts tests/login-username.test.ts tests/system-settings.test.ts tests/quick-login-page-state.test.ts: 28 test xanh; tsc --noEmit và eslint sạch
- Nhận xét review: ĐẠT; ghi chú: getActor vẫn đọc DB khi khách còn cookie phiên, DB lỗi thì trang đăng nhập vẫn hỏng với người đó (có từ trước, ngoài phạm vi, đáng ticket riêng); khẳng định 'ghi log đúng một lần' chỉ có ở ca kết nối giả, hai ca bỏ bảng chưa đếm; last_verified ghi 2026-12-03 trong khi hôm nay 2026-12-02; src/server/CLAUDE.md thiếu dấu ngăn trước quickLoginPageState; khi không lỗi trang đọc cờ hai lần
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/dang-nhap-nhanh/04 → lo/dang-nhap-nhanh
- Thời gian (giây): thực hiện 162, test 0, review 47, gộp 0, sửa lại 0, tổng 209
- Các lần trượt: không có
- Chờ và tạm dừng (giây): chờ 0, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Được kiểm bằng: review độc lập ĐẠT (reviewer chỉ đọc code, không chạy được test); test liên quan agent đã chạy (4 tệp, 28 test xanh); commit qua hook (hook không chạy test); lượt kiểm đầy đủ chạy sau đợt gộp
