import {
  MainPageId,
  NavigateOptions,
  ObservingSubSection,
  SkySubSection,
} from '../types/navigation';

export type NavGroupId = 'explore' | 'observatory' | 'tools';

export interface NavPageEntry {
  id: MainPageId;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  group: NavGroupId;
  keywords: string[];
}

export interface NavSearchTarget {
  id: string;
  label: string;
  breadcrumbLabel: string;
  description: string;
  icon: string;
  kind: 'page' | 'subsection' | 'action';
  page?: MainPageId;
  options?: NavigateOptions;
  action?: 'toggle-theme';
  keywords: string[];
}

export interface BreadcrumbItem {
  label: string;
  page?: MainPageId;
  options?: NavigateOptions;
  isCurrent?: boolean;
}

export interface BreadcrumbInput {
  currentPage: MainPageId;
  skySection?: SkySubSection;
  observingSection?: ObservingSubSection;
  encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
  encyclopediaCategory?: string;
  encyclopediaArticleId?: string;
  universeView?: 'atlas' | 'library';
  profileUsername?: string;
  magazineView?: NavigateOptions['magazineView'];
  magazineCategoryTitle?: string;
  magazineCategorySlug?: string;
  magazineArticleTitle?: string;
  magazineEventTitle?: string;
}

