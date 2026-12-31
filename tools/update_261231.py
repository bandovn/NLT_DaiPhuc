"""Nạp phương án chuẩn hóa sau thẩm định ngày 31/12/2026 lên WebGIS.

Vào: 261231_Bieu_PASDD_Dai_Phuc_ChuanHoa.xlsx (sheet TONG_HOP 32 cột, đã tính giá trị công thức;
     cột 20 = QH rừng phòng hộ BVMT hồ Núi Cốc theo QĐ 3467/QĐ-UBND)
     261231_GeoNew.geojson (ranh thửa BĐĐC rà soát, VN-2000 KTT 106°30')
Ra:  data/diachinh.geojson (480 thửa), data/thua_bosung.geojson (rỗng)
Chạy: python tools/update_261231.py 261231_Bieu_PASDD_Dai_Phuc_ChuanHoa.xlsx 261231_GeoNew.geojson data
"""
import json, os, sys
import openpyxl

bieu, geo, data_dir = sys.argv[1:4]
from openpyxl.utils import get_column_letter
HDR = {'stt':'STT','xa':'Xã (cũ)','dt_qd':'Diện tích (m²)'}
ws0 = openpyxl.load_workbook(bieu, data_only=True)['TONG_HOP']
KEYS = ['stt','xa','to','thua','dt_qd','ld_qd','to2','thua2','dt','mld','ten','nhom','dc','ld_ht','chu_the','cos','kdt','golf','ngoai','qhrph','ma_pa',
        'pa_cn','pa_gcn','pa_dtts','pa_kttl','pa_ban','pa_tt','pa_dg','pa_xa','kt','cl','dg']
COL = {k: get_column_letter(i + 1) for i, k in enumerate(KEYS)}  # thứ tự cột sheet TONG_HOP (32 cột)
ws = openpyxl.load_workbook(bieu, data_only=True)['TONG_HOP']
R = {}
for r in range(8, ws.max_row + 1):
    if not isinstance(ws[f'A{r}'].value, int): continue
    x = {k: ws[f'{c}{r}'].value for k, c in COL.items()}
    ma = ('PTAN' if x['xa'] == 'Phúc Tân' else 'PTRIU') + f"-{x['to']}-{x['thua']}"
    R[ma] = x
# ranh thửa mới
from shapely.geometry import shape, mapping
from shapely.ops import transform
from pyproj import Transformer
VN2000 = ("+proj=tmerc +lat_0=0 +lon_0=106.5 +k=0.9999 +x_0=500000 +y_0=0 +ellps=WGS84 "
          "+towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs")
_tr = Transformer.from_crs(VN2000, "EPSG:4326", always_xy=True).transform
def _rnd(c): return [_rnd(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 7), round(c[1], 7)]
GEO = {}
for f in json.load(open(geo, encoding='utf-8'))['features']:
    g = shape(f['geometry']); gm = mapping(transform(_tr, g))
    GEO[(int(f['properties']['SHBANDO']), int(f['properties']['SHTHUA']))] = ({'type': gm['type'], 'coordinates': _rnd(gm['coordinates'])}, round(g.area, 1))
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
    elif m == 'BQLR':
        if (x['ten'] or '').startswith('Trung tâm Cai'): t = '14 thửa BĐĐC đứng tên Trung tâm Cai nghiện nhưng hiện trạng là rừng phòng hộ, có HĐ khoán BVR theo năm của Ban – tổng hợp vào diện tích Ban QLR&BTTN tỉnh quản lý, giữ đất RPH'
        elif chu.startswith('Ban'): t = 'Đất rừng phòng hộ Ban QLR&BTTN tỉnh đang quản lý (QĐ 3467/QĐ-UBND ngày 28/12/2009 xác lập rừng phòng hộ hồ Núi Cốc) – giao Ban quản lý (điểm đ khoản 2 Điều 181 LĐĐ 2024)'
        elif chu.startswith('Hộ') and x['xa'] == 'Phúc Tân' and l != 'RPH': t = ('Hộ gia đình, cá nhân đang sử dụng, thửa nằm trong phạm vi khu rừng phòng hộ, bảo vệ môi trường hồ Núi Cốc (QĐ 3467/QĐ-UBND ngày 28/12/2009) – giao Ban QLR&BTTN tỉnh quản lý trọn thửa (điểm đ khoản 2 Điều 181 LĐĐ 2024); '
                                                                                    'hộ tiếp tục sử dụng, chăm sóc, thu hoạch cây trồng đã đầu tư, Ban ưu tiên ký hợp đồng khoán bảo vệ, phát triển rừng với chính hộ đang sử dụng')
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
        'ten': x['ten'], 'ten_qc': None, 'nhom_chu': x['nhom'], 'dia_chi': x['dc'],
        'loai': x['ld_ht'], 'chu_the': CHU[chu], 'dt': x['dt'], 'ma_pa': x['ma_pa'],
        'pa': pa, 'pa_chinh': max(pa, key=pa.get) if pa else '',
        'doi_tuong': (x['dg'] or '').strip(), 'can_cu': can_cu(x, chu),
        'danh_gia': 'Khớp (BĐĐC rà soát 04/12/2026)' if abs(cl) <= 1 else f"Lệch vượt ngưỡng: BĐĐC {'+' if cl > 0 else '−'}{f1(abs(cl))} m² so với QĐ",
        'b12': 1 if abs(cl) > 1 else 0,
        'qh': QHC[x['xa']] + ('; Điều chỉnh QH tỉnh – QH sân gôn (QĐ 292/QĐ-UBND ngày 09/02/2026)' if golf else ''),
        'md_qh': ('Trong quy hoạch: ' + qtxt + ' – giữ theo hiện trạng đến khi Nhà nước thu hồi thực hiện quy hoạch') if qtxt else 'Ngoài các khu quy hoạch – sử dụng theo hiện trạng',
        'dt_qhc': round(kdt + golf, 1), 'loai_qhc': qtxt, 'dt_kdt': kdt, 'dt_golf': golf, 'dt_cos': cos, 'dt_ngoai': round(x['ngoai'] or 0, 1),
        'dt_qhrph': round(x['qhrph'] or 0, 1),
    })
    for k in ('ten_qc', 'ten_bd', 'nguon_ten'): p.pop(k, None)
    if p['dt_qhrph']:
        p['md_qh'] += f"; trong phạm vi khu rừng phòng hộ, BVMT hồ Núi Cốc (QĐ 3467/QĐ-UBND) {f1(p['dt_qhrph'])} m²"
    geom, a = GEO[(int(x['to2']), int(x['thua2']))]
    p['dt_hh'] = a
    out.append({'type': 'Feature', 'properties': p, 'geometry': geom})
assert not old, old.keys()
out.sort(key=lambda f: f['properties']['tt'])
json.dump({'type': 'FeatureCollection', 'features': out}, open(os.path.join(data_dir, 'diachinh.geojson'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'type': 'FeatureCollection', 'features': []}, open(os.path.join(data_dir, 'thua_bosung.geojson'), 'w', encoding='utf-8'))
tot = sum(f['properties']['dt'] for f in out)
agg = {}
for f in out:
    for k, v in f['properties']['pa'].items(): agg[k] = agg.get(k, 0) + v
print('Ghi', len(out), 'thửa;', round(tot / 1e4, 2), 'ha;', {k: round(v / 1e4, 2) for k, v in agg.items()})
