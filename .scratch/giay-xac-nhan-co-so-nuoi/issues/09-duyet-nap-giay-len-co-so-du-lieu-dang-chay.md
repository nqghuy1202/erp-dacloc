# 09: Duyệt nạp Giấy xác nhận số 01/2026 lên cơ sở dữ liệu đang chạy

**What to build:** Quyết định của người dùng, không phải việc của agent: có nạp cơ sở, giấy xác nhận và 48 bể thật lên cơ sở dữ liệu Supabase đang chạy hay không, và xử lý dữ liệu mẫu hiện có (14 trại, 336 bể cùng lô và nhật ký mẫu) thế nào: giữ song song, hay xoá để chỉ còn dữ liệu thật.

**Blocked by:** 05, 07

**Status:** can-nguoi

Cần người quyết vì: ghi và xoá dữ liệu trên cơ sở dữ liệu đang phục vụ là thao tác khó quay đầu, quy tắc của repo yêu cầu người dùng xác nhận tường minh; ticket không có tiêu chí nào kiểm được bằng lệnh test của repo. Cần quyết: (1) có nạp không và nạp lúc nào; (2) dữ liệu mẫu giữ hay xoá; (3) ai thực hiện và có sao lưu trước không.

- [ ] Người dùng đã trả lời ba điểm cần quyết ở trên.
