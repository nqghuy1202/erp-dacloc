import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Hồi quy: enqueue tự gọi flush, màn ghi gọi flush ngay sau đó → cùng dòng gửi hai lần, lần sau bị từ chối và màn báo
// "Không lưu được" dù đã lưu. Hai lần gọi chồng nhau phải chung một lượt gửi và cùng nhận kết quả.

beforeEach(() => {
  const rows = new Map<string, { id: string }>();
  const req = <T,>(result: T) => { const r = { result, onsuccess: null as null | (() => void) }; setTimeout(() => r.onsuccess?.(), 1); return r; };
  const store = {
    getAll: () => req([...rows.values()]),
    put: (x: { id: string }) => { rows.set(x.id, x); return req(x.id); },
    delete: (id: string) => { rows.delete(id); return req(undefined); },
  };
  vi.stubGlobal("indexedDB", { open: () => req({ transaction: () => ({ objectStore: () => store }) }) });
  vi.stubGlobal("navigator", { onLine: true });
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); });

it("hai lần flush chồng nhau chỉ gửi một lần và cùng nhận kết quả; lượt sau vẫn gửi được", async () => {
  const post = vi.fn(async (_url: string, init: { body: string }) => {
    const { items } = JSON.parse(init.body) as { items: { id: string }[] };
    return { ok: true, status: 200, json: async () => ({ results: items.map((i) => ({ id: i.id, status: "rejected", error: "x" })) }) };
  });
  vi.stubGlobal("fetch", post);
  const { enqueue, flush, pendingItems } = await import("@/lib/outbox");
  const row = (id: string) => ({ id, tankId: 1, kind: "feed", recordedAt: "2026-12-25T00:00:00Z" });

  await enqueue(row("a"));
  const [one, two] = await Promise.all([flush(), flush()]);
  expect(post).toHaveBeenCalledTimes(1);
  expect(one.rejected).toEqual([{ id: "a", status: "rejected", error: "x" }]);
  expect(two).toEqual(one);
  expect(await pendingItems()).toEqual([]);

  await enqueue(row("b"));
  await flush();
  expect(post).toHaveBeenCalledTimes(2);
});
