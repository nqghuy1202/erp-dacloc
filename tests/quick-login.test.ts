import { describe, expect, it } from "vitest";
import { users } from "@/lib/db/schema";
import { listQuickLoginAccounts, QUICK_LOGIN_DENIED, quickLoginUser } from "@/server/auth";
import { DEPARTMENT_CODES, deriveAccountLabels, POSITION_CODES } from "@/server/account-labels";
import { setQuickLoginEnabled } from "@/server/settings";
import type { Role } from "@/server/types";
import { makeDb } from "./helpers";

describe("suy chức vụ và phòng ban từ tên đăng nhập (ADR 0004)", () => {
  it("tên theo quy ước: trưởng phòng R&D", () => {
    expect(deriveAccountLabels("tp_rnd_01", "rnd")).toMatchObject({ position: "Trưởng phòng", department: "R&D" });
    expect(deriveAccountLabels("tp_rnd_01", "rnd", "en")).toMatchObject({ position: "Department head", department: "R&D" });
  });
  it("tên viết hoa vẫn nhận", () => {
    expect(deriveAccountLabels("GD_BGD_01", "director")).toMatchObject({ position: "Giám đốc", department: "Ban giám đốc" });
  });
  it("công nhân có mã trại: phòng ban Sản xuất kèm mã trại viết hoa", () => {
    expect(deriveAccountLabels("cn_tg1_01", "worker")).toMatchObject({ position: "Công nhân", department: "Sản xuất TG1" });
    expect(deriveAccountLabels("tt_bm1_02", "farm_lead", "en")).toMatchObject({ position: "Farm lead", department: "Production BM1" });
    expect(deriveAccountLabels("cn_sx_01", "worker").department).toBe("Sản xuất");
  });
  it("tên cũ không theo quy ước rơi về nhãn vai trò, phòng ban trống, nhóm Khác", () => {
    const l = deriveAccountLabels("CN01", "worker");
    expect(l).toMatchObject({ position: "Công nhân", department: "" });
    expect(l.groupRank).toBeGreaterThanOrEqual(Object.keys(DEPARTMENT_CODES).length);
  });
  it("ba đoạn có mã lạ (chức vụ lạ, phòng ban lạ cho chức vụ không phải công nhân/trưởng trại, số thứ tự không phải số, sai số đoạn) rơi về nhãn vai trò", () => {
    for (const [code, role, label] of [["xx_rnd_01", "rnd", "R&D"], ["tp_zzz_01", "rnd", "R&D"], ["tp_rnd_ab", "rnd", "R&D"], ["tp_rnd", "rnd", "R&D"], ["tp_rnd_01_x", "rnd", "R&D"], ["cn__01", "worker", "Công nhân"], ["constructor_rnd_01", "lab", "Kỹ thuật lab"]] as const) {
      expect(deriveAccountLabels(code, role)).toMatchObject({ position: label, department: "" });
    }
  });
  it("mọi mã chức vụ và phòng ban trong bảng có nhãn không rỗng ở cả tiếng Việt và tiếng Anh", () => {
    for (const table of [POSITION_CODES, DEPARTMENT_CODES]) {
      expect(Object.keys(table).length).toBeGreaterThan(0);
      for (const [code, l] of Object.entries(table)) {
        expect(l.vi.trim(), `vi ${code}`).not.toBe("");
        expect(l.en.trim(), `en ${code}`).not.toBe("");
      }
    }
  });
});

async function world() {
  const { db } = await makeDb();
  const mk = async (empCode: string, role: Role, active = true) => {
    const [u] = await db.insert(users).values({ empCode, name: `Tên ${empCode}`, passwordHash: "bi-mat-bcrypt", role, active }).returning();
    return u;
  };
  /** Tắt công tắc bằng đúng đường của ticket 01 (quản trị đặt cờ). */
  const turnOff = async () => {
    const a = await mk("qt_it_09", "admin");
    await setQuickLoginEnabled(db, { id: a.id, empCode: a.empCode, name: a.name, role: "admin", farmIds: [] }, false);
  };
  return { db, mk, turnOff };
}
const denied = async (p: Promise<unknown>) => p.then(() => null, (e: { code?: string; message?: string }) => e);

