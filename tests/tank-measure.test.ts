import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { tanks } from "@/lib/db/schema";
import { importTanks } from "@/server/catalog";
import { fmtTankSize } from "@/lib/i18n";
import { makeWorld, type World } from "./helpers";

let w: World;
beforeEach(async () => { w = await makeWorld(); });
const byCode = async (code: string) => (await w.db.select().from(tanks).where(eq(tanks.code, code)))[0];

describe("E5-02 bể có diện tích, thể tích không bắt buộc", () => {
  it("import bể chỉ có diện tích (kể cả dấu phẩy) → lưu, thể tích trống, diện tích đúng", async () => {
    const r = await importTanks(w.db, { ...w.actors.admin, role: "technical" }, [
      { farmCode: "T1", code: "T1-AO1", areaM2: "12,25" },
      { farmCode: "T1", code: "T1-AO2", areaM2: 30, volumeM3: "", address: "Ấp 1", nameOnCert: "Ao số 2" },
    ]);
    expect(r).toMatchObject({ saved: 2, errors: [] });
    const a = await byCode("T1-AO1");
    expect(a.areaM2).toBe(12.25);
    expect(a.volumeM3).toBeNull();
    const b = await byCode("T1-AO2");
    expect(b).toMatchObject({ areaM2: 30, volumeM3: null, address: "Ấp 1", nameOnCert: "Ao số 2" });
  });

  it("dòng không có cả thể tích lẫn diện tích → invalid_row, dòng hợp lệ cùng tệp vẫn lưu", async () => {
    const r = await importTanks(w.db, { ...w.actors.admin, role: "technical" }, [
      { farmCode: "T1", code: "T1-X1" },
      { farmCode: "T1", code: "T1-X2", volumeM3: "", areaM2: "  " },
      { farmCode: "T1", code: "T1-X3", areaM2: "abc" },
      { farmCode: "T1", code: "T1-X4", areaM2: 5 },
    ]);
    expect(r.saved).toBe(1);
    expect(r.errors.map((e) => [e.row, e.reason])).toEqual([[1, "invalid_row"], [2, "invalid_row"], [3, "invalid_row"]]);
    expect(await byCode("T1-X1")).toBeUndefined();
    expect(await byCode("T1-X4")).toBeDefined();
  });

  it("định dạng cũ (chỉ thể tích) vẫn chạy; import không ghi được mã nhận diện/đối tượng/giấy", async () => {
    const r = await importTanks(w.db, { ...w.actors.admin, role: "technical" }, [
      { farmCode: "T1", code: "T1-OLD", volumeM3: "25", identCode: "HACK", registeredSpeciesId: 1, certId: 1 } as never,
    ]);
    expect(r.saved).toBe(1);
    const t = await byCode("T1-OLD");
    expect(t).toMatchObject({ volumeM3: 25, areaM2: null, identCode: null, registeredSpeciesId: null, certId: null });
  });

  it("DB chặn bể không có số đo nào", async () => {
    await expect(w.db.insert(tanks).values({ farmId: w.farms.t1.id, code: "T1-BAD", volumeM3: null, areaM2: null })).rejects.toThrow();
  });
});

describe("fmtTankSize", () => {
  it("có thể tích → m³", () => {
    expect(fmtTankSize("vi", { volumeM3: 20, areaM2: 5 })).toBe("20 m³");
    expect(fmtTankSize("vi", { volumeM3: 12.5 })).toBe("12,5 m³");
  });
  it("thể tích trống → diện tích m², dấu thập phân theo ngôn ngữ", () => {
    expect(fmtTankSize("vi", { volumeM3: null, areaM2: 12.25 })).toBe("12,25 m²");
    expect(fmtTankSize("en", { volumeM3: null, areaM2: 12.25 })).toBe("12.25 m²");
  });
  it("cả hai trống → gạch ngang", () => {
    expect(fmtTankSize("vi", { volumeM3: null, areaM2: null })).toBe("—");
  });
});
