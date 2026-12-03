// Dựng tệp PowerPoint giới thiệu (16:9, 12 slide) từ nội dung của tệp PDF đã duyệt.
// Thư viện pptxgenjs KHÔNG nằm trong dependency của dự án: cài ở một thư mục ngoài repo rồi trỏ PPTX_LIB vào đó.
//   mkdir -p ~/pptx-lib && cd ~/pptx-lib && npm init -y && npm install pptxgenjs
//   PPTX_LIB=~/pptx-lib node docs/gioi-thieu/dung-pptx.mjs      (chạy ở gốc repo)
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (!process.env.PPTX_LIB) throw new Error("Thiếu PPTX_LIB: thư mục đã cài pptxgenjs (xem đầu tệp)");
const PptxGenJS = createRequire(join(resolve(process.env.PPTX_LIB), "x.js"))("pptxgenjs");

const dir = dirname(fileURLToPath(import.meta.url));
const anh = (f) => join(dir, "anh", f);
const XANH = "108040", DAM = "0B5C2E", NHAT = "E9F4EE", CHU = "17202A", CHU2 = "4A5663", KE = "D5DBE1";
const FONT = "Arial";
const W = 13.333, H = 7.5, LE = 0.6;
const TONG = 12;

const p = new PptxGenJS();
p.layout = "LAYOUT_WIDE";
p.author = "Nguyễn Quốc Gia Huy, SDVICO";
p.company = "SDVICO";
p.title = "Hệ thống ERP Đắc Lộc";

let so = 0;
/** Slide nội dung: nhãn nhỏ, tiêu đề, chân trang có logo SDVICO và số slide. */
function slide(nhan, tieuDe, ghiChu) {
  so += 1;
  const s = p.addSlide();
  s.background = { color: "FFFFFF" };
  s.addText(nhan.toUpperCase(), { x: LE, y: 0.45, w: W - 2 * LE, h: 0.3, fontFace: FONT, fontSize: 11, bold: true, color: XANH, charSpacing: 2, margin: 0 });
  s.addText(tieuDe, { x: LE, y: 0.78, w: W - 2 * LE, h: 0.8, fontFace: FONT, fontSize: 30, bold: true, color: DAM, margin: 0, valign: "top" });
  s.addShape(p.ShapeType.line, { x: LE, y: 6.82, w: W - 2 * LE, h: 0, line: { color: KE, width: 0.75 } });
  s.addImage({ path: anh("logo-sdvico.png"), x: LE, y: 6.92, w: 0.4, h: 0.4 });
  s.addText("SDVICO · Hệ thống ERP Đắc Lộc", { x: LE + 0.5, y: 6.92, w: 5, h: 0.4, fontFace: FONT, fontSize: 10, color: CHU2, margin: 0, valign: "middle" });
  s.addText(`${so} / ${TONG}`, { x: W - LE - 1.5, y: 6.92, w: 1.5, h: 0.4, fontFace: FONT, fontSize: 10, color: CHU2, align: "right", margin: 0, valign: "middle" });
  s.addNotes(ghiChu);
  return s;
}

/** Danh sách ý: mỗi ý một dòng đậm ngắn (chi tiết nằm ở ghi chú người nói). */
function yChinh(s, cacY, o) {
  const runs = cacY.map(([y]) => ({ text: y, options: { bold: true, color: CHU, bullet: { indent: 16 }, breakLine: true, paraSpaceAfter: 12 } }));
  s.addText(runs, { fontFace: FONT, fontSize: o.fontSize ?? 17, valign: "top", margin: 0, lineSpacingMultiple: 1.15, ...o });
}

/** Ảnh màn hình máy tính (tỷ lệ 1,6) kèm chú thích. */
function anhManHinh(s, tep, chuThich, x, y, w) {
  const h = w / 1.6;
  s.addShape(p.ShapeType.rect, { x: x - 0.02, y: y - 0.02, w: w + 0.04, h: h + 0.04, fill: { color: "FFFFFF" }, line: { color: KE, width: 0.75 } });
  s.addImage({ path: anh(tep), x, y, w, h });
  s.addText([{ text: `${chuThich} `, options: { color: CHU2 } }, { text: "Số liệu minh hoạ.", options: { color: "6B7682" } }],
    { x, y: y + h + 0.08, w, h: 0.3, fontFace: FONT, fontSize: 10, margin: 0, valign: "top" });
}

