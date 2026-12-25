# ADR 0008 — Khung chung cho trang khai báo, lưu phiên bản và duyệt nhiều cấp

> Load khi: thêm hoặc sửa một danh mục khai báo, đổi luật duyệt, đổi cách ngưỡng/quy trình/bệnh/khu áp cho lô đang nuôi.
covers: src/server/declare, src/server/approvals.ts, src/app/(office)/khai-bao, src/components/declare
last_verified: 2026-12-25
ttl_days: 180

## Bối cảnh
[ADR 0002](0002-khai-bao-quyen-phien-ban.md) chốt 21 trang khai báo, quyền theo phòng ban, bản nháp + duyệt, nhưng để ngỏ cách lưu phiên bản. Hai mươi mấy danh mục có cùng hành vi (thêm, sửa, ngừng, xoá, ghi nhật ký, chờ duyệt), chỉ khác ô nhập và luật kiểm.

## Quyết định
| Vùng | Chọn | Lý do |
|---|---|---|
| Danh mục | Mỗi danh mục là một mục trong `DEFS` (`src/server/declare/defs.ts`): ô nhập, luật kiểm, nơi tham chiếu, có cần duyệt không. `service.ts` ghi, `/khai-bao/[trang]` và `components/declare` tự dựng bảng và form từ đó | thêm ô hoặc danh mục chỉ sửa một chỗ; quyền, nhật ký, duyệt không thể quên ở từng trang |
| Bảng dữ liệu | Mỗi danh mục vẫn một bảng thật, có khoá ngoại; không dùng bảng khoá–giá trị | nghiệp vụ và CSDL kiểm được tham chiếu |
| Phiên bản | Một bảng chung `declaration_revisions` giữ bản trước và bản mới (jsonb). Bảng gốc luôn là bản đang hiệu lực; gửi duyệt không đụng bảng gốc | chưa duyệt thì bản cũ tự nhiên vẫn hiệu lực (R13) |
| Chặt hơn / nới lỏng | Không chép luật vào từng lô. `effects.ts` tính luật của một lô = bản hiện hành cộng phần chặt hơn từng có hiệu lực từ lúc lô mở | bản chặt hơn áp ngay, bản nới chỉ áp lô mở sau, không phải sửa dữ liệu lô |
| Quy trình của lô | Lô giữ `process_id` + `process_version` lúc mở; mọi điểm kiểm soát thêm hay siết ở phiên bản sau vẫn áp, kể cả khi bản sau nữa đã bỏ | AC-34 |
| Duyệt | `approvals` + `approval_steps` dùng chung cho khai báo, kế hoạch, kiểm kê. Các cấp được chụp lại lúc gửi. Chưa khai cấp thì duyệt theo vai trò như trước | R21, R22; đổi cấu hình không đổi chứng từ đang chờ |
| Ai duyệt | Người lập và người gửi không tự duyệt, kể cả quản trị; cấp duyệt chỉ có chính họ thì không gửi được. Quản trị duyệt thay được kế hoạch và kiểm kê khi duyệt theo vai trò; khai báo thì không | R15, R21 |
| Đặt cờ cấm | Có hiệu lực ngay; bỏ cờ cấm phải duyệt | thiên về chặn |
| Đánh số | `doc_counters` theo mẫu đã khai; chưa khai thì giữ mã ngẫu nhiên cũ | R23, không đổi hành vi mặc định |

## Phương án đã bỏ
- Mỗi trang tự viết form, action, service: lặp hơn 20 lần, dễ sót kiểm quyền hoặc nhật ký.
- Cột trạng thái nháp trên từng bảng: mọi truy vấn cũ phải nhớ lọc bản nháp.
- Chép ngưỡng, bệnh vào lô lúc mở: bản chặt hơn phải sửa hàng loạt lô đang nuôi.

## Hệ quả
- Thêm danh mục: thêm bảng (bật RLS) + một mục `DEFS` + test. Cần màn riêng (như Cơ sở, Người dùng) thì dựng route tĩnh, route đó thắng `[trang]`.
- Đổi tên ô của danh mục có duyệt phải tính tới `payload` các bản cũ.
- `species.required_diseases` còn lại làm bản chiếu của bảng `diseases`, chỉ ghi qua khai báo bệnh.
- Định mức vật tư mới lưu, chưa trừ hay gợi ý gì tới khi có Lệnh sản xuất (E6-01).
- Migration `0008_khai_bao_day_du.sql` phải áp trước khi deploy bản code này.

**Last Updated**: 2026-12-25
