import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { auditLog, farms, siteCertificates, sites, tanks, users, warehouses } from "@/lib/db/schema";
import { importCertificate, type CertTankRow } from "@/server/certificates";
import { seedCatalog } from "@/server/catalog-seed";
import { ROLES, type Actor } from "@/server/types";
import { makeDb } from "./helpers";

/** E5-06 giấy mới thay thế giấy cũ (AC-55, AC-56). */
async function lean() {
  const { db } = await makeDb();
  await seedCatalog(db);
  const [u] = await db.insert(users).values({ empCode: "AD01", name: "AD01", passwordHash: "x", role: "admin" }).returning();
  const admin: Actor = { id: u.id, empCode: "AD01", name: "AD01", role: "admin", farmIds: [] };
  const [site] = await db.insert(sites).values({ code: "CS01", orgName: "Cơ sở một" }).returning();
  const [site2] = await db.insert(sites).values({ code: "CS02", orgName: "Cơ sở hai" }).returning();
  return { db, admin, site, site2 };
}
type W = Awaited<ReturnType<typeof lean>>;

const ISSUER = "Chi cục Thuỷ sản Khánh Hoà";
const HA = (siteId: number) => ({ siteId, certNo: "GXN-A", issueNo: 1, issuedOn: "2026-01-10", issuer: ISSUER });
const HB = (siteId: number, replacesCertId?: number) => ({ siteId, certNo: "GXN-B", issueNo: 1, issuedOn: "2026-11-20", issuer: ISSUER, replacesCertId });
const ID1 = "99-99999-999999-9-II17-001";
const ID2 = "99-99999-999999-9-II17-002";
const ID3 = "99-99999-999999-9-II23-001";
const ID4 = "99-99999-999999-9-II17-003";
const ROWS_A: CertTankRow[] = [
  { farmName: "Trại 1", tankName: "Bể 1 – Trại 1", identCode: ID1, areaM2: 12, address: "Ấp 1" },
  { farmName: "Trại 1", tankName: "Bể 2 – Trại 1", identCode: ID2, areaM2: 30, address: "Ấp 1" },
  { farmName: "Trại 2", tankName: "Bể 1 – Trại 2", identCode: ID3, areaM2: 45, address: "Ấp 2" },
];
// B giữ bể 1 và bể của trại 2 (đổi diện tích), thêm bể 3 mới, bỏ bể 2
const ROWS_B: CertTankRow[] = [
  { farmName: "Trại 1", tankName: "Bể 1 – Trại 1", identCode: ID1, areaM2: 99, address: "Ấp 1" },
  { farmName: "Trại 2", tankName: "Bể 1 – Trại 2", identCode: ID3, areaM2: 77, address: "Ấp 2" },
  { farmName: "Trại 1", tankName: "Bể 3 – Trại 1", identCode: ID4, areaM2: 10, address: "Ấp 1" },
];
const codeOf = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code; } };
const snapshot = async (w: W) => ({
  certs: await w.db.select().from(siteCertificates).orderBy(siteCertificates.id),
  tanks: await w.db.select().from(tanks).orderBy(tanks.id),
  farms: (await w.db.select().from(farms)).length,
  audit: (await w.db.select().from(auditLog)).length,
});
async function withA(): Promise<W & { a: number }> {
  const w = await lean();
  const r = await importCertificate(w.db, w.admin, HA(w.site.id), ROWS_A);
  return { ...w, a: r.certId! };
}