/** Slide nhóm chức năng: ý bên trái, ảnh bên phải. */
function slideChucNang(nhan, tieuDe, cacY, tep, chuThich, ghiChu) {
  const s = slide(nhan, tieuDe, ghiChu);
  yChinh(s, cacY, { x: LE, y: 1.85, w: 4.55, h: 4.7 });
  anhManHinh(s, tep, chuThich, 5.5, 1.85, 7.23);
  return s;
}

function the(s, x, y, w, h, tieuDe, noiDung) {
  s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: "FFFFFF" }, line: { color: KE, width: 0.75 } });
  s.addText([
    { text: tieuDe, options: { bold: true, color: DAM, fontSize: 17, breakLine: true, paraSpaceAfter: 5 } },
    { text: noiDung, options: { color: CHU2, fontSize: 14 } },
  ], { x: x + 0.2, y: y + 0.15, w: w - 0.4, h: h - 0.3, fontFace: FONT, margin: 0, valign: "top", lineSpacingMultiple: 1.1 });
}

// 1. Bìa
{
  so += 1;
  const s = p.addSlide();
  s.background = { color: DAM };
  s.addShape(p.ShapeType.roundRect, { x: LE, y: 0.6, w: 1.15, h: 1.25, rectRadius: 0.1, fill: { color: "FFFFFF" }, line: { color: "FFFFFF", width: 0 } });
  s.addImage({ path: anh("logo-dacloc.png"), x: LE + 0.17, y: 0.78, w: 0.81, h: 0.88 });
  s.addText("TÀI LIỆU GIỚI THIỆU", { x: LE, y: 2.55, w: 8, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: "BFE3CD", charSpacing: 2, margin: 0 });
  s.addText("Hệ thống ERP Đắc Lộc", { x: LE, y: 2.9, w: 12, h: 1.1, fontFace: FONT, fontSize: 54, bold: true, color: "FFFFFF", margin: 0, valign: "top" });
  s.addText("Quản lý sản xuất giống thủy sản và kho vật tư", { x: LE, y: 4.05, w: 12, h: 0.6, fontFace: FONT, fontSize: 24, color: "E3F2E9", margin: 0, valign: "top" });
  s.addShape(p.ShapeType.rect, { x: 0, y: 5.45, w: W, h: H - 5.45, fill: { color: "FFFFFF" }, line: { color: "FFFFFF", width: 0 } });
  s.addImage({ path: anh("logo-sdvico.png"), x: LE, y: 5.75, w: 1.3, h: 1.3 });
  s.addText([
    { text: "Người trình bày", options: { color: CHU2, fontSize: 12, breakLine: true } },
    { text: "Nguyễn Quốc Gia Huy", options: { color: CHU, fontSize: 20, bold: true } },
    { text: ", SDVICO", options: { color: CHU, fontSize: 20 } },
  ], { x: LE + 1.55, y: 5.85, w: 7, h: 1.1, fontFace: FONT, margin: 0, valign: "middle" });
  s.addText([
    { text: "Ngày", options: { color: CHU2, fontSize: 12, breakLine: true } },
    { text: "03/12/2026", options: { color: CHU, fontSize: 20 } },
  ], { x: W - LE - 3, y: 5.85, w: 3, h: 1.1, fontFace: FONT, align: "right", margin: 0, valign: "middle" });
  s.addNotes("Chào ban lãnh đạo Đắc Lộc. Tôi là Nguyễn Quốc Gia Huy, từ SDVICO. Hôm nay tôi giới thiệu hệ thống ERP dựng riêng cho khu sản xuất giống thủy sản công nghệ cao Đắc Lộc: quản lý sản xuất giống và kho vật tư.");
}

