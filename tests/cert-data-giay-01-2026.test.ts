import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { farms, species, tanks, users } from "@/lib/db/schema";
import { importCertificate, type CertInput, type CertTankRow } from "@/server/certificates";
import { createSite, type SiteInput } from "@/server/sites";
import { seedCatalog } from "@/server/catalog-seed";
import type { Actor } from "@/server/types";
import { makeDb } from "./helpers";

const ROOT = resolve(__dirname, "..");
const FILE = resolve(ROOT, "scripts/data/giay-xac-nhan-01-2026.json");
// Đọc tệp dữ liệu nằm trong repo (không phải mạng).
const data = JSON.parse(readFileSync(FILE, "utf8")) as {
  site: SiteInput;
  certificate: Omit<CertInput, "siteId">;
  rows: CertTankRow[];
};
const ADDRESS = "Thôn 4, xã Xuân Lộc, tỉnh Đắk Lắk";
const seg = (r: CertTankRow) => r.identCode.split("-");
const byFarm = (name: string) => data.rows.filter((r) => r.farmName === name);
const tally = (rows: CertTankRow[], pick: (r: CertTankRow) => string | number | null | undefined) => {
  const m: Record<string, number> = {};
  for (const r of rows) m[String(pick(r))] = (m[String(pick(r))] ?? 0) + 1;
  return m;
};

describe("E5-05 tệp dữ liệu Giấy xác nhận số 01/2026", () => {
  it("đúng 48 dòng bể, mã số không trùng, số thứ tự 001..048 liên tục", () => {
    expect(data.rows).toHaveLength(48);
    expect(new Set(data.rows.map((r) => r.identCode)).size).toBe(48);
    expect(data.rows.map((r) => seg(r)[5])).toEqual(Array.from({ length: 48 }, (_, i) => String(i + 1).padStart(3, "0")));
    expect(data.rows.every((r) => /^66-22057-000001-2-(II17|II23)-\d{3}$/.test(r.identCode))).toBe(true);
    // thứ tự Trại 1 → Trại A → Trại B
    expect(data.rows.map((r) => r.farmName).filter((f, i, a) => a.indexOf(f) === i)).toEqual(["Trại 1", "Trại A", "Trại B"]);
    expect(data.rows.map((r) => r.farmName).join()).toBe([...Array(16).fill("Trại 1"), ...Array(24).fill("Trại A"), ...Array(8).fill("Trại B")].join());
  });

  it("số bể và diện tích theo trại đúng mô tả; mọi dòng có địa chỉ Thôn 4", () => {
    expect(byFarm("Trại 1")).toHaveLength(16);
    expect(tally(byFarm("Trại 1"), (r) => r.areaM2)).toEqual({ "12.25": 16 });
    const a = byFarm("Trại A");
    expect(a).toHaveLength(24);
    expect(tally(a, (r) => r.areaM2)).toEqual({ "20": 16, "7": 4, "32.8": 4 });
    expect(a.slice(0, 16).every((r) => r.areaM2 === 20)).toBe(true);
    expect(a.slice(16, 20).every((r) => r.areaM2 === 7)).toBe(true);
    expect(a.slice(20, 24).every((r) => r.areaM2 === 32.8)).toBe(true);
    expect(byFarm("Trại B")).toHaveLength(8);
    expect(tally(byFarm("Trại B"), (r) => r.areaM2)).toEqual({ "81.67": 8 });
    expect(data.rows.every((r) => r.address === ADDRESS)).toBe(true);
    // tên bể dạng "Bể n – Trại X" (gạch ngang dài)
    expect(byFarm("Trại A").map((r) => r.tankName)).toEqual(Array.from({ length: 24 }, (_, i) => `Bể ${i + 1} – Trại A`));
  });

  it("phân bố mã đối tượng II17/II23 theo trại: 24 + 24", () => {
    const obj = (rows: CertTankRow[]) => rows.map((r) => seg(r)[4]);
    const half = (n: number, k: number) => [...Array(k).fill("II17"), ...Array(n - k).fill("II23")];
    expect(obj(byFarm("Trại 1"))).toEqual(half(16, 8));
    expect(obj(byFarm("Trại A"))).toEqual(half(24, 12));
    expect(obj(byFarm("Trại B"))).toEqual(half(8, 4));
    expect(tally(data.rows, (r) => seg(r)[4])).toEqual({ II17: 24, II23: 24 });
  });

  it("nạp tệp bằng thao tác nạp giấy: 48 lưu, 0 lỗi, 3 trại nuôi thương phẩm, 24 bể tôm hùm bông + 24 tôm hùm xanh", async () => {
    const { db } = await makeDb();
    await seedCatalog(db);
    const [u] = await db.insert(users).values({ empCode: "AD01", name: "AD01", passwordHash: "x", role: "admin" }).returning();
    const admin: Actor = { id: u.id, empCode: "AD01", name: "AD01", role: "admin", farmIds: [] };
    const site = await createSite(db, admin, data.site);
    expect(site).toMatchObject({ orgName: "Công ty TNHH Thủy sản Đắc Lộc", businessId: "4400385898", phone: "02573 841 675", email: "dacloc@thuysandacloc.vn" });

    const r = await importCertificate(db, admin, { siteId: site.id, ...data.certificate }, data.rows);
    expect(r).toMatchObject({ saved: 48, errors: [], createdFarms: 3, createdTanks: 48 });

    const fs = await db.select().from(farms);
    expect(fs).toHaveLength(3);
    expect(fs.every((f) => f.kind === "grow_out" && f.siteId === site.id)).toBe(true);

    const ts = await db.select().from(tanks);
    expect(ts).toHaveLength(48);
    expect(ts.every((t) => t.volumeM3 === null && typeof t.areaM2 === "number" && t.areaM2 > 0)).toBe(true);
    const id = async (c: string) => (await db.select().from(species).where(eq(species.catalogCode, c)))[0].id;
    const [bong, xanh] = [await id("II17"), await id("II23")];
    expect(ts.filter((t) => t.registeredSpeciesId === bong)).toHaveLength(24);
    expect(ts.filter((t) => t.registeredSpeciesId === xanh)).toHaveLength(24);
    for (const t of ts) expect(t.registeredSpeciesId).toBe(t.identCode!.includes("-II17-") ? bong : xanh);
  });

  it("seed không tham chiếu tệp dữ liệu giấy", () => {
    const seed = readFileSync(resolve(ROOT, "scripts/seed.ts"), "utf8");
    expect(seed).not.toContain("giay-xac-nhan");
    expect(seed).not.toContain("scripts/data");
    expect(seed).not.toContain("data/");
  });
});
