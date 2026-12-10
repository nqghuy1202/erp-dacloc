import { describe, expect, it } from "vitest";
import { ackVisible, alertActions, severityLabel, type AlertActionInput } from "@/lib/field/alerts";

const base: AlertActionInput = { role: "worker", hasTank: true, hasLot: false, status: "open", online: true };
const run = (over: Partial<AlertActionInput>) => alertActions({ ...base, ...over });

describe("alertActions — nút của một cảnh báo ở M4", () => {
  it("công nhân, gắn bể, đang mở, có mạng: chỉ Đo lại", () => {
    expect(run({})).toEqual(["remeasure"]);
  });
  it("trưởng trại, gắn lô, đang mở, có mạng: Mở lô và Xác nhận", () => {
    expect(run({ role: "farm_lead", hasTank: false, hasLot: true })).toEqual(["openLot", "ack"]);
  });
  it("cùng đầu vào nhưng mất mạng: chỉ Mở lô", () => {
    expect(run({ role: "farm_lead", hasTank: false, hasLot: true, online: false })).toEqual(["openLot"]);
  });
  it("trưởng trại, cảnh báo đã xác nhận hoặc đã đóng: không có Xác nhận", () => {
    expect(run({ role: "farm_lead", hasLot: true, status: "ack" })).toEqual(["openLot"]);
    expect(run({ role: "farm_lead", hasLot: true, status: "closed" })).toEqual(["openLot"]);
  });
  it("công nhân, không gắn bể: không nút", () => {
    expect(run({ hasTank: false, hasLot: true })).toEqual([]);
  });
  it("trưởng trại không gắn lô: không có Mở lô, vẫn có Xác nhận", () => {
    expect(run({ role: "farm_lead", hasTank: true })).toEqual(["ack"]);
  });
  it("công nhân không bao giờ có Xác nhận hay Mở lô", () => {
    expect(run({ hasLot: true })).toEqual(["remeasure"]);
  });
});

describe("ackVisible — luật mạng của nút Xác nhận", () => {
  it("chỉ hiện khi chắc chắn có mạng", () => {
    expect(ackVisible(true)).toBe(true);
    expect(ackVisible(false)).toBe(false);
    expect(ackVisible(null)).toBe(false);
  });
});

describe("severityLabel", () => {
  it("khẩn -> Khẩn", () => expect(severityLabel("bad")).toBe("Khẩn"));
  it("mức khác (kể cả lạ) -> Theo dõi", () => {
    expect(severityLabel("warn")).toBe("Theo dõi");
    expect(severityLabel("xyz")).toBe("Theo dõi");
    expect(severityLabel(null)).toBe("Theo dõi");
  });
});
