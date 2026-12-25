# src/server — nghiệp vụ

> Load khi: sửa/thêm quy tắc nghiệp vụ, phân quyền, kho, kế hoạch, cảnh báo.

Hàm thuần nhận `db: DB` (postgres-js ở prod, PGlite ở test) + `actor: Actor`. Không import `next/*`. Ném `AppError(code)`; route bọc bằng `run()` (src/lib/action.ts) để ra thông báo tiếng Việt.

| File | Việc | NV / AC |
|---|---|---|
| access.ts | loadActor, assertRole, assertFarm, assertCanLogTank (R1) | AC-8 |
| auth.ts | bcrypt, phiên JWT HS256 cookie; `normalizeEmpCode` (tên đăng nhập chữ thường), `verifyLogin` không phân biệt hoa thường (ADR 0004); `listQuickLoginAccounts` (không quản trị, không khoá, không cột mật khẩu, rỗng khi công tắc tắt, xếp nhóm phòng ban → Khác → công nhân) `quickLoginPageState` (cho trang đăng nhập: lỗi đọc cờ/nạp danh sách → cờ tắt + rỗng + log, ticket 04) và `quickLoginUser` (công tắc → tồn tại → hoạt động → không quản trị; mọi lỗi `forbidden` cùng `QUICK_LOGIN_DENIED`; ADR 0005) | AC-8 |
| account-labels.ts | `deriveAccountLabels`: chức vụ + phòng ban suy từ tên đăng nhập theo bảng viết tắt ADR 0004 (`POSITION_CODES`, `DEPARTMENT_CODES` — nguồn duy nhất, nhãn vi/en; mã trại của công nhân/trưởng trại → "Sản xuất" + mã hoa; không khớp → nhãn vai trò, phòng ban trống) | Đăng nhập nhanh · ticket 02 |
| alerts.ts | raiseAlert (dedupe + thông báo theo role×trại), ackAlert, runEscalation 2h | AC-9, AC-10 |
| production.ts | bố mẹ, xét nghiệm, mẻ đẻ, mở lô, giai đoạn, thu hoạch QR, sự cố, truy xuất | NV1–NV7, NV13 · AC-2..5, 11..14 |
| logs.ts | syncLogs idempotent theo UUID, ngưỡng nước, hao hụt, trừ kho | NV4 · AC-6..9 |
| inventory.ts | phiếu nhập, yêu cầu/cấp phát FEFO, tiêu hao (ref_key), kiểm kê 2% | NV8–NV11 · AC-7, 15..18 |
| planning.ts | kế hoạch + duyệt, tổng quan/xếp hạng, sinh việc hằng ngày, việc đột xuất | NV12, NV14, NV15 · AC-19, 21..24 |
| declarations.ts | ma trận 21 trang khai báo × phòng soạn (R15), assertCanEditDeclaration, declarationCompleteness | NV0 · AC-28, AC-37 |
| declare/ | khung chung của mọi trang khai báo (ADR 0008): `defs.ts` danh mục + ô nhập + luật kiểm, `service.ts` đọc/ghi/ngừng/xoá/gửi duyệt/áp bản duyệt, `effects.ts` luật đang áp cho một lô (R13), `fields.ts` kiểm ô nhập, `lookups.ts` danh sách chọn, `import-columns.ts` cột tệp nạp | NV0a–NV0f · AC-25..37, 41, 49..52 |
| approvals.ts · queries-approvals.ts | duyệt nhiều cấp dùng chung (khai báo, kế hoạch, kiểm kê), đánh số chứng từ; hộp Chờ duyệt | NV0f · R21–R23 |
| sites.ts | khai báo/sửa Cơ sở (admin, qua `assertCanEditDeclaration`), listSites kèm trại, setFarmSite; mỗi thay đổi ghi nhật ký | NV0a · AC-37 |
| certificates.ts | `importCertificate`: nạp Giấy xác nhận + dòng bể (admin qua `assertCanEditDeclaration("sites")`), tạo trại nuôi thương phẩm/bể, suy đối tượng đăng ký từ đoạn 5 mã số, lỗi theo dòng, một transaction; tuỳ chọn `replacesCertId` thay giấy cũ (có bất kỳ dòng lỗi thì từ chối toàn bộ, không ghi gì; cũ → superseded, bể thiếu bị gỡ mã số/đối tượng/giấy, bể chung theo giấy mới); đường duy nhất ghi `ident_code`/`registered_species_id`/`cert_id` | NV0a · AC-53..56 |
| certificate-file.ts | `parseCertificateCsv` (CSV UTF-8 → `CertTankRow[]`, thiếu cột bắt buộc/rỗng → `invalid_input`), `CERT_REASON_KEYS` (mỗi `CertRowReason` một khoá chữ vi/en, kiểu `Record` buộc đủ khoá), giới hạn kích thước/số dòng | NV0a · AC-58 |
| queries-certificates.ts | `certificateViews`/`certificateView`: giấy của cơ sở + trại/bể của giấy hiệu lực (tổng số bể, tổng diện tích, tên loài đăng ký), ba truy vấn cố định, mọi vai trò đọc được | NV0a · AC-57 |
| settings.ts | cài đặt hệ thống khoá–giá trị: `isQuickLoginEnabled` (không cần đăng nhập; chưa có hàng = BẬT), `setQuickLoginEnabled` (chỉ admin, ghi `audit_log` entity `system_setting` trước/sau cùng transaction; đặt lại đúng giá trị cũ thì không ghi) | Đăng nhập nhanh · ticket 01 |
| audit.ts | `writeAudit` (ai, hành động, đối tượng, trước/sau) + `auditTrail`; dùng chung cho mọi khai báo (ADR 0002) | NV0 |
| catalog.ts | import CSV bể/vật tư, trại, người dùng & quyền | NV0 · AC-1 |
| catalog-seed.ts | loài, giai đoạn, ngưỡng, vật tư chuẩn ngành (test + seed) | — |
| queries.ts | truy vấn đọc cho tổng quan (cảnh báo, sản lượng tuần, tồn thấp) | NV12 |
| queries-*.ts | truy vấn đọc theo vùng màn hình | — |
| errors.ts · types.ts · util.ts | mã lỗi, Actor/Role, mã chứng từ & ngày | — |

Quy tắc: thao tác ghi nhiều bảng → `db.transaction`; kho chỉ thay đổi qua `stock_tx` (R8).
