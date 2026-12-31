# Controllare i modelli 3D prima del caricamento e dello slicing

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · **Italiano** · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Controlla il GLB e apri l’esempio Three.js. Lo scooter usa Meshopt e tre mappe. Un’immagine mancante blocca l’anteprima.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Eseguire l’esempio in locale

Installa Node.js 20+ o Python 3.10+ ed esegui i comandi dalla radice del progetto.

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

Controlla i bordi aperti, gli spigoli non manifold e le dimensioni. La flangia originale è chiusa e la versione ridotta presenta aperture.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Confronta triangoli, superficie e dimensioni. Richiedi una mesh chiusa per escludere la versione aperta.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Confronta le sagome da tre direzioni. A 512 e 768 pixel la sovrapposizione minima del modello leggero è inferiore al 99%.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Verifica il tuo modello

Dalla cartella principale del progetto, sostituisci `model.glb` con il percorso del file. Puoi salvare il rapporto JSON in locale dal visualizzatore.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Istruzioni per l’agente](SKILL.md) · [Risultati delle misurazioni](docs/results.md) · [Esempio generato con IA](NOTICE.md)
