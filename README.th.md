# ตรวจโมเดล 3 มิติก่อนโหลดและสไลซ์

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · **ไทย**

ตรวจ GLB แล้วเปิดตัวอย่าง Three.js สกูตเตอร์ใช้ Meshopt และมีแผนที่พื้นผิวสามชนิด หากรูปหายการแสดงผลจะหยุด

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## รันตัวอย่างบนเครื่อง

ติดตั้ง Node.js 20+ หรือ Python 3.10+ แล้วรันคำสั่งจากโฟลเดอร์หลักของโครงการ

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

ตรวจขอบเปิด ขอบที่ไม่เป็นแมนิโฟลด์ และขนาด หน้าแปลนต้นฉบับปิดสนิทแต่รุ่นลดโพลิกอนมีช่องเปิด

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

เปรียบเทียบจำนวนสามเหลี่ยม พื้นที่ และขนาด การกำหนดให้เมชปิดสนิทจะตัดรุ่นที่มีช่องเปิดออก

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

ตรวจสอบเงาร่างจากสามทิศทาง ที่ความละเอียด 512 และ 768 พิกเซล แบบจำลองที่เบากว่ามีอัตราการซ้อนทับต่ำสุดไม่ถึง 99%

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## ตรวจสอบโมเดลของคุณ

ในไดเรกทอรีหลักของโปรเจกต์ ให้แทนที่ `model.glb` ด้วยพาธไฟล์ของคุณ คุณสามารถบันทึกรายงาน JSON ลงในเครื่องจากหน้าตัวอย่างได้

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[คำแนะนำสำหรับเอเจนต์](SKILL.md) · [ผลการวัด](docs/results.md) · [ตัวอย่างที่สร้างด้วย AI](NOTICE.md)
