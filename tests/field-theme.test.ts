import { describe, expect, it } from "vitest";
import { themeChoice, themeValue, THEME_CHOICES } from "@/lib/field/theme";

describe("themeChoice — lựa chọn đang chọn từ giá trị đã lưu", () => {
  it("chưa lưu gì (undefined, null, rỗng) là Theo máy", () => {
    expect(themeChoice(undefined)).toBe("system");
    expect(themeChoice(null)).toBe("system");
    expect(themeChoice("")).toBe("system");
  });
  it("giá trị lưu sáng là Sáng, tối là Tối", () => {
    expect(themeChoice("light")).toBe("light");
    expect(themeChoice("dark")).toBe("dark");
  });
  it("giá trị lưu lạ ('xanh', 'system', hoa thường lẫn lộn) là Theo máy", () => {
    expect(themeChoice("xanh")).toBe("system");
    expect(themeChoice("system")).toBe("system");
    expect(themeChoice("DARK")).toBe("system");
  });
});

describe("themeValue — giá trị phát đi khi chọn", () => {
  it("chọn Theo máy phát 'system' (nơi nghe sẽ xóa lựa chọn đã lưu)", () => {
    expect(themeValue("system")).toBe("system");
  });
  it("chọn Sáng, Tối phát đúng giá trị tương ứng", () => {
    expect(themeValue("light")).toBe("light");
    expect(themeValue("dark")).toBe("dark");
  });
  it("chọn Sáng rồi đổi ngược lại về đúng Sáng", () => {
    expect(themeChoice(themeValue("light"))).toBe("light");
    for (const c of THEME_CHOICES) expect(themeChoice(themeValue(c))).toBe(c);
  });
  it("thứ tự lựa chọn là Theo máy, Sáng, Tối", () => {
    expect([...THEME_CHOICES]).toEqual(["system", "light", "dark"]);
  });
});
