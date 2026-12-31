# Periksa model 3D sebelum memuat atau mengiris

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · **Bahasa Indonesia** · [ไทย](README.th.md)

Periksa GLB dan buka contoh Three.js. Skuter memakai Meshopt dan tiga peta tekstur. Pratinjau berhenti jika gambar hilang.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Jalankan contoh di komputer

Pasang Node.js 20+ atau Python 3.10+ dan jalankan perintah di akar repositori.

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

Periksa tepi terbuka, tepi nonmanifold, dan dimensi. Flensa asli tertutup tetapi versi ringan memiliki celah.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Bandingkan segitiga, luas, dan dimensi. Syarat mesh tertutup menolak versi terbuka.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Periksa siluet dari tiga arah. Pada resolusi 512 dan 768 piksel, tingkat tumpang tindih minimum model ringan di bawah 99%.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Periksa model Anda

Di direktori utama proyek, ganti `model.glb` dengan jalur berkas Anda. Anda bisa menyimpan laporan JSON secara lokal dari penampil.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Petunjuk untuk agen](SKILL.md) · [Hasil pengukuran](docs/results.md) · [Contoh buatan AI](NOTICE.md)
