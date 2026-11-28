import type {
  Corner,
  CornerAlias,
  EasingMode,
  GeometrySnapshot,
  SweepDirection,
  SweepGeometryOptions,
} from './types';

const CORNER_MAP: Record<CornerAlias, Corner> = {
  'top-left': 'top-left',
  tl: 'top-left',
  'top-right': 'top-right',
  tr: 'top-right',
  'bottom-right': 'bottom-right',
  br: 'bottom-right',
  'bottom-left': 'bottom-left',
  bl: 'bottom-left',
};

export const DEFAULT_CORNER_SEQUENCE: Corner[] = [
  'top-left',
  'top-right',
  'bottom-right',
  'bottom-left',
];

export function normalizeCorner(corner: CornerAlias = 'top-left'): Corner {
  return CORNER_MAP[corner] ?? 'top-left';
}

export function getNaturalInwardDirection(corner: Corner): SweepDirection {
  // Sweeping inward from the horizontal adjacent edge mirrors the original WearEars rhythm:
  // TL -> CW (+x to +y), TR -> CCW (-x to +y), BR -> CW (-x to -y), BL -> CCW (+x to -y)
  return corner === 'top-left' || corner === 'bottom-right' ? 'cw' : 'ccw';
}

export interface SweepBasis {
  corner: Corner;
  direction: SweepDirection;
  dirSign: 1 | -1;
  startEdge: 'horizontal' | 'vertical';
  cx: number;
  cy: number;
  /** Unit vector along the sweep starting edge (theta = 0). */
  ex: number;
  ey: number;
  /** Unit vector along the sweep ending edge (theta = 90). */
  fx: number;
  fy: number;
  /** Base screen-space rotation angle in degrees of `e` (0 = +x, 90 = +y, 180 = -x, -90 = -y). */
  baseAngleDeg: number;
}

/**
 * Resolves the exact corner coordinates, local orthonormal frame `(e_start, e_end)`,
 * and screen-space starting angle for any `(corner, direction)` pair.
 */
