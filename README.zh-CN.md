# Fan-Rib Wipe

[![CI](https://github.com/hdzw1155/fan-rib-wipe/actions/workflows/ci.yml/badge.svg)](https://github.com/hdzw1155/fan-rib-wipe/actions/workflows/ci.yml)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24632448.svg)](https://doi.org/10.5281/zenodo.24632448)

[English](./README.md) | [简体中文](./README.zh-CN.md)

**Corner-Hinged Rotational Wipe —— 角点折扇旋转擦除的全新视觉实现**

*由视口四角铰链驱动的刚性扇骨页面转场组件。*

`Fan-Rib Wipe` 是我们在设计制作 [WearEars](https://wearears.com) 官网过程中抽离并开源的前端页面转场组件。

它实现了一种**角点铰接旋转遮罩转场（Corner-Hinged Rotational Wipe）**：由视口四个角点之一作为固定旋转支轴，一把刚性扇骨划过视口边缘，顺滑遮盖旧页面并揭开新页面。相比传统淡入淡出、推拉滑动或普通斜角裁切，角点旋转运动把转场收敛在单个90°象限内，兼顾极简工程架构与鲜明空间质感。

组件零运行时依赖，支持四角自由指定、顺/逆时针双向旋转、周长速度归一化、滚动驱动与手动API双模式控制，并提供React与Vue适配层。

> **出处：** [WearEars](https://wearears.com)（[GitHub](https://github.com/hdzw1155/WearEars)）  
> **在线交互实验室（含中文版）：** [fan-rib-wipe.pages.dev](https://fan-rib-wipe.pages.dev)  
> **开源协议：** MIT

---

## 四角效果实拍（开启数学X光透视）

| 左上角（`cw` · 钴蓝漆面） | 右上角（`ccw` · 玄墨漆面） |
| :---: | :---: |
| ![左上角顺时针](./docs/assets/corner-tl-cw.png) | ![右上角逆时针](./docs/assets/corner-tr-ccw.png) |
| **右下角（`cw` · Bad Apple）** | **左下角（`ccw` · 象牙纸白）** |
| ![右下角顺时针](./docs/assets/corner-br-cw.png) | ![左下角逆时针](./docs/assets/corner-bl-ccw.png) |

---

## 核心特性

- **四角支点自由选择**：可固定于`top-left`（`tl`）、`top-right`（`tr`）、`bottom-right`（`br`）或`bottom-left`（`bl`），也支持在多屏滚动中按序列接力切换角点。
- **顺/逆时针双向旋转**：任意角点均支持`cw`（顺时针）与`ccw`（逆时针），亦可开启`'auto'`自动从水平边向内交错旋转。
- **滚动与手动双驱动模式**：
  - **滚动驱动舞台（`FanRibDeck`）**：粘性吸顶视口，内置长屏竖向平移动画、底层微缩放景深与右侧导航刻度条。
  - **手动/API驱动（`FanRibWipe`）**：支持通过`setProgress(0..1)`、`play()`、`reverse()`直接接入滑块、路由切换或手势时间轴。
- **跨屏比速度归一**：按对侧周长`vw + vh`映射弧长进度并反解转角，确保`21:9`带鱼屏与`9:16`手机竖屏边缘扫过速度均匀不忽快忽慢。
- **可定制扇骨资产**：内置5套零外链SVG/CSS预设（`lacquer-ivory`、`lacquer-ebony`、`lacquer-cobalt`、`bad-apple`、`architectural-line`），支持随页面配色同步或传入自定义SVG、DOM节点与图片URL。
- **零露白保障**：引入`-4°..95°`过扫描进出场缓冲与`max(vw, vh) × 1.65 + 240px`包络半径，在同一帧内同步计算`clip-path`与`transform`。
- **无障碍优先**：尊重`prefers-reduced-motion: reduce`，开启减少动态效果后自动降级为清晰可读的静态/淡入展示。
- **零运行时依赖**：纯TypeScript + CSS核心，附带轻量可选的React（`fan-rib-wipe/react`）与Vue 3（`fan-rib-wipe/vue`）适配封装。

---

## 安装

```bash
# 发布至 npm 后：
npm install fan-rib-wipe

# 也可现在直接从 GitHub 仓库安装：
npm install github:hdzw1155/fan-rib-wipe
```

在项目入口引入一次基础样式：

```ts
import 'fan-rib-wipe/style.css';
```

---

## 快速上手

### 1. 手动/API驱动（`FanRibWipe`）

```ts
import { FanRibWipe } from 'fan-rib-wipe';
import 'fan-rib-wipe/style.css';

const wipe = new FanRibWipe({
  container: document.querySelector('#stage')!,
  fromElement: document.querySelector('#page-a')!,
  toElement: document.querySelector('#page-b')!,
  corner: 'top-left',     // 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left' | 'tl' | 'tr' | 'br' | 'bl'
  direction: 'cw',        // 'cw' | 'ccw'
  blade: 'lacquer-ivory', // 'lacquer-ivory' | 'lacquer-ebony' | 'lacquer-cobalt' | 'bad-apple' | 'architectural-line' | 'none' | CustomBladeConfig
  durationMs: 850,
});

// 播放完整切换动画
await wipe.play();

// 倒放退回
await wipe.reverse();

// 或由滑块/手势实时控制进度（0..1）
wipe.setProgress(0.42);
```

### 2. 滚动驱动多屏舞台（`FanRibDeck`）

```html
<div id="deck">
  <div data-frw-stage>
    <section data-frw-slide><div data-frw-inner>第01屏</div></section>
    <section data-frw-slide><div data-frw-inner>第02屏</div></section>
    <section data-frw-slide><div data-frw-inner>第03屏</div></section>
    <div data-frw-rail></div>
  </div>
  <div data-frw-spacer></div>
</div>
```

```ts
import { FanRibDeck } from 'fan-rib-wipe';
import 'fan-rib-wipe/style.css';

const deck = new FanRibDeck({
  root: document.querySelector('#deck')!,
  cornerSequence: ['top-left', 'top-right', 'bottom-right', 'bottom-left'],
  directionMode: 'auto',
  slideConfigs: {
    1: { blade: 'lacquer-ebony' },
    2: { blade: 'lacquer-cobalt' },
  },
});
```

### 3. React / Vue 适配层

```tsx
import { FanRibWipeView } from 'fan-rib-wipe/react';
// 或 Vue 3: import { FanRibWipeView } from 'fan-rib-wipe/vue';
import 'fan-rib-wipe/style.css';
```

### 4. 自定义扇骨与随页面配色同步

```ts
wipe.setBlade({
  imageUrl: '/assets/my-custom-rib.png',
  pivotX: 24,
  pivotY: 19,
  thicknessPx: 38,
});

// 或调整内置漆面扇骨的渐变与阴影色板以贴合当前页面底色
wipe.setBladePalette({
  hi: '#3C5B9E',
  core: '#233B70',
  edge: '#111F3F',
});
```

---

## 命名与开源定位说明

`Corner-Hinged Rotational Wipe` 是我们在 [WearEars](https://wearears.com) 官网设计过程中为该组件几何实现拟定的描述性名称，用于标识这一具体开源实现与视觉包装，并不宣称发明了图形学或CSS中的旋转擦除基础原理。

完整数学公式与五项工程推导详见：[docs/MATH_AND_DESIGN.md](./docs/MATH_AND_DESIGN.md) 与社区发布稿 [docs/COMMUNITY_LAUNCH.md](./docs/COMMUNITY_LAUNCH.md)。

## 如何引用（How to cite）

如果你在网站、项目、演示或技术文章中使用了 **Fan-Rib Wipe**，欢迎按下面任意一种方式署名或引用：

**项目/页面署名**

```text
This transition is powered by Fan-Rib Wipe (Origin: WearEars)
https://github.com/hdzw1155/fan-rib-wipe
```

**BibTeX 引用**（亦可直接点击 GitHub 仓库右侧 **Cite this repository** 一键生成 APA/BibTeX，元数据见 [`CITATION.cff`](./CITATION.cff)）

```bibtex
@software{WearEars_FanRibWipe_2026,
  author  = {{WearEars Contributors}},
  title   = {{Fan-Rib Wipe: Corner-Hinged Rotational Wipe}},
  version = {0.1.2},
  year    = {2026},
  doi     = {10.5281/zenodo.24632448},
  url     = {https://doi.org/10.5281/zenodo.24632448},
  license = {MIT}
}
```

---

## 浏览器兼容性说明

`Fan-Rib Wipe` 仅使用浏览器原生标准特性（`clip-path: polygon(...)`、`overflow: clip`、`ResizeObserver`、`position: sticky` 与 `prefers-reduced-motion`）：

| 浏览器内核 | 最低要求版本 | 当前验证状态 |
| --- | --- | --- |
| Chromium（Chrome / Edge / Android Chrome） | 90+ | 已通过无头 Chromium 双尺寸实测（`1440×900` 与 `390×844`） |
| Firefox | 81+ | 原生 CSS 特性理论兼容（欢迎真机补充反馈） |
| WebKit（Safari / iOS Safari） | 16+ | 原生 CSS 特性理论兼容（Safari 16 起完整支持 `overflow: clip`） |

---

## 本地开发与测试

```bash
npm install
npm test        # 运行几何不变量与防露白单测
npm run build   # 构建组件库 dist/ 与在线演示 demo-dist/
npm run dev     # 启动本地交互实验室
```

## 开源协议

MIT © WearEars Contributors
