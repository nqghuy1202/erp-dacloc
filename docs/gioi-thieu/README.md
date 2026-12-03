# Tài liệu giới thiệu hệ thống ERP Đắc Lộc

Tệp PDF giới thiệu hệ thống với ban lãnh đạo Đắc Lộc (A4 dọc, 11 trang, tiếng Việt). Spec: `.scratch/gioi-thieu-he-thong/spec.md`.

| Tệp | Là gì |
|---|---|
| `gioi-thieu-he-thong.html` | Nguồn: mỗi khối `.trang` là một trang A4, sửa chữ ở đây |
| `dung-pdf.mjs` | Lệnh dựng PDF bằng Chromium của Playwright đã cài sẵn; báo lỗi nếu nội dung tràn trang |
| `gioi-thieu-he-thong-erp-dac-loc.pdf` | Tệp dựng ra để gửi |
| `dung-pptx.mjs` | Lệnh dựng bản trình chiếu PowerPoint (16:9, 12 slide, có ghi chú người nói) |
| `gioi-thieu-he-thong-erp-dac-loc.pptx` | Bản trình chiếu dựng ra; chữ sửa được trong PowerPoint |
| `anh/` | Hai logo và sáu ảnh chụp màn hình |

Dựng lại (chạy ở gốc repo):

```bash
node docs/gioi-thieu/dung-pdf.mjs
```

Dựng lại bản PowerPoint: thư viện `pptxgenjs` không nằm trong dependency của dự án, cài một lần ở thư mục ngoài repo rồi trỏ `PPTX_LIB` vào đó (chạy ở gốc repo):

```bash
mkdir -p ~/pptx-lib && cd ~/pptx-lib && npm init -y && npm install pptxgenjs
```

```bash
PPTX_LIB=~/pptx-lib node docs/gioi-thieu/dung-pptx.mjs
```

Ghi chú:

- Logo SDVICO tải ngày 2026-12-03 từ `https://sdvico.vn/assets/sdvico-logo-BzmuAKSi.png` (350×350 px), chỉ đủ nét ở cỡ nhỏ.
- Ảnh màn hình chụp từ bản chạy cục bộ với dữ liệu mẫu (seed + giấy xác nhận mẫu), chế độ sáng, tiếng Việt; không chụp từ bản đang phục vụ người dùng.
- Ngày trên bìa (03/12/2026) và số trang ở chân ghi tay trong nguồn; thêm, bớt trang thì sửa lại số trang.
- Nội dung chỉ mô tả chức năng đã có trong hệ thống. Không nêu hiện trạng triển khai, bước tiếp theo, giá, thời hạn, Vietsun, đăng nhập nhanh.
- Bản PowerPoint rút gọn từ tệp PDF, không thêm ý mới; câu chi tiết nằm ở ghi chú người nói. Mới kiểm bằng LibreOffice (chuyển sang ảnh từng slide); mở bằng Microsoft PowerPoint có thể lệch nhẹ phông và xuống dòng. Sửa chữ trực tiếp trong tệp `.pptx` thì lần dựng lại sau sẽ ghi đè.
