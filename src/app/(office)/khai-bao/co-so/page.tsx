import { db } from "@/lib/db/client";
import { getT, requireActor } from "@/lib/session";
import { canEditDeclaration } from "@/server/declarations";
import { listSites } from "@/server/sites";
import { fmtDate, fmtNum } from "@/lib/i18n";
import { CERT_REASON_KEYS } from "@/server/certificate-file";
import { certificateViews } from "@/server/queries-certificates";
import { Badge, Card, CardBody, CardHeader, Empty, PageHeader, Table } from "@/components/ui";
import { createSiteAction, importCertificateAction, updateSiteAction } from "./actions";
import { DeclareSection } from "@/components/declare/section";
import { CertImportSheet, SiteSheet, type CertLabels, type SiteLabels } from "./forms";

export const metadata = { title: "Cơ sở" };
export const dynamic = "force-dynamic";

export default async function SitesPage() {
  const actor = await requireActor();
  const { t, locale } = await getT();
  const [sites, views] = await Promise.all([listSites(db), certificateViews(db)]);
  const canEdit = canEditDeclaration(actor.role, "sites");
  const labels: SiteLabels = {
    add: t("sites.add"), edit: t("sites.edit"), editTitle: t("sites.editTitle"), save: t("sites.save"),
    code: t("sites.code"), orgName: t("sites.orgName"), businessId: t("sites.businessId"),
    address: t("sites.address"), phone: t("sites.phone"), email: t("sites.email"),
  };
  const add = canEdit ? <SiteSheet action={createSiteAction} labels={labels} /> : null;
  const dash = <span className="text-fg-2">—</span>;
  const certLabels: CertLabels = {
    open: t("cert.import"), title: t("cert.importTitle"), site: t("cert.site"), certNo: t("cert.no"), issueNo: t("cert.issueNo"),
    issuedOn: t("cert.issuedOn"), issuer: t("cert.issuer"), file: t("cert.file"), fileHint: t("cert.fileHint"), template: t("cert.template"), submit: t("cert.submit"),
    errors: t("cert.errors"), errRow: t("cert.errRow"), errIdent: t("cert.errIdent"), errReason: t("cert.errReason"), unknownReason: t("cert.reason.unknown"),
    reasons: Object.fromEntries(Object.entries(CERT_REASON_KEYS).map(([k, key]) => [k, t(key)])),
  };
  const importCert = canEdit && sites.length ? <CertImportSheet action={importCertificateAction} labels={certLabels} sites={sites.map((s) => ({ id: s.id, label: `${s.code} · ${s.orgName}` }))} /> : null;
  const area = (n: number) => `${fmtNum(locale, n, 2)} m²`;

  return (
    <>
      <PageHeader title={t("sites.title")} crumb={t("sites.crumb")} meta={canEdit ? t("sites.metaCount", { n: sites.length }) : t("sites.metaReadOnly")} actions={sites.length ? <>{importCert}{add}</> : null} />
      <Card>
        <CardBody>
          {sites.length ? (
            <Table head={[labels.code, labels.orgName, labels.businessId, labels.address, labels.phone, labels.email, t("sites.farms"), ""]}>
              {sites.map((s) => (
                <tr key={s.id} data-site={s.code}>
                  <td className="font-medium">{s.code}</td>
                  <td className="max-w-64 truncate" title={s.orgName}>{s.orgName}</td>
                  <td>{s.businessId ?? dash}</td>
                  <td className="max-w-64 truncate" title={s.address ?? undefined}>{s.address ?? dash}</td>
                  <td>{s.phone ?? dash}</td>
                  <td>{s.email ?? dash}</td>
                  <td className="max-w-56 truncate" title={s.farms.map((f) => f.name).join(", ")}>{s.farms.length ? s.farms.map((f) => f.code).join(", ") : <span className="text-fg-2">{t("sites.noFarms")}</span>}</td>
                  <td><div className="flex justify-end">{canEdit ? <SiteSheet action={updateSiteAction} labels={labels} site={s} /> : null}</div></td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty title={t("sites.empty")} action={canEdit ? add : undefined} />
          )}
          {!sites.length ? <p className="mx-auto max-w-prose pb-6 text-center text-[13px] text-fg-2">{canEdit ? t("sites.emptyAdmin") : t("sites.emptyViewer")}</p> : null}
        </CardBody>
      </Card>

      <div className="mt-4"><DeclareSection id="farms" actor={actor} locale={locale} /></div>

      {sites.map((s) => {
        const v = views.get(s.id);
        return (
          <section key={s.id} data-cert-site={s.code} aria-label={`${t("cert.section")} ${s.code}`} className="mt-6 flex flex-col gap-4">
            <Card>
              <CardHeader title={`${t("cert.section")} · ${s.code}`} right={s.orgName} />
              <CardBody>
                {v?.certs.length ? (
                  <Table head={[t("cert.no"), t("cert.issueNo"), t("cert.issuedOn"), t("cert.issuer"), t("cert.status")]}>
                    {v.certs.map((c) => (
                      <tr key={c.id} data-cert={c.certNo} data-status={c.status}>
                        <td className="font-medium">{c.certNo}</td>
                        <td>{c.issueNo}</td>
                        <td>{fmtDate(locale, c.issuedOn)}</td>
                        <td className="max-w-64 truncate" title={c.issuer}>{c.issuer}</td>
                        <td><Badge tone={c.status === "active" ? "ok" : "neu"}>{c.status === "active" ? t("cert.status.active") : t("cert.status.superseded")}</Badge></td>
                      </tr>
                    ))}
                  </Table>
                ) : (
                  <>
                    <Empty title={t("cert.empty")} />
                    <p className="mx-auto max-w-prose pb-6 text-center text-[13px] text-fg-2">{canEdit ? t("cert.emptyAdmin") : t("cert.emptyViewer")}</p>
                  </>
                )}
              </CardBody>
            </Card>

            {v?.certs.some((c) => c.status === "active") && !v.farms.length ? (
              <Card><CardBody><p className="text-[13px] text-fg-2">{t("cert.noTanks")}</p></CardBody></Card>
            ) : null}
            {v?.farms.map((f) => (
              <Card key={f.farmId}>
                <CardHeader title={`${t("cert.tanks")} · ${f.farmName}`} right={<span data-farm-totals={f.farmCode}>{t("cert.farmTotals", { n: fmtNum(locale, f.tankCount), area: fmtNum(locale, f.totalAreaM2, 2) })}</span>} />
                <CardBody>
                  <Table head={[t("cert.nameOnCert"), t("cert.identCode"), t("cert.area"), t("cert.species"), t("cert.address")]}>
                    {f.tanks.map((k) => (
                      <tr key={k.id} data-tank-ident={k.identCode ?? undefined}>
                        <td className="max-w-56 truncate font-medium" title={k.nameOnCert ?? undefined}>{k.nameOnCert ?? dash}</td>
                        <td className="font-mono">{k.identCode ?? dash}</td>
                        <td className="text-right">{k.areaM2 != null ? area(k.areaM2) : dash}</td>
                        <td className="max-w-48 truncate">{(locale === "en" ? k.registeredSpeciesNameEn : k.registeredSpeciesNameVi) ?? dash}</td>
                        <td className="max-w-72 truncate" title={k.address ?? undefined}>{k.address ?? dash}</td>
                      </tr>
                    ))}
                  </Table>
                </CardBody>
              </Card>
            ))}
          </section>
        );
      })}
    </>
  );
}
