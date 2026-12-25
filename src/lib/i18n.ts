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
  "nav.declareOverview": "Tổng quan khai báo", "nav.trace": "Tra mã lô / QR", "nav.field": "Hiện trường",
  "nav.approvals": "Chờ duyệt", "nav.declareA": "Tổ chức", "nav.declareB": "Đối tượng nuôi", "nav.declareC": "Nguồn vật tư", "nav.declareD": "An toàn sinh học",
  "decl.sites": "Cơ sở & trại", "decl.tanks": "Khu – ao – bể", "decl.warehouses": "Danh sách kho", "decl.shifts": "Ca / tổ sản xuất", "decl.departments": "Phòng ban & chức vụ", "decl.employees": "Nhân viên", "decl.users": "Người dùng", "decl.workflows": "Nghiệp vụ & cấp duyệt", "decl.species": "Loài & giai đoạn", "decl.params": "Chỉ tiêu & tần suất đo", "decl.thresholds": "Ngưỡng cảnh báo", "decl.schedules": "Lịch mẫu", "decl.processes": "Quy trình sản xuất", "decl.materials": "Vật tư", "decl.suppliers": "Nhà cung cấp", "decl.norms": "Định mức vật tư", "decl.units": "Đơn vị tính", "decl.diseases": "Bệnh & chỉ tiêu", "decl.zones": "Khu sạch–bẩn", "decl.disinfection": "Khử trùng & vệ sinh", "decl.equipment": "Thiết bị",
  "field.today": "Hôm nay", "field.tanks": "Bể", "field.scan": "Quét", "field.alerts": "Cảnh báo", "field.me": "Tôi",
  "common.save": "Lưu", "common.cancel": "Huỷ", "common.retry": "Thử lại", "common.all": "Tất cả", "common.search": "Tìm",
  "common.logout": "Đăng xuất", "common.loading": "Đang tải", "common.sampleData": "Số liệu mẫu", "common.close": "Đóng",
  "common.light": "Sáng", "common.dark": "Tối", "common.system": "Theo máy", "common.appearance": "Giao diện", "me.myFarm": "Trại của tôi", "me.tankGrid": "Lưới bể & lô", "me.supplyRequests": "Yêu cầu vật tư", "me.officeNote": "Hai mục này mở ở giao diện văn phòng.","common.language": "Ngôn ngữ", "common.noData": "Chưa có dữ liệu",
  "nav.secWork": "Nghiệp vụ", "nav.secSetup": "Thiết lập", "top.openMenu": "Mở menu", "top.hideMenu": "Ẩn menu", "top.here": "Vị trí hiện tại",
  "top.tabs": "Thanh tab", "top.more": "Thêm", "top.pages": "Trang cùng nhóm",
  "top.mainNav": "Điều hướng chính", "top.topNav": "Thanh trên cùng",
  "top.notifications": "{n} thông báo chưa đọc", "top.noNotifications": "Thông báo", "top.toDark": "Chuyển sang giao diện tối",
  "top.toLight": "Chuyển sang giao diện sáng", "top.account": "Tài khoản",
  "login.title": "Đăng nhập", "login.empCode": "Mã nhân viên", "login.password": "Mật khẩu", "login.submit": "Đăng nhập", "login.tagline": "Khu sản xuất giống thủy sản công nghệ cao", "login.showPassword": "Hiện mật khẩu",
  "login.or": "hoặc", "login.error": "Mã nhân viên hoặc mật khẩu không đúng",
  "login.about": "Theo dõi sản xuất giống, xét nghiệm và kho vật tư của mọi trại trên cùng một hệ thống.", "login.point1": "Lô ương theo từng ngày tuổi", "login.point2": "Xét nghiệm và truy xuất nguồn gốc", "login.point3": "Tồn kho và cấp vật tư",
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
  "lot.noIdentCode": "Bể chưa có mã số nhận diện. Hãy bổ sung mã số cho bể",
  // ── Giấy xác nhận cơ sở nuôi (E5-02, trang Cơ sở)
  "cert.section": "Giấy xác nhận cơ sở nuôi", "cert.no": "Số giấy", "cert.issueNo": "Lần cấp", "cert.issuedOn": "Ngày cấp", "cert.issuer": "Cơ quan cấp", "cert.status": "Trạng thái",
  "cert.status.active": "Hiệu lực", "cert.status.superseded": "Đã bị thay thế",
  "cert.empty": "Chưa có giấy xác nhận", "cert.emptyAdmin": "Nạp giấy từ tệp CSV: số giấy, cơ quan cấp và danh sách bể kèm mã số nhận diện.", "cert.emptyViewer": "Quản trị hệ thống chưa nạp giấy xác nhận cho cơ sở này.",
  "cert.import": "Nạp giấy từ tệp", "cert.importTitle": "Nạp giấy xác nhận", "cert.site": "Cơ sở", "cert.file": "Tệp CSV", "cert.fileHint": "Cột bắt buộc: farmName, tankName, identCode, areaM2. Cột tuỳ chọn: address. Diện tích m² viết dấu chấm hoặc dấu phẩy đều được.",
  "cert.template": "Tải tệp mẫu", "cert.submit": "Nạp giấy",
  "cert.saved": "Đã nạp giấy {certNo}: {n} dòng đã lưu, {e} dòng lỗi", "cert.savedNone": "Chưa lưu dòng nào: {e} dòng lỗi, hãy sửa tệp rồi nạp lại",
  "cert.errors": "Dòng lỗi", "cert.errRow": "Dòng", "cert.errIdent": "Mã số", "cert.errReason": "Lý do", "cert.reason.unknown": "Dòng không hợp lệ",
  "cert.tanks": "Bể theo trại", "cert.noTanks": "Giấy hiệu lực chưa có bể nào", "cert.farmTotals": "{n} bể · {area} m²",
  "cert.nameOnCert": "Tên bể trên giấy", "cert.identCode": "Mã số nhận diện", "cert.area": "Diện tích", "cert.species": "Đối tượng nuôi đăng ký", "cert.address": "Địa chỉ",
  "cert.reason.missing_farm_name": "Thiếu tên trại", "cert.reason.missing_tank_name": "Thiếu tên bể trên giấy",
  "cert.reason.bad_ident_format": "Mã số nhận diện không đúng mẫu AA-BBBBB-CCCCCC-D-XXnn-NNN",
  "cert.reason.unknown_species_code": "Đối tượng nuôi trong mã số không có trong danh mục loài",
  "cert.reason.bad_area": "Diện tích thiếu hoặc không hợp lệ (số dương, tối đa 10.000.000 m²)",
  "cert.reason.duplicate_ident_in_file": "Mã số lặp lại trong cùng tệp", "cert.reason.ident_taken": "Mã số đã thuộc bể của giấy khác",
  "cert.reason.tank_other_farm": "Mã số đã thuộc bể ở trại khác", "cert.reason.farm_other_site": "Trại đã thuộc cơ sở khác",
  "cert.reason.code_conflict": "Mã bể nội bộ sinh ra trùng với bể khác", "cert.reason.farm_code_conflict": "Hai tên trại khác nhau cho cùng một mã trại",
  "quickLogin.section": "Đăng nhập nhanh", "quickLogin.label": "Cho phép đăng nhập nhanh",
  "quickLogin.desc": "Ai có đường link đều vào được mọi tài khoản, kể cả Quản trị, mà không cần mật khẩu.",
  "quickLogin.savedOn": "Đã bật đăng nhập nhanh", "quickLogin.savedOff": "Đã tắt đăng nhập nhanh",
  "quickLogin.error": "Chưa lưu được, công tắc giữ nguyên như cũ. Hãy thử lại.",
  "quickLogin.open": "Đăng nhập nhanh", "quickLogin.dialogTitle": "Đăng nhập nhanh", "quickLogin.dialogHint": "Chọn tài khoản để vào ngay, không cần mật khẩu.",
  "quickLogin.empty": "Chưa có tài khoản để đăng nhập nhanh.", "quickLogin.other": "Khác", "quickLogin.signingIn": "Đang đăng nhập", "quickLogin.search": "Tìm tên hoặc mã nhân viên", "quickLogin.noMatch": "Không có tài khoản nào khớp."
} as const;

