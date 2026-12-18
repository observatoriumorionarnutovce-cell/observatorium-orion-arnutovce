import { CONSTELLATIONS_88 } from '../data/constellations88';
import { ENCYCLOPEDIA_ARTICLES, ENCYCLOPEDIA_CATEGORIES } from '../data/encyclopediaDatabase';
import { CALENDAR_EVENTS, OBSERVATION_SPOTS, PROGRAMS_LIST, WeatherState } from '../data/observatoryData';
import { EncyclopediaArticle, EncyclopediaCategoryId } from '../types/encyclopedia';
import { MainPageId, NavigateOptions } from '../types/navigation';
import { ARNUTOVCE_COORDS, computeAstronomicalSnapshot } from './astronomy';
import { recommendSkyObjects } from './skyRecommender';

export interface OrionAiModeMeta {
  id:
    | 'astronomer'
    | 'teacher'
    | 'scientist'
    | 'calculator'
    | 'observer'
    | 'analyst'
    | 'encyclopedia'
    | 'research';
  labelSk: string;
  shortDescSk: string;
  icon: string;
  samplePromptSk: string;
}

export type OrionAiMode = OrionAiModeMeta['id'];
export type TeacherDepthPreference = 'brief' | 'detailed' | 'expert';

export const ORION_AI_MODES: OrionAiModeMeta[] = [
  {
    id: 'astronomer',
    labelSk: 'Astronóm',
    shortDescSk: 'Všeobecné otázky o vesmíre, objektoch a javoch',
    icon: 'public',
    samplePromptSk: 'Vysvetli rozdiel medzi hmlovinou a galaxiou.',
  },
  {
    id: 'teacher',
    labelSk: 'Učiteľ',
    shortDescSk: 'Lekcie, testy, kontrola odpovedí a vedenie krok za krokom',
    icon: 'school',
    samplePromptSk: 'Priprav krátku lekciu a 2 otázky o životnom cykle hviezd.',
  },
  {
    id: 'scientist',
    labelSk: 'Vedec',
    shortDescSk: 'Astrofyzika, kozmológia, fakt vs. hypotéza, odborné zdroje',
    icon: 'science',
    samplePromptSk: 'Čo je Veľký atraktor a aká je jeho úloha v nadkope Laniakea?',
  },
  {
    id: 'calculator',
    labelSk: 'Výpočtár',
    shortDescSk: 'Presné astronomické výpočty, prevody a porovnania telies',
    icon: 'calculate',
    samplePromptSk: 'Porovnaj Jupiter a Saturn alebo vypočítaj uhlovú veľkosť objektu 140 000 km vo vzdialenosti 5.2 AU.',
  },
  {
    id: 'observer',
    labelSk: 'Pozorovateľ',
    shortDescSk: 'Dnešná obloha v Arnutovciach, Mesiac, teleskop 130/650',
    icon: 'visibility',
    samplePromptSk: 'Ktoré objekty môžem dnes večer pozorovať naším teleskopom?',
  },
  {
    id: 'analyst',
    labelSk: 'Analytik',
    shortDescSk: 'Analýza astrofotografií, spektier, CSV tabuliek a katalógov',
    icon: 'analytics',
    samplePromptSk: 'Ako vyhodnotiť svetelnú krivku tranzitu exoplanéty alebo histogam fotografie?',
  },
  {
    id: 'encyclopedia',
    labelSk: 'Sprievodca encyklopédiou',
    shortDescSk: 'Vyhľadávanie v 2 000 objektoch, súhvezdiach a prekliky',
    icon: 'menu_book',
    samplePromptSk: 'Nájdi mi galaxie v Andromede a zobraz ich parametre.',
  },
  {
    id: 'research',
    labelSk: 'Vedecký výskum',
    shortDescSk: 'Pokročilá astrofyzikálna rešerš, citácie, analýza zdrojov a správy',
    icon: 'biotech',
    samplePromptSk: 'Vypracuj vedeckú rešerš o supermasívnych čiernych dierach v jadram galaxií.',
  },
];

