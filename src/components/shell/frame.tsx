"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Ellipsis, Home, Menu } from "lucide-react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Drawer } from "@astryxdesign/core/Drawer";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { TopNav } from "@astryxdesign/core/TopNav";
import { BrandLogo } from "@/components/brand";
import { currentHref, phoneTabs, SECTIONS, trail, type NavItemView, type SectionLabels } from "./active";
import { NAV_ICONS } from "./icons";
import { Wake } from "./wake";

export type { NavItemView };
export type ShellLabels = { nav: string; top: string; sections: SectionLabels; openMenu: string; hideMenu: string; here: string; tabs: string; more: string; pages: string };
const KEY = "sidebar";

/** Máy tính bảng chiều dọc (640–999px): dải biểu tượng, bấm thì mở menu đầy đủ đè lên nội dung. */
const RAIL = "(min-width: 640px) and (max-width: 999.98px)";
const useRail = () => useSyncExternalStore(
  (cb) => { const m = matchMedia(RAIL); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
  () => matchMedia(RAIL).matches, () => false);

/** Kéo viên đang chọn vào giữa hàng cuộn ngang (chỉ cuộn hàng đó, không cuộn trang). */
const intoView = (el: HTMLElement | null) => { const row = el?.parentElement; if (el && row) row.scrollLeft = el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2; };

type NavProps = { items: NavItemView[]; current: string | null; labels: ShellLabels; role: string };
const sectionsOf = (items: NavItemView[]) => SECTIONS.map((s) => ({ s, list: items.filter((i) => i.section === s) })).filter((x) => x.list.length);
const Heading = ({ role }: { role: string }) => <SideNavHeading heading="Đắc Lộc" subheading={role} headingHref="/" icon={<BrandLogo className="h-8 w-auto" />} />;

function FullNav({ items, current, labels, role }: NavProps) {
  return (
    <SideNav aria-label={labels.nav} header={<Heading role={role} />}>
      {sectionsOf(items).map(({ s, list }) => (
        <SideNavSection key={s} title={s === "daily" ? labels.nav : labels.sections[s] ?? ""} isHeaderHidden={s === "daily"}>
          {list.map((it) => {
            const Icon = NAV_ICONS[it.icon] ?? Home;
            if (!it.children) return <SideNavItem key={it.href} label={it.label} icon={Icon} href={it.href} isSelected={it.href === current} />;
            return (
              <SideNavItem key={it.href + it.label} label={it.label} icon={Icon} collapsible={{ defaultIsCollapsed: !it.children.some((c) => c.href === current) }}>
                {it.children.map((c) => <SideNavItem key={c.href} label={c.label} href={c.href} isSelected={c.href === current} />)}
              </SideNavItem>
            );
          })}
        </SideNavSection>
      ))}
    </SideNav>
  );
}

function RailNav({ items, current, labels, role, open }: NavProps & { open: () => void }) {
  return (
    <SideNav aria-label={labels.nav} header={<Heading role={role} />} collapsible={{ isCollapsed: true, onCollapsedChange: open, hasButton: false }}>
      {sectionsOf(items).map(({ s, list }) => (
        <SideNavSection key={s} title={s === "daily" ? labels.nav : labels.sections[s] ?? ""} isHeaderHidden>
          {list.map((it) => (
            <SideNavItem key={it.href + it.label} label={it.label} icon={NAV_ICONS[it.icon] ?? Home} {...(it.children ? { onClick: open } : { href: it.href })}
              isSelected={it.children ? it.children.some((c) => c.href === current) : it.href === current} />
          ))}
        </SideNavSection>
      ))}
    </SideNav>
  );
}

/**
 * Khung văn phòng (ADR 0007), CSS chọn bản theo bề rộng nên lần tải đầu không nháy:
 * từ 1000px menu đầy đủ (nút ☰ ẩn/mở, nhớ lựa chọn); 640–999px dải biểu tượng + ngăn menu; dưới 640px thanh tab nổi, không thanh trên.
 */
export function Shell({ items, role, unread, labels, right, children }: {
  items: NavItemView[]; role: string; unread: number; labels: ShellLabels; right: ReactNode; children: ReactNode;
}) {
  const path = usePathname();
  const rail = useRail();
  const [hidden, setHidden] = useState(false);
  const [drawer, setDrawer] = useState(false);
  // nợ: đọc localStorage sau khi mount nên lần tải đầu có thể chớp menu 1 khung, nâng cấp bằng cookie đọc ở server khi cần.
  useEffect(() => { try { if (localStorage.getItem(KEY) === "hidden") setHidden(true); } catch { /* chặn lưu trữ: mặc định mở */ } }, []);
  useEffect(() => setDrawer(false), [path]);
  const toggle = () => {
    if (rail) { setDrawer(true); return; }
    setHidden(!hidden);
    try { localStorage.setItem(KEY, hidden ? "shown" : "hidden"); } catch { /* bỏ qua */ }
  };
  const current = currentHref(items, path);
  // menu dài hơn màn: mở thẳng một trang ở cuối thì cuộn menu tới mục đang chọn
  useEffect(() => { document.querySelectorAll(".khung .menu-day-du [aria-current=page], .khung .menu-dai [aria-current=page]").forEach((el) => el.scrollIntoView({ block: "nearest" })); }, [current]);
  const { group, page } = trail(items, current, labels.sections);
  const nav = { items, current, labels, role };
  const toggleLabel = rail || hidden ? labels.openMenu : labels.hideMenu;

  return (
    <>
      <Wake />
      <AppShell height="fill" variant="section" contentPadding={0} mobileNav={false} className={hidden ? "khung an-menu" : "khung"}
        topNav={
          <TopNav label={labels.top}
            startContent={
              <div className="flex items-center gap-2">
                <IconButton label={toggleLabel} tooltip={toggleLabel} variant="ghost" icon={<Menu size={18} aria-hidden />} onClick={toggle} />
                {page ? (
                  <Breadcrumbs label={labels.here} variant="supporting">
                    {group ? <BreadcrumbItem>{group.label}</BreadcrumbItem> : null}
                    <BreadcrumbItem href={path === page.href ? undefined : page.href}>{page.label}</BreadcrumbItem>
                  </Breadcrumbs>
                ) : null}
              </div>
            }
            endContent={<div className="flex items-center gap-1">{right}</div>} />
        }
        sideNav={<><div className="menu-day-du"><FullNav {...nav} /></div><div className="menu-dai"><RailNav {...nav} open={() => setDrawer(true)} /></div></>}>
        <div className="trang">
          {group && group.children.length > 1 ? (
            <nav aria-label={labels.pages} className="the-trang sm:hidden">
              {group.children.map((c) => <Link key={c.href} href={c.href} ref={c.href === current ? intoView : undefined} aria-current={c.href === current ? "page" : undefined}>{c.label}</Link>)}
            </nav>
          ) : null}
          {children}
        </div>
      </AppShell>
      <Drawer isOpen={drawer} onOpenChange={setDrawer} label={labels.nav} side="start" width={260} padding={0} className="ngan-menu">
        <FullNav {...nav} />
      </Drawer>
      <PhoneTabs items={items} current={current} path={path} labels={labels} unread={unread} />
    </>
  );
}

function PhoneTabs({ items, current, path, labels, unread }: { items: NavItemView[]; current: string | null; path: string; labels: ShellLabels; unread: number }) {
  const tabs = phoneTabs(items);
  const on = tabs.find((t) => (t.children ? t.children.some((c) => c.href === current) : t.href === current));
  const more = !on;
  return (
    <nav aria-label={labels.tabs} className="thanh-tab sm:hidden">
      {tabs.map((t) => {
        const Icon = NAV_ICONS[t.icon] ?? Home;
        return <Link key={t.href + t.label} href={t.children?.[0]?.href ?? t.href} aria-current={t === on ? "page" : undefined}><Icon size={22} aria-hidden />{t.label}</Link>;
      })}
      <Link href="/them" aria-current={more ? (path === "/them" ? "page" : "true") : undefined}><Ellipsis size={22} aria-hidden />{labels.more}{unread ? <span className="thanh-tab-so">{unread > 99 ? "99+" : unread}</span> : null}</Link>
    </nav>
  );
}
