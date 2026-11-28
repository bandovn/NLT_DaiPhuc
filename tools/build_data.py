"""Dựng dữ liệu WebGIS Đại Phúc từ:
  - dc_daiphuc.geojson          : bản đồ địa chính chính quy (VN-2000 KTT 106°30')
  - 8_Thua_khong_Co_BDDC.geojson: 8 thửa lấy từ bản đồ lâm nghiệp Cty LN Thái Nguyên bàn giao
  - Bieu_PASDD_Dai_Phuc.xlsx    : sheet TONG_HOP (480 thửa theo QĐ thu hồi) — danh sách gốc
Ra: data/diachinh.geojson (472 thửa BĐĐC), data/thua_bosung.geojson (8 thửa), WGS-84.
Chạy: python build_data.py dc.geojson 8thua.geojson bieu.xlsx ../data
"""
import json, sys, os
import openpyxl
from shapely.geometry import shape, mapping, Polygon, MultiPolygon
from shapely.strtree import STRtree
from shapely.ops import transform
from pyproj import Transformer

dc_path, t8_path, xlsx_path, out_dir = sys.argv[1:5]
VN2000 = ("+proj=tmerc +lat_0=0 +lon_0=106.5 +k=0.9999 +x_0=500000 +y_0=0 +ellps=WGS84 "
          "+towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs")
tr = Transformer.from_crs(VN2000, "EPSG:4326", always_xy=True)

def num(v):
    try: return float(v)
    except (TypeError, ValueError): return None

# ---- Biểu TONG_HOP ----
wb = openpyxl.load_workbook(xlsx_path, data_only=True)
ws = wb['TONG_HOP']
FIELDS = {  # cột (1-based) -> khóa
    2:'ma', 3:'xa_cu', 4:'qd', 5:'stt_qd', 6:'to_qd', 7:'thua_qd', 8:'dt_qd', 9:'loai_qd', 10:'nam_bd',
    11:'tbd', 12:'thua_bd', 13:'dt_bd', 14:'loai_bd', 15:'ten', 16:'dia_chi', 17:'tg_sd', 18:'loai',
    19:'thuong_tru', 20:'cong_trinh', 21:'giay_to', 22:'dt_vp', 23:'tranh_chap', 24:'qh', 25:'md_qh',
    26:'dt_rph', 27:'ht_rung', 28:'cay', 29:'von', 30:'hd_khoan', 31:'tt_khoan', 32:'ranh_3lr',
    33:'pa1', 34:'pa2', 35:'pa3', 36:'pa4', 37:'pa5', 38:'ghi_chu', 39:'loai_pa', 40:'nhom',
    41:'chu_the', 42:'dt_sd', 43:'thon', 44:'dt_qhc', 46:'danh_gia', 51:'b12'}
rows = []
for r in range(8, ws.max_row + 1):
    if not isinstance(ws.cell(r, 1).value, (int, float)): continue
    p = {}
    for c, k in FIELDS.items():
        v = ws.cell(r, c).value
        if v is None or v == '': continue
        if isinstance(v, float) and v.is_integer(): v = int(v)
        p[k] = v
    p['tt'] = int(ws.cell(r, 1).value)
    rows.append(p)
print('Biểu:', len(rows), 'thửa', round(sum(p['dt_qd'] for p in rows), 1), 'm²')

# ---- Hình học ----
def fix_holes(g):
    """Phần nằm trọn trong phần khác của cùng thửa -> lỗ."""
    parts = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    outers = [x for x in parts if not any(y is not x and y.buffer(0.01).contains(x) for y in parts)]
    inners = [x for x in parts if not any(x is o for o in outers)]
    out = []
    for o in outers:
        holes = [i.exterior.coords for i in inners if o.buffer(0.01).contains(i)]
        out.append(Polygon(o.exterior.coords, [r.coords for r in o.interiors] + holes))
    return MultiPolygon(out)

def rnd(c):
    return [round(c[0], 7), round(c[1], 7)] if isinstance(c[0], (int, float)) else [rnd(x) for x in c]

def to_wgs(g):
    w = transform(tr.transform, g)
    m = mapping(w)
    return {'type': m['type'], 'coordinates': rnd(m['coordinates'])}

