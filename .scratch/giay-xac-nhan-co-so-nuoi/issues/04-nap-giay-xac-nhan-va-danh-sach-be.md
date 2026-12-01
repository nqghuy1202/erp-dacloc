# 04: Nạp Giấy xác nhận và danh sách bể

**What to build:** Quản trị hệ thống nạp một Giấy xác nhận gắn với cơ sở (số giấy, lần cấp, ngày cấp, cơ quan cấp) kèm danh sách dòng bể (trại, tên bể trên giấy, mã số nhận diện, diện tích, địa chỉ) trong một thao tác. Trại chưa có thì được tạo với loại "nuôi thương phẩm" và gắn vào cơ sở; bể chưa có thì được tạo, bể đã có (khớp mã số nhận diện) thì được cập nhật. Mã số nhận diện có sáu đoạn nối bằng gạch theo mẫu trên giấy (ví dụ `66-22057-000001-2-II17-001`); đoạn thứ năm là mã danh mục của loài và quyết định đối tượng nuôi đăng ký của bể. Kết quả trả số dòng đã lưu và danh sách dòng lỗi kèm số dòng và lý do: mã số sai định dạng, mã số trùng, mã đối tượng nuôi không có trong danh mục loài, thiếu diện tích. Mã số nhận diện và đối tượng đăng ký chỉ ghi được qua thao tác này; sửa bể thông thường không đổi được chúng. Ngày cấp là đầu vào, không lấy giờ hệ thống.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Quản trị nạp một giấy có ba dòng thuộc hai trại chưa tồn tại: hai trại được tạo loại "nuôi thương phẩm" gắn đúng cơ sở, ba bể được tạo với đúng mã số nhận diện, diện tích, địa chỉ, tên trên giấy, và đối tượng đăng ký khớp loài có mã danh mục ở đoạn thứ năm.
- [ ] Nạp lại đúng dữ liệu đó lần thứ hai không làm tăng số trại, số bể hay số giấy.
- [ ] Một tệp có lẫn dòng sai (mã số sai định dạng, mã số trùng trong tệp, mã đối tượng không có trong danh mục loài, thiếu diện tích) trả về từng dòng lỗi với đúng số dòng và đúng lý do, còn các dòng hợp lệ vẫn được lưu.
- [ ] Người dùng thuộc mỗi vai trò không phải quản trị gọi thao tác nạp giấy đều bị từ chối vì không có quyền và không có dữ liệu nào được ghi.
- [ ] Thao tác sửa hoặc import bể thông thường do trưởng phòng Kỹ thuật thực hiện không làm đổi mã số nhận diện và đối tượng đăng ký của bể đã thuộc giấy.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).
