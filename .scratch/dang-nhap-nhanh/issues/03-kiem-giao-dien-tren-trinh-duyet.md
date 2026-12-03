# 03: Kiểm giao diện đăng nhập nhanh trên trình duyệt

**What to build:** Một lượt kiểm trên trình duyệt với bản chạy cục bộ (cơ sở dữ liệu cục bộ, dữ liệu seed), sau khi ticket 01 và 02 đã gộp. Đi qua hộp thoại đăng nhập nhanh ở trang đăng nhập và công tắc ở màn "Người dùng & quyền", đối chiếu với spec (mục "Giao diện trang đăng nhập", "Giao diện công tắc quản trị") và ghi lại ảnh chụp. Lỗi tìm thấy được sửa ngay trong lượt này nếu là lỗi hiển thị nhỏ; lỗi hành vi thì báo lại để người dùng quyết.

**Blocked by:** 01, 02, 04

**Status:** dat

Lý do `can-nguoi`: không có tiêu chí nào kiểm được bằng lệnh test của repo; cần mở trình duyệt, nhìn bằng mắt và người dùng duyệt ảnh chụp. Cần quyết: giao diện đã "dễ nhìn, đơn giản, dễ sử dụng" đúng ý người dùng chưa.

**Vùng chạm:** trang-dang-nhap, man-nguoi-dung

- [x] Trang đăng nhập ở cỡ máy tính và cỡ điện thoại: nút "Đăng nhập nhanh" nằm dưới form, hộp thoại mở được, danh sách gom theo phòng ban, công nhân cuối, cuộn được trong hộp thoại, hàng cao đủ để bấm.
- [x] Bấm một tài khoản không phải quản trị thì tới đúng trang chính của vai trò; hàng đang xử lý hiện trạng thái đang tải; đăng xuất quay lại chọn được tài khoản khác. Không có tài khoản quản trị trong danh sách.
- [x] Chế độ sáng và chế độ tối đều đọc rõ; giao diện tiếng Việt và tiếng Anh đều đủ chữ; dùng được bằng bàn phím (Tab, Enter, Esc) và thấy vòng focus.
- [x] Quản trị tắt công tắc: thấy xác nhận đã lưu, trang đăng nhập không còn nút; bật lại thì nút hiện lại. Vai trò khác không thấy công tắc.
- [x] Bảng điều khiển trình duyệt không có lỗi ở trang đăng nhập và màn "Người dùng & quyền"; form đăng nhập bằng mật khẩu vẫn dùng được.

## Comments

- 2026-12-03: Đã kiểm trên trình duyệt với bản chạy cục bộ từ nhánh `lo/dang-nhap-nhanh` (commit `2a29e4e`, `next dev` cổng 3210), Postgres riêng trong Docker có SSL, đủ migration và seed, thêm 7 tài khoản thử theo ADR 0004; không chạm Supabase. Ảnh chụp ở `../anh-chup/`. Cả năm tiêu chí quan sát thấy đạt; chờ người dùng duyệt phần nhìn rồi mới tích.
  - Tiêu chí 1: nút dưới form (cao 48px) ở cỡ máy tính và 375×812; hộp thoại mở được, nhóm theo phòng ban, công nhân cuối, cuộn trong hộp thoại (cao 85% màn hình), hàng cao 64–68px.
  - Tiêu chí 2: đăng nhập nhanh `gd_bgd_01` tới Tổng quan, `CN022` tới Hiện trường; hàng đang xử lý có vòng quay, hàng khác mờ; đăng xuất rồi chọn tài khoản khác được; không có quản trị hay tài khoản khoá trong danh sách.
  - Tiêu chí 3: sáng và tối đều đọc rõ; tiếng Việt và tiếng Anh đủ chữ; Enter mở, Tab tới nút đóng rồi hàng (có vòng focus), Enter đăng nhập, Esc đóng và trả focus về nút.
  - Tiêu chí 4: quản trị tắt công tắc thấy "Đã tắt đăng nhập nhanh", trang đăng nhập mất nút; bật lại thì nút hiện lại; nhật ký ghi đúng hai dòng trước/sau; công nhân vào màn "Người dùng & quyền" bị đưa về Hiện trường.
  - Tiêu chí 5: trang đăng nhập và màn "Người dùng & quyền" không có lỗi phía trình duyệt; đăng nhập bằng mật khẩu (AD01) vẫn dùng được. Có một cảnh báo phía máy chủ `TimeoutNegativeWarning` hiện sau khi vào trang Tổng quan, chưa rõ nguồn, không thuộc hai màn của ticket.
  - Ticket 04 thử thật: tạm đổi tên bảng cài đặt, trang đăng nhập vẫn trả 200, không có nút, form mật khẩu còn, log máy chủ ghi lỗi một lần mỗi lượt tải.
  - Lỗi hiển thị nhỏ thấy được, CHƯA sửa: (a) vùng bấm của công tắc quản trị chỉ 40×24px, dưới mức 44px của repo; (b) tiêu đề nhóm đầu tiên nằm sát dòng mô tả của hộp thoại, không có khoảng cách. Đã biết từ review: phòng ban có công nhân hiện thành hai nhóm cùng tên; tài khoản tên cũ ở bản tiếng Anh vẫn hiện nhãn vai trò tiếng Việt; tiêu đề thẻ trình duyệt vẫn là "Đăng nhập" ở bản tiếng Anh.
  - Chưa kiểm: điện thoại thật, trình đọc màn hình, kịch bản e2e (chưa chạy).
- 2026-12-03 (sau khi người dùng bảo sửa hai lỗi hiển thị trước): đã sửa trên nhánh lô, commit `6b51446` (qua hook; tsc, eslint sạch, 164 test xanh; không thêm test vì chỉ chỉnh khoảng cách và vùng chạm).
  - (a) Công tắc quản trị: vùng chạm đo được 44×44px ở cỡ 375×812 với con trỏ cảm ứng giả lập (trước 40×24px); hình công tắc không đổi. Với chuột vùng bấm vẫn 40×24px cộng nhãn bấm được, đúng thiết kế Astryx.
  - (b) Hộp thoại: tiêu đề nhóm đầu cách dòng mô tả 17px (trước 9,5px), gần bằng khoảng cách giữa các nhóm (15px).
  - Chỉ đo bằng số trên bản thử; chưa chụp được ảnh mới vì khung trình duyệt đang ẩn nên ảnh bị dừng giữa hiệu ứng. Vẫn chờ người dùng duyệt phần nhìn rồi mới tích.
- 2026-12-03 (cuối ngày): người dùng cho deploy. Nhánh lô đã gộp vào `chore/vercel-framework` (commit gộp `40649b0`), migration 0007 đã áp lên Supabase, `main` đã push, Vercel deploy thành công; trang đăng nhập thật có nút và hộp thoại 43 tài khoản (chưa bấm đăng nhập thử trên bản thật). Đã gỡ bản thử cục bộ: container cơ sở dữ liệu thử, cấu hình chạy tạm, worktree và nhánh lô. Ticket này vẫn `can-nguoi`, năm tiêu chí chưa tích vì người dùng chưa nói duyệt phần nhìn.
- 2026-12-03: Người dùng đã duyệt phần nhìn. Tích đủ năm tiêu chí, chuyển trạng thái `dat`. Chưa commit. Vẫn chưa kiểm: điện thoại thật, trình đọc màn hình, kịch bản e2e, bấm đăng nhập thử trên bản thật.