dc = json.load(open(dc_path, encoding='utf-8'))['features']
t8 = json.load(open(t8_path, encoding='utf-8'))['features']
dc_geo = [fix_holes(shape(f['geometry'])) for f in dc]
dc_key = {}
for i, f in enumerate(dc):
    k = (int(float(f['properties']['SHBANDO'])), int(float(f['properties']['SHTHUA'])))
    dc_key.setdefault(k, []).append(i)
tree = STRtree(dc_geo)

def finish(p, g, layer):
    p['dt'] = p.get('dt_qd') or 0
    p['dt_hh'] = round(g.area, 1)
    try: p['nhom'] = int(p.get('nhom'))
    except (TypeError, ValueError): p['nhom'] = 0
    p['lop'] = layer
    p['id'] = p['ma']
    if 'tbd' in p: p['tbd'] = int(p['tbd'])
    return p

feat_dc, feat_8, miss = [], [], []
t8_by = {(int(f['properties']['Sh_Tobd']), int(f['properties']['Sh_thuadat'])): f for f in t8}
for p in rows:
    k_qd = (int(p['to_qd']), int(p['thua_qd']))
    if isinstance(p.get('thua_bd'), (int, float)):
        k = (int(p['tbd']), int(p['thua_bd']))
        idx = dc_key.get(k, [])
        if not idx: miss.append(p['ma']); continue
        if len(idx) > 1:  # trùng số thửa trên BĐĐC: chọn thửa có DT gần nhất với cột (13)
            idx = sorted(idx, key=lambda i: abs((dc[i]['properties']['DIENTICH'] or 0) - (num(p.get('dt_bd')) or 0)))
            print('  Trùng số thửa BĐĐC', k, '-> chọn DT', dc[idx[0]]['properties']['DIENTICH'])
        g = dc_geo[idx[0]]
        p['thua'] = int(p['thua_bd'])
        p['ten_bd'] = dc[idx[0]]['properties'].get('TENCHU') or ''
        feat_dc.append({'type': 'Feature', 'properties': finish(p, g, 'dc'), 'geometry': to_wgs(g)})
    else:
        f = t8_by.get(k_qd)
        if not f: miss.append(p['ma']); continue
        g = fix_holes(shape(f['geometry']))
        p['tbd'] = int(p['to_qd']); p['thua'] = int(p['thua_qd'])
        p['dt_bdln'] = f['properties'].get('Dtich_thua')
        p['ht_bdln'] = f['properties'].get('Hientrang_')
        p['loai_bdln'] = f['properties'].get('Kyhieu_mad')
        # chồng lấn với BĐĐC (toàn bộ BĐĐC, kể cả thửa ngoài danh sách)
        ov = []
        for i in tree.query(g):
            a = g.intersection(dc_geo[i]).area
            if a > 1:
                q = dc[i]['properties']
                ov.append({'to': int(q['SHBANDO']), 'thua': int(q['SHTHUA']), 'loai': q['KHLOAIDAT'],
                           'dt': round(a, 1), 'ten': q.get('TENCHU') or ''})
        ov.sort(key=lambda x: -x['dt'])
        p['chong'] = ov
        p['dt_chong'] = round(sum(x['dt'] for x in ov), 1)
        feat_8.append({'type': 'Feature', 'properties': finish(p, g, 'ln'), 'geometry': to_wgs(g)})

# đánh dấu thửa BĐĐC bị 8 thửa chồng lên
covered = {}
for f in feat_8:
    for o in f['properties']['chong']:
        covered.setdefault((o['to'], o['thua']), []).append(f"{f['properties']['tbd']}/{f['properties']['thua']}")
for f in feat_dc:
    p = f['properties']; k = (p['tbd'], p['thua'])
    if k in covered: p['bi_chong'] = covered[k]

os.makedirs(out_dir, exist_ok=True)
for name, fs in (('diachinh.geojson', feat_dc), ('thua_bosung.geojson', feat_8)):
    json.dump({'type': 'FeatureCollection', 'features': fs}, open(os.path.join(out_dir, name), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
print('BĐĐC:', len(feat_dc), '| 8 thửa:', len(feat_8), '| không tìm thấy:', miss)
print('Tổng DT QĐ:', round(sum(f['properties']['dt'] for f in feat_dc + feat_8), 1))
for f in feat_8:
    p = f['properties']
    print(' ', p['ma'], p['dt_hh'], 'chồng', p['dt_chong'], [(o['to'], o['thua'], o['dt']) for o in p['chong']])
print('Thửa BĐĐC bị chồng:', covered)
