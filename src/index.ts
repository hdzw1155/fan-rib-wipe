import './core/styles.css';

export { FanRibWipe, FanRibDeck, createFanRibWipe, createFanRibDeck } from './core/FanRibWipe';
export { BLADE_PALETTES, applyBladePalette, mountBlade } from './core/blades';
export {
  DEFAULT_CORNER_SEQUENCE,
  clamp01,
  computeArcRadius,
  computeBladeOpacity,
  computeBladeTransform,
  computeGeometrySnapshot,
  computeSweepClip,
  easeProgress,
  getNaturalInwardDirection,
  normalizeCorner,
  progressToTheta,
  resolveSweepBasis,
} from './core/geometry';

export type {
  BladePalette,
  BladePreset,
  Corner,
  CornerAlias,
  CustomBladeConfig,
  DeckSlideConfig,
  EasingMode,
  FanRibDeckOptions,
  FanRibWipeOptions,
  GeometrySnapshot,
  SweepDirection,
  SweepGeometryOptions,
} from './core/types';
