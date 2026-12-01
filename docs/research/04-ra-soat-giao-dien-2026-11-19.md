---
title: Rà soát giao diện ERP Đắc Lộc — 2026-11-19
status: báo cáo; B1, B2, M1–M10, MINOR đã sửa 2026-11-19 (M1 chỉ cho DataTable/S6; SearchTable còn nợ)
last_verified: 2026-11-19
ttl_days: 30
---

> Load khi: lên kế hoạch sửa giao diện, chọn việc UI tiếp theo, hoặc kiểm một lỗi dưới đây đã được sửa chưa.
> Phương pháp: checklist nghiệm thu ui-design-logic (ref 06 §2), `npx astryx doctor --built .`, grep mã, rubric unslop (theclaymethod/unslop, áp cho chữ trên UI). Đối chiếu [design-spec 12](../app-map/12-design-spec-mvp-san-xuat-kho.md).
> Màn đã chụp: S1, S3, S6, S10, S11, S18 ở 1280px; S3, S6, M1 ở 375px; S3 tối. Đăng nhập AD01 trên dev server cục bộ, DB demo.

# Tổng kết

2 BLOCK · 10 MAJOR · 5 MINOR. Không thấy dấu hiệu "AI slop" kiểu template (không gradient, không hero + 3 card, không số liệu bịa, không emoji làm icon, một bộ icon lucide). Chữ trên UI gọn, gần như không có câu thuyết minh. Vấn đề chính nằm ở hình học (nút vỡ khung, chữ gãy dòng) và nhất quán (đơn vị, định dạng), đúng như ref 06 §3 dự báo.

# BLOCK

| # | Lỗi | Ở đâu | Gốc | Hướng sửa |
|---|---|---|---|---|
| B1 ✅ đã sửa (`buttonParts`, cả fragment `<>icon chữ</>` của 7 nút Sheet; test `bug-fix-button-icon-2026-11-19`) | Nút có biểu tượng: biểu tượng dồn lên trên chữ, khối nhãn cao 36px trong nút 32px; ở 375px dấu "+" lòi khỏi nút | 13 nút: Mở lô ương (S6, S2), Tạo phiếu nhập (S10), Thêm dòng vật tư (S11), Thêm việc / Yêu cầu xét nghiệm / Chuyển giai đoạn (S3), Import file (S15), Tra cứu, In tem, Thêm lô, Sao chép tháng trước, phân trang | Wrapper `Button`/`LinkButton`/`Submit` (`src/components/ui/index.tsx`, `client.tsx`) đưa icon vào `children` của Astryx Button thay vì prop `icon` | Sửa gốc ở wrapper: nhận prop `icon` (hoặc tách icon đầu children) và truyền `icon=` cho Astryx; không vá từng chỗ gọi |
| B2 ✅ đã sửa (`stockList` thêm dòng tồn 0 ở kho tổng, test `bug-fix-stock-zero-2026-11-19`) | S10 Tồn kho báo "0 dưới mức" trong khi S1 báo 5 vật tư dưới mức (Artemia, EDTA, Chlorine, tảo, men vi sinh ở Kho tổng, tồn 0) | S10 | `stockList` (`src/server/inventory.ts`) chỉ lấy vật tư đã có `stock_tx`; vật tư chưa từng nhập (tồn 0) biến mất khỏi S10 | Lỗi chức năng (bucket D) → `ui-ux-triage`/`apf:fix` kèm regression test; thủ kho đang không thấy hàng cần đặt |

# MAJOR

