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

document.getElementById('copy-install-btn')?.addEventListener('click', async (ev) => {
  const btn = ev.currentTarget as HTMLButtonElement;
  try {
    await navigator.clipboard.writeText('npm install fan-rib-wipe');
    btn.textContent = 'Copied!';
    setTimeout(() => {
      btn.textContent = 'Copy';
    }, 1500);
  } catch {
    btn.textContent = 'npm install fan-rib-wipe';
  }
});

// Scroll-driven Deck Instance
const deckRoot = document.getElementById('demo-deck');
const deckPill = document.getElementById('deck-live-pill');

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
      if (!deckPill) return;
      if (wipingIndex > 0 && snapshot) {
        deckPill.textContent = `Wiping → Slide 0${wipingIndex + 1} · ${snapshot.corner} ${snapshot.direction.toUpperCase()} · θ=${snapshot.thetaDeg.toFixed(1)}°`;
      } else {
        deckPill.textContent = `Slide 0${activeIndex + 1} / 04 · Resting`;
      }
    },
  });
}
