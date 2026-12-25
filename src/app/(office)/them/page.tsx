import Link from "next/link";
import { and, eq, isNull, sql } from "drizzle-orm";
import { Bell, ChevronRight, Home } from "lucide-react";
import { db } from "@/lib/db/client";
import { notifications } from "@/lib/db/schema";
import { getT, requireActor } from "@/lib/session";
import { isDeclare } from "@/components/shell/active";
import { NAV, allowed } from "@/components/shell/nav";
import { NAV_ICONS } from "@/components/shell/icons";
import { initials } from "@/components/shell/initials";
import { ROLE_LABEL } from "@/components/status";
import { PageHeader } from "@/components/ui";
import { ThemeRow } from "@/components/shell/theme-row";
import { logout, setLocale } from "../../actions";

export const metadata = { title: "Thêm" };
export const dynamic = "force-dynamic";

/** Trang "Thêm" của thanh tab điện thoại: tài khoản, thông báo, mọi mục menu theo vai trò, giao diện, ngôn ngữ, đăng xuất. */
export default async function MorePage() {
  const actor = await requireActor();
  const { t, locale } = await getT();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(notifications).where(and(eq(notifications.userId, actor.id), isNull(notifications.readAt)));
  const items = NAV.filter((i) => allowed(i, actor.role));
  const row = (href: string, label: string, Icon: typeof Home, end?: React.ReactNode) => (
    <li key={href + label} className="dong"><Icon size={22} aria-hidden className="text-accent-ink" /><Link href={href} className="dong-chu text-[16px]">{label}</Link>{end}<ChevronRight size={18} aria-hidden className="text-fg-2" /></li>
  );
  return (
    <>
      <PageHeader title={t("top.more")} />
      <div className="them">
        <div className="dong-nhom"><div className="dong">
          <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full bg-accent font-semibold text-accent-fg">{initials(actor.name)}</span>
          <div className="dong-chu"><div className="dong-ten">{actor.name}</div><div className="dong-phu">{ROLE_LABEL[actor.role]} · {actor.empCode}</div></div>
        </div></div>
        <ul className="dong-nhom mt-4">
          {row("/thong-bao", t("top.noNotifications"), Bell, n ? <span className="thanh-tab-so !static">{n > 99 ? "99+" : n}</span> : null)}
          {items.filter((i) => !i.children && !isDeclare(i)).map((i) => row(i.href, t(i.key), NAV_ICONS[i.icon] ?? Home))}
        </ul>
        {items.filter((i) => i.children).map((i) => {
          const Icon = NAV_ICONS[i.icon] ?? Home;
          return (
            <section key={i.key} aria-label={t(i.key)}>
              <h2 className="nhom-ten">{t(i.key)}</h2>
              <ul className="dong-nhom">{i.children?.filter((c) => allowed(c, actor.role)).map((c) => row(c.href, t(c.key), Icon))}</ul>
            </section>
          );
        })}
        {(["A", "B", "C", "D"] as const).map((g) => {
          const pages = items.filter((i) => i.section === `declare${g}`), title = t(`nav.declare${g}`);
          return pages.length ? (
            <section key={g} aria-label={title}>
              <h2 className="nhom-ten">{title}</h2>
              <ul className="dong-nhom">{pages.map((i) => row(i.href, t(i.key), NAV_ICONS[i.icon] ?? Home))}</ul>
            </section>
          ) : null;
        })}
        <h2 className="nhom-ten">{t("nav.settings")}</h2>
        <div className="dong-nhom">
          <ThemeRow label={t("common.appearance")} light={t("common.light")} dark={t("common.dark")} />
          <form action={setLocale} className="dong"><span className="dong-chu text-[16px]">{t("common.language")}</span>
            <span className="chon-doi">{(["vi", "en"] as const).map((l) => <button key={l} name="locale" value={l} aria-pressed={locale === l} className="uppercase">{l}</button>)}</span>
          </form>
        </div>
        <form action={logout} className="dong-nhom mt-4"><button className="dong justify-center text-[16px] font-medium text-bad">{t("common.logout")}</button></form>
      </div>
    </>
  );
}