describe("E5-06 giấy mới thay thế giấy cũ", () => {
  it("giấy A bị thay thế, giấy B hiệu lực và ghi nhận thay A", async () => {
    const w = await withA();
    const r = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    expect(r).toMatchObject({ saved: 3, errors: [], createdTanks: 1, createdFarms: 0 });
    const [a] = await w.db.select().from(siteCertificates).where(eq(siteCertificates.id, w.a));
    const [b] = await w.db.select().from(siteCertificates).where(eq(siteCertificates.id, r.certId!));
    expect(a).toMatchObject({ status: "superseded", certNo: "GXN-A", replacesCertId: null });
    expect(b).toMatchObject({ status: "active", replacesCertId: w.a, siteId: w.site.id });
    const audits = await w.db.select().from(auditLog).where(eq(auditLog.entity, "site_certificate"));
    expect(audits.find((x) => x.entityId === String(w.a) && x.after && (x.after as { status?: string }).status === "superseded")).toBeTruthy();
    expect(audits.find((x) => x.entityId === String(b.id))?.after).toMatchObject({ replacesCertId: w.a, unlinkedTanks: 1 });
  });

  it("bể có trong A nhưng không có trong B mất mã số, đối tượng, giấy; bể vẫn còn", async () => {
    const w = await withA();
    const [t2] = await w.db.select().from(tanks).where(eq(tanks.identCode, ID2));
    await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    const [after] = await w.db.select().from(tanks).where(eq(tanks.id, t2.id));
    expect(after).toMatchObject({ code: "T1-B02", identCode: null, registeredSpeciesId: null, certId: null, nameOnCert: t2.nameOnCert });
    expect(await w.db.select().from(tanks)).toHaveLength(4);
  });

  it("bể có trong cả A và B mang mã số, diện tích theo B và trỏ giấy B; bể mới của B được tạo; số trại không tăng", async () => {
    const w = await withA();
    const farmsBefore = (await w.db.select().from(farms)).length;
    const r = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    const ts = await w.db.select().from(tanks);
    const t = (ident: string) => ts.find((x) => x.identCode === ident)!;
    expect(t(ID1)).toMatchObject({ code: "T1-B01", areaM2: 99, certId: r.certId });
    expect(t(ID3)).toMatchObject({ code: "T2-B01", areaM2: 77, certId: r.certId });
    expect(t(ID4)).toMatchObject({ areaM2: 10, certId: r.certId });
    expect((await w.db.select().from(farms)).length).toBe(farmsBefore);
  });

  it("mã số đang thuộc giấy KHÁC (không phải giấy bị thay thế) vẫn bị chặn ident_taken", async () => {
    const w = await withA();
    // giấy C hiệu lực khác giữ bể 4
    await importCertificate(w.db, w.admin, { ...HA(w.site.id), certNo: "GXN-C" }, [{ ...ROWS_B[2] }]);
    const before = await snapshot(w);
    const r = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    expect(r.errors).toEqual([{ row: 3, ident: ID4, reason: "ident_taken" }]);
    expect(r).toMatchObject({ saved: 0, certId: null });
    expect(await snapshot(w)).toEqual(before); // khai thay thế có dòng lỗi: từ chối toàn bộ
  });

  it("khai thay thế mà có dòng lỗi (bad_area trên bể thuộc A): từ chối toàn bộ, bể giữ mã số; sửa dòng rồi nạp lại thì thành công", async () => {
    const w = await withA();
    const before = await snapshot(w);
    const bad: CertTankRow[] = [{ ...ROWS_B[0], areaM2: "abc" }, ROWS_B[1], ROWS_B[2]];
    const r = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), bad);
    expect(r).toMatchObject({ saved: 0, certId: null, createdFarms: 0, createdTanks: 0 });
    expect(r.errors).toEqual([{ row: 1, ident: ID1, reason: "bad_area" }]);
    expect(await snapshot(w)).toEqual(before);
    expect(before.certs).toHaveLength(1);
    expect(before.certs[0].status).toBe("active");
    const [t1] = await w.db.select().from(tanks).where(eq(tanks.identCode, ID1));
    expect(t1).toMatchObject({ code: "T1-B01", certId: w.a, registeredSpeciesId: before.tanks.find((t) => t.identCode === ID1)!.registeredSpeciesId });
    expect(t1.registeredSpeciesId).not.toBeNull();

    const ok = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    expect(ok).toMatchObject({ saved: 3, errors: [] });
    const [a] = await w.db.select().from(siteCertificates).where(eq(siteCertificates.id, w.a));
    expect(a.status).toBe("superseded");
    expect((await w.db.select().from(tanks).where(eq(tanks.identCode, ID1)))[0]).toMatchObject({ certId: ok.certId, areaM2: 99 });
  });

  it("quy tắc áp cho mọi lý do lỗi: bad_ident_format và unknown_species_code cũng từ chối toàn bộ", async () => {
    const w = await withA();
    const before = await snapshot(w);
    for (const [row, reason] of [[{ ...ROWS_B[2], identCode: "99-99999-999999-9-II17" }, "bad_ident_format"], [{ ...ROWS_B[2], identCode: "99-99999-999999-9-II99-003" }, "unknown_species_code"]] as const) {
      const r = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), [ROWS_B[0], ROWS_B[1], row]);
      expect(r).toMatchObject({ saved: 0, certId: null });
      expect(r.errors.map((e) => [e.row, e.reason])).toEqual([[3, reason]]);
      expect(await snapshot(w)).toEqual(before);
    }
  });

  it("giữ lịch sử bể: bể bị gỡ mã số vẫn có cùng id và thông tin nội bộ", async () => {
    const w = await withA();
    const before = (await w.db.select().from(tanks)).map((t) => [t.id, t.code, t.farmId]).sort();
    await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    const after = (await w.db.select().from(tanks)).map((t) => [t.id, t.code, t.farmId]);
    for (const b of before) expect(after).toContainEqual(b);
  });

  it("khai thay giấy không tồn tại, thuộc cơ sở khác hoặc đã bị thay thế: bị từ chối, dữ liệu y nguyên", async () => {
    const w = await withA();
    const other = await importCertificate(w.db, w.admin, { siteId: w.site2.id, certNo: "GXN-O", issueNo: 1, issuedOn: "2026-01-10", issuer: ISSUER }, [
      { farmName: "Trại 9", tankName: "Bể 1 – Trại 9", identCode: "99-99999-000009-9-II17-001", areaM2: 5 },
    ]);
    const before = await snapshot(w);
    expect(await codeOf(importCertificate(w.db, w.admin, HB(w.site.id, 9999), ROWS_B))).toBe("not_found");
    expect(await codeOf(importCertificate(w.db, w.admin, HB(w.site.id, other.certId!), ROWS_B))).toBe("invalid_input");
    expect(await snapshot(w)).toEqual(before);

    // đã bị thay thế: thay A bằng B, rồi thử thay A lần nữa bằng giấy D
    await importCertificate(w.db, w.admin, HB(w.site.id, w.a), ROWS_B);
    const mid = await snapshot(w);
    expect(await codeOf(importCertificate(w.db, w.admin, { ...HB(w.site.id, w.a), certNo: "GXN-D" }, ROWS_B))).toBe("invalid_input");
    expect(await snapshot(w)).toEqual(mid);
    expect(mid.certs.find((c) => c.id === w.a)?.status).toBe("superseded");
  });

  it("giấy không thể thay thế chính nó", async () => {
    const w = await withA();
    const before = await snapshot(w);
    expect(await codeOf(importCertificate(w.db, w.admin, { ...HA(w.site.id), replacesCertId: w.a }, ROWS_A))).toBe("invalid_input");
    expect(await snapshot(w)).toEqual(before);
  });

  it("không khai thay thế mà có dòng lỗi: dòng hợp lệ vẫn lưu (giữ hành vi cũ)", async () => {
    const w = await withA();
    const r = await importCertificate(w.db, w.admin, HB(w.site.id), [{ ...ROWS_B[0], areaM2: "abc" }, ROWS_B[2]]);
    expect(r).toMatchObject({ saved: 1 });
    expect(r.errors.map((e) => e.reason)).toEqual(["bad_area"]);
  });

  it("khai thay mà không dòng nào hợp lệ: không tạo giấy mới và giấy cũ vẫn hiệu lực", async () => {
    const w = await withA();
    const before = await snapshot(w);
    const r = await importCertificate(w.db, w.admin, HB(w.site.id, w.a), [{ ...ROWS_B[0], areaM2: "" }]);
    expect(r).toMatchObject({ saved: 0, certId: null });
    expect(await snapshot(w)).toEqual(before);
    expect(before.certs[0].status).toBe("active");
  });

  it("lỗi hệ thống giữa chừng: hoàn tác sạch, giấy cũ vẫn hiệu lực, bể giữ mã số", async () => {
    const w = await withA();
    const before = await snapshot(w);
    await w.db.insert(warehouses).values({ code: "K-T3", name: "Kho có sẵn" });
    const rows = [...ROWS_B, { farmName: "Trại 3", tankName: "Bể 1 – Trại 3", identCode: "99-99999-999999-9-II17-005", areaM2: 8 }];
    const preSnap = await snapshot(w);
    await expect(importCertificate(w.db, w.admin, HB(w.site.id, w.a), rows)).rejects.toThrow();
    expect(await snapshot(w)).toEqual(preSnap);
    expect(before.certs).toEqual(preSnap.certs);
    expect(preSnap.tanks.filter((t) => t.identCode !== null)).toHaveLength(3);
  });

  it("vai trò khác quản trị bị từ chối và không ghi gì", async () => {
    const w = await withA();
    const before = await snapshot(w);
    for (const role of ROLES.filter((r) => r !== "admin")) {
      expect(await codeOf(importCertificate(w.db, { ...w.admin, role }, HB(w.site.id, w.a), ROWS_B))).toBe("forbidden");
    }
    expect(await snapshot(w)).toEqual(before);
  });

  it("không khai thay thế: hành vi như cũ, giấy khác nhau cùng tồn tại hiệu lực", async () => {
    const w = await withA();
    const r = await importCertificate(w.db, w.admin, HB(w.site.id), [ROWS_B[2]]);
    expect(r).toMatchObject({ saved: 1, errors: [] });
    const cs = await w.db.select().from(siteCertificates);
    expect(cs.map((c) => [c.status, c.replacesCertId])).toEqual([["active", null], ["active", null]]);
  });
});
