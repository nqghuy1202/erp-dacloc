"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Grid2x2, ListChecks, QrCode, User } from "lucide-react";
import { activeTab, TAB_HREFS, type TabKey } from "@/lib/field/tabs";

export const TABS = [
  { href: TAB_HREFS.today, icon: ListChecks, key: "today" },
  { href: TAB_HREFS.tanks, icon: Grid2x2, key: "tanks" },
  { href: TAB_HREFS.scan, icon: QrCode, key: "scan" },
  { href: TAB_HREFS.alerts, icon: Bell, key: "alerts" },
  { href: TAB_HREFS.me, icon: User, key: "me" },
] as const;

/** Thanh tab nổi dạng kính, 5 ô (lớp chức năng). Ô đang chọn tính ở `activeTab` (src/lib/field/tabs.ts). */
export function FieldTabs({ labels, alertCount }: { labels: Record<TabKey, string>; alertCount: number }) {
  const current = activeTab(usePathname());
  return (
    <nav aria-label="Tab hiện trường" className="hf-tabbar hf-glass">
      {TABS.map((t) => {
        const Icon = t.icon;
        return (
          <Link key={t.href} href={t.href} aria-current={t.key === current ? "page" : undefined} className="hf-tab">
            <Icon size={23} aria-hidden />{labels[t.key]}
            {t.key === "alerts" && alertCount > 0 ? <span className="hf-badge hf-num">{alertCount}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
