/** Từ điển song ngữ (ADR 0001). Khoá thiếu ở `en` rơi về `vi`. */
export type Locale = "vi" | "en";
export const LOCALES: Locale[] = ["vi", "en"];

const vi = {
  appName: "Đắc Lộc ERP",
  "nav.overview": "Tổng quan", "nav.production": "Sản xuất", "nav.plan": "Kế hoạch", "nav.farms": "Trại & bể",
  "nav.broodstock": "Đàn bố mẹ", "nav.spawn": "Mẻ đẻ", "nav.lots": "Lô ương", "nav.incidents": "Sự cố",
  "nav.lab": "Xét nghiệm", "nav.samples": "Hàng đợi mẫu", "nav.inventory": "Kho", "nav.stock": "Tồn kho",
  "nav.receipts": "Phiếu nhập", "nav.requests": "Yêu cầu cấp", "nav.counts": "Kiểm kê", "nav.settings": "Cài đặt",
  "farm.kind.broodstock": "Trại bố mẹ", "farm.kind.hatchery": "Trại ương", "farm.kind.grow_out": "Trại nuôi thương phẩm",
  "nav.declare": "Khai báo", "nav.declareOverview": "Tổng quan khai báo", "nav.catalog": "Danh mục", "nav.users": "Người dùng", "nav.sites": "Cơ sở", "nav.trace": "Tra mã lô / QR", "nav.field": "Hiện trường",
  "field.today": "Hôm nay", "field.tanks": "Bể", "field.scan": "Quét", "field.alerts": "Cảnh báo", "field.me": "Tôi",
  "common.save": "Lưu", "common.cancel": "Huỷ", "common.retry": "Thử lại", "common.all": "Tất cả", "common.search": "Tìm",
  "common.logout": "Đăng xuất", "common.loading": "Đang tải", "common.sampleData": "Số liệu mẫu", "common.close": "Đóng",
  "common.light": "Sáng", "common.dark": "Tối", "common.language": "Ngôn ngữ", "common.noData": "Chưa có dữ liệu",
  "top.mainNav": "Điều hướng chính", "top.topNav": "Thanh trên cùng",
  "top.notifications": "{n} thông báo chưa đọc", "top.noNotifications": "Thông báo", "top.toDark": "Chuyển sang giao diện tối",
  "top.toLight": "Chuyển sang giao diện sáng", "top.account": "Tài khoản",
  "login.title": "Đăng nhập", "login.empCode": "Mã nhân viên", "login.password": "Mật khẩu", "login.submit": "Đăng nhập", "login.tagline": "Khu sản xuất giống thủy sản công nghệ cao", "login.showPassword": "Hiện mật khẩu",
  "login.error": "Mã nhân viên hoặc mật khẩu không đúng",
  "ov.title": "Tổng quan khu sản xuất", "ov.harvestVsPlan": "PL thu hoạch tháng này",
  "ov.planToDate": "Kế hoạch tới hôm nay", "ov.pctToDate": "Đạt so với mốc", "ov.behind": "Chậm", "ov.ahead": "Vượt",
  "ov.noPlan": "Chưa có kế hoạch tháng", "ov.activeLots": "Lô đang ương", "ov.estimated": "PL ước lượng trong bể",
  "ov.survival": "Tỷ lệ sống TB 30 ngày", "ov.byFarm": "Tiến độ theo trại", "ov.openAlerts": "Cảnh báo mở",
  "ov.weekly": "Sản lượng theo tuần", "ov.lowStock": "Vật tư dưới mức tối thiểu", "ov.actual": "Thực tế", "ov.plan": "Kế hoạch",
  "ov.million": "triệu", "ov.markLegend": "Vạch: mốc kế hoạch hôm nay", "ov.daysLeft": "Còn {n} ngày",
  "sites.title": "Cơ sở", "sites.crumb": "Khai báo", "sites.metaCount": "{n} cơ sở", "sites.metaReadOnly": "Bạn chỉ xem. Chỉ Quản trị hệ thống khai báo và sửa cơ sở",
  "sites.empty": "Chưa có cơ sở nào", "sites.emptyAdmin": "Khai báo cơ sở đầu tiên: mã, tên tổ chức và thông tin liên hệ. Sau đó gắn các trại vào cơ sở.",
  "sites.emptyViewer": "Quản trị hệ thống chưa khai báo cơ sở. Hãy báo Quản trị hệ thống để khai báo.",
  "sites.add": "Khai báo cơ sở", "sites.edit": "Sửa", "sites.editTitle": "Sửa cơ sở", "sites.save": "Lưu", "sites.created": "Đã khai báo cơ sở {name}", "sites.updated": "Đã lưu cơ sở {name}",
  "sites.code": "Mã cơ sở", "sites.orgName": "Tên tổ chức", "sites.businessId": "Mã số doanh nghiệp", "sites.address": "Địa chỉ", "sites.phone": "Điện thoại", "sites.email": "Email",
  "sites.farms": "Trại đã gắn", "sites.noFarms": "Chưa gắn trại",
  "lot.speciesMismatch": "Bể này đăng ký nuôi {species}, không mở được lô loài khác",
  "lot.noIdentCode": "Bể chưa có mã số nhận diện. Hãy bổ sung mã số cho bể"
} as const;

