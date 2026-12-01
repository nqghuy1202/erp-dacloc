"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { type ActionState, num, run, str } from "@/lib/action";
import { getT, requireActor } from "@/lib/session";
import { fail } from "@/server/errors";
import { createSite, updateSite } from "@/server/sites";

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
