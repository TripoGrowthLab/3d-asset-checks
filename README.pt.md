# Verificar modelos 3D antes de carregar ou fatiar

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · **Português** · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

Verifique o GLB e abra o exemplo do Three.js. A moto usa Meshopt e três mapas. A prévia para se faltar uma imagem.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Executar o exemplo localmente

Instale Node.js 20+ ou Python 3.10+ e execute os comandos na raiz do repositório.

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

Confira bordas abertas, arestas não manifold e dimensões. O flange original é fechado e a versão reduzida tem aberturas.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Compare triângulos, área e dimensões. A opção de malha fechada exclui a versão aberta.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Compare as silhuetas em três direções. Em 512 e 768 pixels, a sobreposição mínima da versão leve fica abaixo de 99%.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Verifique seu modelo

Na raiz do projeto, substitua `model.glb` pelo caminho do seu arquivo. O visualizador permite salvar o relatório JSON no seu dispositivo.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[Instruções para o agente](SKILL.md) · [Resultados medidos](docs/results.md) · [Exemplo gerado por IA](NOTICE.md)
