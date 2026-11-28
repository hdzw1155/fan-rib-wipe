import 'fan-rib-wipe/style.css';
import './demo.css';
import {
  FanRibDeck,
  FanRibWipe,
  resolveSweepBasis,
  type BladePreset,
  type Corner,
  type EasingMode,
  type GeometrySnapshot,
  type SweepDirection,
} from 'fan-rib-wipe';

type Lang = 'zh' | 'en';

const I18N: Record<Lang, Record<string, string>> = {
  en: {
    pageTitle: 'Fan-Rib Wipe — Corner-Hinged Rotational Wipe Playground',
    navPlayground: 'Playground',
    navDeck: 'Scroll Deck',
    navMath: 'Math',
    navOrigin: 'Origin: WearEars ↗',
    langToggle: '中文',
    heroEyebrow: 'CORNER-HINGED ROTATIONAL WIPE · ORIGIN: WEAREARS',
    heroTitle: 'A rigid pivot sweep across any corner.',
    heroLead:
      'A novel visual implementation of corner-pivoted rotational masking—built in zero-dependency TypeScript & CSS with perimeter-normalized speed across desktop and mobile viewports.',
    copyBtn: 'Copy',
    copiedBtn: 'Copied!',
    ratio169: '16:9 Desktop',
    ratio219: '21:9 Ultrawide',
    ratio916: '9:16 Mobile',
    ratio11: '1:1 Square',
    xrayLabel: 'Math X-Ray Overlay',
    baseBadge: 'BASE LAYER · SURFACE A',
    baseTitle: 'WearEars Spatial Architecture',
    baseDesc:
      'Corner hinge keeps two viewport edges static while a single rigid fan rib sweeps the next view into frame.',
    m1k: 'PIVOT',
    m1v: 'Fixed Vertex',
    m2k: 'QUADRANT',
    m3k: 'RUNTIME',
    m3v: '0 Deps',
    toBadge: 'REVEALED LAYER · SURFACE B',
    toTitle: 'Zero Bleed.<br />Perimeter Locked.',
    toDesc:
      'Clip polygon switches seamlessly from triangle to quad at 45° inside one requestAnimationFrame tick.',
    m4k: 'OVERSCAN',
    m5k: 'SEAM ERROR',
    m6k: 'LICENSE',
    ctrlCorner: '1. Pivot Corner',
    ctrlDir: '2. Sweep Direction & Easing',
    dirCw: 'Clockwise ↻',
    dirCcw: 'Counter-CW ↺',
    easeCosine: 'Cosine Ease (Default)',
    easeCubic: 'Cubic In-Out',
    easeLinear: 'Linear Perimeter',
    ctrlBlade: '3. Blade Material',
    bladeEbony: 'Lacquer Ebony (Gold Inlay)',
    bladeIvory: 'Lacquer Ivory (Warm Paper)',
    bladeCobalt: 'Lacquer Cobalt (Architectural)',
    bladeBadApple: 'Bad Apple (Pure Silhouette)',
    bladeLine: 'Architectural Rule (3px)',
    bladeNone: 'None (Pure Clip Only)',
    ctrlScrub: '4. Manual Scrub & Playback',
    playBtn: 'Play →',
    reverseBtn: '← Reverse',
    cycleBtn: 'Cycle 4×',
    ctrlTelemetry: 'Live Geometry Telemetry',
    telThetaLabel: 'θ Angle',
    telRadiusLabel: 'Radius r',
    telEdgeLabel: 'Start Edge',
    telOpacityLabel: 'Opacity',
    deckEyebrow: 'SCROLL-DRIVEN DECK MODE (FanRibDeck)',
    deckTitle: 'Scroll down to rotate through all 4 corners in sequence.',
    s1Num: '01 / 04 · SCROLL DOWN ↓',
    s1Title: 'Pinned at Top-Left.<br />Starts cleanly along the edge.',
    s1Desc:
      'Keep scrolling gently—the sticky runway drives a top-left clockwise sweep into Slide 02.',
    s2Num: '02 / 04 · CORNER 01 → TOP-LEFT CW',
    s2Title: 'Lacquer Ebony<br />meets dark contrast.',
    s2Desc:
      'Next transition hinges from Top-Right counter-clockwise, keeping the rib flush against the incoming surface.',
    s3Num: '03 / 04 · CORNER 02 → TOP-RIGHT CCW',
    s3Title: 'Perimeter speed<br />stays even on any screen.',
    s3Desc:
      'Whether viewed on a 21:9 monitor or a tall phone, arc-length mapping prevents the sweep from racing or stalling.',
    s4Num: '04 / 04 · CORNER 03 → BOTTOM-RIGHT CW',
    s4Title: 'Four corners.<br />One consistent identity.',
    s4Desc: 'Developed for WearEars, packaged with MIT license for anyone to adopt or customize.',
    visitWearEars: 'Visit WearEars ↗',
    viewGitHub: 'View on GitHub ↗',
    mathEyebrow: 'ARCHITECTURE & DERIVATION',
    mathTitle: 'Five engineering problems solved in 4KB.',
    math1T: 'Why Corner Anchor?',
    math1D:
      'Two adjacent viewport borders act as natural 0° and 90° walls, locking the transition cleanly to a single quadrant with zero four-edge bleed.',
    math2T: 'Radius Coverage',
    math2D:
      'Fixed at <code>max(vw, vh) × 1.65 + 240px</code>—strictly greater than diagonal <code>√(vw² + vh²)</code> across ultrawide 21:9 and mobile viewports.',
    math3T: '45° Polygon Handoff',
    math3D:
      'Switches cleanly from 3-vertex triangle (<code>θ ≤ 45°</code>) to 4-vertex quad (<code>θ &gt; 45°</code>) to avoid <code>tan(θ)</code> divergence near 90°.',
    math4T: 'Perimeter Velocity',
    math4D:
      'Maps progress along perimeter <code>vw + vh</code> via <code>atan2</code> so edge intersection speed stays constant regardless of aspect ratio.',
    math5T: 'Zero Gap & Overscan',
    math5D:
      'Clip polygon and blade transform compute from one <code>thetaDeg</code> sample per frame with <code>-4°..95°</code> fade buffers and <code>overflow: clip</code>.',
    deckRest: 'Slide 0{idx} / 04 · Resting',
    deckWipe: 'Wiping → Slide 0{idx} · {corner} {dir} · θ={theta}°',
  },
  zh: {
    pageTitle: 'Fan-Rib Wipe — 角点折扇旋转擦除转场交互实验室',
    navPlayground: '交互实验室',
    navDeck: '滚动切屏',
    navMath: '数学原理',
    navOrigin: '出处：WearEars ↗',
    langToggle: 'EN',
    heroEyebrow: 'CORNER-HINGED ROTATIONAL WIPE · 出自 WEAREARS',
    heroTitle: '刚性支轴，扫过任意屏幕角点。',
    heroLead:
      '一种角点铰接旋转遮罩的全新视觉实现：基于零依赖TypeScript与CSS构建，支持四角双向旋转、周长弧长速度归一化与滚动/手动双驱动。',
    copyBtn: '复制',
    copiedBtn: '已复制',
    ratio169: '16:9桌面',
    ratio219: '21:9超宽',
    ratio916: '9:16手机',
    ratio11: '1:1方形',
    xrayLabel: '数学X光透视',
    baseBadge: '底层页面 · SURFACE A',
    baseTitle: 'WearEars 空间交互架构',
    baseDesc: '角点铰链让两条相邻视口边框保持静止，一把硬质扇骨旋转扫出下一屏页面。',
    m1k: '支点位置',
    m1v: '固定角点',
    m2k: '扫描象限',
    m3k: '运行时依赖',
    m3v: '0依赖',
    toBadge: '揭开页面 · SURFACE B',
    toTitle: '零露白切屏。<br />周长速度锁定。',
    toDesc: '多边形裁切在45°角无感切换三角形与四边形，与扇骨在同一帧内严格对齐。',
    m4k: '过扫描缓冲',
    m5k: '接缝误差',
    m6k: '开源协议',
    ctrlCorner: '1. 旋转支点角',
    ctrlDir: '2. 旋转方向与缓动曲线',
    dirCw: '顺时针 ↻',
    dirCcw: '逆时针 ↺',
    easeCosine: '余弦缓动（默认）',
    easeCubic: '三次方缓入缓出',
    easeLinear: '周长匀速',
    ctrlBlade: '3. 扇骨材质预设',
    bladeEbony: '玄墨漆面（鎏金镶嵌）',
    bladeIvory: '象牙纸白（温润纹理）',
    bladeCobalt: '钴蓝架构（WearEars经典蓝）',
    bladeBadApple: 'Bad Apple（纯黑剪影）',
    bladeLine: '极简建筑细线（3px）',
    bladeNone: '无扇骨（纯遮罩裁切）',
    ctrlScrub: '4. 手动拖动与动画播放',
    playBtn: '播放 →',
    reverseBtn: '← 倒放',
    cycleBtn: '四角循环',
    ctrlTelemetry: '实时几何遥测',
    telThetaLabel: 'θ旋转角',
    telRadiusLabel: '覆盖半径r',
    telEdgeLabel: '起手边',
    telOpacityLabel: '不透明度',
    deckEyebrow: '滚动驱动切屏模式（FanRibDeck）',
    deckTitle: '向下滚动页面，依次绕四个角点接力旋转切屏。',
    s1Num: '01 / 04 · 向下滚动 ↓',
    s1Title: '锚定左上角点。<br />紧贴边缘起手。',
    s1Desc: '继续轻滚页面，粘性跑道将从左上角顺时针扫入第02屏。',
    s2Num: '02 / 04 · 第01次转场 → 左上角顺时针',
    s2Title: '玄墨漆面扇骨<br />划破深色画面。',
    s2Desc: '下一屏将自动切换至右上角逆时针扫入，扇骨始终紧贴新页面边缘。',
    s3Num: '03 / 04 · 第02次转场 → 右上角逆时针',
    s3Title: '无论带鱼屏或竖屏手机，<br />边缘扫过速度始终均匀。',
    s3Desc: '通过对边周长弧长反算转角，彻底避免宽屏前期冲太快、后期磨洋工。',
    s4Num: '04 / 04 · 第03次转场 → 右下角顺时针',
    s4Title: '四个角点，<br />同一套空间语法。',
    s4Desc: '诞生于WearEars官网实践，现以MIT协议开源供所有开发者自由复用与定制。',
    visitWearEars: '访问 WearEars ↗',
    viewGitHub: '查看 GitHub 源码 ↗',
    mathEyebrow: '架构与几何推导',
    mathTitle: '5个核心工程难题，压缩在4KB里解决。',
    math1T: '为什么锚定屏幕角点？',
    math1D: '相邻两条边框天然充当0°起手墙与90°终点墙，把旋转严格收敛在单个象限内，消灭四边同时露白。',
    math2T: '全屏覆盖安全半径',
    math2D: '采用<code>max(vw, vh) × 1.65 + 240px</code>，对任何21:9宽屏或竖屏手机都严格大于对角线<code>√(vw² + vh²)</code>。',
    math3T: '45°多边形平滑换手',
    math3D: '<code>θ ≤ 45°</code>走三点三角形，<code>θ &gt; 45°</code>锁定远角走四点四边形，彻底避开接近90°时<code>tan(θ)</code>无穷大溢出。',
    math4T: '周长弧长速度归一',
    math4D: '把进度均匀映射在对侧周长<code>vw + vh</code>上再用<code>atan2</code>反解转角，任何屏比下的边缘线速度都一致。',
    math5T: '零接缝与首尾过扫描',
    math5D: '遮罩裁切与扇骨变换在同一帧<code>rAF</code>共享同一个<code>thetaDeg</code>采样，配合<code>-4°..95°</code>缓冲区与<code>overflow: clip</code>。',
    deckRest: '第0{idx}屏 / 共04屏 · 静止浏览',
    deckWipe: '正在转场 → 第0{idx}屏 · {corner} {dir} · θ={theta}°',
  },
};

