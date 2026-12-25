# 02 — Dialogs & forms

> Load khi: thêm/sửa form, Sheet, xác nhận.
covers: src/components/ui/client.tsx, src/app
last_verified: 2026-12-25
ttl_days: 90

Menu tài khoản (header, `shell/account-menu.tsx`): popover không modal, chứa form đổi ngôn ngữ (`setLocale`) và đăng xuất (`logout`); đóng bằng Esc, bấm ngoài, rời focus. Ngăn menu mobile do Astryx `AppShell` dựng (dialog modal, bẫy focus, Esc đóng, trả focus về nút).

Cơ chế: `Sheet` (hộp thoại Astryx `Dialog` 640px giữa màn, toàn màn trên điện thoại, ADR 0007; ô bỏ trống hoặc sai thì viền đỏ, lời báo ở góc trên bên phải; bấm ra ngoài không đóng — giữ dữ liệu đang nhập) + `ActionForm` (`ui/form.tsx`; xong hay lỗi đều báo ở góc trên bên phải; lỗi nổi trên hộp thoại, ở lại tới khi đóng, sửa ô hoặc gửi lại). Ô nhập `Field/Input/Select/Textarea` từ `ui/fields.tsx` (Astryx). Nút gửi: `Submit` (Astryx, văn phòng) / `FieldSubmit` (nhẹ, hiện trường + đăng nhập). Hành động không đảo được: `ConfirmSubmit` → AlertDialog nêu hậu quả (chốt/huỷ phiếu xét nghiệm, huỷ lô, huỷ mẻ, thu hoạch, chốt phiếu nhập, từ chối yêu cầu); huỷ phiếu xét nghiệm nay mở trong Sheet có ô lý do. 

| Form | Ở màn | Service | AC |
|---|---|---|---|
| Đăng nhập (mã NV + mật khẩu, nút mắt trong ô để hiện mật khẩu; lỗi báo ở góc trên bên phải, giữ mã NV, xoá mật khẩu; 5 lần sai khoá 5 phút; mã NV không phân biệt hoa thường và ô không tự viết hoa — ADR 0004) | /dang-nhap | verifyLogin | — |
| Tiếp nhận đàn | S4 | receiveBroodstock | AC-2 |
| Tạo mẻ đẻ · Huỷ mẻ | S5 | createSpawnBatch · cancelSpawnBatch | AC-4 |
| Mở lô ương | S5 | openLot | AC-4, AC-5 |
| Thêm việc · Yêu cầu XN · Chuyển giai đoạn · Thu hoạch | S3 | addManualTask · requestLotTest · advanceStage · harvestLot | AC-12, 13, 24 |
| Xử lý sự cố | S7 | resolveIncident | — |
| Nhập kết quả + Chốt phiếu · Huỷ phiếu | S9 | finalizeTest · voidTest | AC-3, AC-11 |
| Lập phiếu nhập (trang riêng `/kho/nhap/moi`, lưới nhiều dòng) | S11 | createReceipt | AC-15 |
| Gửi yêu cầu · Cấp phát · Từ chối · Huỷ | S12 | createRequest · issueRequest · rejectRequest · cancelRequest | AC-16 |
| Bắt đầu kiểm kê · Gửi duyệt · Duyệt | S13 | startCount · submitCount · approveCount | AC-18 |
| Kế hoạch: Lưu nháp · Gửi duyệt · Duyệt/Trả lại | S17 | savePlan · submitPlan · reviewPlan | AC-21 |
| Thêm / Sửa một mục khai báo (Sheet sinh từ `DEFS`, ô nhập ở `components/declare/forms.tsx`; lỗi thì giữ chữ đã gõ; nhóm cần duyệt có ô Lý do thay đổi và nút Gửi duyệt) · Ngừng / Dùng lại · Xoá (chỉ khi chưa nơi nào dùng) | /khai-bao/[trang] | saveDeclared · setDeclaredActive · deleteDeclared | AC-25..37, 41, 49..52 |
| Đặt / Bỏ cờ cấm vật tư (đặt có hiệu lực ngay, bỏ phải duyệt) | /khai-bao/vat-tu | setMaterialBanned | AC-29 |
| Duyệt · Trả lại (bắt buộc lý do) khai báo | /khai-bao/duyet, /khai-bao/[trang] | decideRevision | AC-29 |
| Nạp từ tệp CSV: bể, vật tư, tồn đầu kỳ, các danh mục có `importable` (cột nhận tên hoặc nhãn; hiện số dòng lưu + dòng lỗi) | /khai-bao/[trang] | importTanks · importMaterials · importOpeningStock · importDeclared | AC-1, AC-26 |
| Hoàn tất bước quy trình · Chuyển bể | /san-xuat/lo/[id] | completeLotStep · moveLot | AC-31, 33, 34 |
| Gắn nhân viên vào tài khoản | /cai-dat/nguoi-dung | setUserEmployee (mỗi nhân viên tối đa 1) | AC-41 |
| Khai báo cơ sở · Sửa cơ sở (mã, tên tổ chức, mã số DN, địa chỉ, điện thoại, email; chỉ admin; Sheet dùng chung cho tạo và sửa, xong thấy ngay dòng trong bảng) | /khai-bao/co-so | createSite · updateSite | AC-37 |
| Nạp giấy từ tệp (Sheet; chọn cơ sở, số giấy, lần cấp, ngày cấp, cơ quan cấp, tệp CSV `farmName,tankName,identCode,areaM2[,address]`, link tải `/mau-nap-giay.csv`; chỉ admin; Sheet giữ mở để hiện "N dòng đã lưu, M dòng lỗi" + bảng dòng lỗi với lý do bằng lời vi/en; trang phía sau cập nhật ngay) | /khai-bao/co-so | importCertificateAction → parseCertificateCsv · importCertificate | AC-53, AC-54, AC-57, AC-58 |
| Thêm người dùng (mã NV lưu chữ thường theo quy ước `chức vụ_phòng ban_stt`, gợi ý `tp_rnd_01`, ADR 0004) · Sửa trại · Khoá | S16 | createUser · setUserFarms · setUserActive | — |
| Ghi nhật ký (offline) | M2 (thức ăn chọn trong danh sách có dấu tích; lượng bằng nút tròn cộng trừ; luật lưu ở `lib/field/log.ts`) | outbox → /api/logs/sync | AC-6..9 |
| Xác nhận cảnh báo | M4, /thong-bao | ackAlert | AC-10 |

