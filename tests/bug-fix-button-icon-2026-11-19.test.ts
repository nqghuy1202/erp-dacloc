import { createElement, Fragment } from "react";
import { describe, expect, it } from "vitest";
import { buttonParts } from "@/components/ui/text";

// bug-fix-button-icon 2026-11-19: `<Button><Plus/>Thêm dòng</Button>` đưa icon vào children của Astryx Button
// (children = nội dung thay nhãn) → icon xếp chồng trên chữ, khối nhãn cao 36px tràn nút 32px; 13 nút dính.
const Icon = () => createElement("svg");

describe("bug-fix button-icon 2026-11-19: buttonParts tách icon đầu cho Astryx Button", () => {
  it("icon + chữ → icon vào prop, không truyền children (Astryx tự in label một dòng)", () => {
    const icon = createElement(Icon, { size: 16 });
    const p = buttonParts([icon, "Thêm dòng vật tư"]);
    expect(p.icon).toBe(icon);
    expect(p.iconOnly).toBe(false);
    expect(p.content).toBeUndefined();
  });

  it("chỉ icon (nút phân trang có aria-label) → nút chỉ-icon", () => {
    const p = buttonParts(createElement(Icon));
    expect(p.iconOnly).toBe(true);
    expect(p.content).toBeUndefined();
  });

  it("chữ trần → không icon, không children", () => {
    expect(buttonParts("Lưu")).toEqual({ icon: undefined, iconOnly: false, content: undefined });
  });

  it("nội dung có phần tử chứa chữ → giữ nguyên làm children, không đoán là icon", () => {
    const strong = createElement("strong", null, "Huỷ");
    const p = buttonParts([strong, " lô"]);
    expect(p.icon).toBeUndefined();
    expect(p.content).toEqual([strong, " lô"]);
  });

  it("bỏ qua null/false trước icon (render có điều kiện)", () => {
    const icon = createElement(Icon);
    const p = buttonParts([null, false, icon, "In tem"]);
    expect(p.icon).toBe(icon);
    expect(p.content).toBeUndefined();
    expect(buttonParts(createElement(Fragment, null, "x")).icon).toBeUndefined();
  });

  it("fragment <><Icon/>Chữ</> (trigger của Sheet) → vẫn tách được icon", () => {
    const icon = createElement(Icon);
    const p = buttonParts(createElement(Fragment, null, icon, "Thêm việc"));
    expect(p.icon).toBe(icon);
    expect(p.content).toBeUndefined();
  });
});
