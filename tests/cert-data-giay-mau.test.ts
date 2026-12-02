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
const FILE = resolve(ROOT, "scripts/data/giay-xac-nhan-mau.json");
// Đọc tệp dữ liệu MẪU nằm trong repo (không phải mạng). Chỉ giữ CẤU TRÚC của một giấy xác nhận; mọi số liệu bể là bịa.
const data = JSON.parse(readFileSync(FILE, "utf8")) as {
  site: SiteInput;
  certificate: Omit<CertInput, "siteId">;
  rows: CertTankRow[];
};
const ADDRESS = "Địa chỉ mẫu, xã Mẫu, tỉnh Mẫu";
const seg = (r: CertTankRow) => r.identCode.split("-");
const byFarm = (name: string) => data.rows.filter((r) => r.farmName === name);
const tally = (rows: CertTankRow[], pick: (r: CertTankRow) => string | number | null | undefined) => {
  const m: Record<string, number> = {};
  for (const r of rows) m[String(pick(r))] = (m[String(pick(r))] ?? 0) + 1;
  return m;
};

describe("E5-05 tệp dữ liệu giấy xác nhận MẪU", () => {
  it("đúng 10 dòng bể, mã số không trùng, số thứ tự 001..010 liên tục, đúng mẫu mã số mẫu", () => {
    expect(data.rows).toHaveLength(10);
    expect(new Set(data.rows.map((r) => r.identCode)).size).toBe(10);
    expect(data.rows.map((r) => seg(r)[5])).toEqual(Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(3, "0")));
    expect(data.rows.every((r) => /^99-99999-999999-9-(II17|II23)-\d{3}$/.test(r.identCode))).toBe(true);
    // thứ tự Trại mẫu 1 → 2 → 3, mỗi trại liền nhau
    expect(data.rows.map((r) => r.farmName).join()).toBe([...Array(4).fill("Trại mẫu 1"), ...Array(3).fill("Trại mẫu 2"), ...Array(3).fill("Trại mẫu 3")].join());
  });

  it("số bể và diện tích theo trại đúng như tệp mẫu; mọi dòng có địa chỉ mẫu", () => {
    expect(tally(byFarm("Trại mẫu 1"), (r) => r.areaM2)).toEqual({ "10": 2, "15.5": 2 });
    expect(tally(byFarm("Trại mẫu 2"), (r) => r.areaM2)).toEqual({ "25": 2, "30.5": 1 });
    expect(tally(byFarm("Trại mẫu 3"), (r) => r.areaM2)).toEqual({ "40": 2, "60": 1 });
    expect(data.rows.every((r) => r.address === ADDRESS)).toBe(true);
    // tên bể dạng "Bể n – Trại mẫu X" (gạch ngang dài), số bể chạy từ 1 trong từng trại
    for (const f of ["Trại mẫu 1", "Trại mẫu 2", "Trại mẫu 3"]) {
      expect(byFarm(f).map((r) => r.tankName)).toEqual(byFarm(f).map((_, i) => `Bể ${i + 1} – ${f}`));
    }
  });

  it("phân bố mã đối tượng II17/II23: 4 + 6", () => {
    const obj = (rows: CertTankRow[]) => rows.map((r) => seg(r)[4]);
    expect(obj(byFarm("Trại mẫu 1"))).toEqual(["II17", "II17", "II23", "II23"]);
    expect(obj(byFarm("Trại mẫu 2"))).toEqual(["II17", "II17", "II23"]);
    expect(obj(byFarm("Trại mẫu 3"))).toEqual(["II23", "II23", "II23"]);
    expect(tally(data.rows, (r) => seg(r)[4])).toEqual({ II17: 4, II23: 6 });
  });

  it("nạp tệp bằng thao tác nạp giấy: 10 lưu, 0 lỗi, 3 trại nuôi thương phẩm, 4 bể tôm hùm bông + 6 tôm hùm xanh", async () => {
    const { db } = await makeDb();
    await seedCatalog(db);
    const [u] = await db.insert(users).values({ empCode: "AD01", name: "AD01", passwordHash: "x", role: "admin" }).returning();
    const admin: Actor = { id: u.id, empCode: "AD01", name: "AD01", role: "admin", farmIds: [] };
    const site = await createSite(db, admin, data.site);
    // thông tin cơ sở là thông tin thật của doanh nghiệp (được giữ); phần giấy và bể ở trên là mẫu
    expect(site).toMatchObject({ orgName: "Công ty TNHH Thủy sản Đắc Lộc", businessId: "4400385898", phone: "02573 841 675", email: "dacloc@thuysandacloc.vn" });
    expect(data.certificate).toMatchObject({ certNo: "MẪU-001/2026", issuer: "Cơ quan cấp (mẫu)" });

    const r = await importCertificate(db, admin, { siteId: site.id, ...data.certificate }, data.rows);
    expect(r).toMatchObject({ saved: 10, errors: [], createdFarms: 3, createdTanks: 10 });

    const fs = await db.select().from(farms);
    expect(fs).toHaveLength(3);
    expect(fs.every((f) => f.kind === "grow_out" && f.siteId === site.id)).toBe(true);

    const ts = await db.select().from(tanks);
    expect(ts).toHaveLength(10);
    expect(ts.every((t) => t.volumeM3 === null && typeof t.areaM2 === "number" && t.areaM2 > 0)).toBe(true);
    const id = async (c: string) => (await db.select().from(species).where(eq(species.catalogCode, c)))[0].id;
    const [bong, xanh] = [await id("II17"), await id("II23")];
    expect(ts.filter((t) => t.registeredSpeciesId === bong)).toHaveLength(4);
    expect(ts.filter((t) => t.registeredSpeciesId === xanh)).toHaveLength(6);
    for (const t of ts) expect(t.registeredSpeciesId).toBe(t.identCode!.includes("-II17-") ? bong : xanh);
  });

  it("seed không tham chiếu tệp dữ liệu giấy", () => {
    const seed = readFileSync(resolve(ROOT, "scripts/seed.ts"), "utf8");
    expect(seed).not.toContain("giay-xac-nhan");
    expect(seed).not.toContain("scripts/data");
    expect(seed).not.toContain("data/");
  });
});
