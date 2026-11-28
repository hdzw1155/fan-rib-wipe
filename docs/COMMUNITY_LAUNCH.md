# 社区发布文案草稿（掘金 / V2EX / Hacker News）

> 以下三篇发布文案已按即发标准整理好，可直接对照真实演示链接与 GitHub 仓库地址微调发布。

---

## 一、掘金技术长文草稿

**标题**：我把项目里的“折扇边骨滚动擦除”转场抽出来开源了：一个零依赖的四向角点旋转遮罩组件（含完整几何推导）

做 [WearEars](https://wearears.com) 官网的时候，我不想再用满大街的淡入淡出、上下推拉或普通对角线斜切来切屏，最后做了一套锚定屏幕四角的刚性折扇边骨旋转擦除效果，我给这个具体实现起名叫 **Corner-Hinged Rotational Wipe（项目名：Fan-Rib Wipe）**。

最近顺手把它从官网业务代码里彻底抽离出来，补全了四角自由切换、顺/逆时针双向旋转、手动进度控制、滚动驱动以及 React/Vue 适配，按 MIT 协议单独开源出来，顺便把当时踩过的几何坑和对齐细节整理成这篇复盘。

- GitHub 仓库：`https://github.com/hdzw1155/fan-rib-wipe`
- 在线交互演示与数学 X 光透视：`https://fan-rib-wipe.pages.dev`
- 原出处项目：[WearEars](https://wearears.com)

### 为什么用屏幕角点当旋转中心？

绝大多数网页转场喜欢绕中心点旋转，或者用固定角度的对角线平移。中心旋转的问题在于，矩形四条边上会同时露出一圈不断变形的空白三角，视觉重心很散；而把旋转支轴直接钉在视口的四个角点之一——`(0,0)`、`(w,0)`、`(w,h)`、`(0,h)`，相邻的两条屏幕边缘天然就是 `0°` 起手墙和 `90°` 终点墙。整个擦除严格穿过一个 90 度象限，视觉上既干脆，又能和一把真实的硬质扇骨严丝合缝地贴在一起。

### 一、如何算遮罩和扇骨覆盖全屏的最小半径？

在宽高为 $w \times h$ 的容器里，角点到对角最远点的距离是 $\sqrt{w^2 + h^2}$。只要把半径 $r$ 固定为：

$$r = \max(w, h) \times 1.65 + 240\text{px}$$

因为 $1.65 > \sqrt{2} \approx 1.414$，不管用户在 `21:9` 带鱼屏还是 `9:16` 竖屏手机上打开，交点永远落在可视区域外侧，不会在扫过远端直角时突然切角。

### 二、`clip-path` 在 `45°` 时的三角形与四边形平滑切换

很多手写角度遮罩一到 `45°` 就闪烁或者算错坐标，因为当 `r * tan(theta)` 接近 `90°` 时会趋于正无穷。正确做法是建立基于起点边和终点边的局部正交基底 `(e_start, e_end)`：

- 当 `0° < theta <= 45°` 时，局部区域只需三点三角形：`[(0,0), (r,0), (r, r * tan(theta))]`
- 当 `45° < theta < 90°` 时，把远角锚死在 `(r, r)`，第四点沿着终点边往回滑：`[(0,0), (r,0), (r,r), (r / tan(theta), r)]`

当 `theta = 45°` 时 `tan(45°) = 1`，两边坐标点对点完全重合，没有跳变也没有极值溢出。更省心的是，顺时针和逆时针在四个角上的 8 种组合，经过坐标变换后都能收敛成同一句 CSS 变换公式：

`translate3d(cx, cy, 0) rotate(baseAngle + dirSign * theta deg) [scaleY(-1) when ccw]`

### 三、不同屏幕宽高比下，怎么让切屏速度不忽快忽慢？

如果直接让 `theta = progress * 90°`，在 `21:9` 宽屏上，扇骨前 `22.9°` 就会一口气冲完短边，后面 `67.1°` 在宽边上磨洋工，体感节奏非常怪。

解决办法是做**对边周长弧长归一化**：把缓动后的进度 `s ∈ [0, 1]` 均匀映射到相邻两条对边的总周长 $d = s \cdot (L_{\text{start}} + L_{\text{end}})$ 上，再反算真实偏转角：

- 前半段扫过对侧边：$d \le L_{\text{end}} \implies \theta = \operatorname{atan2}(d, L_{\text{start}})$
- 拐过对角后扫过相邻对侧边：$d > L_{\text{end}} \implies \theta = \operatorname{atan2}(L_{\text{end}}, L_{\text{start}} - (d - L_{\text{end}}))$

这样无论视口怎么拉伸缩放，扇骨尖端划过屏幕边缘的视觉线速度始终是均匀的。

### 四、怎么彻底消灭旋转过程中的露白、错位与卡顿？

1. **同一帧、同一弧度源**：`clip-path` 与扇骨 `transform` 绝不能各自走 CSS `transition`，必须在同一帧 `requestAnimationFrame` 里共用同一个 `thetaDeg` 算出来。
2. **首尾过扫描缓冲区**：在真实 `0°..90°` 两头外扩 `-4°..0°` 和 `90°..95°` 作为进出场缓冲区，在画外完成淡入淡出，彻底避免零度角切入和九十度角收尾时的硬闪。
3. **粘性容器用 `overflow: clip` 不用 `hidden`**：滚动驱动模式下，如果页面里有 `#锚点` 或焦点跳转，`overflow: hidden` 容器会被浏览器暗中修改 `scrollTop` 导致卡死；换成 `overflow: clip` 就彻底消除了这个问题。

### 在线体验

我在演示页里除了四角切换、顺逆时针、滚动条和手动滑块外，还顺手做了一个**“数学 X 光透视开关”**——打开后能直接在画面上实时看到角点铰链、扇形包络圆、三角/四角阶段切换以及周长进度点。如果对你有帮助，欢迎去仓库点个 Star，或者在自己的项目里试用。

---

## 二、V2EX（分享创造节点）草稿

**标题**：我把独立项目官网里的“折扇边骨角点擦除”转场效果抽出来开源了（Fan-Rib Wipe，零依赖，含在线交互演示）

之前给自己的耳机跨端控制项目 [WearEars](https://wearears.com) 做官网时，做了个以屏幕四角为支点、用硬质扇骨旋转扫屏切页的效果，有朋友觉得很有意思，建议单独拆出来开源。

今天把它正式整理成了一个零运行时依赖的小组件 **Fan-Rib Wipe**（MIT 协议）：

- 在线交互 Playground + 几何原理 X 光图层：`https://fan-rib-wipe.pages.dev`
- GitHub 仓库：`https://github.com/hdzw1155/fan-rib-wipe`

支持的特性：
1. 四个角点（TL / TR / BR / BL）+ 顺时针 / 逆时针自由组合
2. 同时支持滚动驱动吸顶切屏（`FanRibDeck`）和手动/API 进度驱动（`setProgress` / `play` / `reverse`）
3. 对不同屏幕比例做了周长弧长速度归一化，带鱼屏和竖屏手机扫过边缘的体感速度一致
4. 内置几种不同质感的扇骨预设（随页面深浅配色、纯剪影、极简工程细线），也支持塞自己的 SVG 或图片
5. 尊重 `prefers-reduced-motion`，并附带 React / Vue 3 薄封装

演示站里顺手做了一个“Math X-Ray”开关，能实时透视旋转角、45° 多边形切换以及防切角安全半径是怎么算的。欢迎来玩、提 Issue 或建议。

---

## 三、Hacker News（Show HN）草稿

**Title**: Show HN: Fan-Rib Wipe – Zero-dependency corner-hinged rotational wipe transition

Hi HN,

While building the landing page for my open-source Wear OS / Android companion app WearEars (https://wearears.com), I wanted a page transition driven by a single rigid element pivoting from the corners of the viewport instead of standard fades or slides.

I extracted that mechanism into a small, dependency-free library called **Fan-Rib Wipe** (MIT):

- Live interactive playground + geometry X-ray overlay: https://fan-rib-wipe.pages.dev
- Source & math write-up: https://github.com/hdzw1155/fan-rib-wipe

A few engineering details we worked through:
1. **Perimeter normalization across aspect ratios**: Linearly interpolating `0° -> 90°` crawls across ultrawide `21:9` screens after racing down the short vertical side. We normalize eased progress against the opposite perimeter distance `vw + vh` and invert `atan2`, keeping apparent sweep velocity uniform across desktop and mobile viewports.
2. **45° triangle-to-quad `clip-path` handoff**: Switching seamlessly from 3 vertices (`<= 45°`) to 4 vertices (`> 45°`) prevents `tan(theta)` blow-up near `90°`, while both `clip-path` and CSS `transform` share one floating-point `thetaDeg` sample per `rAF` tick to eliminate subpixel seams.
3. **Scroll + imperative APIs**: Includes both `FanRibDeck` (sticky runway + tall-slide panning + `overflow: clip` anchor safety) and `FanRibWipe` (`setProgress`, `play`, `reverse`), plus thin React/Vue wrappers and `prefers-reduced-motion` handling.

To be accurate about scope: we call this specific visual design & implementation a *Corner-Hinged Rotational Wipe*, without claiming to have invented rotational wiping itself. Happy to hear any feedback on the geometry or API!
