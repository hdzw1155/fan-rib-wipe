import type { BladePalette, BladePreset, CustomBladeConfig } from './types';

let bladeUid = 0;

export const BLADE_PALETTES: Record<'ivory' | 'ebony' | 'cobalt' | 'sunk', BladePalette> = {
  ivory: {
    hi: '#FFFFFF',
    mid: '#FBFBF9',
    core: '#F4F4F0',
    deep: '#E8E8E2',
    edge: '#D5D5CC',
    rim: 'rgba(255, 255, 255, 0.94)',
    bottomEdge: 'rgba(20, 20, 19, 0.14)',
    grainDark: 'rgba(20, 20, 19, 0.035)',
    grainLight: 'rgba(255, 255, 255, 0.45)',
    shadow: 'drop-shadow(0 8px 20px rgba(20, 20, 19, 0.14)) drop-shadow(0 2px 5px rgba(20, 20, 19, 0.08))',
    rivetColor: '#C5C3B8',
    inlayColor: 'rgba(20, 20, 19, 0.16)',
  },
  sunk: {
    hi: '#FAF9F6',
    mid: '#F4F3EE',
    core: '#EEEDE7',
    deep: '#E1DFD7',
    edge: '#CECCC2',
    rim: 'rgba(255, 255, 255, 0.90)',
    bottomEdge: 'rgba(20, 20, 19, 0.16)',
    grainDark: 'rgba(20, 20, 19, 0.04)',
    grainLight: 'rgba(255, 255, 255, 0.36)',
    shadow: 'drop-shadow(0 8px 20px rgba(20, 20, 19, 0.15)) drop-shadow(0 2px 5px rgba(20, 20, 19, 0.09))',
    rivetColor: '#B8B5A8',
    inlayColor: 'rgba(20, 20, 19, 0.18)',
  },
  ebony: {
    hi: '#2E2E2C',
    mid: '#20201F',
    core: '#141413',
    deep: '#0C0C0B',
    edge: '#050505',
    rim: 'rgba(255, 255, 255, 0.16)',
    bottomEdge: 'rgba(0, 0, 0, 0.65)',
    grainDark: 'rgba(0, 0, 0, 0.32)',
    grainLight: 'rgba(255, 255, 255, 0.055)',
    shadow: 'drop-shadow(0 12px 26px rgba(0, 0, 0, 0.44)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.28))',
    rivetColor: '#E2D7B4',
    inlayColor: 'rgba(226, 215, 180, 0.38)',
  },
  cobalt: {
    hi: '#3C5B9E',
    mid: '#2E4986',
    core: '#233B70',
    deep: '#192B55',
    edge: '#111F3F',
    rim: 'rgba(255, 255, 255, 0.22)',
    bottomEdge: 'rgba(10, 18, 38, 0.55)',
    grainDark: 'rgba(0, 0, 0, 0.22)',
    grainLight: 'rgba(255, 255, 255, 0.09)',
    shadow: 'drop-shadow(0 10px 24px rgba(17, 31, 63, 0.38)) drop-shadow(0 2px 6px rgba(17, 31, 63, 0.24))',
    rivetColor: '#E6DEC8',
    inlayColor: 'rgba(230, 222, 200, 0.42)',
  },
};

export function applyBladePalette(el: HTMLElement, palette: Partial<BladePalette>): void {
  if (palette.hi) el.style.setProperty('--frw-rib-hi', palette.hi);
  if (palette.mid) el.style.setProperty('--frw-rib-mid', palette.mid);
  if (palette.core) el.style.setProperty('--frw-rib-core', palette.core);
  if (palette.deep) el.style.setProperty('--frw-rib-deep', palette.deep);
  if (palette.edge) el.style.setProperty('--frw-rib-edge', palette.edge);
  if (palette.rim) el.style.setProperty('--frw-rib-rim', palette.rim);
  if (palette.bottomEdge) el.style.setProperty('--frw-rib-bottom-edge', palette.bottomEdge);
  if (palette.grainDark) el.style.setProperty('--frw-rib-grain-dark', palette.grainDark);
  if (palette.grainLight) el.style.setProperty('--frw-rib-grain-light', palette.grainLight);
  if (palette.shadow) el.style.setProperty('--frw-blade-shadow', palette.shadow);
  if (palette.rivetColor) el.style.setProperty('--frw-rivet-color', palette.rivetColor);
  if (palette.inlayColor) el.style.setProperty('--frw-inlay-color', palette.inlayColor);
}

