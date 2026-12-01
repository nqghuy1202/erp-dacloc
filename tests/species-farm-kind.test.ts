import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { farms, species, stages } from "@/lib/db/schema";
import { translator } from "@/lib/i18n";
import { createFarm } from "@/server/catalog";
import { seedCatalog } from "@/server/catalog-seed";
import { makeDb, makeWorld } from "./helpers";

describe("E5-02 loài tôm hùm theo danh mục (migration 0003)", () => {
  it("nạp danh mục: đúng một loài II17 Tôm hùm bông và một loài II23 Tôm hùm xanh, có tên khoa học và giai đoạn", async () => {
    const { db } = await makeDb();
    await seedCatalog(db);
    for (const [catalogCode, nameVi, scientificName] of [
      ["II17", "Tôm hùm bông", "Panulirus ornatus"],
      ["II23", "Tôm hùm xanh", "Panulirus versicolor"],
    ]) {
      const rows = await db.select().from(species).where(eq(species.catalogCode, catalogCode));
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ nameVi, scientificName });
      const st = await db.select().from(stages).where(eq(stages.speciesId, rows[0].id));
      expect(st.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("thêm loài thứ hai với mã danh mục đã có bị từ chối", async () => {
    const { db } = await makeDb();
    await seedCatalog(db);
    await expect(db.insert(species).values({ code: "DUP", nameVi: "Trùng", nameEn: "Dup", catalogCode: "II17" })).rejects.toThrow();
  });

  it("loài có sẵn giữ mã cũ và chưa gắn mã danh mục", async () => {
    const { db } = await makeDb();
    await seedCatalog(db);
    const all = await db.select().from(species);
    for (const code of ["VAN", "SEA", "LOB"]) {
      const s = all.find((x) => x.code === code);
      expect(s).toBeTruthy();
      expect(s!.catalogCode).toBeNull();
    }
  });
});

describe("E5-02 loại trại nuôi thương phẩm", () => {
  it("quản trị tạo được trại grow_out; bố mẹ và giống vẫn tạo được", async () => {
    const { db, actors } = await makeWorld();
    const mk = (code: string, kind: "broodstock" | "hatchery" | "grow_out") => createFarm(db, actors.admin, { code, name: `Trại ${code}`, kind });
    await mk("TP1", "grow_out");
    await mk("BM9", "broodstock");
    await mk("GG9", "hatchery");
    const rows = await db.select().from(farms);
    expect(rows.find((f) => f.code === "TP1")?.kind).toBe("grow_out");
    expect(rows.find((f) => f.code === "BM9")?.kind).toBe("broodstock");
    expect(rows.find((f) => f.code === "GG9")?.kind).toBe("hatchery");
  });

  it("nhãn loại trại có cả tiếng Việt và tiếng Anh", () => {
    expect(translator("vi")("farm.kind.grow_out")).toBe("Trại nuôi thương phẩm");
    expect(translator("en")("farm.kind.grow_out")).toBe("Grow-out farm");
  });
});
