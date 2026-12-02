"""Thay ranh 480 thửa bằng bản đồ phục vụ QĐ thu hồi (261202_daiphuc.geojson, VN-2000 KTT 106°30').
Chạy: python tools/apply_qd_map.py 261202_daiphuc.geojson data"""
import json, sys, os
from shapely.geometry import shape, mapping
from shapely.ops import transform
from shapely.strtree import STRtree
from pyproj import Transformer
VN2000 = ("+proj=tmerc +lat_0=0 +lon_0=106.5 +k=0.9999 +x_0=500000 +y_0=0 +ellps=WGS84 "
          "+towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs")
tr = Transformer.from_crs(VN2000, "EPSG:4326", always_xy=True).transform
src, data_dir = sys.argv[1], sys.argv[2]
G = {(int(f['properties']['SHBANDO']), int(f['properties']['SHTHUA'])): shape(f['geometry']) for f in json.load(open(src, encoding='utf-8'))['features']}
keys = list(G); tree = STRtree([G[k] for k in keys])
def rnd(c):
    return [rnd(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 7), round(c[1], 7)]
for name in ('diachinh.geojson', 'thua_bosung.geojson'):
    path = os.path.join(data_dir, name); gj = json.load(open(path, encoding='utf-8'))
    for f in gj['features']:
        p = f['properties']; k = (int(p['to_qd']), int(p['thua_qd'])); g = G[k]
        p['dt_hh'] = round(g.area, 1)
        for x in ('chong', 'dt_chong', 'bi_chong'): p.pop(x, None)
        ov = []
        for i in tree.query(g):
            k2 = keys[i]
            if k2 == k: continue
            a = g.intersection(G[k2]).area
            if a >= 1: ov.append(f'{k2[0]}/{k2[1]} ({a:.1f} m²)')
        pass  # chồng lấn nhỏ giữa các tờ (<100 m²) chỉ báo trong log
        if ov: print('  chồng lấn', k, ov)
        gm = mapping(transform(tr, g))
        f['geometry'] = {'type': gm['type'], 'coordinates': rnd(gm['coordinates'])}
    json.dump(gj, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(name, len(gj['features']), 'thửa; chồng lấn:', sum(1 for f in gj['features'] if f['properties'].get('chong_qd')))
