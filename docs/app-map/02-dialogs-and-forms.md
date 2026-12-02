# 02 — Dialogs & forms

> Load khi: thêm/sửa form, Sheet, xác nhận.
covers: src/components/ui/client.tsx, src/app
last_verified: 2026-12-02
ttl_days: 90

Menu tài khoản (header, `shell/account-menu.tsx`): popover không modal, chứa form đổi ngôn ngữ (`setLocale`) và đăng xuất (`logout`); đóng bằng Esc, bấm ngoài, rời focus. Ngăn menu mobile do Astryx `AppShell` dựng (dialog modal, bẫy focus, Esc đóng, trả focus về nút).

Cơ chế: `Sheet` (Astryx `Drawer` bên phải 520px, toàn màn trên mobile, bấm ra ngoài không đóng — giữ dữ liệu đang nhập) + `ActionForm` (`ui/form.tsx`; lỗi hiện tại chỗ, toast khi xong). Ô nhập `Field/Input/Select/Textarea` từ `ui/fields.tsx` (Astryx). Nút gửi: `Submit` (Astryx, văn phòng) / `FieldSubmit` (nhẹ, hiện trường + đăng nhập). Hành động không đảo được: `ConfirmSubmit` → AlertDialog nêu hậu quả (chốt/huỷ phiếu xét nghiệm, huỷ lô, huỷ mẻ, thu hoạch, chốt phiếu nhập, từ chối yêu cầu); huỷ phiếu xét nghiệm nay mở trong Sheet có ô lý do. 

| Form | Ở màn | Service | AC |
|---|---|---|---|
| Đăng nhập (mã NV + mật khẩu, tuỳ chọn hiện mật khẩu; lỗi hiện Banner, giữ mã NV, xoá mật khẩu; 5 lần sai khoá 5 phút; mã NV không phân biệt hoa thường và ô không tự viết hoa — ADR 0004) | /dang-nhap | verifyLogin | — |
| Tiếp nhận đàn | S4 | receiveBroodstock | AC-2 |
| Tạo mẻ đẻ · Huỷ mẻ | S5 | createSpawnBatch · cancelSpawnBatch | AC-4 |
| Mở lô ương | S5 | openLot | AC-4, AC-5 |
| Thêm việc · Yêu cầu XN · Chuyển giai đoạn · Thu hoạch | S3 | addManualTask · requestLotTest · advanceStage · harvestLot | AC-12, 13, 24 |
| Xử lý sự cố | S7 | resolveIncident | — |
| Nhập kết quả + Chốt phiếu · Huỷ phiếu | S9 | finalizeTest · voidTest | AC-3, AC-11 |
| Phiếu nhập | S11 | createReceipt | AC-15 |
| Gửi yêu cầu · Cấp phát · Từ chối · Huỷ | S12 | createRequest · issueRequest · rejectRequest · cancelRequest | AC-16 |
| Bắt đầu kiểm kê · Gửi duyệt · Duyệt | S13 | startCount · submitCount · approveCount | AC-18 |
| Kế hoạch: Lưu nháp · Gửi duyệt · Duyệt/Trả lại | S17 | savePlan · submitPlan · reviewPlan | AC-21 |
| Thêm trại (loại: ương / bố mẹ / nuôi thương phẩm) · Import bể/vật tư · Cấm vật tư | S15 | createFarm · importTanks · importMaterials · setMaterialBanned | AC-1 |
| Khai báo cơ sở · Sửa cơ sở (mã, tên tổ chức, mã số DN, địa chỉ, điện thoại, email; chỉ admin; Sheet dùng chung cho tạo và sửa, xong thấy ngay dòng trong bảng) | /khai-bao/co-so | createSite · updateSite | AC-37 |
| Nạp giấy từ tệp (Sheet; chọn cơ sở, số giấy, lần cấp, ngày cấp, cơ quan cấp, tệp CSV `farmName,tankName,identCode,areaM2[,address]`, link tải `/mau-nap-giay.csv`; chỉ admin; Sheet giữ mở để hiện "N dòng đã lưu, M dòng lỗi" + bảng dòng lỗi với lý do bằng lời vi/en; trang phía sau cập nhật ngay) | /khai-bao/co-so | importCertificateAction → parseCertificateCsv · importCertificate | AC-53, AC-54, AC-57, AC-58 |
| Thêm người dùng (mã NV lưu chữ thường theo quy ước `chức vụ_phòng ban_stt`, gợi ý `tp_rnd_01`, ADR 0004) · Sửa trại · Khoá | S16 | createUser · setUserFarms · setUserActive | — |
| Ghi nhật ký (offline) | M2 | outbox → /api/logs/sync | AC-6..9 |
| Xác nhận cảnh báo | M4, /thong-bao | ackAlert | AC-10 |

<!-- re-verified: 2026-11-13 15:55 - đổi theme Đắc Lộc chỉ chạm màu/logo/icon; route, điều hướng, form, flow, nghiệp vụ không đổi -->
<!-- re-verified: 2026-11-15 20:00 - form/Sheet chỉ đổi nút sang Astryx và tách ActionForm ra ui/form.tsx; trường, hành vi lỗi/toast, xác nhận không đổi -->
<!-- re-verified: 2026-12-01 16:40 - form Thêm trại có thêm lựa chọn Trại nuôi thương phẩm (grow_out), createFarm validate enum mới; import không đổi -->
<!-- re-verified: 2026-12-01 18:30 - import bể: cột bắt buộc còn farmCode, code; tuỳ chọn volumeM3, areaM2 (nhận "12,25"), address, nameOnCert; dòng thiếu cả thể tích lẫn diện tích → invalid_row; không import được mã nhận diện/đối tượng đăng ký/giấy; mẫu public/mau-import-be.csv cập nhật -->
<!-- re-verified: 2026-12-01 17:30 - thêm form Khai báo/Sửa cơ sở dùng Sheet + ActionForm sẵn có; cơ chế Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-01 22:30 - thêm form Nạp giấy từ tệp (Sheet + useActionState giữ mở để hiện kết quả/dòng lỗi); cơ chế Sheet/ActionForm/ConfirmSubmit không đổi -->
<!-- re-verified: 2026-12-01 19:00 - form Mở lô ương giữ nguyên trường; chỉ thêm lỗi sai đối tượng đăng ký (hiện tại chỗ qua ActionForm) và cảnh báo thiếu mã số trong toast thành công -->
<!-- re-verified: 2026-12-02 12:00 - không thêm/sửa form nào; /xet-nghiem chỉ bỏ nền đỏ cả hàng của mẫu quá hạn (form Nhập kết quả, Chốt, Huỷ phiếu giữ nguyên) -->

**Công tắc "Cho phép đăng nhập nhanh"** (`/cai-dat/nguoi-dung`, `QuickLoginSwitch` trong `forms.tsx`): mục riêng trên bảng người dùng, Astryx `Switch` với `changeAction` (lưu ngay, vòng quay trong lúc lưu). Thành công: toast "Đã bật/tắt đăng nhập nhanh" và trạng thái mới; lỗi: công tắc về trạng thái cũ, thông báo lỗi dưới công tắc + toast. Service `setQuickLoginEnabled`, action `setQuickLoginAction`; nhãn song ngữ khoá `quickLogin.*` trong `src/lib/i18n.ts`. Chỉ admin thấy (xem 05).

<!-- re-verified: 2026-12-02 22:50 - thêm công tắc lưu ngay ở màn Người dùng & quyền; cơ chế Sheet/ActionForm/ConfirmSubmit không đổi -->