function detectInitialLang(): Lang {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'zh' || param === 'en') return param;
  const saved = window.localStorage.getItem('frw-lang');
  if (saved === 'zh' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

let currentLang: Lang = detectInitialLang();
let lastDeckState = { activeIndex: 0, wipingIndex: -1, snapshot: null as GeometrySnapshot | null };

function applyLanguage(lang: Lang): void {
  currentLang = lang;
  window.localStorage.setItem('frw-lang', lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = I18N[lang].pageTitle;

  const dict = I18N[lang];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (!key || !(key in dict)) return;
    if (el.dataset.i18nHtml === 'true') {
      el.innerHTML = dict[key];
    } else {
      el.textContent = dict[key];
    }
  });

  const langBtn = document.getElementById('lang-toggle-btn');
  if (langBtn) langBtn.textContent = dict.langToggle;

  refreshDeckPill();
}

function refreshDeckPill(): void {
  const pill = document.getElementById('deck-live-pill');
  if (!pill) return;
  const dict = I18N[currentLang];
  const { activeIndex, wipingIndex, snapshot } = lastDeckState;
  if (wipingIndex > 0 && snapshot) {
    pill.textContent = dict.deckWipe
      .replace('{idx}', String(wipingIndex + 1))
      .replace('{corner}', snapshot.corner)
      .replace('{dir}', snapshot.direction.toUpperCase())
      .replace('{theta}', snapshot.thetaDeg.toFixed(1));
  } else {
    pill.textContent = dict.deckRest.replace('{idx}', String(activeIndex + 1));
  }
}

