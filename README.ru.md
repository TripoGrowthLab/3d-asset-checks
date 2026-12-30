# Проверка 3D-моделей перед загрузкой и нарезкой

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · **Русский** · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Проверьте GLB и откройте пример Three.js. Скутер использует Meshopt и три карты. При отсутствии изображения просмотр остановится.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Запуск примера на компьютере

Установите Node.js 20+ или Python 3.10+ и выполните команды из корня репозитория.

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

Проверьте граничные и неманифолдные рёбра и размеры. Исходный фланец замкнут, а в упрощённой версии есть разрывы.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Сравните число треугольников, площадь и размеры. Требование замкнутой сетки исключит открытую версию.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Сравните силуэты в трёх проекциях. При разрешениях 512 и 768 пикселей минимальное совпадение для облегчённой модели ниже 99 %.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Как создать свою модель

После установки зависимостей пример работает без интернета. Для создания своей модели используйте Tripo Studio MCP в совместимом агенте. Вставьте запрос ниже, только если подключения ещё нет.

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

Войдите через браузер и проверьте список инструментов. До запуска облачной задачи подтвердите входные данные и оценку расхода кредитов. Не отправляйте данные для входа в чат.

[Tripo Studio MCP · Настройка подключения](https://studio.tripo3d.ai/mcp?utm_source=github&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=asset_checks_readme_v1) · [Инструкция для агента](SKILL.md) · [Результаты замеров](docs/results.md) · [Пример создан с помощью ИИ](NOTICE.md)
