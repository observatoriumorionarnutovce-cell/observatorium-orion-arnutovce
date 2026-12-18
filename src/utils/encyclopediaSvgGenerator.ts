import { EncyclopediaArticle } from '../types/encyclopedia';

function esc(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRand(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getTempColor(tempK?: number, seed = 0): { core: string; glow: string; label: string } {
  if (tempK !== undefined) {
    if (tempK >= 15000) return { core: '#e0f2fe', glow: '#38bdf8', label: 'Modrobiela O/B (>15 000 K)' };
    if (tempK >= 7500) return { core: '#f8fafc', glow: '#93c5fd', label: 'Biela spektrálna trieda A/F' };
    if (tempK >= 5200) return { core: '#fef9c3', glow: '#ffd165', label: 'Žlto-biela slnečná trieda G' };
    if (tempK >= 3700) return { core: '#fed7aa', glow: '#fb923c', label: 'Oranžová spektrálna trieda K' };
    return { core: '#fecaca', glow: '#ef4444', label: 'Chladná červená trieda M' };
  }
  const palette = [
    { core: '#e0f2fe', glow: '#38bdf8', label: 'Spektrálny model horúcej fotosféry' },
    { core: '#fef9c3', glow: '#ffd165', label: 'Spektrálny model hlavnej postupnosti' },
    { core: '#fed7aa', glow: '#fb923c', label: 'Spektrálny model chladného obra' },
    { core: '#fecaca', glow: '#f87171', label: 'Spektrálny model červeného trpaslíka' },
  ];
  return palette[seed % palette.length];
}

function buildStarfield(rand: () => number, count: number): string {
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const cx = (25 + rand() * 910).toFixed(1);
    const cy = (88 + rand() * 390).toFixed(1);
    const r = (0.6 + rand() * 1.4).toFixed(2);
    const op = (0.2 + rand() * 0.65).toFixed(2);
    const col = rand() > 0.72 ? '#ffd165' : rand() > 0.4 ? '#bae6fd' : '#e2e8f0';
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity="${op}"/>`);
  }
  return parts.join('');
}

function renderArtworkScene(article: EncyclopediaArticle, seed: number): { svg: string; diagramSubtitle: string } {
  const rand = seededRand(seed);
  const stars = buildStarfield(rand, 42);
  const sub = article.subcategoryId || '';

  if (article.category === 'hviezdy') {
    const c = getTempColor(article.surfaceTempK, seed);
    const isBinary = sub === 'dvojhviezdy';
    const isVar = sub === 'premenne-hviezdy';
    const starGraphic = isBinary
      ? `
        <ellipse cx="320" cy="275" rx="135" ry="62" fill="none" stroke="#38bdf8" stroke-opacity="0.35" stroke-dasharray="5 5"/>
        <circle cx="255" cy="260" r="64" fill="url(#starGlow)" />
        <circle cx="255" cy="260" r="30" fill="${c.core}" />
        <circle cx="405" cy="295" r="38" fill="#38bdf8" fill-opacity="0.28" />
        <circle cx="405" cy="295" r="16" fill="#bae6fd" />
        <path d="M 255 260 L 405 295" stroke="#ffd165" stroke-width="1" stroke-dasharray="3 3" stroke-opacity="0.6"/>
      `
      : `
        <circle cx="320" cy="275" r="128" fill="url(#starGlow)" />
        <circle cx="320" cy="275" r="66" fill="${c.glow}" fill-opacity="0.32" />
        <circle cx="320" cy="275" r="38" fill="${c.core}" />
        ${isVar ? '<circle cx="320" cy="275" r="88" fill="none" stroke="#ffd165" stroke-width="1.5" stroke-dasharray="6 4" stroke-opacity="0.65"/>' : ''}
      `;
    const curve = isVar
      ? `<path d="M 550 320 Q 585 215, 620 295 T 690 250 T 760 285 T 845 235" fill="none" stroke="#ffd165" stroke-width="2.5"/>`
      : `<path d="M 550 340 Q 615 205, 680 265 T 845 340" fill="none" stroke="${c.glow}" stroke-width="2.5"/>`;

    return {
      diagramSubtitle: isBinary ? 'Schematický model orbitálnej dvojhviezdy' : isVar ? 'Pulzačná schéma a svetelná krivka' : c.label,
      svg: `
        <defs>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${c.core}" stop-opacity="0.95"/>
            <stop offset="40%" stop-color="${c.glow}" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="${c.glow}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${stars}
        ${starGraphic}
        <g transform="translate(0,0)">
          <rect x="530" y="175" width="350" height="190" rx="10" fill="#091124" fill-opacity="0.85" stroke="#1e293b"/>
          <text x="550" y="200" fill="#94a3b8" font-family="ui-monospace, monospace" font-size="11">${isVar ? 'SVETELNÁ KRIVKA JASNOSTI' : 'SPEKTRÁLNE ROZLOŽENIE ŽIARENIA'}</text>
          <line x1="550" y1="345" x2="855" y2="345" stroke="#334155" stroke-width="1"/>
          <line x1="550" y1="220" x2="550" y2="345" stroke="#334155" stroke-width="1"/>
          ${curve}
        </g>
      `,
    };
  }

  if (article.category === 'galaxie') {
    const isElliptical = sub === 'elipticke-a-sosovkove';
    const isAGN = sub === 'aktivne-jadrá-a-kvazary';
    const isCluster = sub === 'kopy-a-skupiny';
    let coreSvg = '';
    if (isElliptical) {
      coreSvg = `
        <ellipse cx="330" cy="275" rx="165" ry="96" transform="rotate(-18 330 275)" fill="url(#galCore)" />
        <ellipse cx="330" cy="275" rx="90" ry="52" transform="rotate(-18 330 275)" fill="#fef08a" fill-opacity="0.38" />
        <circle cx="330" cy="275" r="22" fill="#fffbeb" />
      `;
    } else if (isAGN) {
      coreSvg = `
        <line x1="210" y1="395" x2="450" y2="155" stroke="#38bdf8" stroke-width="10" stroke-opacity="0.35" stroke-linecap="round"/>
        <line x1="210" y1="395" x2="450" y2="155" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="330" cy="275" rx="115" ry="34" transform="rotate(42 330 275)" fill="none" stroke="#f59e0b" stroke-width="7" stroke-opacity="0.7"/>
        <circle cx="330" cy="275" r="18" fill="#020617" stroke="#ffd165" stroke-width="2.5"/>
      `;
    } else if (isCluster) {
      const knots: string[] = [];
      for (let i = 0; i < 16; i++) {
        const kx = (210 + rand() * 240).toFixed(1);
        const ky = (175 + rand() * 200).toFixed(1);
        const kr = (8 + rand() * 18).toFixed(1);
        knots.push(`<ellipse cx="${kx}" cy="${ky}" rx="${kr}" ry="${(Number(kr) * 0.65).toFixed(1)}" fill="#ffd165" fill-opacity="0.35"/>`);
        knots.push(`<circle cx="${kx}" cy="${ky}" r="2.5" fill="#fffbeb"/>`);
      }
      coreSvg = `
        <circle cx="330" cy="275" r="145" fill="none" stroke="#38bdf8" stroke-opacity="0.22" stroke-dasharray="4 4"/>
        <circle cx="330" cy="275" r="95" fill="none" stroke="#38bdf8" stroke-opacity="0.32" stroke-dasharray="4 4"/>
        ${knots.join('')}
      `;
    } else {
      coreSvg = `
        <ellipse cx="330" cy="275" rx="165" ry="102" transform="rotate(-14 330 275)" fill="url(#galCore)" />
        <path d="M 330 275 C 375 235, 445 245, 470 295 C 485 335, 435 375, 375 370" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-opacity="0.72"/>
        <path d="M 330 275 C 285 315, 215 305, 190 255 C 175 215, 225 175, 285 180" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-opacity="0.72"/>
        <path d="M 330 275 C 350 220, 415 205, 455 235" fill="none" stroke="#ffd165" stroke-width="2" stroke-opacity="0.65"/>
        <path d="M 330 275 C 310 330, 245 345, 205 315" fill="none" stroke="#ffd165" stroke-width="2" stroke-opacity="0.65"/>
        <circle cx="330" cy="275" r="24" fill="#fef08a" fill-opacity="0.88" />
      `;
    }

    return {
      diagramSubtitle: isAGN ? 'Relativistický výtrysk a akrečný disk AGN' : isElliptical ? 'Profil jasnosti eliptickej / šošovkovej galaxie' : isCluster ? 'Gravitačný potenciál kopy galaxií' : 'Morfologická schéma špirálovej štruktúry',
      svg: `
        <defs>
          <radialGradient id="galCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/>
            <stop offset="45%" stop-color="#38bdf8" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#050811" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${stars}
        ${coreSvg}
      `,
    };
  }

  if (article.category === 'hmloviny') {
    const isPlanetary = sub === 'planetarne-hmloviny';
    const isDark = sub === 'temne-hmloviny';
    const isSNR = sub === 'pozostatky-supernov';
    let nebSvg = '';
    if (isPlanetary) {
      nebSvg = `
        <circle cx="330" cy="275" r="118" fill="none" stroke="#22d3ee" stroke-width="26" stroke-opacity="0.28"/>
        <circle cx="330" cy="275" r="95" fill="none" stroke="#38bdf8" stroke-width="10" stroke-opacity="0.55"/>
        <circle cx="330" cy="275" r="126" fill="none" stroke="#fb7185" stroke-width="3.5" stroke-opacity="0.6"/>
        <circle cx="330" cy="275" r="5.5" fill="#f8fafc"/>
      `;
    } else if (isDark) {
      nebSvg = `
        <ellipse cx="330" cy="275" rx="150" ry="95" fill="#1e293b" fill-opacity="0.55"/>
        <path d="M 225 295 Q 260 205, 335 215 Q 415 225, 440 285 Q 395 345, 305 335 Q 245 330, 225 295 Z" fill="#03050a" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3"/>
      `;
    } else if (isSNR) {
      nebSvg = `
        <circle cx="330" cy="275" r="125" fill="none" stroke="#f97316" stroke-width="6" stroke-dasharray="18 6 8 5" stroke-opacity="0.72"/>
        <circle cx="330" cy="275" r="102" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="12 8" stroke-opacity="0.65"/>
        <circle cx="330" cy="275" r="46" fill="#38bdf8" fill-opacity="0.2"/>
        <circle cx="330" cy="275" r="5" fill="#e0f2fe"/>
      `;
    } else {
      nebSvg = `
        <circle cx="295" cy="265" r="105" fill="#fb7185" fill-opacity="0.22"/>
        <circle cx="365" cy="285" r="95" fill="#38bdf8" fill-opacity="0.2"/>
        <circle cx="330" cy="265" r="65" fill="#f43f5e" fill-opacity="0.24"/>
        <circle cx="330" cy="265" r="4" fill="#fffbeb"/>
        <circle cx="348" cy="252" r="3" fill="#e0f2fe"/>
        <circle cx="315" cy="282" r="3" fill="#e0f2fe"/>
      `;
    }
    return {
      diagramSubtitle: isPlanetary ? 'Ionizovaná obálka [O III] / Hα okolo bieleho trpaslíka' : isDark ? 'Absorpčný profil hustého prachového oblaku' : isSNR ? 'Rázová vlna pozostatku supernovy' : 'Ionizovaný medzihviezdny oblak H II / reflexné halo',
      svg: `${stars}${nebSvg}`,
    };
  }

  if (article.category === 'hviezdokopy') {
    const isGlobular = sub === 'gulove-hviezdokopy';
    const dots: string[] = [];
    const count = isGlobular ? 170 : 55;
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = isGlobular ? Math.pow(rand(), 1.9) * 130 : Math.pow(rand(), 0.9) * 135;
      const x = (330 + Math.cos(angle) * dist).toFixed(1);
      const y = (275 + Math.sin(angle) * dist * 0.92).toFixed(1);
      const r = isGlobular ? (0.9 + (1 - dist / 135) * 1.8).toFixed(2) : (1.5 + rand() * 2.5).toFixed(2);
      const col = isGlobular ? (rand() > 0.35 ? '#fde68a' : '#fef9c3') : (rand() > 0.25 ? '#93c5fd' : '#e0f2fe');
      dots.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity="0.9"/>`);
    }
    return {
      diagramSubtitle: isGlobular ? 'Radiálny profil hustoty guľovej hviezdokopy' : 'Priestorové rozloženie otvorenej hviezdokopy / asociácie',
      svg: `
        ${stars}
        <circle cx="330" cy="275" r="140" fill="none" stroke="#334155" stroke-dasharray="4 4"/>
        <circle cx="330" cy="275" r="80" fill="none" stroke="#475569" stroke-dasharray="3 3"/>
        ${isGlobular ? '<circle cx="330" cy="275" r="45" fill="#ffd165" fill-opacity="0.18"/>' : ''}
        ${dots.join('')}
      `,
    };
  }

  if (article.category === 'cierne-diery') {
    return {
      diagramSubtitle: 'Horizont udalostí, fotónový prstenec a relativistický akrečný disk',
      svg: `
        <defs>
          <radialGradient id="bhAcc" cx="50%" cy="50%" r="50%">
            <stop offset="30%" stop-color="#ffd165" stop-opacity="0.92"/>
            <stop offset="65%" stop-color="#f97316" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#050811" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${stars}
        <ellipse cx="330" cy="275" rx="165" ry="42" fill="url(#bhAcc)"/>
        <path d="M 190 275 Q 330 165, 470 275" fill="none" stroke="#fde047" stroke-width="4" stroke-opacity="0.65"/>
        <circle cx="330" cy="275" r="56" fill="#020307" stroke="#ffd165" stroke-width="2.5"/>
        <circle cx="330" cy="275" r="64" fill="none" stroke="#fb923c" stroke-width="1.5" stroke-opacity="0.6"/>
        <ellipse cx="330" cy="285" rx="160" ry="30" fill="none" stroke="#fde68a" stroke-width="3" stroke-opacity="0.8"/>
      `,
    };
  }

  if (article.category === 'astrofyzika' || article.category === 'astronomicke-javy') {
    const isLens = sub === 'gravitacne-sosovky' || article.id.includes('lens') || article.id.includes('einstein');
    const scene = isLens
      ? `
        <circle cx="330" cy="275" r="92" fill="none" stroke="#38bdf8" stroke-width="5" stroke-dasharray="60 12 45 12" stroke-opacity="0.85"/>
        <circle cx="330" cy="275" r="24" fill="#ffd165" fill-opacity="0.75"/>
        <path d="M 165 275 Q 250 185, 330 183 Q 410 185, 495 275" fill="none" stroke="#7dd3fc" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path d="M 165 275 Q 250 365, 330 367 Q 410 365, 495 275" fill="none" stroke="#7dd3fc" stroke-width="1.4" stroke-dasharray="4 4"/>
      `
      : `
        <ellipse cx="330" cy="275" rx="120" ry="54" transform="rotate(-24 330 275)" fill="none" stroke="#38bdf8" stroke-width="2" stroke-opacity="0.55"/>
        <ellipse cx="330" cy="275" rx="145" ry="72" transform="rotate(-24 330 275)" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-opacity="0.32"/>
        <line x1="230" y1="360" x2="430" y2="190" stroke="#ffd165" stroke-width="6" stroke-opacity="0.5" stroke-linecap="round"/>
        <circle cx="330" cy="275" r="18" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
      `;
    return {
      diagramSubtitle: isLens ? 'Einsteinov prstenec a zakrivenie svetelných lúčov' : 'Magnetosféra neutrónovej hviezdy a relativistické zväzky',
      svg: `${stars}${scene}`,
    };
  }

  const isExo = sub === 'exoplanety' || sub === 'planetarne-sustavy' || article.id.startsWith('exo-');
  const isComet = sub === 'komety' || article.id.startsWith('comet-');
  if (isExo) {
    const pColor = (article.surfaceTempK ?? 400) > 1000 ? '#f97316' : (article.surfaceTempK ?? 400) > 230 ? '#38bdf8' : '#a5f3fc';
    return {
      diagramSubtitle: 'Schéma tranzitu exoplanéty a rovnovážnej tepelnej zóny',
      svg: `
        ${stars}
        <circle cx="290" cy="275" r="78" fill="#ffd165" fill-opacity="0.22"/>
        <circle cx="290" cy="275" r="54" fill="#fde047" />
        <ellipse cx="330" cy="275" rx="150" ry="38" fill="none" stroke="#475569" stroke-dasharray="5 5"/>
        <circle cx="395" cy="296" r="20" fill="${pColor}" stroke="#f8fafc" stroke-width="1.5"/>
        <rect x="530" y="190" width="350" height="165" rx="10" fill="#091124" fill-opacity="0.85" stroke="#1e293b"/>
        <text x="550" y="216" fill="#94a3b8" font-family="ui-monospace, monospace" font-size="11">TRANZITNÁ SVETELNÁ KRIVKA</text>
        <path d="M 555 255 L 645 255 L 665 310 L 745 310 L 765 255 L 855 255" fill="none" stroke="#38bdf8" stroke-width="3"/>
      `,
    };
  }

  if (isComet) {
    return {
      diagramSubtitle: 'Jadro, koma a iónový/prachový chvost v slnečnom vetre',
      svg: `
        ${stars}
        <path d="M 245 295 Q 345 245, 480 185" fill="none" stroke="#38bdf8" stroke-width="14" stroke-opacity="0.35" stroke-linecap="round"/>
        <path d="M 245 295 Q 355 275, 485 245" fill="none" stroke="#fde68a" stroke-width="18" stroke-opacity="0.28" stroke-linecap="round"/>
        <circle cx="245" cy="295" r="32" fill="#7dd3fc" fill-opacity="0.28"/>
        <circle cx="245" cy="295" r="10" fill="#e2e8f0" stroke="#38bdf8" stroke-width="2"/>
      `,
    };
  }

  return {
    diagramSubtitle: 'Orbitálna poloha a fyzikálny profil telesa',
    svg: `
      ${stars}
      <ellipse cx="330" cy="275" rx="165" ry="72" fill="none" stroke="#38bdf8" stroke-opacity="0.35" stroke-dasharray="5 5"/>
      <ellipse cx="330" cy="275" rx="108" ry="46" fill="none" stroke="#ffd165" stroke-opacity="0.35"/>
      <circle cx="330" cy="275" r="14" fill="#fde047"/>
      <circle cx="445" cy="238" r="24" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/>
      <circle cx="438" cy="232" r="4" fill="#475569"/>
      <circle cx="452" cy="245" r="5.5" fill="#475569"/>
    `,
  };
}