// 2. Bài toán
{
  const s = slide("Bài toán", "Điều Đắc Lộc cần ở một hệ thống quản lý",
    "Khu sản xuất giống vận hành nhiều trại, nhiều bể và nhiều phòng ban cùng lúc. Hệ thống được dựng quanh những điều Đắc Lộc đã nêu trong các buổi làm việc.\n\n" +
    "- Biết nhập vào cái gì, ra cái gì: mỗi lô giống lần ngược được về đàn bố mẹ, mẻ đẻ, bể ương, vật tư đã dùng và kết quả xét nghiệm.\n" +
    "- Ghi chép hằng ngày tại bể: nhật ký cho ăn, chỉ số nước và các việc trong ngày được ghi ngay tại nơi làm, kể cả chỗ sóng yếu.\n" +
    "- Một quy trình chuẩn, dễ làm: các bước sản xuất theo cùng một trình tự ở mọi trại.\n" +
    "- Rời khỏi sổ tay và bảng tính rời rạc: số liệu sản xuất, xét nghiệm và kho nằm chung một nơi.\n" +
    "- Lãnh đạo nhìn được toàn khu: tiến độ từng trại, cảnh báo đang mở, việc đang chậm.\n" +
    "- Mỗi người đúng phần việc của mình.");
  const cards = [
    ["Biết \"nhập vào cái gì, ra cái gì\"", "Mỗi lô giống lần ngược được về nguồn gốc của nó."],
    ["Ghi chép hằng ngày tại bể", "Ghi ngay tại nơi làm, kể cả chỗ sóng yếu."],
    ["Một quy trình chuẩn, dễ làm", "Cùng một trình tự ở mọi trại."],
    ["Rời sổ tay và bảng tính rời rạc", "Sản xuất, xét nghiệm, kho chung một nơi."],
    ["Lãnh đạo nhìn được toàn khu", "Tiến độ, cảnh báo, việc đang chậm."],
    ["Mỗi người đúng phần việc", "Thấy và làm đúng phần được giao."],
  ];
  const cw = 3.88, ch = 1.75, gx = 0.245, gy = 0.3;
  cards.forEach(([t, n], i) => the(s, LE + (i % 3) * (cw + gx), 1.95 + Math.floor(i / 3) * (ch + gy), cw, ch, t, n));
}

// 3. An toàn sinh học
{
  const s = slide("Ưu tiên số một", "An toàn sinh học đứng trước cả quản trị",
    "An toàn dịch bệnh và an toàn sinh học là ưu tiên số một của Đắc Lộc. Vì vậy ở mọi điểm quyết định, hệ thống chọn cách chặn khi chưa có bằng chứng an toàn, thay vì cho qua rồi kiểm sau. Người dùng không thể bỏ qua bằng thao tác tay.\n\n" +
    "Bốn điểm chặn chính:\n" +
    "- Đàn bố mẹ chưa có kết quả xét nghiệm thì không tạo được mẻ đẻ; kết quả dương tính thì đàn bị loại và trưởng trại nhận thông báo.\n" +
    "- Lô không có phiếu PCR âm tính còn hiệu lực thì không thu hoạch được.\n" +
    "- Vật tư bị gắn cờ cấm thì không nhập được vào kho.\n" +
    "- Mỗi bể chỉ có một lô đang ương, và số thả không vượt quá số Nauplius của mẻ.");
  s.addShape(p.ShapeType.rect, { x: LE, y: 1.95, w: W - 2 * LE, h: 1.25, fill: { color: NHAT }, line: { color: NHAT, width: 0 } });
  s.addShape(p.ShapeType.rect, { x: LE, y: 1.95, w: 0.08, h: 1.25, fill: { color: XANH }, line: { color: XANH, width: 0 } });
  s.addText([{ text: "Thiếu bằng chứng an toàn thì hệ thống chặn", options: { bold: true, color: DAM } }, { text: ", thay vì cho qua rồi kiểm sau.", options: { color: CHU } }],
    { x: LE + 0.35, y: 1.95, w: W - 2 * LE - 0.6, h: 1.25, fontFace: FONT, fontSize: 24, margin: 0, valign: "middle" });
  const diem = [
    ["Đàn bố mẹ", "Chưa có kết quả xét nghiệm thì không tạo được mẻ đẻ."],
    ["Thu hoạch", "Không có PCR âm tính còn hiệu lực thì không thu được."],
    ["Vật tư", "Bị gắn cờ cấm thì không nhập được vào kho."],
    ["Bể ương", "Mỗi bể một lô; số thả không vượt số Nauplius của mẻ."],
  ];
  const cw = 2.85, gx = 0.244;
  diem.forEach(([t, n], i) => the(s, LE + i * (cw + gx), 3.6, cw, 2.3, t, n));
}

