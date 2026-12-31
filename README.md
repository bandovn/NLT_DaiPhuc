# WebGIS Phương án sử dụng đất — xã Đại Phúc

Phương án sử dụng đất do Công ty Lâm nghiệp Thái Nguyên trả ra (480 thửa – 1.114,44 ha theo phụ lục QĐ thu hồi, 1.083,38 ha theo BĐĐC rà soát, phương án chuẩn hóa sau thẩm định 31/12/2026; ranh thửa theo BĐĐC rà soát (261231_GeoNew); QĐ 2199/QĐ-UBND ngày 20/9/2024 và QĐ 3073/QĐ-UBND ngày 05/12/2024).
UBND xã Đại Phúc, tỉnh Thái Nguyên — Cơ quan tổ chức lập: **Phòng Xây dựng, Nông nghiệp và Môi trường**.
Đơn vị xây dựng: Công ty Cổ phần Công nghệ Tài nguyên - Môi trường Hà Nội — ĐT 035.293 7823.

## Cấu trúc
```
index.html, app.js, style.css   Giao diện và chức năng
slides.js                       Tab Trình bày: slide báo cáo UBND xã (số liệu tính từ data/)
data/diachinh.geojson           480 thửa (đã có tờ/thửa/DT trên BĐĐC rà soát, ranh cập nhật 31/12/2026)
data/thua_bosung.geojson        rỗng (giữ để tương thích)
tools/update_261231.py          Nạp biểu phương án chuẩn hóa 31/12/2026 + ranh thửa 261231_GeoNew
tools/update_261204.py          (cũ) Nạp BĐĐC rà soát + biểu phương án hoàn thiện 04/12/2026
tools/update_data.py           Cập nhật thuộc tính từ bộ biểu mẫu 78 cột (bản cũ)
tools/build_data.py             Dựng lại hình học khi ranh thửa thay đổi
```

## Đưa lên GitHub Pages
1. Tạo repo Public, upload toàn bộ nội dung thư mục này (giữ thư mục `data/` có đủ 2 file).
2. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.

## Cập nhật dữ liệu
**Bản hiện hành (31/12/2026)** — thay thuộc tính và ranh thửa:
```
python tools/update_261231.py 261231_Bieu_PASDD_Dai_Phuc_ChuanHoa.xlsx 261231_GeoNew.geojson data
```
Sau mỗi lần cập nhật đổi `DATA_VER` trong `app.js`.

**Cập nhật số liệu rà soát, phương án (thường dùng)** — giữ nguyên ranh thửa trong `data/`, chỉ thay thuộc tính:
```
pip install openpyxl
python tools/update_data.py "2_Bieu_PASDD_Dai_Phuc(26.11.2026).xlsx" "261126. Danh sach thua dat kem Bien ban.xlsx" data
```
Đọc sheet `TONG_HOP` (mẫu 78 cột): diện tích theo từng hướng xử lý của phương án; mục 2 *Xem xét cấp GCN cho hộ gia đình, cá nhân đang sử dụng đất ổn định*
cộng cột 37 và cột 39 (chi tiết lưu ở `pa_ct`); file danh sách kèm biên bản bổ sung *tình trạng quản lý, sử dụng* và hồ sơ Công ty cung cấp.

**Khi ranh thửa thay đổi** (đo đạc 8 thửa, chỉnh BĐĐC): chạy `tools/build_data.py` để dựng lại hình học
(xem hướng dẫn trong file), sau đó chạy tiếp `tools/update_data.py` như trên để nạp thuộc tính mới.

## Chế độ xem
- **🌿 Hiện trạng**: tô màu theo loại đất, chủ thể, tình trạng quản lý sử dụng của Công ty, hợp đồng khoán.
- **📐 Phương án**: tô màu theo hướng xử lý chính (diện tích lớn nhất) hoặc theo thửa xã đề nghị điều chỉnh.
- Khung *Thống kê theo bộ lọc* tính lại diện tích theo các lựa chọn đang lọc; khung chi tiết thửa so sánh Hiện trạng ➜ Phương án.

Nếu lớp thửa lệch nền ảnh, chỉnh hằng `OFFSET` ở đầu `app.js`.