export function buildArticleSvg(article: EncyclopediaArticle): string {
  const seed = hashId(article.id);
  const { svg, diagramSubtitle } = renderArtworkScene(article, seed);
  const title = esc(article.name.sk.slice(0, 44));
  const desig = esc(article.scientificDesignation.slice(0, 46));
  const subName = esc((article.subcategoryName?.sk || article.objectType.sk).slice(0, 40));
  const dist = esc(article.distanceLabel.sk.slice(0, 34));
  const coords = esc(`RA ${article.raFormatted} · Dec ${article.decFormatted}`);
  const mag = article.apparentMag !== undefined
    ? `${article.apparentMag > 0 ? '+' : ''}${article.apparentMag.toFixed(1)} mag`
    : 'N/A';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" role="img" aria-label="Vedecká ilustrácia: ${title}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050811"/>
      <stop offset="55%" stop-color="#091022"/>
      <stop offset="100%" stop-color="#060913"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" fill="url(#bg)"/>
  <rect x="20" y="20" width="920" height="500" rx="14" fill="none" stroke="#1e293b" stroke-width="1.5"/>

  <text x="44" y="54" fill="#ffd165" font-family="ui-monospace, monospace" font-size="12" font-weight="700" letter-spacing="1.5">VEDECKÁ ILUSTRÁCIA · OBSERVATÓRIUM ORION ARNUTOVCE</text>
  <text x="44" y="84" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="25" font-weight="700">${title}</text>
  <text x="44" y="108" fill="#94a3b8" font-family="ui-monospace, monospace" font-size="13">${desig} · ${esc(diagramSubtitle)}</text>

  ${svg}

  <g font-family="ui-monospace, monospace" font-size="12">
    <rect x="530" y="388" width="350" height="90" rx="10" fill="#091124" fill-opacity="0.9" stroke="#334155"/>
    <text x="548" y="410" fill="#38bdf8" font-weight="700">KATALÓGOVÉ PARAMETRE (J2000)</text>
    <text x="548" y="432" fill="#cbd5e1">Trieda: ${subName}</text>
    <text x="548" y="451" fill="#cbd5e1">Poloha: ${coords}</text>
    <text x="548" y="470" fill="#cbd5e1">Vzdialenosť: ${dist} · Jasnosť: ${esc(mag)}</text>
  </g>

  <text x="44" y="502" fill="#64748b" font-family="system-ui, -apple-system, sans-serif" font-size="11.5">Vedecká ilustrácia – schematické vizuálne znázornenie objektu na základe katalógových dát. Nejde o skutočnú fotografiu.</text>
</svg>
`;
}
