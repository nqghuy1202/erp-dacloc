"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Minus, Plus, TriangleAlert } from "lucide-react";
import { enqueue, flush } from "@/lib/outbox";
import { toast } from "@/components/ui/form";
import { cn } from "@/components/ui/cn";
import { FIELD_BTN } from "@/components/field/ui";
import { checkFeed, checkLoss, checkWater, lossCount, showNum, stepQty, waterState, type Range } from "@/lib/field/log";

type Kind = "feed" | "water" | "loss";
type Mat = { id: number; name: string; unit: string; group: string };
/** Chỉ tiêu đang theo dõi (Khai báo › Chỉ tiêu); limits = khoảng đo được */
type Param = { code: string; name: string; unit: string; limits: Range };

export function LogForm({ tankId, taskId, initialKind, materials, params, thresholds: thr, lastFeed, next, estimated }: {
  tankId: number; taskId?: number; initialKind: Kind; materials: Mat[]; params: Param[]; thresholds: Record<string, Range | undefined>;
  lastFeed: { materialId: number | null; qty: number | null; at: string; by: string } | null; next: { id: number; code: string } | null; estimated: number;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>(initialKind);
  const feeds = materials.filter((m) => m.group === "feed");
  const [mat, setMat] = useState<number | undefined>((materials.find((m) => m.id === lastFeed?.materialId) ?? feeds[0])?.id);
  const [qty, setQty] = useState(lastFeed?.qty ? showNum(lastFeed.qty) : "0,5");
  const [water, setWater] = useState<Record<string, string>>({});
  const [loss, setLoss] = useState("1");
  const [busy, setBusy] = useState(false);
  const unit = materials.find((m) => m.id === mat)?.unit ?? "kg";
  const states = useMemo(() => Object.fromEntries(params.map((p) => [p.code, waterState(water[p.code] ?? "", p.limits, thr[p.code])])), [water, params, thr]);

  const step = (d: number) => setQty((q) => stepQty(q, d));

  async function save() {
    const base = { id: crypto.randomUUID(), tankId, recordedAt: new Date().toISOString(), taskId };
    let item: Record<string, unknown>;
    if (kind === "feed") {
      const r = checkFeed(mat, qty);
      if (!r.ok) return toast(r.message, "bad");
      item = { ...base, kind, ...r.value };
    } else if (kind === "water") {
      const r = checkWater(water, Object.fromEntries(params.map((p) => [p.code, p.limits])));
      if (!r.ok) return toast(r.message, "bad");
      item = { ...base, kind, water: r.value };
    } else {
      const r = checkLoss(loss);
      if (!r.ok) return toast(r.message, "bad");
      item = { ...base, kind, lossPct: r.value };
    }
    setBusy(true);
    try {
      await enqueue(item as never);
      const r = await flush();
      const rej = r.rejected.find((x) => x.id === item.id);
      if (rej) { toast(rej.error === "forbidden" ? "Bể này không được giao cho bạn" : rej.error === "banned_material" ? "Vật tư cấm dùng" : "Không lưu được dòng này", "bad"); return; }
      toast(`Đã lưu · ${navigator.onLine ? "đã đồng bộ" : "chờ mạng"}`);
      if (next) router.push(`/hien-truong/be/${next.id}?loai=${kind === "water" ? "nuoc" : kind === "loss" ? "hh" : "an"}`);
      else router.push("/hien-truong");
      router.refresh();
    } finally { setBusy(false); }
  }

  const seg = (k: Kind, label: string) => (
    <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{label}</button>
  );

  return (
    <>
      <div role="group" aria-label="Loại ghi" className="hf-seg hf-c3 hf-tall hf-mt">
        {seg("feed", "Cho ăn")}{seg("water", "Nước")}{seg("loss", "Hao hụt")}
      </div>

      {kind === "feed" ? (
        <>
          <div className="hf-cap" id="feed-cap">Thức ăn</div>
          <div className="hf-group" role="radiogroup" aria-labelledby="feed-cap">
            {feeds.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={mat === m.id} onClick={() => setMat(m.id)} className="hf-cell">
                <span className="hf-grow hf-t17r">{m.name}</span>
                {mat === m.id ? <Check className="hf-check" aria-hidden /> : null}
              </button>
            ))}
          </div>
          <div className="hf-cap"><label htmlFor="qty">Lượng ({unit})</label></div>
          <div className="hf-group">
            <div className="hf-stepper">
              <button type="button" onClick={() => step(-0.1)} aria-label="Giảm 0,1"><Minus aria-hidden /></button>
              <input id="qty" inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} className="hf-input hf-big" />
              <button type="button" onClick={() => step(0.1)} aria-label="Tăng 0,1"><Plus aria-hidden /></button>
            </div>
          </div>
          {lastFeed ? <p className="hf-foot">Lần trước {new Date(lastFeed.at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} · {materials.find((m) => m.id === lastFeed.materialId)?.name} {lastFeed.qty != null ? `${showNum(lastFeed.qty)} ${materials.find((m) => m.id === lastFeed.materialId)?.unit ?? ""}`.trim() : ""} · {lastFeed.by}</p> : null}
        </>
      ) : null}

      {kind === "water" ? (
        <>
          <div className="hf-wgrid hf-mt">
            {params.map(({ code: k, name: label, unit: u }) => {
              const st = states[k]; const t = thr[k]; const bad = st === "out" || st === "invalid";
              return (
                <div key={k} className="hf-wcard">
                  <label htmlFor={`w-${k}`} className="hf-flabel">{label}{u ? ` ${u}` : ""}</label>
                  <input id={`w-${k}`} inputMode="decimal" value={water[k] ?? ""} placeholder="—" onChange={(e) => setWater((w) => ({ ...w, [k]: e.target.value }))}
                    aria-invalid={bad} aria-describedby={`w-${k}-h`} className="hf-input hf-big" />
                  <span id={`w-${k}-h`} className={cn("hf-hint hf-num", bad && "hf-err")}>
                    {bad ? <TriangleAlert size={14} aria-hidden /> : null}
                    {st === "invalid" ? "Giá trị phi lý" : t ? `${st === "out" ? "Ngoài ngưỡng " : ""}${showNum(t[0])}–${showNum(t[1])}` : ""}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="hf-foot">Bỏ trống ô không đo. Cần ít nhất 1 chỉ số. Ô ngoài ngưỡng vẫn lưu được và tạo cảnh báo cho trưởng trại.</p>
        </>
      ) : null}

      {kind === "loss" ? (
        <>
          <div className="hf-cap"><label htmlFor="loss">Hao hụt ước lượng (%)</label></div>
          <div className="hf-group"><div className="hf-stack"><input id="loss" inputMode="decimal" value={loss} onChange={(e) => setLoss(e.target.value)} className="hf-input hf-big" /></div></div>
          <p className="hf-foot hf-num text-center">≈ {lossCount(estimated, loss).toLocaleString("vi-VN")} con</p>
        </>
      ) : null}

      <div className="hf-cta">
        <button type="button" onClick={save} disabled={busy} aria-busy={busy} className={cn(FIELD_BTN.primary, "hf-shadow")}>
          {busy ? <span className="hf-spin" aria-hidden /> : null}
          {busy ? "Đang lưu…" : next ? <>Lưu · sang <span className="hf-mono">{next.code}</span></> : "Lưu"}
        </button>
      </div>
    </>
  );
}
