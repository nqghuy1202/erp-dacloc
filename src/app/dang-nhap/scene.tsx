import "./scene.css";

// Hình của trang đăng nhập, mọi cỡ màn dùng chung: dãy bể ương tròn nhìn từ trên xuống, mặt nước gợn từ chỗ sục khí.
// Chỉ để trang trí (aria-hidden); vài bể có gợn lan chậm, đứng yên khi máy tắt chuyển động.
const R = 200, STEP = 446;
/** Chỗ sục khí lệch khỏi tâm bể, để các bể không giống hệt nhau. */
const AIR = [[-52, 26], [44, -38], [14, 54], [-30, -40], [58, 20]] as const;

const TANKS = Array.from({ length: 4 }, (_, row) => Array.from({ length: 4 }, (_, col) => {
  const i = row * 4 + col;
  const [dx, dy] = AIR[(i * 3 + row) % AIR.length];
  return { i, x: col * STEP + (row % 2 ? 0 : STEP / 2) - 110, y: row * STEP * 0.88 + 120, dx, dy, live: i === 1 || i === 7 };
})).flat();

export function LoginScene({ id }: { id: string }) {
  return (
    <svg aria-hidden className="canh" viewBox="0 0 1200 1200" preserveAspectRatio="xMidYMid slice">
      <defs><clipPath id={id}><circle r={R - 11} /></clipPath></defs>
      {TANKS.map(({ i, x, y, dx, dy, live }) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle className="canh-thanh" r={R} />
          <g clipPath={`url(#${id})`}>
            <circle className={live ? "canh-nuoc canh-nuoc-sang" : "canh-nuoc"} r={R} />
            <g transform={`translate(${dx} ${dy})`}>
              {[14, 30, 48, 68, 90, 114, 140, 168, 198, 230].map((r) => <circle key={r} className="canh-gon" r={r} style={{ opacity: 0.46 - r / 640 }} />)}
              {live ? [0, 1, 2].map((n) => <circle key={n} className="canh-lan" r={240} style={{ animationDelay: `${-n * 3 - i * 0.7}s` }} />) : null}
              <circle className="canh-khi" r={3.5} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
