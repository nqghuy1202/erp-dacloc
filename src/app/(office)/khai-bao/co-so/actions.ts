"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { type ActionState, num, run, str } from "@/lib/action";
import { getT, requireActor } from "@/lib/session";
import { fail } from "@/server/errors";
import { createSite, updateSite } from "@/server/sites";
import { importCertificate } from "@/server/certificates";
import { CERT_FILE_MAX_BYTES, parseCertificateCsv } from "@/server/certificate-file";

const fields = (f: FormData) => ({
  code: str(f, "code"), orgName: str(f, "orgName"), businessId: str(f, "businessId"),
  address: str(f, "address"), phone: str(f, "phone"), email: str(f, "email"),
});
const done = () => { revalidatePath("/khai-bao/co-so"); revalidatePath("/khai-bao"); };

export async function createSiteAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const { t } = await getT();
    const s = await createSite(db, actor, fields(f));
    done();
    return t("sites.created", { name: s.orgName });
  });
}

export async function updateSiteAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const { t } = await getT();
    const id = num(f, "id");
    if (!id || !Number.isInteger(id) || id <= 0) fail("invalid_input", "Thiếu mã cơ sở");
    const s = await updateSite(db, actor, id!, fields(f));
    done();
    return t("sites.updated", { name: s.orgName });
  });
}

/** Nạp giấy từ tệp CSV (E5-02): service importCertificate kiểm quyền (chỉ Quản trị); trả số dòng đã lưu + dòng lỗi cho form. */
export async function importCertificateAction(_: ActionState, f: FormData): Promise<ActionState> {
  return run(async () => {
    const actor = await requireActor();
    const { t } = await getT();
    const file = f.get("file");
    if (!(file instanceof File) || file.size === 0) fail("invalid_input", "Chọn tệp CSV giấy xác nhận");
    if ((file as File).size > CERT_FILE_MAX_BYTES) fail("invalid_input", "Tệp quá lớn (tối đa 2 MB)");
    const rows = parseCertificateCsv(await (file as File).text());
    const siteId = num(f, "siteId");
    const issueNo = num(f, "issueNo");
    const header = { siteId: siteId as number, certNo: str(f, "certNo"), issueNo, issuedOn: str(f, "issuedOn"), issuer: str(f, "issuer") };
    const r = await importCertificate(db, actor, header, rows);
    done();
    const message = r.saved
      ? t("cert.saved", { certNo: header.certNo, n: r.saved, e: r.errors.length })
      : t("cert.savedNone", { e: r.errors.length });
    return { message, data: { saved: r.saved, errors: r.errors } };
  });
}
