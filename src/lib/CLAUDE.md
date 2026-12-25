# src/lib

> Load khi: đổi kết nối DB, phiên đăng nhập, ngôn ngữ, offline outbox.

| File | Việc |
|---|---|
| db/schema.ts | Toàn bộ bảng Drizzle (+ `RLS_TABLES`) — đổi schema → `npm run db:generate` |
| db/client.ts | Kết nối postgres-js tới Supabase (server-only, `prepare:false` cho pooler) |
| db/types.ts | Kiểu `DB` chung cho postgres-js / PGlite |
| session.ts | getActor, requireActor(roles) → redirect (không người dùng: có dấu phiên → /dang-nhap kèm cờ hết hạn, không dấu → /dang-nhap trần), homeFor, getT/getLocale, getThemeMode (cookie `theme`) |
| action.ts | `run()` bọc server action → ActionState; map mã lỗi → tiếng Việt |
| i18n.ts | Từ điển vi/en + định dạng số/ngày theo locale; `fmtTankSize` hiện số đo bể (m³ hoặc m²) |
| outbox.ts | IndexedDB outbox cho nhật ký offline, flush tới /api/logs/sync; các lần gọi flush chồng nhau chung một lượt gửi |
| field/tabs.ts | `activeTab(path)` — khóa tab hiện trường đang chọn (Hôm nay chỉ khi đúng gốc, còn lại theo tiền tố); `TAB_HREFS` — hàm thuần, có unit test |
| field/offline.ts | `offlineBannerText(builtAt, now, pending)`, `offlineErrorText(pending)` — câu chữ dải/màn lỗi ngoại tuyến theo giờ Việt Nam (UTC+7), thời điểm hiện tại là đầu vào — hàm thuần, có unit test |
| field/late.ts | `lateLabel(lateMinutes, taskDone)` — nhãn "Trễ 1 giờ 1 phút" / "Trễ 2 giờ" của việc ở M1; null khi đã xong, chưa tới giờ, trễ ≤ 60 phút hoặc không phải số — hàm thuần, có unit test |
| field/alerts.ts | `alertActions({ role, hasTank, hasLot, status, online })` — nút của một cảnh báo ở M4 (`remeasure` công nhân gắn bể; `openLot` trưởng trại gắn lô; `ack` trưởng trại, đang mở, có mạng); `ackVisible(online)` — luật mạng của nút Xác nhận (ẩn khi mất mạng hoặc chưa biết); `severityLabel(severity)` — "Khẩn" cho `bad`, còn lại "Theo dõi" — hàm thuần, có unit test |
| field/tanks.ts | `groupTanks(tanks)` — tách bể thành `rearing` (có lô đang ương) và `idle` ("Trống"/"Chờ vệ sinh"), mỗi nhóm xếp theo mã, kèm nhãn cảnh báo; `waterLine(water)` — "pH 7,8 · 29,5°C", chỉ số thiếu ghi "—", chưa đo ghi "Chưa đo nước" (M3) — hàm thuần, có unit test |
| field/scan.ts | `scanView(state)` — phần hiển thị của từng trạng thái màn Quét M5 (khung ngắm, nút Quét, vòng chờ, nút đèn, câu hướng dẫn, dải báo, nút chính; chưa hỗ trợ: không khung ngắm, không nút Quét, nút Mở là nút chính); `resolveHref(base, raw)` — địa chỉ tra mã, cắt khoảng trắng, mã hóa thành một giá trị `code`, mã trống trả null; `lookupCode(fetchFn, base, raw, lock)` — luồng tra mã trả `empty`/`busy`/`href`/`unknown`/`error` (chặn gửi lặp bằng `lock.busy`, hết giờ 10 giây, HTTP lỗi hoặc mạng lỗi → `error`) — hàm thuần, có unit test |
| field/log.ts | `parseNum`, `showNum`, `waterState` (empty/invalid/out/ok theo `WATER_LIMITS` + ngưỡng giai đoạn), `checkFeed`/`checkWater`/`checkLoss` (luật lưu M2, trả `{ok,value}` hoặc `{ok:false,message}`), `stepQty` (bước 0,1, không dưới 0), `lossCount` — hàm thuần của biểu mẫu Ghi nhật ký, có unit test |
| field/sync.ts | `syncLabel`, `syncOk` — nhãn viên đồng bộ từ trạng thái hàng chờ của `outbox.subscribe` — hàm thuần, có unit test |
| field/accounts.ts | `groupByDepartment(accounts)` — gom tài khoản đăng nhập nhanh theo các hàng LIỀN NHAU cùng phòng ban, giữ thứ tự máy chủ đã xếp; phòng ban trống là nhóm riêng tên trống (giao diện ghi "Khác"); kiểu `QuickAccount`; dùng chung cho hộp thoại màn rộng và tấm trượt điện thoại của trang đăng nhập — hàm thuần, có unit test |
| field/expired.ts | `unauthRedirectPath(hasSessionToken, hasUser)` (có dấu phiên mà không có người dùng → `/dang-nhap?phien=het-han`; không dấu → `/dang-nhap`; có người dùng → null), `showExpiredBanner(param)` (chỉ đúng `het-han`), `expiredBannerText(pending)` (câu đầu, kèm "n dòng chờ đồng bộ vẫn được giữ." khi n nguyên dương) — hàm thuần, có unit test |
| field/theme.ts | `themeChoice(stored)` — lựa chọn đang chọn từ cookie `theme` (chỉ light/dark được nhận, còn lại là `system`); `themeValue(choice)` — giá trị phát đi; `nextChoice(current, picked)` — null khi bấm lại lựa chọn đang chọn; `parseThemeEvent(detail)` — nơi nghe `dacloc:theme` nhận light/dark/system, còn lại null; `THEME_CHOICES` thứ tự Theo máy, Sáng, Tối — hàm thuần, có unit test |