const en: Partial<Record<keyof typeof vi, string>> = {
  appName: "Dac Loc ERP",
  "nav.overview": "Overview", "nav.production": "Production", "nav.plan": "Plan", "nav.farms": "Farms & tanks",
  "nav.broodstock": "Broodstock", "nav.spawn": "Spawning", "nav.lots": "Rearing lots", "nav.incidents": "Incidents",
  "nav.lab": "Lab", "nav.samples": "Sample queue", "nav.inventory": "Inventory", "nav.stock": "Stock",
  "nav.receipts": "Receipts", "nav.requests": "Requests", "nav.counts": "Stock counts", "nav.settings": "Settings",
  "farm.kind.broodstock": "Broodstock farm", "farm.kind.hatchery": "Hatchery", "farm.kind.grow_out": "Grow-out farm",
  "nav.declareOverview": "Setup overview", "nav.trace": "Find lot / QR", "nav.field": "Field",
  "nav.approvals": "Approvals", "nav.declareA": "Organisation", "nav.declareB": "Species & process", "nav.declareC": "Materials & supply", "nav.declareD": "Biosecurity",
  "decl.sites": "Sites & farms", "decl.tanks": "Ponds & tanks", "decl.warehouses": "Warehouse list", "decl.shifts": "Shifts & teams", "decl.departments": "Departments", "decl.employees": "Employees", "decl.users": "Users", "decl.workflows": "Workflows", "decl.species": "Species & stages", "decl.params": "Water parameters", "decl.thresholds": "Alert thresholds", "decl.schedules": "Schedules", "decl.processes": "Processes", "decl.materials": "Materials", "decl.suppliers": "Suppliers", "decl.norms": "Material norms", "decl.units": "Units", "decl.diseases": "Diseases", "decl.zones": "Biosecurity zones", "decl.disinfection": "Disinfection", "decl.equipment": "Equipment",
  "field.today": "Today", "field.tanks": "Tanks", "field.scan": "Scan", "field.alerts": "Alerts", "field.me": "Me",
  "common.save": "Save", "common.cancel": "Cancel", "common.retry": "Retry", "common.all": "All", "common.search": "Search",
  "common.logout": "Sign out", "common.loading": "Loading", "common.sampleData": "Sample data", "common.close": "Close",
  "common.light": "Light", "common.dark": "Dark", "common.system": "Match device", "common.appearance": "Appearance", "me.myFarm": "My farm", "me.tankGrid": "Tanks & lots", "me.supplyRequests": "Supply requests", "me.officeNote": "These two open in the office view.","common.language": "Language", "common.noData": "No data yet",
  "nav.secWork": "Operations", "nav.secSetup": "Setup", "top.openMenu": "Open menu", "top.hideMenu": "Hide menu", "top.here": "Current location",
  "top.tabs": "Tab bar", "top.more": "More", "top.pages": "Pages in this group",
  "top.mainNav": "Main navigation", "top.topNav": "Top bar",
  "top.notifications": "{n} unread notifications", "top.noNotifications": "Notifications", "top.toDark": "Switch to dark theme",
  "top.toLight": "Switch to light theme", "top.account": "Account",
  "login.title": "Sign in", "login.empCode": "Employee ID", "login.password": "Password", "login.submit": "Sign in", "login.tagline": "High-tech aquaculture hatchery complex", "login.showPassword": "Show password",
  "login.or": "or", "login.error": "Wrong employee ID or password",
  "login.about": "Seed production, lab tests and supplies for every farm in one system.", "login.point1": "Nursery lots by day of age", "login.point2": "Lab tests and traceability", "login.point3": "Stock and supply requests",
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
  "lot.noIdentCode": "This tank has no identification code. Please add one for the tank",
  // ── Farm certificates (E5-02, Sites page)
  "cert.section": "Aquaculture facility certificates", "cert.no": "Certificate no.", "cert.issueNo": "Issue no.", "cert.issuedOn": "Issued on", "cert.issuer": "Issuing authority", "cert.status": "Status",
  "cert.status.active": "In force", "cert.status.superseded": "Superseded",
  "cert.empty": "No certificate yet", "cert.emptyAdmin": "Import a certificate from a CSV file: certificate number, issuer and the tank list with identification codes.", "cert.emptyViewer": "The system administrator has not imported a certificate for this site yet.",
  "cert.import": "Import certificate", "cert.importTitle": "Import certificate", "cert.site": "Site", "cert.file": "CSV file", "cert.fileHint": "Required columns: farmName, tankName, identCode, areaM2. Optional: address. Area in m² may use a dot or a comma.",
  "cert.template": "Download sample file", "cert.submit": "Import",
  "cert.saved": "Certificate {certNo} imported: {n} rows saved, {e} rows with errors", "cert.savedNone": "No row saved: {e} rows with errors, fix the file and import again",
  "cert.errors": "Rows with errors", "cert.errRow": "Row", "cert.errIdent": "Code", "cert.errReason": "Reason", "cert.reason.unknown": "Invalid row",
  "cert.tanks": "Tanks by farm", "cert.noTanks": "The certificate in force has no tanks", "cert.farmTotals": "{n} tanks · {area} m²",
  "cert.nameOnCert": "Tank name on certificate", "cert.identCode": "Identification code", "cert.area": "Area", "cert.species": "Registered species", "cert.address": "Address",
  "cert.reason.missing_farm_name": "Farm name is missing", "cert.reason.missing_tank_name": "Tank name on the certificate is missing",
  "cert.reason.bad_ident_format": "Identification code does not match AA-BBBBB-CCCCCC-D-XXnn-NNN",
  "cert.reason.unknown_species_code": "The species in the code is not in the species catalogue",
  "cert.reason.bad_area": "Area is missing or invalid (positive number, at most 10,000,000 m²)",
  "cert.reason.duplicate_ident_in_file": "Code repeated in the same file", "cert.reason.ident_taken": "Code already belongs to a tank of another certificate",
  "cert.reason.tank_other_farm": "Code already belongs to a tank in another farm", "cert.reason.farm_other_site": "Farm already belongs to another site",
  "cert.reason.code_conflict": "The generated internal tank code clashes with another tank", "cert.reason.farm_code_conflict": "Two different farm names give the same farm code",
  "quickLogin.section": "Quick sign-in", "quickLogin.label": "Allow quick sign-in",
  "quickLogin.desc": "Anyone with the link can enter any account, including administrators, without a password.",
  "quickLogin.savedOn": "Quick sign-in is on", "quickLogin.savedOff": "Quick sign-in is off",
  "quickLogin.error": "Could not save; the switch is back to its previous state. Please try again.",
  "quickLogin.open": "Quick sign-in", "quickLogin.dialogTitle": "Quick sign-in", "quickLogin.dialogHint": "Pick an account to enter right away, no password needed.",
  "quickLogin.empty": "No accounts available for quick sign-in yet.", "quickLogin.other": "Other", "quickLogin.signingIn": "Signing in", "quickLogin.search": "Search name or employee ID", "quickLogin.noMatch": "No matching accounts."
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
