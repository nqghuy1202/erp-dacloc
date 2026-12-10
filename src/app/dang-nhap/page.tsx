import { redirect } from "next/navigation";
import { VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { BrandLogo, BrandWave } from "@/components/brand";
import { db } from "@/lib/db/client";
import { EXPIRED_PARAM, showExpiredBanner } from "@/lib/field/expired";
import { getActor, getT, homeFor } from "@/lib/session";
import { quickLoginPageState } from "@/server/auth";
import "../hien-truong/field.css";
import { ExpiredBanner } from "./expired-banner";
import { LoginForm } from "./form";
import { LoginHero } from "./hero";
import { MobileLoginForm, MobileQuickLogin } from "./mobile";
import { QuickLogin } from "./quick-login";

export const metadata = { title: "Đăng nhập" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const actor = await getActor();
  if (actor) redirect(homeFor(actor));
  // Chỉ so với giá trị cố định; không chép chữ nào từ địa chỉ lên trang.
  const expired = showExpiredBanner((await searchParams)[EXPIRED_PARAM]);
  const { locale, t } = await getT();
  // Công tắc tắt → không có nút; bật mà chưa có tài khoản → nút có, hộp thoại nói chưa có tài khoản.
  // Lỗi đọc cờ/nạp danh sách đã được nuốt ở service (cờ tắt) → trang luôn có form mật khẩu.
  const { enabled: quickEnabled, accounts } = await quickLoginPageState(db, locale);
  // Máy chủ dựng cả hai bản; CSS chọn bản hiển thị (< 768px: điện thoại, lớp nhẹ; từ 768px: Astryx như cũ). Bản ẩn là display:none nên không vào cây truy cập.
  return (
    <>
      <main className="hf-root md:hidden">
        <div className="mx-auto max-w-xl pb-10">
          <LoginHero label={t("login.heroAlt")} />
          <div className="hf-brand hf-on-hero">
            <div className="hf-logo"><BrandLogo className="h-14 w-auto" /></div>
            <h1>{t("appName")}</h1>
            <p>{t("login.tagline")}</p>
          </div>
          {expired ? <ExpiredBanner variant="mobile" /> : null}
          <MobileLoginForm labels={{ empCode: t("login.empCode"), password: t("login.password"), showPassword: t("login.showPassword"), submit: t("login.submit") }} />
          {quickEnabled ? (
            <div className="hf-pad">
              <MobileQuickLogin accounts={accounts} labels={{ open: t("quickLogin.open"), title: t("quickLogin.dialogTitle"), hint: t("quickLogin.dialogHint"), empty: t("quickLogin.empty"), other: t("quickLogin.other"), signingIn: t("quickLogin.signingIn"), close: t("common.close") }} />
            </div>
          ) : null}
        </div>
      </main>
      <main className="relative hidden min-h-dvh flex-col items-center px-4 pb-12 md:flex">
        <BrandWave className="pointer-events-none absolute inset-x-0 top-0 h-64 w-full" />
        <VStack gap={6} hAlign="center" width="100%" maxWidth={420} className="relative pt-12">
          <VStack gap={3} hAlign="center">
            <BrandLogo className="h-20 w-auto shadow-md" />
            <VStack gap={1} hAlign="center">
              <Heading level={1}>{t("appName")}</Heading>
              <Text color="secondary" size="sm" justify="center">{t("login.tagline")}</Text>
            </VStack>
          </VStack>
          {expired ? <ExpiredBanner variant="wide" /> : null}
          <LoginForm labels={{ title: t("login.title"), empCode: t("login.empCode"), password: t("login.password"), showPassword: t("login.showPassword"), submit: t("login.submit"), error: t("login.error") }} />
          {quickEnabled ? (
            <QuickLogin accounts={accounts} labels={{ open: t("quickLogin.open"), title: t("quickLogin.dialogTitle"), hint: t("quickLogin.dialogHint"), empty: t("quickLogin.empty"), other: t("quickLogin.other"), signingIn: t("quickLogin.signingIn") }} />
          ) : null}
        </VStack>
      </main>
    </>
  );
}
