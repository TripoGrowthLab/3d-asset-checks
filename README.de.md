# 3D-Modelle vor dem Laden und Slicen prüfen

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Deutsch** · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Prüfe das GLB und öffne das Three.js-Beispiel. Der Roller nutzt Meshopt und drei Texturkarten. Bei fehlendem Bild stoppt die Vorschau.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Beispiel lokal ausführen

Installiere Node.js 20+ oder Python 3.10+ und führe die Befehle im Projektverzeichnis aus.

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

Prüfe Randkanten, nicht mannigfaltige Kanten und Maße. Der ursprüngliche Flansch ist geschlossen, die leichtere Version hat offene Kanten.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Vergleiche Dreiecke, Oberfläche und Maße. Die Anforderung eines geschlossenen Netzes schließt die offene Version aus.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Prüfe die Silhouetten aus drei Richtungen. Bei 512 und 768 Pixeln liegt die kleinste Überlappung der leichteren Version unter 99 %.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Eigenes Modell erstellen

Nach der Einrichtung läuft das Beispiel offline. Für ein eigenes Modell kannst du Tripo Studio MCP in einem kompatiblen Agenten nutzen. Kopiere die folgende Anfrage nur, wenn die Verbindung noch fehlt.

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

Melde dich im Browser an und prüfe die Werkzeuge. Bestätige Eingaben und geschätzte Credits vor dem Start eines Cloud-Auftrags. Teile keine Zugangsdaten im Chat.

[Tripo Studio MCP · Einrichtung](https://studio.tripo3d.ai/mcp?utm_source=github&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=asset_checks_readme_v1) · [Anleitung für den Agenten](SKILL.md) · [Messwerte](docs/results.md) · [KI-generiertes Beispiel](NOTICE.md)
