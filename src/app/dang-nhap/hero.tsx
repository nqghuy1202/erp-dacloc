// Hình minh họa đầu màn đăng nhập điện thoại: tôm giống bơi trong bể ương, vẽ bằng SVG trong mã (chép từ mockup đã duyệt,
// kịch bản dựng .scratch/mobile-apple-design/mockups/src/build.mjs). Màu qua biến `--hf-sea*` của field.css nên có bản sáng và tối;
// không có chữ nào đè lên hình. Nhãn mô tả cho trình đọc màn hình truyền qua `label` (từ từ điển vi/en).

function Shrimp({ x, y, scale, rotate, opacity }: { x: number; y: number; scale: number; rotate: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      <g className="hf-ink">
        <path d="M4 20C6 8 20 2 34 6c10 3 16 12 13 22-1 4-5 6-7 3 2-7-2-15-10-17-8-2-16 1-20 8z" />
        <path d="M40 31l7 8-10 1z" />
        <path d="M40 31l-2 10-7-6z" />
      </g>
      <g className="hf-ln">
        <path d="M5 19C-6 12-14 14-24 7" />
        <path d="M5 21c-12-1-20 3-30 1" />
        <path d="M14 20l-3 7" />
        <path d="M19 18l-2 8" />
        <path d="M24 17l-1 8" />
        <path d="M29 18l1 7" />
      </g>
      <circle cx="10" cy="16" r="1.7" className="hf-bgc" />
    </g>
  );
}

export function LoginHero({ label }: { label: string }) {
  return (
    <svg className="hf-hero mt-0" viewBox="0 0 390 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <rect className="hf-s1" width="390" height="250" />
      <path className="hf-ray" d="M70 0h46L60 250H-10z" />
      <path className="hf-ray" d="M190 0h34l-30 250h-64z" />
      <path className="hf-ray" d="M300 0h30l20 250h-70z" />
      <path className="hf-s2" d="M0 96c40-16 78 12 130 2s92-22 140-8 80 10 120-2v162H0z" />
      <path className="hf-s3" d="M0 150c50-18 96 10 150 0s96-24 150-8 60 8 90 0v108H0z" opacity=".75" />
      <Shrimp x={250} y={52} scale={1.5} rotate={-12} opacity={0.9} />
      <Shrimp x={92} y={112} scale={1.05} rotate={14} opacity={0.75} />
      <Shrimp x={300} y={150} scale={0.8} rotate={-4} opacity={0.6} />
      <Shrimp x={168} y={34} scale={0.6} rotate={8} opacity={0.5} />
      <circle className="hf-bub" cx="46" cy="60" r="6" />
      <circle className="hf-bub" cx="60" cy="38" r="3.5" />
      <circle className="hf-bub" cx="206" cy="128" r="5" />
      <circle className="hf-bub" cx="218" cy="106" r="3" />
      <circle className="hf-bub" cx="352" cy="96" r="4.5" />
      <circle className="hf-bub" cx="130" cy="190" r="4" />
      <path className="hf-bgc" d="M0 214c46-16 90 12 150 4s100-22 150-10 62 10 90 2v40H0z" />
    </svg>
  );
}
