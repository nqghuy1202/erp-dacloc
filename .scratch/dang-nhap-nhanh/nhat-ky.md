# Nhật ký: Đăng nhập nhanh từ danh sách tài khoản

Ghi ngày 2026-12-02. Tệp này để một phiên sau đọc là làm tiếp được, không cần hội thoại cũ.

## Yêu cầu gốc

Người dùng muốn gửi bản demo cho Đắc Lộc. Ở trang đăng nhập có một nút mở danh sách tài khoản, kèm phòng ban và chức vụ; bấm một tài khoản là vào hệ thống luôn, không gõ tên đăng nhập hay mật khẩu. Giao diện dễ nhìn, đơn giản, dễ dùng.

## Quyết định đã chốt (phiên grill)

| # | Quyết định |
|---|---|
| Q1 | Đăng nhập nhanh là chức năng chính thức, mặc định bật; người dùng tự ẩn khi không cần. |
| Q2 | Tài khoản quản trị không có trong danh sách và máy chủ từ chối đăng nhập nhanh vào tài khoản quản trị. Quản trị chỉ vào bằng mật khẩu. |
| Q3 | Phòng ban và chức vụ suy từ tên đăng nhập theo bảng viết tắt của ADR 0004, không đổi bảng người dùng. Tài khoản không theo quy ước hiện nhãn vai trò, thuộc nhóm "Khác". |
| Q4 | Nút phụ dưới form đăng nhập mở hộp thoại danh sách, gom theo phòng ban; hàng cao tối thiểu 48px; bấm hàng là vào trang chính của vai trò. Form mật khẩu giữ nguyên. |
| Q5 | Hiện mọi tài khoản đang hoạt động trừ quản trị; công nhân xếp cuối. |
| Q6 | Không thêm dải báo demo; dùng đăng xuất sẵn có; nhật ký ghi theo tài khoản được chọn. |
| Q7 | Công tắc "Cho phép đăng nhập nhanh" trong màn "Người dùng & quyền", chỉ quản trị thấy và đổi được, hiệu lực ngay. Cần bảng cài đặt mới (migration chỉ thêm bảng, bật RLS). Chưa có hàng nghĩa là bật. Khi tắt: nút không hiện và máy chủ từ chối. |
| Q8 | Lô dừng ở code, test, tài liệu trên nhánh làm việc. Áp migration lên Supabase và push `main` xin phép người dùng riêng sau. |

Rủi ro người dùng đã chấp nhận: khi công tắc bật, ai có đường link đều vào được mọi tài khoản không phải quản trị và sửa được dữ liệu mẫu. Thông tin cơ sở (dữ liệu thật duy nhất) chỉ quản trị sửa được. Trước khi nhập dữ liệu thật phải tắt công tắc.

## Tài liệu đã viết và đã được duyệt

- Spec: `spec.md` cùng thư mục (người dùng duyệt 2026-12-02).
- Ticket, trong `issues/` (người dùng duyệt cách chia 3 ticket):

| # | Ticket | Bị chặn bởi | Trạng thái |
|---|---|---|---|
| 01 | Công tắc "Cho phép đăng nhập nhanh" | Không | ready-for-agent |
| 02 | Đăng nhập nhanh từ danh sách tài khoản | 01 | ready-for-agent |
| 03 | Kiểm giao diện đăng nhập nhanh trên trình duyệt | 01, 02 | can-nguoi (làm trong phiên sau khi 01, 02 gộp; người dùng duyệt ảnh chụp) |

Công cụ kiểm lô của gói ticket-flow báo lô hợp lệ.

## Chạy lô: đã tới đâu

Người dùng duyệt chạy lô, rồi yêu cầu tạm dừng ngay ở bước chuẩn bị.

Đã làm:
- Ghi mốc bắt đầu lô (`issues/moc-lo.json`, epoch 1796199255).
- Tạo nhánh lô `lo/dang-nhap-nhanh` từ `chore/vercel-framework` (commit `50e5743`).
- Tạo worktree lô ở `../erp-dacloc-worktrees/dang-nhap-nhanh/lo`.

Chưa làm:
- Dựng thư mục phụ thuộc cho worktree lô (worktree chưa có `node_modules`).
- Kiểm nhánh đích xanh (`npm test` trong worktree lô) trước khi giao ticket.
- Giao ticket 01, rồi 02; lượt kiểm đầy đủ sau gộp; ticket 03.

Chưa có agent nào được giao, chưa ticket nào đổi trạng thái. Nhánh đích và checkout chính chưa bị đụng. Chưa commit, chưa push, chưa áp migration.

Mốc tạm dừng: epoch 1796199264. Khi chạy lại giữ mốc bắt đầu cũ, nên tổng thời gian lô sẽ gồm cả khoảng tạm dừng.

## Cách làm tiếp

Chạy `/ticket-flow:begin .scratch/dang-nhap-nhanh/issues`. Nhánh lô và worktree lô đã có nên lệnh dùng tiếp, không tạo lại.

Sau khi lô xong, các việc cần người dùng cho phép từng việc: gộp nhánh lô vào `chore/vercel-framework`, áp migration bảng cài đặt lên Supabase (trước), push `main` để lên `erp-dacloc.vercel.app` (sau).

## Ghi chú kỹ thuật cho phiên sau

- Repo có hook commit ở `.githooks/pre-commit` (kiểm tài liệu ghép cùng commit, secret, kỷ luật build). Không bỏ qua hook.
- Bản đồ hệ thống `docs/app-map` không có danh sách tên vùng; tên vùng chạm trong ticket do phiên này tự đặt và dùng nhất quán.
- Kịch bản E2E của ticket 02 được viết nhưng không thuộc cổng kiểm (cần build và mật khẩu seed); chạy thật ở ticket 03.
