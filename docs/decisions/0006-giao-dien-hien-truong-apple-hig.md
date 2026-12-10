# ADR 0006 — Giao diện hiện trường theo Apple HIG

> Load khi: đổi giao diện vùng `/hien-truong` hoặc bản điện thoại của trang đăng nhập, đổi màu/biến của bảng kiểu hiện trường, thêm thành phần `field/*`.
covers: src/app/hien-truong, src/components/field, src/lib/field
last_verified: 2026-12-10
ttl_days: 180

## Bối cảnh
PWA hiện trường dùng token Astryx qua Tailwind, nhìn như bản thu nhỏ của giao diện văn phòng. Công nhân đứng ngoài trời, tay ướt, dùng chủ yếu iPhone; mockup điện thoại theo skill `apple-design` (Apple HIG) đã được duyệt (`.scratch/mobile-apple-design/mockups`). ADR 0003 vẫn đúng: vùng hiện trường không import component Astryx (giữ JS dưới mức tăng 30%) và không thêm thư viện.

## Quyết định
| Vùng | Chọn | Lý do |
|---|---|---|
| Chuẩn tham chiếu | Apple HIG qua skill `apple-design`; mockup đã duyệt là đích bố cục | một chuẩn duy nhất cho mọi màn điện thoại |
| Hai lớp | Lớp nội dung nền đặc (nền xám nhóm, nhóm danh sách bo 22, biển mã bể, viên trạng thái); lớp chức năng dạng kính (thanh tab nổi 5 ô, nút quay lại, viên đồng bộ, thông báo nổi, nút đèn, tấm trượt) | kính chỉ ở điều khiển nổi để chữ nội dung luôn trên nền đặc |
| Bảng kiểu riêng | `src/app/hien-truong/field.css`: lớp `hf-*`, biến màu `--hf-*` (nền, nhóm, chữ chính/phụ, đường kẻ, nền nút, nhấn, đỏ, cam, xanh dương, kính) mỗi biến có giá trị sáng và tối; chỉ nạp ở layout hiện trường (và trang đăng nhập ở ticket sau); đặt trong `@layer components` để tiện ích Tailwind vẫn ghi đè được | không đụng lớp của Tailwind/Astryx; văn phòng không đổi |
| Bảng biến màu riêng | Không dùng token Astryx cho khung mới; bản tối theo thuộc tính `data-theme` trên `<html>` khi đã chọn, không đặt thì theo máy (`prefers-color-scheme`). Hai khối tối giữ cùng giá trị | cùng cơ chế sáng/tối ứng dụng đang dùng |
| Tương phản | `tests/field-contrast.test.ts` đọc biến từ `field.css`, trộn lớp trong suốt rồi tính WCAG cho danh sách cặp chữ/nền (theo mockup); mọi cặp ≥ 4,5:1 ở sáng và tối | lần sửa màu sau không làm chữ khó đọc |
| Giảm trong suốt, giảm chuyển động | `prefers-reduced-transparency` đổi kính thành nền đặc; `prefers-reduced-motion` tắt nhấp nháy khung xương và vòng quay | HIG, người dùng nhạy cảm |

## Ba ngoại lệ so với skill `apple-design` (người dùng đã chốt)
1. **Lựa chọn giao diện trong ứng dụng** (Theo máy / Sáng / Tối ở màn Tôi): skill chỉ theo máy; Đắc Lộc cần đổi tay vì máy dùng chung, ngoài nắng.
2. **Cỡ chạm lớn**: nút chính 56, nút phụ 48, số nhập 22 (skill: 44 và 17); công nhân tay ướt/đeo găng, chữ thân hiện trường 17.
3. **Màu nhấn xanh Đắc Lộc** `#108040` (sáng) thay cho xanh hệ thống: nhận diện thương hiệu; chữ nhấn dùng `#0c6c35` để đủ tương phản.

## Hệ quả
- Thành phần `field/*` đổi dáng tại chỗ, không tạo bộ thứ hai; thêm `FieldPlate`, `FieldGroup`/`FieldRow`, `FieldBanner`, kiểu nút nhuộm nhẹ và xám.
- Logic thuần tách ra `src/lib/field/` (`activeTab`, `syncLabel`) để test được.
- Mỗi màn đổi nội dung ở ticket riêng của lô `mobile-apple-design`; khung mới bọc các màn cũ vẫn chạy.
