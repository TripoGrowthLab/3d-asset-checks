# 로드, 슬라이싱, 경량화 전에 3D 에셋 검사하기

[English](README.md) · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · **한국어** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

GLB를 검사하고 Three.js 예제를 여세요. 스쿠터는 Meshopt를 사용하고 세 맵이 모두 있습니다. 이미지가 없으면 미리보기가 멈춥니다.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## 로컬에서 예제 실행

필요한 도구에 따라 Node.js 20 이상 또는 Python 3.10 이상을 설치하고 저장소 루트에서 실행하세요.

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

경계 모서리와 비다양체 모서리를 검사한 후 크기를 확인하세요. 원본 플랜지는 닫혀 있지만 경량 버전은 열려 있습니다.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```



[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

삼각형 수와 면적, 치수 변화를 비교하세요. 닫힌 메시만 허용하면 열린 경량 모델은 제외됩니다.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

세 방향의 윤곽을 비교합니다. 512픽셀과 768픽셀 모두 경량 모델의 최소 일치율은 99% 미만입니다.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## 내 모델 검사하기

프로젝트 루트에서 `model.glb`를 실제 파일 경로로 바꿔 실행하세요. 뷰어에서 JSON 보고서를 기기에 저장할 수 있습니다.

```sh
node packages/glb-load-check/bin/cli.js --pbr model.glb
```

[에이전트 지침](SKILL.md) · [측정 결과](docs/results.md) · [AI 생성 예제](NOTICE.md)
