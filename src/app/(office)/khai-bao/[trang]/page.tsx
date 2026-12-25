import { notFound } from "next/navigation";
import Link from "next/link";
import { getT, requireActor } from "@/lib/session";
import { DECLARATION_PAGES, DECLARATION_VIEWERS, GROUP_LABEL } from "@/server/declarations";
import { defsOfPage } from "@/server/declare/defs";
import { PageHeader } from "@/components/ui";
import { DeclareSection } from "@/components/declare/section";
import { ROLE_LABEL } from "@/components/status";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ trang: string }> };
const pageOf = async ({ params }: Props) => { const { trang } = await params; return DECLARATION_PAGES.find((p) => p.href === `/khai-bao/${trang}`); };

export async function generateMetadata(props: Props) { return { title: (await pageOf(props))?.label ?? "Khai báo" }; }

/** Mọi trang khai báo dùng khung chung; nội dung do DEFS quyết. */
export default async function DeclarePage(props: Props) {
  const actor = await requireActor(DECLARATION_VIEWERS);
  const page = await pageOf(props);
  const defs = page ? defsOfPage(page.key) : [];
  if (!page || !defs.length) notFound();
  const { locale } = await getT();
  const who = page.editors.map((r) => ROLE_LABEL[r]).join(", ");
  return (
    <>
      <PageHeader title={page.label} crumb={<Link href="/khai-bao">Khai báo</Link>}
        meta={`${GROUP_LABEL[page.group]} · ${page.editors.includes(actor.role) ? "bạn soạn trang này" : `${who} soạn, bạn chỉ xem`}${page.approval === true ? " · thay đổi phải được duyệt mới có hiệu lực" : page.approval ? " · bỏ cờ cấm phải được duyệt" : ""}`} />
      {defs.map((d) => <DeclareSection key={d.id} id={d.id} actor={actor} locale={locale} alone={defs.length === 1} />)}
    </>
  );
}