export const NAV_PAGE_CATALOG: NavPageEntry[] = [
  {
    id: 'domov',
    label: 'Domov',
    shortLabel: 'Domov',
    description: 'Úvod observatória, živé počasie, najnovšie články magazínu a prehľad programov',
    icon: 'home',
    group: 'explore',
    keywords: ['uvod', 'hlavna stranka', 'arnutovce', 'pocasie', 'home'],
  },
  {
    id: 'aktualne-na-oblohe',
    label: 'Obloha dnes',
    shortLabel: 'Obloha dnes',
    description:
      'Virtuálne planetárium Stellarium Web Engine, efemeridy planét, počasie a kalendár úkazov',
    icon: 'explore',
    group: 'explore',
    keywords: [
      'aktualne na oblohe',
      'planetarium',
      'stellarium',
      'planety',
      'mesiac',
      'efemeridy',
      'kalendar',
      'pocasie',
    ],
  },
  {
    id: 'orion-universe',
    label: 'Orion Universe',
    shortLabel: 'Orion Universe',
    description:
      'Interaktívny 3D vesmírny atlas od Zeme po pozorovateľný vesmír a prepojenie s OpenSpace',
    icon: 'public',
    group: 'tools',
    keywords: [
      'orion universe',
      'openspace',
      '3d atlas',
      'vesmir',
      'mliecna cesta',
      'kopy galaxii',
      'kozmicka siet',
      'slnecna sustava',
    ],
  },
  {
    id: 'encyklopedia',
    label: 'Encyklopédia',
    shortLabel: 'Encyklopédia',
    description: '2 000 astronomických objektov, atlas 88 súhvezdí a vedecké dáta',
    icon: 'menu_book',
    group: 'explore',
    keywords: ['objekty', 'suhvezdia', 'atlas', 'galaxie', 'hmloviny', 'katalog'],
  },
  {
    id: 'magazin',
    label: 'Magazín',
    shortLabel: 'Magazín',
    description: 'Odborné články, objavy z kozmu a astronomické udalosti',
    icon: 'newspaper',
    group: 'explore',
    keywords: ['clanky', 'novinky', 'blog', 'udalosti', 'oblubene'],
  },
  {
    id: 'o-nas',
    label: 'O nás',
    shortLabel: 'O nás',
    description:
      'Príbeh observatória Orion v Arnutovciach, ďalekohľad Bresser Spica 130/650 EQ3 a technika',
    icon: 'info',
    group: 'observatory',
    keywords: [
      'arnutovce',
      'spis',
      'pribeh',
      'kto sme',
      'bresser',
      'dalekohlad',
      'teleskop',
      'technika',
      'okulary',
      'barlow',
    ],
  },
  {
    id: 'kontakt',
    label: 'Kontakt',
    shortLabel: 'Kontakt',
    description: 'Adresa v Arnutovciach, výber pozorovacieho programu a rezervačný formulár',
    icon: 'mail',
    group: 'observatory',
    keywords: ['rezervacia', 'email', 'adresa', 'mapa', 'spojenie', 'program', 'navsteva'],
  },
  {
    id: 'pozorovanie-astrofotografia',
    label: 'Pozorovanie a astrofotografia',
    shortLabel: 'Pozorovanie',
    description: 'Plánovač nocí, denník pozorovaní, svetelné znečistenie a lokality',
    icon: 'photo_camera',
    group: 'tools',
    keywords: ['astrofotografia', 'dennik', 'planovac', 'bortle', 'svetelne znecistenie', 'lokality'],
  },
  {
    id: 'pravidla',
    label: 'Pravidlá návštevy',
    shortLabel: 'Pravidlá',
    description: 'Bezpečnosť pri ďalekohľade, ochrana zraku a nočný poriadok',
    icon: 'rule',
    group: 'observatory',
    keywords: ['bezpecnost', 'ochrana zraku', 'pokyny', 'navstevnici'],
  },
  {
    id: 'profil',
    label: 'Môj profil a dáta',
    shortLabel: 'Môj profil',
    description: 'Osobné astronomické denníky a správa lokálne uložených dát',
    icon: 'person',
    group: 'tools',
    keywords: ['ucet', 'dennik', 'nastavenia', 'data'],
  },
  {
    id: 'ochrana-osobnych-udajov',
    label: 'Zásady ochrany osobných údajov',
    shortLabel: 'GDPR & Ochrana údajov',
    description: 'Ako spracúvame osobné údaje podľa GDPR a zákona č. 18/2018 Z. z.',
    icon: 'privacy_tip',
    group: 'observatory',
    keywords: ['gdpr', 'ochrana osobnych udajov', 'sukromie', 'privacy', 'pravne'],
  },
  {
    id: 'podmienky-pouzivania',
    label: 'Podmienky používania',
    shortLabel: 'Podmienky používania',
    description: 'Pravidlá používania digitálneho obsahu a dojednania návštev',
    icon: 'gavel',
    group: 'observatory',
    keywords: ['podmienky pouzivania', 'terms', 'pravidla webu', 'pravne'],
  },
  {
    id: 'zasady-cookies',
    label: 'Zásady používania cookies',
    shortLabel: 'Cookies',
    description: 'Prehľad cookies, localStorage a sessionStorage na webe observatória',
    icon: 'cookie',
    group: 'observatory',
    keywords: ['cookies', 'localstorage', 'sessionstorage', 'suhlas', 'pravne'],
  },
  {
    id: 'pravidla-zrusenia-rezervacie',
    label: 'Pravidlá zrušenia rezervácie',
    shortLabel: 'Zrušenie rezervácie',
    description: 'Zrušenie účasti, náhradný termín pri počasí a hotovostný príspevok',
    icon: 'event_busy',
    group: 'observatory',
    keywords: ['storno', 'zrusenie', 'rezervacia', 'platba', 'pocasie', 'pravne'],
  },
  {
    id: 'pristupnost',
    label: 'Informácie o prístupnosti',
    shortLabel: 'Prístupnosť',
    description: 'Digitálna prístupnosť WCAG 2.2 a úprimný opis terénu v Arnutovciach',
    icon: 'accessibility_new',
    group: 'observatory',
    keywords: ['pristupnost', 'wcag', 'bezbarierovy', 'accessibility', 'pravne'],
  },
  {
    id: 'identifikacia-prevadzkovatela',
    label: 'Údaje prevádzkovateľa',
    shortLabel: 'Prevádzkovateľ',
    description: 'Kontaktné a identifikačné údaje prevádzkovateľa observatória',
    icon: 'badge',
    group: 'observatory',
    keywords: ['prevadzkovatel', 'identifikacia', 'kontakt', 'pravne'],
  },
];