// 4. Toàn cảnh
{
  const s = slide("Hệ thống làm được gì", "Theo dõi lô giống từ tôm bố mẹ tới lúc xuất",
    "Hệ thống đi theo đúng chuỗi sản xuất giống. Mỗi mắt xích để lại dữ liệu cho mắt xích sau, và có điểm chặn ở những chỗ liên quan tới dịch bệnh.\n\n" +
    "Năm nhóm chức năng:\n" +
    "- Sản xuất giống: kế hoạch, trại và bể, đàn bố mẹ, mẻ đẻ, lô ương, nhật ký bể, sự cố, thu hoạch.\n" +
    "- Xét nghiệm: hàng đợi mẫu, phiếu kết quả, tự mở sự cố khi dương tính, điều kiện bắt buộc trước thu hoạch.\n" +
    "- Kho vật tư: tồn kho theo kho tổng và kho trại, phiếu nhập, yêu cầu cấp, kiểm kê, tự trừ kho theo nhật ký.\n" +
    "- Khai báo và hồ sơ cơ sở: danh mục dùng chung, cơ sở, giấy xác nhận cơ sở nuôi, mã số nhận diện của từng bể.\n" +
    "- Tổng quan và truy xuất: màn tổng quan cho ban giám đốc, cảnh báo, thông báo, tra mã lô và tem QR.");
  const buoc = [
    ["Đàn bố mẹ", "Tiếp nhận, cách ly, xét nghiệm đầu vào"],
    ["Mẻ đẻ", "Cho đẻ, ghi số Nauplius thu được"],
    ["Lô ương", "Mở lô, giao bể, theo từng giai đoạn"],
    ["Xét nghiệm", "Lấy mẫu, phiếu kết quả PCR"],
    ["Thu hoạch", "Lô thành phẩm có mã QR truy xuất"],
  ];
  const bw = 2.1, gap = 0.408;
  buoc.forEach(([t, n], i) => {
    const x = LE + i * (bw + gap);
    s.addShape(p.ShapeType.roundRect, { x, y: 1.95, w: bw, h: 1.45, rectRadius: 0.08, fill: { color: NHAT }, line: { color: XANH, width: 1 } });
    s.addText([{ text: t, options: { bold: true, color: DAM, fontSize: 16, breakLine: true, paraSpaceAfter: 3 } }, { text: n, options: { color: CHU2, fontSize: 11.5 } }],
      { x: x + 0.1, y: 2.0, w: bw - 0.2, h: 1.35, fontFace: FONT, align: "center", valign: "middle", margin: 0 });
    if (i < buoc.length - 1) s.addText("→", { x: x + bw, y: 1.95, w: gap, h: 1.45, fontFace: FONT, fontSize: 20, color: XANH, align: "center", valign: "middle", margin: 0 });
  });
  s.addText("Năm nhóm chức năng", { x: LE, y: 3.75, w: 6, h: 0.4, fontFace: FONT, fontSize: 16, bold: true, color: CHU, margin: 0 });
  const nhom = [
    ["Sản xuất giống", "Kế hoạch, bố mẹ, mẻ đẻ, lô ương, thu hoạch"],
    ["Xét nghiệm", "Hàng đợi mẫu, phiếu kết quả, điều kiện thu"],
    ["Kho vật tư", "Tồn kho, nhập, cấp phát, kiểm kê"],
    ["Khai báo, cơ sở", "Danh mục, giấy xác nhận, mã số bể"],
    ["Tổng quan, truy xuất", "Toàn khu trên một màn, tra mã QR"],
  ];
  const nw = 2.3, ng = 0.158;
  nhom.forEach(([t, n], i) => the(s, LE + i * (nw + ng), 4.25, nw, 2.3, t, n));
}

