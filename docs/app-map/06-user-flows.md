# 06 — User flows

> Load khi: cần đường đi end-to-end qua màn.
covers: src/app
last_verified: 2026-12-25
ttl_days: 90

Flow nghiệp vụ (oracle): [11-ba-spec §5](11-ba-spec-mvp-san-xuat-kho.md). Đường đi qua màn: [12-design-spec §Flows](12-design-spec-mvp-san-xuat-kho.md).

**Khai báo (E5, ADR 0008)**: Tổng quan khai báo → Mở → thêm/sửa → có hiệu lực ngay. Nhóm cần duyệt (ngưỡng, quy trình, bệnh, khu sạch–bẩn, khử trùng, bỏ cờ cấm): sửa → Gửi duyệt → người duyệt nhận thông báo → Chờ duyệt → Duyệt (cấp cuối thì có hiệu lực) hoặc Trả lại kèm lý do → người soạn sửa và gửi lại. Trong lúc chờ, bản cũ vẫn áp dụng.

**Lô theo quy trình**: mở lô → lô nhận quy trình đang dùng của loài → Hoàn tất từng bước ở trang lô (bước có điểm kiểm soát đòi PCR âm tính hoặc số biên bản).

<!-- re-verified: 2026-12-10 23:50 - thêm luồng hết phiên: trang cần đăng nhập → /dang-nhap?phien=het-han → banner; đăng xuất không có cờ; các luồng khác không đổi -->
<!-- re-verified: 2026-12-10 23:30 - chỉ nới vùng chạm nút đóng tấm trượt; luồng không đổi -->
<!-- re-verified: 2026-12-10 23:00 - /dang-nhap thêm bản điện thoại (cùng hai action đăng nhập, cùng luồng đăng nhập và đăng nhập nhanh); thứ tự màn không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 03: chỉ bỏ import Link thừa ở màn Hôm nay; luồng không đổi -->
<!-- re-verified: 2026-12-10 - màn Hôm nay đổi bố cục và cách ghi nhãn Trễ; luồng M1 → M2 và nút Ghi việc kế tiếp không đổi -->
<!-- re-verified: 2026-12-03 06:35 - chỉ chỉnh vùng chạm công tắc và khoảng đệm hộp thoại đăng nhập nhanh; flow, route, nghiệp vụ, AC không đổi -->
<!-- re-verified: 2026-11-13 16:20 - thêm thanh header văn phòng chỉ chạm UI shell; flow, route, nghiệp vụ, AC (kể cả AC-20 chuyển ngôn ngữ giữ số liệu) không đổi -->
<!-- re-verified: 2026-11-15 20:00 - chuyển UI sang Astryx chỉ chạm giao diện; S1 thêm nút đi tới trại chậm nhất, M1 thêm nút ghi việc kế tiếp (lối tắt tới màn đã có); flow, route, nghiệp vụ, AC không đổi -->
<!-- re-verified: 2026-11-15 20:15 - giai đoạn 2 Astryx: thêm bước xác nhận (AlertDialog) trước chốt/huỷ phiếu xét nghiệm, huỷ lô, huỷ mẻ, thu hoạch, chốt phiếu nhập, từ chối yêu cầu — đúng design-spec 12 §3/§4; thứ tự màn, nghiệp vụ, AC không đổi -->
<!-- re-verified: 2026-12-01 14:30 - thêm trang Tổng quan Khai báo (/khai-bao, E5-01) và trang chủ của vai trò R&D/Kỹ thuật/ATSH trỏ về đó; route ghi ở doc 01; các flow NV1–NV15 qua màn không đổi; rà soát giao diện 2026-11-19 chỉ sửa hiển thị -->
<!-- re-verified: 2026-12-01 18:30 - E5-02 bể: luồng admin import bể giữ nguyên, chỉ nhận thêm cột diện tích/địa chỉ/tên trên giấy; không luồng mới -->
<!-- re-verified: 2026-12-01 16:40 - E5-02 không đổi luồng người dùng; chỉ thêm giá trị loại trại và loài danh mục -->
<!-- re-verified: 2026-12-01 17:30 - thêm luồng admin khai báo Cơ sở ở /khai-bao/co-so (NV0a), Tổng quan khai báo chuyển mục Cơ sở sang đủ; các flow khác không đổi -->
<!-- re-verified: 2026-12-01 22:30 - thêm luồng admin nạp Giấy xác nhận từ tệp CSV ở /khai-bao/co-so (NV0a): chọn tệp → đang xử lý → thấy số dòng đã lưu + dòng lỗi bằng lời, giấy và bể hiện ngay; vai trò khác chỉ xem; các flow khác không đổi -->
<!-- re-verified: 2026-12-01 19:00 - luồng mở lô ương thêm hai tình huống: bể đăng ký loài khác bị chặn kèm tên loài; bể thiếu mã số vẫn mở lô kèm cảnh báo -->
<!-- re-verified: 2026-12-02 11:00 - luồng đăng nhập không đổi thứ tự màn; chỉ khác là mã NV gõ hoa hay thường đều vào được (ADR 0004); các luồng khác không đổi -->
<!-- re-verified: 2026-12-02 12:00 - luồng xét nghiệm không đổi thứ tự màn; hàng đợi mẫu chỉ đổi cách hiển thị mẫu quá hạn (chip, không tô nền cả hàng) -->
**Đăng nhập nhanh (ticket 02, ADR 0005)**: `/dang-nhap` → bấm "Đăng nhập nhanh" (chỉ khi công tắc bật) → hộp thoại danh sách tài khoản theo phòng ban → bấm một tài khoản (gồm cả quản trị) → hàng đó quay, các hàng khác khoá → vào trang chính của vai trò (`homeFor`). Lỗi (công tắc vừa tắt, tài khoản vừa bị khoá) → Banner trong hộp thoại, không đóng. Form tên đăng nhập + mật khẩu giữ nguyên. Test: `e2e/quick-login.spec.ts`, `tests/quick-login.test.ts`.

