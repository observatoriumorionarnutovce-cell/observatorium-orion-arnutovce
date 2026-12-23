import {
  MainPageId,
  NavigateOptions,
  ObservingSubSection,
  ProgramId,
  SkySubSection,
} from '../types/navigation';

export interface ParsedRoute {
  page: MainPageId;
  username?: string;
  anchor?: string;
  skySection?: SkySubSection;
  skyTargetArticleId?: string;
  universeScale?: string;
  universeObjectId?: string;
  universeView?: 'atlas' | 'library';
  observingSection?: ObservingSubSection;
  encyclopediaArticleId?: string;
  encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
  encyclopediaCategory?: string;
  program?: ProgramId;
  magazineView?: NavigateOptions['magazineView'];
  magazineSlug?: string;
  magazineCategorySlug?: string;
  magazineEventSlug?: string;
  authMode?: 'login' | 'register' | 'forgot' | 'recovery';
  authErrorCode?: string;
  authErrorDescription?: string;
}

const VALID_PAGES: MainPageId[] = [
  'domov',
  'aktualne-na-oblohe',
  'orion-universe',
  'encyklopedia',
  'magazin',
  'o-nas',
  'kontakt',
  'pozorovanie-astrofotografia',
  'pravidla',
  'profil',
  'ochrana-osobnych-udajov',
  'podmienky-pouzivania',
  'zasady-cookies',
  'pravidla-zrusenia-rezervacie',
  'pristupnost',
  'identifikacia-prevadzkovatela',
];

const VALID_SKY_SECTIONS: SkySubSection[] = [
  'prehlad',
  'slnko',
  'mesiac',
  'planety',
  'astronomicke-ukazy',
  'pozorovacie-podmienky',
  'suhvezdia',
  'meteoricke-roje',
  'astronomicky-kalendar',
  'mapa-oblohy',
];

const LEGACY_SKY_SECTION_REDIRECTS: Record<string, SkySubSection> = {
  kalendar: 'astronomicky-kalendar',
  'podmienky-pocasie': 'pozorovacie-podmienky',
  'planety-mesiac': 'planety',
  'hviezdy-suhvezdia': 'suhvezdia',
  planetarium: 'mapa-oblohy',
  stellarium: 'mapa-oblohy',
  objekty: 'mapa-oblohy',
  'galaxie-hmloviny': 'mapa-oblohy',
  hviezdokopy: 'mapa-oblohy',
  'komety-asteroidy': 'mapa-oblohy',
};

const VALID_OBSERVING_SECTIONS: ObservingSubSection[] = [
  'prehlad',
  'dennik',
  'galeria-astro',
  'svetelne-znecistenie',
  'podmienky',
  'planovac',
  'sprievodca',
  'katalog',
  'lokality',
];

const VALID_PROGRAMS: ProgramId[] = [
  'Naša najbližšia hviezda',
  'Keď sa zotmie',
  'Súkromný vesmír',
];

