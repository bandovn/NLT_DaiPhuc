/* =============================================================================
 * TRÌNH BÀY — bộ slide báo cáo UBND xã Đại Phúc
 * Nội dung theo thuyết minh Phương án (bản chuẩn hóa sau thẩm định 31/12/2026) và Biên bản thống nhất số liệu.
 * Các bảng số liệu tính trực tiếp từ dữ liệu thửa của WebGIS (data/*.geojson).
 * Điều khiển: ← → / PageUp PageDown / Space, Home End, F toàn màn hình, Esc thoát.
 * ========================================================================== */
const SL = { i: 0, list: [], built: false };

const slAll = () => state.features.map(f => f.properties);
const slHa = v => ha(v);
const slBar = (val, max, color) => `<span class="sl-bar"><span style="width:${max ? Math.max(0.6, val / max * 100).toFixed(1) : 0}%;background:${color}"></span></span>`;
const slGo = (label, opts) => `<button class="sl-go" data-go='${JSON.stringify(opts)}'>🗺 ${label}</button>`;
const SEC = ['', 'Quá trình thực hiện', 'Căn cứ pháp lý', 'Thông tin thửa đất', 'Quy hoạch sử dụng đất', 'Cơ sở lập phương án', 'Kết quả phương án', 'Tổ chức thực hiện'];

function slide(sec, title, body, cls = '') {
  return { sec, title, html: `
    <div class="sl-head"><div class="sl-kicker">${sec ? `${sec}. ${SEC[sec]}` : ''}</div><h2>${title}</h2></div>
    <div class="sl-body ${cls}">${body}</div>` };
}

