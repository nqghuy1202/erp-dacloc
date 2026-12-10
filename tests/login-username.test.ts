import { describe, expect, it } from "vitest";
import { users } from "@/lib/db/schema";
import { loadActor } from "@/server/access";
import { hashPassword, normalizeEmpCode, readSession, signSession, verifyLogin } from "@/server/auth";
import { createUser } from "@/server/catalog";
import type { Actor } from "@/server/types";
import { makeDb } from "./helpers";

const PW = "matkhau123";
const code = async (fn: () => Promise<unknown>) => { try { await fn(); return "ok"; } catch (e) { return (e as { code?: string }).code; } };

async function world() {
  const { db } = await makeDb();
  const [a] = await db.insert(users).values({ empCode: "AD01", name: "AD01", passwordHash: await hashPassword(PW), role: "admin" }).returning();
  const admin: Actor = { id: a.id, empCode: "AD01", name: "AD01", role: "admin", farmIds: [] };
  return { db, admin };
}

describe("ADR 0004 tên đăng nhập chữ thường, đăng nhập không phân biệt hoa thường", () => {
  it("chuẩn hoá: bỏ khoảng trắng hai đầu và đổi sang chữ thường", () => {
    expect(normalizeEmpCode("  TP_RND_01 ")).toBe("tp_rnd_01");
    expect(normalizeEmpCode("tk_kho_01")).toBe("tk_kho_01");
  });

  it("tạo tài khoản theo quy ước chức vụ_phòng ban_stt: lưu chữ thường dù nhập chữ hoa", async () => {
    const { db, admin } = await world();
    const u = await createUser(db, admin, { empCode: "TP_RND_01", name: "Trưởng phòng R&D", role: "rnd", password: PW });
    expect(u.empCode).toBe("tp_rnd_01");
    const v = await createUser(db, admin, { empCode: "ktv_xn_01", name: "Kỹ thuật viên xét nghiệm", role: "lab", password: PW });
    expect(v.empCode).toBe("ktv_xn_01");
  });

  it("trùng tên đăng nhập bị từ chối kể cả khác hoa/thường, và với tài khoản cũ lưu chữ hoa", async () => {
    const { db, admin } = await world();
    await createUser(db, admin, { empCode: "tp_rnd_01", name: "A", role: "rnd", password: PW });
    expect(await code(() => createUser(db, admin, { empCode: "TP_RND_01", name: "B", role: "rnd", password: PW }))).toBe("duplicate_code");
    expect(await code(() => createUser(db, admin, { empCode: "ad01", name: "C", role: "admin", password: PW }))).toBe("duplicate_code");
    expect((await db.select().from(users)).filter((x) => x.empCode.toLowerCase() === "tp_rnd_01")).toHaveLength(1);
  });

  it("tên đăng nhập sai định dạng bị từ chối (dấu cách, chữ có dấu, quá dài)", async () => {
    const { db, admin } = await world();
    for (const empCode of ["tp rnd 01", "trưởng_phòng", "a".repeat(21), "x"]) {
      // zod của userInput ném ZodError (run() đổi thành thông báo cho người dùng); không tạo dòng nào
      await expect(createUser(db, admin, { empCode, name: "N", role: "rnd", password: PW })).rejects.toMatchObject({ name: "ZodError" });
    }
  });

  it("đăng nhập đúng với mọi kiểu hoa/thường và khoảng trắng; sai mật khẩu, mã lạ, tài khoản khoá thì không", async () => {
    const { db, admin } = await world();
    const u = await createUser(db, admin, { empCode: "tp_rnd_01", name: "A", role: "rnd", password: PW });
    for (const input of ["tp_rnd_01", "TP_RND_01", "  Tp_Rnd_01  "]) expect((await verifyLogin(db, input, PW))?.id).toBe(u.id);
    expect(await verifyLogin(db, "tp_rnd_01", "sai-mat-khau")).toBeNull();
    expect(await verifyLogin(db, "tp_rnd_99", PW)).toBeNull();
    expect(await verifyLogin(db, "   ", PW)).toBeNull();
    expect(await verifyLogin(db, "tp_rnd_01", "")).toBeNull();
    await db.update(users).set({ active: false });
    expect(await verifyLogin(db, "tp_rnd_01", PW)).toBeNull();
  });

  it("tài khoản cũ lưu chữ hoa (AD01) vẫn đăng nhập được bằng chữ thường và chữ hoa", async () => {
    const { db } = await world();
    expect((await verifyLogin(db, "ad01", PW))?.empCode).toBe("AD01");
    expect((await verifyLogin(db, "AD01", PW))?.empCode).toBe("AD01");
  });
  it("đọc dấu phiên: chuỗi rác hoặc thiếu trả không có; dấu ký cho người dùng hợp lệ trả đúng mã; người dùng bị khoá thì không nạp được (cơ sở của cờ hết hạn)", async () => {
    process.env.AUTH_SECRET ??= "test-secret-test-secret-test-secret-123";
    const { db, admin } = await world();
    expect(await readSession("rac.rac.rac")).toBeNull();
    expect(await readSession("")).toBeNull();
    expect(await readSession(undefined)).toBeNull();
    const token = await signSession(admin.id);
    expect(await readSession(token)).toBe(admin.id);
    expect((await loadActor(db, admin.id))?.id).toBe(admin.id);
    expect(await loadActor(db, admin.id + 999)).toBeNull();
    await db.update(users).set({ active: false });
    expect(await loadActor(db, admin.id)).toBeNull();
  });
});
