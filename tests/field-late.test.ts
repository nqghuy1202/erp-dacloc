import { describe, expect, it } from "vitest";
import { lateLabel } from "@/lib/field/late";

describe("lateLabel — nhãn Trễ của việc hiện trường", () => {
  it("trễ đúng 60 phút còn chờ: không có nhãn", () => expect(lateLabel(60, false)).toBeNull());
  it("trễ 61 phút: giờ và phút", () => expect(lateLabel(61, false)).toBe("Trễ 1 giờ 1 phút"));
  it("trễ 131 phút (07:30 lúc 09:41): Trễ 2 giờ 11 phút", () => expect(lateLabel(131, false)).toBe("Trễ 2 giờ 11 phút"));
  it("trễ tròn 120 phút: Trễ 2 giờ, không ghi 0 phút", () => expect(lateLabel(120, false)).toBe("Trễ 2 giờ"));
  it("việc đã xong dù trễ 131 phút: không có nhãn", () => expect(lateLabel(131, true)).toBeNull());
  it("chưa tới giờ (âm 5 phút): không có nhãn", () => expect(lateLabel(-5, false)).toBeNull());
  it("số phút không phải số: không có nhãn, không ném lỗi", () => {
    for (const v of [NaN, Infinity, undefined, null, "90"]) expect(lateLabel(v, false)).toBeNull();
  });
});
