"""Nạp kết quả rà soát toàn diện BĐĐC và phương án hoàn thiện ngày 04/12/2026 lên WebGIS (giữ nguyên ranh thửa).

Vào: 261204_Bieu_PASDD_Dai_Phuc_HoanThien.xlsx (sheet TONG_HOP, 31 cột, đã tính giá trị công thức)
     261204 Bang so lieu Dai Phuc.xlsx (sheet DC — tên chủ thể hiện trên BĐĐC)
     (sheet TONG_HOP 32 cột, có cột tên chủ quy chủ)
Ra:  data/diachinh.geojson (480 thửa — toàn bộ thửa đã có tờ/thửa/DT trên BĐĐC rà soát), data/thua_bosung.geojson (rỗng)
Chạy: python tools/update_261204.py "261204_Bieu_PASDD_Dai_Phuc_HoanThien.xlsx" "261204 Bang so lieu Dai Phuc.xlsx" data
"""
import json, os, sys
import openpyxl

bieu, bangsl, data_dir = sys.argv[1:4]
from openpyxl.utils import get_column_letter
HDR = {'stt':'STT','xa':'Xã (cũ)','dt_qd':'Diện tích (m²)'}
ws0 = openpyxl.load_workbook(bieu, data_only=True)['TONG_HOP']
KEYS = ['stt','xa','to','thua','dt_qd','ld_qd','to2','thua2','dt','mld','ten','ten_qc','dc','ld_ht','chu_the','nguon','cos','kdt','golf','ngoai','ma_pa',
        'pa_cn','pa_gcn','pa_dtts','pa_kttl','pa_ban','pa_tt','pa_dg','pa_xa','kt','cl','dg']
COL = {k: get_column_letter(i + 1) for i, k in enumerate(KEYS)}  # thứ tự cột sheet TONG_HOP (32 cột)
ws = openpyxl.load_workbook(bieu, data_only=True)['TONG_HOP']
R = {}
for r in range(8, ws.max_row + 1):
    if not isinstance(ws[f'A{r}'].value, int): continue
    x = {k: ws[f'{c}{r}'].value for k, c in COL.items()}
    ma = ('PTAN' if x['xa'] == 'Phúc Tân' else 'PTRIU') + f"-{x['to']}-{x['thua']}"
    R[ma] = x
s = openpyxl.load_workbook(bangsl, data_only=True)['DC']
TEN_BD = {}
for r in range(4, s.max_row + 1):
    t, th = s.cell(r, 1).value, s.cell(r, 2).value
    if isinstance(t, (int, float)):
        TEN_BD[(int(t), int(th))] = (s.cell(r, 6).value or '').strip()
print('Biểu:', len(R), 'thửa')

CHU = {'Ban QLR&BTTN tỉnh Thái Nguyên': 'Ban QLR&BTTN tỉnh',
       'Trung tâm Cai nghiện đa chức năng tỉnh Thái Nguyên': 'Trung tâm Cai nghiện ĐCN tỉnh',
       'Hộ gia đình, cá nhân': 'Hộ gia đình, cá nhân',
       'Trung tâm PTQĐ tỉnh (73 ha đã thu hồi)': 'Trung tâm PTQĐ tỉnh (73 ha đã thu hồi)'}
PAK = {'pa_gcn': 'gcn', 'pa_kttl': 'ho', 'pa_ban': 'bqlr', 'pa_tt': 'ca', 'pa_dg': 'kdt', 'pa_xa': 'xa'}
QHC = {'Phúc Tân': 'QHC TP Phổ Yên (QĐ 1454/QĐ-UBND ngày 16/5/2025)', 'Phúc Trìu': 'Điều chỉnh QHC TP Thái Nguyên đến 2035 (QĐ 2486/QĐ-TTg ngày 20/12/2016)'}
f1 = lambda v: f'{v:,.1f}'.replace(',', '#').replace('.', ',').replace('#', '.')

def can_cu(x, chu):
    m, l = x['ma_pa'], x['ld_ht']
    if m == 'GCN':
        t = 'Hộ gia đình, cá nhân đã sử dụng đất ổn định từ trước, không có HĐ giao khoán đất, không có giấy tờ về QSDĐ – xem xét cấp GCN (khoản 4 Điều 26 NĐ 101/2024; Điều 138 LĐĐ 2024)'
        if l == 'ONT': t += '; phần đất ở xét theo hạn mức, thực hiện nghĩa vụ tài chính theo NĐ 103/2024'
        if (x['nguon'] or '').startswith('Chưa quy chủ'): t += '; thửa chưa quy chủ đầy đủ – UBND xã xác minh, công khai người sử dụng trước khi cấp GCN'
    elif m == 'BQLR':
        if (x['ten'] or '').startswith('Trung tâm Cai'): t = '14 thửa BĐĐC đứng tên Trung tâm Cai nghiện nhưng hiện trạng là rừng phòng hộ, có HĐ khoán BVR theo năm của Ban – tổng hợp vào diện tích Ban QLR&BTTN tỉnh quản lý, giữ đất RPH'
        elif chu.startswith('Ban'): t = 'Đất rừng phòng hộ Ban QLR&BTTN tỉnh đang quản lý (QĐ 3467/QĐ-UBND ngày 28/12/2009 xác lập rừng phòng hộ hồ Núi Cốc) – giao Ban quản lý (điểm đ khoản 2 Điều 181 LĐĐ 2024)'
        else: t = 'Đất RPH – hộ chỉ nhận khoán chăm sóc, bảo vệ rừng theo năm; giao Ban QLR&BTTN tỉnh quản lý, Ban tiếp tục khoán BVR cho hộ'
    elif m == 'TTCN':
        t = 'Khuôn viên có cơ sở, công trình Trung tâm Cai nghiện ĐCN tỉnh (giao đất tại QĐ 2200/QĐ-UB ngày 04/9/1997, QĐ 1855/QĐ-UBND ngày 13/9/2007) – ' + ('giữ đất TSC' if l == 'TSC' else 'đất rừng phòng hộ') + ', không chuyển đất an ninh; giao Trung tâm quản lý, sử dụng'
    elif m == 'DG':
        t = 'Thuộc khoảng 73 ha đã thu hồi, GPMB tạo quỹ đất sạch – giao Trung tâm PTQĐ tỉnh quản lý, đấu giá QSDĐ thực hiện dự án KĐT hỗn hợp, DV du lịch Hồ Núi Cốc'
    else:
        t = 'Giao UBND xã quản lý (điểm e khoản 2 Điều 181 LĐĐ 2024)'
    if (x['pa_kttl'] or 0) > 0: t += f"; phần dưới cao trình 48,25 ({f1(x['pa_kttl'])} m²) giao Cty TNHH MTV KTTL Thái Nguyên"
    return t

