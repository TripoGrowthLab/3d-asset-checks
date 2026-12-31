# Sprawdzanie modeli 3D przed wczytaniem i cięciem

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · **Polski** · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Sprawdź GLB i otwórz przykład Three.js. Skuter używa Meshopt i trzech map. Brak obrazu zatrzyma podgląd.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Uruchom przykład lokalnie

Zainstaluj Node.js 20+ lub Python 3.10+ i uruchom polecenia w katalogu głównym repozytorium.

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

Sprawdź otwarte krawędzie, krawędzie nierozmaitościowe i wymiary. Oryginalny kołnierz jest zamknięty, a uproszczony ma szczeliny.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Porównaj liczbę trójkątów, powierzchnię i wymiary. Wymóg zamkniętej siatki wykluczy wersję otwartą.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Porównaj sylwetki z trzech stron. Przy 512 i 768 pikselach minimalna zgodność lżejszego modelu wynosi poniżej 99%.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Sprawdź własny model

W głównym katalogu projektu zastąp `model.glb` ścieżką do swojego pliku. W podglądzie możesz zapisać raport JSON na swoim urządzeniu.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Instrukcje dla agenta](SKILL.md) · [Wyniki pomiarów](docs/results.md) · [Przykład wygenerowany przez AI](NOTICE.md)