// 5. Sản xuất giống
slideChucNang("Hệ thống làm được gì · Sản xuất giống", "Mỗi lô có một hồ sơ đầy đủ", [
  ["Kế hoạch do ban giám đốc duyệt"],
  ["Giai đoạn của lô hiện rõ tới ngày thu"],
  ["Việc hằng ngày tự sinh theo giai đoạn"],
  ["Chỉ số nước ngoài ngưỡng tạo cảnh báo"],
  ["Thu hoạch tạo lô thành phẩm có mã QR"],
], "02-chi-tiet-lo.png", "Hồ sơ một lô ương: giai đoạn, điều kiện thu hoạch và các chỉ số.",
  "Trưởng trại mở lô từ mẻ đẻ, giao bể, rồi theo dõi lô qua từng giai đoạn cho tới ngày thu.\n\n" +
  "- Kế hoạch sản xuất do trưởng trại lập, chỉ trở thành mốc so sánh sau khi ban giám đốc duyệt.\n" +
  "- Giai đoạn của lô hiện rõ: Nauplius, Zoea, Mysis, PL, thu hoạch, kèm ngày dự kiến thu.\n" +
  "- Việc hằng ngày tự sinh theo lịch của từng giai đoạn; việc đột xuất đến đúng công nhân của bể.\n" +
  "- Chỉ số nước ngoài ngưỡng tạo cảnh báo; cảnh báo quá 2 giờ chưa ai xác nhận thì báo lên ban giám đốc.\n" +
  "- Điều kiện thu hoạch hiện thành danh sách đạt hay chưa đạt ngay trên hồ sơ lô.\n" +
  "- Số thả, ước lượng, tỷ lệ sống và chi phí trên mỗi triệu PL hiện cùng một màn.\n" +
  "- Khi thu hoạch, hệ thống tạo lô thành phẩm với mã QR duy nhất, tính tỷ lệ sống, và chuyển bể sang trạng thái chờ vệ sinh.");

// 6. Xét nghiệm
slideChucNang("Hệ thống làm được gì · Xét nghiệm", "Kết quả xét nghiệm quyết định bước tiếp theo", [
  ["Một hàng đợi mẫu chung, thấy mẫu quá hạn"],
  ["Phiếu kết quả theo từng chỉ tiêu bệnh"],
  ["PCR dương tính tự mở sự cố"],
  ["Phiếu PCR quá hạn không còn được tính"],
], "03-xet-nghiem.png", "Hàng đợi mẫu của phòng xét nghiệm.",
  "Phòng xét nghiệm làm việc trên một hàng đợi mẫu chung. Kết quả không chỉ để lưu mà trực tiếp mở hoặc chặn các bước sản xuất.\n\n" +
  "- Hàng đợi mẫu cho thấy mẫu nào đang chờ kết quả, của lô hay đàn nào, và mẫu nào đã quá hạn.\n" +
  "- Phiếu kết quả ghi theo từng chỉ tiêu bệnh và được chốt khi hoàn tất.\n" +
  "- PCR dương tính tự mở một sự cố cho lô để trưởng trại xử lý.\n" +
  "- Phiếu PCR âm tính quá số ngày quy định không còn được tính là điều kiện thu hoạch.\n\n" +
  "Đây là nơi ưu tiên an toàn sinh học thể hiện rõ nhất: thiếu bằng chứng an toàn thì hệ thống chặn.");

