# 02: Đăng nhập nhanh từ danh sách tài khoản

**What to build:** Ở trang đăng nhập, khi công tắc của ticket 01 đang bật, dưới thẻ form có một nút phụ "Đăng nhập nhanh". Bấm nút mở hộp thoại liệt kê các tài khoản đang hoạt động (trừ vai trò quản trị), gom nhóm theo phòng ban; mỗi hàng có họ tên là dòng chính, chức vụ và tên đăng nhập là dòng phụ. Bấm một hàng là vào hệ thống bằng tài khoản đó và tới trang chính của vai trò, không gõ gì. Form tên đăng nhập và mật khẩu giữ nguyên hành vi.

Các phần của lát cắt:

- **Suy chức vụ, phòng ban:** từ tên đăng nhập theo bảng viết tắt của ADR 0004 (`chức vụ_phòng ban_stt`); chỉ nhận khi tên có đúng ba đoạn, đoạn chức vụ có trong bảng và đoạn cuối là số. Đoạn phòng ban không có trong bảng mà chức vụ là công nhân hoặc trưởng trại thì coi là mã trại: phòng ban là "Sản xuất" kèm mã trại viết hoa. Tên không khớp quy ước: chức vụ hiện bằng nhãn vai trò sẵn có, phòng ban trống, thuộc nhóm "Khác". Nhãn chức vụ và phòng ban có đủ tiếng Việt và tiếng Anh; bảng mã chỉ nằm ở một chỗ.
- **Danh sách:** tài khoản đang hoạt động, loại vai trò quản trị, không bao giờ trả dữ liệu mật khẩu; rỗng khi công tắc tắt. Thứ tự: nhóm phòng ban theo thứ tự của bảng ADR 0004 (Ban giám đốc trước), nhóm "Khác" kế cuối, mọi tài khoản vai trò công nhân nằm cuối cùng; trong nhóm xếp theo tên đăng nhập.
- **Đăng nhập nhanh:** thao tác nghiệp vụ nhận định danh tài khoản, kiểm theo thứ tự công tắc đang bật → tài khoản tồn tại → đang hoạt động → không phải quản trị; sai ở bước nào cũng từ chối bằng lỗi không có quyền với cùng một thông báo. Tầng route kiểm định danh là số nguyên dương, cấp phiên bằng đúng cơ chế của đăng nhập thường (cùng cookie, cùng thời hạn, cùng thuộc tính bảo mật; phần đặt cookie phiên dùng chung, không chép lại) rồi chuyển tới trang chính của vai trò. Không đụng bộ đếm khoá đăng nhập sai.
- **Hộp thoại:** dùng thành phần hộp thoại và danh sách/hàng của Astryx (không bọc từng tài khoản bằng thẻ), tiêu đề nhóm là tên phòng ban, nội dung cuộn trong hộp thoại. Nút và mỗi hàng cao tối thiểu 48px. Mỗi hàng là một nút gửi form; trong lúc chờ, hàng đó hiện đang tải và các hàng khác bị vô hiệu. Đủ trạng thái: công tắc tắt (không có nút) · danh sách rỗng (hộp thoại nói chưa có tài khoản để đăng nhập nhanh) · đang gửi · lỗi (thông báo trong hộp thoại, hộp thoại không đóng) · chế độ tối · bàn phím (Tab, Enter, Esc, vòng focus còn nguyên).
- **E2E:** thêm một kịch bản Playwright: mở trang đăng nhập, mở hộp thoại, bấm một tài khoản không phải quản trị, tới đúng trang chính; và một kịch bản quản trị tắt công tắc thì trang đăng nhập không còn nút. Kịch bản này không thuộc lệnh test của cổng kiểm; viết cho đúng kiểu các kịch bản sẵn có, không bắt buộc chạy trong ticket.
- **ADR:** viết ADR mới ghi quyết định có đường đăng nhập không mật khẩu, loại trừ quản trị, công tắc và mặc định bật, và việc phải tắt công tắc trước khi nhập dữ liệu thật; bổ sung vào ADR 0004 một dòng rằng bảng viết tắt còn dùng để hiển thị chức vụ, phòng ban.

Spec: `spec.md` cùng thư mục tính năng (User Stories 1–24, 28–29, 33–37). Không đổi bảng người dùng, không thêm migration. Logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 01

**Status:** dat

**Vùng chạm:** nghiep-vu-xac-thuc, trang-dang-nhap, bo-chu-vi-en, e2e, adr, app-map-form, app-map-quyen, app-map-flow, claude-md-module

- [x] Hàm suy trả đúng chức vụ và phòng ban cho: tên theo quy ước (ví dụ trưởng phòng R&D), tên viết hoa, tên công nhân có mã trại (phòng ban Sản xuất kèm mã trại), tên cũ không theo quy ước và tên ba đoạn có mã lạ (cả hai rơi về nhãn vai trò, phòng ban trống).
- [x] Mọi mã chức vụ và mã phòng ban trong bảng viết tắt đều có nhãn không rỗng ở cả tiếng Việt và tiếng Anh.
- [x] Danh sách đăng nhập nhanh không chứa tài khoản vai trò quản trị hay tài khoản đã khoá, đúng thứ tự nhóm và hàng (công nhân nằm cuối), không có trường nào mang dữ liệu mật khẩu, và rỗng khi công tắc tắt.
- [x] Đăng nhập nhanh trả về tài khoản khi tài khoản hợp lệ; với tài khoản quản trị, tài khoản đã khoá, định danh không tồn tại và khi công tắc tắt thì đều bị từ chối bằng cùng một mã lỗi.
- [x] Bộ test đăng nhập bằng tên đăng nhập và mật khẩu sẵn có vẫn qua, không sửa nội dung kiểm của chúng.

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn. Không mở trình duyệt; phần nhìn được kiểm ở ticket 03.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit (tối thiểu: tài liệu form và hộp thoại, tài liệu quyền, tài liệu flow, CLAUDE.md của module có thêm tệp, ADR mới và ADR 0004).

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 1
- Kết quả test: npx vitest run tests/quick-login.test.ts tests/login-username.test.ts: 16/16 xanh sau sửa (lần đầu kèm system-settings: 22/22); tsc --noEmit và eslint sạch; e2e viết nhưng CHƯA chạy
- Nhận xét review: ĐẠT (lần 2); ghi chú: khoá React chỉ kiểm bằng đọc code và test dữ liệu, chưa render; đăng nhập nhanh chưa có giới hạn tốc độ hay nhật ký mỗi lần vào (nợ ghi ở ADR 0005); ROLE_LABEL chỉ có tiếng Việt nên tên cũ ở giao diện tiếng Anh vẫn hiện nhãn Việt; một phòng ban có công nhân sẽ hiện thành hai nhóm cùng tên; hàng gửi form bằng requestSubmit nên cần JS; hộp thoại dùng purpose=info (bấm nền đóng được), lệch nhẹ GD-3
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/dang-nhap-nhanh/02 → lo/dang-nhap-nhanh
- Thời gian (giây): thực hiện 447, test 0, review 84, gộp 1, sửa lại 116, tổng 648
- Các lần trượt: review
- Chờ và tạm dừng (giây): chờ 0, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Vượt mục tiêu (giây): chặng dài nhất thực hiện 447, tổng 648, mục tiêu 420
- Được kiểm bằng: review độc lập ĐẠT ở lần 2 (lần 1 TRƯỢT); test liên quan agent đã chạy (16/16 xanh); commit qua hook (hook không chạy test); lượt kiểm đầy đủ chạy sau đợt gộp; e2e chưa chạy, để ticket 03
