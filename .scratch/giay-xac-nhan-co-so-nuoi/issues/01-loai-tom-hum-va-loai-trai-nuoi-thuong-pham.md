# 01: Loài tôm hùm bông, tôm hùm xanh và loại trại "nuôi thương phẩm"

**What to build:** Danh mục loài có thêm tôm hùm bông (mã danh mục II17, *Panulirus ornatus*) và tôm hùm xanh (mã danh mục II23, *Panulirus versicolor*) là hai loài riêng; mỗi loài có mã danh mục và tên khoa học, dùng lại chuỗi giai đoạn và ngưỡng giả định của mục "Tôm hùm" chung đang có. Mục "Tôm hùm" chung, tôm thẻ, cá chẽm giữ nguyên. Người quản trị tạo được trại thuộc loại mới "nuôi thương phẩm"; hai loại trại cũ không đổi. Tài liệu dự án (ba-spec, tài liệu nghiên cứu discovery) được sửa để ghi "3 trại bố mẹ + 11 trại giống" là số liệu công khai chưa được Đắc Lộc xác nhận, và ghi nguồn mã danh mục là "Phụ lục IV Thông tư 16/2026/TT-BNNMT" kèm ghi chú bản đã đọc chưa có số và ngày ban hành.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** None (can start immediately)

**Status:** dat

- [x] Sau khi nạp danh mục chuẩn vào cơ sở dữ liệu thử, có đúng một loài mang mã danh mục II17 tên "Tôm hùm bông" và đúng một loài mang mã danh mục II23 tên "Tôm hùm xanh", mỗi loài có tên khoa học đúng và có ít nhất một giai đoạn.
- [x] Hai loài không được trùng mã danh mục: thêm loài thứ hai với mã danh mục đã có bị từ chối.
- [x] Quản trị tạo được trại loại "nuôi thương phẩm"; trại loại "bố mẹ" và "giống" vẫn tạo được như trước.
- [x] Các loài có sẵn (tôm thẻ, cá chẽm, tôm hùm chung) vẫn tồn tại với mã cũ và toàn bộ test hiện có vẫn qua.
- [x] Nhãn loại trại mới có cả tiếng Việt và tiếng Anh trong từ điển giao diện.

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 0
- Kết quả test: npx vitest run: 11 file, 69 test xanh; npm run lint không lỗi (theo báo cáo agent)
- Nhận xét review: ĐẠT; ghi chú: option form Thêm trại viết cứng tiếng Việt (đúng pattern hiện có); DB đang chạy sẽ không có II17/II23 vì seedCatalog chỉ chạy trên DB trống; test trùng mã dùng rejects.toThrow chung chung
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/01 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 192, test 0, review 79, gộp 0, sửa lại 0, tổng 271
- Các lần trượt: không có
- Chờ và tạm dừng (giây): chờ 15, tạm dừng 0
- Sự cố treo: 0 lần, tổng 0 giây
- Được kiểm bằng: review độc lập ĐẠT; agent chạy cả bộ Vitest 69 test xanh và lint; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp
