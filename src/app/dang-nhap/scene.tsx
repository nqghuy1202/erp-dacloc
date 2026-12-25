import "./scene.css";

// Nền màn đăng nhập, hai cỡ màn dùng chung: bể ương ban đêm, tôm giống bơi, bọt khí nổi, ba lớp sóng trượt.
// Chỉ để trang trí (aria-hidden), đứng yên khi máy tắt chuyển động. Tôm đặt ở mép và trên/dưới giữa khung để thẻ đăng nhập không che hết.
const PERIOD = 480; // bề rộng một nhịp sóng; lớp sóng trượt đúng một nhịp rồi lặp lại

function wave(y: number, amp: number) {
  let d = `M ${-PERIOD} ${y}`;
  for (let x = -PERIOD; x < 1440 + PERIOD; x += PERIOD) d += ` q ${PERIOD / 4} ${-amp} ${PERIOD / 2} 0 t ${PERIOD / 2} 0`;
  return `${d} V 900 H ${-PERIOD} Z`;
}

const SHRIMP = [[150, 150, 2.4, -12], [1220, 110, 2, 10], [90, 560, 1.6, 8], [1290, 480, 2.6, -8], [640, 60, 1.3, -10], [820, 730, 1.5, 6], [560, 780, 1, -6], [330, 750, 1.8, 12], [1080, 760, 1.4, -4]] as const;
const BUBBLES = [[120, 420, 8], [146, 380, 4], [1330, 320, 7], [1352, 280, 4], [600, 150, 5], [840, 110, 6], [280, 90, 5], [1040, 70, 4], [700, 800, 5], [1180, 640, 5], [860, 170, 3], [220, 680, 6]] as const;

export function LoginScene() {
  return (
    <svg aria-hidden className="canh" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="canh-nuoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04211a" /><stop offset="1" stopColor="#0c5a41" /></linearGradient></defs>
      <rect width="1440" height="900" fill="url(#canh-nuoc)" />
      <path className="canh-tia" d="M260 0h120L200 900H-60zM690 0h90l-60 900H520zM1120 0h100l80 900h-220z" />
      {BUBBLES.map(([x, y, r], i) => <circle key={i} className="canh-bot" cx={x} cy={y} r={r} style={{ animationDelay: `${-i * 0.9}s` }} />)}
      {SHRIMP.map(([x, y, k, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`} opacity={0.45 + (i % 3) * 0.18}>
          <g className="canh-tom" style={{ animationDelay: `${-i * 1.3}s` }}>
            <path d="M4 20C6 8 20 2 34 6c10 3 16 12 13 22-1 4-5 6-7 3 2-7-2-15-10-17-8-2-16 1-20 8zM40 31l7 8-10 1zM40 31l-2 10-7-6z" />
            <path className="canh-rau" d="M5 19C-6 12-14 14-24 7M5 21c-12-1-20 3-30 1M14 20l-3 7M19 18l-2 8M24 17l-1 8M29 18l1 7" />
            <circle cx="10" cy="16" r="1.7" fill="#04211a" />
          </g>
        </g>
      ))}
      <path className="canh-song" d={wave(770, 28)} fill="#12805a" opacity=".45" />
      <path className="canh-song canh-song-2" d={wave(815, 32)} fill="#0a4a36" opacity=".8" />
      <path className="canh-song canh-song-3" d={wave(858, 34)} fill="#04211a" />
    </svg>
  );
}
