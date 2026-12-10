import { describe, expect, it } from "vitest";
import { resolveHref, scanView } from "@/lib/field/scan";

describe("scanView — phần hiển thị của từng trạng thái màn Quét (M5)", () => {
  it("chờ: có khung ngắm, nút Quét là nút chính, không nút đèn, không dải báo", () => {
    expect(scanView("idle")).toEqual({ finder: true, scanButton: true, waiting: false, torch: false, hint: false, banner: null, primary: "scan" });
  });
  it("đang mở camera: có khung ngắm, vòng quay thay nút Quét", () => {
    const v = scanView("starting");
    expect(v.finder).toBe(true);
    expect(v.waiting).toBe(true);
    expect(v.scanButton).toBe(false);
  });
  it("đang quét: khung ngắm, câu hướng dẫn và nút đèn", () => {
    const v = scanView("on");
    expect(v.finder).toBe(true);
    expect(v.torch).toBe(true);
    expect(v.hint).toBe(true);
    expect(v.scanButton).toBe(false);
  });
  it("bị từ chối: dải báo quyền camera, vẫn có khung ngắm và nút Quét", () => {
    const v = scanView("denied");
    expect(v.banner).toBe("denied");
    expect(v.finder).toBe(true);
    expect(v.scanButton).toBe(true);
  });
  it("chưa hỗ trợ: không khung ngắm, không nút Quét, nút Mở là nút chính", () => {
    const v = scanView("unsupported");
    expect(v.finder).toBe(false);
    expect(v.scanButton).toBe(false);
    expect(v.torch).toBe(false);
    expect(v.banner).toBe("unsupported");
    expect(v.primary).toBe("open");
  });
});

describe("resolveHref — địa chỉ tra mã", () => {
  it("mã B03 thành tham số code=B03", () => {
    const u = new URL(resolveHref("/api/resolve", "B03")!, "http://x");
    expect(u.pathname).toBe("/api/resolve");
    expect(u.searchParams.get("code")).toBe("B03");
  });
  it("mã có / ? & = được mã hóa thành đúng một giá trị, không đổi đường dẫn", () => {
    const u = new URL(resolveHref("/api/resolve", "a/b?c&d=1")!, "http://x");
    expect(u.pathname).toBe("/api/resolve");
    expect([...u.searchParams.keys()]).toEqual(["code"]);
    expect(u.searchParams.get("code")).toBe("a/b?c&d=1");
  });
  it("cắt khoảng trắng hai đầu", () => {
    expect(new URL(resolveHref("/api/resolve", "  B03 ")!, "http://x").searchParams.get("code")).toBe("B03");
  });
  it("mã trống hoặc chỉ khoảng trắng không sinh địa chỉ", () => {
    expect(resolveHref("/api/resolve", "")).toBeNull();
    expect(resolveHref("/api/resolve", "   \t")).toBeNull();
  });
});
