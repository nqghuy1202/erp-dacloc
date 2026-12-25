import { describe, expect, it } from "vitest";
import { compareCells, sortValue } from "@/components/ui/search";
import { fieldMessage } from "@/components/ui/validity";
import { currentHref, phoneTabs, trail, type NavItemView } from "@/components/shell/active";
import { labTests, lots } from "@/lib/db/schema";
import { broodstockList, lotList } from "@/server/queries-production";
import { labQueue } from "@/server/queries-lab";
import { createSpawnBatch, finalizeTest, openLot, receiveBroodstock } from "@/server/production";
import { eq } from "drizzle-orm";
import { makeWorld } from "./helpers";

describe("sắp xếp cột phía trình duyệt", () => {
  it("đọc ngày và số kiểu Việt, ô trống thành null", () => {
    expect(sortValue("1.322.200 kg")).toBe(1322200);
    expect(sortValue("-0,5 %")).toBe(-0.5);
    expect(sortValue("—")).toBeNull();
    expect(sortValue("02/01/2027") as number).toBeGreaterThan(sortValue("31/12/2026") as number);
    expect(sortValue("1,322,200.5 kg", false)).toBe(1322200.5);
    expect(sortValue("01/02/2027", false) as number).toBeGreaterThan(sortValue("12/31/2026", false) as number);
    expect(sortValue("Đàn BM")).toBe("dan bm");
  });
  it("mã có số không bị đọc thành số; 10 đứng sau 2", () => {
    expect(["TG10", "TG2"].map((x) => sortValue(x)).sort((a, b) => compareCells(a, b, 1))).toEqual(["tg2", "tg10"]);
  });
  it("ô trống luôn ở cuối, cả hai chiều", () => {
    expect([null, 2, 1].sort((a, b) => compareCells(a, b, 1))).toEqual([1, 2, null]);
    expect([null, 1, 2].sort((a, b) => compareCells(a, b, -1))).toEqual([2, 1, null]);
  });
});

describe("lời báo lỗi từng ô", () => {
  const m = (v: object, o = {}) => fieldMessage({ kind: "input", label: "Tên trại", vi: true, v, ...o });
  it("nói đúng việc cần làm", () => {
    expect(m({ valueMissing: true })).toBe("Nhập tên trại");
    expect(m({ valueMissing: true }, { kind: "select", label: "PCR" })).toBe("Chọn PCR");
    expect(m({ rangeUnderflow: true }, { min: "1" })).toBe("Từ 1 trở lên");
    expect(m({ valueMissing: true }, { vi: false, label: "Name" })).toBe("Enter name");
  });
});

describe("menu", () => {
  const items: NavItemView[] = [
    { href: "/", label: "Tổng quan", icon: "home", section: "daily" },
    { href: "/hien-truong", label: "Hiện trường", icon: "phone", section: "daily" },
    { href: "/kho", label: "Kho", icon: "box", section: "work", children: [{ href: "/kho", label: "Tồn kho" }, { href: "/kho/nhap", label: "Phiếu nhập" }] },
  ];
  it("chọn mục khớp dài nhất, trang chủ chỉ khớp chính nó", () => {
    expect(currentHref(items, "/kho/nhap/moi")).toBe("/kho/nhap");
    expect(currentHref(items, "/kho")).toBe("/kho");
    expect(currentHref(items, "/khoan")).toBeNull();
    expect(trail(items, "/kho/nhap")).toMatchObject({ group: { label: "Kho" }, page: { label: "Phiếu nhập" } });
  });
  it("trang khai báo là mục cấp một: đường dẫn lấy tiêu đề mảng, không chen vào thanh tab", () => {
    const more: NavItemView[] = [...items, { href: "/khai-bao/be", label: "Bể", icon: "waves", section: "declareA" }, { href: "/khai-bao/kho", label: "Danh sách kho", icon: "box", section: "declareA" }, { href: "/khai-bao/loai", label: "Loài", icon: "sprout", section: "declareB" }];
    expect(trail(more, "/khai-bao/kho", { declareA: "Tổ chức" })).toMatchObject({ group: { label: "Tổ chức", children: [{ label: "Bể" }, { label: "Danh sách kho" }] }, page: { label: "Danh sách kho" } });
    expect(phoneTabs(more)).toEqual(phoneTabs(items));
  });
  it("thanh tab bỏ Hiện trường", () => expect(phoneTabs(items).map((i) => i.href)).toEqual(["/", "/kho"]));
});

describe("tìm, lọc, sắp xếp danh sách ở máy chủ", () => {
  it("lô, đàn, phiếu: tìm không dấu, giữ phạm vi trại, sắp xếp cả danh sách", async () => {
    const w = await makeWorld();
    const b = await receiveBroodstock(w.db, w.actors.lead1, { farmId: w.farms.bm.id, speciesId: w.van.id, source: "Đảo Cái Bầu", males: 200, females: 250 });
    const [t] = await w.db.select().from(labTests).where(eq(labTests.subjectId, b.id));
    expect((await labQueue(w.db, w.actors.lab, { tab: "pending", page: 1, q: t.code.toLowerCase() })).total).toBe(1);
    expect((await labQueue(w.db, w.actors.lab, { tab: "pending", page: 1, q: "khongco" })).total).toBe(0);
    await finalizeTest(w.db, w.actors.lab, t.id, { results: t.results.map((r) => ({ ...r, positive: false })) });
    const batch = await createSpawnBatch(w.db, w.actors.lead1, { broodstockId: b.id, femalesSpawned: 60, nauplius: 5_000_000 });
    for (const [i, qty] of [900_000, 1_100_000].entries()) await openLot(w.db, w.actors.lead1, { batchId: batch.id, tankId: w.tanks[i].id, qty, workerIds: [w.actors.worker1.id] });

    const list = (o: object, who = w.actors.lead1) => lotList(w.db, who, { page: 1, ...o });
    expect((await list({ q: "trai giong 1" })).total).toBe(2);
    expect((await list({ q: "TRẠI t1-b02" })).rows.map((r) => r.tankCode)).toEqual(["T1-B02"]);
    expect((await list({ q: "100%_" })).total).toBe(0);
    expect((await list({ q: "trai giong 1" }, w.actors.lead2)).total).toBe(0);
    expect((await list({ sort: "est:desc" })).rows.map((r) => r.lot.estimatedQty)).toEqual([1_100_000, 900_000]);
    expect((await list({ sort: "tank:asc" })).rows.map((r) => r.tankCode)).toEqual(["T1-B01", "T1-B02"]);
    await w.db.update(lots).set({ stockedAt: new Date(Date.now() - 5 * 864e5) }).where(eq(lots.tankId, w.tanks[0].id));
    expect((await list({ sort: "day:desc" })).rows[0].tankCode).toBe("T1-B01");
    expect((await list({ sort: "constructor:asc" })).total).toBe(2);

    expect((await broodstockList(w.db, w.actors.lead1, { page: 1, q: "dao cai bau" })).total).toBe(1);
    expect(await broodstockList(w.db, w.actors.lead2, { page: 1, q: "dao cai bau" })).toEqual({ rows: [], total: 0 });
    expect(await labQueue(w.db, w.actors.lead2, { tab: "done", page: 1 })).toEqual({ rows: [], total: 0 });
    expect((await labQueue(w.db, w.actors.lead1, { tab: "done", page: 1 })).total).toBeGreaterThan(0);
    expect((await broodstockList(w.db, w.actors.lead1, { page: 1, status: "culled" })).total).toBe(0);
  });
});
