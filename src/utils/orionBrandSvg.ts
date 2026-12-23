/**
 * Observatórium Orion – Arnutovce
 * Master geometric brand logo SVG definitions derived faithfully from the
 * official emblem: hemispherical slit dome + double drum collar + stepped
 * trapezoidal base + 4-point golden Orion constellation crest +
 * "OBSERVATÓRIUM ORION" / "ARNUTOVCE" wordmark.
 */

export type BrandLogoVariant =
  | 'full'
  | 'vertical'
  | 'horizontal'
  | 'symbol'
  | 'light-on-dark'
  | 'dark-on-light'
  | 'mono-light'
  | 'mono-dark';

export type BrandLogoTone =
  | 'light-on-dark'
  | 'dark-on-light'
  | 'mono-light'
  | 'mono-dark';

interface PaletteSpec {
  idPrefix: string;
  structureColor: string;
  titleFill: string;
  subtitleColor: string;
  constellationFill: string;
  constellationLine: string;
  useGoldGradient: boolean;
  goldStops: [string, string, string];
  useGlow: boolean;
}

function getPaletteSpec(tone: BrandLogoTone, idPrefix: string): PaletteSpec {
  switch (tone) {
    case 'light-on-dark':
      return {
        idPrefix,
        structureColor: '#F8FAFC',
        titleFill: `url(#${idPrefix}-gold)`,
        subtitleColor: '#F8FAFC',
        constellationFill: `url(#${idPrefix}-gold)`,
        constellationLine: '#DFB656',
        useGoldGradient: true,
        goldStops: ['#F6DA86', '#D9AE4E', '#B7862D'],
        useGlow: true,
      };
    case 'dark-on-light':
      return {
        idPrefix,
        structureColor: '#0B172E',
        titleFill: `url(#${idPrefix}-gold-dark)`,
        subtitleColor: '#0B172E',
        constellationFill: `url(#${idPrefix}-gold-dark)`,
        constellationLine: '#AE7A1E',
        useGoldGradient: true,
        goldStops: ['#D4A13B', '#B78222', '#8F6113'],
        useGlow: false,
      };
    case 'mono-light':
      return {
        idPrefix,
        structureColor: '#F8FAFC',
        titleFill: '#F8FAFC',
        subtitleColor: '#F8FAFC',
        constellationFill: '#F8FAFC',
        constellationLine: '#F8FAFC',
        useGoldGradient: false,
        goldStops: ['#F8FAFC', '#F8FAFC', '#F8FAFC'],
        useGlow: false,
      };
    case 'mono-dark':
      return {
        idPrefix,
        structureColor: '#0B172E',
        titleFill: '#0B172E',
        subtitleColor: '#0B172E',
        constellationFill: '#0B172E',
        constellationLine: '#0B172E',
        useGoldGradient: false,
        goldStops: ['#0B172E', '#0B172E', '#0B172E'],
        useGlow: false,
      };
  }
}

/**
 * Generates a sharp 4-pointed astroid celestial star path centered at (cx, cy).
 */
export function buildFourPointStarPath(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRatio = 0.23
): string {
  const r = outerRadius;
  const i = outerRadius * innerRatio;
  return [
    `M ${cx.toFixed(2)} ${(cy - r).toFixed(2)}`,
    `Q ${(cx + i).toFixed(2)} ${(cy - i).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)}`,
    `Q ${(cx + i).toFixed(2)} ${(cy + i).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)}`,
    `Q ${(cx - i).toFixed(2)} ${(cy + i).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)}`,
    `Q ${(cx - i).toFixed(2)} ${(cy - i).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)}`,
    'Z',
  ].join(' ');
}

function trimSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  trimStart: number,
  trimEnd: number
): [number, number, number, number] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return [
    x1 + ux * trimStart,
    y1 + uy * trimStart,
    x2 - ux * trimEnd,
    y2 - uy * trimEnd,
  ];
}

function buildDefs(palette: PaletteSpec): string {
  const gradientId =
    palette.goldStops[0] === '#D4A13B'
      ? `${palette.idPrefix}-gold-dark`
      : `${palette.idPrefix}-gold`;

  const glowFilter = palette.useGlow
    ? `
    <filter id="${palette.idPrefix}-star-glow" x="-45%" y="-45%" width="190%" height="190%">
      <feGaussianBlur stdDeviation="4.2" result="blur" />
      <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0.08  0 0.9 0 0 0.04  0 0 0.5 0 0  0 0 0 0.52 0" result="warmBlur" />
      <feMerge>
        <feMergeNode in="warmBlur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>`
    : '';

  const gradient = palette.useGoldGradient
    ? `
    <linearGradient id="${gradientId}" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="${palette.goldStops[0]}" />
      <stop offset="52%" stop-color="${palette.goldStops[1]}" />
      <stop offset="100%" stop-color="${palette.goldStops[2]}" />
    </linearGradient>`
    : '';

  return gradient || glowFilter ? `<defs>${gradient}${glowFilter}</defs>` : '';
}