const stageEl = document.getElementById('wipe-stage') as HTMLElement;
const fromEl = document.getElementById('layer-from') as HTMLElement;
const toEl = document.getElementById('layer-to') as HTMLElement;
const xraySvg = document.getElementById('xray-svg') as unknown as SVGSVGElement;
const xrayToggle = document.getElementById('xray-toggle') as HTMLInputElement;
const slider = document.getElementById('progress-slider') as HTMLInputElement;

const cornerReadout = document.getElementById('corner-readout') as HTMLElement;
const progressReadout = document.getElementById('progress-readout') as HTMLElement;
const phaseBadge = document.getElementById('phase-badge') as HTMLElement;
const telTheta = document.getElementById('tel-theta') as HTMLElement;
const telRadius = document.getElementById('tel-radius') as HTMLElement;
const telEdge = document.getElementById('tel-edge') as HTMLElement;
const telOpacity = document.getElementById('tel-opacity') as HTMLElement;
const telClip = document.getElementById('tel-clip') as HTMLElement;

const easingSelect = document.getElementById('easing-select') as HTMLSelectElement;
const bladeSelect = document.getElementById('blade-select') as HTMLSelectElement;

let currentCorner: Corner = 'top-left';
let currentDir: SweepDirection = 'cw';
let currentBlade: BladePreset = 'lacquer-cobalt';
let currentEasing: EasingMode = 'cosine';
let cycling = false;

