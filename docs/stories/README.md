# Stories — MVP Sản xuất + Kho

> Load khi: chọn việc tiếp theo, đánh dấu story xong. Nguồn: [ba-spec 11](../app-map/11-ba-spec-mvp-san-xuat-kho.md), [design-spec 12](../app-map/12-design-spec-mvp-san-xuat-kho.md), [ADR 0001](../decisions/0001-stack-va-kien-truc.md).

| ID | Epic / Story | NV · AC | Trạng thái |
|---|---|---|---|
| E0-01 | Nền: Next.js, Tailwind token, i18n, shell văn phòng + hiện trường | — · AC-20 | done |
| E0-02 | Schema DB + migration + RLS + seed mẫu | NV0 | done |
| E0-03 | Đăng nhập mã NV, phiên, phân quyền role × trại | NV0 · AC-8 | done |
| E1-01 | Danh mục & import Excel/CSV (S15), người dùng & quyền (S16) | NV0 · AC-1 | done |
| E1-02 | Đàn bố mẹ + xét nghiệm đầu vào (S4) | NV1 · AC-2, AC-3 | done |
| E1-03 | Mẻ đẻ + mở lô ương (S5, S6) | NV2, NV3 · AC-4, AC-5 | done |
| E1-04 | Nhật ký bể + ngưỡng + cảnh báo (M1–M3, API sync) | NV4 · AC-6, AC-8, AC-9 | done |
| E1-05 | Xét nghiệm lô (S8, S9) + sự cố (S7) + leo thang | NV5, NV7 · AC-10, AC-11 | done |
| E1-06 | Thu hoạch → lô thành phẩm QR, truy xuất (S3, S14, M5) | NV6, NV13 · AC-12..14 | done |
| E2-01 | Phiếu nhập kho (S11), tồn kho (S10) | NV8 · AC-15 | done |
| E2-02 | Yêu cầu & cấp phát FEFO (S12) | NV9 · AC-16 | done |
| E2-03 | Trừ kho tiêu hao idempotent + âm kho | NV10 · AC-7, AC-17 | done |
| E2-04 | Kiểm kê (S13) | NV11 · AC-18 | done |
| E3-01 | Kế hoạch sản xuất (S17) | NV14 · AC-21 | done |
| E3-02 | Việc hằng ngày tự sinh + đột xuất | NV15 · AC-23, AC-24 | done |
| E3-03 | Tổng quan BGĐ (S1), Trại (S2) | NV12 · AC-19, AC-22 | done |
| E3-04 | PWA offline outbox, cài đặt app | NV4 · AC-6 | done |
| E4-01 | E2E, lint, doc sync, deploy Vercel | — | done |
| E5-01 | Nền Khai báo: vai trò R&D/Kỹ thuật/ATSH, quyền theo nhóm, menu "Khai báo", trang Tổng quan (checklist) | NV0 · AC-28, AC-37 | in-progress (khung xong; AC-28 thao tác sửa bể/ngưỡng ở E5-02/E5-04, AC-37 mục Cơ sở ở E5-02) |
| E5-02 | Cơ sở, Khu–ao–bể (loại, đo đạc, hệ thống nuôi, khu), Kho, Đơn vị tính + import bể/ao/khu | NV0a · AC-1, AC-25, AC-26, AC-27 | in-progress (đã xong: loài II17/II23 + loại trại nuôi thương phẩm, Cơ sở + nhật ký thay đổi `audit_log` + trại gắn cơ sở ở tầng nghiệp vụ, bể có diện tích/địa chỉ/tên trên giấy + thể tích tuỳ chọn + import nhận diện tích, nạp Giấy xác nhận + danh sách bể ở tầng nghiệp vụ (AC-53, AC-54; bảng giấy 0006), trang Cơ sở hiện giấy xác nhận + bảng bể theo trại + nạp giấy từ tệp CSV và mã số nhận diện ở thẻ bể/chi tiết lô (AC-57, AC-58; thao tác thay giấy ở ticket khác), mở lô chặn sai đối tượng đăng ký + cảnh báo bể thiếu mã số; còn lại: Khu–ao–bể, Kho, Đơn vị tính, import) |
| E5-03 | Vật tư đầy đủ, Nhà cung cấp, Định mức + import vật tư/NCC/tồn đầu kỳ | NV0c · AC-26, AC-27 | todo |
| E5-04 | Loài & giai đoạn (sửa được, loài mẫu mới), Chỉ tiêu & tần suất đo, Ngưỡng | NV0b · AC-35, AC-36 | todo |
| E5-05 | Phiên bản + duyệt khai báo (khung) và Quy trình sản xuất có điểm kiểm soát | NV0e, NV0b · AC-29, AC-33, AC-34 | todo |
| E5-06 | ATSH: Bệnh & xét nghiệm, Khu sạch–bẩn, Khử trùng & vệ sinh bể + 3 ca chặn thật | NV0d · AC-30, AC-31, AC-32 | todo |
| E5-07 | Ca/tổ, Lịch mẫu, Thiết bị + import thiết bị | NV0a, NV0b, NV0d · AC-26 | todo |
| E5-08 | Phòng ban & chức vụ, Nhân viên (tài khoản gắn nhân viên), Khai báo nghiệp vụ: cấp duyệt, người thay, điều kiện, đánh số | NV0f · AC-41, AC-49..52 | todo |
| E6-01 | Lệnh sản xuất: tạo tự động từ kế hoạch, duyệt theo nghiệp vụ, yêu cầu cấp theo định mức, sinh việc, hoàn thành/huỷ/sửa | NV16 · AC-38..40, AC-42..48 | todo |

Trạng thái E0–E4 đối chiếu code ngày 2026-11-19: MVP ở commit `6d0382d`, UI Astryx ở PR #1–#2, deploy Vercel ở PR #3–#4; test Vitest/Playwright có tham chiếu AC-1..AC-24. E5, E6 chưa có bảng nào trong `src/lib/db/schema.ts`.

Thứ tự: E0 → E1-01..04 (tracer bullet: đăng nhập → mở lô → ghi nhật ký) → còn lại.

E5 (Khai báo, [research 03](../research/03-trang-khai-bao.md), [ADR 0002](../decisions/0002-khai-bao-quyen-phien-ban.md)): E5-01 → E5-08 → E5-02/03/04 → E5-05 → E6-01 → E5-06 → E5-07. Đợt 1 cho luồng demo = E5-01..05, E5-08, E6-01; đợt 2 = E5-06; đợt 3 = E5-07. E5-05 dùng cơ chế duyệt của E5-08.
