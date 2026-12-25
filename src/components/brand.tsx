import Image from "next/image";

// Logo Đắc Lộc (tải từ thuysandacloc.vn, 115×125). Luôn đặt trên nền trung tính — design-spec 12 §5.
// nợ: ảnh gốc chỉ 115×125px nên logo cao >60px bị mềm, nâng cấp khi có file logo gốc (SVG/PNG ≥ 512px) thì thay public/brand/logo-dacloc.png
export function BrandLogo({ className }: { className?: string }) {
  return <Image src="/brand/logo-dacloc.png" alt="Logo Đắc Lộc" width={115} height={125} priority className={`rounded-ctl bg-[var(--app-logo-bg)] p-0.5 ${className ?? ""}`} />;
}