function renderXRay(snap: GeometrySnapshot): void {
  if (!xrayToggle.checked) {
    xraySvg.innerHTML = '';
    return;
  }

  const vw = stageEl.clientWidth || 1;
  const vh = stageEl.clientHeight || 1;
  xraySvg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);

  const basis = resolveSweepBasis(snap.corner, snap.direction, vw, vh);
  const clampTheta = Math.max(0, Math.min(90, snap.thetaDeg));
  const rad = (clampTheta * Math.PI) / 180;
  const dirRad = (basis.baseAngleDeg * Math.PI) / 180;
  const sweepRad = ((basis.baseAngleDeg + basis.dirSign * clampTheta) * Math.PI) / 180;

  const diag = Math.hypot(vw, vh);
  const rayLen = diag * 0.92;
  const arcR = Math.min(vw, vh) * 0.24;

  const ax1 = basis.cx + Math.cos(dirRad) * arcR;
  const ay1 = basis.cy + Math.sin(dirRad) * arcR;
  const ax2 = basis.cx + Math.cos(sweepRad) * arcR;
  const ay2 = basis.cy + Math.sin(sweepRad) * arcR;
  const sweepFlag = basis.dirSign > 0 ? 1 : 0;

  const lx = basis.cx + Math.cos(sweepRad) * rayLen;
  const ly = basis.cy + Math.sin(sweepRad) * rayLen;

  // Compute exact viewport edge intersection point P_edge for visual perimeter indicator
  const tanT = Math.tan(rad);
  const startSpan = basis.startEdge === 'horizontal' ? vw : vh;
  const endSpan = basis.startEdge === 'horizontal' ? vh : vw;
  const uInt = clampTheta <= 0.01 ? startSpan : Math.min(startSpan, endSpan / Math.max(1e-6, tanT));
  const vInt = clampTheta >= 89.99 ? endSpan : Math.min(endSpan, startSpan * tanT);
  const edgeX = basis.cx + uInt * basis.ex + vInt * basis.fx;
  const edgeY = basis.cy + uInt * basis.ey + vInt * basis.fy;

  const arcPath =
    clampTheta > 1
      ? `M ${basis.cx.toFixed(1)} ${basis.cy.toFixed(1)} L ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${arcR.toFixed(1)} ${arcR.toFixed(1)} 0 0 ${sweepFlag} ${ax2.toFixed(1)} ${ay2.toFixed(1)} Z`
      : '';

  xraySvg.innerHTML = `
    <g>
      ${arcPath ? `<path d="${arcPath}" fill="rgba(59, 130, 246, 0.18)" stroke="rgba(59, 130, 246, 0.75)" stroke-width="1.5" />` : ''}
      <circle cx="${basis.cx}" cy="${basis.cy}" r="${diag.toFixed(1)}" fill="none" stroke="rgba(245, 158, 11, 0.35)" stroke-width="1.2" stroke-dasharray="5 5" />
      <line x1="${basis.cx}" y1="${basis.cy}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4" />
      <circle cx="${edgeX.toFixed(1)}" cy="${edgeY.toFixed(1)}" r="6" fill="#f59e0b" stroke="#141413" stroke-width="2" />
      <circle cx="${basis.cx}" cy="${basis.cy}" r="9" fill="#3b82f6" stroke="#ffffff" stroke-width="2.5" />
      <rect x="${Math.min(vw - 150, Math.max(12, basis.cx + 14))}" y="${Math.min(vh - 38, Math.max(12, basis.cy + (basis.cy > vh / 2 ? -40 : 14)))}" width="136" height="24" rx="4" fill="rgba(20,20,19,0.84)" />
      <text x="${Math.min(vw - 150, Math.max(12, basis.cx + 14)) + 8}" y="${Math.min(vh - 38, Math.max(12, basis.cy + (basis.cy > vh / 2 ? -40 : 14))) + 16}" fill="#ffffff" font-family="monospace" font-size="11">
        θ=${snap.thetaDeg.toFixed(1)}° (${snap.phase})
      </text>
    </g>
  `;
}

