# Revisar modelos 3D antes de cargarlos o laminarlos

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Español** · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Comprueba el GLB y abre el ejemplo de Three.js. La moto usa Meshopt y tres mapas. La vista previa se detiene si falta una imagen.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Ejecutar el ejemplo en local

Instala Node.js 20+ o Python 3.10+ y ejecuta los comandos desde la raíz del repositorio.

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

Revisa los bordes abiertos, las aristas no múltiples y las dimensiones. La brida original está cerrada y la versión reducida tiene aberturas.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Compara triángulos, superficies y dimensiones. Si exiges una malla cerrada se descarta la versión abierta.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Compara las siluetas desde tres ángulos. A 512 y 768 píxeles, la coincidencia mínima de la versión ligera es inferior al 99 %.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Comprueba tu modelo

Desde la raíz del proyecto, sustituye `model.glb` por la ruta de tu archivo. El visor permite guardar el informe JSON en tu equipo.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Instrucciones del agente](SKILL.md) · [Resultados medidos](docs/results.md) · [Ejemplo generado con IA](NOTICE.md)
