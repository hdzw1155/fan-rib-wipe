import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
  type Ref,
} from 'vue';
import { FanRibWipe } from '../core/FanRibWipe';
import type {
  BladePalette,
  BladePreset,
  CornerAlias,
  CustomBladeConfig,
  SweepDirection,
} from '../core/types';

export interface UseVueFanRibWipeOptions {
  corner?: Ref<CornerAlias> | CornerAlias;
  direction?: Ref<SweepDirection> | SweepDirection;
  blade?: Ref<BladePreset | CustomBladeConfig> | BladePreset | CustomBladeConfig;
  progress?: Ref<number> | number;
  durationMs?: number;
}

export function useFanRibWipe(options: UseVueFanRibWipeOptions = {}) {
  const containerRef = ref<HTMLElement | null>(null);
  const fromRef = ref<HTMLElement | null>(null);
  const toRef = ref<HTMLElement | null>(null);
  const instance = ref<FanRibWipe | null>(null);

  const readVal = <T>(v: Ref<T> | T | undefined, fallback: T): T => {
    if (v === undefined) return fallback;
    return typeof v === 'object' && v !== null && 'value' in v ? (v as Ref<T>).value : v;
  };

  onMounted(() => {
    if (!containerRef.value || !toRef.value) return;
    const wipe = new FanRibWipe({
      container: containerRef.value,
      fromElement: fromRef.value,
      toElement: toRef.value,
      corner: readVal(options.corner, 'top-left'),
      direction: readVal(options.direction, 'cw'),
      blade: readVal(options.blade, 'lacquer-ivory'),
      durationMs: options.durationMs,
    });
    wipe.setProgress(readVal(options.progress, 0));
    instance.value = wipe;
  });

  watch(
    () => readVal(options.progress, 0),
    (p) => {
      instance.value?.setProgress(p);
    }
  );

  watch(
    () => readVal(options.corner, 'top-left'),
    (c) => {
      instance.value?.setCorner(c);
    }
  );

  watch(
    () => readVal(options.direction, 'cw'),
    (d) => {
      instance.value?.setDirection(d);
    }
  );

  onBeforeUnmount(() => {
    instance.value?.destroy();
    instance.value = null;
  });

  return {
    containerRef,
    fromRef,
    toRef,
    instance,
    play: (ms?: number) => instance.value?.play(ms) ?? Promise.resolve(),
    reverse: (ms?: number) => instance.value?.reverse(ms) ?? Promise.resolve(),
  };
}

export const FanRibWipeView = defineComponent({
  name: 'FanRibWipeView',
  props: {
    corner: { type: String as PropType<CornerAlias>, default: 'top-left' },
    direction: { type: String as PropType<SweepDirection>, default: 'cw' },
    blade: {
      type: [String, Object] as PropType<BladePreset | CustomBladeConfig>,
      default: 'lacquer-ivory',
    },
    bladePalette: { type: Object as PropType<Partial<BladePalette>>, default: undefined },
    progress: { type: Number, default: 0 },
    durationMs: { type: Number, default: 850 },
  },
  setup(props, { slots, expose }) {
    const containerRef = ref<HTMLElement | null>(null);
    const fromRef = ref<HTMLElement | null>(null);
    const toRef = ref<HTMLElement | null>(null);
    let wipe: FanRibWipe | null = null;

    onMounted(() => {
      if (!containerRef.value || !toRef.value) return;
      wipe = new FanRibWipe({
        container: containerRef.value,
        fromElement: fromRef.value,
        toElement: toRef.value,
        corner: props.corner,
        direction: props.direction,
        blade: props.blade,
        bladePalette: props.bladePalette,
        durationMs: props.durationMs,
      });
      wipe.setProgress(props.progress);
    });

    watch(
      () => props.progress,
      (p) => wipe?.setProgress(p)
    );
    watch(
      () => props.corner,
      (c) => wipe?.setCorner(c)
    );
    watch(
      () => props.direction,
      (d) => wipe?.setDirection(d)
    );
    watch(
      () => [props.blade, props.bladePalette] as const,
      ([b, pal]) => wipe?.setBlade(b, pal)
    );

    onBeforeUnmount(() => {
      wipe?.destroy();
      wipe = null;
    });

    expose({
      play: (ms?: number) => wipe?.play(ms),
      reverse: (ms?: number) => wipe?.reverse(ms),
      setProgress: (p: number) => wipe?.setProgress(p),
    });

    return () =>
      h('div', { ref: containerRef, class: 'frw-container' }, [
        h('div', { ref: fromRef, class: 'frw-layer-base' }, slots.from?.()),
        h('div', { ref: toRef, class: 'frw-layer-incoming' }, slots.to?.()),
      ]);
  },
});