/**
 * Core architectural observatory dome + golden constellation geometry inside
 * a symmetrical 200 x 190 internal coordinate frame centered horizontally at x=100.
 */
export function buildSymbolGeometryGroup(
  palette: PaletteSpec,
  strokeScale = 1
): string {
  const sw = (4.75 * strokeScale).toFixed(2);
  const thinSw = (2.1 * strokeScale).toFixed(2);

  // Key star vertices matching reference constellation above dome slit
  const sTopLeft = { x: 112, y: 20, r: 10.6 };
  const sTopRight = { x: 141, y: 34, r: 8.8 };
  const sSlitRim = { x: 120, y: 69, r: 9.8 };
  const sSlitInner = { x: 117.5, y: 92.5, r: 5.4 };

  const [l1x1, l1y1, l1x2, l1y2] = trimSegment(
    sTopLeft.x,
    sTopLeft.y,
    sTopRight.x,
    sTopRight.y,
    9.5,
    8.5
  );
  const [l2x1, l2y1, l2x2, l2y2] = trimSegment(
    sTopLeft.x,
    sTopLeft.y,
    sSlitRim.x,
    sSlitRim.y,
    10.5,
    10
  );
  const [l3x1, l3y1, l3x2, l3y2] = trimSegment(
    sTopRight.x,
    sTopRight.y,
    sSlitRim.x,
    sSlitRim.y,
    9,
    9.5
  );
  const [l4x1, l4y1, l4x2, l4y2] = trimSegment(
    sSlitRim.x,
    sSlitRim.y,
    sSlitInner.x,
    sSlitInner.y,
    10,
    6
  );

  const glowAttr = palette.useGlow
    ? ` filter="url(#${palette.idPrefix}-star-glow)"`
    : '';

  return `
  <g class="orion-dome-structure" fill="none" stroke="${palette.structureColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
    <!-- Dome silhouette with upper-right observation slit and clean rounded/mitered transitions -->
    <path d="M 48 140 L 48 131 C 48 103 69 82 92 78 C 108 90 119 109 122 129 L 138 129 C 137 112 133 97 125 84 C 142 93 152 110 152 131 L 152 140 Z" />
    <!-- Interior left meridian rib -->
    <path d="M 92 78 C 76 92 69 114 69 140" />
    <!-- Double-ring circular drum collar -->
    <path d="M 48 140 L 152 140 L 152 152.5 L 48 152.5 Z" stroke-linejoin="miter" />
    <!-- Flared trapezoidal pedestal base -->
    <path d="M 52 152.5 L 52 162 L 36 177 L 164 177 L 148 162 L 148 152.5" stroke-linejoin="miter" stroke-miterlimit="6" />
    <!-- Diagonal architectural terrace step ridge inside pedestal -->
    <path d="M 79 177 L 83 168.5 L 143 152.5" stroke-linejoin="miter" />
  </g>
  <g class="orion-constellation"${glowAttr}>
    <g stroke="${palette.constellationLine}" stroke-width="${thinSw}" stroke-linecap="round" opacity="0.92">
      <line x1="${l1x1.toFixed(2)}" y1="${l1y1.toFixed(2)}" x2="${l1x2.toFixed(2)}" y2="${l1y2.toFixed(2)}" />
      <line x1="${l2x1.toFixed(2)}" y1="${l2y1.toFixed(2)}" x2="${l2x2.toFixed(2)}" y2="${l2y2.toFixed(2)}" />
      <line x1="${l3x1.toFixed(2)}" y1="${l3y1.toFixed(2)}" x2="${l3x2.toFixed(2)}" y2="${l3y2.toFixed(2)}" />
      <line x1="${l4x1.toFixed(2)}" y1="${l4y1.toFixed(2)}" x2="${l4x2.toFixed(2)}" y2="${l4y2.toFixed(2)}" />
    </g>
    <path d="${buildFourPointStarPath(sTopLeft.x, sTopLeft.y, sTopLeft.r)}" fill="${palette.constellationFill}" />
    <path d="${buildFourPointStarPath(sTopRight.x, sTopRight.y, sTopRight.r)}" fill="${palette.constellationFill}" />
    <path d="${buildFourPointStarPath(sSlitRim.x, sSlitRim.y, sSlitRim.r)}" fill="${palette.constellationFill}" />
    <path d="${buildFourPointStarPath(sSlitInner.x, sSlitInner.y, sSlitInner.r, 0.25)}" fill="${palette.constellationFill}" />
  </g>`;
}

const WORDMARK_FONT_FAMILY =
  "'Space Grotesk', 'Noto Sans Display', 'Noto Sans', 'Liberation Sans', system-ui, sans-serif";

