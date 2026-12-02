import { redirect } from "next/navigation";
import { VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { BrandLogo, BrandWave } from "@/components/brand";
import { db } from "@/lib/db/client";
import { getActor, getT, homeFor } from "@/lib/session";
import { listQuickLoginAccounts } from "@/server/auth";
import { isQuickLoginEnabled } from "@/server/settings";
import { LoginForm } from "./form";
import { QuickLogin } from "./quick-login";

export const metadata = { title: "Đăng nhập" };

export default async function LoginPage() {
  const actor = await getActor();
  if (actor) redirect(homeFor(actor));
  const { locale, t } = await getT();
  // Công tắc tắt → không có nút; bật mà chưa có tài khoản → nút có, hộp thoại nói chưa có tài khoản.
  const quickEnabled = await isQuickLoginEnabled(db);
  const accounts = quickEnabled ? await listQuickLoginAccounts(db, locale) : [];
  return (
    <main className="relative flex min-h-dvh flex-col items-center px-4 pb-12">
      <BrandWave className="pointer-events-none absolute inset-x-0 top-0 h-64 w-full" />
      <VStack gap={6} hAlign="center" width="100%" maxWidth={420} className="relative pt-12">
        <VStack gap={3} hAlign="center">
          <BrandLogo className="h-20 w-auto shadow-md" />
          <VStack gap={1} hAlign="center">
            <Heading level={1}>{t("appName")}</Heading>
            <Text color="secondary" size="sm" justify="center">{t("login.tagline")}</Text>
          </VStack>
        </VStack>
        <LoginForm labels={{ title: t("login.title"), empCode: t("login.empCode"), password: t("login.password"), showPassword: t("login.showPassword"), submit: t("login.submit"), error: t("login.error") }} />
        {quickEnabled ? (
          <QuickLogin accounts={accounts} labels={{ open: t("quickLogin.open"), title: t("quickLogin.dialogTitle"), hint: t("quickLogin.dialogHint"), empty: t("quickLogin.empty"), other: t("quickLogin.other"), signingIn: t("quickLogin.signingIn") }} />
        ) : null}
      </VStack>
    </main>
  );
}
