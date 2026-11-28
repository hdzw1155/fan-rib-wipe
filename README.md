# Fan-Rib Wipe

[![CI](https://github.com/hdzw1155/fan-rib-wipe/actions/workflows/ci.yml/badge.svg)](https://github.com/hdzw1155/fan-rib-wipe/actions/workflows/ci.yml)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24632448.svg)](https://doi.org/10.5281/zenodo.24632448)

[English](./README.md) | [简体中文](./README.zh-CN.md)

**Corner-Hinged Rotational Wipe — A Novel Visual Implementation**

*A scroll-driven, corner-pivoted page transition.*

`Fan-Rib Wipe` is an open-source front-end motion component developed through the [WearEars](https://wearears.com) website design process.

It implements a corner-pivoted rotational masking transition, where a rigid visual element sweeps across the viewport to cover and reveal page content. Rather than relying on conventional fades, slides, or diagonal clipping, `Fan-Rib Wipe` uses a corner-anchored rotational movement to create a distinctive spatial transition.

Designed for lightweight integration, zero runtime dependencies, customizable pivot points, and both scroll-driven and imperative animation control.

> **Origin:** [WearEars](https://wearears.com) ([GitHub](https://github.com/hdzw1155/WearEars))  
> **Live Playground:** [fan-rib-wipe.pages.dev](https://fan-rib-wipe.pages.dev)  
> **License:** MIT

## 4-Corner Visual Showcase (with Math X-Ray)

| Top-Left (`cw` · Lacquer Cobalt) | Top-Right (`ccw` · Lacquer Ebony) |
| :---: | :---: |
| ![Top-Left CW](./docs/assets/corner-tl-cw.png) | ![Top-Right CCW](./docs/assets/corner-tr-ccw.png) |
| **Bottom-Right (`cw` · Bad Apple)** | **Bottom-Left (`ccw` · Lacquer Ivory)** |
| ![Bottom-Right CW](./docs/assets/corner-br-cw.png) | ![Bottom-Left CCW](./docs/assets/corner-bl-ccw.png) |

---

## Features

- **All 4 Corner Pivots**: Pin the hinge to `top-left` (`tl`), `top-right` (`tr`), `bottom-right` (`br`), or `bottom-left` (`bl`), or cycle corners across a multi-slide deck.
- **Bidirectional Rotation**: Sweep `cw` (clockwise) or `ccw` (counter-clockwise) from any corner, or use `'auto'` inward horizontal-edge alternation.
- **Dual Drive Modes**:
  - **Scroll-Driven Deck (`FanRibDeck`)**: Sticky viewport stage with tall-slide vertical panning, under-slide subtle depth scaling, and rail dot navigation.
  - **Imperative / Manual (`FanRibWipe`)**: Bind to sliders, buttons, SPA route changes, or timelines via `setProgress(0..1)`, `play()`, and `reverse()`.
- **Aspect-Ratio Invariant Speed**: Uses perimeter arc-length parameterization across `vw + vh` so widescreen `21:9` desktops and `9:16` portrait phones sweep at a consistent visual edge velocity.
- **Customizable Blade Assets**: Built-in sculpted lacquer ribs (`lacquer-ivory`, `lacquer-ebony`, `lacquer-cobalt`, `bad-apple`, `architectural-line`), CSS variable palettes matching page backgrounds, custom inline SVGs, DOM elements, or image URLs.
- **Zero White Bleed**: Uses overscan entry/exit angles (`-4°` → `95°`) and an oversized polygonal clip radius (`max(vw, vh) × 1.65 + 240px`) aligned frame-for-frame with the rotating blade.
- **Accessible by Default**: Respects `prefers-reduced-motion: reduce` cleanly with automatic static/cross-fade fallback.
- **Zero Runtime Dependencies**: Pure TypeScript/Vanilla JS + CSS core, plus thin optional React (`fan-rib-wipe/react`) and Vue (`fan-rib-wipe/vue`) adapters.

---

## Installation

```bash
# Once published to npm:
npm install fan-rib-wipe

# Or install directly from GitHub today:
npm install github:hdzw1155/fan-rib-wipe
```

Import styles once in your entry file:

```ts
import 'fan-rib-wipe/style.css';
```

---

## Quick Start

### 1. Imperative / Manual Progress Mode (`FanRibWipe`)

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

// Trigger full transition
await wipe.play();

// Reverse back
await wipe.reverse();

// Or scrub manually from any slider / gesture / timeline (0..1)
wipe.setProgress(0.42);
```

### 2. Scroll-Driven Sticky Deck (`FanRibDeck`)

```html
<div id="deck">
  <div data-frw-stage>
    <section data-frw-slide><div data-frw-inner>Slide 1</div></section>
    <section data-frw-slide><div data-frw-inner>Slide 2</div></section>
    <section data-frw-slide><div data-frw-inner>Slide 3</div></section>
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

### 3. React Adapter (`fan-rib-wipe/react`)

```tsx
import { useState } from 'react';
import { FanRibWipeView } from 'fan-rib-wipe/react';
import 'fan-rib-wipe/style.css';

export function Demo() {
  const [progress, setProgress] = useState(0);
  return (
    <FanRibWipeView
      corner="top-right"
      direction="ccw"
      blade="lacquer-cobalt"
      progress={progress}
      from={<div>From View</div>}
      to={<div>To View</div>}
    />
  );
}
```

### 4. Vue 3 Adapter (`fan-rib-wipe/vue`)

```ts
import { FanRibWipeView } from 'fan-rib-wipe/vue';
import 'fan-rib-wipe/style.css';
```

### 5. Custom Blade (SVG, Image, or Page-Matched Colors)

```ts
wipe.setBlade({
  imageUrl: '/assets/my-custom-rib.png',
  pivotX: 24,
  pivotY: 19,
  thicknessPx: 38,
});

// Or tint the built-in sculpted lacquer blade to match your incoming section background:
wipe.setBladePalette({
  hi: '#3C5B9E',
  core: '#233B70',
  edge: '#111F3F',
});
```

---

## How the Math Works

1. **Corner Hinge Anchor**: Unlike center-rotated reveals (which expose shifting voids on all four edges) or linear diagonal wipes (whose apparent sweep speed changes dynamically across rectangle corners), pinning the pivot at corner $C \in \{(0,0), (w,0), (w,h), (0,h)\}$ turns two adjacent viewport edges into natural start (`0°`) and end (`90°`) walls.
2. **Minimum Coverage Radius**: At angle $\theta \in (0^\circ, 90^\circ)$, the blade and clipping polygon must extend beyond $\sqrt{w^2 + h^2}$. `Fan-Rib Wipe` uses $r = \max(w, h) \times 1.65 + 240\text{px}$ so the far ray intersection always sits far outside the visible viewport, preventing corner clipping on ultrawide displays.
3. **Triangle-to-Quad Polygon Switching**:
   - When $0^\circ < \theta \le 45^\circ$, the local `(u, v)` clip region inside $[0, r]^2$ is a 3-vertex triangle: $(0,0) \rightarrow (r,0) \rightarrow (r, r \tan\theta)$.
   - When $45^\circ < \theta < 90^\circ$, `r * tan(theta)` would overflow past `r`, so the fourth quadrant vertex locks smoothly to $(r, r)$ and the trailing vertex slides along the far edge: $(0,0) \rightarrow (r,0) \rightarrow (r,r) \rightarrow (r / \tan\theta, r)$. At $\theta = 45^\circ$, both share exact coordinates.
4. **Perimeter Arc-Length Normalization**: On a `21:9` screen, spinning `θ` linearly makes the blade dash vertically along the short side and crawl along the wide horizontal side. Mapping eased progress $s \in [0, 1]$ uniformly over perimeter distance $d = s \cdot (L_{\text{start}} + L_{\text{end}})$ and solving $\theta = \operatorname{atan2}(\dots)$ ensures the visible swept tip glides along the opposite edges at steady perceptual speed on any aspect ratio.
5. **Zero-Bleed Anti-Gap Strategy**: Both incoming clip and blade transform compute from the exact same `thetaDeg` floating-point sample in the same `requestAnimationFrame` tick, while entry/exit overscan (`-4°` to `0°` and `90°` to `95°`) fades the blade cleanly outside the viewport frame.

Read the full derivation and engineering notes in [docs/MATH_AND_DESIGN.md](./docs/MATH_AND_DESIGN.md).

---

## Scope & Naming Note

`Corner-Hinged Rotational Wipe` is the descriptive term we use for this component's geometric implementation developed during the [WearEars](https://wearears.com) website design process. It refers specifically to this open-source implementation and design packaging rather than claiming invention over basic rotational or angular masking techniques in graphics or CSS.

---

## How to cite

If you use **Fan-Rib Wipe** in a website, app, demo, or write-up, credit or cite it via:

**Web / Project Attribution**

```text
This transition is powered by Fan-Rib Wipe (Origin: WearEars)
https://github.com/hdzw1155/fan-rib-wipe
```

**BibTeX** (also available from GitHub's **Cite this repository** button via [`CITATION.cff`](./CITATION.cff))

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

## Browser Support & Testing

`Fan-Rib Wipe` relies purely on standard Web platform primitives (`clip-path: polygon(...)`, `overflow: clip`, `ResizeObserver`, `position: sticky`, and `prefers-reduced-motion`):

| Browser Engine | Required Version | Verification Status |
| --- | --- | --- |
| Chromium (Chrome / Edge / Android Chrome) | 90+ | Verified via headless Chromium (`1440×900` & `390×844`) |
| Firefox | 81+ | Baseline CSS primitive support (community device verification welcome) |
| WebKit (Safari / iOS Safari) | 16+ | Baseline CSS primitive support (`overflow: clip` added in Safari 16) |

---

## Development

```bash
npm install
npm test        # Run geometry invariants & polygon leak unit tests
npm run build   # Build library dist/ + interactive demo demo-dist/
npm run dev     # Run interactive playground locally
```

## License

MIT © WearEars Contributors
