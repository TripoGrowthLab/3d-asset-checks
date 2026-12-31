# 読み込み・スライス・軽量化の前に 3D データを検査

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · **日本語** · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

GLB を検査して Three.js のサンプルで表示します。スクーターには Meshopt と 3 種類のマップが必要です。画像が欠けると表示を停止します。

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## サンプルをローカルで実行

必要に応じて Node.js 20 以上または Python 3.10 以上を用意し、リポジトリのルートで実行します。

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

境界辺と非多様体辺を調べ、寸法を確認します。元のフランジは閉じていますが、軽量版には開口があります。

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

三角形数、表面積と寸法の差で比較します。閉じたメッシュを条件にすると軽量版は除外されます。

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

3 方向の輪郭を確認します。512 と 768 ピクセルのどちらでも、軽量版の最小重なり率は 99% 未満です。

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## 手元のモデルを確認する

プロジェクトのルートで `model.glb` を自分のファイルのパスに置き換えて実行します。ビューアから検査結果を JSON 形式で保存できます。

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[エージェント向け手順](SKILL.md) · [測定結果](docs/results.md) · [AI 生成サンプル](NOTICE.md)
