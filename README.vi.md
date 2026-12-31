# Kiểm tra mô hình 3D trước khi tải và cắt lớp

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · **Tiếng Việt** · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Kiểm tra GLB rồi mở ví dụ Three.js. Xe máy dùng Meshopt và ba bản đồ. Trình xem dừng nếu thiếu ảnh.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Chạy ví dụ trên máy

Cài Node.js 20+ hoặc Python 3.10+ và chạy lệnh từ thư mục gốc của kho.

### [GLB · Three.js / React Three Fiber](packages/glb-load-check/README.md)

`glb-load-check --pbr`

```sh
node packages/glb-load-check/bin/cli.js --demo --pbr
cd examples/viewer
npm ci
npm run dev
```

[PBR · 1 → 3](examples/copper/README.md) · [React Three Fiber](examples/viewer/main.jsx) · [GLB JSON](docs/glb-scooter.json)

### [STL · Bambu Studio](packages/print-mesh-check/README.md)

Kiểm tra cạnh hở, cạnh không hợp lệ và kích thước. Mặt bích gốc kín nhưng bản giảm đa giác có khe hở.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

So sánh số tam giác, diện tích và kích thước. Yêu cầu lưới kín để loại bản hở.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

So sánh hình chiếu từ ba hướng. Ở cả 512 và 768 pixel, tỷ lệ trùng khớp thấp nhất của mẫu nhẹ hơn đều dưới 99%.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Kiểm tra mô hình của bạn

Ở thư mục gốc của dự án, thay `model.glb` bằng đường dẫn đến tệp của bạn. Bạn có thể lưu báo cáo JSON vào máy từ trình xem.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Chỉ dẫn cho tác nhân](SKILL.md) · [Kết quả đo](docs/results.md) · [Ví dụ do AI tạo](NOTICE.md)
