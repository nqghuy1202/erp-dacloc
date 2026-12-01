import { redirect } from "next/navigation";
import { VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { BrandLogo, BrandWave } from "@/components/brand";
import { getActor, getT, homeFor } from "@/lib/session";
import { LoginForm } from "./form";

export const metadata = { title: "Đăng nhập" };

export default async function LoginPage() {
  const actor = await getActor();
  if (actor) redirect(homeFor(actor));
  const { t } = await getT();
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
      </VStack>
    </main>
  );
}
