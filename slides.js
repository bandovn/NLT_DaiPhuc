/* =============================================================================
 * TRÌNH BÀY — bộ slide báo cáo UBND xã Đại Phúc
 * Nội dung theo thuyết minh Phương án (bản 26/11/2026) và Biên bản thống nhất số liệu.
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
  const paSum = (a, k) => a.reduce((s, p) => s + ((p.pa || {})[k] || 0), 0);
  const nPa = k => fs.filter(p => (p.pa || {})[k]).length;
  const dcx = fs.filter(p => p.dc_xa);
  const nhieu = fs.filter(p => paKeys(p).length > 1).length;
  const b12 = fs.filter(p => p.b12), ln = fs.filter(p => p.lop === 'ln');
  const S = [];

  /* ---------- Bìa ---------- */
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
        <div class="sl-cover-date">Đại Phúc, tháng 11 năm 2026</div>
      </div>
    </div>` });

  /* ---------- Nội dung ---------- */
  S.push(slide(0, 'Nội dung báo cáo', `<div class="sl-agenda">${SEC.slice(1).map((s, i) =>
    `<button class="sl-agenda-item" data-jump-sec="${i + 1}"><span class="n">${i + 1}</span><span>${s}</span></button>`).join('')}</div>
    <p class="sl-note">Số liệu theo bộ biểu phương án bản 26/11/2026 và Biên bản kiểm tra, rà soát, thống nhất số liệu với Công ty Lâm nghiệp Thái Nguyên.</p>`));

  /* ---------- 1. Quá trình ---------- */
  const tl = items => `<div class="sl-tl">${items.map(([d, t, s]) => `<div class="sl-tl-item${s ? ' ' + s : ''}"><div class="d">${d}</div><div class="t">${t}</div></div>`).join('')}</div>`;
  S.push(slide(1, 'Nguồn gốc đất và quá trình bàn giao về địa phương', tl([
    ['10/12/1991', 'QĐ 493/UB-QĐ — UBND tỉnh Bắc Thái cấp khoảng <strong>3.730 ha</strong> đất lâm nghiệp cho Lâm trường Phúc Tân (giao theo khung tọa độ, không có BĐĐC kèm theo)'],
    ['05/9/1998', 'QĐ 2298/QĐ-UB — cấp GCN <strong>3.318,76 ha</strong>; trong đó xã Phúc Tân 1.438,86 ha, xã Phúc Trìu 315,34 ha'],
    ['29/8/2014', 'QĐ 504/QĐ/HĐTV-TCLĐ — chuyển Lâm trường Phúc Tân về Công ty Lâm nghiệp Thái Nguyên (từ 01/9/2014)'],
    ['21/11/2014', 'Văn bản 3231/UBND-NC — thống nhất phương án sử dụng đất sau cổ phần hóa, xác định diện tích Công ty trả về địa phương'],
    ['2022 – 2024', 'Biên bản làm việc 15/11/2022 (Phúc Tân) và 22/8/2024 (Phúc Trìu) thống nhất kết quả rà soát; Công văn 544/CTLNTN-LN ngày 21/8/2024 của Công ty'],
    ['20/9/2024', 'QĐ 2199/QĐ-UBND — thu hồi <strong>885,52 ha / 305 thửa</strong> tại xã Phúc Tân, giao địa phương quản lý'],
    ['05/12/2024', 'QĐ 3073/QĐ-UBND — thu hồi đất tại xã Phúc Trìu (<strong>228,92 ha / 175 thửa</strong>) và xã Tân Cương'],
    ['16/6/2025', 'NQ 1683/NQ-UBTVQH15 — xã Phúc Tân, Phúc Trìu nhập vào <strong>xã Đại Phúc</strong> (hoạt động từ 01/7/2025)', 'hl'],
  ])));
  S.push(slide(1, 'Quá trình lập phương án năm 2026', `<div class="sl-2col"><div>${tl([
    ['02/6/2026', 'Kết luận 383-KL/TU của Ban Thường vụ Tỉnh ủy: hoàn thành giao đất, giao rừng gắn với cấp GCN trong năm 2028; Thông báo 6162/SNNMT-QLĐĐ kết luận Hội nghị rà soát'],
    ['24/6/2026', 'Công văn 7638/UBND-CNN&XD: UBND các xã lập, gửi phương án về Sở NN&MT'],
    ['7 – 8/2026', 'Công văn 9078/SNNMT-KHTC (27/7) hướng dẫn lập phương án; Công văn 10646/UBND-CNN&XD (21/8)'],
    ['Tháng 10/2026', 'Điều tra, kê khai, xác minh hiện trạng <strong>từng thửa (480 thửa)</strong>; thu thập hồ sơ hợp đồng khoán bảo vệ rừng từ Ban QLR&BTTN tỉnh', 'done'],
    ['Tháng 11/2026', `Đối soát QĐ thu hồi – BĐĐC – thực địa; dự thảo phương án; tiếp thu ý kiến UBND xã (<strong>điều chỉnh ${dcx.length} thửa</strong>); thống nhất số liệu với Công ty LN`, 'done'],
    ['Tiếp theo', 'Công khai, lấy ý kiến; hoàn thiện hồ sơ; trình Sở NN&MT thẩm định, UBND tỉnh phê duyệt', 'next'],
  ])}</div><div class="sl-card">
    <div class="sl-card-t">Sản phẩm đã hoàn thành</div>
    <ul class="sl-ul">
      <li>Thuyết minh Phương án sử dụng đất</li>
      <li>Bộ biểu rà soát, phương án (tổng hợp 480 thửa, biểu theo mẫu)</li>
      <li>Bản đồ phương án sử dụng đất trên nền BĐĐC</li>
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
      <div class="sl-law-main"><div class="sl-card-t">Khoản 2 Điều 181 Luật Đất đai 2024 — UBND cấp xã lập phương án sử dụng đất</div>
        <table class="sl-tbl">
          <tr><td class="k">Điểm a</td><td>Công nhận QSDĐ cho hộ gia đình, cá nhân đang sử dụng — giao không thu tiền trong hạn mức (Điều 176), vượt hạn mức chuyển sang thuê</td></tr>
          <tr><td class="k">Điểm b</td><td>Có giấy tờ của nông, lâm trường giao đất làm nhà ở trước 01/7/2004 → cấp GCN theo khoản 2 Điều 137</td></tr>
          <tr><td class="k">Điểm d</td><td>Giao đất, cho thuê đất cho cá nhân không có đất hoặc thiếu đất sản xuất (ưu tiên đồng bào DTTS, người có công, hộ nghèo)</td></tr>
          <tr><td class="k">Điểm đ</td><td>Sử dụng vào mục đích công cộng và các mục đích khác</td></tr>
          <tr><td class="k">Điểm e</td><td>Giao UBND cấp xã quản lý</td></tr>
        </table></div>
      <div class="sl-law-side">
        <div class="sl-card"><div class="sl-card-t">Điều 69 NĐ 102/2024</div>UBND xã quản lý diện tích bàn giao, rà soát hiện trạng, lập phương án gửi cơ quan quản lý đất đai cấp tỉnh thẩm định; nội dung phương án theo khoản 4.</div>
        <div class="sl-card"><div class="sl-card-t">Điều 26 NĐ 101/2024</div>Cấp GCN cho hộ đang sử dụng đất có nguồn gốc nông, lâm trường; nơi đã có Ban quản lý rừng thì không cấp GCN cho hộ (khoản 3).</div>
        <div class="sl-card"><div class="sl-card-t">Điều 138, 139 LĐĐ 2024</div>Cấp GCN cho người sử dụng đất không có giấy tờ, có vi phạm trước 01/7/2014.</div>
      </div>
    </div>`));

  /* ---------- 3. Thông tin thửa đất ---------- */
  const qdTbl = rows => `<table class="sl-tbl num">${rows.map(([lb, v, b]) => `<tr${b ? ' class="b"' : ''}><td>${lb}</td><td class="r">${v}</td></tr>`).join('')}</table>`;
  S.push(slide(3, 'Thông tin thửa đất theo quyết định thu hồi', `<div class="sl-2col">
    <div class="sl-card"><div class="sl-card-t">QĐ 2199/QĐ-UBND ngày 20/9/2024 — xã Phúc Tân (cũ)</div>
      <div class="sl-big">885,52 ha <small>305 thửa</small></div>
      ${qdTbl([['Nhóm đất nông nghiệp', '882,35', 1], ['Đất trồng cây lâu năm', '19,19'], ['Đất rừng phòng hộ', '682,09'], ['Đất rừng sản xuất', '180,96'], ['Đất nuôi trồng thủy sản', '0,12'], ['Nhóm đất phi nông nghiệp — đất ở nông thôn', '3,17', 1]])}</div>
    <div class="sl-card"><div class="sl-card-t">QĐ 3073/QĐ-UBND ngày 05/12/2024 — xã Phúc Trìu (cũ)</div>
      <div class="sl-big">228,92 ha <small>175 thửa</small></div>
      ${qdTbl([['Nhóm đất nông nghiệp', '213,92', 1], ['Đất trồng cây hằng năm khác', '0,05'], ['Đất trồng cây lâu năm', '21,15'], ['Đất rừng phòng hộ', '108,89'], ['Đất rừng sản xuất', '83,83'], ['Nhóm đất phi nông nghiệp (ONT 1,01; TSC 13,81)', '14,81', 1], ['Đất bằng chưa sử dụng', '0,19', 1]])}</div>
  </div>
  <p class="sl-note">Đơn vị: ha. Diện tích thu hồi tại xã Tân Cương (325 thửa – 408,07 ha) không thuộc phạm vi phương án. Thửa ghi ONT+CLN, ONT+LNK tổng hợp vào đất ở; mã loại đất cũ (RPT, LNC, LNK…) quy đổi theo TT 08/2024/TT-BTNMT.</p>`));

  const seg = [[439, 'khớp diện tích', '#66BB6A'], [9, 'lệch trong ngưỡng', '#FFD54F'], [24, 'lệch vượt ngưỡng', '#FF8A65'], [8, 'không có trên BĐĐC', '#E53935']];
  S.push(slide(3, 'Thông tin thửa đất theo hồ sơ địa chính', `
    <div class="sl-seg">${seg.map(([n, lb, c]) => `<span style="flex:${n};background:${c}" title="${lb}: ${n} thửa"></span>`).join('')}</div>
    <div class="sl-seg-lg">${seg.map(([n, lb, c]) => `<span><i style="background:${c}"></i><strong>${n}</strong> thửa ${lb}</span>`).join('')}</div>
    <div class="sl-2col">
      <div class="sl-card"><div class="sl-card-t">Bản đồ sử dụng để đối soát</div><ul class="sl-ul">
        <li>BĐĐC xã Phúc Tân đo đạc năm 2019, nghiệm thu năm 2024</li>
        <li>BĐĐC xã Phúc Trìu chỉnh lý năm 2013 (tờ 8, 15, 16, 17, 24) và năm 2017 (tờ 25, 26)</li>
        <li>Bản đồ lâm nghiệp của Công ty — xác định vị trí ${ln.length} thửa không có trên BĐĐC</li></ul></div>
      <div class="sl-card"><div class="sl-card-t">Kết quả đối soát 480 thửa</div><ul class="sl-ul">
        <li><strong>472 thửa</strong> có trên BĐĐC, số hiệu tờ, thửa khớp phụ lục QĐ</li>
        <li><strong>${b12.length} thửa</strong> (52,38 ha) lệch vượt ngưỡng — một số thửa chỉ thu hồi một phần</li>
        <li><strong>87 thửa</strong> loại đất trên BĐĐC khác phụ lục QĐ</li>
        <li>DT 472 thửa theo BĐĐC <strong>1.172,68 ha</strong>, lớn hơn QĐ (1.105,80 ha) 66,88 ha — chủ yếu 5 thửa tờ 24, 25, 26 Phúc Trìu</li>
        <li>Chưa thửa nào được cấp GCN; không có thửa đang tranh chấp</li></ul></div>
    </div>
    <div class="sl-rule">➜ Phương án <strong>lấy diện tích theo phụ lục quyết định thu hồi</strong>; đo đạc xác định lại khi lập hồ sơ giao đất, cấp GCN.</div>
    <div class="sl-actions">${slGo(`Xem ${b12.length} thửa sai khác`, { view: 'ht', mode: 'loai', onlyB12: true })}${slGo(`Xem ${ln.length} thửa không có trên BĐĐC`, { view: 'ht', mode: 'loai', onlyLn: true })}</div>`));

  const g = (key, order) => {
    const m = {};
    fs.forEach(p => { const k = key(p); m[k] = m[k] || { n: 0, t: 0, d: 0 }; m[k].n++; m[k][p.xa_cu === 'Phúc Tân' ? 't' : 'd'] += p.dt; });
    return (order || Object.keys(m)).filter(k => m[k]).map(k => [k, m[k]]).sort((a, b) => (b[1].t + b[1].d) - (a[1].t + a[1].d));
  };
  const loaiRows = g(p => p.loai);
  const maxL = Math.max(...loaiRows.map(([, v]) => v.t + v.d));
  S.push(slide(3, 'Thông tin thửa đất theo hiện trạng — loại đất', `
    <table class="sl-tbl num full">
      <thead><tr><th>Loại đất hiện trạng (TT 08/2024)</th><th>Mã</th><th class="r">Số thửa</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${loaiRows.map(([k, v]) => { const c = LOAI[k] || LOAI_OTHER; return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${esc(c.label || k)}</td><td>${k}</td><td class="r">${v.n}</td><td class="r">${v.t ? slHa(v.t) : '-'}</td><td class="r">${v.d ? slHa(v.d) : '-'}</td><td class="r"><strong>${slHa(v.t + v.d)}</strong></td><td class="r">${pct((v.t + v.d) / tot)}</td><td>${slBar(v.t + v.d, maxL, c.stroke)}</td></tr>`; }).join('')}
      <tr class="b"><td>Tổng cộng</td><td></td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa('Phúc Tân')))}</td><td class="r">${slHa(sumDt(byXa('Phúc Trìu')))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <p class="sl-note">Đất rừng (phòng hộ và sản xuất) ${slHa(sumDt(fs.filter(p => p.loai === 'RPH' || p.loai === 'RSX')))} ha, chiếm ${pct(sumDt(fs.filter(p => p.loai === 'RPH' || p.loai === 'RSX')) / tot)}. Đất Trung tâm Cai nghiện ĐCN tỉnh (nay Công an tỉnh quản lý) xác định là đất an ninh (CAN).</p>
    <div class="sl-actions">${slGo('Xem hiện trạng loại đất trên bản đồ', { view: 'ht', mode: 'loai' })}</div>`));

  const chuRows = g(p => p.chu_the, Object.keys(CHU));
  S.push(slide(3, 'Thông tin thửa đất theo hiện trạng — chủ thể quản lý, sử dụng', `<div class="sl-2col w64">
    <div><table class="sl-tbl num full">
      <thead><tr><th>Chủ thể</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">Thửa</th><th class="r">%</th></tr></thead>
      <tbody>${chuRows.map(([k, v]) => { const c = CHU[k] || LOAI_OTHER; return `<tr><td><i class="sw" style="background:${c.fill};border-color:${c.stroke}"></i>${esc(k)}</td><td class="r">${v.t ? slHa(v.t) : '-'}</td><td class="r">${v.d ? slHa(v.d) : '-'}</td><td class="r"><strong>${slHa(v.t + v.d)}</strong></td><td class="r">${v.n}</td><td class="r">${pct((v.t + v.d) / tot)}</td></tr>`; }).join('')}</tbody>
    </table></div>
    <div><ul class="sl-ul sm">
      <li><strong>Ban QLR&BTTN tỉnh:</strong> 669,73 ha tại Phúc Tân đều là đất rừng phòng hộ; quản lý trên cơ sở dự án xác lập khu rừng phòng hộ hồ Núi Cốc (QĐ 3467/QĐ-UBND năm 2009)</li>
      <li><strong>Hộ gia đình, cá nhân:</strong> 254 người/nhóm người trực tiếp sử dụng; chủ yếu đất rừng sản xuất 193,40 ha; không có hợp đồng giao khoán đất với Công ty</li>
      <li><strong>Công an tỉnh:</strong> 3 thửa có cơ sở, công trình 12,75 ha; 14 thửa rừng, đất vườn trong khuôn viên 34,23 ha</li>
      <li><strong>Chưa xác định người SD:</strong> chưa có người kê khai trên BĐĐC; 19 thửa (38,48 ha) do hộ địa phương sử dụng từ trước khi giao đất cho Lâm trường</li>
    </ul></div></div>
    <div class="sl-actions">${slGo('Xem chủ thể trên bản đồ', { view: 'ht', mode: 'chu' })}</div>`));

  S.push(slide(3, 'Tình trạng quản lý, sử dụng của Công ty và hợp đồng khoán', `<div class="sl-2col">
    <div class="sl-card c-yes"><div class="sl-card-t">Khu vực Phúc Tân (cũ) — Công ty đã quản lý, sử dụng</div>
      <div class="sl-big">885,52 ha <small>305 thửa</small></div><ul class="sl-ul sm">
      <li>Ban QLR&BTTN tỉnh quản lý 669,73 ha (9 thửa) đất rừng phòng hộ qua khoán bảo vệ rừng cho hộ</li>
      <li>Hộ gia đình, cá nhân sử dụng 214,36 ha (292 thửa), không có hợp đồng giao khoán đất</li>
      <li>Chưa kê khai trên BĐĐC 1,42 ha (4 thửa) — hộ sử dụng từ trước khi giao cho Lâm trường</li></ul></div>
    <div class="sl-card c-no"><div class="sl-card-t">Khu vực Phúc Trìu (cũ) — được giao trên QĐ nhưng Công ty không quản lý, sử dụng</div>
      <div class="sl-big">228,92 ha <small>175 thửa</small></div><ul class="sl-ul sm">
      <li>Theo Biên bản 22/8/2024: hộ sử dụng từ trước khi giao đất cho Lâm trường (QĐ 493/1991); Công ty không quản lý, không đầu tư trồng rừng</li>
      <li>Hộ 75,51 ha (117 thửa); Ban QLR&BTTN 66,41 ha (20 thửa) — trong đó 5 thửa tờ 25 (34,67 ha) thực tế hộ sử dụng</li>
      <li>Công an tỉnh 46,98 ha (17 thửa); chưa kê khai 40,01 ha (21 thửa)</li></ul></div>
  </div>
  <div class="sl-3col tight">
    <div class="sl-kpi"><strong>0</strong><span>hợp đồng giao khoán đất, trồng rừng của Lâm trường, Công ty</span></div>
    <div class="sl-kpi"><strong>62 thửa – 790,98 ha</strong><span>có hợp đồng khoán bảo vệ rừng theo năm với Ban QLR&BTTN (dịch vụ, không phát sinh QSDĐ)</span></div>
    <div class="sl-kpi"><strong>418 thửa – 323,46 ha</strong><span>không có hợp đồng khoán</span></div>
  </div>
  <div class="sl-actions">${slGo('Xem tình trạng QLSD', { view: 'ht', mode: 'qlsd' })}${slGo('Xem hợp đồng khoán', { view: 'ht', mode: 'khoan' })}</div>`));

  /* ---------- 4. Quy hoạch ---------- */
  const qhItems = [
    ['Ranh quy hoạch chung đô thị', '55,15', '95 thửa (Phúc Tân 51,53 ha; Phúc Trìu 3,61 ha), chủ yếu RSX 51,59 ha — quy hoạch chưa xác định cụ thể chức năng, tạm giữ theo hiện trạng', '#FFB74D'],
    ['Ranh quy hoạch rừng phòng hộ', '790,98', '62 thửa (Phúc Tân 682,09 ha; Phúc Trìu 108,89 ha): toàn bộ đất RPH và rừng trong khuôn viên Trung tâm Cai nghiện', '#43A047'],
    ['CLN, RSX hộ đang SD trong ranh QH rừng phòng hộ', '80,13', 'Theo Quy hoạch tỉnh: đất trồng cây lâu năm 9,51 ha; đất rừng sản xuất 70,62 ha', '#9CCC65'],
    ['Dự án KĐT hỗn hợp, DV du lịch Hồ Núi Cốc', '73,02', '10 thửa tại Phúc Tân (RPH 66,82 ha; CLN 6,19 ha)', '#BA68C8'],
    ['Dưới cos 48 lòng hồ Núi Cốc', '22,34', '73 thửa (Phúc Tân 3,06 ha; Phúc Trìu 19,28 ha)', '#4FC3F7'],
  ];
  S.push(slide(4, 'Quy hoạch sử dụng đất khu vực lập phương án', `<div class="sl-2col w38">
    <div class="sl-card"><div class="sl-card-t">Quy hoạch đối chiếu</div><ul class="sl-ul sm">
      <li>Quy hoạch tỉnh Thái Nguyên 2021-2030 (QĐ 222/QĐ-TTg) và quy hoạch 3 loại rừng</li>
      <li>QHC TP Phổ Yên (QĐ 1454/QĐ-UBND ngày 16/5/2025) — phần Phúc Tân cũ</li>
      <li>Điều chỉnh QHC TP Thái Nguyên đến 2035 (QĐ 2486/QĐ-TTg) — phần Phúc Trìu cũ</li>
      <li>QHSDĐ 2021-2030 Phổ Yên (QĐ 3136), TP Thái Nguyên (QĐ 2757); phân bổ chỉ tiêu (QĐ 578)</li>
      <li>Ranh lòng hồ Núi Cốc cos 48; ranh dự án Hồ Núi Cốc</li></ul></div>
    <div class="sl-qh">${qhItems.map(([t, v, d, c]) => `<div class="sl-qh-item" style="border-left-color:${c}"><div class="v">${v}<small> ha</small></div><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`).join('')}
      <div class="sl-rule">Diện tích còn lại phù hợp hiện trạng và định hướng quy hoạch, bố trí sử dụng theo hiện trạng.</div></div>
  </div>
  <div class="sl-actions">${slGo('Xem thửa trong ranh quy hoạch chung', { view: 'pa', mode: 'pa', onlyQhc: true })}</div>`));

  const c30 = [['Nhóm đất nông nghiệp', '1.065,79', [['Đất trồng cây hằng năm khác', '0,05'], ['Đất trồng cây lâu năm', '44,09'], ['Đất rừng phòng hộ', '756,75'], ['Đất rừng sản xuất', '264,78'], ['Đất nuôi trồng thủy sản', '0,12']]],
    ['Nhóm đất phi nông nghiệp', '48,46', [['Đất ở tại nông thôn', '0,42'], ['Đất xây dựng trụ sở cơ quan', '1,06'], ['Đất an ninh', '46,98']]],
    ['Nhóm đất chưa sử dụng', '0,19', [['Đất bằng chưa sử dụng', '0,19']]]];
  S.push(slide(4, 'Cơ cấu sử dụng đất đến năm 2030', `<div class="sl-3col">${c30.map(([t, v, it]) => `<div class="sl-card"><div class="sl-card-t">${t}</div><div class="sl-big">${v} <small>ha</small></div>${qdTbl(it)}</div>`).join('')}</div>
    <div class="sl-rule">Cơ cấu sử dụng đất đến năm 2030 <strong>giữ ổn định theo hiện trạng</strong>; 55,15 ha trong ranh quy hoạch chung đô thị chưa xác định cụ thể chức năng, tạm giữ theo hiện trạng.</div>`));

  /* ---------- 5. Cơ sở lập phương án ---------- */
  const rule = [
    ['Đất nông nghiệp hộ sử dụng ổn định, ngoài phần lòng hồ, dự án, quy hoạch RPH', 'cn', 'Điểm a khoản 2 Điều 181'],
    ['Hộ sử dụng từ trước khi Nhà nước giao đất cho Lâm trường (Phúc Trìu — Biên bản 22/8/2024; thửa chưa kê khai do UBND xã xác nhận)', 'gcn', 'Điều 138 LĐĐ; Điều 26 NĐ 101/2024'],
    ['Đất rừng sản xuất hộ đang sử dụng tại Phúc Tân, không có HĐ giao khoán đất', 'thieu', 'Điểm d khoản 2 Điều 181'],
    ['Phần thửa dưới cos 48 lòng hồ Núi Cốc', 'ho', 'Điểm đ khoản 2 Điều 181'],
    ['Diện tích trong ranh dự án Hồ Núi Cốc — giữ nguyên, chờ thu hồi theo dự án', 'kdt', 'Điểm đ khoản 2 Điều 181'],
    ['Đất RPH (hộ chỉ nhận khoán BVR theo năm) và đất trong ranh QH RPH — Ban tiếp tục khoán BVR cho hộ', 'bqlr', 'Điều 185 LĐĐ; Điều 16 Luật LN; khoản 3 Điều 26 NĐ 101'],
    ['Cơ sở, công trình Trung tâm Cai nghiện ĐCN (nay Công an tỉnh)', 'ca', 'Điểm đ khoản 2 Điều 181'],
    ['Chưa xác định được người sử dụng', 'xa', 'Điểm e khoản 2 Điều 181'],
  ];
  S.push(slide(5, 'Cơ sở và nguyên tắc lập phương án', `
    <div class="sl-chips"><span>Phạm vi: toàn bộ <strong>${slHa(tot)} ha / ${fs.length} thửa</strong></span><span>Diện tích theo phụ lục QĐ thu hồi</span><span>Bản đồ nông trường 1991, BĐĐC, kết quả điều tra từng thửa, HĐ khoán BVR</span><span>${nhieu} thửa bóc tách nhiều hướng</span></div>
    <table class="sl-tbl full rule">
      <thead><tr><th>Trường hợp</th><th>Hướng xử lý</th><th>Căn cứ</th></tr></thead>
      <tbody>${rule.map(([c, k, cc]) => `<tr><td>${c}</td><td><i class="sw" style="background:${PA[k].fill};border-color:${PA[k].stroke}"></i><strong>${PA[k].label}</strong></td><td class="cc">${cc}</td></tr>`).join('')}</tbody>
    </table>`));

  /* ---------- 6. Kết quả ---------- */
  /* Slide tổng hợp: gộp mục 2 (xem xét cấp GCN) và mục 3.2 (giao đất cho cá nhân) thành một dòng */
  const GROUPS = [
    { muc: '1', keys: ['cn'], label: PA.cn.label, c: PA.cn },
    { muc: '2', keys: ['gcn', 'thieu'], label: 'Giao đất, xem xét cấp GCN cho hộ gia đình, cá nhân đang sử dụng', sub: 'gộp xem xét cấp GCN và giao đất cho cá nhân không có đất, thiếu đất', c: PA.gcn },
    ...['dbdt', 'ho', 'kdt', 'bqlr', 'ca', 'cs', 'xa'].map(k => ({ muc: PA[k].muc, keys: [k], label: PA[k].label, c: PA[k] })),
  ];
  const gSum = (a, g) => g.keys.reduce((t, k) => t + paSum(a, k), 0);
  const gN = g => fs.filter(p => g.keys.some(k => (p.pa || {})[k])).length;
  const usedG = GROUPS.filter(g => gSum(fs, g) > 0);
  const maxP = Math.max(...usedG.map(g => gSum(fs, g)));
  const gPart = (g, x) => { const v = gSum(byXa(x), g); return v ? slHa(v) : '-'; };
  S.push(slide(6, 'Tổng hợp phương án sử dụng đất', `
    <div class="sl-seg tall">${usedG.map(g => `<span style="flex:${gSum(fs, g)};background:${g.c.fill}" title="${g.label}: ${slHa(gSum(fs, g))} ha"></span>`).join('')}</div>
    <table class="sl-tbl num full">
      <thead><tr><th>Mục</th><th>Nội dung</th><th class="r">Số thửa</th><th class="r">Phúc Tân</th><th class="r">Phúc Trìu</th><th class="r">Tổng (ha)</th><th class="r">%</th><th class="w"></th></tr></thead>
      <tbody>${GROUPS.map(g => { const a = gSum(fs, g); return `<tr${a ? '' : ' class="mute"'}><td>${g.muc}</td><td><i class="sw" style="background:${g.c.fill};border-color:${g.c.stroke}"></i>${g.label}${g.sub ? `<div class="sl-sub">(${g.sub}: ${g.keys.map(k => slHa(paSum(fs, k))).join(' + ')} ha)</div>` : ''}</td><td class="r">${gN(g) || '-'}</td><td class="r">${gPart(g, 'Phúc Tân')}</td><td class="r">${gPart(g, 'Phúc Trìu')}</td><td class="r"><strong>${a ? slHa(a) : '-'}</strong></td><td class="r">${a ? pct(a / tot) : '-'}</td><td>${a ? slBar(a, maxP, g.c.stroke) : ''}</td></tr>`; }).join('')}
      <tr class="b"><td></td><td>Tổng cộng</td><td class="r">${fs.length}</td><td class="r">${slHa(sumDt(byXa('Phúc Tân')))}</td><td class="r">${slHa(sumDt(byXa('Phúc Trìu')))}</td><td class="r">${slHa(tot)}</td><td class="r">100%</td><td></td></tr></tbody>
    </table>
    <p class="sl-note">Một thửa có thể bóc tách cho nhiều nội dung nên số thửa giữa các dòng không cộng dồn. Mục 3.3 là sử dụng vào mục đích công cộng và các mục đích khác (điểm đ khoản 2 Điều 181).</p>
    <div class="sl-actions">${slGo('Xem phương án trên bản đồ', { view: 'pa', mode: 'pa' })}${slGo(`Xem ${nhieu} thửa tách nhiều hướng`, { view: 'pa', mode: 'pa', onlyNhieu: true })}</div>`));

  const big = k => `<div class="sl-big" style="color:${PA[k].stroke}">${slHa(paSum(fs, k))} ha <small>${nPa(k)} thửa</small></div>`;
  S.push(slide(6, 'Công nhận quyền sử dụng đất và xem xét cấp GCN', `<div class="sl-2col">
    <div class="sl-card" style="border-top:4px solid ${PA.cn.fill}"><div class="sl-card-t">1. Công nhận quyền sử dụng đất — 20 hộ gia đình, cá nhân</div>${big('cn')}<ul class="sl-ul sm">
      <li>CLN 9,59 ha; ONT 0,37 ha; NTS 0,12 ha — toàn bộ tại khu vực Phúc Tân</li>
      <li>Giao đất không thu tiền trong hạn mức (Điều 176), vượt hạn mức chuyển sang thuê đất</li>
      <li>Đất ở (thửa 10 tờ 92) và 6 thửa ghi ONT+CLN, ONT+LNK: có giấy tờ của Lâm trường trước 01/7/2004 cấp GCN theo khoản 2 Điều 137; không có giấy tờ xem xét theo khoản 2 Điều 26 NĐ 101/2024, thực hiện nghĩa vụ tài chính</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['cn'] })}</div>
    <div class="sl-card" style="border-top:4px solid ${PA.gcn.fill}"><div class="sl-card-t">2. Xem xét cấp giấy chứng nhận</div>${big('gcn')}<ul class="sl-ul sm">
      <li>RSX 83,25 ha; CLN 16,26 ha; HNK 0,05 ha (Phúc Tân 1,42 ha; Phúc Trìu 98,15 ha)</li>
      <li>Hộ đang sử dụng tại Phúc Trìu 26,40 ha (82 thửa, 44 hộ) — sử dụng từ trước khi giao đất cho Lâm trường (Biên bản 22/8/2024)</li>
      <li>19 thửa (38,48 ha) chưa kê khai và 5 thửa tờ 25 (34,67 ha) đứng tên Ban nhưng thực tế hộ sử dụng</li>
      <li>Xét theo Điều 26 NĐ 101/2024, Điều 138 LĐĐ trên cơ sở UBND xã xác minh nguồn gốc, thời điểm sử dụng, không tranh chấp</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['gcn'] })}</div>
  </div>`));

  S.push(slide(6, 'Giao đất, cho thuê đất và giao quản lý', `<div class="sl-2col w55">
    <div class="sl-card" style="border-top:4px solid ${PA.thieu.fill}"><div class="sl-card-t">3.2. Giao đất cho cá nhân không có đất hoặc thiếu đất — 149 người</div>${big('thieu')}<ul class="sl-ul sm">
      <li>Toàn bộ đất rừng sản xuất hộ đang sử dụng tại Phúc Tân, không có hợp đồng giao khoán đất</li>
      <li>Giao đất, giao rừng SX: trong hạn mức không thu tiền, vượt hạn mức thuê đất; diện tích giao lớn nhất một người 10,25 ha (trong hạn mức)</li>
      <li>Không có diện tích giao cho đồng bào DTTS, người có công, hộ nghèo (mục 3.1)</li></ul>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['thieu'] })}</div>
    <div class="sl-card"><div class="sl-card-t">3.3. Mục đích công cộng và mục đích khác — ${slHa(['ho', 'kdt', 'bqlr', 'ca', 'cs'].reduce((s, k) => s + paSum(fs, k), 0))} ha</div>
      ${['ho', 'kdt', 'bqlr', 'ca'].map(k => `<div class="sl-pa-row"><i class="sw" style="background:${PA[k].fill};border-color:${PA[k].stroke}"></i><div><strong>${PA[k].label}</strong> — ${slHa(paSum(fs, k))} ha / ${nPa(k)} thửa<div class="d">${{
        ho: 'Bóc tách theo phần diện tích dưới cos 48 của từng thửa',
        kdt: 'Giữ nguyên hiện trạng, không giao cho hộ; tổ chức kinh tế đang xây dựng phương án thu hồi, bồi thường',
        bqlr: 'RPH 676,44 ha; RSX 70,62 ha và CLN 9,51 ha trong ranh QH RPH; rừng trong khuôn viên Trung tâm Cai nghiện 30,43 ha',
        ca: 'Cơ sở, công trình Trung tâm Cai nghiện 10,59 ha (3 thửa) và phần trên cos 48 thửa 13 tờ 16 (0,76 ha)' }[k]}</div></div></div>`).join('')}
      <div class="sl-pa-row"><i class="sw" style="background:${PA.xa.fill};border-color:${PA.xa.stroke}"></i><div><strong>4. Giao UBND xã Đại Phúc quản lý</strong> — ${slHa(paSum(fs, 'xa'))} ha / ${nPa('xa')} thửa<div class="d">4 thửa CLN tờ 25, 26 Phúc Trìu chưa xác định người sử dụng (điểm e)</div></div></div>
      ${slGo('Xem trên bản đồ', { view: 'pa', mode: 'pa', pa: ['ho', 'kdt', 'bqlr', 'ca', 'xa'] })}</div>
  </div>`));

  const dcG = {};
  dcx.forEach(p => { const k = p.dc_xa === 'N4' ? 'N2' : p.dc_xa; dcG[k] = dcG[k] || { n: 0, a: 0 }; dcG[k].n++; dcG[k].a += p.dt; });
  const dcL = { BQLR: ['Giao Ban QLR&BTTN quản lý rừng phòng hộ, gắn giao rừng; Ban tiếp tục khoán BVR cho hộ', 'bqlr'], N2: ['Giao đất, giao rừng sản xuất, công nhận QSDĐ, cấp GCN theo hiện trạng cho hộ đang sử dụng', 'gcn'], CA: ['Giao Công an xã Đại Phúc quản lý', 'ca'] };
  S.push(slide(6, 'Tiếp thu ý kiến của UBND xã', `
    <div class="sl-kpi-row"><div class="sl-kpi"><strong>${dcx.length} thửa</strong><span>được điều chỉnh theo ý kiến UBND xã</span></div><div class="sl-kpi"><strong>${slHa(sumDt(dcx))} ha</strong><span>diện tích các thửa điều chỉnh</span></div>
      <div class="sl-kpi"><strong>${dcx.filter(p => p.xa_cu === 'Phúc Trìu').length} / ${dcx.filter(p => p.xa_cu === 'Phúc Tân').length}</strong><span>thửa khu vực Phúc Trìu / Phúc Tân</span></div></div>
    <table class="sl-tbl num full"><thead><tr><th>Nội dung điều chỉnh</th><th class="r">Số thửa</th><th class="r">Diện tích thửa (ha)</th></tr></thead>
      <tbody>${Object.entries(dcG).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `<tr><td><i class="sw" style="background:${PA[(dcL[k] || [])[1] || 'xa'].fill};border-color:${PA[(dcL[k] || [])[1] || 'xa'].stroke}"></i>${(dcL[k] || [k])[0]}</td><td class="r">${v.n}</td><td class="r">${slHa(v.a)}</td></tr>`).join('')}</tbody></table>
    <p class="sl-note">Diện tích từng hướng của thửa sau điều chỉnh đã bóc tách theo cos 48 và ranh quy hoạch (xem chi tiết khi bấm vào thửa trên bản đồ).</p>
    <div class="sl-actions">${slGo('Xem các thửa điều chỉnh', { view: 'pa', mode: 'dc', onlyDc: true })}</div>`));

  /* ---------- 7. Tổ chức thực hiện ---------- */
  const resp = [
    ['UBND xã Đại Phúc', 'Trình thẩm định, tổ chức thực hiện; giao đất, giao rừng, cấp GCN theo thẩm quyền; xác minh nguồn gốc 99,57 ha xem xét cấp GCN; quản lý 1,21 ha; báo cáo hằng quý'],
    ['Sở NN&MT', 'Thẩm định, trình UBND tỉnh phê duyệt; hướng dẫn rà soát ranh 3 loại rừng ven hồ Phúc Trìu; giải quyết vướng mắc ranh giới'],
    ['Ban QLR&BTTN tỉnh', 'Cung cấp HĐ khoán; tiếp nhận 787,01 ha; xác nhận không quản lý 5 thửa tờ 25; ký khoán BVR ổn định với hộ'],
    ['Cty TNHH MTV KTTL Thái Nguyên', 'Xác định, cắm mốc ranh cos 48; tiếp nhận, quản lý diện tích lòng hồ'],
    ['Công an tỉnh, Công an xã', 'Công an xã tiếp nhận 4 thửa (11,35 ha); bàn giao 30,43 ha rừng, đất vườn trong khuôn viên Trung tâm cho Ban QLR&BTTN'],
    ['Tổ chức thực hiện dự án Hồ Núi Cốc', 'Hoàn thiện hồ sơ dự án, phương án thu hồi đất, bồi thường, hỗ trợ'],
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
    <div class="sl-card c-ask"><div class="sl-card-t">Đề nghị UBND xã cho ý kiến, chỉ đạo</div><ol class="sl-ol">
      <li>Thống nhất kết quả rà soát và phương án để tổ chức công khai, lấy ý kiến</li>
      <li>Ký Biên bản thống nhất số liệu với Công ty Lâm nghiệp (kèm danh sách 480 thửa)</li>
      <li>Chỉ đạo xác minh nguồn gốc, thời điểm sử dụng đối với ${slHa(paSum(fs, 'gcn'))} ha xem xét cấp GCN</li>
      <li>Thu thập giấy tờ giao đất làm nhà ở đối với 7 thửa có đất ở</li>
      <li>Rà soát hạn mức đối với 149 người được giao đất rừng sản xuất (${slHa(paSum(fs, 'thieu'))} ha)</li>
      <li>Trích đo ${ln.length} thửa không có trên BĐĐC; đo đạc lại ${b12.length} thửa sai khác khi lập hồ sơ</li></ol></div>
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
