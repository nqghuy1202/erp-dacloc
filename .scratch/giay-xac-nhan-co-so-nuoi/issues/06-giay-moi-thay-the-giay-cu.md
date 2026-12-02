# 06: Giấy mới thay thế giấy cũ

**What to build:** Khi quản trị nạp một giấy xác nhận mới và khai nó thay thế một giấy đang hiệu lực của cùng cơ sở, giấy cũ chuyển sang "đã bị thay thế" và vẫn tra cứu được, giấy mới là giấy hiệu lực. Bể có trong giấy mới mang mã số nhận diện theo giấy mới. Bể thuộc giấy cũ mà không có trong giấy mới bị gỡ mã số nhận diện và đối tượng đăng ký, nhưng bể và lịch sử của nó vẫn còn. Toàn bộ là một thao tác trọn vẹn: lỗi giữa chừng thì không có gì thay đổi.

Spec: `spec.md` cùng thư mục tính năng. Schema chỉ thay đổi theo hướng thêm (bảng mới bật RLS, cột cho phép trống, giá trị enum mới) và có cách quay lui; logic nghiệp vụ ở tầng nghiệp vụ, test chạy trên cơ sở dữ liệu thử trong bộ nhớ, không dùng mạng hay giờ hệ thống.

**Blocked by:** 04

**Status:** dat

- [x] Nạp giấy B khai thay thế giấy A: giấy A có trạng thái "đã bị thay thế", giấy B có trạng thái "hiệu lực" và ghi nhận giấy nó thay thế là A.
- [x] Bể có trong A nhưng không có trong B không còn mã số nhận diện và đối tượng đăng ký; bể vẫn tồn tại.
- [x] Bể có trong cả A và B mang mã số nhận diện, diện tích theo B và trỏ tới giấy B.
- [x] Khai thay thế một giấy không tồn tại, đã bị thay thế, hoặc thuộc cơ sở khác bị từ chối và không dữ liệu nào đổi (giấy cũ vẫn hiệu lực, bể giữ nguyên mã số).

**Tài liệu:** với mỗi tệp code sửa, tìm doc trong `docs/app-map/` có trường `covers:` chứa đường dẫn tệp đó, đối chiếu bảng "Doc + Test sync" trong CLAUDE.md gốc và CLAUDE.md của module, rồi cập nhật trong cùng commit. Hành vi mới phải được bổ sung vào ba-spec cùng commit.

**Hook commit:** không sửa hook commit và không bỏ qua hook (không dùng `--no-verify`, không đặt biến môi trường tắt hook).

## Kết quả

- Trạng thái: dat
- Số lần sửa đã dùng: 1
- Kết quả test: npx vitest run tests/certificate-replace.test.ts tests/certificates.test.ts tests/smoke.test.ts tests/sites.test.ts: 41 test xanh; tsc --noEmit không lỗi (theo báo cáo agent); review chạy lại certificate-replace và certificates trên bản sao: 34/34 xanh
- Nhận xét review: ĐẠT (lượt 2); ghi chú: khai thay thế mà có dòng lỗi trả errors với saved 0 và certId null, không ném lỗi, nên giao diện ticket 07 phải nói rõ toàn bộ thao tác bị từ chối chứ không phải lưu một phần; bể không có dòng nào trong giấy mới vẫn bị gỡ mã số (đúng spec) nhưng kết quả chỉ có số unlinkedTanks trong audit, chưa trả danh sách bể bị gỡ (nên bổ sung ở ticket sau); lượt review 2 và tạm dừng ghi nhận gồm khoảng gián đoạn máy/mạng ước lượng 12568 giây (lỗi API ENOTFOUND, không do người dùng yêu cầu, ghi vào tạm dừng để không tính thành thời gian làm); dòng re-verified trong ba-spec thêm bằng echo thay vì Edit (nhận xét)
- Model: thực hiện claude-sonnet-5-5; review claude-sonnet-5-5
- Nhánh: ticket/giay-xac-nhan-co-so-nuoi/06 → lo/giay-xac-nhan-co-so-nuoi
- Thời gian (giây): thực hiện 163, test 0, review 144, gộp 0, sửa lại 97, tổng 404
- Các lần trượt: review
- Chờ và tạm dừng (giây): chờ 142, tạm dừng 12568
- Sự cố treo: 0 lần, tổng 0 giây
- Được kiểm bằng: review độc lập ĐẠT ở lượt 2 (lượt 1 TRƯỢT vì dòng lỗi trong giấy mới làm bể mất mã số thầm lặng; đã sửa thành từ chối toàn bộ khi khai thay thế có dòng lỗi và review tái hiện lại ca lỗi); agent chạy test liên quan và tsc; commit qua hook; lượt kiểm đầy đủ chạy sau đợt gộp