function buildSlides() {
  const fs = slAll();
  const tot = fs.reduce((s, p) => s + p.dt, 0);
  const byXa = x => fs.filter(p => p.xa_cu === x);
  const sumDt = a => a.reduce((s, p) => s + p.dt, 0);
  const sumQd = a => a.reduce((s, p) => s + (+p.dt_qd || 0), 0);
  const paSum = (a, k) => a.reduce((s, p) => s + ((p.pa || {})[k] || 0), 0);
  const nPa = k => fs.filter(p => (p.pa || {})[k]).length;
  const dcx = fs.filter(p => p.dc_xa);
  const nhieu = fs.filter(p => paKeys(p).length > 1).length;
  const b12 = fs.filter(p => p.b12), ln = fs.filter(p => p.lop === 'ln');
  const S = [];
  const Q8 = { RPT: 'RPH', RST: 'RSX', LNC: 'CLN', LNK: 'CLN', BHK: 'HNK', TSN: 'NTS', 'ONT+LNK': 'ONT', 'ONT+CLN': 'ONT' };
  const q8 = p => Q8[p.loai_qd] || p.loai_qd;
  const NNP = ['LUK', 'HNK', 'CLN', 'RPH', 'RSX', 'NTS'], PNN = ['ONT', 'TSC', 'CAN'];
  const LBL = { LUK: 'Đất trồng lúa còn lại', HNK: 'Đất trồng cây hằng năm khác', CLN: 'Đất trồng cây lâu năm', RPH: 'Đất rừng phòng hộ', RSX: 'Đất rừng sản xuất', NTS: 'Đất nuôi trồng thủy sản', ONT: 'đất ở', TSC: 'trụ sở cơ quan', CAN: 'đất an ninh', BCS: 'Đất bằng chưa sử dụng' };
  const qdRows = a => {
    const by = c => sumQd(a.filter(p => q8(p) === c));
    const nn = NNP.filter(c => by(c) > 0), pn = PNN.filter(c => by(c) > 0), cs = sumQd(a.filter(p => !NNP.includes(q8(p)) && !PNN.includes(q8(p))));
    const r = [['Nhóm đất nông nghiệp', slHa(nn.reduce((t, c) => t + by(c), 0)), 1], ...nn.map(c => [LBL[c], slHa(by(c))])];
    if (pn.length) r.push([`Nhóm đất phi nông nghiệp (${pn.map(c => `${LBL[c]} ${slHa(by(c))}`).join('; ')})`, slHa(pn.reduce((t, c) => t + by(c), 0)), 1]);
    if (cs) r.push(['Đất bằng chưa sử dụng', slHa(cs), 1]);
    return r;
  };
  const F = fn => fs.filter(fn);
  const chuIs = (p, c) => (p.chu_the || '').startsWith(c);
  const nHa = a => `${slHa(sumDt(a))} ha (${a.length} thửa)`;
  const paF = (k, fn) => slHa(paSum(fs.filter(fn), k));

  /* ---------- Bìa ---------- */
  S.push({ sec: 0, title: 'Hội nghị thẩm định', cover: true, html: `
    <div class="sl-cover hn">
      <div class="hn-org"><div>ỦY BAN NHÂN DÂN TỈNH THÁI NGUYÊN</div><div class="hn-org2">SỞ NÔNG NGHIỆP VÀ MÔI TRƯỜNG</div></div>
      <div class="hn-title">HỘI NGHỊ</div>
      <div class="hn-sub">thẩm định Phương án sử dụng đất có nguồn gốc nông, lâm trường<br>do UBND xã Đại Phúc, UBND phường Bá Xuyên lập</div>
      <div class="hn-date">Ngày 31/12/2026</div>
    </div>` });
  S.push({ sec: 0, title: 'Trang bìa', cover: true, html: `
    <div class="sl-cover">
      <div class="sl-cover-top">UBND XÃ ĐẠI PHÚC • TỈNH THÁI NGUYÊN</div>
      <div class="sl-cover-kicker">BÁO CÁO</div>
      <h1>Kết quả rà soát và Phương án sử dụng đất<br>đối với diện tích Công ty Lâm nghiệp Thái Nguyên<br>bàn giao về địa phương quản lý</h1>
      <div class="sl-cover-stats">
        <div><strong>${fmt(fs.length, 0)}</strong><span>thửa đất</span></div>
        <div><strong>${slHa(tot)}</strong><span>ha</span></div>
        <div><strong>${slHa(sumDt(byXa('Phúc Tân')))}</strong><span>ha khu vực Phúc Tân (cũ)</span></div>
        <div><strong>${slHa(sumDt(byXa('Phúc Trìu')))}</strong><span>ha khu vực Phúc Trìu (cũ)</span></div>
      </div>
      <div class="sl-cover-foot">
        <div>Cơ quan tổ chức lập: <strong>Phòng Xây dựng, Nông nghiệp và Môi trường xã Đại Phúc</strong></div>
        <div>Đơn vị tư vấn: <strong>Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội</strong></div>
        <div class="sl-cover-date">Đại Phúc, tháng 12 năm 2026</div>
      </div>
    </div>` });

  /* ---------- Nội dung ---------- */
  S.push(slide(0, 'Nội dung báo cáo', `<div class="sl-agenda">${SEC.slice(1).map((s, i) =>
    `<button class="sl-agenda-item" data-jump-sec="${i + 1}"><span class="n">${i + 1}</span><span>${s}</span></button>`).join('')}</div>
    <p class="sl-note">Số liệu theo bản đồ địa chính rà soát và bộ biểu phương án chuẩn hóa ngày 31/12/2026 (tiếp thu ý kiến thẩm định) và Biên bản kiểm tra, rà soát, thống nhất số liệu với Công ty Lâm nghiệp Thái Nguyên.</p>`));

  /* ---------- 1. Quá trình ---------- */
  const tl = items => `<div class="sl-tl">${items.map(([d, t, s]) => `<div class="sl-tl-item${s ? ' ' + s : ''}"><div class="d">${d}</div><div class="t">${t}</div></div>`).join('')}</div>`;
  S.push(slide(1, 'Nguồn gốc đất và quá trình bàn giao về địa phương', tl([
    ['10/12/1991', 'QĐ 493/UB-QĐ — UBND tỉnh Bắc Thái cấp khoảng <strong>3.730 ha</strong> đất lâm nghiệp cho Lâm trường Phúc Tân (giao theo khung tọa độ, không có BĐĐC kèm theo)'],
    ['05/9/1998', 'QĐ 2298/QĐ-UB — cấp GCN <strong>3.318,76 ha</strong>; trong đó xã Phúc Tân 1.438,86 ha, xã Phúc Trìu 315,34 ha'],
    ['29/8/2014', 'QĐ 504/QĐ/HĐTV-TCLĐ — chuyển Lâm trường Phúc Tân về Công ty Lâm nghiệp Thái Nguyên (từ 01/9/2014)'],
    ['21/11/2014', 'Văn bản 3231/UBND-NC — thống nhất phương án sử dụng đất sau cổ phần hóa, xác định diện tích Công ty trả về địa phương'],
    ['2022 – 2024', 'Biên bản làm việc 15/11/2022 (Phúc Tân) và 22/8/2024 (Phúc Trìu) thống nhất kết quả rà soát; Công văn 544/CTLNTN-LN ngày 21/8/2024 của Công ty'],
    ['20/9/2024', `QĐ 2199/QĐ-UBND — thu hồi <strong>${slHa(sumQd(byXa('Phúc Tân')))} ha / ${byXa('Phúc Tân').length} thửa</strong> tại xã Phúc Tân, giao địa phương quản lý`],
    ['05/12/2024', `QĐ 3073/QĐ-UBND — thu hồi đất tại xã Phúc Trìu (<strong>${slHa(sumQd(byXa('Phúc Trìu')))} ha / ${byXa('Phúc Trìu').length} thửa</strong>) và xã Tân Cương`],
    ['16/6/2025', 'NQ 1683/NQ-UBTVQH15 — xã Phúc Tân, Phúc Trìu nhập vào <strong>xã Đại Phúc</strong> (hoạt động từ 01/7/2025)', 'hl'],
  ])));
  S.push(slide(1, 'Quá trình lập phương án năm 2026', `<div class="sl-2col"><div>${tl([
    ['02/6/2026', 'Kết luận 383-KL/TU của Ban Thường vụ Tỉnh ủy: hoàn thành giao đất, giao rừng gắn với cấp GCN trong năm 2028; Thông báo 6162/SNNMT-QLĐĐ kết luận Hội nghị rà soát'],
    ['24/6/2026', 'Công văn 7638/UBND-CNN&XD: UBND các xã lập, gửi phương án về Sở NN&MT'],
    ['7 – 8/2026', 'Công văn 9078/SNNMT-KHTC (27/7) hướng dẫn lập phương án; Công văn 10646/UBND-CNN&XD (21/8)'],
    ['Tháng 10/2026', 'Điều tra, kê khai, xác minh hiện trạng <strong>từng thửa (480 thửa)</strong>; thu thập hồ sơ hợp đồng khoán bảo vệ rừng từ Ban QLR&BTTN tỉnh', 'done'],
    ['Tháng 11/2026', `Đối soát QĐ thu hồi – BĐĐC – thực địa; dự thảo phương án; tiếp thu ý kiến UBND xã (<strong>điều chỉnh ${dcx.length} thửa</strong>); thống nhất số liệu với Công ty LN`, 'done'],
    ['02/12/2026', `Cập nhật ranh <strong>${fs.length} thửa theo bản đồ phục vụ QĐ thu hồi</strong>; tính lại phương án từng thửa`, 'done'],
    ['04/12/2026', `Rà soát toàn diện BĐĐC (tờ, thửa, diện tích ${slHa(tot)} ha, mục đích, chủ sử dụng); bóc tách cos 48,25, QH KĐT Hồ Núi Cốc, QH sân gôn từng thửa; hoàn thiện phương án`, 'done'],
    ['07/12/2026', 'Trình hồ sơ phương án thẩm định', 'done'],
    ['16 – 18/12/2026', 'QĐ 3970/QĐ-UBND thành lập Hội đồng thẩm định; ý kiến thẩm định của Sở Tài chính, Thanh tra tỉnh, Sở Tư pháp, Sở Xây dựng, Chi cục Kiểm lâm', 'done'],
    ['31/12/2026', `Chuẩn hóa phương án theo ý kiến thẩm định: chồng xếp <strong>khu rừng phòng hộ, BVMT hồ Núi Cốc (QĐ 3467/QĐ-UBND)</strong> đến từng thửa; cập nhật ranh thửa`, 'done'],
    ['Tiếp theo', 'Hoàn thiện hồ sơ; Sở NN&MT trình UBND tỉnh phê duyệt', 'next'],
  ])}</div><div class="sl-card">
    <div class="sl-card-t">Sản phẩm đã hoàn thành</div>
    <ul class="sl-ul">
      <li>Thuyết minh Phương án sử dụng đất</li>
      <li>Bộ biểu rà soát, phương án (tổng hợp 480 thửa, biểu theo mẫu)</li>
      <li>Bản đồ phương án sử dụng đất trên nền bản đồ phục vụ QĐ thu hồi</li>
      <li>Biên bản kiểm tra, rà soát, thống nhất số liệu kèm danh sách thửa</li>
      <li>Cơ sở dữ liệu và WebGIS tra cứu, công khai, lấy ý kiến (trang này)</li>
    </ul></div></div>`));

  /* ---------- 2. Pháp lý ---------- */
  const lawCol = (t, items) => `<div class="sl-card"><div class="sl-card-t">${t}</div><ul class="sl-ul sm">${items.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  S.push(slide(2, 'Căn cứ pháp lý', `<div class="sl-3col">
    ${lawCol('Luật', ['<strong>Luật Đất đai 2024</strong> (sửa đổi bởi Luật 43/2024/QH15) — Điều 181', 'Luật Lâm nghiệp 2017', 'Luật Thủy lợi 2017', 'Luật Tổ chức chính quyền địa phương 2025', 'NQ 190/2025/QH15; NQ 202/2025/QH15; NQ 1683/NQ-UBTVQH15'])}
    ${lawCol('Nghị định, Thông tư', ['<strong>NĐ 102/2024/NĐ-CP</strong> — Điều 67, 68, 69', '<strong>NĐ 101/2024/NĐ-CP</strong> (sửa đổi bởi NĐ 226/2025) — Điều 26', 'NĐ 103/2024/NĐ-CP (sửa đổi bởi NĐ 291/2025) — tiền SDĐ, tiền thuê đất', 'NĐ 151/2025/NĐ-CP — phân định thẩm quyền chính quyền 2 cấp', 'NĐ 118/2014/NĐ-CP (sửa đổi bởi NĐ 04/2024)', 'NĐ 156/2018/NĐ-CP (sửa đổi bởi NĐ 91/2024, NĐ 42/2026)', 'TT 08/2024/TT-BTNMT; TT 10/2024/TT-BTNMT'])}
    ${lawCol('Văn bản của tỉnh', ['KH 221-KH/TU; <strong>KL 383-KL/TU</strong> ngày 02/6/2026; TB 843-TB/TU', 'QĐ 222/QĐ-TTg — Quy hoạch tỉnh 2021-2030', '<strong>QĐ 55/2026/QĐ-UBND</strong> — hạn mức giao, công nhận, tách thửa', 'QĐ 2199/QĐ-UBND, QĐ 3073/QĐ-UBND thu hồi đất', 'CV 7638, 10646/UBND-CNN&XD; TB 6162/SNNMT-QLĐĐ; CV 9078/SNNMT-KHTC', 'VB 276/CĐKDLTTĐĐ-ĐĐTKĐĐ của Cục Đăng ký và Dữ liệu TTĐĐ'])}
  </div>`));
  S.push(slide(2, 'Quy định xử lý đất công ty nông, lâm nghiệp bàn giao về địa phương', `
    <div class="sl-law">
      <div class="sl-law-main"><div class="sl-card-t">Khoản 2 Điều 181 Luật Đất đai 2024 — các trường hợp áp dụng trong phương án</div>
        <table class="sl-tbl">
          <tr><td class="k">Khoản 4 Điều 26 NĐ 101/2024</td><td>Hộ gia đình, cá nhân đã sử dụng đất từ trước, không có hợp đồng giao khoán, không có giấy tờ của nông, lâm trường, đang sử dụng ổn định → xem xét cấp GCN (không áp dụng điểm a, điểm b khoản 2 Điều 181)</td></tr>
          <tr><td class="k">Điểm đ</td><td>Sử dụng vào mục đích công cộng và các mục đích khác</td></tr>
          <tr><td class="k">Điểm e</td><td>Giao UBND cấp xã quản lý</td></tr>
        </table></div>
      <div class="sl-law-side">
        <div class="sl-card"><div class="sl-card-t">Điều 69 NĐ 102/2024</div>UBND xã quản lý diện tích bàn giao, rà soát hiện trạng, lập phương án gửi cơ quan quản lý đất đai cấp tỉnh thẩm định; nội dung phương án theo khoản 4.</div>
        <div class="sl-card c-ask"><div class="sl-card-t">Khoản 4 Điều 26 NĐ 101/2024 (sửa đổi bởi NĐ 226/2025) — định hướng áp dụng</div>Hộ gia đình, cá nhân đã sử dụng đất trước ngày giao đất, giao rừng cho nông, lâm trường, ban quản lý rừng… thì <strong>người đang sử dụng đất được cấp GCN</strong> theo Điều 138 Luật Đất đai.</div>
        <div class="sl-card"><div class="sl-card-t">Điều 138, 139 LĐĐ 2024</div>Cấp GCN cho hộ gia đình, cá nhân đang sử dụng đất ổn định, không có giấy tờ về quyền sử dụng đất, không tranh chấp.</div>
      </div>
    </div>`));

  /* ---------- 3. Thông tin thửa đất ---------- */
  const qdTbl = rows => `<table class="sl-tbl num">${rows.map(([lb, v, b]) => `<tr${b ? ' class="b"' : ''}><td>${lb}</td><td class="r">${v}</td></tr>`).join('')}</table>`;
  S.push(slide(3, 'Thông tin thửa đất theo quyết định thu hồi', `<div class="sl-2col">
    <div class="sl-card"><div class="sl-card-t">QĐ 2199/QĐ-UBND ngày 20/9/2024 — xã Phúc Tân (cũ)</div>
      <div class="sl-big">${slHa(sumQd(byXa('Phúc Tân')))} ha <small>${byXa('Phúc Tân').length} thửa</small></div>
      ${qdTbl(qdRows(byXa('Phúc Tân')))}</div>
    <div class="sl-card"><div class="sl-card-t">QĐ 3073/QĐ-UBND ngày 05/12/2024 — xã Phúc Trìu (cũ)</div>
      <div class="sl-big">${slHa(sumQd(byXa('Phúc Trìu')))} ha <small>${byXa('Phúc Trìu').length} thửa</small></div>
      ${qdTbl(qdRows(byXa('Phúc Trìu')))}</div>
  </div>
  <p class="sl-note">Đơn vị: ha. Diện tích theo phụ lục quyết định thu hồi. Diện tích thu hồi tại xã Tân Cương (325 thửa – 408,07 ha) không thuộc phạm vi phương án. Thửa ghi ONT+CLN, ONT+LNK tổng hợp vào đất ở; mã loại đất cũ (RPT, LNC, LNK…) quy đổi theo TT 08/2024/TT-BTNMT.</p>`));

  /* Đối chiếu QĐ thu hồi – BĐĐC: tính trực tiếp theo từng thửa */
  const clA = k => fs.filter(p => clOf(p) === k);
  const sBd = a => a.reduce((t, p) => t + (+p.dt_bd || 0), 0);
  S.push(slide(3, 'Hiện trạng theo QĐ thu hồi, đối chiếu bản đồ địa chính', `
    <div class="sl-seg">${Object.keys(CL).map(k => `<span style="flex:${clA(k).length};background:${CL[k].stroke}" title="${CL[k].label}: ${clA(k).length} thửa"></span>`).join('')}</div>
    <div class="sl-seg-lg">${Object.keys(CL).map(k => `<span><i style="background:${CL[k].stroke}"></i><strong>${clA(k).length}</strong> ${CL[k].label.toLowerCase().replace('bđđc', 'BĐĐC').replace('qđ', 'QĐ')}</span>`).join('')}</div>
    <div class="sl-2col w55r">
      <div class="sl-card"><div class="sl-card-t">Nguyên tắc xác định hiện trạng</div><ul class="sl-ul sm">
        <li>Tờ, thửa theo phụ lục QĐ (QĐ 2199, QĐ 3073); <strong>480/480 thửa đã xác định trên BĐĐC rà soát</strong></li>
        <li>Phương án lập theo <strong>diện tích BĐĐC rà soát (${slHa(tot)} ha)</strong>, chênh ${slHa(sumQd(fs) - tot)} ha so với phụ lục QĐ; mục đích, chủ sử dụng cập nhật theo BĐĐC</li>
        <li>BĐĐC Phúc Tân đo đạc 2019, nghiệm thu 2024: <strong>${clA('K').filter(p => p.xa_cu === 'Phúc Tân').length}/${byXa('Phúc Tân').length} thửa khớp</strong></li>
        <li>BĐĐC Phúc Trìu chỉnh lý 2013, 2017: ${byXa('Phúc Trìu').filter(p => clOf(p) !== 'K').length}/${byXa('Phúc Trìu').length} thửa chênh lệch diện tích trên 1 m²</li></ul></div>
      <div class="sl-card"><div class="sl-card-t">Chênh lệch, nguyên nhân và hướng xử lý</div>
        <table class="sl-tbl num"><tr><th>Kết quả</th><th class="r">Thửa</th><th class="r">QĐ (ha)</th><th class="r">BĐĐC (ha)</th></tr>
        ${['T', 'V+', 'V-', 'N'].map(k => `<tr><td><i class="sw" style="background:${CL[k].fill};border-color:${CL[k].stroke}"></i>${CL[k].label}</td><td class="r">${clA(k).length}</td><td class="r">${slHa(sumQd(clA(k)))}</td><td class="r">${k === 'N' ? '-' : slHa(sBd(clA(k)))}</td></tr>`).join('')}</table>
        <ul class="sl-ul sm" style="margin-top:6px">
        <li><strong>Nguyên nhân:</strong> số liệu lập phụ lục QĐ và BĐĐC không cùng thời điểm — BĐĐC được đo đạc, hoàn thiện sau; thửa QĐ chỉ là một phần thửa BĐĐC hoặc ranh thửa đã chỉnh lý, tách thửa</li>
        <li><strong>Hướng xử lý:</strong> lập phương án theo diện tích BĐĐC rà soát (bóc tách cos 48,25, quy hoạch trên cùng nền bản đồ); khi giao đất, cấp GCN đo đạc, chỉnh lý hồ sơ địa chính</li></ul></div>
    </div>
    <div class="sl-actions">${slGo('Xem chênh lệch từng thửa trên bản đồ', { view: 'ht', mode: 'cl' })}${slGo(`Xem ${fs.filter(p => p.b12).length} thửa lệch vượt ngưỡng`, { view: 'ht', mode: 'cl', onlyB12: true })}</div>`));

  /* Hình thức quản lý, sử dụng đất */
  const hsBy = {}; fs.forEach(p => { (hsBy[htsdOf(p)] = hsBy[htsdOf(p)] || []).push(p); });
  const hsMax = Math.max(...Object.values(hsBy).map(sumDt));
  S.push(slide(3, 'Phân tích hình thức sử dụng và chủ thể sử dụng đất', `
    <table class="sl-tbl num full">
      <thead><tr><th>Hình thức quản lý, sử dụng hiện nay</th><th class="r">Thửa</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${Object.keys(HTSD).filter(k => hsBy[k]).map(k => { const a = hsBy[k], c = HTSD[k]; const t = sumDt(a.filter(p => p.xa_cu === 'Phúc Tân')), d = sumDt(a.filter(p => p.xa_cu === 'Phúc Trìu')); return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${c.label}</td><td class="r">${a.length}</td><td class="r">${t ? slHa(t) : '-'}</td><td class="r">${d ? slHa(d) : '-'}</td><td class="r"><strong>${slHa(sumDt(a))}</strong></td><td class="r">${pct(sumDt(a) / tot)}</td><td>${slBar(sumDt(a), hsMax, c.stroke)}</td></tr>`; }).join('')}
      <tr class="b"><td>Tổng cộng</td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa('Phúc Tân')))}</td><td class="r">${slHa(sumDt(byXa('Phúc Trìu')))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <div class="sl-rule">Hộ gia đình, cá nhân <strong>không nhận khoán đất</strong> của Lâm trường, Công ty. Hộ sử dụng ổn định từ trước, ngoài khu rừng phòng hộ hồ Núi Cốc (${F(p => chuIs(p, 'Hộ') && p.ma_pa === 'GCN').length} thửa: Phúc Trìu và tờ 93, 95, 96, 98 Phúc Tân) → <strong>xem xét cấp GCN (khoản 4 Điều 26 NĐ 101/2024)</strong>. ${F(p => chuIs(p, 'Hộ') && p.ma_pa === 'BQLR').length} thửa hộ tại Phúc Tân nằm trong khu rừng phòng hộ, BVMT hồ Núi Cốc → <strong>giao Ban QLR&BTTN quản lý</strong>, hộ tiếp tục sử dụng. Hợp đồng khoán với Ban chỉ là khoán bảo vệ rừng theo năm, không phát sinh quyền sử dụng đất.</div>
    <div class="sl-actions">${slGo('Xem hình thức sử dụng trên bản đồ', { view: 'ht', mode: 'hinhthuc' })}</div>`));

  const g = (key, order) => {
    const m = {};
    fs.forEach(p => { const k = key(p); m[k] = m[k] || { n: 0, t: 0, d: 0 }; m[k].n++; m[k][p.xa_cu === 'Phúc Tân' ? 't' : 'd'] += p.dt; });
    return (order || Object.keys(m)).filter(k => m[k]).map(k => [k, m[k]]).sort((a, b) => (b[1].t + b[1].d) - (a[1].t + a[1].d));
  };
  const loaiRows = g(p => p.loai);
  const maxL = Math.max(...loaiRows.map(([, v]) => v.t + v.d));
  S.push(slide(3, 'Loại đất thực tế (quy đổi theo TT 08/2024)', `
    <table class="sl-tbl num full">
      <thead><tr><th>Loại đất hiện trạng (TT 08/2024)</th><th>Mã</th><th class="r">Số thửa</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${loaiRows.map(([k, v]) => { const c = LOAI[k] || LOAI_OTHER; return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${esc(c.label || k)}</td><td>${k}</td><td class="r">${v.n}</td><td class="r">${v.t ? slHa(v.t) : '-'}</td><td class="r">${v.d ? slHa(v.d) : '-'}</td><td class="r"><strong>${slHa(v.t + v.d)}</strong></td><td class="r">${pct((v.t + v.d) / tot)}</td><td>${slBar(v.t + v.d, maxL, c.stroke)}</td></tr>`; }).join('')}
      <tr class="b"><td>Tổng cộng</td><td></td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa('Phúc Tân')))}</td><td class="r">${slHa(sumDt(byXa('Phúc Trìu')))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <p class="sl-note">Đất rừng (phòng hộ và sản xuất) ${slHa(sumDt(fs.filter(p => p.loai === 'RPH' || p.loai === 'RSX')))} ha, chiếm ${pct(sumDt(fs.filter(p => p.loai === 'RPH' || p.loai === 'RSX')) / tot)}. Đất Trung tâm Cai nghiện ĐCN tỉnh không chuyển đất an ninh: giữ đất trụ sở cơ quan (TSC) phần trụ sở có công trình, đất rừng phòng hộ (RPH) phần đất rừng.</p>
    <div class="sl-actions">${slGo('Xem hiện trạng loại đất trên bản đồ', { view: 'ht', mode: 'loai' })}</div>`));

  const chuRows = g(p => p.chu_the, Object.keys(CHU));
  S.push(slide(3, 'Chủ thể đang quản lý, sử dụng', `<div class="sl-2col w64">
    <div><table class="sl-tbl num full">
      <thead><tr><th>Chủ thể</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">Thửa</th><th class="r">%</th></tr></thead>
      <tbody>${chuRows.map(([k, v]) => { const c = CHU[k] || LOAI_OTHER; return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${esc(k)}</td><td class="r">${v.t ? slHa(v.t) : '-'}</td><td class="r">${v.d ? slHa(v.d) : '-'}</td><td class="r"><strong>${slHa(v.t + v.d)}</strong></td><td class="r">${v.n}</td><td class="r">${pct((v.t + v.d) / tot)}</td></tr>`; }).join('')}</tbody>
    </table></div>
    <div><ul class="sl-ul sm">
      <li><strong>Ban QLR&BTTN tỉnh:</strong> ${nHa(F(p => chuIs(p, 'Ban')))} đất rừng phòng hộ; quản lý trên cơ sở dự án xác lập khu rừng phòng hộ hồ Núi Cốc (QĐ 3467/QĐ-UBND năm 2009)</li>
      <li><strong>Hộ gia đình, cá nhân:</strong> ${nHa(F(p => chuIs(p, 'Hộ')))} — Phúc Tân ${nHa(F(p => chuIs(p, 'Hộ') && p.xa_cu === 'Phúc Tân'))}, Phúc Trìu ${nHa(F(p => chuIs(p, 'Hộ') && p.xa_cu === 'Phúc Trìu'))}; chủ yếu đất rừng sản xuất ${slHa(sumDt(F(p => chuIs(p, 'Hộ') && p.loai === 'RSX')))} ha; không nhận khoán đất của Công ty, chưa ghi nhận tranh chấp, lấn chiếm</li>
      <li><strong>Trung tâm Cai nghiện ĐCN tỉnh:</strong> ${F(p => htsdOf(p) === 'ca').length} thửa khuôn viên có cơ sở, công trình ${slHa(sumDt(F(p => htsdOf(p) === 'ca')))} ha (TSC ${slHa(sumDt(F(p => htsdOf(p) === 'ca' && p.loai === 'TSC')))} ha; RPH ${slHa(sumDt(F(p => htsdOf(p) === 'ca' && p.loai === 'RPH')))} ha); 14 thửa rừng phòng hộ BĐĐC đứng tên Trung tâm (${slHa(sumDt(F(p => (p.ten || '').startsWith('Trung tâm Cai') && p.loai === 'RPH')))} ha) tổng hợp vào diện tích Ban QLR&BTTN quản lý</li>
      <li><strong>Trung tâm PTQĐ tỉnh:</strong> ${nHa(F(p => chuIs(p, 'Trung tâm PTQĐ')))} thuộc khu 73 ha đã thu hồi</li>
    </ul></div></div>
    <div class="sl-actions">${slGo('Xem chủ thể trên bản đồ', { view: 'ht', mode: 'chu' })}</div>`));

  S.push(slide(3, 'Tình trạng quản lý, sử dụng của Công ty và hợp đồng khoán', `<div class="sl-2col">
    <div class="sl-card c-yes"><div class="sl-card-t">Khu vực Phúc Tân (cũ) — Công ty đã quản lý, sử dụng</div>
      <div class="sl-big">${slHa(sumDt(byXa('Phúc Tân')))} ha <small>${byXa('Phúc Tân').length} thửa</small></div><ul class="sl-ul sm">
      <li>Ban QLR&BTTN tỉnh quản lý ${nHa(F(p => chuIs(p, 'Ban') && p.xa_cu === 'Phúc Tân'))} đất rừng phòng hộ qua khoán bảo vệ rừng cho hộ</li>
      <li>Hộ gia đình, cá nhân sử dụng ${nHa(F(p => chuIs(p, 'Hộ') && p.xa_cu === 'Phúc Tân'))}, không có hợp đồng giao khoán đất</li>
      <li>Trung tâm PTQĐ tỉnh (73 ha đã thu hồi) ${nHa(F(p => chuIs(p, 'Trung tâm PTQĐ')))}</li></ul></div>
    <div class="sl-card c-no"><div class="sl-card-t">Khu vực Phúc Trìu (cũ) — được giao trên QĐ nhưng Công ty không quản lý, sử dụng</div>
      <div class="sl-big">${slHa(sumDt(byXa('Phúc Trìu')))} ha <small>${byXa('Phúc Trìu').length} thửa</small></div><ul class="sl-ul sm">
      <li>Theo Biên bản 22/8/2024: hộ sử dụng từ trước khi giao đất cho Lâm trường (QĐ 493/1991); Công ty không quản lý, không đầu tư trồng rừng</li>
      <li>Hộ ${nHa(F(p => chuIs(p, 'Hộ') && p.xa_cu === 'Phúc Trìu'))}; Ban QLR&BTTN ${nHa(F(p => chuIs(p, 'Ban') && p.xa_cu === 'Phúc Trìu'))} (gồm 14 thửa rừng phòng hộ đứng tên Trung tâm Cai nghiện)</li>
      <li>Trung tâm Cai nghiện ĐCN ${nHa(F(p => chuIs(p, 'Trung tâm Cai')))}</li></ul></div>
  </div>
  <div class="sl-3col tight">
    <div class="sl-kpi"><strong>0</strong><span>hợp đồng giao khoán đất, trồng rừng của Lâm trường, Công ty</span></div>
    <div class="sl-kpi"><strong>${F(coKhoan).length} thửa – ${slHa(sumDt(F(coKhoan)))} ha</strong><span>có hợp đồng khoán bảo vệ rừng theo năm với Ban QLR&BTTN (dịch vụ, không phát sinh QSDĐ)</span></div>
    <div class="sl-kpi"><strong>${F(p => !coKhoan(p)).length} thửa – ${slHa(sumDt(F(p => !coKhoan(p))))} ha</strong><span>không có hợp đồng khoán</span></div>
  </div>
  <div class="sl-actions">${slGo('Xem tình trạng QLSD', { view: 'ht', mode: 'qlsd' })}${slGo('Xem hợp đồng khoán', { view: 'ht', mode: 'khoan' })}</div>`));

  /* ---------- 4. Quy hoạch ---------- */
  const qhc = a => a.reduce((t, p) => t + (+p.dt_qhc || 0), 0);
  const qs = (k, a = fs) => a.reduce((t, p) => t + (+p[k] || 0), 0), qn = (k, a = fs) => a.filter(p => p[k] > 0).length;
  const qpa = (k, m) => slHa(fs.filter(p => p.ma_pa === m).reduce((t, p) => t + (+p[k] || 0), 0));
  const qhItems = [
    ['QH KĐT hỗn hợp, TMDV, du lịch Hồ Núi Cốc', slHa(qs('dt_kdt')), `${qn('dt_kdt')} thửa — Phúc Tân ${slHa(qs('dt_kdt', byXa('Phúc Tân')))} ha (QHC TP Phổ Yên, QĐ 1454/QĐ-UBND); Phúc Trìu ${slHa(qs('dt_kdt', byXa('Phúc Trìu')))} ha (QHC TP Thái Nguyên, QĐ 2486/QĐ-TTg). Hướng sử dụng: Ban QLR ${qpa('dt_kdt', 'BQLR')} ha; hộ xem xét cấp GCN ${qpa('dt_kdt', 'GCN')} ha; TT Cai nghiện ${qpa('dt_kdt', 'TTCN')} ha; 73 ha đã thu hồi ${qpa('dt_kdt', 'DG')} ha`, '#BA68C8'],
    ['QH sân gôn (điều chỉnh QH tỉnh)', slHa(qs('dt_golf')), `${qn('dt_golf')} thửa (QĐ 292/QĐ-UBND ngày 09/02/2026) — toàn bộ đất RSX, CLN hộ đang sử dụng: xem xét cấp GCN ${qpa('dt_golf', 'GCN')} ha`, '#7CB342'],
    ['Khu rừng phòng hộ, BVMT hồ Núi Cốc (QĐ 3467/QĐ-UBND)', slHa(qs('dt_qhrph')), `${qn('dt_qhrph')} thửa — Phúc Tân ${slHa(qs('dt_qhrph', byXa('Phúc Tân')))} ha (${qn('dt_qhrph', byXa('Phúc Tân'))} thửa); Phúc Trìu ${slHa(qs('dt_qhrph', byXa('Phúc Trìu')))} ha (${qn('dt_qhrph', byXa('Phúc Trìu'))} thửa); có thể trùng QH KĐT nên không cộng với các khu khác. Phúc Tân: giao Ban QLR trọn thửa (trừ 6 thửa đã thu hồi); 241 thửa tờ 93, 95, 96, 98 đã rà soát đưa ra khỏi phạm vi; Phúc Trìu: hộ đang sử dụng vẫn xem xét cấp GCN`, '#2E7D32'],
    ['Dưới cao trình 48,25 lòng hồ Núi Cốc', slHa(qs('dt_cos')), `${qn('dt_cos')} thửa (Phúc Tân ${slHa(qs('dt_cos', byXa('Phúc Tân')))} ha; Phúc Trìu ${slHa(qs('dt_cos', byXa('Phúc Trìu')))} ha) — giao Cty KTTL`, '#4FC3F7'],
    ['Ngoài các khu quy hoạch, lòng hồ', slHa(qs('dt_ngoai')), 'Sử dụng theo hiện trạng', '#BDBDBD'],
  ];
  S.push(slide(4, 'Quy hoạch sử dụng đất khu vực lập phương án', `<div class="sl-2col w38">
    <div class="sl-card"><div class="sl-card-t">Quy hoạch đối chiếu</div><ul class="sl-ul sm">
      <li>Quy hoạch tỉnh Thái Nguyên 2021-2030 (QĐ 222/QĐ-TTg); điều chỉnh QH tỉnh (QĐ 292/QĐ-UBND ngày 09/02/2026) — QH sân gôn</li>
      <li>QHC TP Phổ Yên (QĐ 1454/QĐ-UBND ngày 16/5/2025) — phần Phúc Tân cũ</li>
      <li>Điều chỉnh QHC TP Thái Nguyên đến 2035 (QĐ 2486/QĐ-TTg) — phần Phúc Trìu cũ</li>
      <li>QHSDĐ 2021-2030 Phổ Yên (QĐ 3136), TP Thái Nguyên (QĐ 2757); phân bổ chỉ tiêu (QĐ 578)</li>
      <li>Khu rừng phòng hộ, BVMT hồ Núi Cốc (QĐ 3467/QĐ-UBND ngày 28/12/2009); QH lâm nghiệp (QĐ 2018/QĐ-TTg) — Chi cục Kiểm lâm rà soát sơ bộ</li>
      <li>Ranh lòng hồ Núi Cốc cao trình 48,25</li></ul></div>
    <div class="sl-qh">${qhItems.map(([t, v, d, c]) => `<div class="sl-qh-item" style="border-left-color:${c}"><div class="v">${v}<small> ha</small></div><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`).join('')}
      <div class="sl-rule">Các khu quy hoạch chưa có dự án, chưa có quyết định thu hồi: <strong>vẫn giao quản lý (tổ chức), sử dụng (hộ gia đình, cá nhân) theo hiện trạng</strong> đến khi Nhà nước thu hồi đất thực hiện quy hoạch.</div></div>
  </div>
  <div class="sl-actions">${slGo('Xem quy hoạch trên bản đồ', { view: 'ht', mode: 'qh' })}${slGo('Phương án các thửa trong quy hoạch', { view: 'pa', mode: 'pa', onlyQhc: true })}</div>`));

  const byL = c => sumDt(F(p => p.loai === c));
  const grp30 = (t, cs) => { const it = cs.filter(c => byL(c) > 0); return [t, slHa(it.reduce((a, c) => a + byL(c), 0)), it.map(c => [LD_NAMES[c] || c, slHa(byL(c))])]; };
  const c30 = [grp30('Nhóm đất nông nghiệp', ['LUK', 'HNK', 'CLN', 'RPH', 'RSX', 'NTS']), grp30('Nhóm đất phi nông nghiệp', ['ONT', 'TSC', 'CAN']), grp30('Nhóm đất chưa sử dụng', ['BCS', 'DCS'])];
  S.push(slide(4, 'Cơ cấu sử dụng đất đến năm 2030', `<div class="sl-3col">${c30.map(([t, v, it]) => `<div class="sl-card"><div class="sl-card-t">${t}</div><div class="sl-big">${v} <small>ha</small></div>${qdTbl(it)}</div>`).join('')}</div>
    <div class="sl-rule">Cơ cấu sử dụng đất đến năm 2030 <strong>giữ ổn định theo hiện trạng</strong>; ${slHa(qhc(fs))} ha trong các khu quy hoạch KĐT Hồ Núi Cốc, sân gôn giữ theo hiện trạng đến khi thu hồi thực hiện quy hoạch.</div>`));

  /* ---------- 5. Cơ sở lập phương án ---------- */
  const rule = [
    ['Khoảng 73 ha đã thu hồi, GPMB (6 thửa tờ 100) — đấu giá thực hiện dự án KĐT hỗn hợp, DV du lịch Hồ Núi Cốc', 'kdt', 'Điểm đ khoản 2 Điều 181'],
    ['Đất rừng phòng hộ Ban đang quản lý (gồm rừng phòng hộ 14 thửa đứng tên Trung tâm Cai nghiện, 25 thửa hộ nhận khoán BVR theo năm) — Ban tiếp tục khoán BVR cho hộ', 'bqlr', 'Điểm đ khoản 2 Điều 181; khoản 1 Điều 185 LĐĐ; QĐ 3467/QĐ-UBND'],
    [`${F(p => chuIs(p, 'Hộ') && p.ma_pa === 'BQLR').length} thửa hộ gia đình, cá nhân đang sử dụng tại Phúc Tân cũ (tờ 92, 93, 99, 102), nằm trong khu rừng phòng hộ, BVMT hồ Núi Cốc — giao trọn thửa; hộ tiếp tục sử dụng, Ban ưu tiên khoán với chính hộ; thửa chứng minh sử dụng trước 1991 rà soát riêng`, 'bqlr', 'Điểm đ khoản 2 Điều 181; điểm d khoản 1 Điều 184 LĐĐ; QĐ 3467/QĐ-UBND'],
    ['Phần thửa dưới cao trình 48,25 lòng hồ Núi Cốc', 'ho', 'Điểm đ khoản 2 Điều 181; QĐ 2263/QĐ-UBND'],
    ['Khuôn viên Trung tâm Cai nghiện ĐCN (4 thửa) — thửa 13 tờ 16 giữ TSC, 3 thửa RPH; không chuyển đất an ninh', 'ca', 'Điểm đ khoản 2 Điều 181; QĐ 2200/1997, 1855/2007'],
    ['Hộ gia đình, cá nhân đã sử dụng đất ổn định từ trước, không có hợp đồng giao khoán, không có giấy tờ, ngoài khu rừng phòng hộ hồ Núi Cốc: khu vực Phúc Trìu cũ và tờ 93, 95, 96, 98 khu vực Phúc Tân cũ', 'gcn', 'Khoản 4 Điều 26 NĐ 101/2024 (sđ NĐ 226/2025); Điều 138 LĐĐ'],
  ];
  S.push(slide(5, 'Cơ sở và nguyên tắc lập phương án', `
    <div class="sl-chips"><span>Phạm vi: toàn bộ <strong>${slHa(tot)} ha / ${fs.length} thửa</strong></span><span>Diện tích theo BĐĐC rà soát</span><span>Không giao rừng, cho thuê rừng đối với diện tích ngoài quy hoạch lâm nghiệp</span><span>Trong quy hoạch: giữ giao quản lý, sử dụng theo hiện trạng</span><span>Bản đồ nông trường 1991, BĐĐC, kết quả điều tra từng thửa, HĐ khoán BVR</span><span>${nhieu} thửa bóc tách nhiều hướng</span></div>
    <table class="sl-tbl full rule">
      <thead><tr><th>Trường hợp</th><th>Hướng xử lý</th><th>Căn cứ</th></tr></thead>
      <tbody>${rule.map(([c, k, cc]) => `<tr><td>${c}</td><td><i class="sw" style="background:${PA[k].fill};border-color:${PA[k].stroke}"></i><strong>${PA[k].muc}. ${PA[k].label}</strong></td><td class="cc">${cc}</td></tr>`).join('')}</tbody>
    </table>`));

  /* ---------- 6. Kết quả ---------- */
  /* Mục 2 gộp: giao đất cho cá nhân (cột 39 của biểu) + xem xét cấp GCN (cột 37) — chi tiết giữ trong pa_ct */
  const ctSum = (a, k) => a.reduce((t, p) => t + ((p.pa_ct || {})[k] || 0), 0);
  const used = Object.keys(PA).filter(k => paSum(fs, k) > 0);
  const maxP = Math.max(...used.map(k => paSum(fs, k)));
  const part = (k, x) => { const v = paSum(byXa(x), k); return v ? slHa(v) : '-'; };
  S.push(slide(6, 'Tổng hợp phương án sử dụng đất', `
    <div class="sl-seg tall">${used.map(k => `<span style="flex:${paSum(fs, k)};background:${PA[k].fill}" title="${PA[k].label}: ${slHa(paSum(fs, k))} ha"></span>`).join('')}</div>
    <table class="sl-tbl num full">
      <thead><tr><th>Mục</th><th>Nội dung</th><th class="r">Số thửa</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${used.map(k => { const v = PA[k], a = paSum(fs, k); return `<tr><td>${v.muc}</td><td><i class="sw" style="background:${v.fill};border-color:${v.stroke}"></i>${v.label}${k === 'gcn' ? '<div class="sl-sub">(khoản 4 Điều 26 NĐ 101/2024)</div>' : ''}</td><td class="r">${nPa(k) || '-'}</td><td class="r">${part(k, 'Phúc Tân')}</td><td class="r">${part(k, 'Phúc Trìu')}</td><td class="r"><strong>${a ? slHa(a) : '-'}</strong></td><td class="r">${a ? pct(a / tot) : '-'}</td><td>${a ? slBar(a, maxP, v.stroke) : ''}</td></tr>`; }).join('')}
      <tr class="b"><td></td><td>Tổng cộng</td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa('Phúc Tân')))}</td><td class="r">${slHa(sumDt(byXa('Phúc Trìu')))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <p class="sl-note">Một thửa có thể bóc tách cho nhiều nội dung nên số thửa giữa các dòng không cộng dồn. Mục 1–4: sử dụng vào mục đích công cộng và các mục đích khác (điểm đ khoản 2 Điều 181).</p>
    <div class="sl-actions">${slGo('Xem phương án trên bản đồ', { view: 'pa', mode: 'pa' })}${slGo(`Xem ${nhieu} thửa tách nhiều hướng`, { view: 'pa', mode: 'pa', onlyNhieu: true })}</div>`));

  const big = k => `<div class="sl-big" style="color:${PA[k].stroke}">${slHa(paSum(fs, k))} ha <small>${nPa(k)} thửa</small></div>`;
  const ho290 = F(p => chuIs(p, 'Hộ') && p.xa_cu === 'Phúc Tân' && p.ma_pa === 'BQLR'), gcnA = F(p => (p.pa || {}).gcn), gT = gcnA.filter(p => p.xa_cu === 'Phúc Tân'), gR = gcnA.filter(p => p.xa_cu === 'Phúc Trìu');
  S.push(slide(6, 'Đất hộ gia đình, cá nhân đang sử dụng', `<div class="sl-2col">
    <div class="sl-card" style="border-top:4px solid ${PA.bqlr.fill}"><div class="sl-card-t">Khu vực Phúc Tân cũ, trong khu rừng phòng hộ — giao Ban QLR&BTTN tỉnh quản lý</div>
      <div class="sl-big" style="color:${PA.bqlr.stroke}">${slHa(paSum(ho290, 'bqlr'))} ha <small>${ho290.length} thửa</small></div><ul class="sl-ul sm">
      <li>${[92, 93, 99, 102].map(t => `tờ ${t}: ${ho290.filter(p => p.to_qd === t).length}`).join(', ')} thửa; diện tích cả thửa ${slHa(sumDt(ho290))} ha, trừ ${slHa(paSum(ho290, 'ho'))} ha dưới cao trình 48,25: RSX ${paF('bqlr', p => ho290.includes(p) && p.loai === 'RSX')} ha; CLN ${paF('bqlr', p => ho290.includes(p) && p.loai === 'CLN')} ha; ONT ${paF('bqlr', p => ho290.includes(p) && p.loai === 'ONT')} ha; NTS ${paF('bqlr', p => ho290.includes(p) && p.loai === 'NTS')} ha</li>
      <li>Cả ${ho290.length} thửa nằm trong khu rừng phòng hộ, BVMT hồ Núi Cốc (${slHa(ho290.reduce((t, p) => t + (+p.dt_qhrph || 0), 0))} ha) — giao trọn thửa để Ban quản lý thống nhất, không chia cắt thửa; loại đất giữ theo hiện trạng</li>
      <li><strong>Quyền lợi của hộ:</strong> tiếp tục sử dụng, chăm sóc, thu hoạch cây trồng đã đầu tư; Ban ưu tiên ký hợp đồng khoán bảo vệ, phát triển rừng với chính hộ đang sử dụng</li>
      <li>UBND xã phối hợp Ban lập danh sách rà soát riêng: thửa hộ chứng minh sử dụng trước năm 1991, không tranh chấp; ${F(p => ho290.includes(p) && p.loai === 'ONT').length} thửa có đất ở — đủ điều kiện thì xem xét cấp GCN, điều chỉnh diện tích giao Ban tương ứng</li>
      <li>Phần ngoài quy hoạch lâm nghiệp hiện hành chỉ giao quản lý đất theo hiện trạng, không giao rừng</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['bqlr'] })}</div>
    <div class="sl-card" style="border-top:4px solid ${PA.gcn.fill}"><div class="sl-card-t">${PA.gcn.muc}. Xem xét cấp GCN cho hộ gia đình, cá nhân đang sử dụng ổn định</div>${big('gcn')}<ul class="sl-ul sm">
      <li><strong>Phúc Tân cũ ${slHa(paSum(gT, 'gcn'))} ha</strong> (${gT.length} thửa; ${[93, 95, 96, 98].map(t => `tờ ${t}: ${gT.filter(p => p.to_qd === t).length}`).join(', ')}) — đã rà soát đưa ra khỏi phạm vi khu rừng phòng hộ hồ Núi Cốc; xác minh nguồn gốc theo từng thửa khi lập hồ sơ cấp GCN</li>
      <li><strong>Phúc Trìu cũ ${slHa(paSum(gR, 'gcn'))} ha</strong> (${gR.length} thửa) — hộ sử dụng từ trước khi giao đất cho Lâm trường (Biên bản 22/8/2024); Công ty không quản lý, không đầu tư</li>
      <li>Loại đất: RSX ${paF('gcn', p => p.loai === 'RSX')} ha; CLN ${paF('gcn', p => p.loai === 'CLN')} ha; ONT ${paF('gcn', p => p.loai === 'ONT')} ha; đất nông nghiệp khác ${paF('gcn', p => !['RSX', 'CLN', 'ONT'].includes(p.loai))} ha (cả thửa ${slHa(sumDt(gcnA))} ha, trừ ${slHa(paSum(gcnA, 'ho'))} ha dưới cao trình 48,25)</li>
      <li>Phúc Trìu có ${slHa(gR.reduce((t, p) => t + (+p.dt_qhrph || 0), 0))} ha nằm trong khu rừng phòng hộ, BVMT hồ Núi Cốc theo bản đồ năm 2009 (không phải QH lâm nghiệp hiện hành); khoảng 3 ha trong QH rừng phòng hộ hiện hành tách danh sách riêng</li>
      <li><strong>Điều kiện:</strong> GCN cấp từng thửa sau khi UBND xã xác minh nguồn gốc, thời điểm sử dụng trước 1991, lấy ý kiến khu dân cư, niêm yết công khai, không tranh chấp; hạn mức theo Điều 176 LĐĐ, QĐ 55/2026/QĐ-UBND, vượt hạn mức chuyển sang thuê đất</li>
      <li><strong>Căn cứ:</strong> khoản 4 Điều 26 NĐ 101/2024 (sửa đổi bởi NĐ 226/2025), Điều 138 LĐĐ 2024</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['gcn'] })}</div>
  </div>`));

  const banRPH = F(p => chuIs(p, 'Ban'));
  S.push(slide(6, 'Giao các tổ chức quản lý, sử dụng', `<div class="sl-card">
    <div class="sl-card-t">Sử dụng vào mục đích công cộng và các mục đích khác (điểm đ khoản 2 Điều 181 LĐĐ 2024)</div>
    <div class="sl-pa-grid">${['kdt', 'bqlr', 'ho', 'ca'].map(k => `<div class="sl-pa-row"><i class="sw" style="background:${PA[k].fill};border-color:${PA[k].stroke}"></i><div><strong>${PA[k].muc}. ${PA[k].label}</strong> — ${slHa(paSum(fs, k))} ha / ${nPa(k)} thửa<div class="d">${{
        kdt: '6 thửa tờ 100 thuộc khoảng 73 ha đã thu hồi, GPMB; Trung tâm PTQĐ tỉnh quản lý, đấu giá QSDĐ, giao đất cho nhà đầu tư trúng đấu giá',
        bqlr: `a) Đất rừng phòng hộ Ban đang quản lý ${paF('bqlr', p => banRPH.includes(p))} ha (${banRPH.filter(p => (p.pa || {}).bqlr).length} thửa; gồm rừng phòng hộ 14 thửa đứng tên Trung tâm Cai nghiện ${paF('bqlr', p => (p.ten || '').startsWith('Trung tâm Cai'))} ha và 25 thửa hộ nhận khoán BVR ${paF('bqlr', p => /hộ nhận khoán/.test(p.nhom_chu || ''))} ha); b) đất hộ đang sử dụng tại Phúc Tân cũ, trong khu rừng phòng hộ ${paF('bqlr', p => chuIs(p, 'Hộ'))} ha (${F(p => chuIs(p, 'Hộ') && p.ma_pa === 'BQLR').length} thửa)`,
        ho: `Bóc tách phần dưới cao trình 48,25 của từng thửa (Phúc Tân ${slHa(paSum(byXa('Phúc Tân'), 'ho'))} ha; Phúc Trìu ${slHa(paSum(byXa('Phúc Trìu'), 'ho'))} ha); Công ty KTTL xác định, cắm mốc ranh cos 48,25 (QĐ 2263/QĐ-UBND)`,
        ca: `Khuôn viên Trung tâm (thửa 13, 31, 34 tờ 16; thửa 2 tờ 24) sau khi trừ phần dưới cos 48,25: TSC ${paF('ca', p => p.loai === 'TSC')} ha, RPH ${paF('ca', p => p.loai === 'RPH')} ha — giữ hiện trạng theo QĐ giao đất đã có, không chuyển đất an ninh, không giao rừng mới` }[k]}</div></div></div>`).join('')}</div></div>
    <div class="sl-2col">
      <div class="sl-card" style="border-top:4px solid ${PA.xa.fill}"><div class="sl-card-t">${PA.xa.muc}. Giao UBND xã Đại Phúc quản lý (điểm e)</div>Không phát sinh diện tích giao riêng.</div>
      <div class="sl-card"><div class="sl-card-t">Giao đất cho đồng bào DTTS, người có công, hộ nghèo</div>Không có diện tích thuộc trường hợp này.</div>
    </div>
    <div class="sl-actions">${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['kdt', 'bqlr', 'ho', 'ca'] })}</div>`));

  const dcG = {};
  dcx.forEach(p => { const k = p.dc_xa === 'N4' ? 'N2' : p.dc_xa; dcG[k] = dcG[k] || { n: 0, a: 0 }; dcG[k].n++; dcG[k].a += p.dt; });
  const dcL = { BQLR: ['Giao Ban QLR&BTTN quản lý rừng phòng hộ, gắn giao rừng; Ban tiếp tục khoán BVR cho hộ', 'bqlr'], N2: ['Xem xét cấp GCN theo hiện trạng cho hộ gia đình, cá nhân đang sử dụng ổn định'], CA: ['Giao Trung tâm Cai nghiện ĐCN tỉnh (đất TSC)', 'ca'] };
  S.push(slide(6, 'Tiếp thu ý kiến của UBND xã', `
    <div class="sl-kpi-row"><div class="sl-kpi"><strong>${dcx.length} thửa</strong><span>được điều chỉnh theo ý kiến UBND xã</span></div><div class="sl-kpi"><strong>${slHa(sumDt(dcx))} ha</strong><span>diện tích các thửa điều chỉnh</span></div>
      <div class="sl-kpi"><strong>${dcx.filter(p => p.xa_cu === 'Phúc Trìu').length} / ${dcx.filter(p => p.xa_cu === 'Phúc Tân').length}</strong><span>thửa khu vực Phúc Trìu / Phúc Tân</span></div></div>
    <table class="sl-tbl num full"><thead><tr><th>Nội dung điều chỉnh</th><th class="r">Số thửa</th><th class="r">Diện tích thửa (ha)</th></tr></thead>
      <tbody>${Object.entries(dcG).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `<tr><td><i class="sw" style="background:${PA[(dcL[k] || [])[1] || 'xa'].fill};border-color:${PA[(dcL[k] || [])[1] || 'xa'].stroke}"></i>${(dcL[k] || [k])[0]}</td><td class="r">${v.n}</td><td class="r">${slHa(v.a)}</td></tr>`).join('')}</tbody></table>
    <p class="sl-note">Diện tích từng hướng của thửa sau điều chỉnh đã bóc tách theo cao trình 48,25 (xem chi tiết khi bấm vào thửa trên bản đồ).</p>
    <div class="sl-actions">${slGo('Xem các thửa điều chỉnh', { view: 'pa', mode: 'dc', onlyDc: true })}</div>`));

  /* ---------- 7. Tổ chức thực hiện ---------- */
  const resp = [
    ['UBND xã Đại Phúc', `Tổ chức thực hiện; giao đất, giao rừng đối với diện tích trong quy hoạch lâm nghiệp; cấp GCN theo thẩm quyền; xác minh nguồn gốc, thời điểm sử dụng đối với ${slHa(paSum(fs, 'gcn'))} ha (${nPa('gcn')} thửa) xem xét cấp GCN; thông báo, lập danh sách rà soát riêng trong ${F(p => chuIs(p, 'Hộ') && p.ma_pa === 'BQLR').length} thửa hộ giao Ban tại Phúc Tân; quản lý chặt chẽ các khu quy hoạch; báo cáo hằng quý`],
    ['Sở NN&MT', 'Thẩm định, trình UBND tỉnh phê duyệt; hướng dẫn rà soát, cập nhật ranh 3 loại rừng phù hợp phương án; giải quyết vướng mắc ranh giới'],
    ['Ban QLR&BTTN tỉnh', `Tiếp nhận quản lý ${slHa(paSum(fs, 'bqlr'))} ha (rừng phòng hộ đang quản lý ${paF('bqlr', p => chuIs(p, 'Ban'))} ha; đất hộ đang sử dụng tại Phúc Tân ${paF('bqlr', p => chuIs(p, 'Hộ'))} ha); ưu tiên ký khoán bảo vệ, phát triển rừng với chính hộ đang sử dụng; cùng UBND xã, hộ liền kề cắm mốc ranh giới`],
    ['Cty TNHH MTV KTTL Thái Nguyên', `Xác định, cắm mốc ranh cao trình 48,25; tiếp nhận, quản lý ${slHa(paSum(fs, 'ho'))} ha lòng hồ`],
    ['Công an tỉnh, Trung tâm Cai nghiện ĐCN', `Quản lý, sử dụng ${nPa('ca')} thửa (${slHa(paSum(fs, 'ca'))} ha) (TSC, RPH), không chuyển đất an ninh; bàn giao ${paF('bqlr', p => (p.ten || '').startsWith('Trung tâm Cai'))} ha rừng phòng hộ (14 thửa đứng tên Trung tâm) cho Ban QLR&BTTN`],
    ['Trung tâm PTQĐ tỉnh', `Quản lý ${slHa(paSum(fs, 'kdt'))} ha (khoảng 73 ha đã thu hồi); đấu giá QSDĐ lựa chọn nhà đầu tư dự án KĐT hỗn hợp, DV du lịch Hồ Núi Cốc`],
    ['Công ty Lâm nghiệp Thái Nguyên', 'Cung cấp hồ sơ phần đã bàn giao; cắm mốc phần giữ lại; hoàn thiện hồ sơ trả 7,27 ha đợt sau'],
    ['CN VPĐKĐĐ, Hạt Kiểm lâm; các xóm, MTTQ', 'Cung cấp hồ sơ, dữ liệu rừng, chỉnh lý; tuyên truyền, họp dân, xác nhận nguồn gốc, giám sát'],
  ];
  S.push(slide(7, 'Giải pháp tổ chức thực hiện', `<div class="sl-resp">${resp.map(([a, b]) => `<div class="sl-resp-item"><div class="a">${a}</div><div class="b">${b}</div></div>`).join('')}</div>`));

  S.push(slide(7, 'Kết luận và kiến nghị', `<div class="sl-2col">
    <div class="sl-card"><div class="sl-card-t">Kết luận</div><ul class="sl-ul sm">
      <li>Phương án lập cho toàn bộ ${slHa(tot)} ha / ${fs.length} thửa trên cơ sở Luật Đất đai 2024, NĐ 101, 102/2024 và QĐ 2199, 3073 của UBND tỉnh</li>
      <li>Đã đối soát QĐ thu hồi – BĐĐC – hiện trạng từng thửa; thống nhất số liệu với Công ty Lâm nghiệp</li>
      <li>Xác định rõ chủ thể, hướng xử lý từng thửa làm cơ sở giao đất, giao rừng, cho thuê, công nhận, cấp GCN</li></ul>
      <div class="sl-card-t" style="margin-top:12px">Kiến nghị</div><ul class="sl-ul sm">
      <li><strong>UBND tỉnh:</strong> xem xét phê duyệt phương án trên cơ sở kết quả thẩm định của Sở NN&MT</li>
      <li><strong>Sở NN&MT:</strong> thẩm định; phối hợp các sở, ngành hướng dẫn, giám sát thực hiện</li>
      <li><strong>Công ty LN Thái Nguyên:</strong> quản lý mốc giới phần giữ lại; xử lý tài sản, thanh lý hợp đồng trên diện tích đã bàn giao</li></ul></div>
    <div class="sl-card c-ask"><div class="sl-card-t">Đề nghị UBND xã chỉ đạo</div><ol class="sl-ol">
      <li>Thống nhất phương án đã chuẩn hóa theo ý kiến thẩm định, hoàn thiện hồ sơ trình phê duyệt</li>
      <li>Chỉ đạo xác minh nguồn gốc, thời điểm sử dụng đối với ${slHa(paSum(fs, 'gcn'))} ha (${nPa('gcn')} thửa) xem xét cấp GCN cho hộ (khoản 4 Điều 26 NĐ 101/2024)</li>
      <li>Lập danh sách rà soát riêng trong ${F(p => chuIs(p, 'Hộ') && p.ma_pa === 'BQLR').length} thửa hộ giao Ban tại Phúc Tân (thửa sử dụng trước năm 1991, thửa có đất ở) để xem xét cấp GCN, điều chỉnh diện tích giao Ban</li>
      <li>Thống nhất lập phương án theo diện tích BĐĐC rà soát (${fs.filter(p => p.b12).length} thửa chênh lệch trên 1 m² so với phụ lục QĐ); đo đạc, chỉnh lý khi giao đất, cấp GCN</li>
      <li>Chi cục Kiểm lâm cung cấp ranh quy hoạch lâm nghiệp dạng số để tính chính thức theo từng thửa</li></ol></div>
  </div>`));

  S.push({ sec: 0, title: 'Cảm ơn', cover: true, html: `<div class="sl-cover end">
    <h1>Trân trọng cảm ơn!</h1>
    <p>Tra cứu thông tin từng thửa, hiện trạng và phương án trên bản đồ trực tuyến</p>
    <div class="sl-actions center">${slGo('Mở bản đồ Phương án', { view: 'pa', mode: 'pa' })}${slGo('Mở bản đồ Hiện trạng', { view: 'ht', mode: 'loai' })}</div>
    <div class="sl-cover-foot"><div>Đơn vị tư vấn: <strong>Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội</strong> • ĐT 035.293 7823</div></div>
  </div>` });

  return S;
}

/* ---------- Khung trình chiếu ---------- */
function initSlides() {
  if (!SL.built) {
    SL.list = buildSlides();
    SL.built = true;
    const deck = document.getElementById('sl-deck');
    deck.innerHTML = SL.list.map((s, i) => `<section class="sl-slide${s.cover ? ' cover' : ''}" data-i="${i}">${s.html}
      ${s.cover ? '' : `<div class="sl-foot"><span>UBND xã Đại Phúc • Phương án sử dụng đất Công ty Lâm nghiệp Thái Nguyên bàn giao</span><span>${i + 1} / ${SL.list.length}</span></div>`}</section>`).join('');
    const sel = document.getElementById('sl-jump');
    sel.innerHTML = SL.list.map((s, i) => `<option value="${i}">${i + 1}. ${s.title}</option>`).join('');
    sel.addEventListener('change', e => slShow(+e.target.value));
    document.getElementById('sl-prev').addEventListener('click', () => slShow(SL.i - 1));
    document.getElementById('sl-next').addEventListener('click', () => slShow(SL.i + 1));
    document.getElementById('sl-full').addEventListener('click', slFullscreen);
    document.getElementById('sl-print').addEventListener('click', slPrint);
    deck.addEventListener('click', e => {
      const go = e.target.closest('[data-go]');
      if (go) return slGoMap(JSON.parse(go.dataset.go));
      const j = e.target.closest('[data-jump-sec]');
      if (j) return slShow(SL.list.findIndex(s => s.sec === +j.dataset.jumpSec));
    });
    let x0 = null;
    deck.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) slShow(SL.i + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('keydown', slKey);
    window.addEventListener('resize', slFit);
    document.addEventListener('fullscreenchange', () => { document.getElementById('view-slides').classList.toggle('fs', !!document.fullscreenElement); setTimeout(slFit, 50); });
  }
  slShow(SL.i);
  setTimeout(slFit, 30);
}
function slShow(i) {
  SL.i = Math.max(0, Math.min(SL.list.length - 1, i));
  document.querySelectorAll('.sl-slide').forEach(s => s.classList.toggle('on', +s.dataset.i === SL.i));
  document.getElementById('sl-jump').value = SL.i;
  document.getElementById('sl-count').textContent = `${SL.i + 1} / ${SL.list.length}`;
  document.getElementById('sl-prev').disabled = SL.i === 0;
  document.getElementById('sl-next').disabled = SL.i === SL.list.length - 1;
}
function slFit() {
  const stage = document.getElementById('sl-stage'), deck = document.getElementById('sl-deck');
  if (!stage || !stage.offsetWidth) return;
  const k = Math.min(stage.clientWidth / 1280, stage.clientHeight / 720);
  deck.style.transform = `scale(${k})`;
  deck.style.left = `${(stage.clientWidth - 1280 * k) / 2}px`;
  deck.style.top = `${(stage.clientHeight - 720 * k) / 2}px`;
}
function slKey(e) {
  if (document.getElementById('view-slides').classList.contains('hidden')) return;
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key;
  if (['ArrowRight', 'PageDown', ' ', 'ArrowDown'].includes(k)) { e.preventDefault(); slShow(SL.i + 1); }
  else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(k)) { e.preventDefault(); slShow(SL.i - 1); }
  else if (k === 'Home') slShow(0);
  else if (k === 'End') slShow(SL.list.length - 1);
  else if (k === 'f' || k === 'F') slFullscreen();
}
function slFullscreen() {
  const el = document.getElementById('view-slides');
  if (document.fullscreenElement) document.exitFullscreen();
  else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
}
function slPrint() {
  document.body.classList.add('sl-printing');
  setTimeout(() => { window.print(); document.body.classList.remove('sl-printing'); slFit(); }, 100);
}
/* Mở bản đồ với chế độ xem / bộ lọc tương ứng nội dung slide */
function slGoMap(o) {
  if (document.fullscreenElement) document.exitFullscreen();
  resetFilters();
  const fl = state.filters;
  if (o.pa) fl.pa = new Set(o.pa);
  ['onlyB12', 'onlyQhc', 'onlyDc', 'onlyNhieu'].forEach(k => { if (o[k]) fl[k] = true; });
  if (o.onlyLn) fl.showDc = false;
  document.querySelectorAll('[data-filter="pa"]').forEach(b => b.checked = fl.pa.has(b.value));
  [['only-b12', 'onlyB12'], ['only-qhc', 'onlyQhc'], ['only-dc', 'onlyDc'], ['only-nhieu', 'onlyNhieu']].forEach(([id, k]) => document.getElementById(id).checked = !!fl[k]);
  document.getElementById('layer-dc').checked = fl.showDc;
  showView('map');
  if (state.view !== o.view) setView(o.view);
  state.colorMode = o.mode || state.colorMode;
  renderModeButtons(); restyleAll(); renderLegend();
  applyFilter();
  setTimeout(() => {
    state.map.invalidateSize();
    const b = L.latLngBounds([]);
    Object.values(state.layerById).forEach(l => { if (state.map.hasLayer(l) && passesFilter(l.feature)) b.extend(l.getBounds()); });
    if (b.isValid()) state.map.fitBounds(b, { padding: [40, 40], maxZoom: 17 });
  }, 150);
}
