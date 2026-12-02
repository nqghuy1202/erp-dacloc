# 04: Nạp Giấy xác nhận và danh sách bể

**What to build:** Quản trị hệ thống nạp một Giấy xác nhận gắn với cơ sở (số giấy, lần cấp, ngày cấp, cơ quan cấp) kèm danh sách dòng bể (trại, tên bể trên giấy, mã số nhận diện, diện tích, địa chỉ) trong một thao tác. Trại chưa có thì được tạo với loại "nuôi thương phẩm" và gắn vào cơ sở; bể chưa có thì được tạo, bể đã có (khớp mã số nhận diện) thì được cập nhật. Mã số nhận diện có sáu đoạn nối bằng gạch theo mẫu trên giấy (ví dụ `66-22057-000001-2-II17-001`); đoạn thứ năm là mã danh mục của loài và quyết định đối tượng nuôi đăng ký của bể. Kết quả trả số dòng đã lưu và danh sách dòng lỗi kèm số dòng và lý do: mã số sai định dạng, mã số trùng, mã đối tượng nuôi không có trong danh mục loài, thiếu diện tích. Mã số nhận diện và đối tượng đăng ký chỉ ghi được qua thao tác này; sửa bể thông thường không đổi được chúng. Ngày cấp là đầu vào, không lấy giờ hệ thống.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 03

**Status:** dat

- [x] Quản trị nạp một giấy có ba dòng thuộc hai trại chưa tồn tại: hai trại được tạo loại "nuôi thương phẩm" gắn đúng cơ sở, ba bể được tạo với đúng mã số nhận diện, diện tích, địa chỉ, tên trên giấy, và đối tượng đăng ký khớp loài có mã danh mục ở đoạn thứ năm.
- [x] Nạp lại đúng dữ liệu đó lần thứ hai không làm tăng số trại, số bể hay số giấy.
- [x] Một tệp có lẫn dòng sai (mã số sai định dạng, mã số trùng trong tệp, mã đối tượng không có trong danh mục loài, thiếu diện tích) trả về từng dòng lỗi với đúng số dòng và đúng lý do, còn các dòng hợp lệ vẫn được lưu.
- [x] Người dùng thuộc mỗi vai trò không phải quản trị gọi thao tác nạp giấy đều bị từ chối vì không có quyền và không có dữ liệu nào được ghi.
- [x] Thao tác sửa hoặc import bể thông thường do trưởng phòng Kỹ thuật thực hiện không làm đổi mã số nhận diện và đối tượng đăng ký của bể đã thuộc giấy.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 2
- Kết quả test: npx vitest run tests/certificates.test.ts tests/smoke.test.ts tests/sites.test.ts tests/tank-measure.test.ts tests/open-lot-registered-species.test.ts tests/production.test.ts: 52 test xanh; tsc --noEmit và npm run lint sạch (theo báo cáo agent); review chạy lại certificates.test.ts trên bản sao: 19/19 xanh
- Nhận xét review: ĐẠT (lượt 2); ghi chú: số bể bỏ phần trùng tên trại theo chuỗi con nên vẫn sai khi tên bể chứa tên trại một phần (vd 'Trại 12 – Bể 5' trong 'Trại 1' ra T1-B02; chỉ mã nội bộ, bể vẫn định danh đúng bằng ident_code, trùng mã báo code_conflict); normName không bỏ dấu câu nên 'Trại-An' và 'Trại An' báo farm_code_conflict (an toàn); trại có sẵn trong DB cùng mã khác tên được tái dùng không cảnh báo (giả định đã ghi, chờ Đắc Lộc xác nhận); worktree 04 còn một dòng DOC-STATUS SUSPECT chưa commit do hook doc-health chèn, không thuộc ticket (hook apf chặn hoàn tác); commit 0e326da có sửa docs/app-map/_generated/doc-status.md thành SUSPECT cho ba-spec 11 do hook
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/04 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 413, test 0, review 262, gộp 0, sửa lại 277, tổng 952
- Các lần trượt: xung đột, review
- Chờ và tạm dừng (giây): chờ 51, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Vượt mục tiêu (giây): chặng dài nhất thực hiện 413, tổng 952, mục tiêu 420
- Được kiểm bằng: review độc lập ĐẠT ở lượt 2 (lượt 1 TRƯỢT vì hai tên trại cùng mã bị gộp thầm lặng, đã sửa và review tái hiện lại ca lỗi); agent chạy test liên quan (certificates, smoke có kiểm RLS, sites, tank-measure, open-lot, production), tsc và lint; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp
