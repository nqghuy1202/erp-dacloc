import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { siteCertificates, sites, tanks, users } from "@/lib/db/schema";
import { translator } from "@/lib/i18n";
import { importCertificate, type CertTankRow } from "@/server/certificates";
import { CERT_REASON_KEYS, certReasonKey, parseCertificateCsv } from "@/server/certificate-file";
import { certificateView, certificateViews } from "@/server/queries-certificates";
import { seedCatalog } from "@/server/catalog-seed";
import type { Actor } from "@/server/types";
import { makeDb } from "./helpers";

async function lean() {
  const { db } = await makeDb();
  await seedCatalog(db);
  const [u] = await db.insert(users).values({ empCode: "AD01", name: "AD01", passwordHash: "x", role: "admin" }).returning();
  const admin: Actor = { id: u.id, empCode: "AD01", name: "AD01", role: "admin", farmIds: [] };
  const [site] = await db.insert(sites).values({ code: "CS01", orgName: "Cơ sở một" }).returning();
  const [site2] = await db.insert(sites).values({ code: "CS02", orgName: "Cơ sở hai" }).returning();
  return { db, admin, site, site2 };
}
const HEADER = (siteId: number, certNo = "GXN-001") => ({ siteId, certNo, issueNo: 1, issuedOn: "2026-11-20", issuer: "Chi cục Thuỷ sản Khánh Hoà" });
const ROWS: CertTankRow[] = [
  { farmName: "Trại 1", tankName: "Bể 1 – Trại 1", identCode: "99-99999-999999-9-II17-001", areaM2: "12,25", address: "Ấp 1, Cam Lâm" },
  { farmName: "Trại 1", tankName: "Bể 2 – Trại 1", identCode: "99-99999-999999-9-II17-002", areaM2: 30, address: "Ấp 1, Cam Lâm" },
  { farmName: "Trại 2", tankName: "Bể 1 – Trại 2", identCode: "99-99999-999999-9-II23-001", areaM2: 45.5, address: null },
];

describe("E5-02 truy vấn đọc cho trang Cơ sở (AC-57)", () => {
  it("giấy hiệu lực: trả các trại kèm đúng tổng số bể + tổng diện tích, bể kèm tên loài đăng ký", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    const v = await certificateView(w.db, w.site.id);
    expect(v.certs).toHaveLength(1);
    expect(v.certs[0]).toMatchObject({ certNo: "GXN-001", issueNo: 1, issuedOn: "2026-11-20", status: "active" });
    expect(v.farms.map((f) => [f.farmCode, f.tankCount, f.totalAreaM2])).toEqual([["T1", 2, 42.25], ["T2", 1, 45.5]]);
    const t1 = v.farms[0].tanks;
    expect(t1.map((t) => t.identCode)).toEqual(["99-99999-999999-9-II17-001", "99-99999-999999-9-II17-002"]);
    expect(t1[0]).toMatchObject({ nameOnCert: "Bể 1 – Trại 1", areaM2: 12.25, address: "Ấp 1, Cam Lâm" });
    expect(t1[0].registeredSpeciesNameVi).toBeTruthy();
    expect(t1[0].registeredSpeciesNameEn).toBeTruthy();
    expect(v.farms[1].tanks[0].registeredSpeciesNameVi).not.toBe(t1[0].registeredSpeciesNameVi); // II23 ≠ II17
    expect(v.farms[1].tanks[0].address).toBeNull();
  });

  it("giấy đã bị thay thế chỉ nằm ở danh sách giấy; bảng bể chỉ theo giấy hiệu lực", async () => {
    const w = await lean();
    await importCertificate(w.db, w.admin, HEADER(w.site.id, "GXN-OLD"), ROWS);
    const [old] = await w.db.select().from(siteCertificates);
    await importCertificate(w.db, w.admin, HEADER(w.site.id, "GXN-NEW"), [
      { farmName: "Trại 9", tankName: "Bể 1 – Trại 9", identCode: "99-99999-000009-9-II17-001", areaM2: 10 },
    ]);
    // dựng "bị thay thế" trực tiếp (ticket 06 chưa có trong nhánh này)
    await w.db.update(siteCertificates).set({ status: "superseded" }).where(eq(siteCertificates.id, old.id));
    const [nw] = (await w.db.select().from(siteCertificates)).filter((c) => c.certNo === "GXN-NEW");
    await w.db.update(siteCertificates).set({ replacesCertId: old.id }).where(eq(siteCertificates.id, nw.id));

    const v = await certificateView(w.db, w.site.id);
    expect(v.certs.map((c) => [c.certNo, c.status]).sort()).toEqual([["GXN-NEW", "active"], ["GXN-OLD", "superseded"]]);
    expect(v.farms.map((f) => f.farmCode)).toEqual(["T9"]);
    expect(v.farms[0]).toMatchObject({ tankCount: 1, totalAreaM2: 10 });
    expect((await w.db.select().from(tanks)).length).toBe(4); // bể giấy cũ vẫn còn trong DB nhưng không lên bảng
  });

  it("cơ sở chưa có giấy → rỗng, không lỗi; nhiều cơ sở tách đúng theo từng cơ sở trong một lượt", async () => {
    const w = await lean();
    expect(await certificateView(w.db, w.site.id)).toEqual({ certs: [], farms: [] });
    expect((await certificateViews(w.db)).size).toBe(0);
    await importCertificate(w.db, w.admin, HEADER(w.site.id), ROWS);
    await importCertificate(w.db, w.admin, HEADER(w.site2.id, "GXN-002"), [
      { farmName: "Trại 7", tankName: "Bể 1", identCode: "99-99999-000007-9-II17-001", areaM2: 5 },
    ]);
    const all = await certificateViews(w.db);
    expect([...all.keys()].sort()).toEqual([w.site.id, w.site2.id].sort());
    expect(all.get(w.site.id)!.farms.map((f) => f.farmCode)).toEqual(["T1", "T2"]);
    expect(all.get(w.site2.id)!.farms.map((f) => f.farmCode)).toEqual(["T7"]);
    expect(await certificateView(w.db, w.site2.id + 100)).toEqual({ certs: [], farms: [] });
  });
});

describe("E5-02 lý do lỗi bằng lời (AC-58)", () => {
  it("mọi lý do của CertRowReason có chuỗi vi và en khác rỗng, en khác vi; mã lạ không có khoá", () => {
    const vi = translator("vi"), en = translator("en");
    const reasons = Object.keys(CERT_REASON_KEYS);
    expect(reasons).toHaveLength(11);
    for (const r of reasons) {
      const key = certReasonKey(r)!;
      expect(key).toBe(`cert.reason.${r}`);
      expect(vi(key).trim()).not.toBe("");
      expect(vi(key)).not.toBe(key);
      expect(en(key).trim()).not.toBe("");
      expect(en(key)).not.toBe(key);
      expect(en(key)).not.toBe(vi(key)); // en thiếu sẽ rơi về vi
    }
    expect(certReasonKey("khong_co_ly_do_nay")).toBeNull();
    expect(certReasonKey("toString")).toBeNull();
  });

  it("các chuỗi giao diện cert.* đều có cả vi và en", () => {
    const vi = translator("vi"), en = translator("en");
    for (const k of ["cert.section", "cert.import", "cert.empty", "cert.saved", "cert.savedNone", "cert.errors", "cert.farmTotals", "cert.identCode", "cert.status.superseded", "cert.reason.unknown"] as const) {
      expect(en(k)).not.toBe(vi(k));
      expect(en(k)).not.toBe(k);
    }
  });
});

