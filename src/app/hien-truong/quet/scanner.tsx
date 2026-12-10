"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Camera, CircleAlert, Flashlight } from "lucide-react";
import { FieldBanner } from "@/components/field/ui";
import { resolveHref, scanView, type ScanState } from "@/lib/field/scan";

type Detector = { detect: (s: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/** Quét QR bể (→ M2) hoặc QR lô (→ S14). Không có camera/BarcodeDetector → nhập mã tay (ma trận M5). */
export function Scanner({ resolveUrl }: { resolveUrl: string }) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScanState>("idle");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [torch, setTorch] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const stream = useRef<MediaStream | null>(null);

  async function go(raw: string) {
    const v = raw.trim();
    if (!v || busy.current) return;
    const m = v.match(/\/truy-xuat\/([\w-]+)/);
    if (m) return router.push(`/truy-xuat/${m[1]}`);
    const url = resolveHref(resolveUrl, v)!;
    busy.current = true; setPending(true); setErr("");
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw new Error("http");
      const j = (await r.json()) as { href?: string };
      if (j.href) router.push(j.href); else setErr("Mã không thuộc hệ thống");
    } catch { setErr("Không tra được mã, kiểm tra mạng rồi bấm Mở lại"); }
    finally { busy.current = false; setPending(false); }
  }

  async function start() {
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    if (!BD || !navigator.mediaDevices?.getUserMedia) { setState("unsupported"); return; }
    setState("starting");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (video.current) { video.current.srcObject = stream.current; await video.current.play(); }
      setState("on");
      const det = new BD({ formats: ["qr_code"] });
      const tick = async () => {
        if (!video.current || !stream.current) return;
        try { const r = await det.detect(video.current); if (r[0]) { stop(); return go(r[0].rawValue); } } catch { /* khung lỗi, thử tiếp */ }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch { setState("denied"); }
  }
  function stop() { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; }
  useEffect(() => stop, []);
  async function toggleTorch() {
    const track = stream.current?.getVideoTracks()[0];
    try { await track?.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] }); setTorch(!torch); } catch { /* máy không hỗ trợ */ }
  }

  const view = scanView(state);
  return (
    <>
      {view.banner === "denied" ? <FieldBanner tone="warn" title="Không có quyền camera">Nhập mã bên dưới, hoặc cho phép camera trong cài đặt rồi bấm Quét lại.</FieldBanner> : null}
      {view.banner === "unsupported" ? <FieldBanner tone="warn" title="Máy chưa hỗ trợ quét">Nhập mã bên dưới.</FieldBanner> : null}
      {view.finder ? (
        <div className={`hf-finder${state === "on" ? " hf-live" : ""}${view.banner ? "" : " hf-mt"}`}>
          <video ref={video} playsInline muted className={state === "on" ? "absolute inset-0 h-full w-full object-cover" : "hidden"} />
          {state === "on" ? <span className="hf-frame" aria-hidden /> : null}
          {view.scanButton ? <button type="button" onClick={start} className="hf-btn hf-shadow"><Camera size={22} aria-hidden />Quét</button> : null}
          {view.waiting ? <div className="hf-wait" role="status"><span className="hf-spin" aria-hidden />Đang mở camera</div> : null}
          {view.hint ? <span className="hf-msg">Đưa mã QR vào khung</span> : null}
          {view.torch ? <button type="button" onClick={toggleTorch} aria-pressed={torch} aria-label="Bật đèn" className="hf-torch hf-glass"><Flashlight size={22} aria-hidden /></button> : null}
        </div>
      ) : null}
      <form onSubmit={(e) => { e.preventDefault(); void go(code); }} className="hf-pad hf-mt" noValidate>
        <label htmlFor="code" className="hf-lbl">Mã bể hoặc mã lô</label>
        <input id="code" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" aria-invalid={err ? true : undefined} aria-describedby={err ? "code-err" : undefined} className="hf-input hf-left" />
        {err ? <p id="code-err" role="alert" className="hf-field-err"><CircleAlert size={18} aria-hidden />{err}</p> : null}
        <button type="submit" disabled={pending} className={`hf-btn hf-mt${view.primary === "open" ? "" : " hf-gray hf-h48"}`}>{pending ? <span className="hf-spin" aria-hidden /> : null}Mở</button>
      </form>
    </>
  );
}