function createSculptedRibSvg(): string {
  bladeUid += 1;
  const id = bladeUid;
  const clipId = `frw-rib-clip-${id}`;
  const bodyGradId = `frw-rib-body-${id}`;
  const rivetGradId = `frw-rib-rivet-${id}`;
  const filigreeClipId = `frw-rib-filigree-${id}`;

  return `
    <svg class="frw-rib-svg" viewBox="0 0 3024 38" width="3024" height="38" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <path d="M 12,15 Q 24,5 56,5 L 3024,5 L 3024,33 L 56,33 Q 24,33 12,23 Q 8,19 12,15 Z" />
        </clipPath>
        <linearGradient id="${bodyGradId}" x1="0" y1="5" x2="0" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="var(--frw-rib-hi, #FFFFFF)" />
          <stop offset="16%" stop-color="var(--frw-rib-mid, #FBFBF9)" />
          <stop offset="52%" stop-color="var(--frw-rib-core, #F4F4F0)" />
          <stop offset="86%" stop-color="var(--frw-rib-deep, #E8E8E2)" />
          <stop offset="100%" stop-color="var(--frw-rib-edge, #D5D5CC)" />
        </linearGradient>
        <radialGradient id="${rivetGradId}" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92" />
          <stop offset="48%" stop-color="var(--frw-rivet-color, #C5C3B8)" />
          <stop offset="100%" stop-color="#6F6D64" />
        </radialGradient>
        <clipPath id="${filigreeClipId}">
          <rect x="66" y="7" width="380" height="24" rx="2" />
        </clipPath>
      </defs>
      <g clip-path="url(#${clipId})">
        <rect x="0" y="5" width="3024" height="28" fill="url(#${bodyGradId})" />
        <line x1="50" y1="11" x2="3024" y2="11" stroke="var(--frw-rib-grain-light, rgba(255,255,255,0.45))" stroke-width="1" />
        <line x1="50" y1="22" x2="3024" y2="22" stroke="var(--frw-rib-grain-dark, rgba(20,20,19,0.035))" stroke-width="1" />
        <line x1="50" y1="27" x2="3024" y2="27" stroke="var(--frw-rib-grain-dark, rgba(20,20,19,0.035))" stroke-width="0.9" />
        <g clip-path="url(#${filigreeClipId})" fill="none" stroke="var(--frw-inlay-color, rgba(20,20,19,0.16))">
          <rect x="74" y="10" width="2" height="18" fill="var(--frw-inlay-color, rgba(20,20,19,0.16))" stroke="none" />
          <rect x="82" y="11" width="14" height="16" rx="1" stroke-width="1" />
          <circle cx="89" cy="19" r="3" stroke-width="1" />
          <path d="M 108,19 Q 124,11 140,19 Q 156,27 172,19 Q 188,11 204,19" stroke-width="1.2" />
          <path d="M 108,19 Q 124,27 140,19 Q 156,11 172,19 Q 188,27 204,19" stroke-width="0.9" opacity="0.7" />
          <circle cx="140" cy="19" r="2.2" fill="var(--frw-inlay-color, rgba(20,20,19,0.16))" stroke="none" />
          <rect x="218" y="12" width="110" height="14" rx="7" stroke-width="1" />
          <line x1="230" y1="19" x2="316" y2="19" stroke-width="0.8" stroke-dasharray="4 4" />
          <rect x="342" y="10" width="2" height="18" fill="var(--frw-inlay-color, rgba(20,20,19,0.16))" stroke="none" />
        </g>
        <rect x="0" y="5" width="3024" height="1.2" fill="var(--frw-rib-rim, rgba(255,255,255,0.94))" />
        <rect x="0" y="31.8" width="3024" height="1.2" fill="var(--frw-rib-bottom-edge, rgba(20,20,19,0.14))" />
        <circle cx="34" cy="19" r="5" fill="url(#${rivetGradId})" />
        <circle cx="34" cy="19" r="5" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="0.75" />
      </g>
    </svg>
  `;
}

