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



[`inspect_glb_materials` · MCP](docs/mcp.md) · [PBR · 1 → 3](examples/copper/README.md) · [React Three Fiber](examples/viewer/main.jsx) · [GLB JSON](docs/glb-scooter.json)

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

## สร้างโมเดลของคุณเอง

เมื่อติดตั้งเครื่องมือแล้วจะรันตัวอย่างแบบออฟไลน์ได้ หากต้องการสร้างโมเดลใหม่ ให้ใช้ Tripo Studio MCP ในเอเจนต์ที่รองรับ วางคำขอด้านล่างเฉพาะเมื่อยังไม่ได้เชื่อมต่อ

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

เข้าสู่ระบบผ่านเบราว์เซอร์แล้วตรวจสอบรายการเครื่องมือ ยืนยันข้อมูลนำเข้าและจำนวนเครดิตโดยประมาณก่อนเริ่มงานบนคลาวด์ อย่าส่งข้อมูลเข้าสู่ระบบในแชต

[Tripo Studio MCP · วิธีเชื่อมต่อ](https://studio.tripo3d.ai/mcp?utm_source=github&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=asset_checks_readme_v1) · [คำแนะนำสำหรับเอเจนต์](SKILL.md) · [ผลการวัด](docs/results.md) · [ตัวอย่างที่สร้างด้วย AI](NOTICE.md)