<!-- re-verified: 2026-12-10 - ghi chú ticket 03: chỉ bỏ import Link thừa ở màn Hôm nay; form, hộp thoại không đổi -->
<!-- re-verified: 2026-12-10 - màn Hôm nay hiện trường đổi bố cục, chỉ đọc; không có form hay hộp thoại thêm/bớt -->
<!-- re-verified: 2026-11-13 15:55 - đổi theme Đắc Lộc chỉ chạm màu/logo/icon; route, điều hướng, form, flow, nghiệp vụ không đổi -->
<!-- re-verified: 2026-11-15 20:00 - form/Sheet chỉ đổi nút sang Astryx và tách ActionForm ra ui/form.tsx; trường, hành vi lỗi/toast, xác nhận không đổi -->
<!-- re-verified: 2026-12-01 16:40 - form Thêm trại có thêm lựa chọn Trại nuôi thương phẩm (grow_out), createFarm validate enum mới; import không đổi -->
<!-- re-verified: 2026-12-01 18:30 - import bể: cột bắt buộc còn farmCode, code; tuỳ chọn volumeM3, areaM2 (nhận "12,25"), address, nameOnCert; dòng thiếu cả thể tích lẫn diện tích → invalid_row; không import được mã nhận diện/đối tượng đăng ký/giấy; mẫu public/mau-import-be.csv cập nhật -->
<!-- re-verified: 2026-12-01 17:30 - thêm form Khai báo/Sửa cơ sở dùng Sheet + ActionForm sẵn có; cơ chế Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-01 22:30 - thêm form Nạp giấy từ tệp (Sheet + useActionState giữ mở để hiện kết quả/dòng lỗi); cơ chế Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-01 19:00 - form Mở lô ương giữ nguyên trường; chỉ thêm lỗi sai đối tượng đăng ký (hiện tại chỗ qua ActionForm) và cảnh báo thiếu mã số trong toast thành công -->
<!-- re-verified: 2026-12-02 12:00 - không thêm/sửa form nào; /xet-nghiem chỉ bỏ nền đỏ cả hàng của mẫu quá hạn (form Nhập kết quả, Chốt, Huỷ phiếu giữ nguyên) -->

**Công tắc "Cho phép đăng nhập nhanh"** (`/cai-dat/nguoi-dung`, `QuickLoginSwitch` trong `forms.tsx`): mục riêng trên bảng người dùng, Astryx `Switch` với `changeAction` (lưu ngay, vòng quay trong lúc lưu). Thành công: toast "Đã bật/tắt đăng nhập nhanh" và trạng thái mới; lỗi: công tắc về trạng thái cũ, báo ở góc trên bên phải. Vùng chạm trên màn cảm ứng 44×44px (đặt sẵn phần nới lớp bấm vô hình của Astryx qua biến `--astryx-hit-inset-*` ở phần tử bọc; hình công tắc không đổi). Service `setQuickLoginEnabled`, action `setQuickLoginAction`; nhãn song ngữ khoá `quickLogin.*` trong `src/lib/i18n.ts`. Chỉ admin thấy (xem 05).

