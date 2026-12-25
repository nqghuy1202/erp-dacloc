"use client";
import { useEffectiveDark, useThemeMode } from "@/components/theme-mode";

/** Dòng chọn sáng/tối ở trang "Thêm". */
export function ThemeRow({ label, light, dark }: { label: string; light: string; dark: string }) {
  const { setMode } = useThemeMode();
  const isDark = useEffectiveDark();
  return (
    <div className="dong"><span className="dong-chu text-[16px]">{label}</span>
      <span className="chon-doi">
        <button type="button" aria-pressed={!isDark} onClick={() => setMode("light")}>{light}</button>
        <button type="button" aria-pressed={isDark} onClick={() => setMode("dark")}>{dark}</button>
      </span>
    </div>
  );
}
