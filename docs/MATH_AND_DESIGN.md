# Architecture, Geometry & Engineering Derivation

This document breaks down the five core geometric and performance questions behind **Fan-Rib Wipe** (`Corner-Hinged Rotational Wipe`).

---

## 1. Why Anchor Rotation at a Corner?

If you rotate a rectangular mask around the **viewport center** `(w/2, h/2)`, the edge intersects four moving sides simultaneously—leaving triangular gaps that are visually noisy and hard to pair with a physical object.

By anchoring the pivot directly on one of the four viewport vertices:

- `(0, 0)` — `top-left`
- `(w, 0)` — `top-right`
- `(w, h)` — `bottom-right`
- `(0, h)` — `bottom-left`

Two edges of the viewport automatically become stationary walls at $\theta = 0^\circ$ and $\theta = 90^\circ$. The transition travels through **strictly one quadrant** (`90°`), eliminating the awkward double-edge gap problem and allowing a single rigid fan rib (`transform-origin` at the hinge rivet) to physically sweep out the incoming page.

---

## 2. How Large Does the Mask & Blade Need to Be?

The farthest point from any corner of a `w × h` viewport is the diagonally opposite corner at Euclidean distance:

$$D = \sqrt{w^2 + h^2}$$

Even on a `4K` or `21:9` ultrawide display (`2560 × 1080`, diagonal `~2778px`), rotating a rigid element plus CSS `clip-path` requires safety margin past $D$ so that neither subpixel rounding nor high aspect ratios clip the corner of the screen:

$$r = \max(w, h) \times 1.65 + 240\text{px}$$

Notice why `max(w, h) * 1.65` always strictly exceeds $\sqrt{w^2 + h^2} \le \sqrt{2} \max(w, h) \approx 1.414 \max(w, h)$:

- Since $1.65 > \sqrt{2}$, $r > D + 240\text{px}$ holds unconditionally for **every positive aspect ratio** (ultrawide desktops, tablets, tall mobile phones, square widgets).
- Our built-in SVG blade uses a `3024px` wide vector rib (`preserveAspectRatio="none"`), keeping crisp stroke edges while remaining a single lightweight DOM element.

---

## 3. Triangle-to-Quad Polygon Switching Without Jitter

Let each `(corner, direction)` pair define a local orthonormal basis $(e_{\text{start}}, e_{\text{end}})$ in screen coordinates (where CSS cross product $e_{\text{start}} \times e_{\text{end}}$ equals $+1$ for `cw` and $-1$ for `ccw`):

Any point in the corner-local frame is:

$$P(u, v) = C + u\,e_{\text{start}} + v\,e_{\text{end}}$$

For sweep angle $\theta \in (0^\circ, 90^\circ)$, we want to reveal every pixel satisfying $v \le u \tan\theta$ inside $[0, r]^2$:

- **Phase A — Triangle ($0^\circ < \theta \le 45^\circ$)**:
  Since $\tan\theta \le 1$, the ray hits the far vertical bound $u = r$ at $v = r\tan\theta \le r$:
  $$\text{poly}_A = \big[(0,0),\ (r,0),\ (r, r\tan\theta)\big]$$

- **Phase B — Quad ($45^\circ < \theta < 90^\circ$)**:
  At $\theta > 45^\circ$, $r\tan\theta$ diverges toward $\infty$, causing floating-point overflow and extreme coordinate distortion as $\theta \to 90^\circ$. Instead, we clamp at the far corner $(r, r)$ and slide the fourth vertex back along $v = r$:
  $$\text{poly}_B = \big[(0,0),\ (r,0),\ (r,r),\ (r / \tan\theta,\ r)\big]$$

At $\theta = 45^\circ$, $\tan(45^\circ) = 1$, so $(r, r\tan 45^\circ) = (r, r)$ and $(r / \tan 45^\circ, r) = (r, r)$. Both formulas agree point-for-point at the seam.

And for the rotating blade itself, all 8 `(corner, direction)` combinations collapse into **one transform identity**:

```ts
screenAngle = baseAngleDeg + dirSign * thetaDeg
transform   = translate3d(cx, cy, 0) rotate(screenAngle deg) [scaleY(-1) if ccw]
```

Flipping `scaleY(-1)` on `ccw` sweeps guarantees the blade's leading bevel always faces the direction of travel.

---

## 4. Handling Arbitrary Aspect Ratios Without Speed Distortion

Suppose you naively animate `thetaDeg = easedP * 90` linearly on a `21:9` ultrawide screen (`2560 × 1080`):
- From `0°` to `atan2(1080, 2560) ≈ 22.9°`, the blade tip races down the short `1080px` side in just `25%` of the animation.
- From `22.9°` to `90°`, it spends the remaining `75%` of the timeline crossing the `2560px` bottom edge—appearing sluggish at the start and erratic at the corner turn.

`Fan-Rib Wipe` solves this via **constant-perimeter distance parameterization**:

1. Let $L_{\text{start}}$ and $L_{\text{end}}$ be the spans of the adjacent start/end viewport edges (`vw, vh` for horizontal start; `vh, vw` for vertical start).
2. Map normalized eased progress $s \in [0, 1]$ uniformly along the **sum of the two opposite edges**:
   $$d = s \cdot (L_{\text{start}} + L_{\text{end}})$$
3. Invert exact ray trigonometry:
   $$\theta(d) = \begin{cases} \operatorname{atan2}(d, L_{\text{start}}), & d \le L_{\text{end}} \\ \operatorname{atan2}(L_{\text{end}}, L_{\text{start}} - (d - L_{\text{end}})), & d > L_{\text{end}} \end{cases}$$

Result: the visible point where the blade intersects the viewport perimeter moves at **uniform pixel velocity** along the top/bottom/side borders on every screen size.

---

## 5. Preventing White Bleed & Desync During Scroll

Common failure modes in naive `clip-path` wipes include:
1. **1px gap between the blade edge and the revealed page edge** when the blade uses CSS `transition` while `clip-path` updates directly from JS.
   - *Fix*: Zero CSS transitions on `.frw-sweeper` and `.frw-layer-incoming`. Both `clipPath` and `transform` are derived synchronously from the exact same `thetaDeg` in `computeGeometrySnapshot()` inside a single `requestAnimationFrame` callback.
2. **Harsh pop-in at `0°` or pop-out at `90°`**.
   - *Fix*: Overscan margins (`-4°..0°` and `90°..95°` covering the first/last `4%` of eased progress) allow the physical blade to swing smoothly into frame from outside the edge and exit cleanly past `90°` while opacity fades proportionally.
3. **Scrollbar trap inside `overflow: hidden` sticky stages**.
   - *Fix*: `.frw-deck-stage` uses `overflow: clip` instead of `overflow: hidden`, preventing anchor links or browser focus jumps from accidentally scrolling the non-scrollable sticky container internally.
