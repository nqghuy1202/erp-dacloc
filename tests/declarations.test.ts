import { describe, expect, it } from "vitest";
import { users, warehouses } from "@/lib/db/schema";
import { createUser } from "@/server/catalog";
import {
  DECLARATION_PAGES, DECLARATION_VIEWERS, assertCanEditDeclaration, canEditDeclaration, declarationCompleteness,
} from "@/server/declarations";
import type { Actor, Role } from "@/server/types";
import { makeDb, makeWorld } from "./helpers";

const as = (role: Role): Actor => ({ id: 1, empCode: role, name: role, role, farmIds: [] });
const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code; } };

describe("E5-01 vai trò khai báo (migration 0002)", () => {
  it("tạo được tài khoản R&D, Kỹ thuật, Phụ trách ATSH", async () => {
    const w = await makeWorld();
    for (const [empCode, role] of [["RD01", "rnd"], ["KT01", "technical"], ["AT01", "biosecurity"]] as const) {
      const u = await createUser(w.db, w.actors.admin, { empCode, name: empCode, role, password: "matkhau123" });
      expect(u.role).toBe(role);
    }
    const all = await w.db.select().from(users);
    expect(all.filter((u) => ["rnd", "technical", "biosecurity"].includes(u.role))).toHaveLength(3);
  });
});

describe("R15 quyền khai báo theo phòng ban (phần quyền của AC-28)", () => {
  it("Kỹ thuật sửa khu–ao–bể, không sửa ngưỡng; R&D ngược lại", () => {
    expect(code(() => assertCanEditDeclaration(as("technical"), "tanks"))).toBe("ok");
    expect(code(() => assertCanEditDeclaration(as("technical"), "thresholds"))).toBe("forbidden");
    expect(code(() => assertCanEditDeclaration(as("rnd"), "tanks"))).toBe("forbidden");
    expect(code(() => assertCanEditDeclaration(as("rnd"), "thresholds"))).toBe("ok");
  });

  it("không có vai trò sửa tất cả: admin bị chặn ở trang chuyên môn, BGĐ chỉ xem", () => {
    expect(code(() => assertCanEditDeclaration(as("admin"), "thresholds"))).toBe("forbidden");
    expect(code(() => assertCanEditDeclaration(as("admin"), "diseases"))).toBe("forbidden");
    expect(code(() => assertCanEditDeclaration(as("admin"), "users"))).toBe("ok");
    for (const p of DECLARATION_PAGES) expect(canEditDeclaration("director", p.key)).toBe(false);
    for (const role of ["admin", "rnd", "technical", "biosecurity", "storekeeper", "farm_lead", "director"] as Role[]) {
      expect(DECLARATION_PAGES.every((p) => canEditDeclaration(role, p.key))).toBe(false);
    }
  });

  it("cờ cấm vật tư thuộc cả Thủ kho và ATSH; mỗi trang có ít nhất một phòng soạn", () => {
    expect(canEditDeclaration("storekeeper", "materials")).toBe(true);
    expect(canEditDeclaration("biosecurity", "materials")).toBe(true);
    for (const p of DECLARATION_PAGES) expect(p.editors.length).toBeGreaterThan(0);
    expect(DECLARATION_PAGES).toHaveLength(21);
  });

  it("chỉ người soạn và BGĐ xem Tổng quan khai báo", () => {
    expect(DECLARATION_VIEWERS).toEqual(expect.arrayContaining(["admin", "rnd", "technical", "biosecurity", "storekeeper", "farm_lead", "director"]));
    expect(DECLARATION_VIEWERS).not.toContain("worker");
    expect(DECLARATION_VIEWERS).not.toContain("lab");
  });
});

describe("AC-37 Tổng quan khai báo chỉ ra mục còn thiếu (phần đã dựng)", () => {
  it("chưa có kho → Kho thiếu; thêm 1 kho → đủ; Cơ sở đã dựng", async () => {
    const { db } = await makeDb();
    const before = new Map((await declarationCompleteness(db)).map((r) => [r.key, r]));
    expect(before.get("warehouses")).toMatchObject({ count: 0, status: "missing" });
    expect(before.get("sites")).toMatchObject({ count: 0, status: "missing" });

    await db.insert(warehouses).values({ code: "K-TONG", name: "Kho tổng" });
    const after = new Map((await declarationCompleteness(db)).map((r) => [r.key, r]));
    expect(after.get("warehouses")).toMatchObject({ count: 1, status: "ok" });
  });

  it("thế giới mẫu: bể, kho, loài, ngưỡng, vật tư, người dùng đều đủ", async () => {
    const w = await makeWorld();
    const rows = await declarationCompleteness(w.db);
    for (const k of ["tanks", "warehouses", "species", "thresholds", "materials", "users"]) {
      expect(rows.find((r) => r.key === k)?.status).toBe("ok");
    }
    expect(rows).toHaveLength(21);
    expect(new Set(rows.map((r) => r.href)).size).toBe(21);
    expect(rows.find((r) => r.key === "suppliers")).toMatchObject({ count: 0, status: "missing" });
  });
});
