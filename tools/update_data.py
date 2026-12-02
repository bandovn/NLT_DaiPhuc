"""Cập nhật THUỘC TÍNH thửa đất trên WebGIS Đại Phúc từ bộ biểu phương án mới,
giữ nguyên ranh thửa đã có trong data/ (không cần file BĐĐC gốc VN-2000).

Vào:
  - Biểu phương án (sheet TONG_HOP, mẫu 78 cột, bản 26/11/2026)
  - (tùy chọn) Danh sách thửa kèm Biên bản (sheet "Phuc Tan", "Phuc Triu")
  - data/diachinh.geojson, data/thua_bosung.geojson đang có
Ra: ghi đè 2 file trong data/.

Chạy:
  pip install openpyxl
  python tools/update_data.py "2_Bieu_PASDD_Dai_Phuc(26.11.2026).xlsx" "261126. Danh sach thua dat kem Bien ban.xlsx" data
  (bỏ file danh sách kèm biên bản: giữ nguyên thông tin biên bản đã nạp trong data/)
"""
import json, os, sys
import openpyxl

bieu_path, bb_path, data_dir = sys.argv[1], (sys.argv[2] if len(sys.argv) > 3 else None), sys.argv[-1]

# cột TONG_HOP (1-based) -> khóa thuộc tính
FIELDS = {
    2: 'ma', 3: 'xa_cu', 4: 'qd', 5: 'stt_qd', 6: 'to_qd', 7: 'thua_qd', 8: 'dt_qd', 9: 'loai_qd',
    10: 'nam_bd', 11: 'tbd', 12: 'thua_bd', 13: 'dt_bd', 14: 'loai_bd', 15: 'ten', 16: 'dia_chi',
    17: 'so_gcn', 18: 'ngay_gcn', 19: 'tg_sd', 20: 'loai', 21: 'thuong_tru', 22: 'cong_trinh',
    23: 'giay_to', 24: 'dt_gcn', 25: 'dt_vp', 26: 'tranh_chap', 27: 'qh', 28: 'md_qh', 29: 'dt_rph',
    30: 'ht_rung', 31: 'cay', 32: 'von', 33: 'hd_khoan', 34: 'tt_khoan', 35: 'ranh_3lr',
    42: 'dt_tc', 43: 'doi_tuong', 44: 'ghi_chu', 47: 'can_cu', 48: 'dt_o', 49: 'chu_the', 50: 'dt_sd',
    51: 'dt_qhc', 52: 'loai_qhc', 53: 'ma_qh2030', 54: 'danh_gia', 56: 'nhom_ht',
    66: 'dc_xa', 67: 'y_kien_xa', 68: 'ma_pa', 78: 'qlsd'}
# diện tích theo từng hướng xử lý của phương án (mẫu biểu điều chỉnh)
# Mục 2 trên web (xem xét cấp GCN cho hộ đang sử dụng ổn định — khoản 4 Điều 26 NĐ 101/2024) cộng cột 37 và cột 39
# của sheet TONG_HOP; diện tích từng cột giữ trong 'pa_ct' (cot37, cot39) để đối chiếu với biểu.
PA_COLS = {'cn': [36], 'gcn': [37, 39], 'dbdt': [38], 'ho': [73], 'kdt': [74], 'bqlr': [75], 'ca': [76], 'cs': [77], 'xa': [41]}
CT_COLS = {'cot37': 37, 'cot39': 39}
# thuộc tính sinh từ hình học / bản đồ lâm nghiệp — giữ nguyên từ data cũ
BB_KEYS = ['hs_phap_ly', 'bd_doi_chieu', 'hs_cty', 'tt_qlsd', 'ghi_chu_bb']
KEEP = ['id', 'lop', 'tt', 'tbd', 'thua', 'ten_bd', 'dt_hh', 'dt_bdln', 'ht_bdln', 'loai_bdln', 'chong', 'dt_chong', 'bi_chong']


# Chuẩn hóa câu chữ hiển thị trên web theo định hướng xử lý hiện hành:
# hộ đã sử dụng đất từ trước, không có HĐ giao khoán, đang sử dụng ổn định -> xem xét cấp GCN (khoản 4 Điều 26 NĐ 101/2024)
TEXT_FIX = [
    ('can_cu', 'RSX hộ đang sử dụng, không có HĐ giao khoán đất – giao đất, giao rừng SX cho cá nhân tại địa phương (trong hạn mức giao, vượt hạn mức cho thuê)',
     'RSX hộ đã sử dụng từ trước, không có HĐ giao khoán đất, đến nay vẫn quản lý, sử dụng ổn định – xem xét cấp GCN (khoản 4 Điều 26 NĐ 101/2024; Điều 138 LĐĐ)'),
    ('doi_tuong', 'Giao đất, giao rừng SX cho hộ đang sử dụng (trong hạn mức không thu tiền, vượt hạn mức cho thuê)',
     'Xem xét cấp GCN cho hộ đang sử dụng ổn định (khoản 4 Điều 26 NĐ 101/2024)'),
    ('can_cu', 'RPH – PA1: giao đất, giao rừng phòng hộ cho hộ đang nhận khoán chăm sóc, bảo vệ, quản lý rừng',
     'RPH – hộ chỉ nhận khoán chăm sóc, bảo vệ rừng theo năm; giao Ban QLR&BTTN tỉnh quản lý, gắn giao rừng, Ban tiếp tục khoán BVR cho hộ'),
    ('ghi_chu', ' – rà hạn mức', ''),
]