describe("E5-02 phân tích tệp CSV nạp giấy (AC-58)", () => {
  const CSV = [
    "farmName,tankName,identCode,areaM2,address",
    'Trại 1,Bể 1 – Trại 1,99-99999-999999-9-II17-001,"12,25","Ấp 1, Cam Lâm"',
    "Trại 1,Bể 2 – Trại 1,99-99999-999999-9-II17-002,30,",
    "Trại 2,Bể 1 – Trại 2,99-99999-999999-9-II23-001,45.5,Ấp 2",
  ].join("\n");

  it("tệp đúng cột → đúng số dòng và giá trị (kể cả diện tích dấu phẩy, BOM, CRLF, thứ tự cột tuỳ ý)", () => {
    const rows = parseCertificateCsv(CSV);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toEqual({ farmName: "Trại 1", tankName: "Bể 1 – Trại 1", identCode: "99-99999-999999-9-II17-001", areaM2: "12,25", address: "Ấp 1, Cam Lâm" });
    expect(rows[1].areaM2).toBe("30");
    expect(rows[2]).toMatchObject({ areaM2: "45.5", address: "Ấp 2" });
    const bom = parseCertificateCsv(`﻿${CSV.replace(/\n/g, "\r\n")}`);
    expect(bom).toEqual(rows);
    const shuffled = parseCertificateCsv("AREAM2,identCode,tankName,FarmName\n7,99-99999-999999-9-II17-009,Bể 9,Trại 1\n");
    expect(shuffled).toEqual([{ farmName: "Trại 1", tankName: "Bể 9", identCode: "99-99999-999999-9-II17-009", areaM2: "7", address: "" }]);
  });

  it("cột address tuỳ chọn: thiếu cột vẫn đọc được", () => {
    const rows = parseCertificateCsv("farmName,tankName,identCode,areaM2\nTrại 1,Bể 1,99-99999-999999-9-II17-001,5\n");
    expect(rows[0].address).toBe("");
  });

  it("tệp thiếu cột bắt buộc, rỗng, chỉ có tiêu đề hoặc quá lớn → invalid_input", () => {
    const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code; } };
    expect(code(() => parseCertificateCsv("farmName,tankName,identCode\nT1,B1,x\n"))).toBe("invalid_input");
    expect(code(() => parseCertificateCsv("farmCode,code,volumeM3\nT1,B1,20\n"))).toBe("invalid_input");
    expect(code(() => parseCertificateCsv(""))).toBe("invalid_input");
    expect(code(() => parseCertificateCsv("   \n  "))).toBe("invalid_input");
    expect(code(() => parseCertificateCsv("farmName,tankName,identCode,areaM2\n"))).toBe("invalid_input");
    expect(code(() => parseCertificateCsv(`farmName,tankName,identCode,areaM2\n${"a".repeat(3 * 1024 * 1024)}`))).toBe("invalid_input");
  });

  it("đường parse → importCertificate: diện tích '12,25' lưu đúng 12.25", async () => {
    const w = await lean();
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), parseCertificateCsv(CSV));
    expect(r).toMatchObject({ saved: 3, errors: [] });
    const t = (await w.db.select().from(tanks)).find((x) => x.identCode === "99-99999-999999-9-II17-001")!;
    expect(t.areaM2).toBe(12.25);
    expect(t.address).toBe("Ấp 1, Cam Lâm");
    expect((await w.db.select().from(tanks)).find((x) => x.identCode === "99-99999-999999-9-II17-002")!.address).toBeNull();
  });

  it("tệp mẫu public/mau-nap-giay.csv đọc được và nạp không lỗi dòng nào", async () => {
    const { readFileSync } = await import("node:fs");
    const text = readFileSync(new URL("../public/mau-nap-giay.csv", import.meta.url), "utf8");
    const rows = parseCertificateCsv(text);
    expect(rows.length).toBeGreaterThanOrEqual(3);
    const w = await lean();
    const r = await importCertificate(w.db, w.admin, HEADER(w.site.id), rows);
    expect(r.errors).toEqual([]);
    expect(r.saved).toBe(rows.length);
  });

  it("bảng dài 60 dòng: truy vấn trả đủ, tổng đúng", async () => {
    const w = await lean();
    const rows = Array.from({ length: 60 }, (_, i) => `Trại 1,Bể ${i + 1} – Trại 1,99-99999-999999-9-II17-${String(i + 1).padStart(3, "0")},2`);
    await importCertificate(w.db, w.admin, HEADER(w.site.id), parseCertificateCsv(`farmName,tankName,identCode,areaM2\n${rows.join("\n")}`));
    const v = await certificateView(w.db, w.site.id);
    expect(v.farms).toHaveLength(1);
    expect(v.farms[0]).toMatchObject({ tankCount: 60, totalAreaM2: 120 });
  });
});
