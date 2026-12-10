import { Check, ChevronRight, Monitor } from "lucide-react";
import { getT, getThemeMode, requireActor } from "@/lib/session";
import { ROLE_LABEL } from "@/components/roles";
import { FieldThemeToggle } from "@/components/field/client";
import { FieldTop } from "@/components/field/top";
import { FieldGroup, FieldRow } from "@/components/field/ui";
import { themeChoice } from "@/lib/field/theme";
import { logout, setLocale } from "../../actions";

export default async function MePage() {
  const actor = await requireActor(["worker", "farm_lead"]);
  const { t, locale } = await getT();
  const initial = themeChoice(await getThemeMode());
  return (
    <>
      <FieldTop title={actor.name} sub={`${ROLE_LABEL[actor.role]} · ${actor.empCode}`} />
      {actor.role === "farm_lead" ? (
        <>
          <FieldGroup caption={t("me.myFarm")}>
            <FieldRow href="/san-xuat/trai">
              <Monitor size={20} aria-hidden />
              <span className="hf-grow hf-t17r">{t("me.tankGrid")}</span>
              <ChevronRight className="hf-chev" aria-hidden />
            </FieldRow>
            <FieldRow href="/kho/yeu-cau">
              <Monitor size={20} aria-hidden />
              <span className="hf-grow hf-t17r">{t("me.supplyRequests")}</span>
              <ChevronRight className="hf-chev" aria-hidden />
            </FieldRow>
          </FieldGroup>
          <div className="hf-foot">{t("me.officeNote")}</div>
        </>
      ) : null}
      <FieldGroup caption={t("common.language")}>
        <form action={setLocale}>
          {(["vi", "en"] as const).map((l) => (
            <button key={l} name="locale" value={l} aria-pressed={locale === l} className="hf-cell">
              <span className="hf-grow hf-t17r">{l === "vi" ? "Tiếng Việt" : "English"}</span>
              {locale === l ? <Check className="hf-check" aria-hidden /> : null}
            </button>
          ))}
        </form>
      </FieldGroup>
      <div className="hf-cap">{t("common.appearance")}</div>
      <FieldThemeToggle
        initial={initial}
        labels={{ system: t("common.system"), light: t("common.light"), dark: t("common.dark"), group: t("common.appearance") }}
      />
      <form action={logout} className="hf-group hf-mt">
        <button className="hf-cell hf-danger">{t("common.logout")}</button>
      </form>
    </>
  );
}
