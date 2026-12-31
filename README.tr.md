# 3B modelleri yüklemeden ve dilimlemeden önce denetleyin

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · **Türkçe** · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

GLB dosyasını kontrol edip Three.js örneğini açın. Scooter Meshopt ve üç harita kullanır. Eksik resim önizlemeyi durdurur.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Örneği yerel olarak çalıştırın

Node.js 20+ veya Python 3.10+ kurup komutları depo kökünde çalıştırın.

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

Açık ve manifold olmayan kenarları ve boyutları kontrol edin. Özgün flanş kapalıdır, azaltılmış sürümde açıklıklar vardır.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Üçgen sayısını, alanı ve boyutları karşılaştırın. Kapalı ağ şartı açık sürümü eler.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Siluetleri üç yönden karşılaştırın. Hafif modelin en düşük örtüşme oranı 512 ve 768 pikselde %99’un altında kalır.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Kendi modelinizi kontrol edin

Proje kökünde `model.glb` yerine kendi dosyanızın yolunu yazın. Görüntüleyiciden JSON raporunu cihazınıza kaydedebilirsiniz.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Ajan talimatları](SKILL.md) · [Ölçüm sonuçları](docs/results.md) · [Yapay zekâ ile üretilen örnek](NOTICE.md)