export function buildAppHash(rawPage: MainPageId, options?: NavigateOptions): string {
  const raw = rawPage as string;
  let page: MainPageId = raw === 'rezervacie' ? 'kontakt' : rawPage;

  if (raw === 'planetarium') {
    page = 'aktualne-na-oblohe';
    options = { ...options, skySection: 'mapa-oblohy' };
  } else if (raw === 'program') {
    page = 'aktualne-na-oblohe';
    options = { ...options, skySection: 'astronomicky-kalendar' };
  } else if (raw === 'technika') {
    page = 'o-nas';
    options = { ...options, anchor: 'technika-observatoria' };
  } else if (raw === 'objekt-dna' || raw === 'objekt') {
    page = 'aktualne-na-oblohe';
    options = { ...options, skySection: 'prehlad', anchor: 'objekt-dna' };
  } else if (
    raw === 'komunita' ||
    raw === 'komunita-profilov' ||
    raw === 'galeria' ||
    raw === 'orion-ai'
  ) {
    page = 'domov';
  }

  if (page === 'profil') {
    return options?.username ? `#profil/${encodeURIComponent(options.username)}` : '#profil';
  }
  if (page === 'magazin') {
    if (options?.magazineView === 'article' && options.magazineSlug) {
      return `#magazin/clanok/${encodeURIComponent(options.magazineSlug)}`;
    }
    if (options?.magazineView === 'category' && options.magazineCategorySlug) {
      return `#magazin/kategoria/${encodeURIComponent(options.magazineCategorySlug)}`;
    }
    if (options?.magazineView === 'event-detail' && options.magazineEventSlug) {
      return `#magazin/udalost/${encodeURIComponent(options.magazineEventSlug)}`;
    }
    if (options?.magazineView === 'events') return '#magazin/udalosti';
    if (options?.magazineView === 'favorites') return '#magazin/oblubene';
    if (options?.magazineView === 'admin') return '#magazin/administracia';
    return '#magazin';
  }
  if (page === 'encyklopedia') {
    if (options?.encyclopediaArticleId) {
      return `#encyklopedia/clanok/${encodeURIComponent(options.encyclopediaArticleId)}`;
    }
    if (options?.encyclopediaCategory && options.encyclopediaCategory !== 'all') {
      return `#encyklopedia/kategoria/${encodeURIComponent(options.encyclopediaCategory)}`;
    }
    if (options?.encyclopediaHubMode === 'atlas') return '#encyklopedia/atlas';
    if (options?.encyclopediaHubMode === 'science') return '#encyklopedia/veda';
    return '#encyklopedia';
  }
  if (page === 'orion-universe') {
    if (options?.universeView === 'library') {
      const base = '#orion-universe/kniznica';
      return options?.universeObjectId
        ? `${base}?objekt=${encodeURIComponent(options.universeObjectId)}`
        : base;
    }
    const base = options?.universeScale
      ? `#orion-universe/skala/${encodeURIComponent(options.universeScale)}`
      : '#orion-universe';
    return options?.universeObjectId
      ? `${base}?objekt=${encodeURIComponent(options.universeObjectId)}`
      : base;
  }
  if (page === 'aktualne-na-oblohe') {
    const base =
      options?.skySection && options.skySection !== 'prehlad'
        ? `#aktualne-na-oblohe/${options.skySection}`
        : '#aktualne-na-oblohe';
    return options?.skyTargetArticleId
      ? `${base}?objekt=${encodeURIComponent(options.skyTargetArticleId)}`
      : base;
  }
  if (page === 'pozorovanie-astrofotografia') {
    return options?.observingSection && options.observingSection !== 'prehlad'
      ? `#pozorovanie-astrofotografia/${options.observingSection}`
      : '#pozorovanie-astrofotografia';
  }
  if (page === 'o-nas' && options?.anchor === 'technika-observatoria') {
    return '#o-nas/technika';
  }
  if (page === 'kontakt') {
    return options?.program ? `#kontakt?program=${encodeURIComponent(options.program)}` : '#kontakt';
  }

  return `#${page}`;
}

