import { describe, expect, it } from "vitest";
import { themeChoice, themeValue, nextChoice, parseThemeEvent, THEME_CHOICES } from "@/lib/field/theme";

describe("nextChoice — bấm lại lựa chọn đang chọn không đổi gì", () => {
  it("trùng lựa chọn đang chọn trả null (không đổi)", () => {
    expect(nextChoice("system", "system")).toBeNull();
    expect(nextChoice("light", "light")).toBeNull();
    expect(nextChoice("dark", "dark")).toBeNull();
  });
  it("khác lựa chọn đang chọn trả lựa chọn mới", () => {
    expect(nextChoice("system", "dark")).toBe("dark");
    expect(nextChoice("dark", "system")).toBe("system");
    expect(nextChoice("light", "dark")).toBe("dark");
  });
});

describe("parseThemeEvent — nơi nghe sự kiện đổi giao diện", () => {
  it("nhận light, dark và system (system xóa lựa chọn đã lưu)", () => {
    expect(parseThemeEvent("light")).toBe("light");
    expect(parseThemeEvent("dark")).toBe("dark");
    expect(parseThemeEvent("system")).toBe("system");
  });
  it("giá trị lạ, undefined, không phải chuỗi thì bỏ qua (null)", () => {
    expect(parseThemeEvent("xanh")).toBeNull();
    expect(parseThemeEvent(undefined)).toBeNull();
    expect(parseThemeEvent(null)).toBeNull();
    expect(parseThemeEvent(1)).toBeNull();
  });
});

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