def fix_text(p):
    for k, a, b in TEXT_FIX:
        if isinstance(p.get(k), str): p[k] = p[k].replace(a, b)


def clean(v):
    if v is None or v == '': return None
    if isinstance(v, float):
        return int(v) if v.is_integer() else round(v, 2)
    if isinstance(v, str): return v.strip()
    return v


wb = openpyxl.load_workbook(bieu_path, data_only=True)
ws = wb['TONG_HOP']
rows = {}
for r in range(8, ws.max_row + 1):
    if not isinstance(ws.cell(r, 1).value, (int, float)): continue
    p = {'tt': int(ws.cell(r, 1).value)}
    for c, k in FIELDS.items():
        v = clean(ws.cell(r, c).value)
        if v is not None: p[k] = v
    num = lambda c: (ws.cell(r, c).value if isinstance(ws.cell(r, c).value, (int, float)) else 0)
    pa = {}
    for k, cols in PA_COLS.items():
        v = sum(num(c) for c in cols)
        if v > 0.05: pa[k] = round(v, 1)
    p['pa'] = pa
    fix_text(p)
    ct = {k: round(num(c), 1) for k, c in CT_COLS.items() if num(c) > 0.05}
    if ct: p['pa_ct'] = ct
    p['pa_chinh'] = max(pa, key=pa.get) if pa else ''
    t = (p.get('dia_chi') or '').split(',')[0].strip()
    p['thon'] = '' if t.lower().startswith('xã') else t
    p['b12'] = 1 if 'vượt ngưỡng' in (p.get('danh_gia') or '') else 0
    p['dt'] = p.get('dt_qd') or 0
    rows[p['ma']] = p
print('Biểu TONG_HOP:', len(rows), 'thửa', round(sum(p['dt'] for p in rows.values()), 1), 'm²')

# Danh sách kèm biên bản: tình trạng quản lý, sử dụng; hồ sơ Công ty cung cấp
if bb_path:
    wb2 = openpyxl.load_workbook(bb_path, data_only=True)
    by_key = {(p['xa_cu'], int(p['to_qd']), int(p['thua_qd'])): p for p in rows.values()}
    n = 0
    for sheet, xa in (('Phuc Tan', 'Phúc Tân'), ('Phuc Triu', 'Phúc Trìu')):
        s = wb2[sheet]
        for r in range(1, s.max_row + 1):
            if not isinstance(s.cell(r, 1).value, (int, float)) or not isinstance(s.cell(r, 2).value, (int, float)): continue
            p = by_key.get((xa, int(s.cell(r, 2).value), int(s.cell(r, 3).value)))
            if not p: print('  BB: không khớp', xa, s.cell(r, 2).value, s.cell(r, 3).value); continue
            for c, k in ((7, 'hs_phap_ly'), (10, 'bd_doi_chieu'), (11, 'hs_cty'), (12, 'tt_qlsd'), (13, 'ghi_chu_bb')):
                v = clean(s.cell(r, c).value)
                if v is not None: p[k] = v
            n += 1
    print('Danh sách kèm biên bản: khớp', n, 'thửa')

for name in ('diachinh.geojson', 'thua_bosung.geojson'):
    path = os.path.join(data_dir, name)
    gj = json.load(open(path, encoding='utf-8'))
    out = []
    for f in gj['features']:
        old = f['properties']
        p = rows.pop(old['ma'], None)
        if p is None: print('  Thửa trên bản đồ không còn trong biểu:', old['ma']); continue
        np_ = dict(p)
        keep = KEEP + ([] if bb_path else BB_KEYS)  # không có file biên bản: giữ thông tin biên bản đã nạp
        for k in keep:
            if k in old and not (k in ('tbd',) and old.get('lop') != 'ln'): np_[k] = old[k]
        if old.get('lop') != 'ln': np_['thua'] = int(p['thua_bd'])
        np_['id'] = p['ma']
        out.append({'type': 'Feature', 'properties': np_, 'geometry': f['geometry']})
    json.dump({'type': 'FeatureCollection', 'features': out}, open(path, 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    print(name, len(out), 'thửa')
if rows: print('Thửa trong biểu chưa có ranh trên bản đồ:', list(rows))
