import { describe, expect, it, vi } from "vitest";
import { lookupCode, resolveHref, scanView } from "@/lib/field/scan";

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

const ok = (body: unknown) => ({ ok: true, json: async () => body });

describe("lookupCode — luồng tra mã", () => {
  it("trả href khi API có href, gọi đúng địa chỉ mã hóa", async () => {
    const f = vi.fn().mockResolvedValue(ok({ href: "/hien-truong/be/12" }));
    const lock = { busy: false };
    expect(await lookupCode(f, "/api/resolve", " B03 ", lock)).toEqual({ kind: "href", href: "/hien-truong/be/12" });
    expect(f.mock.calls[0][0]).toBe("/api/resolve?code=B03");
    expect(lock.busy).toBe(false);
  });
  it("API trả {} → unknown (Mã không thuộc hệ thống)", async () => {
    expect(await lookupCode(vi.fn().mockResolvedValue(ok({})), "/api/resolve", "XYZ-000", { busy: false })).toEqual({ kind: "unknown" });
  });
  it("fetch reject → error và nhả khóa", async () => {
    const lock = { busy: false };
    expect(await lookupCode(vi.fn().mockRejectedValue(new Error("net")), "/api/resolve", "B03", lock)).toEqual({ kind: "error" });
    expect(lock.busy).toBe(false);
  });
  it("HTTP không ok → error", async () => {
    expect(await lookupCode(vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }), "/api/resolve", "B03", { busy: false })).toEqual({ kind: "error" });
  });
  it("JSON hỏng → error", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new Error("bad"); } });
    expect(await lookupCode(f, "/api/resolve", "B03", { busy: false })).toEqual({ kind: "error" });
  });
  it("mã trống → empty, không gọi fetch", async () => {
    const f = vi.fn();
    expect(await lookupCode(f, "/api/resolve", "  ", { busy: false })).toEqual({ kind: "empty" });
    expect(f).not.toHaveBeenCalled();
  });
  it("gọi lần hai khi lần một chưa xong → chỉ một lần fetch", async () => {
    let done!: (v: unknown) => void;
    const f = vi.fn().mockReturnValue(new Promise((r) => { done = r; }));
    const lock = { busy: false };
    const first = lookupCode(f, "/api/resolve", "B03", lock);
    expect(await lookupCode(f, "/api/resolve", "B03", lock)).toEqual({ kind: "busy" });
    expect(f).toHaveBeenCalledTimes(1);
    done(ok({ href: "/x" }));
    expect(await first).toEqual({ kind: "href", href: "/x" });
    await lookupCode(vi.fn().mockResolvedValue(ok({})), "/api/resolve", "B03", lock);
  });
});
