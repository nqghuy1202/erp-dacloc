import { describe, expect, it } from "vitest";
import { checkFeed, checkLoss, checkWater, lossCount, parseNum, showNum, stepQty, waterState } from "@/lib/field/log";

/** Khoảng đo được của bốn chỉ tiêu có sẵn (bảng care_params) */
const L: Record<string, [number, number]> = { ph: [0, 14], temp: [0, 45], salinity: [0, 60], do: [0, 30] };

describe("đọc số nhập", () => {
  it("nhận dấu phẩy và dấu chấm", () => {
    expect(parseNum("7,8")).toBe(7.8);
    expect(parseNum("7.8")).toBe(7.8);
  });
  it("chuỗi trống hoặc không phải số là chưa nhập", () => {
    expect(parseNum("")).toBeNull();
    expect(parseNum("   ")).toBeNull();
    expect(parseNum("abc")).toBeNull();
  });
  it("hiện số kiểu Việt, tối đa 2 chữ số thập phân", () => {
    expect(showNum(0.5)).toBe("0,5");
    expect(showNum(0.123)).toBe("0,12");
  });
});

describe("phân loại ô chỉ số nước", () => {
  it("chưa nhập", () => expect(waterState("", L.ph, [7.5, 8.5])).toBe("empty"));
  it("phi lý khi ngoài giới hạn đo", () => {
    expect(waterState("15", L.ph, [7.5, 8.5])).toBe("invalid");
    expect(waterState("46", L.temp, [28, 31])).toBe("invalid");
    expect(waterState("61", L.salinity)).toBe("invalid");
    expect(waterState("31", L.do)).toBe("invalid");
    expect(waterState("-1", L.ph)).toBe("invalid");
  });
  it("ngoài ngưỡng khi trong giới hạn đo nhưng ngoài ngưỡng giai đoạn", () => {
    expect(waterState("9", L.ph, [7.5, 8.5])).toBe("out");
    expect(waterState("7,2", L.ph, [7.5, 8.5])).toBe("out");
  });
  it("đạt khi trong ngưỡng, kể cả đúng biên", () => {
    expect(waterState("8", L.ph, [7.5, 8.5])).toBe("ok");
    expect(waterState("8,5", L.ph, [7.5, 8.5])).toBe("ok");
  });
  it("chỉ tiêu không có ngưỡng thì không bao giờ ngoài ngưỡng", () => {
    expect(waterState("12", L.do)).toBe("ok");
  });
});

describe("luật lưu", () => {
  it("cho ăn: lượng 0 hoặc chưa chọn thức ăn bị chặn", () => {
    expect(checkFeed(1, "0").ok).toBe(false);
    expect(checkFeed(1, "abc").ok).toBe(false);
    expect(checkFeed(undefined, "0,5").ok).toBe(false);
    expect(checkFeed(1, "0,5")).toEqual({ ok: true, value: { materialId: 1, qty: 0.5 } });
  });
  it("nước: không chỉ số nào bị chặn", () => {
    const r = checkWater({}, L);
    expect(r).toEqual({ ok: false, message: "Nhập ít nhất 1 chỉ số" });
    expect(checkWater({ ph: "" }, L).ok).toBe(false);
  });
  it("nước: có ô phi lý bị chặn", () => {
    expect(checkWater({ ph: "15", temp: "29" }, L)).toEqual({ ok: false, message: "Có giá trị ngoài giới hạn đo" });
  });
  it("nước: ô ngoài ngưỡng vẫn lưu được", () => {
    expect(checkWater({ ph: "9" }, L)).toEqual({ ok: true, value: { ph: 9 } });
  });
  it("hao hụt: ngoài 0 đến 100 bị chặn", () => {
    expect(checkLoss("101").ok).toBe(false);
    expect(checkLoss("-1").ok).toBe(false);
    expect(checkLoss("").ok).toBe(false);
    expect(checkLoss("0")).toEqual({ ok: true, value: 0 });
    expect(checkLoss("100")).toEqual({ ok: true, value: 100 });
  });
});

describe("nút cộng trừ", () => {
  it("cộng một bước 0,1", () => expect(stepQty("0,5", 0.1)).toBe("0,6"));
  it("không xuống dưới 0", () => expect(stepQty("0", -0.1)).toBe("0"));
  it("làm tròn hai chữ số thập phân", () => expect(stepQty("0,3", 0.1)).toBe("0,4"));
  it("ô không đọc được tính từ 0", () => expect(stepQty("abc", 0.1)).toBe("0,1"));
});

describe("hao hụt quy ra số con", () => {
  it("1% của 1,2 triệu là 12.000", () => expect(lossCount(1_200_000, "1")).toBe(12000));
  it("ô chưa nhập là 0", () => expect(lossCount(1_200_000, "")).toBe(0));
});