| # | Lỗi | Ở đâu | Hướng sửa |
|---|---|---|---|
| M1 ✅ S6 (DataTable thành thẻ ở mobile); SearchTable còn nợ | Bảng ở 375px gãy mã giữa chừng ("L-TG8-B01-" / "0504", "TG8-" / "B01"); spec yêu cầu bảng mobile thành danh sách thẻ | S6 (và các SearchTable khác) | `whitespace-nowrap` cho cột mã; mobile chuyển sang List/Item |
| M2 ✅ | "Trại giống 8" gãy 2 dòng trong cột Bể ở 1280px | S6 | Bỏ tên trại khỏi ô bể (đã có bộ lọc trại) hoặc tách cột |
| M3 ✅ `fmtCompact` "triệu", `fmtNum` bỏ ",0" | Đơn vị lẫn lộn trên cùng màn: "99,1 tr" / "274,1 triệu" / "14,4 tr PL"; "0,0 kg" cạnh "120 kg" | S1, `fmtCompact` + `ov.million` (`src/lib/i18n.ts`) | Chọn một dạng ("triệu"); số 0 không in thập phân |
| M4 ✅ `paramLabel` + `alertText` cho tiêu đề cũ | Tiêu đề cảnh báo viết "PH 8,7" (cả "DO", "TEMP") | S1, M4, thông báo | `logs.ts` dùng `param.toUpperCase()`; thay bằng bảng nhãn (pH, DO, Nhiệt độ). Cảnh báo cũ đã lưu giữ nguyên |
| M5 ✅ `fmtSpan` dùng chung | "Trễ 778 phút" | M1 | Dùng lại cách đổi phút/giờ/ngày đã có ở `xet-nghiem/page.tsx` (gộp thành 1 hàm dùng chung) |
| M6 ✅ | 15 chip chọn kho trải 3 hàng | S10 | Đổi sang Select như bộ lọc ở S6 |
| M7 ✅ Thêm việc chuyển vào tab Nhật ký | 4 nút ngang hàng ở đầu chi tiết lô (quá 3) | S3 | Giữ Thu hoạch + 1 nút phụ, còn lại vào menu ⋯ |
| M8 ✅ | Lộ mã story nội bộ cho người dùng: "Chưa có trang · E5-02", "Sẽ dựng ở các story E5"; badge quá 2 từ | S18 (mới làm ở E5-01) | Đổi thành "Sắp có", bỏ mã story khỏi UI |
| M9 ✅ | Khối thừa: cột Trạng thái lặp "Đang ương" khi đã lọc Đang ương; cột Ngày tuổi in "ngày 34" (lặp chữ của tiêu đề cột) | S6 | Ẩn cột trạng thái khi lọc 1 trạng thái; in số trần |
| M10 ✅ | Nút "Đã đồng bộ" 112×36px, dưới chuẩn chạm 44px | M1 | `min-h-11` |

# MINOR (✅ đã sửa cả 5 + nhãn bị cắt ở thẻ mobile)

- ✅ Nhãn mục viết HOA ("BÂY GIỜ", "SAU ĐÓ", "ĐÃ XONG") ở M1 → sentence case.
- ✅ Logo trên nền tối nằm trong ô trắng sát mép → ô trắng bo góc có khoảng thở (`--app-logo-bg`).
- ✅ Chú thích biểu đồ S1 nói cùng một ý hai lần; "Vạch đen" sai ở giao diện tối → "Vạch: mốc kế hoạch hôm nay", tiêu đề khối "PL thu hoạch tháng này". Trước đây: ("Vạch đen: mốc kế hoạch hôm nay (19/30)" và "% kế hoạch tháng · vạch = mốc hôm nay").
- ✅ (bỏ viền đỏ dày, giữ nhãn "Trễ …") M1 với tài khoản thấy mọi bể (admin: 1080 việc) tô đỏ toàn bộ thẻ, mất tín hiệu ưu tiên.
- ✅ (13px, màu cảnh báo) Chú thích "PCR hết hiệu lực" dưới nút Thu hoạch đang tắt: chữ nhỏ, nhạt.

# Nợ Astryx (không vỡ hình, nhưng lệch luật design system)

`astryx doctor`: 0 lỗi, 1.584 cảnh báo (711 nên dùng component Astryx, 803 styling, 70 icon). Grep: 193 `<div>` thô trong `(office)`, 135 cỡ chữ tự đặt (`text-[13px]` 98 lần, `text-[22px]` 10 lần…), 10 `style={{}}` (phần lớn là biểu đồ SVG, hợp lệ). Vùng hiện trường cố ý không dùng Astryx (ADR 0003), không tính. Đề xuất: đổi cỡ chữ sang token theo từng màn khi chạm tới màn đó, không làm một đợt lớn.

# Chữ trên UI theo unslop

Đạt: nhãn ngắn, động từ cụ thể ("Chốt phiếu", "Cấp phát"), không câu mào đầu, không câu nhấn mạnh, chỉ 1 chuỗi dài (mô tả huỷ phiếu xét nghiệm, hợp lý). Gạch dài (—) trong câu: 4 chỗ, chấp nhận được. Dấu "·" nối cụm: 108 chỗ, là thói quen trình bày dễ thành chữ ký máy; giữ ở dòng meta, bớt ở tiêu đề và chú thích.

# Phát hiện thêm khi sửa

- Dev server: service worker `public/sw.js` (cache-first cho `/_next/static`) giữ JS cũ vì ở dev tên file không có mã băm → sửa client component không thấy hiệu lực. Đã chỉ đăng ký SW ở production (`src/app/layout.tsx`). Trình duyệt đã từng mở dev cần gỡ SW một lần (DevTools → Application → Unregister).
- Nhãn "Dự kiến thu" bị cắt thành "Dự kiến t…" trong thẻ mobile ở 375px — ✅ thẻ mobile 1 cột dưới 640px.

# Thứ tự sửa đề xuất

B1 (một chỗ sửa, hết 13 lỗi) → B2 (triage, có test) → M1–M2, M7, M10 (hình học) → M3–M5, M8–M9 (chữ, định dạng) → M6 → MINOR. Mỗi bước chụp lại màn liên quan; đổi wording thì cập nhật design-spec 12 cùng commit.