// 7. Kho
slideChucNang("Hệ thống làm được gì · Kho vật tư", "Tồn kho khớp với việc thực tế ở bể", [
  ["Tồn theo kho tổng và kho từng trại"],
  ["Vật tư có cờ cấm bị từ chối khi nhập"],
  ["Cấp phát lấy lô hạn dùng gần nhất trước"],
  ["Tự trừ kho khi ghi nhật ký cho ăn"],
  ["Kiểm kê lệch phải duyệt mới điều chỉnh"],
], "04-kho.png", "Tồn kho theo vật tư và kho, có mức tối thiểu và trạng thái.",
  "Kho tổng và kho của từng trại nằm chung một sổ. Mọi thay đổi tồn kho đều đi qua một giao dịch có người làm và thời điểm.\n\n" +
  "- Tồn kho theo từng kho, kèm mức tối thiểu và hạn dùng gần nhất; vật tư dưới mức được đánh dấu.\n" +
  "- Phiếu nhập do thủ kho lập và chốt; vật tư có cờ cấm bị từ chối ngay khi nhập.\n" +
  "- Yêu cầu cấp từ trại gửi về kho; khi cấp, hệ thống lấy lô có hạn dùng gần nhất trước.\n" +
  "- Tự trừ kho khi công nhân ghi nhật ký cho ăn, không cần nhập lại ở kho.\n" +
  "- Dùng vượt tồn vẫn ghi nhận được việc đã làm, đồng thời tạo cảnh báo âm kho để xử lý.\n" +
  "- Kiểm kê so số sổ với số thực; chênh lệch chỉ được điều chỉnh sau khi duyệt.");

// 8. Khai báo, cơ sở
slideChucNang("Hệ thống làm được gì · Khai báo và hồ sơ cơ sở", "Hồ sơ cơ sở nằm cùng dữ liệu sản xuất", [
  ["Cơ sở và các trại thuộc cơ sở"],
  ["Giấy xác nhận cơ sở nuôi nạp từ tệp"],
  ["Mã số nhận diện gắn vào từng bể"],
  ["Cấp giấy mới thì giấy cũ được thay thế"],
  ["Tổng quan khai báo chỉ ra mục còn thiếu"],
], "05-co-so.png", "Cơ sở, giấy xác nhận cơ sở nuôi và bảng bể theo trại.",
  "Phần khai báo là nền của cả hệ thống: trại, bể, loài nuôi, vật tư, ngưỡng chỉ số. Mỗi phòng ban khai phần mình phụ trách.\n\n" +
  "- Cơ sở lưu thông tin tổ chức và các trại thuộc cơ sở.\n" +
  "- Giấy xác nhận cơ sở nuôi nạp từ tệp, kèm danh sách bể; dòng sai được chỉ rõ lý do.\n" +
  "- Mã số nhận diện, diện tích và đối tượng nuôi đăng ký gắn vào từng bể theo giấy đang hiệu lực.\n" +
  "- Cấp giấy mới thay giấy cũ thì giấy cũ chuyển sang đã bị thay thế, bể cập nhật theo giấy mới.\n" +
  "- Danh mục nạp hàng loạt từ tệp; dòng trùng mã bị loại và báo lại.\n" +
  "- Tổng quan khai báo chỉ ra mục nào còn thiếu để hệ thống chạy đủ.\n\n" +
  "Lưu ý khi nói: số giấy, mã số và địa chỉ bể trong ảnh là số liệu minh hoạ.");

// 9. Tổng quan và truy xuất
slideChucNang("Hệ thống làm được gì · Tổng quan và truy xuất", "Ban giám đốc nhìn toàn khu trên một màn", [
  ["Sản lượng tháng so với kế hoạch đã duyệt"],
  ["Tiến độ từng trại, trại chậm xếp trước"],
  ["Cảnh báo đang mở kèm mức khẩn"],
  ["Tra mã lô, quét QR xem nguồn gốc"],
], "01-tong-quan.png", "Tổng quan khu sản xuất: sản lượng, tiến độ theo trại, cảnh báo.",
  "Màn tổng quan lấy số liệu thẳng từ những gì các trại đã ghi, không qua bước tổng hợp tay.\n\n" +
  "- Sản lượng PL thu hoạch trong tháng so với kế hoạch đã duyệt và mốc tới hôm nay.\n" +
  "- Tiến độ từng trại, trại chậm nhất xếp lên đầu để xem trước.\n" +
  "- Cảnh báo đang mở, kèm mức khẩn và thời gian đã trôi qua.\n" +
  "- Tra mã lô và quét QR để xem đủ chuỗi nguồn gốc của một lô thành phẩm, in được tem.");