const en: Partial<Record<keyof typeof vi, string>> = {
  appName: "Dac Loc ERP",
  "nav.overview": "Overview", "nav.production": "Production", "nav.plan": "Plan", "nav.farms": "Farms & tanks",
  "nav.broodstock": "Broodstock", "nav.spawn": "Spawning", "nav.lots": "Rearing lots", "nav.incidents": "Incidents",
  "nav.lab": "Lab", "nav.samples": "Sample queue", "nav.inventory": "Inventory", "nav.stock": "Stock",
  "nav.receipts": "Receipts", "nav.requests": "Requests", "nav.counts": "Stock counts", "nav.settings": "Settings",
  "farm.kind.broodstock": "Broodstock farm", "farm.kind.hatchery": "Hatchery", "farm.kind.grow_out": "Grow-out farm",
  "nav.declare": "Setup", "nav.declareOverview": "Setup overview", "nav.catalog": "Catalog", "nav.users": "Users", "nav.sites": "Sites", "nav.trace": "Find lot / QR", "nav.field": "Field",
  "field.today": "Today", "field.tanks": "Tanks", "field.scan": "Scan", "field.alerts": "Alerts", "field.me": "Me",
  "common.save": "Save", "common.cancel": "Cancel", "common.retry": "Retry", "common.all": "All", "common.search": "Search",
  "common.logout": "Sign out", "common.loading": "Loading", "common.sampleData": "Sample data", "common.close": "Close",
  "common.light": "Light", "common.dark": "Dark", "common.language": "Language", "common.noData": "No data yet",
  "top.mainNav": "Main navigation", "top.topNav": "Top bar",
  "top.notifications": "{n} unread notifications", "top.noNotifications": "Notifications", "top.toDark": "Switch to dark theme",
  "top.toLight": "Switch to light theme", "top.account": "Account",
  "login.title": "Sign in", "login.empCode": "Employee ID", "login.password": "Password", "login.submit": "Sign in", "login.tagline": "High-tech aquaculture hatchery complex", "login.showPassword": "Show password",
  "login.error": "Wrong employee ID or password",
  "ov.title": "Hatchery overview", "ov.harvestVsPlan": "PL harvested this month",
  "ov.planToDate": "Plan to date", "ov.pctToDate": "Vs. plan to date", "ov.behind": "Behind", "ov.ahead": "Ahead",
  "ov.noPlan": "No plan for this month", "ov.activeLots": "Active lots", "ov.estimated": "Estimated PL in tanks",
  "ov.survival": "Avg survival 30 days", "ov.byFarm": "Progress by farm", "ov.openAlerts": "Open alerts",
  "ov.weekly": "Weekly harvest", "ov.lowStock": "Below minimum stock", "ov.actual": "Actual", "ov.plan": "Plan",
  "ov.million": "million", "ov.markLegend": "Mark: plan to date", "ov.daysLeft": "{n} days left",
  "sites.title": "Sites", "sites.crumb": "Setup", "sites.metaCount": "{n} sites", "sites.metaReadOnly": "View only. Only the system administrator can declare and edit sites",
  "sites.empty": "No sites yet", "sites.emptyAdmin": "Declare the first site: code, organisation name and contact details. Then attach farms to it.",
  "sites.emptyViewer": "The system administrator has not declared a site yet. Ask them to declare one.",
  "sites.add": "Declare site", "sites.edit": "Edit", "sites.editTitle": "Edit site", "sites.save": "Save", "sites.created": "Site {name} declared", "sites.updated": "Site {name} saved",
  "sites.code": "Site code", "sites.orgName": "Organisation name", "sites.businessId": "Business registration no.", "sites.address": "Address", "sites.phone": "Phone", "sites.email": "Email",
  "sites.farms": "Attached farms", "sites.noFarms": "No farms attached",
  "lot.speciesMismatch": "This tank is registered for {species}; a lot of another species cannot be opened",
  "lot.noIdentCode": "This tank has no identification code. Please add one for the tank"
};