export const PAGE_ENTRY_MAP: Record<MainPageId, NavPageEntry> = NAV_PAGE_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MainPageId, NavPageEntry>
);

export const ORDERED_FLOW_PAGES: MainPageId[] = [
  'domov',
  'aktualne-na-oblohe',
  'encyklopedia',
  'magazin',
  'o-nas',
  'kontakt',
];

export const SKY_SUBSECTION_LABELS: Record<SkySubSection, { label: string; desc: string; icon: string }> = {
  prehlad: {
    label: 'Prehľad oblohy',
    desc: 'Aktuálny súhrn noci nad Arnutovcami, najjasnejšie ciele a astronomické okno',
    icon: 'dashboard',
  },
  slnko: {
    label: 'Slnko',
    desc: 'Východ, západ, slnečné poludnie, občiansky/nautický/astronomický súmrak a bezpečnosť',
    icon: 'wb_sunny',
  },
  mesiac: {
    label: 'Mesiac',
    desc: 'Aktuálna fáza, osvetlenie, vek Mesiaca, východy/západy a kalendár lunárnych fáz',
    icon: 'dark_mode',
  },
  planety: {
    label: 'Planéty',
    desc: 'Aktuálne súradnice Merkúra, Venuše, Marsu, Jupitera, Saturnu, Uránu a Neptúna + 3D model',
    icon: 'public',
  },
  'astronomicke-ukazy': {
    label: 'Astronomické úkazy',
    desc: 'Aktívne astronomické upozornenia, konjunkcie, opozície, zatmenia a slnovraty',
    icon: 'flare',
  },
  'pozorovacie-podmienky': {
    label: 'Pozorovacie podmienky',
    desc: 'Živá telemetria Open-Meteo, Seeing, priezračnosť oblohy a 7-dňová predpoveď',
    icon: 'thermostat',
  },
  suhvezdia: {
    label: 'Súhvezdia',
    desc: 'Súhvezdia viditeľné dnes večer nad Arnutovcami s atlasom najjasnejších objektov',
    icon: 'star',
  },
  'meteoricke-roje': {
    label: 'Meteorické roje',
    desc: 'Ročný katalóg hlavných meteorických rojov, ZHR, rýchlosti a podmienky podľa Mesiaca',
    icon: 'auto_awesome',
  },
  'astronomicky-kalendar': {
    label: 'Astronomický kalendár',
    desc: 'Mesačný lunárny kalendár a celoročný prehľad kľúčových astronomických úkazov',
    icon: 'calendar_month',
  },
  'mapa-oblohy': {
    label: 'Virtuálne planetárium (Stellarium)',
    desc: 'Interaktívna hviezdna simulácia Stellarium Web Engine (WASM/WebGL) pre oblohu nad Arnutovcami',
    icon: 'planet',
  },
};

const OBSERVING_SUBSECTION_LABELS: Record<
  ObservingSubSection,
  { label: string; desc: string; icon: string }
> = {
  prehlad: { label: 'Prehľad pozorovania', desc: 'Rozcestník pozorovacích nástrojov', icon: 'dashboard' },
  dennik: { label: 'Denník pozorovaní', desc: 'Osobné záznamy nocí a poznámky k objektom', icon: 'edit_note' },
  'galeria-astro': { label: 'Galéria astrofoto', desc: 'Snímky, filtre a EXIF parametre', icon: 'photo_camera' },
  'svetelne-znecistenie': { label: 'Svetelné znečistenie', desc: 'Mapa Bortle triedy v okolí Arnutoviec', icon: 'tonality' },
  podmienky: { label: 'Pozorovacie podmienky', desc: 'Rosný bod, priezračnosť a fáza Mesiaca', icon: 'cloud_sync' },
  planovac: { label: 'Plánovač pozorovania', desc: 'Výber termínu, lokality a cieľových objektov', icon: 'event_upcoming' },
  sprievodca: { label: 'Sprievodca astrofoto', desc: 'Postup fotenia a kalkulačka zväčšenia', icon: 'auto_fix_high' },
  katalog: { label: 'Katalóg cieľov', desc: 'Pozorované a plánované objekty', icon: 'checklist' },
  lokality: { label: 'Lokality Arnutovce', desc: 'Vyšný kraj, Dolný kraj a Lúka pred domom', icon: 'location_on' },
};