// 10. Hai cách dùng
{
  const s = slide("Hai cách dùng", "Văn phòng dùng web, hiện trường dùng điện thoại",
    "Cùng một hệ thống, cùng một dữ liệu, hai giao diện hợp với hai nơi làm việc.\n\n" +
    "Ứng dụng hiện trường:\n" +
    "- Việc hôm nay xếp theo giờ, việc trễ được đánh dấu; một nút lớn dẫn tới việc kế tiếp.\n" +
    "- Ghi nhật ký tại bể: cho ăn, chỉ số nước và các việc được giao.\n" +
    "- Dùng được khi mất mạng. Dữ liệu lưu trên máy, tự gửi lên khi có mạng lại, giữ đúng thời điểm đã làm và không ghi trùng.\n" +
    "- Công nhân chỉ ghi được bể được giao, không ghi nhầm sang trại khác.\n" +
    "- Quét mã QR và xem cảnh báo ngay trên điện thoại.\n" +
    "- Mở bằng trình duyệt và cài lên màn hình chính như một ứng dụng.\n\n" +
    "Web văn phòng:\n" +
    "- Dành cho trưởng trại, phòng xét nghiệm, thủ kho, các phòng chuyên môn và ban giám đốc.\n" +
    "- Bảng có ô tìm, lọc; các thao tác quan trọng như chốt phiếu, huỷ lô, thu hoạch đều hỏi xác nhận trước.\n" +
    "- Có chế độ sáng và tối, giao diện tiếng Việt và tiếng Anh; đổi ngôn ngữ không làm đổi số liệu.");
  const ph = 4.4, pw = ph / 2;
  s.addShape(p.ShapeType.rect, { x: LE - 0.02, y: 1.83, w: pw + 0.04, h: ph + 0.04, fill: { color: "FFFFFF" }, line: { color: KE, width: 0.75 } });
  s.addImage({ path: anh("06-hien-truong.png"), x: LE, y: 1.85, w: pw, h: ph });
  s.addText([{ text: "Màn \"Hôm nay\" của công nhân. ", options: { color: CHU2 } }, { text: "Số liệu minh hoạ.", options: { color: "6B7682" } }],
    { x: LE, y: 1.85 + ph + 0.06, w: 4.2, h: 0.28, fontFace: FONT, fontSize: 10, margin: 0, valign: "top" });
  const x1 = 3.35, cw = 4.5;
  s.addText("Ứng dụng hiện trường", { x: x1, y: 1.85, w: cw, h: 0.4, fontFace: FONT, fontSize: 18, bold: true, color: DAM, margin: 0 });
  yChinh(s, [["Việc hôm nay xếp theo giờ"], ["Ghi nhật ký ngay tại bể"], ["Dùng được khi mất mạng, tự gửi lại sau"], ["Chỉ ghi được bể được giao"], ["Quét mã QR, xem cảnh báo"]], { x: x1, y: 2.4, w: cw, h: 4.2 });
  const x2 = 8.3;
  s.addText("Web văn phòng", { x: x2, y: 1.85, w: cw, h: 0.4, fontFace: FONT, fontSize: 18, bold: true, color: DAM, margin: 0 });
  yChinh(s, [["Cho trưởng trại, xét nghiệm, kho, ban giám đốc"], ["Bảng có ô tìm và lọc"], ["Thao tác quan trọng hỏi xác nhận trước"], ["Sáng và tối, tiếng Việt và tiếng Anh"]], { x: x2, y: 2.4, w: W - LE - x2, h: 4.2 });
}

