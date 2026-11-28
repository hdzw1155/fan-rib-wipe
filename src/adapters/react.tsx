import { createElement, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { FanRibWipe } from '../core/FanRibWipe';
import type {
  BladePalette,
  BladePreset,
  CornerAlias,
  CustomBladeConfig,
  GeometrySnapshot,
  SweepDirection,
  SweepGeometryOptions,
} from '../core/types';

export interface UseFanRibWipeOptions extends SweepGeometryOptions {
  corner?: CornerAlias;
  direction?: SweepDirection;
  blade?: BladePreset | CustomBladeConfig;
  bladePalette?: Partial<BladePalette>;
  progress?: number;
  underScale?: number;
  durationMs?: number;
  respectReducedMotion?: boolean;
  onProgress?: (snapshot: GeometrySnapshot) => void;
  onComplete?: (direction: 'forward' | 'reverse') => void;
}

export function useFanRibWipe(options: UseFanRibWipeOptions = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fromRef = useRef<HTMLDivElement | null>(null);
  const toRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<FanRibWipe | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const toEl = toRef.current;
    if (!container || !toEl) return;

    const wipe = new FanRibWipe({
      container,
      fromElement: fromRef.current,
      toElement: toEl,
      corner: options.corner,
      direction: options.direction,
      blade: options.blade,
      bladePalette: options.bladePalette,
      underScale: options.underScale,
      durationMs: options.durationMs,
      respectReducedMotion: options.respectReducedMotion,
      easing: options.easing,
      overscanStartDeg: options.overscanStartDeg,
      overscanEndDeg: options.overscanEndDeg,
      overscanFraction: options.overscanFraction,
      mirrorWithDirection: options.mirrorWithDirection,
      onProgress: options.onProgress,
      onComplete: options.onComplete,
    });

    instanceRef.current = wipe;
    if (typeof options.progress === 'number') {
      wipe.setProgress(options.progress);
    }

    return () => {
      wipe.destroy();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const wipe = instanceRef.current;
    if (!wipe) return;
    if (options.corner) wipe.setCorner(options.corner);
  }, [options.corner]);

  useEffect(() => {
    const wipe = instanceRef.current;
    if (!wipe) return;
    if (options.direction) wipe.setDirection(options.direction);
  }, [options.direction]);

  useEffect(() => {
    const wipe = instanceRef.current;
    if (!wipe) return;
    if (options.blade) wipe.setBlade(options.blade, options.bladePalette);
  }, [options.blade, options.bladePalette]);

  useEffect(() => {
    const wipe = instanceRef.current;
    if (!wipe || typeof options.progress !== 'number') return;
    wipe.setProgress(options.progress);
  }, [options.progress]);

  return {
    containerRef,
    fromRef,
    toRef,
    getInstance: () => instanceRef.current,
    play: (durationMs?: number) => instanceRef.current?.play(durationMs) ?? Promise.resolve(),
    reverse: (durationMs?: number) => instanceRef.current?.reverse(durationMs) ?? Promise.resolve(),
    setProgress: (p: number) => instanceRef.current?.setProgress(p),
  };
}

export interface FanRibWipeViewProps extends UseFanRibWipeOptions {
  from: ReactNode;
  to: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function FanRibWipeView(props: FanRibWipeViewProps) {
  const { from, to, className, style, ...wipeOptions } = props;
  const { containerRef, fromRef, toRef } = useFanRibWipe(wipeOptions);

  return createElement(
    'div',
    {
      ref: containerRef,
      className: ['frw-container', className].filter(Boolean).join(' '),
      style,
    },
    createElement('div', { ref: fromRef, className: 'frw-layer-base' }, from),
    createElement('div', { ref: toRef, className: 'frw-layer-incoming' }, to)
  );
}
