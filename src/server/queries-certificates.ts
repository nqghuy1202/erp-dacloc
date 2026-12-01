import { asc, desc, eq, inArray } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { farms, siteCertificates, species, tanks } from "@/lib/db/schema";

/**
 * Đọc cho trang Khai báo > Cơ sở (E5-02): giấy xác nhận + bảng bể theo trại. Mọi vai trò đã đăng nhập đọc được
 * (cổng đăng nhập ở trang). Bảng bể CHỈ lấy theo giấy hiệu lực; giấy đã bị thay thế chỉ nằm trong danh sách giấy.
 */

export type CertListItem = typeof siteCertificates.$inferSelect;
export interface CertTankView {
  id: number; nameOnCert: string | null; identCode: string | null; areaM2: number | null; address: string | null;
  registeredSpeciesNameVi: string | null; registeredSpeciesNameEn: string | null;
}
export interface CertFarmView { farmId: number; farmCode: string; farmName: string; tankCount: number; totalAreaM2: number; tanks: CertTankView[] }
export interface CertView { certs: CertListItem[]; farms: CertFarmView[] }

const empty = (): CertView => ({ certs: [], farms: [] });

/** Một lượt cho nhiều cơ sở (không N+1): ba truy vấn cố định. `siteId` bỏ trống = mọi cơ sở có giấy. */
export async function certificateViews(db: DB, siteId?: number): Promise<Map<number, CertView>> {
  const certs = await db.select().from(siteCertificates)
    .where(siteId === undefined ? undefined : eq(siteCertificates.siteId, siteId))
    .orderBy(asc(siteCertificates.siteId), desc(siteCertificates.issuedOn), desc(siteCertificates.id));
  const out = new Map<number, CertView>();
  for (const c of certs) (out.get(c.siteId) ?? out.set(c.siteId, empty()).get(c.siteId)!).certs.push(c);

  const active = certs.filter((c) => c.status === "active");
  if (!active.length) return out;
  const siteOfCert = new Map(active.map((c) => [c.id, c.siteId]));
  const rows = await db.select({
    certId: tanks.certId, id: tanks.id, nameOnCert: tanks.nameOnCert, identCode: tanks.identCode, areaM2: tanks.areaM2, address: tanks.address,
    farmId: farms.id, farmCode: farms.code, farmName: farms.name, spVi: species.nameVi, spEn: species.nameEn,
  }).from(tanks)
    .innerJoin(farms, eq(farms.id, tanks.farmId))
    .leftJoin(species, eq(species.id, tanks.registeredSpeciesId))
    .where(inArray(tanks.certId, [...siteOfCert.keys()]))
    .orderBy(asc(farms.code), asc(tanks.identCode), asc(tanks.code));

  const byFarm = new Map<string, CertFarmView>(); // `${siteId}:${farmId}`
  for (const r of rows) {
    const sid = siteOfCert.get(r.certId!)!;
    const key = `${sid}:${r.farmId}`;
    let f = byFarm.get(key);
    if (!f) {
      f = { farmId: r.farmId, farmCode: r.farmCode, farmName: r.farmName, tankCount: 0, totalAreaM2: 0, tanks: [] };
      byFarm.set(key, f);
      out.get(sid)!.farms.push(f);
    }
    f.tankCount++; f.totalAreaM2 += r.areaM2 ?? 0;
    f.tanks.push({ id: r.id, nameOnCert: r.nameOnCert, identCode: r.identCode, areaM2: r.areaM2, address: r.address, registeredSpeciesNameVi: r.spVi, registeredSpeciesNameEn: r.spEn });
  }
  for (const v of out.values()) for (const f of v.farms) f.totalAreaM2 = Math.round(f.totalAreaM2 * 100) / 100;
  return out;
}

/** Một cơ sở; chưa có giấy → danh sách rỗng, không lỗi. */
export async function certificateView(db: DB, siteId: number): Promise<CertView> {
  return (await certificateViews(db, siteId)).get(siteId) ?? empty();
}