export const ALL_NAV_SEARCH_TARGETS: NavSearchTarget[] = [
  ...NAV_PAGE_CATALOG.map<NavSearchTarget>((p) => ({
    id: `page:${p.id}`,
    label: p.label,
    breadcrumbLabel: p.shortLabel,
    description: p.description,
    icon: p.icon,
    kind: 'page',
    page: p.id,
    keywords: [p.id, p.shortLabel, ...p.keywords],
  })),
  ...(Object.keys(SKY_SUBSECTION_LABELS) as SkySubSection[])
    .filter((k) => k !== 'prehlad')
    .map<NavSearchTarget>((sec) => ({
      id: `sky:${sec}`,
      label: SKY_SUBSECTION_LABELS[sec].label,
      breadcrumbLabel: `Obloha dnes · ${SKY_SUBSECTION_LABELS[sec].label}`,
      description: SKY_SUBSECTION_LABELS[sec].desc,
      icon: SKY_SUBSECTION_LABELS[sec].icon,
      kind: 'subsection',
      page: 'aktualne-na-oblohe',
      options: { skySection: sec },
      keywords:
        sec === 'mapa-oblohy'
          ? ['obloha', 'dnes', 'planetarium', 'stellarium', 'hviezdy', 'wasm', sec]
          : ['obloha', 'dnes', sec],
    })),
  ...(Object.keys(OBSERVING_SUBSECTION_LABELS) as ObservingSubSection[])
    .filter((k) => k !== 'prehlad')
    .map<NavSearchTarget>((sec) => ({
      id: `obs:${sec}`,
      label: OBSERVING_SUBSECTION_LABELS[sec].label,
      breadcrumbLabel: `Pozorovanie · ${OBSERVING_SUBSECTION_LABELS[sec].label}`,
      description: OBSERVING_SUBSECTION_LABELS[sec].desc,
      icon: OBSERVING_SUBSECTION_LABELS[sec].icon,
      kind: 'subsection',
      page: 'pozorovanie-astrofotografia',
      options: { observingSection: sec },
      keywords: ['pozorovanie', 'astrofoto', sec],
    })),
  {
    id: 'about:technika',
    label: 'Technika observatória (Bresser Spica 130/650 EQ3)',
    breadcrumbLabel: 'O nás · Technika a optika',
    description: 'Špecifikácie ďalekohľadu, kalkulačka okulárov, 3× Barlow a príslušenstvo',
    icon: 'tune',
    kind: 'subsection',
    page: 'o-nas',
    options: { anchor: 'technika-observatoria' },
    keywords: [
      'technika',
      'bresser',
      'spica',
      '130/650',
      'eq3',
      'okulare',
      'barlow',
      'teleskop',
      'dalekohlad',
    ],
  },
  {
    id: 'enc:atlas',
    label: 'Astronomický atlas (88 súhvezdí)',
    breadcrumbLabel: 'Encyklopédia · Atlas',
    description: 'Súradnicový atlas RA/Dec a všetky oficiálne súhvezdia IAU',
    icon: 'travel_explore',
    kind: 'subsection',
    page: 'encyklopedia',
    options: { encyclopediaHubMode: 'atlas' },
    keywords: ['atlas', '88 suhvezdi', 'ra', 'dec', 'suradnice'],
  },
  {
    id: 'enc:science',
    label: 'Vedecké údaje encyklopédie',
    breadcrumbLabel: 'Encyklopédia · Vedecké údaje',
    description: 'Vedecké tabuľky, štatistiky a štruktúra katalógu',
    icon: 'query_stats',
    kind: 'subsection',
    page: 'encyklopedia',
    options: { encyclopediaHubMode: 'science' },
    keywords: ['veda', 'vedecké údaje', 'tabulky'],
  },
  {
    id: 'mag:events',
    label: 'Astronomické dianie (udalosti)',
    breadcrumbLabel: 'Magazín · Udalosti',
    description: 'Nadchádzajúce zatmenia, opozície planét a roje v magazíne',
    icon: 'event_available',
    kind: 'subsection',
    page: 'magazin',
    options: { magazineView: 'events' },
    keywords: ['magazin', 'udalosti', 'kalendar', 'dianie'],
  },
  {
    id: 'mag:favorites',
    label: 'Obľúbené články v magazíne',
    breadcrumbLabel: 'Magazín · Obľúbené',
    description: 'Vaše uložené astronomické články',
    icon: 'bookmark',
    kind: 'subsection',
    page: 'magazin',
    options: { magazineView: 'favorites' },
    keywords: ['oblubene', 'zalozky', 'magazin'],
  },
  {
    id: 'mag:admin',
    label: 'Redakčná administrácia magazínu',
    breadcrumbLabel: 'Magazín · Administrácia',
    description: 'Správa článkov, DSO fotografií, schvaľovanie a synchronizácia so Supabase',
    icon: 'admin_panel_settings',
    kind: 'subsection',
    page: 'magazin',
    options: { magazineView: 'admin' },
    keywords: ['admin', 'administracia', 'redakcia', 'magazin', 'dso'],
  },
  {
    id: 'sky:objekt-dna',
    label: 'Astronomický objekt dňa',
    breadcrumbLabel: 'Obloha dnes · Objekt dňa',
    description: 'Denný odporúčaný nebeský cieľ s tipmi pre ďalekohľad Bresser Spica 130/650 EQ3',
    icon: 'auto_awesome',
    kind: 'subsection',
    page: 'aktualne-na-oblohe',
    options: { skySection: 'prehlad', anchor: 'objekt-dna' },
    keywords: ['objekt dna', 'objekt dňa', 'ciel dna', 'cieľ dňa', 'dnesny objekt', 'denny ciel', 'apod'],
  },
  {
    id: 'univ:library',
    label: 'Knižnica 3D modelov (glTF / GLB štúdio)',
    breadcrumbLabel: 'Orion Universe · Knižnica 3D modelov',
    description: 'Samostatný katalóg, generátor a správca astronomických 3D modelov vo všetkých 13 kategóriách',
    icon: 'deployed_code',
    kind: 'subsection',
    page: 'orion-universe',
    options: { universeView: 'library' },
    keywords: ['kniznica', '3d modely', 'glb', 'gltf', 'generator', 'studio', 'orion universe'],
  },
  {
    id: 'action:toggle-theme',
    label: 'Prepnúť farebný režim (tmavý / svetlý)',
    breadcrumbLabel: 'Vzhľad · Téma stránky',
    description: 'Okamžite prepnúť medzi nočným a denným režimom webu',
    icon: 'contrast',
    kind: 'action',
    action: 'toggle-theme',
    keywords: ['tema', 'svetly', 'tmavy', 'režim', 'dark', 'light'],
  },
];

