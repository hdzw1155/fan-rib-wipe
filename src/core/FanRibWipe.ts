import { applyBladePalette, mountBlade } from './blades';
import {
  DEFAULT_CORNER_SEQUENCE,
  clamp01,
  computeGeometrySnapshot,
  getNaturalInwardDirection,
  normalizeCorner,
} from './geometry';
import type {
  BladePalette,
  BladePreset,
  Corner,
  CornerAlias,
  CustomBladeConfig,
  FanRibDeckOptions,
  FanRibWipeOptions,
  GeometrySnapshot,
  SweepDirection,
} from './types';

function prefersReducedMotion(respect = true): boolean {
  if (!respect || typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Standalone controller for a single Corner-Hinged Rotational Wipe transition
 * between a base layer and an incoming layer. Works both via manual scrubbing
 * (`setProgress(0..1)`) and imperative animated playback (`play()` / `reverse()`).
 */
export class FanRibWipe {
  private container: HTMLElement;
  private fromElement: HTMLElement | null;
  private toElement: HTMLElement;
  private sweeper: HTMLElement;
  private corner: Corner;
  private direction: SweepDirection;
  private blade: BladePreset | CustomBladeConfig;
  private bladePalette?: Partial<BladePalette>;
  private underScale: number;
  private durationMs: number;
  private respectReducedMotion: boolean;
  private options: FanRibWipeOptions;
  private progress = 0;
  private rafId = 0;
  private resizeObserver: ResizeObserver | null = null;
  private lastSnapshot: GeometrySnapshot | null = null;
  private activePromiseResolve: (() => void) | null = null;

  constructor(options: FanRibWipeOptions) {
    this.options = options;
    this.container = options.container;
    this.fromElement = options.fromElement ?? null;
    this.toElement = options.toElement;
    this.corner = normalizeCorner(options.corner ?? 'top-left');
    this.direction = options.direction ?? 'cw';
    this.blade = options.blade ?? 'lacquer-ivory';
    this.bladePalette = options.bladePalette;
    this.underScale = options.underScale ?? 0.015;
    this.durationMs = options.durationMs ?? 850;
    this.respectReducedMotion = options.respectReducedMotion ?? true;

    this.container.classList.add('frw-container');
    if (this.fromElement) {
      this.fromElement.classList.add('frw-layer-base');
    }
    this.toElement.classList.add('frw-layer-incoming');

    const existing = this.container.querySelector<HTMLElement>(':scope > .frw-sweeper');
    this.sweeper = existing ?? document.createElement('div');
    if (!existing) {
      this.sweeper.className = 'frw-sweeper';
      this.sweeper.setAttribute('aria-hidden', 'true');
      this.container.appendChild(this.sweeper);
    }

    mountBlade(this.sweeper, this.blade, this.bladePalette);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.render(this.progress);
      });
      this.resizeObserver.observe(this.container);
    }

    this.render(0);
  }

  public getProgress(): number {
    return this.progress;
  }

  public getSnapshot(): GeometrySnapshot | null {
    return this.lastSnapshot;
  }

  public setCorner(corner: CornerAlias): this {
    this.corner = normalizeCorner(corner);
    this.render(this.progress);
    return this;
  }

  public setDirection(direction: SweepDirection): this {
    this.direction = direction;
    this.render(this.progress);
    return this;
  }

  public setBlade(blade: BladePreset | CustomBladeConfig, palette?: Partial<BladePalette>): this {
    this.blade = blade;
    if (palette !== undefined) {
      this.bladePalette = palette;
    }
    mountBlade(this.sweeper, this.blade, this.bladePalette);
    this.render(this.progress);
    return this;
  }

  public setBladePalette(palette: Partial<BladePalette>): this {
    this.bladePalette = { ...this.bladePalette, ...palette };
    applyBladePalette(this.sweeper, this.bladePalette);
    return this;
  }

  public setProgress(rawP: number): GeometrySnapshot {
    this.pause();
    return this.render(clamp01(rawP));
  }

  public play(durationMs = this.durationMs): Promise<void> {
    return this.animateTo(1, durationMs, 'forward');
  }

  public reverse(durationMs = this.durationMs): Promise<void> {
    return this.animateTo(0, durationMs, 'reverse');
  }

  public pause(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.activePromiseResolve) {
      this.activePromiseResolve();
      this.activePromiseResolve = null;
    }
  }

  private animateTo(
    targetP: number,
    durationMs: number,
    label: 'forward' | 'reverse'
  ): Promise<void> {
    this.pause();

    if (prefersReducedMotion(this.respectReducedMotion) || durationMs <= 0) {
      this.render(targetP);
      this.options.onComplete?.(label);
      return Promise.resolve();
    }

    const startP = this.progress;
    const delta = targetP - startP;
    if (Math.abs(delta) < 0.0005) {
      this.render(targetP);
      this.options.onComplete?.(label);
      return Promise.resolve();
    }

    const scaledDuration = Math.max(120, Math.round(durationMs * Math.abs(delta)));
    const startTime = performance.now();

    return new Promise((resolve) => {
      this.activePromiseResolve = resolve;
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const frac = clamp01(elapsed / scaledDuration);
        const nextP = startP + delta * frac;
        this.render(nextP);

        if (frac < 1) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = 0;
          this.activePromiseResolve = null;
          this.options.onComplete?.(label);
          resolve();
        }
      };
      this.rafId = requestAnimationFrame(tick);
    });
  }

  private render(rawP: number): GeometrySnapshot {
    this.progress = clamp01(rawP);
    const vw = this.container.clientWidth || 1;
    const vh = this.container.clientHeight || 1;

    if (prefersReducedMotion(this.respectReducedMotion)) {
      const snap = computeGeometrySnapshot(
        this.progress,
        vw,
        vh,
        this.corner,
        this.direction,
        this.options
      );
      this.toElement.style.clipPath = 'none';
      this.toElement.style.opacity = String(this.progress);
      this.toElement.style.visibility = this.progress <= 0.001 ? 'hidden' : 'visible';
      this.sweeper.style.opacity = '0';
      if (this.fromElement) {
        this.fromElement.style.transform = '';
      }
      this.lastSnapshot = snap;
      this.options.onProgress?.(snap);
      return snap;
    }

    const snap = computeGeometrySnapshot(
      this.progress,
      vw,
      vh,
      this.corner,
      this.direction,
      this.options
    );

    this.toElement.style.opacity = '1';
    this.toElement.style.visibility = this.progress <= 0.001 ? 'hidden' : 'visible';
    this.toElement.style.clipPath = snap.clipPath;

    if (this.fromElement) {
      const scale = 1 - this.underScale * snap.easedP;
      this.fromElement.style.transform =
        this.underScale > 0 ? `scale(${scale.toFixed(4)})` : '';
    }

    if (this.blade === 'none' || this.progress <= 0.001 || this.progress >= 0.999) {
      this.sweeper.style.opacity = '0';
    } else {
      this.sweeper.style.opacity = snap.bladeOpacity.toFixed(3);
      this.sweeper.style.transform = snap.bladeTransform;
    }

    this.lastSnapshot = snap;
    this.options.onProgress?.(snap);
    return snap;
  }

  public destroy(): void {
    this.pause();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.toElement.style.clipPath = '';
    this.toElement.style.visibility = '';
    this.toElement.style.opacity = '';
    if (this.fromElement) {
      this.fromElement.style.transform = '';
    }
    this.sweeper.remove();
  }
}