export type MsgKey = keyof typeof vi;
const dict: Record<Locale, Partial<Record<MsgKey, string>>> = { vi, en };

export function translator(locale: Locale) {
  return (key: MsgKey, vars?: Record<string, string | number>) => {
    let s = dict[locale][key] ?? vi[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

const NF: Record<Locale, string> = { vi: "vi-VN", en: "en-US" };
export const fmtNum = (locale: Locale, n: number, digits = 0) =>
  new Intl.NumberFormat(NF[locale], { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n);
/** Số đo bể: thể tích (m³) nếu có, không thì diện tích (m²); cả hai trống → "—" */
export const fmtTankSize = (locale: Locale, t: { volumeM3?: number | null; areaM2?: number | null }) => {
  if (t.volumeM3 != null) return `${fmtNum(locale, t.volumeM3, 2)} m³`;
  if (t.areaM2 != null) return `${fmtNum(locale, t.areaM2, 2)} m²`;
  return "—";
};
export const fmtMillion = (locale: Locale, n: number, digits = 1) => fmtNum(locale, n / 1e6, digits);
export const fmtCompact = (locale: Locale, n: number) => {
  if (Math.abs(n) >= 1e9) return `${fmtNum(locale, n / 1e9, 1)} ${locale === "vi" ? "tỷ" : "B"}`;
  if (Math.abs(n) >= 1e6) return `${fmtNum(locale, n / 1e6, 1)} ${locale === "vi" ? "triệu" : "M"}`;
  return fmtNum(locale, n);
};
export const fmtDate = (locale: Locale, d: Date | string | null | undefined) => {
  if (!d) return "—";
  const x = typeof d === "string" ? new Date(d.length === 10 ? `${d}T00:00:00+07:00` : d) : d;
  return new Intl.DateTimeFormat(NF[locale], { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(x);
};
export const fmtTime = (locale: Locale, d: Date) =>
  new Intl.DateTimeFormat(NF[locale], { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh", hour12: false }).format(d);
/** Khoảng thời gian theo phút → "45 phút" / "13 giờ" / "3 ngày" (dùng chung: trễ việc M1, hạn mẫu S8, "x trước"). */
export const fmtSpan = (locale: Locale, minutes: number) => {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return locale === "vi" ? `${m} phút` : `${m} min`;
  const h = Math.round(m / 60);
  if (h < 48) return locale === "vi" ? `${h} giờ` : `${h} h`;
  return locale === "vi" ? `${Math.round(h / 24)} ngày` : `${Math.round(h / 24)} d`;
};
export const fmtAgo = (locale: Locale, d: Date, now = new Date()) => fmtSpan(locale, (now.getTime() - d.getTime()) / 60000);

/** Nhãn chỉ tiêu nước (giữ đúng chữ thường của "pH"); mã lạ trả nguyên mã. */
export const PARAM_LABEL: Record<string, string> = { ph: "pH", temp: "Nhiệt độ", salinity: "Độ mặn", do: "DO" };
export const paramLabel = (p: string) => PARAM_LABEL[p] ?? p;
/** Chữ cảnh báo/thông báo: sửa mã chỉ tiêu viết hoa trong tiêu đề đã lưu trước bản sửa 2026-11-19 ("PH 8,7" → "pH 8,7"). */
export const alertText = (t: string) => t.replace(/\b(PH|TEMP|SALINITY|DO)\b/g, (m) => paramLabel(m.toLowerCase()));