export function resolveSweepBasis(
  cornerAlias: CornerAlias,
  direction: SweepDirection,
  vw: number,
  vh: number
): SweepBasis {
  const corner = normalizeCorner(cornerAlias);
  const dirSign: 1 | -1 = direction === 'cw' ? 1 : -1;

  // For each corner, define the CW and CCW start-to-end edge basis vectors in screen space (x right, y down).
  switch (corner) {
    case 'top-left':
      if (direction === 'cw') {
        return {
          corner,
          direction,
          dirSign,
          startEdge: 'horizontal',
          cx: 0,
          cy: 0,
          ex: 1,
          ey: 0,
          fx: 0,
          fy: 1,
          baseAngleDeg: 0,
        };
      }
      return {
        corner,
        direction,
        dirSign,
        startEdge: 'vertical',
        cx: 0,
        cy: 0,
        ex: 0,
        ey: 1,
        fx: 1,
        fy: 0,
        baseAngleDeg: 90,
      };

    case 'top-right':
      if (direction === 'ccw') {
        return {
          corner,
          direction,
          dirSign,
          startEdge: 'horizontal',
          cx: vw,
          cy: 0,
          ex: -1,
          ey: 0,
          fx: 0,
          fy: 1,
          baseAngleDeg: 180,
        };
      }
      return {
        corner,
        direction,
        dirSign,
        startEdge: 'vertical',
        cx: vw,
        cy: 0,
        ex: 0,
        ey: 1,
        fx: -1,
        fy: 0,
        baseAngleDeg: 90,
      };

    case 'bottom-right':
      if (direction === 'cw') {
        return {
          corner,
          direction,
          dirSign,
          startEdge: 'horizontal',
          cx: vw,
          cy: vh,
          ex: -1,
          ey: 0,
          fx: 0,
          fy: -1,
          baseAngleDeg: 180,
        };
      }
      return {
        corner,
        direction,
        dirSign,
        startEdge: 'vertical',
        cx: vw,
        cy: vh,
        ex: 0,
        ey: -1,
        fx: -1,
        fy: 0,
        baseAngleDeg: -90,
      };

    case 'bottom-left':
      if (direction === 'ccw') {
        return {
          corner,
          direction,
          dirSign,
          startEdge: 'horizontal',
          cx: 0,
          cy: vh,
          ex: 1,
          ey: 0,
          fx: 0,
          fy: -1,
          baseAngleDeg: 0,
        };
      }
      return {
        corner,
        direction,
        dirSign,
        startEdge: 'vertical',
        cx: 0,
        cy: vh,
        ex: 0,
        ey: -1,
        fx: 1,
        fy: 0,
        baseAngleDeg: -90,
      };
  }
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeProgress(rawP: number, easing: EasingMode = 'cosine'): number {
  const t = clamp01(rawP);
  if (typeof easing === 'function') {
    return clamp01(easing(t));
  }
  switch (easing) {
    case 'linear':
      return t;
    case 'cubic-in-out':
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'cosine':
    default:
      return 0.5 * (1 - Math.cos(Math.PI * t));
  }
}

/**
 * Converts normalized wipe progress `[0..1]` into sweep angle `thetaDeg` using
 * constant-perimeter arc-length compensation so non-square viewports never appear
 * to accelerate along the short edge or stall on the long edge.
 */
export function progressToTheta(
  rawP: number,
  vw: number,
  vh: number,
  cornerAlias: CornerAlias = 'top-left',
  direction: SweepDirection = 'cw',
  options: SweepGeometryOptions = {}
): { easedP: number; thetaDeg: number; startEdge: 'horizontal' | 'vertical' } {
  const safeW = Math.max(1, vw);
  const safeH = Math.max(1, vh);
  const basis = resolveSweepBasis(cornerAlias, direction, safeW, safeH);

  const overscanStartDeg = options.overscanStartDeg ?? -4;
  const overscanEndDeg = options.overscanEndDeg ?? 95;
  const overscanFraction = Math.max(0, Math.min(0.25, options.overscanFraction ?? 0.04));

  const u = easeProgress(rawP, options.easing ?? 'cosine');

  if (overscanFraction > 0 && u < overscanFraction) {
    const thetaDeg = overscanStartDeg + (0 - overscanStartDeg) * (u / overscanFraction);
    return { easedP: u, thetaDeg, startEdge: basis.startEdge };
  }

  if (overscanFraction > 0 && u > 1 - overscanFraction) {
    const thetaDeg = 90 + (overscanEndDeg - 90) * ((u - (1 - overscanFraction)) / overscanFraction);
    return { easedP: u, thetaDeg, startEdge: basis.startEdge };
  }

  const activeSpan = Math.max(0.001, 1 - 2 * overscanFraction);
  const s = clamp01((u - overscanFraction) / activeSpan);

  // Span along start edge and span perpendicular to start edge:
  const startSpan = basis.startEdge === 'horizontal' ? safeW : safeH;
  const endSpan = basis.startEdge === 'horizontal' ? safeH : safeW;

  const perimeter = startSpan + endSpan;
  const d = s * perimeter;

  const rad =
    d <= endSpan
      ? Math.atan2(d, startSpan)
      : Math.atan2(endSpan, Math.max(0, startSpan - (d - endSpan)));

  return {
    easedP: u,
    thetaDeg: (rad * 180) / Math.PI,
    startEdge: basis.startEdge,
  };
}

export function computeArcRadius(
  vw: number,
  vh: number,
  options: Pick<SweepGeometryOptions, 'radiusMultiplier' | 'radiusPaddingPx'> = {}
): number {
  const mult = options.radiusMultiplier ?? 1.65;
  const pad = options.radiusPaddingPx ?? 240;
  return Math.max(Math.max(1, vw), Math.max(1, vh)) * mult + pad;
}

/**
 * Generates an exact CSS `clip-path` polygon string for the incoming layer
 * at angle `thetaDeg` anchored at `corner`, sweeping in `direction`.
 */
export function computeSweepClip(
  thetaDeg: number,
  vw: number,
  vh: number,
  cornerAlias: CornerAlias = 'top-left',
  direction: SweepDirection = 'cw',
  options: Pick<SweepGeometryOptions, 'radiusMultiplier' | 'radiusPaddingPx'> = {}
): string {
  const safeW = Math.max(1, vw);
  const safeH = Math.max(1, vh);
  const basis = resolveSweepBasis(cornerAlias, direction, safeW, safeH);

  if (thetaDeg <= 0.02) {
    const cx = basis.cx.toFixed(1);
    const cy = basis.cy.toFixed(1);
    return `polygon(${cx}px ${cy}px, ${cx}px ${cy}px, ${cx}px ${cy}px)`;
  }

  if (thetaDeg >= 89.98) {
    return 'none';
  }

  const r = computeArcRadius(safeW, safeH, options);
  const tanT = Math.tan((thetaDeg * Math.PI) / 180);

  const toScreen = (u: number, v: number): [number, number] => [
    basis.cx + u * basis.ex + v * basis.fx,
    basis.cy + u * basis.ey + v * basis.fy,
  ];

  const localPts: [number, number][] =
    thetaDeg <= 45
      ? [
          [0, 0],
          [r, 0],
          [r, r * tanT],
        ]
      : [
          [0, 0],
          [r, 0],
          [r, r],
          [r / tanT, r],
        ];

  const screenPts = localPts.map(([u, v]) => toScreen(u, v));
  return `polygon(${screenPts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
}

/**
 * Computes the CSS `transform` string aligning a horizontal blade (pivot at origin, extending +x)
 * onto the exact leading ray of the rotational wipe.
 */
export function computeBladeTransform(
  thetaDeg: number,
  vw: number,
  vh: number,
  cornerAlias: CornerAlias = 'top-left',
  direction: SweepDirection = 'cw',
  mirrorWithDirection = true
): string {
  const basis = resolveSweepBasis(cornerAlias, direction, Math.max(1, vw), Math.max(1, vh));
  const screenAngle = basis.baseAngleDeg + basis.dirSign * thetaDeg;
  const cx = Math.round(basis.cx);
  const cy = Math.round(basis.cy);
  const scalePart = mirrorWithDirection && basis.dirSign < 0 ? ' scaleY(-1)' : '';
  return `translate3d(${cx}px, ${cy}px, 0) rotate(${screenAngle.toFixed(3)}deg)${scalePart}`;
}

export function computeBladeOpacity(
  thetaDeg: number,
  overscanStartDeg = -4,
  overscanEndDeg = 95
): number {
  if (thetaDeg < 0) {
    const span = Math.max(0.5, -overscanStartDeg);
    return clamp01(1 - -thetaDeg / span);
  }
  if (thetaDeg > 90) {
    const span = Math.max(0.5, overscanEndDeg - 90);
    return clamp01(1 - (thetaDeg - 90) / span);
  }
  return 1;
}

export function computeGeometrySnapshot(
  rawP: number,
  vw: number,
  vh: number,
  cornerAlias: CornerAlias = 'top-left',
  direction: SweepDirection = 'cw',
  options: SweepGeometryOptions = {}
): GeometrySnapshot {
  const corner = normalizeCorner(cornerAlias);
  const clampedRaw = clamp01(rawP);
  const { easedP, thetaDeg, startEdge } = progressToTheta(
    clampedRaw,
    vw,
    vh,
    corner,
    direction,
    options
  );
  const clipPath = computeSweepClip(thetaDeg, vw, vh, corner, direction, options);
  const bladeTransform = computeBladeTransform(
    thetaDeg,
    vw,
    vh,
    corner,
    direction,
    options.mirrorWithDirection ?? true
  );
  const bladeOpacity = computeBladeOpacity(
    thetaDeg,
    options.overscanStartDeg ?? -4,
    options.overscanEndDeg ?? 95
  );
  const arcRadiusPx = computeArcRadius(vw, vh, options);

  const phase: GeometrySnapshot['phase'] =
    thetaDeg <= 0.02
      ? 'idle-start'
      : thetaDeg >= 89.98
        ? 'idle-end'
        : thetaDeg <= 45
          ? 'triangle'
          : 'quad';

  return {
    rawP: clampedRaw,
    easedP,
    corner,
    direction,
    startEdge,
    thetaDeg,
    clipPath,
    bladeTransform,
    bladeOpacity,
    arcRadiusPx,
    phase,
  };
}