interface DeckSegments {
  stageH: number;
  vw: number;
  wipeLen: number;
  extraH: number[];
  wipeStarts: number[];
  wipeEnds: number[];
  restStarts: number[];
  restEnds: number[];
  totalRunwayPx: number;
}

/**
 * Scroll-driven sticky stage deck controller supporting multi-slide corner rotations,
 * tall-slide vertical panning, rail indicators, and `prefers-reduced-motion` fallback.
 */
export class FanRibDeck {
  private root: HTMLElement;
  private stage: HTMLElement;
  private spacer: HTMLElement;
  private rail: HTMLElement | null;
  private slides: HTMLElement[];
  private slideInners: (HTMLElement | null)[];
  private sweeper: HTMLElement;
  private options: FanRibDeckOptions;
  private cornerSequence: Corner[];
  private railButtons: HTMLButtonElement[] = [];
  private seg: DeckSegments;
  private rafId = 0;
  private resizeObserver: ResizeObserver | null = null;
  private scrollHandler: () => void;
  private resizeHandler: () => void;
  private activeBladeKey = '';

  constructor(options: FanRibDeckOptions) {
    this.options = options;
    this.root = options.root;
    this.root.classList.add('frw-deck');

    const stageEl =
      options.stage ?? this.root.querySelector<HTMLElement>('[data-frw-stage]') ?? this.root;
    this.stage = stageEl;
    this.stage.classList.add('frw-deck-stage');

    const resolvedSlides =
      typeof options.slides === 'string'
        ? Array.from(this.stage.querySelectorAll<HTMLElement>(options.slides))
        : Array.isArray(options.slides)
          ? options.slides
          : Array.from(this.stage.querySelectorAll<HTMLElement>('[data-frw-slide]'));

    this.slides = resolvedSlides;
    this.slideInners = this.slides.map((slide) => {
      slide.classList.add('frw-deck-slide');
      const inner = slide.querySelector<HTMLElement>('[data-frw-inner]');
      if (inner) inner.classList.add('frw-deck-slide-inner');
      return inner;
    });

    const existingSpacer =
      options.spacer ?? this.root.querySelector<HTMLElement>('[data-frw-spacer]');
    if (existingSpacer) {
      this.spacer = existingSpacer;
    } else {
      this.spacer = document.createElement('div');
      this.root.appendChild(this.spacer);
    }
    this.spacer.classList.add('frw-deck-spacer');

    this.rail = options.rail ?? this.root.querySelector<HTMLElement>('[data-frw-rail]');

    const existingSweeper = this.stage.querySelector<HTMLElement>(':scope > .frw-sweeper');
    this.sweeper = existingSweeper ?? document.createElement('div');
    if (!existingSweeper) {
      this.sweeper.className = 'frw-sweeper';
      this.sweeper.setAttribute('aria-hidden', 'true');
      this.stage.appendChild(this.sweeper);
    }

    const seq = options.cornerSequence?.length ? options.cornerSequence : DEFAULT_CORNER_SEQUENCE;
    this.cornerSequence = seq.map((c) => normalizeCorner(c));

    this.seg = {
      stageH: 0,
      vw: 0,
      wipeLen: 600,
      extraH: this.slides.map(() => 0),
      wipeStarts: [0],
      wipeEnds: [0],
      restStarts: [0],
      restEnds: [0],
      totalRunwayPx: 0,
    };

    this.buildRail();
    this.syncLayout();

    this.scrollHandler = () => {
      if (!this.rafId) {
        this.rafId = requestAnimationFrame(() => this.update());
      }
    };
    this.resizeHandler = () => {
      this.syncLayout();
      this.update();
    };

    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    window.addEventListener('resize', this.resizeHandler, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.syncLayout();
        this.update();
      });
      this.resizeObserver.observe(this.stage);
    }

    this.update();
  }

  private getHeaderOffset(): number {
    const h = this.options.headerOffset;
    if (typeof h === 'function') return h();
    return h ?? 0;
  }

  private buildRail(): void {
    if (!this.rail) return;
    if (this.slides.length <= 1 || prefersReducedMotion(this.options.respectReducedMotion ?? true)) {
      this.rail.hidden = true;
      return;
    }

    this.rail.classList.add('frw-deck-rail');
    this.rail.innerHTML = '';
    this.railButtons = this.slides.map((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'frw-deck-rail-dot';
      btn.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      btn.innerHTML = `<span class="frw-deck-rail-num">${String(idx + 1).padStart(2, '0')}</span><span class="frw-deck-rail-tick"></span>`;
      btn.addEventListener('click', () => this.goToSlide(idx));
      this.rail?.appendChild(btn);
      return btn;
    });
  }

  public goToSlide(idx: number, behavior: ScrollBehavior = 'smooth'): void {
    if (idx < 0 || idx >= this.slides.length) return;
    const headerH = this.getHeaderOffset();
    if (prefersReducedMotion(this.options.respectReducedMotion ?? true)) {
      const top = Math.max(
        0,
        Math.round(window.scrollY + this.slides[idx].getBoundingClientRect().top - headerH)
      );
      window.scrollTo({ top, behavior: 'auto' });
      return;
    }

    const deckDocTop = Math.round(window.scrollY + this.root.getBoundingClientRect().top - headerH);
    const targetY = idx === 0 ? deckDocTop : Math.max(0, deckDocTop + this.seg.restStarts[idx] + 4);
    window.scrollTo({ top: targetY, behavior });
  }

  private resolveSlideSweep(idx: number): { corner: Corner; direction: SweepDirection } {
    const override = this.options.slideConfigs?.[idx];
    const corner = override?.corner
      ? normalizeCorner(override.corner)
      : this.cornerSequence[(Math.max(0, idx - 1)) % this.cornerSequence.length];

    let direction: SweepDirection;
    if (override?.direction) {
      direction = override.direction;
    } else if (Array.isArray(this.options.directionMode)) {
      direction =
        this.options.directionMode[(Math.max(0, idx - 1)) % this.options.directionMode.length] ??
        getNaturalInwardDirection(corner);
    } else if (this.options.directionMode === 'cw' || this.options.directionMode === 'ccw') {
      direction = this.options.directionMode;
    } else {
      direction = getNaturalInwardDirection(corner);
    }

    return { corner, direction };
  }

  public syncLayout(): void {
    const headerH = this.getHeaderOffset();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const stageH = Math.max(320, this.stage.clientHeight || Math.round(vh - headerH));
    const vw = this.stage.clientWidth || window.innerWidth || document.documentElement.clientWidth;

    if (prefersReducedMotion(this.options.respectReducedMotion ?? true)) {
      this.spacer.style.height = '0px';
      this.slides.forEach((s, i) => {
        s.style.clipPath = '';
        s.style.visibility = '';
        const inner = this.slideInners[i];
        if (inner) {
          inner.style.removeProperty('--frw-pan-y');
          inner.style.removeProperty('--frw-under-scale');
        }
      });
      return;
    }

    const extraH = this.slides.map((slide, i) => {
      const inner = this.slideInners[i];
      const measured = Math.max(inner?.scrollHeight ?? 0, slide.scrollHeight);
      return Math.max(0, Math.round(measured - stageH));
    });

    const minWipe = this.options.wipeDistancePx?.min ?? 440;
    const maxWipe = this.options.wipeDistancePx?.max ?? 720;
    const minPause = this.options.pauseDistancePx?.min ?? 90;
    const maxPause = this.options.pauseDistancePx?.max ?? 165;

    const wipeLen = Math.round(Math.max(minWipe, Math.min(maxWipe, stageH * 0.82)));
    const pauseLen = Math.round(Math.max(minPause, Math.min(maxPause, stageH * 0.16)));

    let cursor = (extraH[0] ?? 0) + 40;
    const wipeStarts = [0];
    const wipeEnds = [0];
    const restStarts = [0];
    const restEnds = [cursor];

    for (let i = 1; i < this.slides.length; i++) {
      const wStart = cursor;
      const wEnd = cursor + wipeLen;
      const rStart = wEnd;
      const tailPause = i === this.slides.length - 1 ? Math.round(pauseLen * 1.15) : pauseLen;
      const rEnd = rStart + (extraH[i] ?? 0) + tailPause;
      wipeStarts.push(wStart);
      wipeEnds.push(wEnd);
      restStarts.push(rStart);
      restEnds.push(rEnd);
      cursor = rEnd;
    }

    this.seg = {
      stageH,
      vw,
      wipeLen,
      extraH,
      wipeStarts,
      wipeEnds,
      restStarts,
      restEnds,
      totalRunwayPx: cursor,
    };

    this.spacer.style.height = `${cursor}px`;
  }

  public update(): void {
    this.rafId = 0;
    const headerH = this.getHeaderOffset();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const stageH = Math.max(320, this.stage.clientHeight || Math.round(vh - headerH));
    const vw = this.stage.clientWidth || window.innerWidth || document.documentElement.clientWidth;
    const activeClass = this.options.activeClass ?? 'is-active';
    const waitingClass = this.options.waitingClass ?? 'is-waiting';

    if (prefersReducedMotion(this.options.respectReducedMotion ?? true)) {
      this.slides.forEach((slide) => slide.classList.add(activeClass));
      return;
    }

    const deckRect = this.root.getBoundingClientRect();
    const pos = Math.max(0, Math.min(this.seg.totalRunwayPx, headerH - deckRect.top));

    const wipeP = this.slides.map((_, i) =>
      i === 0
        ? 1
        : clamp01((pos - this.seg.wipeStarts[i]) / Math.max(1, this.seg.wipeLen))
    );

    let baseIdx = 0;
    for (let i = 1; i < this.slides.length; i++) {
      if (wipeP[i] >= 1) baseIdx = i;
    }

    const wipingIdx =
      baseIdx + 1 < this.slides.length && wipeP[baseIdx + 1] > 0 && wipeP[baseIdx + 1] < 1
        ? baseIdx + 1
        : -1;

    const activeWipeFrac = wipingIdx > 0 ? wipeP[wipingIdx] : 0;
    const underScaleDelta = this.options.underScale ?? 0.015;
    let activeSnapshot: GeometrySnapshot | null = null;

    for (let i = 0; i < this.slides.length; i++) {
      const slide = this.slides[i];
      const inner = this.slideInners[i];
      const isVisible = i === baseIdx || i === wipingIdx;

      if (!isVisible) {
        slide.style.visibility = 'hidden';
        slide.style.clipPath = 'polygon(0px 0px, 0px 0px, 0px 0px)';
        if (i > 0 && wipeP[i] <= 0 && slide.classList.contains(activeClass)) {
          slide.classList.remove(activeClass);
          slide.classList.add(waitingClass);
        } else if (i > 0 && wipeP[i] >= 1 && !slide.classList.contains(activeClass)) {
          slide.classList.remove(waitingClass);
          slide.classList.add(activeClass);
        }
        continue;
      }

      slide.style.visibility = 'visible';

      if (i === baseIdx) {
        slide.style.clipPath = 'none';
        if (!slide.classList.contains(activeClass)) {
          slide.classList.remove(waitingClass);
          slide.classList.add(activeClass);
        }
        if (inner) {
          const panY =
            i === 0
              ? Math.min(this.seg.extraH[0] ?? 0, pos)
              : Math.max(0, Math.min(this.seg.extraH[i] ?? 0, pos - (this.seg.restStarts[i] ?? 0)));
          inner.style.setProperty('--frw-pan-y', `${-panY}px`);
          const underScale = wipingIdx > 0 ? 1 - underScaleDelta * activeWipeFrac : 1;
          inner.style.setProperty('--frw-under-scale', underScale.toFixed(4));
        }
      } else if (i === wipingIdx) {
        const p = wipeP[i];
        if (p >= 0.14 && !slide.classList.contains(activeClass)) {
          slide.classList.remove(waitingClass);
          slide.classList.add(activeClass);
        } else if (p < 0.04 && slide.classList.contains(activeClass)) {
          slide.classList.remove(activeClass);
          slide.classList.add(waitingClass);
        }
        if (inner) {
          inner.style.setProperty('--frw-pan-y', '0px');
          inner.style.setProperty('--frw-under-scale', '1');
        }
        const { corner, direction } = this.resolveSlideSweep(i);
        const snap = computeGeometrySnapshot(p, vw, stageH, corner, direction, this.options);
        slide.style.clipPath = snap.clipPath;
        activeSnapshot = snap;
      }
    }

    if (wipingIdx > 0 && activeSnapshot) {
      const slideCfg = this.options.slideConfigs?.[wipingIdx];
      const bladeCfg = slideCfg?.blade ?? this.options.blade ?? 'lacquer-ivory';
      const bladeKey = `${wipingIdx}:${typeof bladeCfg === 'string' ? bladeCfg : 'custom'}`;
      if (this.activeBladeKey !== bladeKey) {
        this.activeBladeKey = bladeKey;
        mountBlade(this.sweeper, bladeCfg, slideCfg?.bladePalette);
      }
      if (bladeCfg === 'none') {
        this.sweeper.style.opacity = '0';
      } else {
        this.sweeper.style.opacity = activeSnapshot.bladeOpacity.toFixed(3);
        this.sweeper.style.transform = activeSnapshot.bladeTransform;
      }
    } else {
      this.sweeper.style.opacity = '0';
    }

    const activeIdx = wipingIdx > 0 && activeWipeFrac > 0.5 ? wipingIdx : baseIdx;
    this.railButtons.forEach((btn, idx) => {
      btn.setAttribute('aria-current', idx === activeIdx ? 'true' : 'false');
    });

    this.options.onChange?.({
      activeIndex: activeIdx,
      wipingIndex: wipingIdx,
      wipeProgress: activeWipeFrac,
      snapshot: activeSnapshot,
    });
  }

  public destroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('scroll', this.scrollHandler);
    window.removeEventListener('resize', this.resizeHandler);
    this.resizeObserver?.disconnect();
    this.sweeper.remove();
  }
}

export function createFanRibWipe(options: FanRibWipeOptions): FanRibWipe {
  return new FanRibWipe(options);
}

export function createFanRibDeck(options: FanRibDeckOptions): FanRibDeck {
  return new FanRibDeck(options);
}