// 11. Vai trò
{
  const s = slide("Vai trò và phân quyền", "Mỗi vị trí thấy đúng phần việc của mình",
    "Sau khi đăng nhập, mỗi người được đưa thẳng tới màn làm việc của vai trò mình. Thanh điều hướng chỉ hiện những mục người đó được dùng.\n\n" +
    "Cách phân quyền hoạt động:\n" +
    "- Theo trại: người dùng chỉ đọc và ghi dữ liệu của trại được phân; ban giám đốc và quản trị thấy mọi trại.\n" +
    "- Theo phòng ban khi khai báo: mỗi trang khai báo chỉ phòng được giao mới sửa được, các phòng khác chỉ xem.\n" +
    "- Tài khoản đặt tên theo chức vụ và phòng ban, nên nhìn tên là biết vị trí.\n" +
    "- Tài khoản khoá được ngay khi người dùng nghỉ hoặc chuyển việc; dữ liệu đã ghi vẫn giữ tên người ghi.\n" +
    "- Thao tác quan trọng có nhật ký: ai làm, lúc nào, trước và sau thay đổi ra sao.");
  const hang = [
    ["Ban giám đốc", "Xem tổng quan toàn khu, duyệt kế hoạch, nhận cảnh báo leo thang"],
    ["Trưởng trại", "Kế hoạch, bố mẹ, mẻ đẻ, lô ương, sự cố, thu hoạch, yêu cầu vật tư"],
    ["Công nhân", "Nhận việc trong ngày và ghi nhật ký tại bể được giao, trên điện thoại"],
    ["Phòng xét nghiệm", "Nhận mẫu, nhập và chốt phiếu kết quả"],
    ["Thủ kho", "Phiếu nhập, cấp phát theo yêu cầu, kiểm kê"],
    ["R&D, Kỹ thuật, An toàn sinh học", "Khai báo danh mục thuộc chuyên môn của phòng"],
    ["Quản trị hệ thống", "Tài khoản, phân trại, khai báo cơ sở, nạp giấy xác nhận"],
  ];
  const vien = (c, w) => [{ type: "none" }, { type: "none" }, { type: "solid", color: c, pt: w }, { type: "none" }];
  const rows = [[
    { text: "Vai trò", options: { bold: true, color: CHU2, fontSize: 12, border: vien(CHU, 1.25) } },
    { text: "Việc chính trên hệ thống", options: { bold: true, color: CHU2, fontSize: 12, border: vien(CHU, 1.25) } },
  ], ...hang.map(([a, b]) => [
    { text: a, options: { bold: true, color: CHU, border: vien(KE, 0.75) } },
    { text: b, options: { color: CHU2, border: vien(KE, 0.75) } },
  ])];
  s.addTable(rows, { x: LE, y: 1.9, w: W - 2 * LE, colW: [4.0, W - 2 * LE - 4.0], rowH: 0.56, fontFace: FONT, fontSize: 15, valign: "middle", margin: 0.05 });
}

// 12. Liên hệ
{
  const s = slide("Liên hệ", "Cảm ơn Đắc Lộc đã dành thời gian",
    "Cảm ơn ban lãnh đạo đã dành thời gian. Mọi câu hỏi về nội dung vừa trình bày, xin trao đổi trực tiếp với tôi.");
  s.addImage({ path: anh("logo-sdvico.png"), x: LE, y: 2.5, w: 2.4, h: 2.4 });
  s.addText([
    { text: "SDVICO", options: { bold: true, color: CHU, fontSize: 32, breakLine: true } },
    { text: "Công nghệ số cho ngành biển và thủy sản · sdvico.vn", options: { color: CHU2, fontSize: 16, breakLine: true, paraSpaceAfter: 16 } },
    { text: "Người trình bày", options: { color: CHU2, fontSize: 13, breakLine: true } },
    { text: "Nguyễn Quốc Gia Huy", options: { bold: true, color: CHU, fontSize: 22 } },
  ], { x: LE + 2.8, y: 2.5, w: 8.5, h: 2.4, fontFace: FONT, margin: 0, valign: "middle" });
}

if (so !== TONG) throw new Error(`Số slide là ${so}, mong đợi ${TONG}: sửa hằng TONG`);
const out = join(dir, "gioi-thieu-he-thong-erp-dac-loc.pptx");
await p.writeFile({ fileName: out });
console.log(`Đã dựng ${out}`);