const CURATED_DEFAULT_IDS = [
  'page:aktualne-na-oblohe',
  'page:orion-universe',
  'univ:library',
  'sky:objekt-dna',
  'sky:mapa-oblohy',
  'sky:pozorovacie-podmienky',
  'sky:astronomicky-kalendar',
  'page:encyklopedia',
  'enc:atlas',
  'page:magazin',
  'page:o-nas',
  'about:technika',
  'page:kontakt',
];

export function normalizeNavText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchNavigationTargets(query: string, limit = 10): NavSearchTarget[] {
  const normalizedQuery = normalizeNavText(query);
  if (!normalizedQuery) {
    const byId = new Map(ALL_NAV_SEARCH_TARGETS.map((item) => [item.id, item]));
    return CURATED_DEFAULT_IDS.map((id) => byId.get(id))
      .filter((item): item is NavSearchTarget => Boolean(item))
      .slice(0, limit);
  }

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const scored: { item: NavSearchTarget; score: number }[] = [];

  for (const item of ALL_NAV_SEARCH_TARGETS) {
    const labelNorm = normalizeNavText(item.label);
    const breadcrumbNorm = normalizeNavText(item.breadcrumbLabel);
    const descNorm = normalizeNavText(item.description);
    const keywordsNorm = normalizeNavText(item.keywords.join(' '));
    const combined = `${labelNorm} ${breadcrumbNorm} ${keywordsNorm} ${descNorm}`;

    const matchesAllTokens = tokens.every((tok) => combined.includes(tok));
    if (!matchesAllTokens) continue;

    let score = 0;
    if (labelNorm === normalizedQuery) score += 120;
    else if (labelNorm.startsWith(normalizedQuery)) score += 90;
    else if (labelNorm.includes(normalizedQuery)) score += 65;

    if (breadcrumbNorm.includes(normalizedQuery)) score += 30;
    if (keywordsNorm.includes(normalizedQuery)) score += 25;
    if (descNorm.includes(normalizedQuery)) score += 10;
    if (item.kind === 'page') score += 8;

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label, 'sk'));
  return scored.slice(0, limit).map((s) => s.item);
}