export interface EncyclopediaMatchItem {
  id: string;
  nameSk: string;
  nameEn: string;
  scientificDesignation: string;
  category: EncyclopediaCategoryId;
  objectTypeSk: string;
  constellationSk?: string;
  distanceSk: string;
  apparentMag?: number;
  visibleInBresser130: boolean;
  nakedEyeVisible: boolean;
  summarySk: string;
  observabilitySk: string;
  references: { source: string; title: string; url: string }[];
}

export interface SuggestedNavLink {
  label: string;
  page: MainPageId;
  options?: NavigateOptions;
}

export function normalizeTextForSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s*+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshteinBounded(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    let rowMin = dp[0];
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
      if (dp[j] < rowMin) rowMin = dp[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[b.length];
}

const CATEGORY_HINTS: { keywords: string[]; category: EncyclopediaCategoryId }[] = [
  { keywords: ['galaxi', 'galaxy', 'galaxies'], category: 'galaxie' },
  { keywords: ['hmlovin', 'nebula', 'mlhovin'], category: 'hmloviny' },
  { keywords: ['hviezdokop', 'cluster'], category: 'hviezdokopy' },
  { keywords: ['planet', 'slnecn'], category: 'slnecna-sustava' },
  { keywords: ['trpaslic', 'pluto', 'ceres', 'eris'], category: 'trpaslicie-planety' },
  { keywords: ['hviezd', 'star', 'dvojhviezd'], category: 'hviezdy' },
  { keywords: ['suhvezd', 'constellation'], category: 'suhvezdia' },
  { keywords: ['ciern', 'dier', 'black hole', 'kvazar'], category: 'cierne-diery' },
  { keywords: ['kozmolog', 'velky tresk', 'atraktor', 'tmav'], category: 'kozmologia' },
  { keywords: ['exoplanet', 'komet', 'asteroid'], category: 'kozmicke-telesa' },
];

const STOP_WORDS = new Set([
  'co', 'je', 'su', 'najdi', 'mi', 'vsetky', 'vsetko', 'v', 'vo', 'na', 'nad', 'a', 'alebo',
  'ako', 'ktore', 'ktory', 'mozem', 'moze', 'pozorovat', 'teleskopom', 'dalekohladom', 'porovnaj',
  'rozdiel', 'medzi', 'vysvetli', 'ukaz', 'zobraz', 'kde', 'kedy', 'pre', 's', 'so', 'o', 'od', 'do',
  'ak', 'ze', 'ci', 'pri', 'sa', 'si', 'prehlad', 'informacie', 'objekty', 'objekt', 'suhvezdi',
]);

function mapArticleToSummary(a: EncyclopediaArticle): EncyclopediaMatchItem {
  return {
    id: a.id,
    nameSk: a.name.sk,
    nameEn: a.name.en,
    scientificDesignation: a.scientificDesignation,
    category: a.category,
    objectTypeSk: a.objectType.sk,
    constellationSk: a.constellationName?.sk,
    distanceSk: a.distanceLabel.sk,
    apparentMag: a.apparentMag,
    visibleInBresser130: a.visibleInBresser130,
    nakedEyeVisible: a.nakedEyeVisible,
    summarySk: a.summary.sk,
    observabilitySk: a.observabilityFromEarth.sk,
    references: a.references.slice(0, 3).map((r) => ({
      source: r.source,
      title: r.title.sk,
      url: r.url,
    })),
  };
}

export function searchEncyclopediaSmart(
  query: string,
  limit = 6
): {
  matches: EncyclopediaMatchItem[];
  matchedConstellation?: { id: string; skName: string; latinName: string; brightestStar: string };
  matchedCategory?: EncyclopediaCategoryId;
  telescopeOnlyFilter: boolean;
} {
  const norm = normalizeTextForSearch(query);
  const tokens = norm.split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  // Detect constellation target (handles declensions like "Andromede", "Orione", "Herkulovi", "Byka")
  const matchedConstellation = CONSTELLATIONS_88.find((c) => {
    const skStem = normalizeTextForSearch(c.skName).slice(0, Math.max(4, normalizeTextForSearch(c.skName).length - 2));
    const latStem = normalizeTextForSearch(c.latinName).slice(0, Math.max(4, normalizeTextForSearch(c.latinName).length - 2));
    return tokens.some((tok) => tok.startsWith(skStem) || tok.startsWith(latStem));
  });

  // Detect category hint
  let matchedCategory: EncyclopediaCategoryId | undefined;
  for (const hint of CATEGORY_HINTS) {
    if (hint.keywords.some((kw) => norm.includes(kw))) {
      matchedCategory = hint.category;
      break;
    }
  }

  const telescopeOnlyFilter = /teleskop|dalekohlad|bresser|pozorovat.*130/.test(norm);

  // If query is specifically filtering by constellation + category (e.g., "galaxie v Andromede")
  if (matchedConstellation && (matchedCategory || tokens.some((t) => t.length >= 4))) {
    const inConstellation = ENCYCLOPEDIA_ARTICLES.filter((a) => {
      const aConstSk = normalizeTextForSearch(a.constellationName?.sk || '');
      const aConstEn = normalizeTextForSearch(a.constellationName?.en || '');
      const skBase = normalizeTextForSearch(matchedConstellation.skName);
      const latBase = normalizeTextForSearch(matchedConstellation.latinName);
      const constHit =
        a.constellationId === matchedConstellation.id ||
        aConstSk === skBase ||
        aConstEn === latBase ||
        a.keywords.toLowerCase().includes(latBase);
      if (!constHit) return false;
      if (matchedCategory && a.category !== matchedCategory) return false;
      if (telescopeOnlyFilter && !a.visibleInBresser130) return false;
      return true;
    });

    if (inConstellation.length > 0) {
      inConstellation.sort((x, y) => (x.apparentMag ?? 25) - (y.apparentMag ?? 25));
      return {
        matches: inConstellation.slice(0, limit).map(mapArticleToSummary),
        matchedConstellation: {
          id: matchedConstellation.id,
          skName: matchedConstellation.skName,
          latinName: matchedConstellation.latinName,
          brightestStar: matchedConstellation.brightestStar,
        },
        matchedCategory,
        telescopeOnlyFilter,
      };
    }
  }

  // Score every article in the 2,000 encyclopedia database
  const scored: { article: EncyclopediaArticle; score: number }[] = [];

  for (const art of ENCYCLOPEDIA_ARTICLES) {
    if (telescopeOnlyFilter && !art.visibleInBresser130 && !tokens.some((t) => normalizeTextForSearch(art.name.sk).includes(t))) {
      continue;
    }

    const nameSk = normalizeTextForSearch(art.name.sk);
    const nameEn = normalizeTextForSearch(art.name.en);
    const desig = normalizeTextForSearch(art.scientificDesignation);
    const summarySk = normalizeTextForSearch(art.summary.sk);
    const keywords = normalizeTextForSearch(art.keywords);

    let score = 0;

    // Exact designation match (e.g., M31, M42, NGC 7000)
    for (const tok of tokens) {
      if (desig.split(' ').includes(tok) || art.id === tok) score += 45;
      else if (nameSk === tok || nameEn === tok) score += 50;
      else if (nameSk.includes(tok) || nameEn.includes(tok)) score += 26;
      else if (desig.includes(tok)) score += 22;
      else if (keywords.includes(tok)) score += 12;
      else if (summarySk.includes(tok)) score += 6;
      else if (tok.length >= 5) {
        // Typo tolerance against name words
        const nameWords = nameSk.split(' ');
        if (nameWords.some((w) => w.length >= 4 && levenshteinBounded(tok, w, 2) <= 1)) {
          score += 18;
        }
      }
    }

    if (matchedCategory && art.category === matchedCategory && score > 0) {
      score += 12;
    }

    // Pure category/telescope listing query (e.g. "Ktoré objekty môžem pozorovať teleskopom?")
    if (score === 0 && telescopeOnlyFilter && (art.visibleInBresser130 || art.nakedEyeVisible)) {
      if (!matchedCategory || art.category === matchedCategory) {
        score = art.apparentMag !== undefined ? Math.max(1, 18 - art.apparentMag) : 4;
      }
    }

    if (score > 0) {
      scored.push({ article: art, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || (a.article.apparentMag ?? 99) - (b.article.apparentMag ?? 99));

  return {
    matches: scored.slice(0, limit).map((s) => s.article).map(mapArticleToSummary),
    matchedConstellation: matchedConstellation
      ? {
          id: matchedConstellation.id,
          skName: matchedConstellation.skName,
          latinName: matchedConstellation.latinName,
          brightestStar: matchedConstellation.brightestStar,
        }
      : undefined,
    matchedCategory,
    telescopeOnlyFilter,
  };
}

export interface LiveObservatorySnapshotText {
  summaryBlock: string;
  recommendedTargetsNow: {
    id: string;
    nameSk: string;
    altitudeDeg: number;
    compassSk: string;
    eyepieceTipSk: string;
  }[];
  moonSummarySk: string;
  weatherSummarySk: string;
}

export function buildLiveObservatoryContext(weather?: WeatherState, date: Date = new Date()): LiveObservatorySnapshotText {
  const snap = computeAstronomicalSnapshot(
    date,
    ARNUTOVCE_COORDS.latitude,
    ARNUTOVCE_COORDS.longitude,
    ARNUTOVCE_COORDS.timeZone
  );

  const visibleNow = recommendSkyObjects({
    date,
    instrument: 'bresser_130',
    minAltitudeDeg: 18,
    maxResults: 8,
  });

  const moonSummarySk = `Fáza Mesiaca (vypočítaná efemerida pre ${date.toLocaleDateString('sk-SK')}): ${snap.moonPhase.phaseNameSk}, osvetlenie ${snap.moonPhase.illuminationPct}% (vek ${snap.moonPhase.ageDaysFormatted} dní), výška teraz ${snap.moonPosition.altitudeDeg.toFixed(1)}° (${snap.moonPosition.compassSk}). ${snap.moonPhase.observingDetailSk}`;

  const weatherSummarySk = weather
    ? `Počasie Arnutovce (Open-Meteo stav): oblačnosť ${weather.clouds}, teplota ${weather.temperature}, vlhkosť ${weather.humidity}, vietor ${weather.wind}.`
    : 'Aktuálne dáta o počasí z Open-Meteo neboli odovzdané; pred výjazdom skontrolujte sekciu Obloha dnes.';

  const recommendedTargetsNow = visibleNow.map((item) => ({
    id: item.article.id,
    nameSk: `${item.article.name.sk} (${item.article.scientificDesignation})`,
    altitudeDeg: item.altitudeDeg,
    compassSk: item.compassSk,
    eyepieceTipSk: item.eyepieceTipSk,
  }));

  const eventsSummary = CALENDAR_EVENTS.map((e) => `${e.date}: ${e.title} (${e.window})`).join('; ');
  const programsSummary = PROGRAMS_LIST.map((p) => `${p.title} [${p.schedule}]`).join('; ');
  const spotsSummary = OBSERVATION_SPOTS.map((s) => `${s.name} (${s.bortle})`).join('; ');

  const summaryBlock = [
    `[LOKALITA & PRÍSTROJ] Observatórium Orion Arnutovce (48.99° N, 20.53° E, 515 m n. m., Bortle 4). Hlavný ďalekohľad: Bresser Spica 130/650 EQ3 (Newton f/5, okuláre 20 mm = 32,5×, 10 mm = 65×, 4 mm = 162,5×, 3× Barlow = až 195×; pre Slnko výhradne certifikovaný filter AstroSolar OD 5.0).`,
    `[POČASIE - REÁLNY ZDROJ] ${weatherSummarySk}`,
    `[EFEMERIDY SLNKA A MESIACA - VYPOČÍTANÉ] Západ Slnka: ${snap.sunEvents.sunsetFormatted}, Astronomická tma: ${snap.sunEvents.astronomicalDuskFormatted} – ${snap.sunEvents.astronomicalDawnFormatted} (${snap.sunEvents.astronomicalNightFormatted}). ${moonSummarySk}`,
    `[VIDITEĽNÉ CIELE NAD OBZOROM V ARNUTOVCIACH TERAZ - VYPOČÍTANÉ ZO SÚRADNÍC] ${recommendedTargetsNow.length > 0 ? recommendedTargetsNow.map((t) => `${t.nameSk} (${t.altitudeDeg}° ${t.compassSk}, ${t.eyepieceTipSk})`).join(' | ') : 'Žiadne cieľové objekty vysoko nad obzorom v tomto okamihu alebo je denný čas.'}`,
    `[PROGRAMY & KALENDÁR OBSERVATÓRIA] Programy: ${programsSummary}. Stanovištia: ${spotsSummary}. Kalendár úkazov: ${eventsSummary}.`,
  ].join('\n');

  return {
    summaryBlock,
    recommendedTargetsNow,
    moonSummarySk,
    weatherSummarySk,
  };
}

export function deriveNavigationSuggestions(
  query: string,
  matches: EncyclopediaMatchItem[],
  mode: OrionAiMode
): SuggestedNavLink[] {
  const norm = normalizeTextForSearch(query);
  const links: SuggestedNavLink[] = [];

  for (const m of matches.slice(0, 3)) {
    links.push({
      label: `Encyklopédia: ${m.nameSk}`,
      page: 'encyklopedia',
      options: { encyclopediaArticleId: m.id },
    });
  }

  if (mode === 'observer' || /dnes|obloha|pozorov|mesiac|jupiter|saturn|teleskop/.test(norm)) {
    links.push({
      label: 'Obloha dnes & Mapa oblohy',
      page: 'aktualne-na-oblohe',
      options: { skySection: 'prehlad' },
    });
    links.push({
      label: 'Plánovač pozorovania',
      page: 'pozorovanie-astrofotografia',
      options: { observingSection: 'planovac' },
    });
  }

  if (/clanok|magazin|novink|udalost/.test(norm)) {
    links.push({
      label: 'Astronomický magazín',
      page: 'magazin',
    });
  }

  if (/dalekohlad|bresser|okular|technika/.test(norm)) {
    links.push({
      label: 'O nás · Technika observatória',
      page: 'o-nas',
      options: { anchor: 'technika-observatoria' },
    });
  }

  if (/program|navstev|rezerv/.test(norm)) {
    links.push({
      label: 'Rezervácia pozorovania (Kontakt)',
      page: 'kontakt',
    });
    links.push({
      label: 'Astronomický kalendár',
      page: 'aktualne-na-oblohe',
      options: { skySection: 'astronomicky-kalendar' },
    });
  }

  // Deduplicate by label
  const seen = new Set<string>();
  return links.filter((l) => {
    if (seen.has(l.label)) return false;
    seen.add(l.label);
    return true;
  }).slice(0, 4);
}

export interface ParsedDataSummary {
  fileName: string;
  format: 'csv' | 'json' | 'text';
  rowCount: number;
  columns: {
    name: string;
    numericCount: number;
    min?: number;
    max?: number;
    mean?: number;
    stdDev?: number;
  }[];
  previewText: string;
  scientificNotesSk: string[];
}

export function parseAstronomicalDataText(rawText: string, fileName = 'data.csv'): ParsedDataSummary {
  const trimmed = rawText.trim();
  const notes: string[] = [];

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const keys = Object.keys((arr[0] as Record<string, unknown>) || {});
      const cols = keys.slice(0, 8).map((k) => {
        const nums = arr
          .map((row) => Number((row as Record<string, unknown>)[k]))
          .filter((v) => Number.isFinite(v));
        if (nums.length === 0) return { name: k, numericCount: 0 };
        const min = Math.min(...nums);
        const max = Math.max(...nums);
        const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
        const stdDev = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length);
        return {
          name: k,
          numericCount: nums.length,
          min: Number(min.toPrecision(5)),
          max: Number(max.toPrecision(5)),
          mean: Number(mean.toPrecision(5)),
          stdDev: Number(stdDev.toPrecision(4)),
        };
      });
      notes.push(`Úspešne spracovaný JSON dataset (${arr.length} záznamov, ${keys.length} polí).`);
      return {
        fileName,
        format: 'json',
        rowCount: arr.length,
        columns: cols,
        previewText: trimmed.slice(0, 800),
        scientificNotesSk: notes,
      };
    } catch {
      // fall through to line parser
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0 && !l.trim().startsWith('#'));
  if (lines.length === 0) {
    return {
      fileName,
      format: 'text',
      rowCount: 0,
      columns: [],
      previewText: '',
      scientificNotesSk: ['Súbor neobsahuje žiadne dátové riadky na analýzu.'],
    };
  }

  const sep = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
  const rows = lines.map((l) => l.split(sep).map((cell) => cell.trim()));
  const firstIsHeader = rows[0].some((c) => Number.isNaN(Number(c.replace(',', '.'))));
  const headers = firstIsHeader
    ? rows[0]
    : rows[0].map((_, idx) => `Stĺpec ${idx + 1}`);
  const dataRows = firstIsHeader ? rows.slice(1) : rows;

  const cols = headers.slice(0, 10).map((name, colIdx) => {
    const nums = dataRows
      .map((r) => Number((r[colIdx] || '').replace(',', '.')))
      .filter((v) => Number.isFinite(v));
    if (nums.length === 0) return { name, numericCount: 0 };
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
    const stdDev = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length);
    return {
      name,
      numericCount: nums.length,
      min: Number(min.toPrecision(5)),
      max: Number(max.toPrecision(5)),
      mean: Number(mean.toPrecision(5)),
      stdDev: Number(stdDev.toPrecision(4)),
    };
  });

  // Check if looks like normalized photometric flux (around 1.0 with slight dip)
  const fluxCol = cols.find((c) => /flux|tok|jas|mag|intenz/i.test(c.name) && c.numericCount >= 5);
  if (fluxCol && fluxCol.min !== undefined && fluxCol.max !== undefined && fluxCol.mean !== undefined) {
    if (fluxCol.max > 0.8 && fluxCol.max <= 1.2 && fluxCol.min < fluxCol.max - 0.001) {
      const dipPct = ((1 - fluxCol.min / fluxCol.max) * 100).toFixed(3);
      notes.push(`Detegovaný pokles jasu/toku v stĺpci „${fluxCol.name}“ o ${dipPct} % (od ${fluxCol.max} na ${fluxCol.min}). Ak ide o tranzitnú fotometriu, pomer polomerov $R_p/R_\\star \\approx \\sqrt{\\Delta F/F} \\approx ${Math.sqrt(Math.max(0, 1 - fluxCol.min / fluxCol.max)).toFixed(4)}$.`);
    }
  }

  if (dataRows.length < 5) {
    notes.push(`Pozor: malá vzorka (${dataRows.length} riadkov) — štatistické závery majú vysokú neistotu.`);
  } else {
    notes.push(`Spracovaná tabuľka (${dataRows.length} riadkov, ${cols.length} stĺpcov).`);
  }

  return {
    fileName,
    format: 'csv',
    rowCount: dataRows.length,
    columns: cols,
    previewText: lines.slice(0, 12).join('\n').slice(0, 1000),
    scientificNotesSk: notes,
  };
}

export function formatDataSummaryMarkdown(summary: ParsedDataSummary): string {
  const rowsMd = summary.columns
    .filter((c) => c.numericCount > 0)
    .map(
      (c) =>
        `| ${c.name} | ${c.numericCount} | ${c.min} | ${c.max} | ${c.mean} | ${c.stdDev} |`
    )
    .join('\n');

  return [
    `**Analýza súboru:** \`${summary.fileName}\` (${summary.rowCount} riadkov)`,
    rowsMd
      ? `| Stĺpec | Počet hodnôt | Min | Max | Priemer | Sm. odchýlka σ |\n| --- | --- | --- | --- | --- | --- |\n${rowsMd}`
      : 'V súbore neboli nájdené číselné stĺpce na štatistické vyhodnotenie.',
    ...summary.scientificNotesSk.map((n) => `• ${n}`),
  ].join('\n\n');
}

export { ENCYCLOPEDIA_CATEGORIES };