**Tấm "Đăng nhập nhanh" trên điện thoại** (`/dang-nhap` dưới 640px, `dang-nhap/mobile.tsx`, lớp nhẹ `hf-*`, không Astryx): nút phụ cao 48 chỉ khi công tắc bật; bấm mở tấm trượt từ đáy (`role="dialog"`, `aria-modal`, tiêu đề + nút Đóng đứng yên, thân cuộn), tài khoản gom nhóm phòng ban qua `groupByDepartment` (`lib/field/accounts.ts`, "Khác" cho phòng ban trống, không có tiêu đề khi mọi tài khoản đều trống phòng ban), ô tìm ở đầu như bản rộng, chạm một dòng là gửi `quickLogin` (dòng là nút gửi `userId`). Đang gửi: dòng vừa chạm có vòng quay, dòng khác khóa, không đóng được; lỗi: báo ở góc trên bên phải, tấm giữ mở; danh sách rỗng: câu "Chưa có tài khoản…"; đóng bằng nút, Esc, chạm nền và trả tiêu điểm về nút phụ. Biểu mẫu mật khẩu bản điện thoại (`MobileLoginForm`): nhóm hai ô, nút Hiện mật khẩu 44, nút Đăng nhập 56 có vòng quay khi gửi, lỗi báo ở góc trên bên phải, sai thì giữ mã NV và xóa mật khẩu; dùng chung action `login`. Test: `tests/field-accounts.test.ts`, `e2e/quick-login.spec.ts`.

**Hộp thoại "Đăng nhập nhanh"** (`/dang-nhap`, `dang-nhap/quick-login.tsx`, ticket 02, ADR 0005): nút phụ cao ≥ 48px dưới thẻ form, chỉ có khi công tắc bật (page chỉ gọi `quickLoginPageState`, ticket 04). Bấm mở Astryx `Dialog` (tiêu đề + nút đóng đứng yên, chỉ phần thân cuộn, tối đa 85% chiều cao, nền/Esc/nút đóng đóng được) liệt kê `listQuickLoginAccounts` (phần thân có khoảng đệm trên để tiêu đề nhóm đầu không dính dòng mô tả): `List` theo phòng ban (tiêu đề nhóm = tên phòng ban, "Khác" cho tên không theo quy ước), mỗi `ListItem` dòng chính họ tên, dòng phụ chức vụ, ô chữ cái đầu ở trước, tên đăng nhập ở cuối, không bọc thẻ từng tài khoản. Ô tìm trên cùng lọc không dấu theo tên, mã, chức vụ, phòng ban (`filterAccounts`); không khớp thì ghi "Không có tài khoản nào khớp."; Enter trong ô tìm không gửi form; đóng mở lại thì ô trống. Mọi tài khoản đều trống phòng ban thì không hiện tiêu đề nhóm. Mỗi hàng điền `userId` rồi gửi form tới `quickLogin` (action → `quickLoginUser` → `setSessionCookie` → chuyển tới trang chính vai trò). Trạng thái: công tắc tắt = không có nút · lỗi khi nạp (bảng cài đặt chưa có, truy vấn lỗi) = như công tắc tắt: không có nút, không thông báo cho khách, lỗi ghi log máy chủ, form mật khẩu vẫn hiện · danh sách rỗng = hộp thoại ghi "Chưa có tài khoản để đăng nhập nhanh" · đang gửi = hàng bấm hiện vòng quay, các hàng khác vô hiệu, không đóng được · lỗi = báo ở góc trên bên phải, hộp thoại giữ mở · chế độ tối theo token · bàn phím: Tab qua nút và hàng, Enter chọn, Esc đóng, vòng focus của Astryx giữ nguyên. Nhãn song ngữ khoá `quickLogin.*` trong `src/lib/i18n.ts`. Form tên đăng nhập + mật khẩu không đổi. Test: `tests/quick-login.test.ts`, `tests/quick-login-page-state.test.ts`, `e2e/quick-login.spec.ts`.

## Assumptions (ticket 02)
- Hàng gửi form bằng `requestSubmit` từ `onClick` của `ListItem` (ListItem của Astryx không có `type="submit"`), nên cần JS; trang đăng nhập đã là client form nên chấp nhận.
- Nhãn vai trò dự phòng cho tên không theo quy ước dùng `ROLE_LABEL` (chỉ tiếng Việt) cả ở giao diện tiếng Anh; chưa có bản tiếng Anh của nhãn vai trò.
- Một phòng ban có cả công nhân và người không phải công nhân sẽ hiện hai nhóm cùng tên (công nhân luôn nằm cuối cùng theo yêu cầu).