describe("danh sách đăng nhập nhanh", () => {
  it("có quản trị, loại tài khoản đã khoá; xếp nhóm theo bảng ADR, Khác kế cuối, công nhân cuối cùng; trong nhóm theo tên đăng nhập; không có dữ liệu mật khẩu", async () => {
    const { db, mk } = await world();
    await mk("qt_it_01", "admin");
    await mk("AD01", "admin");
    await mk("tk_kho_01", "storekeeper");
    await mk("gd_bgd_01", "director");
    await mk("tp_rnd_02", "rnd");
    await mk("tp_rnd_01", "rnd");
    await mk("ktv_xn_01", "lab");
    await mk("CN01", "worker");
    await mk("cn_tg1_01", "worker");
    await mk("tt_tg1_01", "farm_lead");
    await mk("TT09", "farm_lead");
    await mk("tp_kt_01", "technical", false);
    const list = await listQuickLoginAccounts(db);
    expect(list.map((a) => a.empCode)).toEqual([
      "gd_bgd_01", "tp_rnd_01", "tp_rnd_02", "ktv_xn_01", "tk_kho_01", "qt_it_01", "tt_tg1_01", "AD01", "TT09", "cn_tg1_01", "CN01",
    ]);
    expect(list.find((a) => a.empCode === "tt_tg1_01")).toMatchObject({ position: "Trưởng trại", department: "Sản xuất TG1" });
    expect(list.find((a) => a.empCode === "TT09")).toMatchObject({ position: "Trưởng trại", department: "" });
    // cùng một phòng ban có thể thành hai nhóm (trưởng trại rồi công nhân; hai nhóm "Khác"): UI phải đánh khoá theo chỉ số nhóm, không theo tên
    expect(list.filter((a) => a.department === "Sản xuất TG1")).toHaveLength(2);
    expect(list.filter((a) => a.department === "")).toHaveLength(3); // AD01, TT09, CN01
    for (const a of list) {
      expect(Object.keys(a).sort()).toEqual(["department", "empCode", "id", "name", "position"]);
      expect(JSON.stringify(a)).not.toContain("bi-mat-bcrypt");
    }
  });

  it("rỗng khi công tắc tắt", async () => {
    const { db, mk, turnOff } = await world();
    await mk("tp_rnd_01", "rnd");
    expect(await listQuickLoginAccounts(db)).toHaveLength(1);
    await turnOff();
    expect(await listQuickLoginAccounts(db)).toEqual([]);
  });
});

describe("đăng nhập nhanh", () => {
  it("trả về tài khoản (kèm phạm vi trại) khi hợp lệ", async () => {
    const { db, mk } = await world();
    const u = await mk("tp_rnd_01", "rnd");
    const actor = await quickLoginUser(db, u.id);
    expect(actor).toMatchObject({ id: u.id, empCode: "tp_rnd_01", role: "rnd", farmIds: [] });
  });

  it("quản trị vào được", async () => {
    const { db, mk } = await world();
    const admin = await mk("qt_it_01", "admin");
    expect(await quickLoginUser(db, admin.id)).toMatchObject({ id: admin.id, role: "admin" });
  });

  it("quản trị khi tắt công tắc, tài khoản đã khoá, định danh không tồn tại, định danh sai kiểu và công tắc tắt đều bị từ chối bằng cùng một mã lỗi và cùng thông báo", async () => {
    const { db, mk, turnOff } = await world();
    const admin = await mk("qt_it_01", "admin");
    const locked = await mk("tp_kt_01", "technical", false);
    const ok = await mk("tp_rnd_01", "rnd");
    const errs = [
      await denied(quickLoginUser(db, locked.id)),
      await denied(quickLoginUser(db, 987654)),
      await denied(quickLoginUser(db, Number.NaN)),
      await denied(quickLoginUser(db, 1.5)),
      await denied(quickLoginUser(db, 0)),
      await denied(quickLoginUser(db, -3)),
      await denied(quickLoginUser(db, 9999999999)), // vượt int4 của cột id: vẫn phải là lỗi từ chối, không phải lỗi Postgres
      await denied(quickLoginUser(db, 2147483648)),
    ];
    await turnOff();
    errs.push(await denied(quickLoginUser(db, ok.id)), await denied(quickLoginUser(db, admin.id)));
    for (const e of errs) {
      expect(e?.code).toBe("forbidden");
      expect(e?.message).toBe(QUICK_LOGIN_DENIED);
    }
  });
});
