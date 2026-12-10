import { describe, expect, it } from "vitest";
import { activeTab } from "@/lib/field/tabs";

describe("activeTab — ô tab đang chọn của hiện trường", () => {
  it("gốc hiện trường là tab Hôm nay", () => expect(activeTab("/hien-truong")).toBe("today"));
  it("trang ghi nhật ký của bể 12 sáng tab Bể", () => expect(activeTab("/hien-truong/be/12")).toBe("tanks"));
  it("danh sách bể là tab Bể", () => expect(activeTab("/hien-truong/be")).toBe("tanks"));
  it("Quét, Cảnh báo, Tôi đúng tab tương ứng", () => {
    expect(activeTab("/hien-truong/quet")).toBe("scan");
    expect(activeTab("/hien-truong/canh-bao")).toBe("alerts");
    expect(activeTab("/hien-truong/toi")).toBe("me");
  });
  it("Hôm nay chỉ sáng khi đường dẫn đúng bằng gốc", () => {
    expect(activeTab("/hien-truong/khong-co")).toBeNull();
    expect(activeTab("/")).toBeNull();
  });
});