<!-- re-verified: 2026-12-03 - sửa hiển thị nhỏ sau lượt kiểm trình duyệt (ticket 03): vùng chạm công tắc 44px trên cảm ứng, khoảng đệm trên nhóm đầu của hộp thoại; hành vi không đổi -->
<!-- re-verified: 2026-12-02 22:50 - thêm công tắc lưu ngay ở màn Người dùng & quyền; cơ chế Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-10 23:30 - nút đóng tấm trượt (đăng nhập nhanh, điện thoại) có vùng chạm 44px, hình 36px không đổi; hành vi không đổi -->
<!-- re-verified: 2026-12-10 23:00 - thêm bản điện thoại của đăng nhập và tấm Đăng nhập nhanh (mục dưới hộp thoại); Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-03 00:10 - trang đăng nhập gọi quickLoginPageState, lỗi nạp = không nút; form khác không đổi -->
<!-- re-verified: 2026-12-02 23:30 - hộp thoại đăng nhập nhanh chỉ sửa khoá React theo chỉ số nhóm (một phòng ban có thể hai nhóm); hành vi và trạng thái không đổi -->
<!-- re-verified: 2026-12-02 23:10 - thêm hộp thoại Đăng nhập nhanh (Astryx Dialog + List) ở /dang-nhap; form đăng nhập thường, Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-10 - ticket 01 lô giao diện hiện trường chỉ đổi dáng khung (thanh tab, thanh đầu, màn chờ tải); hộp thoại, form, Sheet, xác nhận không đổi -->
<!-- re-verified: 2026-12-10 - ticket 02 thêm dải ngoại tuyến và viết lại màn lỗi hiện trường; không thêm hộp thoại, form, Sheet -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 02: màn lỗi hiện trường dùng FieldEmpty mở rộng (body, action, role); không thêm hộp thoại, form, Sheet -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 04: M3 là danh sách hai nhóm, không thêm hộp thoại, form, Sheet -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 05: M2 chọn thức ăn bằng danh sách có dấu tích, lượng bằng nút tròn cộng trừ; luật lưu và hàng chờ không đổi, không thêm hộp thoại, Sheet -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: M4 Cảnh báo đổi cách trình bày và ẩn Xác nhận khi ngoại tuyến; hành vi nghiệp vụ, hộp thoại và luồng không đổi -->
<!-- re-verified: 2026-12-10 - ghi chú ticket 06: chỉ gom luật mạng của nút Xác nhận thành ackVisible, nút ẩn tới khi biết trạng thái mạng; không đổi route, luồng, hộp thoại hay bố cục -->
<!-- re-verified: 2026-12-10 - ticket 07: không form hay hộp thoại thêm/bớt; ô nhập mã M5 chỉ đổi giao diện -->
<!-- re-verified: 2026-12-10 - ticket 07 sửa lại: tách luồng tra mã M5 ra lib/field/scan.ts (lookupCode); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 - ticket 07 ghi chú: sau khi quét được mã, bộ quét về trạng thái chờ (không còn video đứng hình); hành vi, form, luồng, route không đổi -->
<!-- re-verified: 2026-12-10 22:00 - ticket 08 ghi chú: màn Tôi đổi dạng danh sách và thêm lựa chọn giao diện Theo máy; biểu mẫu, luồng và hành vi nghiệp vụ không đổi (đổi ngôn ngữ, đăng xuất giữ nguyên) -->
<!-- re-verified: 2026-12-10 23:00 - ticket 08 sửa lại: tách luật bấm lại lựa chọn và nhận sự kiện giao diện thành hàm thuần có test; màn, luồng, biểu mẫu không đổi -->
<!-- re-verified: 2026-12-10 23:50 - ticket 10: trang đăng nhập thêm banner phiên hết hạn (không phải biểu mẫu/hộp thoại mới); các biểu mẫu và hộp thoại không đổi -->
<!-- re-verified: 2026-12-10 23:30 - ticket 08 ghi chú: chuỗi nhóm Trại của tôi ở màn Tôi chuyển sang từ điển vi/en; luồng, biểu mẫu, bố cục không đổi -->
<!-- re-verified: 2026-12-25 16:14 - mỗi trang khai báo thành mục menu riêng; form, hộp thoại không đổi -->
<!-- re-verified: 2026-12-25 16:21 - đăng nhập nhanh thêm tài khoản quản trị vào danh sách; form, hộp thoại không đổi -->
