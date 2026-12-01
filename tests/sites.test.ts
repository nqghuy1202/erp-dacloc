import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { auditLog, farms, sites } from "@/lib/db/schema";
import { auditTrail } from "@/server/audit";
import { declarationCompleteness } from "@/server/declarations";
import { createSite, listSites, setFarmSite, updateSite } from "@/server/sites";
import { ROLES, type Role } from "@/server/types";
import { makeWorld } from "./helpers";

const FULL = {
  code: "cs01", orgName: "Công ty TNHH Đắc Lộc", businessId: "4201234567", address: "Cam Lâm, Khánh Hoà", phone: "0258 3 123 456", email: "info@example.vn",
};
const codeOf = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return (e as { code?: string }).code; } };
const siteCount = async (w: Awaited<ReturnType<typeof makeWorld>>) => (await w.db.select().from(sites)).length;

describe("E5-02 khai báo Cơ sở", () => {
  it("quản trị tạo cơ sở đủ thông tin thì đọc lại đúng các trường; thiếu mã hoặc tên bị từ chối", async () => {
    const w = await makeWorld();
    const s = await createSite(w.db, w.actors.admin, FULL);
    const [read] = await listSites(w.db);
    expect(read).toMatchObject({ id: s.id, code: "CS01", orgName: FULL.orgName, businessId: FULL.businessId, address: FULL.address, phone: FULL.phone, email: FULL.email });

    expect(await codeOf(createSite(w.db, w.actors.admin, { ...FULL, code: "CS02", orgName: "  " }))).toBe("invalid_input");
    expect(await codeOf(createSite(w.db, w.actors.admin, { ...FULL, code: "" }))).toBe("invalid_input");
    expect(await codeOf(createSite(w.db, w.actors.admin, { ...FULL, code: "CS03", email: "khong-phai-email" }))).toBe("invalid_input");
    expect(await siteCount(w)).toBe(1);
  });

  it("trường tuỳ chọn để trống được lưu là null", async () => {
    const w = await makeWorld();
    const s = await createSite(w.db, w.actors.admin, { code: "CS09", orgName: "Cơ sở tối thiểu", businessId: "", email: "" });
    expect(s).toMatchObject({ businessId: null, address: null, phone: null, email: null });
  });

  it("cơ sở thứ hai trùng mã bị từ chối và số cơ sở không tăng; sửa sang mã đã có cũng bị từ chối", async () => {
    const w = await makeWorld();
    await createSite(w.db, w.actors.admin, FULL);
    expect(await codeOf(createSite(w.db, w.actors.admin, { ...FULL, code: "CS01", orgName: "Khác" }))).toBe("duplicate_code");
    expect(await codeOf(createSite(w.db, w.actors.admin, { ...FULL, code: " cs01 " }))).toBe("duplicate_code");
    expect(await siteCount(w)).toBe(1);

    const b = await createSite(w.db, w.actors.admin, { ...FULL, code: "CS02", orgName: "Cơ sở hai" });
    expect(await codeOf(updateSite(w.db, w.actors.admin, b.id, { ...FULL, code: "CS01" }))).toBe("duplicate_code");
    expect(await codeOf(updateSite(w.db, w.actors.admin, 9999, FULL))).toBe("not_found");
  });

  it("mỗi vai trò không phải quản trị bị từ chối vì không có quyền khi tạo hoặc sửa; đọc thì được", async () => {
    const w = await makeWorld();
    const s = await createSite(w.db, w.actors.admin, FULL);
    const others = ROLES.filter((r) => r !== "admin");
    const rolesChecked: Role[] = [];
    for (const role of others) {
      const actor = { ...w.actors.admin, role };
      expect(await codeOf(createSite(w.db, actor, { ...FULL, code: `X-${role}` }))).toBe("forbidden");
      expect(await codeOf(updateSite(w.db, actor, s.id, { ...FULL, orgName: "Bị sửa trộm" }))).toBe("forbidden");
      expect(await listSites(w.db)).toHaveLength(1);
      rolesChecked.push(role);
    }
    expect(rolesChecked).toHaveLength(8);
    expect((await listSites(w.db))[0].orgName).toBe(FULL.orgName);
    expect(await w.db.select().from(auditLog)).toHaveLength(1);
  });

  it("độ đầy đủ Tổng quan Khai báo: Cơ sở thiếu khi chưa có, đã có sau khi tạo", async () => {
    const w = await makeWorld();
    const row = async () => (await declarationCompleteness(w.db)).find((r) => r.key === "sites");
    expect(await row()).toMatchObject({ count: 0, status: "missing", built: true });
    await createSite(w.db, w.actors.admin, FULL);
    expect(await row()).toMatchObject({ count: 1, status: "ok" });
  });

  it("tạo và sửa để lại nhật ký có người thực hiện, giá trị trước và sau", async () => {
    const w = await makeWorld();
    const s = await createSite(w.db, w.actors.admin, FULL);
    await updateSite(w.db, w.actors.admin, s.id, { ...FULL, orgName: "Tên mới", phone: "" });
    const trail = await auditTrail(w.db, "site", s.id);
    expect(trail.map((r) => r.action)).toEqual(["update", "create"]);
    expect(trail.every((r) => r.actorId === w.actors.admin.id && r.at instanceof Date)).toBe(true);
    expect(trail[1]).toMatchObject({ before: null, after: { code: "CS01", orgName: FULL.orgName } });
    expect(trail[0].before).toMatchObject({ orgName: FULL.orgName, phone: FULL.phone });
    expect(trail[0].after).toMatchObject({ orgName: "Tên mới", phone: null });

    await updateSite(w.db, w.actors.admin, s.id, { ...FULL, orgName: "Tên mới", phone: "" }); // không đổi gì: không ghi thêm
    expect(await auditTrail(w.db, "site", s.id)).toHaveLength(2);
  });

  it("trại mẫu không bị ép gắn; quản trị gắn trại vào cơ sở và nhật ký ghi lại; vai trò khác bị chặn", async () => {
    const w = await makeWorld();
    expect((await w.db.select().from(farms)).every((f) => f.siteId === null)).toBe(true);
    const s = await createSite(w.db, w.actors.admin, FULL);
    expect(await codeOf(setFarmSite(w.db, w.actors.lead1, w.farms.t1.id, s.id))).toBe("forbidden");
    await setFarmSite(w.db, w.actors.admin, w.farms.t1.id, s.id);
    expect((await listSites(w.db))[0].farms.map((f) => f.code)).toEqual(["T1"]);
    expect(await codeOf(setFarmSite(w.db, w.actors.admin, w.farms.t1.id, 9999))).toBe("not_found");
    expect(await auditTrail(w.db, "farm", w.farms.t1.id)).toHaveLength(1);
    await setFarmSite(w.db, w.actors.admin, w.farms.t1.id, null);
    expect((await w.db.select().from(farms).where(eq(farms.id, w.farms.t1.id)))[0].siteId).toBeNull();
  });
});