export function buildBreadcrumbs(input: BreadcrumbInput): BreadcrumbItem[] {
  if (input.currentPage === 'domov') {
    return [{ label: 'Domov', isCurrent: true }];
  }

  const trail: BreadcrumbItem[] = [{ label: 'Domov', page: 'domov' }];
  const pageEntry = PAGE_ENTRY_MAP[input.currentPage];
  const baseLabel = pageEntry?.shortLabel || 'Sekcia';

  if (
    input.currentPage === 'aktualne-na-oblohe' &&
    input.skySection &&
    input.skySection !== 'prehlad'
  ) {
    trail.push({
      label: baseLabel,
      page: 'aktualne-na-oblohe',
      options: { skySection: 'prehlad' },
    });
    trail.push({
      label: SKY_SUBSECTION_LABELS[input.skySection]?.label || input.skySection,
      isCurrent: true,
    });
    return trail;
  }

  if (
    input.currentPage === 'pozorovanie-astrofotografia' &&
    input.observingSection &&
    input.observingSection !== 'prehlad'
  ) {
    trail.push({
      label: baseLabel,
      page: 'pozorovanie-astrofotografia',
      options: { observingSection: 'prehlad' },
    });
    trail.push({
      label:
        OBSERVING_SUBSECTION_LABELS[input.observingSection]?.label || input.observingSection,
      isCurrent: true,
    });
    return trail;
  }

  if (input.currentPage === 'encyklopedia') {
    const hasSub =
      Boolean(input.encyclopediaArticleId) ||
      Boolean(input.encyclopediaCategory && input.encyclopediaCategory !== 'all') ||
      input.encyclopediaHubMode === 'atlas' ||
      input.encyclopediaHubMode === 'science';

    if (hasSub) {
      trail.push({
        label: baseLabel,
        page: 'encyklopedia',
        options: { encyclopediaHubMode: 'catalog' },
      });

      if (input.encyclopediaArticleId) {
        trail.push({
          label: input.encyclopediaArticleId,
          isCurrent: true,
        });
      } else if (input.encyclopediaCategory && input.encyclopediaCategory !== 'all') {
        trail.push({
          label: `Kategória: ${input.encyclopediaCategory}`,
          isCurrent: true,
        });
      } else if (input.encyclopediaHubMode === 'atlas') {
        trail.push({ label: 'Astronomický atlas', isCurrent: true });
      } else if (input.encyclopediaHubMode === 'science') {
        trail.push({ label: 'Vedecké údaje', isCurrent: true });
      }
      return trail;
    }
  }

  if (input.currentPage === 'magazin' && input.magazineView && input.magazineView !== 'home') {
    trail.push({
      label: baseLabel,
      page: 'magazin',
      options: { magazineView: 'home' },
    });

    if (input.magazineView === 'category') {
      trail.push({
        label: input.magazineCategoryTitle || input.magazineCategorySlug || 'Kategória',
        isCurrent: true,
      });
      return trail;
    }

    if (input.magazineView === 'article') {
      if (input.magazineCategoryTitle && input.magazineCategorySlug) {
        trail.push({
          label: input.magazineCategoryTitle,
          page: 'magazin',
          options: {
            magazineView: 'category',
            magazineCategorySlug: input.magazineCategorySlug,
          },
        });
      }
      trail.push({
        label: input.magazineArticleTitle || 'Článok magazínu',
        isCurrent: true,
      });
      return trail;
    }

    if (input.magazineView === 'events') {
      trail.push({ label: 'Astronomické dianie', isCurrent: true });
      return trail;
    }

    if (input.magazineView === 'event-detail') {
      trail.push({
        label: 'Astronomické dianie',
        page: 'magazin',
        options: { magazineView: 'events' },
      });
      trail.push({
        label: input.magazineEventTitle || 'Detail udalosti',
        isCurrent: true,
      });
      return trail;
    }

    if (input.magazineView === 'favorites') {
      trail.push({ label: 'Obľúbené články', isCurrent: true });
      return trail;
    }

    if (input.magazineView === 'admin') {
      trail.push({ label: 'Redakčná administrácia', isCurrent: true });
      return trail;
    }
  }

  if (input.currentPage === 'orion-universe' && input.universeView === 'library') {
    trail.push({ label: baseLabel, page: 'orion-universe', options: { universeView: 'atlas' } });
    trail.push({ label: 'Knižnica 3D modelov', isCurrent: true });
    return trail;
  }

  if (input.currentPage === 'profil' && input.profileUsername) {
    trail.push({ label: baseLabel, page: 'profil' });
    trail.push({ label: `@${input.profileUsername}`, isCurrent: true });
    return trail;
  }

  trail.push({ label: pageEntry?.label || baseLabel, isCurrent: true });
  return trail;
}

