# ADR 0007 — Giao diện văn phòng theo sdvico-platform

> Load khi: đổi khung menu, trang danh sách, form nhập liệu, hộp thoại, bản điện thoại/máy tính bảng của vùng văn phòng, hoặc trang đăng nhập.
covers: src/app/(office), src/app/dang-nhap, src/app/globals.css, src/components/shell, src/components/ui, themes/dacloc
last_verified: 2026-12-25
ttl_days: 180

## Bối cảnh
Đắc Lộc ERP và sdvico-platform cùng dùng Astryx nhưng khác bố cục, cách lọc danh sách và cách nhập liệu. Yêu cầu: hai hệ thống dùng giống nhau, cả trên điện thoại và máy tính bảng.

## Quyết định
| Vùng | Chọn |
|---|---|
| Nhận diện | Giữ màu xanh `#108040` và logo Đắc Lộc; bố cục, phông Plus Jakarta Sans, góc bo và cách thao tác theo sdvico-platform |
| Ba cỡ màn | Điện thoại < 640px: tiêu đề lớn, dòng nhóm kiểu iOS, thanh tab nổi + trang "Thêm". Máy tính bảng 640–1279px: vùng chạm 44px, dưới 1000px menu là dải biểu tượng, mở ngăn menu đầy đủ. Máy tính: menu đầy đủ, ẩn/mở bằng nút ☰ |
| Danh sách | `SearchTable`: ô tìm + ô lọc tròn, cột STT, sắp xếp ở tiêu đề, 20 dòng một trang, chân "Đang xem…". Bảng lớn (lô, đàn, xét nghiệm) tìm/lọc/sắp xếp ở máy chủ qua địa chỉ `q`, `trang`, `sap=<cột>:asc\|desc` |
| Form ngắn | Hộp thoại giữa màn 640px, hai cột, nút dính đáy; điện thoại phủ kín màn, nút lên thanh trên |
| Form nhiều dòng | Trang riêng (`/kho/nhap/moi`) và lưới kiểu bảng tính `bang luoi`: Tab sang ô, Enter xuống dòng, Esc trả giá trị cũ; điện thoại thành thẻ từng dòng, nhãn lấy từ `data-nhan` |
| Báo lỗi | Góc trên bên phải, nổi trên cả hộp thoại: một thông báo nêu tên từng ô sai; ô sai viền đỏ, không có câu lỗi chen vào form (đổi ngày 25/12/2026 theo yêu cầu người dùng); dấu `*` và "Tùy chọn" tự suy từ `required` |

## Hệ quả
- `ui/data-table.tsx` bỏ, mọi danh sách dùng `SearchTable`.
- Lớp CSS của khung mới nằm trong `globals.css` `@layer components`; luật phải thắng Astryx hoặc lớp tiện ích Tailwind thì để ngoài layer.
- `/hien-truong` không đổi (ADR 0006 vẫn đúng).
