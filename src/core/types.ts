export type Corner = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left';

export type CornerAlias = Corner | 'tl' | 'tr' | 'br' | 'bl';

export type SweepDirection = 'cw' | 'ccw';

export type EasingMode = 'cosine' | 'linear' | 'cubic-in-out' | ((t: number) => number);

export type BladePreset =
  | 'lacquer-ivory'
  | 'lacquer-ebony'
  | 'lacquer-cobalt'
  | 'bad-apple'
  | 'architectural-line'
  | 'none';

export interface BladePalette {
  hi: string;
  mid: string;
  core: string;
  deep: string;
  edge: string;
  rim: string;
  bottomEdge: string;
  grainDark: string;
  grainLight: string;
  shadow: string;
  rivetColor?: string;
  inlayColor?: string;
}

export interface CustomBladeConfig {
  /** Custom HTML/SVG markup string or DOM element. Pivot is expected at `(pivotX, pivotY)` along local `+x` axis. */
  element?: HTMLElement | SVGElement | string;
  /** X coordinate of pivot point inside the element in CSS pixels (default 24). */
  pivotX?: number;
  /** Y coordinate of pivot point inside the element in CSS pixels (default 19). */
  pivotY?: number;
  /** Custom image URL used as the rotating rib/mask strip. */
  imageUrl?: string;
  /** Height in px when rendering `imageUrl` or architectural blades (default 38). */
  thicknessPx?: number;
}

export interface SweepGeometryOptions {
  easing?: EasingMode;
  /** Angle in degrees before the wipe crosses the viewport corner (default -4). */
  overscanStartDeg?: number;
  /** Angle in degrees after the wipe passes the far corner (default 95). */
  overscanEndDeg?: number;
  /** Fraction of normalized timeline [0..1] dedicated to start/end overscan (default 0.04). */
  overscanFraction?: number;
  /** Safety radius multiplier beyond `max(vw, vh)` to guarantee full coverage (default 1.65). */
  radiusMultiplier?: number;
  /** Constant extra pixels added to arc radius (default 240). */
  radiusPaddingPx?: number;
  /** Whether asymmetric blades mirror along local Y on CCW sweeps so bevel faces leading edge (default true). */
  mirrorWithDirection?: boolean;
}

export interface GeometrySnapshot {
  rawP: number;
  easedP: number;
  corner: Corner;
  direction: SweepDirection;
  startEdge: 'horizontal' | 'vertical';
  thetaDeg: number;
  clipPath: string;
  bladeTransform: string;
  bladeOpacity: number;
  arcRadiusPx: number;
  phase: 'idle-start' | 'triangle' | 'quad' | 'idle-end';
}

export interface FanRibWipeOptions extends SweepGeometryOptions {
  /** Container element where `.frw-stage` / sweeper operates, or overlay target. */
  container: HTMLElement;
  /** Base / current layer element. */
  fromElement?: HTMLElement | null;
  /** Incoming revealed layer element. */
  toElement: HTMLElement;
  /** Pivot corner (default `'top-left'`). */
  corner?: CornerAlias;
  /** Rotation direction (`'cw'` or `'ccw'`, default `'cw'`). */
  direction?: SweepDirection;
  /** Built-in blade style or `'none'` (default `'lacquer-ivory'`). */
  blade?: BladePreset | CustomBladeConfig;
  /** Optional custom surface color/palette applied to built-in lacquer blade. */
  bladePalette?: Partial<BladePalette>;
  /** Subtle scale-down applied to outgoing `fromElement` during sweep (default `0.015`, `0` disables). */
  underScale?: number;
  /** Duration in ms for imperative `play()` / `reverse()` transitions (default `850`). */
  durationMs?: number;
  /** Respect `prefers-reduced-motion: reduce` by fading/snapping without wide sweeping (default `true`). */
  respectReducedMotion?: boolean;
  /** Callback fired on every visual frame / progress update. */
  onProgress?: (snapshot: GeometrySnapshot) => void;
  /** Callback fired when an animated `play()` or `reverse()` completes. */
  onComplete?: (direction: 'forward' | 'reverse') => void;
}

export interface DeckSlideConfig {
  /** Override corner for entering this slide. */
  corner?: CornerAlias;
  /** Override sweep direction for entering this slide. */
  direction?: SweepDirection;
  /** Built-in blade preset or custom blade for entering this slide. */
  blade?: BladePreset | CustomBladeConfig;
  /** Optional custom palette for the blade entering this slide. */
  bladePalette?: Partial<BladePalette>;
}

export interface FanRibDeckOptions extends SweepGeometryOptions {
  /** Outer sticky-runway root container containing `.frw-stage`, `.frw-spacer`, and slide elements. */
  root: HTMLElement;
  /** CSS selector or explicit array for slides inside stage (default `'[data-frw-slide]'`). */
  slides?: string | HTMLElement[];
  /** Explicit stage viewport element (defaults to `[data-frw-stage]` or first matching element). */
  stage?: HTMLElement | null;
  /** Scroll spacer runway element (defaults to `[data-frw-spacer]` or auto-created). */
  spacer?: HTMLElement | null;
  /** Optional side rail indicator container (`[data-frw-rail]`). */
  rail?: HTMLElement | null;
  /** Fixed header height in px or callback subtracted from viewport height (default `0`). */
  headerOffset?: number | (() => number);
  /** Sequence of corners cycled across transitions (default `['top-left', 'top-right', 'bottom-right', 'bottom-left']`). */
  cornerSequence?: CornerAlias[];
  /** Sequence of sweep directions (`'auto'` alternates horizontal-start natural directions: `cw, ccw, cw, ccw` like WearEars). */
  directionMode?: 'auto' | SweepDirection | SweepDirection[];
  /** Default blade preset or custom config. */
  blade?: BladePreset | CustomBladeConfig;
  /** Per-slide overrides indexed by slide index (`0..N-1`). */
  slideConfigs?: Record<number, DeckSlideConfig>;
  /** Under-slide scale reduction during incoming wipe (default `0.015`). */
  underScale?: number;
  /** Min/max scroll runway px per wipe transition (default `{ min: 440, max: 720 }`). */
  wipeDistancePx?: { min?: number; max?: number };
  /** Pause runway px before tall-slide scrolling (default `{ min: 90, max: 165 }`). */
  pauseDistancePx?: { min?: number; max?: number };
  /** Class toggled when slide is active (default `'is-active'`). */
  activeClass?: string;
  /** Class toggled when slide is waiting before reveal (default `'is-waiting'`). */
  waitingClass?: string;
  /** Respect `prefers-reduced-motion: reduce` (default `true`). */
  respectReducedMotion?: boolean;
  /** Called whenever active slide or transition progress updates. */
  onChange?: (info: {
    activeIndex: number;
    wipingIndex: number;
    wipeProgress: number;
    snapshot: GeometrySnapshot | null;
  }) => void;
}
