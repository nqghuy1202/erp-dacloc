import { describe, expect, it } from "vitest";
import { groupTanks, waterLine, type TankInput } from "@/lib/field/tanks";

const t = (code: string, over: Partial<TankInput> = {}): TankInput => ({ id: Number(code.slice(1)), code, hasLot: false, status: "empty", ...over });

describe("groupTanks — hai nhóm của Bể của tôi", () => {
  const rows = [
    t("B03", { hasLot: true, stageName: "PL5", status: "in_use" }),
    t("B01", { hasLot: true, stageName: "Nauplius", status: "in_use" }),
    t("B02"),
    t("B05", { status: "cleaning" }),
  ];
  it("bể có lô ở nhóm đang ương, mỗi nhóm xếp theo mã", () => {
    const g = groupTanks(rows);
    expect(g.rearing.map((x) => x.code)).toEqual(["B01", "B03"]);
    expect(g.idle.map((x) => x.code)).toEqual(["B02", "B05"]);
    expect(g.rearing[0].sub).toBe("Nauplius");
  });
  it("bể không có lô ghi Trống hoặc Chờ vệ sinh theo trạng thái bể, không có dòng chỉ số", () => {
    const g = groupTanks(rows);
    expect(g.idle.map((x) => x.sub)).toEqual(["Trống", "Chờ vệ sinh"]);
    expect(g.idle.every((x) => x.waterLine === null)).toBe(true);
  });
  it("danh sách rỗng: hai nhóm rỗng, không ném lỗi", () => {
    expect(groupTanks([])).toEqual({ rearing: [], idle: [] });
  });
  it("mọi bể đều không có lô: nhóm đang ương rỗng", () => {
    const g = groupTanks([t("B02"), t("B01")]);
    expect(g.rearing).toEqual([]);
    expect(g.idle.map((x) => x.code)).toEqual(["B01", "B02"]);
  });
  it("nhãn cảnh báo lấy phần trước dấu chấm giữa; không cảnh báo thì null", () => {
    const g = groupTanks([t("B01", { hasLot: true, stageName: "PL", alertTitle: "pH thấp · B01" }), t("B02", { hasLot: true, stageName: "PL" })]);
    expect(g.rearing[0].alertLabel).toBe("pH thấp");
    expect(g.rearing[1].alertLabel).toBeNull();
  });
  it("bể không có lô nhưng có cảnh báo: vẫn ở nhóm không có lô, vẫn có nhãn", () => {
    const g = groupTanks([t("B02", { alertTitle: "Khẩn · B02" })]);
    expect(g.rearing).toEqual([]);
    expect(g.idle[0].alertLabel).toBe("Khẩn");
  });
  it("dòng chỉ số của bể đang ương lấy từ lần đo", () => {
    const g = groupTanks([t("B01", { hasLot: true, stageName: "PL", water: { ph: 7.8, temp: 29.5 } }), t("B02", { hasLot: true, stageName: "PL" })]);
    expect(g.rearing.map((x) => x.waterLine)).toEqual(["pH 7,8 · 29,5°C", "Chưa đo nước"]);
  });
});

describe("waterLine — dòng chỉ số nước", () => {
  it("pH 7,8 nhiệt độ 29,5 dùng dấu phẩy", () => expect(waterLine({ ph: 7.8, temp: 29.5 })).toBe("pH 7,8 · 29,5°C"));
  it("chưa có lần đo: Chưa đo nước", () => {
    expect(waterLine(null)).toBe("Chưa đo nước");
    expect(waterLine(undefined)).toBe("Chưa đo nước");
  });
  it("chỉ có pH: nhiệt độ là gạch ngang", () => expect(waterLine({ ph: 7.8 })).toBe("pH 7,8 · —°C"));
  it("chỉ có nhiệt độ: pH là gạch ngang", () => expect(waterLine({ temp: 29 })).toBe("pH — · 29°C"));
  it("giá trị không phải số: gạch ngang", () => expect(waterLine({ ph: null, temp: "x" })).toBe("pH — · —°C"));
});