<!-- re-verified: 2026-12-02 23:30 - luồng đăng nhập nhanh không đổi; chỉ sửa khoá React và bộ chọn e2e -->
<!-- re-verified: 2026-12-02 23:10 - thêm luồng đăng nhập nhanh từ danh sách tài khoản; các flow khác không đổi -->
<!-- re-verified: 2026-12-02 22:55 - công tắc đăng nhập nhanh chỉ thêm một thao tác lưu ngay ở màn Người dùng & quyền; chưa đổi flow người dùng nào (flow demo thuộc ticket sau) -->
<!-- re-verified: 2026-12-03 00:10 - flow đăng nhập không đổi; lỗi nạp đăng nhập nhanh chỉ ẩn nút, mật khẩu vẫn vào được -->
<!-- re-verified: 2026-12-10 - ticket 01 lô giao diện hiện trường chỉ đổi dáng khung; flow, route, vai trò không đổi -->
<!-- re-verified: 2026-12-10 - ticket 02 chỉ thêm dải ngoại tuyến và màn lỗi hiện trường; flow, route, vai trò không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 02: màn lỗi hiện trường dựng bằng FieldEmpty mở rộng; flow, route, vai trò không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 04: M3 đổi bố cục, flow, route, vai trò không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 05: M2 đổi bố cục, flow ghi rồi sang bể kế tiếp, route, vai trò không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: M4 Cảnh báo đổi cách trình bày và ẩn Xác nhận khi ngoại tuyến; hành vi nghiệp vụ, hộp thoại và luồng không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: chỉ gom luật mạng của nút Xác nhận thành ackVisible, nút ẩn tới khi biết trạng thái mạng; không đổi route, luồng, hộp thoại hay bố cục -->
<!-- re-verified: 2026-12-10 - ticket 07: luồng quét mã (M5 → M2/S14) không đổi; chỉ đổi hiển thị trạng thái -->
<!-- re-verified: 2026-12-10 - ticket 07 sửa lại: tách luồng tra mã M5 ra lib/field/scan.ts (lookupCode); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 - ticket 07 ghi chú: sau khi quét được mã, bộ quét về trạng thái chờ (không còn video đứng hình); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 22:00 - ticket 08 ghi chú: màn Tôi đổi dạng danh sách và thêm lựa chọn giao diện Theo máy; biểu mẫu, luồng và hành vi nghiệp vụ không đổi (đổi ngôn ngữ, đăng xuất giữ nguyên) -->
<!-- re-verified: 2026-12-10 23:00 - ticket 08 sửa lại: tách luật bấm lại lựa chọn và nhận sự kiện giao diện thành hàm thuần có test; màn, luồng, biểu mẫu không đổi -->
<!-- re-verified: 2026-12-10 23:30 - ticket 08 ghi chú: chuỗi nhóm Trại của tôi ở màn Tôi chuyển sang từ điển vi/en; luồng, biểu mẫu, bố cục không đổi -->
<!-- re-verified: 2026-12-25 12:35 - giao diện văn phòng theo sdvico (ADR 0007): lập phiếu nhập chuyển sang trang riêng /kho/nhap/moi; điện thoại đi tới các màn qua thanh tab và trang /them; các luồng nghiệp vụ, bước xác nhận và luồng đăng nhập không đổi -->
<!-- re-verified: 2026-12-25 16:00 - màn đăng nhập đổi bố cục, hộp Đăng nhập nhanh thêm ô tìm; lỗi báo ở góc trên bên phải thay vì cạnh ô; thứ tự màn, hai đường đăng nhập và các luồng khác không đổi -->
<!-- re-verified: 2026-12-25 16:14 - trang khai báo mở thẳng từ menu, không qua nhóm gập; thứ tự màn và các luồng không đổi -->
<!-- re-verified: 2026-12-25 16:21 - đăng nhập nhanh có thêm quản trị; thứ tự màn không đổi -->