export function buildBrandLogoSvg(
  layout: 'vertical' | 'horizontal' | 'symbol',
  tone: BrandLogoTone,
  options?: { idPrefix?: string; compactStroke?: boolean }
): string {
  const idPrefix = options?.idPrefix || `orion-${layout}-${tone}`;
  const palette = getPaletteSpec(tone, idPrefix);
  const defs = buildDefs(palette);
  const symbolGroup = buildSymbolGeometryGroup(
    palette,
    options?.compactStroke ? 1.12 : 1
  );

  if (layout === 'symbol') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 2 168 184" fill="none" role="img" aria-label="Logo symbol Observatórium Orion">${defs}${symbolGroup}</svg>`;
  }

  if (layout === 'vertical') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 318" fill="none" role="img" aria-label="Logo Observatórium Orion Arnutovce">${defs}
  <g transform="translate(166 6) scale(1.14)">${symbolGroup}
  </g>
  <text
    x="280"
    y="256"
    text-anchor="middle"
    fill="${palette.titleFill}"
    font-family="${WORDMARK_FONT_FAMILY}"
    font-size="38"
    font-weight="700"
    letter-spacing="0.03em"
  >OBSERVATÓRIUM ORION</text>
  <text
    x="280"
    y="293"
    text-anchor="middle"
    fill="${palette.subtitleColor}"
    font-family="${WORDMARK_FONT_FAMILY}"
    font-size="16.5"
    font-weight="600"
    letter-spacing="0.46em"
  >ARNUTOVCE</text>
</svg>`;
  }

  // Horizontal lockup: crisp balanced emblem on left + stacked two-line wordmark right
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 124" fill="none" role="img" aria-label="Logo Observatórium Orion Arnutovce">${defs}
  <g transform="translate(8 5) scale(0.62)">${symbolGroup}
  </g>
  <text
    x="132"
    y="63"
    text-anchor="start"
    fill="${palette.titleFill}"
    font-family="${WORDMARK_FONT_FAMILY}"
    font-size="31.5"
    font-weight="700"
    letter-spacing="0.028em"
  >OBSERVATÓRIUM ORION</text>
  <text
    x="134"
    y="92"
    text-anchor="start"
    fill="${palette.subtitleColor}"
    font-family="${WORDMARK_FONT_FAMILY}"
    font-size="13.5"
    font-weight="600"
    letter-spacing="0.44em"
  >ARNUTOVCE</text>
</svg>`;
}

/**
 * Dedicated rounded-badge favicon / app icon SVG engineered for 16px-512px legibility.
 * Keeps border stroke strictly inset inside the opaque midnight navy badge so transparent
 * PNG/WebP corners stay completely clean without semi-transparent outer haloing.
 */
export function buildFaviconSvg(idPrefix = 'orion-favicon'): string {
  const palette: PaletteSpec = {
    idPrefix,
    structureColor: '#F8FAFC',
    titleFill: `url(#${idPrefix}-gold)`,
    subtitleColor: '#F8FAFC',
    constellationFill: `url(#${idPrefix}-gold)`,
    constellationLine: '#DFB656',
    useGoldGradient: true,
    goldStops: ['#FCE394', '#E2B753', '#BF8E31'],
    useGlow: false,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" role="img" aria-label="Ikona Observatórium Orion">
  <defs>
    <linearGradient id="${idPrefix}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B1933" />
      <stop offset="100%" stop-color="#050B18" />
    </linearGradient>
    <linearGradient id="${idPrefix}-gold" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#FCE394" />
      <stop offset="55%" stop-color="#E2B753" />
      <stop offset="100%" stop-color="#BF8E31" />
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#${idPrefix}-bg)" />
  <rect x="4" y="4" width="56" height="56" rx="12" stroke="url(#${idPrefix}-gold)" stroke-opacity="0.34" stroke-width="1" />
  <g transform="translate(3.2 4.3) scale(0.288)">${buildSymbolGeometryGroup(palette, 1.3)}
  </g>
</svg>`;
}

export const BRAND_ASSET_MATRIX = [
  { key: 'full', filename: 'orion-logo-full', layout: 'vertical', tone: 'light-on-dark' },
  { key: 'vertical', filename: 'orion-logo-vertical', layout: 'vertical', tone: 'light-on-dark' },
  { key: 'vertical-dark', filename: 'orion-logo-vertical-dark', layout: 'vertical', tone: 'dark-on-light' },
  { key: 'horizontal', filename: 'orion-logo-horizontal', layout: 'horizontal', tone: 'light-on-dark' },
  { key: 'horizontal-dark', filename: 'orion-logo-horizontal-dark', layout: 'horizontal', tone: 'dark-on-light' },
  { key: 'symbol', filename: 'orion-logo-symbol', layout: 'symbol', tone: 'light-on-dark' },
  { key: 'symbol-dark', filename: 'orion-logo-symbol-dark', layout: 'symbol', tone: 'dark-on-light' },
  { key: 'light-on-dark', filename: 'orion-logo-light', layout: 'vertical', tone: 'light-on-dark' },
  { key: 'dark-on-light', filename: 'orion-logo-dark', layout: 'vertical', tone: 'dark-on-light' },
  { key: 'mono-light', filename: 'orion-logo-mono-light', layout: 'vertical', tone: 'mono-light' },
  { key: 'mono-dark', filename: 'orion-logo-mono-dark', layout: 'vertical', tone: 'mono-dark' },
] as const;
