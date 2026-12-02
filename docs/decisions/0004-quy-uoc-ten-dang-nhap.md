# ADR 0004 — Quy ước tên đăng nhập: chữ thường, dạng `chức vụ_phòng ban_stt`

> Load khi: tạo tài khoản, đổi cách đăng nhập, thêm chức vụ hoặc phòng ban mới vào quy ước, hoặc import người dùng hàng loạt.
covers: src/server/auth.ts, src/server/account-labels.ts, src/server/catalog.ts, src/app/actions.ts, src/app/dang-nhap
last_verified: 2026-12-02
ttl_days: 180

## Bối cảnh
Tên đăng nhập (cột `emp_code`, hiển thị là "Mã nhân viên") trước đây tự đổi sang CHỮ HOA khi tạo tài khoản và khi đăng nhập (`AD01`, `TT01`, `CN001`…). Đắc Lộc muốn tên đăng nhập viết thường và có quy ước đặt tên thống nhất theo vị trí công việc, ví dụ `chức vụ_phòng ban_stt`. Nhập liệu chủ yếu trên điện thoại (công nhân tại bể) và gõ lại từ Zalo/giấy, nên tên phải ngắn, không dấu, không phân biệt hoa thường khi gõ.

## Quyết định
| Vùng | Chọn | Lý do |
|---|---|---|
| Cú pháp | `<chucvu>_<phongban>_<stt>`, ví dụ `tp_rnd_01` (trưởng phòng R&D, tài khoản số 01) | đọc tên biết ngay vị trí; xếp theo chữ cái thì gom theo chức vụ rồi phòng ban |
| Ký tự | chỉ `a–z`, `0–9`, dấu gạch dưới `_`; không dấu tiếng Việt, không khoảng trắng; tối đa 20 ký tự (giới hạn sẵn của hệ thống) | gõ được trên mọi bàn phím, không nhầm `l/1`, `O/0` ở chữ hoa |
| Chữ thường | hệ thống luôn LƯU chữ thường; đăng nhập KHÔNG phân biệt hoa thường; bỏ khoảng trắng hai đầu | điện thoại tự viết hoa chữ đầu không làm sai tên; tài khoản cũ lưu chữ hoa (`AD01`…) vẫn đăng nhập được, không cần đổi |
| Số thứ tự | 2 chữ số từ `01`, đếm riêng cho từng cặp (chức vụ, phòng ban); quá 99 thì dùng 3 chữ số | tên không đổi theo người |
| Gắn với vị trí, không gắn người | tên đăng nhập chỉ vị trí công việc; đổi người giữ vị trí thì đổi họ tên và mật khẩu của tài khoản, không đổi tên đăng nhập | tránh tên theo người (`nguyenvana`) phải đổi khi nghỉ việc và dễ trùng |
| Vai trò tách riêng | chức vụ trong tên KHÔNG quyết định quyền; quyền do vai trò (`role`) gán ở "Người dùng & quyền" (ba-spec R15) | chức vụ là khái niệm nhân sự, vai trò là khái niệm hệ thống; nhiều chức vụ có thể cùng một vai trò |

Bảng viết tắt (mở rộng khi cần, mỗi mã một nghĩa):

| Chức vụ | Mã | Phòng ban / đơn vị | Mã |
|---|---|---|---|
| Giám đốc | `gd` | Ban giám đốc | `bgd` |
| Phó giám đốc | `pgd` | R&D | `rnd` |
| Trưởng phòng | `tp` | Kỹ thuật | `kt` |
| Phó phòng | `pp` | An toàn sinh học | `atsh` |
| Phụ trách | `pt` | Xét nghiệm | `xn` |
| Thủ kho | `tk` | Kho vật tư | `kho` |
| Kỹ thuật viên | `ktv` | Quản trị hệ thống | `it` |
| Trưởng trại | `tt` | Sản xuất | `sx` |
| Công nhân | `cn` | Trại cụ thể: mã trại viết thường (`tg1`, `bm1`) | |
| Nhân viên | `nv` | | |
| Quản trị | `qt` | | |

Áp dụng cho các tài khoản phòng ban đã tạo:

| Vị trí | Tên đăng nhập | Vai trò |
|---|---|---|
| Quản trị hệ thống | `qt_it_01` | admin |
| Giám đốc (Ban giám đốc) | `gd_bgd_01` | director |
| Trưởng phòng R&D | `tp_rnd_01` | rnd |
| Trưởng phòng Kỹ thuật | `tp_kt_01` | technical |
| Phụ trách an toàn sinh học | `pt_atsh_01` | biosecurity |
| Kỹ thuật viên xét nghiệm | `ktv_xn_01` | lab |
| Thủ kho | `tk_kho_01` | storekeeper |

Bảng viết tắt này còn dùng để HIỂN THỊ chức vụ và phòng ban của tài khoản trong hộp thoại đăng nhập nhanh (`src/server/account-labels.ts`, ADR 0005); thêm mã mới vào quy ước thì thêm cả nhãn tiếng Việt và tiếng Anh ở đó.

## Phương án đã cân nhắc và loại
- Đặt theo tên người (`nguyenvana`): đổi khi nghỉ việc, trùng tên khá thường gặp, lộ danh tính trong nhật ký.
- Dùng email: công nhân tại bể thường không có email dùng chung; thêm phụ thuộc dịch vụ thư.
- Mã số nhân sự thuần số (`10234`): không đọc ra vị trí, khó nhận ra khi nhập nhầm.

## Hệ quả
- Đổi `verifyLogin` và `createUser` sang chuẩn hoá chữ thường (`normalizeEmpCode`) và so khớp bằng `lower(emp_code)`; khoá đăng nhập sai (5 lần/5 phút) tính theo tên đã chuẩn hoá nên `TP_RND_01` và `tp_rnd_01` dùng chung một bộ đếm; ô nhập tên đăng nhập không tự viết hoa nữa.
- Tài khoản cũ lưu chữ hoa không bị đổi; muốn đổi sang chữ thường thì cập nhật dữ liệu riêng (không làm tự động).
- Kiểm trùng khác hoa/thường chỉ nằm ở `createUser`; ràng buộc duy nhất ở DB vẫn theo đúng chữ. Nợ đã ghi trong code: thêm unique index `lower(emp_code)` ở migration kế tiếp (additive, chạy được khi chưa có hai tên chỉ khác hoa thường).
- Chưa có màn đổi mật khẩu: mật khẩu mặc định dùng chung vẫn là rủi ro đã nêu khi tạo tài khoản phòng ban.
- Doc phải cập nhật cùng code: app-map 02 (form đăng nhập, form người dùng), 05 (đăng nhập và khoá), ba-spec 11 (giả định về tên đăng nhập), `src/server/CLAUDE.md`; test `tests/login-username.test.ts`.

**Last Updated**: 2026-12-02