export function parseAppLocation(
  hash = typeof window !== 'undefined' ? window.location.hash : '',
  pathname = typeof window !== 'undefined' ? window.location.pathname : '',
  search = typeof window !== 'undefined' ? window.location.search : ''
): ParsedRoute {
  const rawHash = hash || '';
  const searchParams = new URLSearchParams(search);

  // Supabase Auth chyba v URL (#error=...&error_code=otp_expired... alebo ?error_code=...)
  if (
    rawHash.includes('error_code=') ||
    rawHash.includes('error=') ||
    searchParams.has('error_code') ||
    searchParams.has('error')
  ) {
    return {
      page: 'profil',
    };
  }

  // Supabase implicit / recovery callback v hash fragmentoch (#access_token=...&type=recovery)
  if (
    rawHash.includes('access_token=') ||
    rawHash.includes('type=recovery') ||
    rawHash.includes('type=signup') ||
    rawHash.includes('type=email_change')
  ) {
    return { page: 'profil' };
  }

  // GitHub Pages 404 SPA redirect encoded path into query: ?p=/profil/john
  const redirectPath = searchParams.get('p');
  const targetPath = redirectPath || (rawHash ? rawHash.replace(/^#\/?/, '') : pathname.replace(/^\//, ''));

  const qIdx = targetPath.indexOf('?');
  const pathPart = qIdx === -1 ? targetPath : targetPath.slice(0, qIdx);
  const hashQuery = qIdx === -1 ? '' : targetPath.slice(qIdx + 1);
  const hashParams = new URLSearchParams(hashQuery);

  const cleanTarget = (pathPart || '').trim();
  const segments = cleanTarget.split('/').filter(Boolean);

  if (segments.length === 0) {
    if (searchParams.has('code')) {
      return {
        page: 'profil',
      };
    }
    return { page: 'domov' };
  }

  const first = segments[0].toLowerCase();

  if (first === 'administracia' || first === 'admin') {
    return { page: 'magazin', magazineView: 'admin' };
  }

  if (first === 'magazin' || first === 'blog') {
    const sub = (segments[1] || '').toLowerCase();
    const arg = segments[2] ? decodeURIComponent(segments[2].trim()) : undefined;
    if (sub === 'clanok' && arg) {
      return { page: 'magazin', magazineView: 'article', magazineSlug: arg };
    }
    if (sub === 'kategoria' && arg) {
      return { page: 'magazin', magazineView: 'category', magazineCategorySlug: arg };
    }
    if (sub === 'udalost' && arg) {
      return { page: 'magazin', magazineView: 'event-detail', magazineEventSlug: arg };
    }
    if (sub === 'udalosti') {
      return { page: 'magazin', magazineView: 'events' };
    }
    if (sub === 'oblubene') {
      return { page: 'magazin', magazineView: 'favorites' };
    }
    if (sub === 'administracia' || sub === 'admin') {
      return { page: 'magazin', magazineView: 'admin' };
    }
    return { page: 'magazin', magazineView: 'home' };
  }

  if (first === 'encyklopedia') {
    const sub = (segments[1] || '').toLowerCase();
    const arg = segments[2] ? decodeURIComponent(segments[2].trim()) : undefined;
    if (sub === 'clanok' && arg) {
      return { page: 'encyklopedia', encyclopediaArticleId: arg };
    }
    if ((sub === 'kategoria' || sub === 'category') && arg) {
      return { page: 'encyklopedia', encyclopediaCategory: arg, encyclopediaHubMode: 'catalog' };
    }
    if (sub === 'atlas') {
      return { page: 'encyklopedia', encyclopediaHubMode: 'atlas' };
    }
    if (sub === 'veda' || sub === 'science') {
      return { page: 'encyklopedia', encyclopediaHubMode: 'science' };
    }
    if (sub === 'katalog' || sub === 'catalog') {
      return { page: 'encyklopedia', encyclopediaHubMode: 'catalog' };
    }
    return { page: 'encyklopedia' };
  }

  // Unified Stellarium / Sky map routes redirect inside Obloha dnes
  if (
    first === 'interaktivna-mapa' ||
    first === 'mapa-oblohy' ||
    first === 'planetarium' ||
    first === 'stellarium' ||
    first === 'web-planetarium'
  ) {
    const targetObj = hashParams.get('objekt') || searchParams.get('objekt') || undefined;
    return targetObj
      ? { page: 'aktualne-na-oblohe', skySection: 'mapa-oblohy', skyTargetArticleId: targetObj }
      : { page: 'aktualne-na-oblohe', skySection: 'mapa-oblohy' };
  }

  if (first === 'orion-universe' || first === 'universe' || first === 'vesmir-3d') {
    const sub = (segments[1] || '').toLowerCase();
    const targetObj = hashParams.get('objekt') || searchParams.get('objekt') || undefined;
    if (sub === 'kniznica' || sub === 'kniznica-modelov' || sub === 'library') {
      const res: ParsedRoute = { page: 'orion-universe', universeView: 'library' };
      if (targetObj) res.universeObjectId = targetObj;
      return res;
    }
    const scaleArg =
      sub === 'skala' && segments[2] ? decodeURIComponent(segments[2].trim()) : undefined;
    const res: ParsedRoute = { page: 'orion-universe' };
    if (scaleArg) res.universeScale = scaleArg;
    if (targetObj) res.universeObjectId = targetObj;
    return res;
  }

  if (first === 'aktualne-na-oblohe' || first === 'obloha-dnes') {
    const rawSub = (segments[1] || '').toLowerCase();
    const targetObj = hashParams.get('objekt') || searchParams.get('objekt') || undefined;
    if (rawSub === 'kde-pozorovat') {
      return { page: 'pozorovanie-astrofotografia', observingSection: 'lokality' };
    }
    const mappedSub = (LEGACY_SKY_SECTION_REDIRECTS[rawSub] || rawSub) as SkySubSection;
    const result: ParsedRoute = { page: 'aktualne-na-oblohe' };
    if (mappedSub && mappedSub !== 'prehlad' && VALID_SKY_SECTIONS.includes(mappedSub)) {
      result.skySection = mappedSub;
    }
    if (targetObj) {
      result.skyTargetArticleId = targetObj;
    }
    return result;
  }

  if (first === 'pozorovanie-astrofotografia' || first === 'pozorovanie') {
    const sub = (segments[1] || '').toLowerCase() as ObservingSubSection;
    if (sub && sub !== 'prehlad' && VALID_OBSERVING_SECTIONS.includes(sub)) {
      return { page: 'pozorovanie-astrofotografia', observingSection: sub };
    }
    return { page: 'pozorovanie-astrofotografia' };
  }

  // Legacy Program route redirects to Astronomický kalendár inside Obloha dnes
  if (first === 'program') {
    return { page: 'aktualne-na-oblohe', skySection: 'astronomicky-kalendar' };
  }

  // Legacy Technika route redirects directly to Technika section inside O nás
  if (first === 'technika') {
    return { page: 'o-nas', anchor: 'technika-observatoria' };
  }

  if (first === 'o-nas') {
    const sub = (segments[1] || '').toLowerCase();
    if (sub === 'technika') {
      return { page: 'o-nas', anchor: 'technika-observatoria' };
    }
    return { page: 'o-nas' };
  }

  // Removed public Komunita sections fall back safely to Domov
  if (
    first === 'komunita' ||
    first === 'komunita-profilov' ||
    first === 'astronomicka-komunita' ||
    first === 'orion-id' ||
    first === 'auth' ||
    first === 'login' ||
    first === 'register'
  ) {
    return { page: 'domov' };
  }

  if (first === 'pravidla-navstevy') {
    return { page: 'pravidla' };
  }

  if (first === 'rezervacie' || first === 'kontakt') {
    const rawProgram = hashParams.get('program') || searchParams.get('program');
    if (rawProgram && VALID_PROGRAMS.includes(rawProgram as ProgramId)) {
      return { page: 'kontakt', program: rawProgram as ProgramId };
    }
    return { page: 'kontakt' };
  }

  if (first === 'profil' || first === 'profile') {
    const username = segments[1] ? decodeURIComponent(segments[1].trim()) : undefined;
    return username ? { page: 'profil', username } : { page: 'profil' };
  }

  if (first === 'objekt-dna' || first === 'objekt') {
    return { page: 'aktualne-na-oblohe', skySection: 'prehlad', anchor: 'objekt-dna' };
  }

  if (first === 'galeria' || first === 'orion-ai' || first === 'ai') {
    return { page: 'domov' };
  }

  if (VALID_PAGES.includes(first as MainPageId)) {
    return { page: first as MainPageId };
  }

  return { page: 'domov' };
}
