# Vérifier les modèles 3D avant chargement et découpe

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · **Français** · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Vérifiez le GLB puis ouvrez l’exemple Three.js. Le scooter utilise Meshopt et trois textures. Une image manquante bloque l’aperçu.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Lancer l’exemple en local

Installez Node.js 20+ ou Python 3.10+ et exécutez les commandes à la racine du dépôt.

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

Contrôlez les arêtes ouvertes et non-manifold puis les dimensions. La bride d’origine est fermée, la version allégée présente des ouvertures.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Comparez le nombre de triangles, les surfaces et les dimensions. Exigez un maillage fermé pour écarter la version ouverte.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Comparez les silhouettes sous trois angles. À 512 et 768 pixels, le recouvrement minimal du modèle allégé reste inférieur à 99 %.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Vérifier votre modèle

À la racine du projet, remplacez `model.glb` par le chemin de votre fichier. La visionneuse permet d’enregistrer le rapport JSON en local.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Consignes pour l’agent](SKILL.md) · [Résultats mesurés](docs/results.md) · [Exemple généré par IA](NOTICE.md)
