import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./layers.css"; // đầu tiên: khai thứ tự cascade layer
import "./globals.css";
import { Toaster } from "@/components/ui/client";
import { getLocale, getThemeMode } from "@/lib/session";
import { Providers } from "@/components/providers";

// Phông của theme `dacloc`; Next tải lúc build và phục vụ từ chính máy chủ của app. Hiện trường dùng phông hệ thống (field.css).
const jakarta = Plus_Jakarta_Sans({ subsets: ["vietnamese", "latin"], display: "swap", preload: false, variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: { default: "Đắc Lộc ERP", template: "%s · Đắc Lộc ERP" },
  description: "Quản lý sản xuất giống thủy sản và kho — Đắc Lộc",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
  appleWebApp: { capable: true, title: "Đắc Lộc", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#108040" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, mode] = await Promise.all([getLocale(), getThemeMode()]);
  return (
    <html lang={locale} className={jakarta.variable} data-theme={mode === "system" ? undefined : mode} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <Providers initialMode={mode} locale={locale}>
          {children}
          <Toaster />
        </Providers>
        {/* SW chỉ ở production: ở dev tên file /_next/static không có mã băm, SW cache-first giữ JS cũ sau mỗi lần sửa */}
        {process.env.NODE_ENV === "production"
          ? <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}` }} />
          : null}
      </body>
    </html>
  );
}