function updateTelemetry(snap: GeometrySnapshot): void {
  const pct = Math.round(snap.rawP * 100);
  progressReadout.textContent = `${pct}%`;
  slider.value = String(Math.round(snap.rawP * 1000));
  cornerReadout.textContent = snap.corner;
  phaseBadge.textContent = snap.phase;
  phaseBadge.dataset.phase = snap.phase;
  telTheta.textContent = `${snap.thetaDeg.toFixed(1)}°`;
  telRadius.textContent = `${Math.round(snap.arcRadiusPx)}px`;
  telEdge.textContent = snap.startEdge;
  telOpacity.textContent = snap.bladeOpacity.toFixed(3);
  telClip.textContent = `clip-path: ${snap.clipPath};`;
  renderXRay(snap);
}

let wipe = new FanRibWipe({
  container: stageEl,
  fromElement: fromEl,
  toElement: toEl,
  corner: currentCorner,
  direction: currentDir,
  blade: currentBlade,
  easing: currentEasing,
  durationMs: 900,
  onProgress: updateTelemetry,
});

function rebuildWithEasing(easing: EasingMode): void {
  const savedP = wipe.getProgress();
  wipe.destroy();
  wipe = new FanRibWipe({
    container: stageEl,
    fromElement: fromEl,
    toElement: toEl,
    corner: currentCorner,
    direction: currentDir,
    blade: currentBlade,
    easing,
    durationMs: 900,
    onProgress: updateTelemetry,
  });
  wipe.setProgress(savedP);
}

wipe.setProgress(0.42);

slider.addEventListener('input', () => {
  cycling = false;
  wipe.setProgress(Number(slider.value) / 1000);
});

