import { describe, expect, it } from "vitest";
import { offlineBannerText, offlineErrorText } from "@/lib/field/offline";

// Giờ VN = UTC+7. Thời điểm hiện tại luôn là đầu vào, không đọc đồng hồ.
const T = (iso: string) => iso;

describe("offlineBannerText — ví dụ đã chốt", () => {
  it("đồng bộ cuối 08:52, mở lại 09:41 cùng ngày", () => {
    expect(offlineBannerText(T("2026-12-10T01:52:00Z"), T("2026-12-10T02:41:00Z"))).toBe("Đang ngoại tuyến, lần đồng bộ lúc 08:52");
  });
  it("đồng bộ cuối 17:30 ngày 09/12, mở lại 06:05 ngày 10/12", () => {
    expect(offlineBannerText(T("2026-12-09T10:30:00Z"), T("2026-12-09T23:05:00Z"))).toBe("Đang ngoại tuyến, lần đồng bộ lúc 17:30 ngày 09/12");
  });
  it("chưa từng tải được: chỉ Đang ngoại tuyến", () => {
    expect(offlineBannerText(undefined, T("2026-12-10T02:41:00Z"))).toBe("Đang ngoại tuyến");
  });
});

describe("offlineBannerText — ca hỏng", () => {
  it("thời điểm không đọc được hoặc rỗng: chỉ Đang ngoại tuyến, không ném lỗi", () => {
    for (const bad of ["không phải ngày", "", null, undefined, NaN]) {
      expect(offlineBannerText(bad as never, T("2026-12-10T02:41:00Z"), 2)).toBe("Đang ngoại tuyến. 2 dòng chờ sẽ tự gửi khi có mạng");
    }
    expect(offlineBannerText("xxx", T("2026-12-10T02:41:00Z"))).toBe("Đang ngoại tuyến");
  });
  it("thời điểm dựng trang ở tương lai: coi như cùng ngày, chỉ ghi giờ", () => {
    expect(offlineBannerText(T("2026-12-12T01:52:00Z"), T("2026-12-10T02:41:00Z"))).toBe("Đang ngoại tuyến, lần đồng bộ lúc 08:52");
  });
  it("giáp ranh nửa đêm VN: 23:50 rồi 00:10 hôm sau ghi kèm ngày", () => {
    // 23:50 VN 09/12 = 16:50Z 09/12; 00:10 VN 10/12 = 17:10Z 09/12 (cùng ngày UTC, khác ngày VN)
    expect(offlineBannerText(T("2026-12-09T16:50:00Z"), T("2026-12-09T17:10:00Z"))).toBe("Đang ngoại tuyến, lần đồng bộ lúc 23:50 ngày 09/12");
  });
  it("00:10 VN cùng ngày VN dù khác ngày UTC: không ghi ngày", () => {
    expect(offlineBannerText(T("2026-12-09T17:10:00Z"), T("2026-12-09T18:00:00Z"))).toBe("Đang ngoại tuyến, lần đồng bộ lúc 00:10");
  });
  it("số dòng chờ 3: có câu về dòng chờ", () => {
    expect(offlineBannerText(T("2026-12-10T01:52:00Z"), T("2026-12-10T02:41:00Z"), 3)).toContain("3 dòng chờ sẽ tự gửi khi có mạng");
  });
  it("số dòng chờ 0, âm, không phải số: không có câu về dòng chờ", () => {
    for (const p of [0, -2, NaN, "3", undefined, Infinity]) {
      expect(offlineBannerText(T("2026-12-10T01:52:00Z"), T("2026-12-10T02:41:00Z"), p as never)).not.toContain("dòng chờ");
    }
  });
});

describe("offlineErrorText", () => {
  it("3 dòng chờ: nêu số dòng đã ghi vẫn được giữ", () => {
    const t = offlineErrorText(3);
    expect(t).toContain("ngoại tuyến");
    expect(t).toContain("3 dòng đã ghi vẫn được giữ");
  });
  it("0, âm, không phải số: không nêu số dòng", () => {
    for (const p of [0, -1, NaN, undefined, "3"]) expect(offlineErrorText(p as never)).not.toMatch(/dòng/);
  });
});
