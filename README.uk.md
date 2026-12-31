# Перевірка 3D-моделей перед завантаженням і нарізанням

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · **Українська** · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Перевірте GLB й відкрийте приклад Three.js. Скутер використовує Meshopt і три карти. Якщо зображення немає, перегляд зупиняється.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Запуск прикладу на комп’ютері

Установіть Node.js 20+ або Python 3.10+ та виконайте команди з кореня репозиторію.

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

Перевірте граничні й неманіфолдні ребра та розміри. Початковий фланець замкнений, а спрощений варіант має розриви.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Порівняйте кількість трикутників, площу й розміри. Вимога замкненої сітки відкине відкритий варіант.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Порівняйте силуети в трьох проєкціях. За роздільної здатності 512 і 768 пікселів мінімальний збіг полегшеної моделі нижчий за 99 %.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Перевірка власної моделі

У корені проєкту замініть `model.glb` на шлях до свого файлу. У вікні перегляду можна зберегти звіт JSON на пристрої.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Вказівки для агента](SKILL.md) · [Результати вимірювань](docs/results.md) · [Приклад створено за допомогою ШІ](NOTICE.md)
