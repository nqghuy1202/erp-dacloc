import { db } from "@/lib/db/client";
import { getT, requireActor } from "@/lib/session";
import { canEditDeclaration } from "@/server/declarations";
import { listSites } from "@/server/sites";
import { Card, CardBody, Empty, PageHeader, Table } from "@/components/ui";
import { createSiteAction, updateSiteAction } from "./actions";
import { SiteSheet, type SiteLabels } from "./forms";

export const metadata = { title: "Cơ sở" };
export const dynamic = "force-dynamic";

export default async function SitesPage() {
  const actor = await requireActor();
  const { t } = await getT();
  const sites = await listSites(db);
  const canEdit = canEditDeclaration(actor.role, "sites");
  const labels: SiteLabels = {
    add: t("sites.add"), edit: t("sites.edit"), editTitle: t("sites.editTitle"), save: t("sites.save"),
    code: t("sites.code"), orgName: t("sites.orgName"), businessId: t("sites.businessId"),
    address: t("sites.address"), phone: t("sites.phone"), email: t("sites.email"),
  };
  const add = canEdit ? <SiteSheet action={createSiteAction} labels={labels} /> : null;
  const dash = <span className="text-fg-2">—</span>;

  return (
    <>
      <PageHeader title={t("sites.title")} crumb={t("sites.crumb")} meta={canEdit ? t("sites.metaCount", { n: sites.length }) : t("sites.metaReadOnly")} actions={sites.length ? add : null} />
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
    </>
  );
}
