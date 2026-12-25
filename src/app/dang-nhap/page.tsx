import { redirect } from "next/navigation";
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
  const quick = { open: t("quickLogin.open"), title: t("quickLogin.dialogTitle"), hint: t("quickLogin.dialogHint"), empty: t("quickLogin.empty"), other: t("quickLogin.other"), signingIn: t("quickLogin.signingIn"), search: t("quickLogin.search"), noMatch: t("quickLogin.noMatch"), close: t("common.close") };
  const form = { empCode: t("login.empCode"), password: t("login.password"), showPassword: t("login.showPassword"), submit: t("login.submit") };
  return (
    <>
      <main className="hf-root dn-dt">
        <div className="dn-hinh">
          <LoginScene id="canh-dt" />
          <div className="hf-brand">
            <div className="hf-logo"><BrandLogo className="h-14 w-auto" /></div>
            <h1>{t("appName")}</h1>
            <p>{t("login.tagline")}</p>
          </div>
        </div>
        <div className="dn-dt-the">
          {expired ? <ExpiredBanner variant="mobile" /> : null}
          <MobileLoginForm labels={form} />
          {quickEnabled ? <div className="hf-pad"><MobileQuickLogin accounts={accounts} labels={quick} /></div> : null}
        </div>
      </main>
      <main className="dn">
        <div className="dn-cot">
          <div className="dn-hang"><BrandLogo className="h-10 w-auto" />{t("appName")}</div>
          <div className="dn-form">
            <h1>{t("login.title")}</h1>
            {expired ? <ExpiredBanner variant="wide" /> : null}
            <LoginForm labels={form} />
            {quickEnabled ? (
              <>
                <div className="dn-hoac">{t("login.or")}</div>
                <div className="dn-nhanh"><QuickLogin accounts={accounts} labels={quick} /></div>
              </>
            ) : null}
          </div>
        </div>
        <div className="dn-hinh">
          <LoginScene id="canh-rong" />
          <p className="dn-loi">{t("login.tagline").replace("thủy sản", "thủy\u00a0sản")}</p>
          <p className="dn-gioi-thieu">{t("login.about")}</p>
          <ul className="dn-viec"><li>{t("login.point1")}</li><li>{t("login.point2")}</li><li>{t("login.point3")}</li></ul>
        </div>
      </main>
    </>
  );
}
