import { redirect } from "next/navigation";
import { FlaskConical, Package, Waves } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { db } from "@/lib/db/client";
import { EXPIRED_PARAM, showExpiredBanner } from "@/lib/field/expired";
import { getActor, getT, homeFor } from "@/lib/session";
import { quickLoginPageState } from "@/server/auth";
import "../hien-truong/field.css";
import { ExpiredBanner } from "./expired-banner";
import { LoginForm } from "./form";
import { MobileLoginForm, MobileQuickLogin } from "./mobile";
import { QuickLogin } from "./quick-login";
import { LoginScene } from "./scene";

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
  // Máy chủ dựng cả hai bản; CSS chọn bản hiển thị (< 640px: điện thoại, lớp nhẹ; từ 640px: Astryx). Bản ẩn là display:none nên không vào cây truy cập.
  return (
    <>
      <LoginScene />
      <main className="hf-root dn-dt" style={{ background: "none" }}>
        <div className="dn-dt-the">
          <div className="hf-brand">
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
      <main className="dn">
        <div className="dn-the">
          <div className="dn-form">
            <div className="flex items-center gap-2 font-semibold"><BrandLogo className="h-9 w-auto" />{t("appName")}</div>
            <div>
              <h1>{t("login.title")}</h1>
              <p className="mt-1 text-xs text-fg-2">{t("login.tagline")}</p>
            </div>
            {expired ? <ExpiredBanner variant="wide" /> : null}
            <LoginForm labels={{ empCode: t("login.empCode"), password: t("login.password"), showPassword: t("login.showPassword"), submit: t("login.submit") }} />
            {quickEnabled ? (
              <QuickLogin accounts={accounts} labels={{ open: t("quickLogin.open"), title: t("quickLogin.dialogTitle"), hint: t("quickLogin.dialogHint"), empty: t("quickLogin.empty"), other: t("quickLogin.other"), signingIn: t("quickLogin.signingIn") }} />
            ) : null}
          </div>
          <div className="dn-gioi-thieu">
            <strong>Đắc Lộc</strong>
            <p className="mt-2 text-[17px] font-semibold">{t("login.tagline")}</p>
            <p className="mt-3 opacity-85">{t("login.about")}</p>
            <ul>
              <li><Waves size={18} aria-hidden />{t("login.point1")}</li>
              <li><FlaskConical size={18} aria-hidden />{t("login.point2")}</li>
              <li><Package size={18} aria-hidden />{t("login.point3")}</li>
            </ul>
          </div>
        </div>
      </main>
    </>
  );
}
