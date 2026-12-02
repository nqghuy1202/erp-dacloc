# 01: Công tắc "Cho phép đăng nhập nhanh"

**What to build:** Quản trị vào màn "Người dùng & quyền" thấy một mục riêng phía trên bảng người dùng, có công tắc "Cho phép đăng nhập nhanh" kèm một dòng mô tả hệ quả ("Ai có đường link đều vào được mọi tài khoản không phải quản trị mà không cần mật khẩu"). Đổi công tắc là lưu ngay: hiện trạng thái đang lưu, xong thì hiện xác nhận và trạng thái mới; lỗi thì công tắc trở về trạng thái cũ kèm thông báo. Chỉ vai trò quản trị thấy và đổi được. Mỗi lần đổi được ghi nhật ký (ai, lúc nào, trước và sau).

Phía sau là một bảng cài đặt hệ thống dạng khoá–giá trị (mỗi khoá một hàng, có thời điểm và người sửa gần nhất) và hai thao tác nghiệp vụ: đọc cờ (không cần đăng nhập, vì trang đăng nhập sẽ đọc ở ticket 02) và đặt cờ (chỉ quản trị). Chưa có hàng nghĩa là **bật**; migration không chèn dữ liệu. Chỉ làm đủ cho một cờ này, không dựng khung cài đặt tổng quát.

Spec: `spec.md` cùng thư mục tính năng (User Stories 25–27, 30–32; mục "Cài đặt hệ thống" và "Giao diện công tắc quản trị"). Migration chỉ thêm bảng, bật RLS và không có policy (ADR 0001), kèm cách quay lui; không áp migration lên cơ sở dữ liệu nào ngoài cơ sở dữ liệu thử. Logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống. Nhãn giao diện có đủ tiếng Việt và tiếng Anh.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Vùng chạm:** schema-db, nghiep-vu-cai-dat, man-nguoi-dung, bo-chu-vi-en, app-map-form, app-map-database, app-map-quyen, claude-md-module

- [ ] Khi chưa có hàng cài đặt nào, đọc cờ cho phép đăng nhập nhanh trả về bật.
- [ ] Quản trị tắt cờ rồi đọc lại thấy tắt; bật lại rồi đọc lại thấy bật; bảng cài đặt chỉ có một hàng cho khoá này sau nhiều lần đổi.
- [ ] Vai trò khác quản trị đặt cờ bị từ chối bằng lỗi không có quyền và giá trị cờ không đổi.
- [ ] Mỗi lần quản trị đổi cờ tạo đúng một dòng nhật ký ghi người đổi, giá trị trước và giá trị sau.
- [ ] Bảng cài đặt mới có bật RLS, kiểm bằng test RLS sẵn có của repo (bảng nằm trong danh sách bảng phải bật RLS).

**Giao diện:** làm theo bộ quy tắc giao diện của gói ticket-flow (GD-1 đến GD-5, tệp `docs/quy-tac-giao-dien.md` trong gói); quy tắc riêng của repo (Astryx, theme `dacloc`, ADR 0003, CLAUDE.md) thắng khi mâu thuẫn. Không mở trình duyệt; phần nhìn được kiểm ở ticket 03.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit (tối thiểu: tài liệu form, tài liệu database và migration, tài liệu quyền, CLAUDE.md của module có thêm tệp).

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).