old = {}
for name in ('diachinh.geojson', 'thua_bosung.geojson'):
    for f in json.load(open(os.path.join(data_dir, name), encoding='utf-8'))['features']:
        old[f['properties']['ma']] = f
DROP = ['pa_ct', 'chong', 'dt_chong', 'bi_chong', 'dt_bdln', 'ht_bdln', 'loai_bdln', 'dt_sd', 'ma_qh2030', 'dt_rph', 'b12']
out = []
for ma, x in R.items():
    f = old.pop(ma)
    p = {k: v for k, v in f['properties'].items() if k not in DROP}
    chu = x['chu_the']
    cl = round((x['dt'] or 0) - (x['dt_qd'] or 0), 1)
    pa = {PAK[k]: round(x[k], 1) for k in PAK if (x[k] or 0) > 0.05}
    kdt, golf, cos = round(x['kdt'] or 0, 1), round(x['golf'] or 0, 1), round(x['cos'] or 0, 1)
    qtxt = '; '.join(t for t in [f'QH KĐT hỗn hợp, TMDV, du lịch Hồ Núi Cốc {f1(kdt)} m²' if kdt else '', f'QH sân gôn {f1(golf)} m²' if golf else ''] if t)
    p.update({
        'lop': 'dc', 'tbd': int(x['to2']), 'thua_bd': int(x['thua2']), 'thua': int(x['thua2']), 'dt_bd': x['dt'], 'loai_bd': x['mld'],
        'ten': x['ten'], 'ten_qc': x['ten_qc'], 'ten_bd': TEN_BD.get((int(x['to']), int(x['thua'])), ''), 'nguon_ten': x['nguon'], 'dia_chi': x['dc'],
        'loai': x['ld_ht'], 'chu_the': CHU[chu], 'dt': x['dt'], 'ma_pa': x['ma_pa'],
        'pa': pa, 'pa_chinh': max(pa, key=pa.get) if pa else '',
        'doi_tuong': (x['dg'] or '').strip(), 'can_cu': can_cu(x, chu),
        'danh_gia': 'Khớp (BĐĐC rà soát 04/12/2026)' if abs(cl) <= 1 else f"Lệch vượt ngưỡng: BĐĐC {'+' if cl > 0 else '−'}{f1(abs(cl))} m² so với QĐ",
        'b12': 1 if abs(cl) > 1 else 0,
        'qh': QHC[x['xa']] + ('; Điều chỉnh QH tỉnh – QH sân gôn (QĐ 292/QĐ-UBND ngày 09/02/2026)' if golf else ''),
        'md_qh': ('Trong quy hoạch: ' + qtxt + ' – giữ theo hiện trạng đến khi Nhà nước thu hồi thực hiện quy hoạch') if qtxt else 'Ngoài các khu quy hoạch – sử dụng theo hiện trạng',
        'dt_qhc': round(kdt + golf, 1), 'loai_qhc': qtxt, 'dt_kdt': kdt, 'dt_golf': golf, 'dt_cos': cos, 'dt_ngoai': round(x['ngoai'] or 0, 1),
    })
    if p['ten_bd'] == p['ten']: p.pop('ten_bd')
    out.append({'type': 'Feature', 'properties': p, 'geometry': f['geometry']})
assert not old, old.keys()
out.sort(key=lambda f: f['properties']['tt'])
json.dump({'type': 'FeatureCollection', 'features': out}, open(os.path.join(data_dir, 'diachinh.geojson'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'type': 'FeatureCollection', 'features': []}, open(os.path.join(data_dir, 'thua_bosung.geojson'), 'w', encoding='utf-8'))
tot = sum(f['properties']['dt'] for f in out)
agg = {}
for f in out:
    for k, v in f['properties']['pa'].items(): agg[k] = agg.get(k, 0) + v
print('Ghi', len(out), 'thửa;', round(tot / 1e4, 2), 'ha;', {k: round(v / 1e4, 2) for k, v in agg.items()})