document.querySelectorAll<HTMLButtonElement>('.corner-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    cycling = false;
    currentCorner = btn.dataset.corner as Corner;
    document.querySelectorAll('.corner-btn').forEach((b) => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    wipe.setCorner(currentCorner);
  });
});

document.querySelectorAll<HTMLButtonElement>('.dir-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    cycling = false;
    currentDir = btn.dataset.dir as SweepDirection;
    document.querySelectorAll('.dir-btn').forEach((b) => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    wipe.setDirection(currentDir);
  });
});

document.querySelectorAll<HTMLButtonElement>('.ratio-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const ratio = btn.dataset.ratio ?? '16/9';
    stageEl.dataset.ratio = ratio;
    document.querySelectorAll('.ratio-btn').forEach((b) => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    requestAnimationFrame(() => wipe.setProgress(wipe.getProgress()));
  });
});

bladeSelect.addEventListener('change', () => {
  currentBlade = bladeSelect.value as BladePreset;
  wipe.setBlade(currentBlade);
});

easingSelect.addEventListener('change', () => {
  currentEasing = easingSelect.value as EasingMode;
  rebuildWithEasing(currentEasing);
});

xrayToggle.addEventListener('change', () => {
  const snap = wipe.getSnapshot();
  if (snap) renderXRay(snap);
});

document.getElementById('play-btn')?.addEventListener('click', () => {
  cycling = false;
  if (wipe.getProgress() >= 0.99) wipe.setProgress(0);
  void wipe.play();
});

document.getElementById('reverse-btn')?.addEventListener('click', () => {
  cycling = false;
  if (wipe.getProgress() <= 0.01) wipe.setProgress(1);
  void wipe.reverse();
});

document.getElementById('cycle-btn')?.addEventListener('click', async () => {
  if (cycling) {
    cycling = false;
    wipe.pause();
    return;
  }
  cycling = true;
  const corners: Corner[] = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
  const dirs: SweepDirection[] = ['cw', 'ccw', 'cw', 'ccw'];

  for (let i = 0; i < corners.length && cycling; i++) {
    currentCorner = corners[i];
    currentDir = dirs[i];
    document.querySelectorAll<HTMLButtonElement>('.corner-btn').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.corner === currentCorner);
    });
    document.querySelectorAll<HTMLButtonElement>('.dir-btn').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.dir === currentDir);
    });
    wipe.setCorner(currentCorner).setDirection(currentDir).setProgress(0);
    await wipe.play(780);
    if (!cycling) break;
    await new Promise((r) => setTimeout(r, 220));
  }
  cycling = false;
});

document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
  applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
});

document.getElementById('copy-install-btn')?.addEventListener('click', async (ev) => {
  const btn = ev.currentTarget as HTMLButtonElement;
  try {
    await navigator.clipboard.writeText('npm install fan-rib-wipe');
    btn.textContent = I18N[currentLang].copiedBtn;
    setTimeout(() => {
      btn.textContent = I18N[currentLang].copyBtn;
    }, 1500);
  } catch {
    btn.textContent = 'npm install fan-rib-wipe';
  }
});

// Scroll-driven Deck Instance
const deckRoot = document.getElementById('demo-deck');

if (deckRoot) {
  const syncDeckInView = () => {
    const rect = deckRoot.getBoundingClientRect();
    const inView = rect.top <= 160 && rect.bottom >= 180;
    deckRoot.dataset.inView = inView ? 'true' : 'false';
  };
  window.addEventListener('scroll', syncDeckInView, { passive: true });
  syncDeckInView();

  new FanRibDeck({
    root: deckRoot,
    headerOffset: 56,
    cornerSequence: ['top-left', 'top-right', 'bottom-right', 'bottom-left'],
    directionMode: 'auto',
    blade: 'lacquer-ivory',
    slideConfigs: {
      1: { blade: 'lacquer-ebony' },
      2: { blade: 'lacquer-cobalt' },
      3: { blade: 'lacquer-ivory' },
    },
    onChange: ({ activeIndex, wipingIndex, snapshot }) => {
      lastDeckState = { activeIndex, wipingIndex, snapshot };
      refreshDeckPill();
    },
  });
}

applyLanguage(currentLang);