export function mountBlade(
  container: HTMLElement,
  blade: BladePreset | CustomBladeConfig = 'lacquer-ivory',
  paletteOverride?: Partial<BladePalette>
): HTMLElement {
  container.innerHTML = '';

  if (blade === 'none') {
    container.dataset.frwBlade = 'none';
    return container;
  }

  if (typeof blade === 'object') {
    container.dataset.frwBlade = 'custom';
    const pivotX = blade.pivotX ?? 24;
    const pivotY = blade.pivotY ?? 19;

    const holder = document.createElement('div');
    holder.className = 'frw-blade-inner';
    holder.style.left = `${-pivotX}px`;
    holder.style.top = `${-pivotY}px`;
    holder.style.transformOrigin = `${pivotX}px ${pivotY}px`;

    if (blade.imageUrl) {
      const img = document.createElement('img');
      img.src = blade.imageUrl;
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.className = 'frw-blade-img';
      img.style.height = `${blade.thicknessPx ?? 38}px`;
      holder.appendChild(img);
    } else if (typeof blade.element === 'string') {
      holder.innerHTML = blade.element;
    } else if (blade.element) {
      holder.appendChild(blade.element);
    }

    container.appendChild(holder);
    if (paletteOverride) applyBladePalette(container, paletteOverride);
    return container;
  }

  container.dataset.frwBlade = blade;
  const holder = document.createElement('div');
  holder.className = 'frw-blade-inner';

  if (blade === 'architectural-line') {
    holder.style.left = '-10px';
    holder.style.top = '-6px';
    holder.style.transformOrigin = '10px 6px';
    holder.innerHTML = `
      <div class="frw-arch-line">
        <span class="frw-arch-rivet"></span>
      </div>
    `;
    container.appendChild(holder);
    if (paletteOverride) applyBladePalette(container, paletteOverride);
    return container;
  }

  if (blade === 'bad-apple') {
    holder.style.left = '-24px';
    holder.style.top = '-19px';
    holder.style.transformOrigin = '24px 19px';
    holder.innerHTML = createSculptedRibSvg();
    container.appendChild(holder);
    applyBladePalette(container, {
      hi: '#0B0B0C',
      mid: '#0B0B0C',
      core: '#0B0B0C',
      deep: '#0B0B0C',
      edge: '#0B0B0C',
      rim: 'rgba(255,255,255,0.08)',
      bottomEdge: 'rgba(0,0,0,0.9)',
      grainDark: 'transparent',
      grainLight: 'transparent',
      shadow: 'drop-shadow(0 6px 14px rgba(0,0,0,0.28))',
      rivetColor: '#2A2A2D',
      inlayColor: 'transparent',
      ...paletteOverride,
    });
    return container;
  }

  holder.style.left = '-24px';
  holder.style.top = '-19px';
  holder.style.transformOrigin = '24px 19px';
  holder.innerHTML = createSculptedRibSvg();
  container.appendChild(holder);

  const presetMap: Record<'lacquer-ivory' | 'lacquer-ebony' | 'lacquer-cobalt', BladePalette> = {
    'lacquer-ivory': BLADE_PALETTES.ivory,
    'lacquer-ebony': BLADE_PALETTES.ebony,
    'lacquer-cobalt': BLADE_PALETTES.cobalt,
  };
  const basePalette = presetMap[blade] ?? BLADE_PALETTES.ivory;
  applyBladePalette(container, { ...basePalette, ...paletteOverride });
  return container;
}
