import Link from "next/link";
import { db } from "@/lib/db/client";
import { getT, requireActor } from "@/lib/session";
import { materialsAll, suppliersActive } from "@/server/queries-admin";
import { Card, Empty, PageHeader } from "@/components/ui";
import { ReceiptForm } from "../form";
import { saveReceipt } from "../actions";

export const metadata = { title: "Lập phiếu nhập" };
export const dynamic = "force-dynamic";

export default async function NewReceiptPage() {
  await requireActor(["storekeeper"]);
  const { locale } = await getT();
  const [mats, suppliers] = await Promise.all([materialsAll(db), suppliersActive(db)]);
  const crumb = <Link href="/kho/nhap">Phiếu nhập</Link>;
  if (!mats.length) return <><PageHeader title="Lập phiếu nhập" crumb={crumb} /><Card><Empty title="Chưa có danh mục vật tư" /></Card></>;
  return <ReceiptForm action={saveReceipt} locale={locale} crumb={crumb} suppliers={suppliers} materials={mats.map((m) => ({ id: m.id, name: m.name, code: m.code, unit: m.unit, banned: m.banned }))} />;
}