export function getAdjacentFlowPages(currentPage: MainPageId): {
  prev?: NavPageEntry;
  next?: NavPageEntry;
} {
  const idx = ORDERED_FLOW_PAGES.indexOf(currentPage);
  if (idx === -1) return {};
  const prevId = idx > 0 ? ORDERED_FLOW_PAGES[idx - 1] : undefined;
  const nextId =
    idx < ORDERED_FLOW_PAGES.length - 1 ? ORDERED_FLOW_PAGES[idx + 1] : undefined;
  return {
    prev: prevId ? PAGE_ENTRY_MAP[prevId] : undefined,
    next: nextId ? PAGE_ENTRY_MAP[nextId] : undefined,
  };
}

export interface PageSeoMetadata {
  title: string;
  description: string;
}

export function getPageSeoMetadata(input: BreadcrumbInput): PageSeoMetadata {
  const suffix = 'Observatórium Orion – Arnutovce';

  if (input.currentPage === 'domov') {
    return {
      title: 'Observatórium Orion – Arnutovce | Obloha dnes, Planetárium & Encyklopédia',
      description:
        'Amatérske observatórium v Arnutovciach na Spiši: aktuálna obloha dnes so Stellarium planetáriom, Vesmírna encyklopédia a Astronomický magazín.',
    };
  }

  if (input.currentPage === 'aktualne-na-oblohe') {
    const sec = input.skySection || 'prehlad';
    const meta = SKY_SUBSECTION_LABELS[sec];
    return {
      title: `${meta.label} · Obloha dnes · ${suffix}`,
      description: `${meta.desc} – výpočty pre Arnutovce (48.99° N, 20.53° E).`,
    };
  }

  if (input.currentPage === 'pozorovanie-astrofotografia') {
    const sec = input.observingSection || 'prehlad';
    const meta = OBSERVING_SUBSECTION_LABELS[sec];
    return {
      title:
        sec === 'prehlad'
          ? `Pozorovanie a astrofotografia · ${suffix}`
          : `${meta.label} · Pozorovanie · ${suffix}`,
      description: meta.desc,
    };
  }

  if (input.currentPage === 'encyklopedia') {
    if (input.encyclopediaArticleId) {
      return {
        title: `${input.encyclopediaArticleId} · Encyklopédia · ${suffix}`,
        description: `Encyklopedický profil vesmírneho objektu (${input.encyclopediaArticleId}) s parametrami pre amatérske pozorovanie.`,
      };
    }
    if (input.encyclopediaHubMode === 'atlas') {
      return {
        title: `Astronomický atlas (88 súhvezdí) · Encyklopédia · ${suffix}`,
        description: 'Súradnicový atlas oblohy RA/Dec a prehľad všetkých 88 oficiálnych súhvezdí IAU.',
      };
    }
    if (input.encyclopediaHubMode === 'science') {
      return {
        title: `Vedecké údaje a tabuľky · Encyklopédia · ${suffix}`,
        description: 'Fyzikálne tabuľky, štatistiky katalógu a odborné referencie objektov.',
      };
    }
    if (input.encyclopediaCategory && input.encyclopediaCategory !== 'all') {
      return {
        title: `Kategória ${input.encyclopediaCategory} · Encyklopédia · ${suffix}`,
        description: `Objekty kategórie ${input.encyclopediaCategory} vo Vesmírnej encyklopédii Observatória Orion.`,
      };
    }
  }

  if (input.currentPage === 'magazin') {
    if (input.magazineView === 'events') {
      return {
        title: `Astronomické dianie a udalosti · Magazín · ${suffix}`,
        description: 'Overené astronomické udalosti, zatmenia, opozície planét a pozorovacie termíny.',
      };
    }
    if (input.magazineView === 'favorites') {
      return {
        title: `Obľúbené články · Magazín · ${suffix}`,
        description: 'Vami uložené články z Astronomického magazínu Observatória Orion.',
      };
    }
    if (input.magazineView === 'admin') {
      return {
        title: `Redakčná administrácia · Magazín · ${suffix}`,
        description: 'Interná redakčná správa článkov Astronomického magazínu.',
      };
    }
    if (input.magazineView === 'category' && input.magazineCategoryTitle) {
      return {
        title: `${input.magazineCategoryTitle} · Magazín · ${suffix}`,
        description: `Odborné články z rubriky ${input.magazineCategoryTitle} v Astronomickom magazíne Observatória Orion.`,
      };
    }
    if (input.magazineView === 'event-detail' && input.magazineEventTitle) {
      return {
        title: `${input.magazineEventTitle} · Udalosti · ${suffix}`,
        description: `Podrobnosti astronomickej udalosti ${input.magazineEventTitle} a podmienky viditeľnosti na Spiši.`,
      };
    }
    return {
      title: `Magazín · ${suffix}`,
      description:
        'Objavuj vesmír, spoznávaj najnovšie astronomické objavy a sleduj fascinujúce príbehy z kozmu v Astronomickom magazíne Observatória Orion.',
    };
  }

  if (input.currentPage === 'orion-universe' && input.universeView === 'library') {
    return {
      title: `Knižnica 3D modelov · Orion Universe · ${suffix}`,
      description:
        'Samostatná správa, tvorba a generátor reálnych glTF/GLB astronomických 3D modelov v Observatóriu Orion.',
    };
  }

  if (input.currentPage === 'profil' && input.profileUsername) {
    return {
      title: `Profil @${input.profileUsername} · ${suffix}`,
      description: `Pozorovateľský profil @${input.profileUsername} v Observatóriu Orion.`,
    };
  }

  const entry = PAGE_ENTRY_MAP[input.currentPage];
  if (entry) {
    return {
      title: `${entry.label} · ${suffix}`,
      description: entry.description,
    };
  }

  return {
    title: suffix,
    description:
      'Amatérske observatórium, astronomická encyklopédia a virtuálne planetárium v Arnutovciach na Spiši.',
  };
}
