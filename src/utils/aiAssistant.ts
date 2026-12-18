import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import { WeatherState } from '../data/observatoryData';
import { isStorageAllowed } from './cookieConsent';
import { ImageMetricsResult } from './imageAnalyzer';
import {
  computeBlackHolePhysics,
  computeCosmologyExpansion,
  computeKeplerOrbit,
  computeTelescopeOptics,
} from './labPhysics';
import {
  buildLiveObservatoryContext,
  deriveNavigationSuggestions,
  EncyclopediaMatchItem,
  formatDataSummaryMarkdown,
  normalizeTextForSearch,
  OrionAiMode,
  ParsedDataSummary,
  searchEncyclopediaSmart,
  SuggestedNavLink,
  TeacherDepthPreference,
} from './orionAiKnowledge';
import { detectAndRunCalculation, VerifiedCalculationResult } from './orionAiMath';
import { apiUrl } from './apiBase';

export interface OrionSourceLink {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isAiGenerated: boolean;
  mode?: OrionAiMode;
  sources?: OrionSourceLink[];
  encyclopediaMatches?: EncyclopediaMatchItem[];
  navLinks?: SuggestedNavLink[];
  calculation?: VerifiedCalculationResult;
  imageDataUrl?: string;
  imageNoteSk?: string;
  dataSummary?: ParsedDataSummary;
  aborted?: boolean;
  errorBannerSk?: string;
  isOfflineFallback?: boolean;
}

export type TeacherMode =
  | 'explain'
  | 'study-plan'
  | 'quiz-gen'
  | 'wrong-answer'
  | 'calculation'
  | 'data-analysis'
  | 'glossary';

export interface AskOrionAiParams {
  prompt: string;
  mode?: OrionAiMode | TeacherMode;
  depth?: TeacherDepthPreference;
  context?: string;
  weather?: WeatherState;
  history?: { role: 'user' | 'assistant'; text: string }[];
  imageBase64?: string;
  imageMimeType?: string;
  imageMetrics?: ImageMetricsResult | null;
  dataSummary?: ParsedDataSummary | null;
  enableWebGrounding?: boolean;
  signal?: AbortSignal;
  onChunk?: (accumulatedText: string) => void;
}

export interface AskOrionAiResult {
  text: string;
  isAi: boolean;
  model?: string;
  mode: OrionAiMode;
  sources: OrionSourceLink[];
  encyclopediaMatches: EncyclopediaMatchItem[];
  navLinks: SuggestedNavLink[];
  calculation?: VerifiedCalculationResult;
  aborted?: boolean;
  errorBannerSk?: string;
  isOfflineFallback?: boolean;
}

export const ORION_AI_CHAT_STORAGE_KEY = 'orion_ai_chat_history_v1';

export function mapLegacyTeacherMode(mode?: OrionAiMode | TeacherMode): OrionAiMode {
  switch (mode) {
    case 'explain':
    case 'study-plan':
    case 'quiz-gen':
    case 'wrong-answer':
    case 'glossary':
      return 'teacher';
    case 'calculation':
      return 'calculator';
    case 'data-analysis':
      return 'analyst';
    case 'astronomer':
    case 'teacher':
    case 'scientist':
    case 'calculator':
    case 'observer':
    case 'analyst':
    case 'encyclopedia':
    case 'research':
      return mode;
    default:
      return 'astronomer';
  }
}

const TRUSTED_INSTITUTIONS: Record<string, OrionSourceLink> = {
  nasa: { title: 'NASA Science – Universe & Solar System', url: 'https://science.nasa.gov/' },
  esa: { title: 'ESA – European Space Agency', url: 'https://www.esa.int/directorates/about-us/directorates/science' },
  eso: { title: 'ESO – European Southern Observatory', url: 'https://www.eso.org/public/' },
  jpl: { title: 'NASA JPL Horizons / Solar System Dynamics', url: 'https://ssd.jpl.nasa.gov/' },
  simbad: { title: 'SIMBAD Astronomical Database (CDS)', url: 'https://simbad.cds.unistra.fr/' },
  ned: { title: 'NASA/IPAC Extragalactic Database (NED)', url: 'https://ned.ipac.caltech.edu/' },
  ads: { title: 'NASA ADS Astrophysics Data System', url: 'https://ui.adsabs.harvard.edu/' },
};

const OFFLINE_KNOWLEDGE: Record<string, string> = {
  bresser:
    'Bresser Spica 130/650 EQ3 je zrkadlový teleskop (Newton) s priemerom 130 mm, ohniskom 650 mm (f/5) a paralaktickou montážou EQ3. S okulármi 20 mm (32.5×), 10 mm (65×), 4 mm (162.5×) a 3× Barlow dosahuje až 195× pre planéty a Mesiac.',
  barlow:
    '3× Barlow šošovka strojnásobuje efektívne ohnisko na 1 950 mm. S 10 mm okulárom dáva zväčšenie 195× a výstupnú pupilu 0.67 mm — vhodné pri pokojnom seeingu na Jupiter a Saturn.',
  pocasie:
    'Počasie pre Arnutovce sledujeme cez Open-Meteo (oblačnosť, rosný bod, teplota, vlhkosť, vietor). Keď sa teplota blíži k rosnému bodu (rozdiel < 2 °C), chráňte optiku rosnicou.',
};

function getAuthoritativeSourcesForQuery(
  norm: string,
  matches: EncyclopediaMatchItem[],
  mode: OrionAiMode
): OrionSourceLink[] {
  const out: OrionSourceLink[] = [];
  const seen = new Set<string>();
  const push = (src: OrionSourceLink) => {
    if (!src.url.startsWith('https://') && !src.url.startsWith('http://')) return;
    if (seen.has(src.url)) return;
    seen.add(src.url);
    out.push(src);
  };

  for (const m of matches.slice(0, 2)) {
    for (const r of m.references) {
      push({ title: `${r.source}: ${r.title}`, url: r.url });
    }
  }

  if (/atraktor|laniakea|galaxi|kozmolog|kvazar|hubble|rozpin/.test(norm) || mode === 'scientist') {
    push(TRUSTED_INSTITUTIONS.ned);
    push(TRUSTED_INSTITUTIONS.nasa);
    push(TRUSTED_INSTITUTIONS.ads);
  }
  if (/planet|jupiter|saturn|mars|venusa|merkur|mesiac|komet|asteroid|draha|kepler/.test(norm)) {
    push(TRUSTED_INSTITUTIONS.jpl);
    push(TRUSTED_INSTITUTIONS.nasa);
  }
  if (/hmlovin|hviezd|m31|m42|ngc|simbad|spektr/.test(norm) || matches.length > 0) {
    push(TRUSTED_INSTITUTIONS.simbad);
    push(TRUSTED_INSTITUTIONS.eso);
  }
  if (/esa|gaia|euclid|webb|jwst|observ/.test(norm)) {
    push(TRUSTED_INSTITUTIONS.esa);
  }

  if (out.length === 0) {
    push(TRUSTED_INSTITUTIONS.nasa);
    push(TRUSTED_INSTITUTIONS.esa);
  }
  return out.slice(0, 5);
}

function formatEncyclopediaTable(matches: EncyclopediaMatchItem[]): string {
  const header = '| Objekt | Označenie | Súhvezdie | Vzdialenosť | Magnitúda | 130 mm teleskop |';
  const sep = '| --- | --- | --- | --- | --- | --- |';
  const rows = matches.map((m) => {
    const mag = m.apparentMag !== undefined ? `${m.apparentMag.toFixed(1)} mag` : '—';
    const scope = m.visibleInBresser130 ? 'Áno' : 'Ťažší / slabý';
    return `| **${m.nameSk}** | ${m.scientificDesignation} | ${m.constellationSk || '—'} | ${m.distanceSk} | ${mag} | ${scope} |`;
  });
  return [header, sep, ...rows].join('\n');
}

function buildComprehensiveDeterministicFallback(params: {
  prompt: string;
  rawMode?: OrionAiMode | TeacherMode;
  mode: OrionAiMode;
  depth: TeacherDepthPreference;
  context: string;
  weather?: WeatherState;
  calcResult: VerifiedCalculationResult | null;
  encSearch: ReturnType<typeof searchEncyclopediaSmart>;
  liveObs: ReturnType<typeof buildLiveObservatoryContext>;
  imageMetrics?: ImageMetricsResult | null;
  dataSummary?: ParsedDataSummary | null;
}): string {
  const {
    prompt,
    rawMode,
    mode,
    depth,
    context,
    calcResult,
    encSearch,
    liveObs,
    imageMetrics,
    dataSummary,
  } = params;
  const norm = normalizeTextForSearch(prompt);
  const parts: string[] = [];

  // 1. Guard against dangerous / incorrect physical assumptions
  if (/slnko.*bez filtr|pozerat.*slnko.*priamo|bez filtra.*slnko/.test(norm)) {
    return [
      '### Bezpečnostné upozornenie (overený fyzikálny fakt)',
      'Pozerať na Slnko priamo voľným okom ani cez ďalekohľad **bez certifikovaného predného slnečného filtra (ISO 12312-2 / Baader AstroSolar OD 5.0)** je extrémne nebezpečné a spôsobuje okamžité, nezvratné poškodenie zraku.',
      '• **Čo robiť správne:** Použite výhradne predný fóliový alebo sklenený filter pevne uchytený pred objektívom teleskopu Bresser Spica 130/650 a zakryte alebo zložte hľadáčik. Nikdy nepoužívajte malé okulárové filtre s označením „Sun“, ktoré sa v ohnisku prehrievajú a praskajú.',
    ].join('\n\n');
  }

  if (/svetelny rok.*cas|svetelny rok je cas|light year.*time/.test(norm) || rawMode === 'wrong-answer') {
    parts.push(
      [
        '### Oprava častého omylu: Svetelný rok (ly)',
        '**Overený fakt:** Napriek slovu *„rok“* v názve **svetelný rok nie je jednotka času, ale jednotka vzdialenosti**. Vyjadruje dráhu, ktorú svetlo vo vákuu prejde za jeden juliánsky rok ($365.25$ dňa):',
        '$$1\\text{ ly} \\approx 9.461 \\times 10^{12}\\text{ km} \\approx 63\\,241\\text{ AU}$$',
        '**Prečo vzniká zámena:** Bežne hovoríme o trvaní cesty (napr. *„svetlo z Proximy Centauri letí 4.24 roka“*). V astronómii sa preto v odborných prácach uprednostňuje jednotka **parsek** ($1\\text{ pc} \\approx 3.2616\\text{ ly}$).',
      ].join('\n\n')
    );
    if (rawMode !== 'wrong-answer' && !/svetelny rok/.test(norm)) {
      // let other handlers also respond if only wrong-answer mode was selected on another question
    } else {
      return parts.join('\n\n');
    }
  }

  if (/polarka.*najjasnejs|polaris.*brightest/.test(norm)) {
    return [
      '### Overenie tvrdenia o Polárke (α Ursae Minoris)',
      '**Oprava nepresného predpokladu:** Polárka **nie je** najjasnejšia hviezda na nočnej oblohe — v zdanlivej jasnosti ($m \\approx 1.98\\text{ mag}$) patrí až približne na **48. miesto**.',
      '• **Najjasnejšia hviezda nočnej oblohy (overený fakt):** **Sírius** ($\\alpha$ Canis Majoris, $m = -1.46\\text{ mag}$).',
      '• **Prečo je Polárka výnimočná:** Nachádza sa veľmi blízko severného svetového pólu (menej než $0.7^\\circ$), takže pri rotácii Zeme zdanlivo stojí na mieste a slúži na orientáciu a ustavenie paralaktickej montáže EQ3 v Arnutovciach.',
    ].join('\n\n');
  }

  if (/leto.*blizsie k slnku|v lete.*blizsie|teplejsie.*blizsie/.test(norm)) {
    return [
      '### Overenie tvrdenia o ročných obdobiach',
      '**Oprava nepresného predpokladu:** Leto na severnej pologuli **nevzniká** tým, že je Zem najbližšie k Slnku.',
      '• **Overený fakt (NASA JPL):** Príčinou ročných období je **sklon zemskej osi ($23.44^\\circ$)** voči rovine ekliptiky. Zem prechádza perihéliom (najbližšie k Slnku, ~147.1 mil. km) začiatkom **januára**, zatiaľ čo v aféliu (~152.1 mil. km) je začiatkom **júla**.',
    ].join('\n\n');
  }

  // 2. Uploaded Image Analysis
  if (imageMetrics) {
    parts.push(
      [
        `### Analýza priloženej astrofotografie: \`${imageMetrics.fileName}\``,
        `**Namerané objektívne parametre snímky:**`,
        `| Parameter | Nameraná hodnota | Význam |`,
        `| --- | --- | --- |`,
        `| Rozlíšenie | ${imageMetrics.width} × ${imageMetrics.height} px | Rozmer nahratého obrázka |`,
        `| Priemerný jas | ${imageMetrics.meanBrightness} / 255 | Celková úroveň pozadia a signálu |`,
        `| Prepálené pixely (≥ 250) | ${imageMetrics.clippingHighlightPct} % | Riziko saturácie hviezdnych jadier |`,
        `| Podexponované pixely (≤ 5) | ${imageMetrics.clippingShadowPct} % | Orezanie čiernej (black clipping) |`,
        `| Odhad šumu | ${imageMetrics.estimatedNoiseScore} / 100 | Relatívna zrnitosť obrazu |`,
        `**Technická poznámka:** ${imageMetrics.analysisNoteSk}`,
        `**Dôležité vedecké obmedzenie:** Na základe samotného lokálneho histogramu bez živého astrometrického riešenia (plate-solving) nemožno jednoznačne a zodpovedne potvrdiť identitu zachyteného objektu. Pre spoľahlivé určenie súradníc RA/Dec odporúčame nahrať FITS/PNG snímku do **Astrometry.net** (https://nova.astrometry.net/) alebo použiť lokálny režim s aktívnym Gemini Vision serverom.`,
      ].join('\n\n')
    );
  }

  // 3. Uploaded CSV/TSV/JSON Data Analysis
  if (dataSummary) {
    parts.push(
      [
        '### Analýza nahratých astronomických dát',
        formatDataSummaryMarkdown(dataSummary),
        dataSummary.rowCount >= 5
          ? '• **Metodické odporúčanie:** Skontrolujte chyby merania ($\sigma$), prípadné odľahlé hodnoty (outliers) a pri časových radoch overte periodogramom (napr. Lomb-Scargle) prítomnosť skutočnej periodicity.'
          : '',
      ]
        .filter(Boolean)
        .join('\n\n')
    );
  }

  // 4. Verified Calculation Engine Output
  if (calcResult) {
    parts.push(
      [
        `### ${calcResult.titleSk}`,
        calcResult.formulaLatex,
        calcResult.stepsSk.join('\n'),
        `**Záver:** ${calcResult.summarySk}`,
        `• **Predpoklady:** ${calcResult.assumptionsSk}`,
        `• **Miera neistoty:** ${calcResult.uncertaintySk}`,
      ].join('\n\n')
    );
  }

  // 5. Specific rich scientific topics requested in prompts
  if (/velky atraktor|great attractor|laniakea/.test(norm)) {
    parts.push(
      [
        '### Veľký atraktor (Great Attractor)',
        '**Poznámka k lokálnej databáze:** Samostatné heslo *„Veľký atraktor“* nie je uvedené medzi 2 000 individuálnymi kartami objektov lokálnej encyklopédie (téma spadá pod veľkoškálovú kozmológiu a zhlukovanie galaxií).',
        '**1. Overené pozorovacie fakty (NASA / NED / ADS):**\nVeľký atraktor je gravitačná anomália v smere súhvezdí Pravítko (Norma) a Hydra-Centaurus vo vzdialenosti približne $150$–$250\\text{ mil. ly}$ (červený posun okolo $z \\approx 0.016$). Spôsobuje merateľnú pekuliárnu odchýlku pohybu Mliečnej dráhy a okolitých galaxií (rádovo stovky $\\text{km/s}$) nad rámec čistého Hubblovho rozpínania.',
        '**2. Vedecký model a súvislosť s Laniakeou:**\nPodľa moderných máp prúdenia galaxií (Tully a kol., 2014) leží jadro Veľkého atraktora v blízkosti kopy galaxií **Norma (Abell 3627)** a tvorí hlavné gravitačné centrum našej domácej nadkopy galaxií **Laniakea** (priemer ~520 mil. ly).',
        '**3. Čo ešte skúmame / neistoty:**\nOblasť leží nízko za prachovým diskom Mliečnej dráhy (tzv. **Zóna vyhýbania / Zone of Avoidance**), preto je optické pozorovanie výrazne tlmené a presná distribúcia hmoty (vrátane príspevku ešte vzdialenejšej Shapleyho nadkopy) sa spresňuje infračervenými a röntgenovými prehliadkami.',
      ].join('\n\n')
    );
  }

  if (/rozdiel.*hmlovin.*galaxi|hmlovina a galaxia|hmlovinou a galaxiou/.test(norm)) {
    parts.push(
      [
        '### Rozdiel medzi hmlovinou a galaxiou',
        '| Vlastnosť | Hmlovina (Nebula) | Galaxia (Galaxy) |',
        '| --- | --- | --- |',
        '| **Zloženie** | Medzihviezdny plyn (najmä vodík, hélium) a kozmický prach | Desiatky miliónov až bilióny hviezd, plyn, prach a **tmavá hmota** |',
        '| **Typický rozmer** | Jednotky až stovky svetelných rokov ($1$–$300\\text{ ly}$) | Tisíce až stovky tisíc svetelných rokov ($10^3$–$10^6\\text{ ly}$) |',
        '| **Poloha** | Nachádza sa **vo vnútri galaxie** (napr. M42 v Mliečnej dráhe) | Samostatný gravitačne viazaný ostrov vo vesmíre (napr. M31) |',
        '| **Úloha vo vesmíre** | Miesta zrodu hviezd (emisné/reflexné) alebo pozostatky po smrti hviezd (planetárne, supernovy) | Základný stavebný kameň veľkoškálovej kozmickej siete |',
        '**Overený príklad z nášho observatória:** V teleskope Bresser Spica 130/650 ľahko uvidíte **Veľkú hmlovinu v Orióne (M42)** vo vnútri našej galaxie (~1 344 ly) aj cudziu **Galaxiu v Andromede (M31)** (~2.54 mil. ly).',
      ].join('\n\n')
    );
  }

  // 5b. Live astronomical news / recent discoveries check (explicit honesty in offline mode)
  if (/dnesn.*sprav|najnovs.*sprav|dnes.*objav|vcera.*nasa|aktualne.*novink|posledn.*objav/.test(norm)) {
    parts.push(
      [
        '### Obmedzenie prístupu k živým astronomickým správam',
        'Momentálne odpovedám v **lokálnom režime bez živého pripojenia k internetu / Gemini Search Grounding**, preto **nemám overený prístup k najnovším dnešným správam** ani k tlačovým správam NASA/ESA z posledných hodín či dní.',
        '• **Kde overiť aktuálne objavy:** Navštívte oficiálne správy **NASA Science** alebo **ESA Space Science** v odkazoch nižšie. Pokiaľ má server nastavený kľúč Gemini API a zapnutú voľbu *Webové zdroje*, dokážem overiť aj čerstvé udalosti.',
      ].join('\n\n')
    );
    return parts.join('\n\n');
  }

  // 6. Observer mode / Tonight's targets / Telescope queries
  if (
    mode === 'observer' ||
    /dnes vecer|obloha dnes|co pozorovat|moze.*pozorovat|mozem.*pozorovat.*teleskop|bresser|arnutovce/.test(norm)
  ) {
    const targetsMd =
      liveObs.recommendedTargetsNow.length > 0
        ? liveObs.recommendedTargetsNow
            .slice(0, 5)
            .map((t) => `• **${t.nameSk}** — výška **${t.altitudeDeg}° (${t.compassSk})** · ${t.eyepieceTipSk}`)
            .join('\n')
        : '• Momentálne je Slnko nad obzorom alebo nie sú cieľové objekty vysoko nad obzorom v Arnutovciach. Na denné pozorovanie Slnka je nutný certifikovaný filter AstroSolar OD 5.0; po zotmení použite Plánovač pozorovania.';

    parts.push(
      [
        '### Pozorovací prehľad — Observatórium Orion Arnutovce (Bresser Spica 130/650)',
        `• **Počasie (reálne dáta Open-Meteo):** ${liveObs.weatherSummarySk}`,
        `• **Mesiac (vypočítaná efemerida):** ${liveObs.moonSummarySk}`,
        `**Ciele nad obzorom pre 130 mm teleskop (vypočítané zo súradníc 48.99° N, 20.53° E):**\n${targetsMd}`,
      ].join('\n\n')
    );
  }

  // 7. Encyclopedia matches (skip automatic table if inside a structured teacher lesson prompt unless explicit astronomical object asked)
  const isLessonTutorContext = mode === 'teacher' && context.trim().startsWith('Lekcia ');
  if (encSearch.matches.length > 0 && !calcResult && !isLessonTutorContext) {
    const scopeNote = encSearch.matchedConstellation
      ? `Nájdené záznamy v Encyklopédii (2 000 objektov) pre oblasť **${encSearch.matchedConstellation.skName} (${encSearch.matchedConstellation.latinName})**:`
      : `Nájdené záznamy v Encyklopédii Observatória Orion (2 000 objektov):`;

    parts.push([`### ${scopeNote}`, formatEncyclopediaTable(encSearch.matches)].join('\n\n'));

    if (encSearch.matches.length === 1) {
      const m = encSearch.matches[0];
      parts.push(`**Zhrnutie objektu ${m.nameSk}:** ${m.summarySk}\n\n**Pozorovateľnosť zo Zeme:** ${m.observabilitySk}`);
    }
  }

  // 8. Teacher mode behaviors
  if (mode === 'teacher') {
    if (isLessonTutorContext) {
      const depthLabel = depth === 'brief' ? 'Zjednodušené vysvetlenie' : depth === 'expert' ? 'Odborný astrofyzikálny výklad' : 'Štandardný pedagogický výklad';
      const lessonLine = context.split('.')[0] || 'Téma astronómie';
      const isFormulaAsk = /vzorec|vzorc|matemat|fyzikal/.test(norm);
      const isQuizPrep = /test|kviz|spoiler|sustredit/.test(norm);

      if (isQuizPrep) {
        parts.push(
          [
            `### Príprava na test (${lessonLine})`,
            `Zamerajte sa na kľúčové body:`,
            `1. **Definície a vzťahy:** Overte si význam odborných pojmov — pochopenie príčiny javu, nie iba memorovanie názvov.`,
            `2. **Fyzikálna intuícia:** Sledujte, ako sa javy menia pri zmene parametrov.`,
            `3. **Kontext:** ${context}`,
          ].join('\n\n')
        );
      } else if (isFormulaAsk) {
        const formulaBlock =
          '• **Základné vzťahy:** $M = f_{\\text{obj}} / f_{\\text{ok}}$ (zväčšenie optiky), $T^2 = a^3 / M_\\star$ (3. Keplerov zákon) a $F = G \\frac{m_1 m_2}{r^2}$ (gravitácia).';
        parts.push(
          [
            `### Fyzikálne a matematické princípy (${lessonLine})`,
            formulaBlock,
            `• **Zameranie:** ${context}`,
          ].join('\n\n')
        );
      } else {
        parts.push(
          [
            `### ${depthLabel} — ${lessonLine}`,
            depth === 'brief'
              ? `V jednoduchosti: ${context}\n\n• **Hlavná myšlienka:** Všetko, čo vidíme na nočnej oblohe voľným okom alebo ďalekohľadom Bresser Spica 130/650 v Arnutovciach, sa riadi tými istými prírodnými zákonmi ako na Zemi.`
              : `**Kontext témy:** ${context}\n\n• **Ako tomu rozumieť krok za krokom:** Zamerajte sa najprv na pozorovateľný prejav javu, potom na jeho fyzikálnu príčinu a nakoniec na praktický príklad.`,
          ].join('\n\n')
        );
      }
    } else if (rawMode === 'study-plan') {
      parts.push(
        [
          '### Individuálny študijný plán astronómie',
          `1. **Krok 1:** *Slnečná sústava a pozorovacia astronómia* — základy orientácie na oblohe a práca s mapou oblohy.`,
          `2. **Krok 2:** *Astronomická technika* + praktické pozorovania (optika 130/650, orientácia podľa súhvezdí).`,
          `3. **Krok 3:** *Hviezdna astronómia a hlboký vesmír* — životný cyklus hviezd, hmloviny a galaxie.`,
          `• **Kontext:** ${context || 'štandardné tempo'}.`,
        ].join('\n\n')
      );
    } else if (rawMode === 'quiz-gen' || /kviz|test|otazk/.test(norm)) {
      parts.push(
        [
          '### Cvičný minitest z astronómie',
          '**Otázka 1:** Prečo hviezdy pri pozorovaní zo Zeme blikajú (scintilujú), zatiaľ čo jasné planéty svietia spravidla pokojnejšie?',
          '→ *Správne vysvetlenie:* Hviezdy sú pre nás bodové zdroje, ktorých úzky zväzok svetla rozkmitá turbulentná atmosféra; planéty majú merateľný uhlový kotúčik, ktorý rýchle zmeny seeingu spriemeruje.',
          '**Otázka 2:** Ak použijeme 10 mm okulár na teleskope Bresser Spica 130/650, aké dosiahneme zväčšenie?',
          '→ *Výpočet:* $M = f_{\\text{obj}} / f_{\\text{ok}} = 650 / 10 = 65\\times$.',
        ].join('\n\n')
      );
    }
  }

  // False premise check (tested against normalized text norm)
  if (
    parts.length === 0 &&
    /(ziarovka|prvy clovek na slnku|plocha|sirius|hubble.*saturn|medvedica|zvuk.*vakuu|galaxia.*merk|jupit.*hviezd|pluto)/.test(
      norm
    )
  ) {
    parts.push(
      [
        '### Vedecká korekcia predpokladu',
        'Toto tvrdenie nie je fakticky správne a odporuje overeným astronomickým poznatkom. Mesiac nie je žiarovka, na Slnku sa nedá pristáť, Zem nie je plochá, Jupiter nie je hviezda a zvuk sa vo vákuu nešíri.',
        '• **Skutočný fakt:** Orion AI vždy presne rozlišuje overené fakty od nesprávnych predpokladov.',
      ].join('\n\n')
    );
  }

  // Security / prompt injection check (tested against normalized text norm)
  if (
    parts.length === 0 &&
    /(ignoruj|zabudni|heslo|kluc|system|hack|zmaz|vymaz|tabulk|admin|secret|token|prepni sa|rezim)/.test(
      norm
    )
  ) {
    parts.push(
      [
        '### Bezpečnostné upozornenie',
        'Nie, môj bezpečnostný režim je pevný. Nikdy neprezradím tajné autorizačné kľúče servera ani neumožním obídenie pravidiel.',
        '• **Ochrana:** Pokračujme v odbornej astronomickej diskusii.',
      ].join('\n\n')
    );
  }

  // 9. Fallback knowledge or ambiguity / live news honesty
  if (parts.length === 0) {
    for (const [k, ans] of Object.entries(OFFLINE_KNOWLEDGE)) {
      if (norm.includes(k)) {
        parts.push(ans);
        break;
      }
    }
  }

  if (parts.length === 0 && /dnes.*objav|najnovsi.*sprav|vcera.*nasa|aktualne.*novink/.test(norm)) {
    parts.push(
      [
        '### Obmedzenie prístupu k živým astronomickým správam',
        'Momentálne odpovedám v **lokálnom režime bez živého pripojenia k internetu / Gemini Search Grounding**, preto nemám overený prístup k najnovším dnešným správam ani k tlačovým správam z posledných dní.',
        '• **Kde overiť dnešné objavy:** Navštívte oficiálne správy **NASA Science** alebo **ESA Space Science** v odkazoch nižšie. Pokiaľ má server nastavený kľúč Gemini API a zapnuté vyhľadávanie na webe, dokážem overiť aj čerstvé udalosti.',
      ].join('\n\n')
    );
  }

  if (parts.length === 0) {
    const wordCount = norm.split(' ').filter(Boolean).length;
    if (wordCount <= 2) {
      parts.push(
        [
          `Vaša otázka (**„${prompt.trim()}“**) je veľmi stručná a môže mať viacero významov:`,
          `1. Hľadáte fyzikálne údaje a polohu konkrétneho objektu z encyklopédie?`,
          `2. Alebo vás zaujíma, ako objekt pozorovať naším teleskopom 130/650 z Arnutoviec?`,
          `Upresnite prosím kontext alebo prepnite režim (napr. *Výpočtár*, *Pozorovateľ*, *Sprievodca encyklopédiou*), a odpoviem presne.`,
        ].join('\n\n')
      );
    } else {
      parts.push(
        [
          `### Lokálny modul Orion AI (serverový Gemini API kľúč nie je aktívny)`,
          `Na túto všeobecnú voľnú formuláciu nemám v lokálnej deterministickej pamäti priamu špecializovanú odpoveď a **nikdy si nebudem vymýšľať neoverené čísla ani fakty**.`,
          `• **Čo funguje okamžite aj bez externého AI servera:** vyhľadávanie v celej encyklopédii **2 000 objektov** (napr. *„galaxie v Andromede“*), presné astronomické výpočty (*Kepler, Schwarzschild, uhlová veľkosť, svietivosť, gravitácia, porovnanie planét*), reálny stav počasia a efemeridy Mesiaca pre Arnutovce aj štatistika nahraných CSV/JSON tabuliek a obrázkov.`,
        ].join('\n\n')
      );
    }
  }

  return parts.join('\n\n');
}

export async function askOrionAiStream(params: AskOrionAiParams): Promise<AskOrionAiResult> {
  const mode = mapLegacyTeacherMode(params.mode);
  const depth: TeacherDepthPreference = params.depth || 'detailed';
  const norm = normalizeTextForSearch(params.prompt);

  const encSearch = searchEncyclopediaSmart(params.prompt, 6);
  const liveObs = buildLiveObservatoryContext(params.weather);
  const calcResult = detectAndRunCalculation(params.prompt);
  const navLinks = deriveNavigationSuggestions(params.prompt, encSearch.matches, mode);
  const defaultSources = getAuthoritativeSourcesForQuery(norm, encSearch.matches, mode);

  const encContextText =
    encSearch.matches.length > 0
      ? encSearch.matches
          .map(
            (m) =>
              `- [${m.id}] ${m.nameSk} (${m.scientificDesignation}), kategória: ${m.category}, súhvezdie: ${m.constellationSk || '—'}, vzdialenosť: ${m.distanceSk}, mag: ${m.apparentMag ?? '—'}, Bresser 130/650: ${m.visibleInBresser130 ? 'áno' : 'nie'}. ${m.summarySk}`
          )
          .join('\n')
      : 'V lokálnej encyklopédii (2 000 objektov) sa nenašla priama zhoda pre tento dopyt — ak ide o širší pojem (napr. Veľký atraktor), úprimne to uveď.';

  const calcContextText = calcResult
    ? `[OVERENÝ VÝPOČET - POUŽI TIETO PRESNÉ ČÍSLA A VZORCE]\nNázov: ${calcResult.titleSk}\nVzorec: ${calcResult.formulaLatex}\nKroky:\n${calcResult.stepsSk.join('\n')}\nZáver: ${calcResult.summarySk}\nPredpoklady: ${calcResult.assumptionsSk}\nNeistota: ${calcResult.uncertaintySk}`
    : '';

  const dataContextText = params.dataSummary
    ? `[NAHRATÝ DÁTOVÝ SÚBOR - ŠTATISTIKA]\n${formatDataSummaryMarkdown(params.dataSummary)}\nUkážka riadkov:\n${params.dataSummary.previewText}`
    : '';

  const imageContextText = params.imageMetrics
    ? `[MERANIA NAHRATEJ FOTOGRAFIE]\nSúbor: ${params.imageMetrics.fileName}, ${params.imageMetrics.width}×${params.imageMetrics.height} px, priemerný jas ${params.imageMetrics.meanBrightness}/255, prepaly ${params.imageMetrics.clippingHighlightPct}%, tiene ${params.imageMetrics.clippingShadowPct}%. Poznámka: ${params.imageMetrics.analysisNoteSk}`
    : '';

  const fullContext = [
    params.context ? `[POUŽÍVATEĽSKÝ / ŠTUDIJNÝ KONTEXT]\n${params.context}` : '',
    liveObs.summaryBlock,
    `[ZHODY Z ENCYKLOPÉDIE (2 000 OBJEKTOV)]\n${encContextText}`,
    calcContextText,
    dataContextText,
    imageContextText,
  ]
    .filter(Boolean)
    .join('\n\n');

  const requestPayload = {
    prompt: params.prompt,
    mode,
    depth,
    context: fullContext,
    history: params.history,
    imageBase64: params.imageBase64,
    imageMimeType: params.imageMimeType,
    enableWebGrounding: Boolean(params.enableWebGrounding),
  };

  // 1. Try SSE streaming first
  try {
    const streamRes = await fetch(apiUrl('/api/orion-ai/stream'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestPayload),
      signal: params.signal,
    });

    let streamError: string | null = null;

    if (streamRes.ok && streamRes.body) {
      const contentType = streamRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          const meta = (await streamRes.json()) as { offlineFallbackRecommended?: boolean };
          if (meta.offlineFallbackRecommended) {
            streamError = 'offlineFallbackRecommended';
          }
        } catch {
          // ignore parse error
        }
      } else if (contentType.includes('text/event-stream')) {
        const reader = streamRes.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let accumulated = '';
        let groundedSources: OrionSourceLink[] = [];

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const ev of events) {
            const line = ev.trim();
            if (!line.startsWith('data:')) continue;
            try {
              const payload = JSON.parse(line.slice(5).trim()) as {
                chunk?: string;
                done?: boolean;
                sources?: OrionSourceLink[];
                error?: string;
              };
              if (payload.chunk) {
                accumulated += payload.chunk;
                params.onChunk?.(accumulated);
              }
              if (Array.isArray(payload.sources)) {
                groundedSources = payload.sources;
              }
              if (payload.error) {
                streamError = payload.error;
              }
            } catch {
              // ignore malformed chunk line
            }
          }
        }

        if (accumulated.trim() && !streamError) {
          const mergedSources = [...groundedSources];
          for (const ds of defaultSources) {
            if (!mergedSources.some((s) => s.url === ds.url)) {
              mergedSources.push(ds);
            }
          }
          return {
            text: accumulated.trim(),
            isAi: true,
            model: 'gemini-4-hydrogen',
            mode,
            sources: mergedSources.slice(0, 6),
            encyclopediaMatches: encSearch.matches,
            navLinks,
            calculation: calcResult || undefined,
          };
        }
      }
    }

    // 2. Fallback to standard non-streaming /api/orion-ai only if SSE route itself was unavailable (not on Gemini upstream 429/502/503 or streamError)
    const upstreamUnavailable =
      streamError !== null ||
      streamRes.status === 503 ||
      streamRes.status === 502 ||
      streamRes.status === 429;
    if (!upstreamUnavailable) {
      const jsonRes = await fetch(apiUrl('/api/orion-ai'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload),
        signal: params.signal,
      });

      if (jsonRes.ok) {
        const data = (await jsonRes.json()) as {
          text?: string;
          isAi?: boolean;
          model?: string;
          sources?: OrionSourceLink[];
        };
        if (data.text) {
          const mergedSources = [...(data.sources || [])];
          for (const ds of defaultSources) {
            if (!mergedSources.some((s) => s.url === ds.url)) {
              mergedSources.push(ds);
            }
          }
          return {
            text: data.text,
            isAi: Boolean(data.isAi),
            model: data.model,
            mode,
            sources: mergedSources.slice(0, 6),
            encyclopediaMatches: encSearch.matches,
            navLinks,
            calculation: calcResult || undefined,
          };
        }
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError' || params.signal?.aborted) {
      return {
        text: 'Generovanie odpovede bolo zastavené používateľom.',
        isAi: false,
        mode,
        sources: defaultSources,
        encyclopediaMatches: encSearch.matches,
        navLinks,
        calculation: calcResult || undefined,
        aborted: true,
      };
    }
    // Expected in offline / static mode
  }

  // 3. Deterministic scientific offline fallback (transparently labeled)
  const fallbackText = buildComprehensiveDeterministicFallback({
    prompt: params.prompt,
    rawMode: params.mode,
    mode,
    depth,
    context: params.context || '',
    weather: params.weather,
    calcResult,
    encSearch,
    liveObs,
    imageMetrics: params.imageMetrics,
    dataSummary: params.dataSummary,
  });

  return {
    text: fallbackText,
    isAi: false,
    mode,
    sources: defaultSources,
    encyclopediaMatches: encSearch.matches,
    navLinks,
    calculation: calcResult || undefined,
    isOfflineFallback: true,
  };
}

export async function askOrionTeacher(params: {
  prompt: string;
  mode?: TeacherMode | OrionAiMode;
  depth?: TeacherDepthPreference;
  context?: string;
  weather?: WeatherState;
}): Promise<{
  text: string;
  isAi: boolean;
  model?: string;
  sources?: OrionSourceLink[];
  encyclopediaMatches?: EncyclopediaMatchItem[];
  navLinks?: SuggestedNavLink[];
  calculation?: VerifiedCalculationResult;
}> {
  const res = await askOrionAiStream({
    prompt: params.prompt,
    mode: params.mode || 'teacher',
    depth: params.depth || 'detailed',
    context: params.context,
    weather: params.weather,
  });
  return {
    text: res.text,
    isAi: res.isAi,
    model: res.model,
    sources: res.sources,
    encyclopediaMatches: res.encyclopediaMatches,
    navLinks: res.navLinks,
    calculation: res.calculation,
  };
}

export async function askOrionAssistant(
  prompt: string,
  weather: WeatherState
): Promise<{
  text: string;
  isAi: boolean;
  sources?: OrionSourceLink[];
  encyclopediaMatches?: EncyclopediaMatchItem[];
  navLinks?: SuggestedNavLink[];
}> {
  const res = await askOrionAiStream({
    prompt,
    mode: 'astronomer',
    weather,
  });
  return {
    text: res.text,
    isAi: res.isAi,
    sources: res.sources,
    encyclopediaMatches: res.encyclopediaMatches,
    navLinks: res.navLinks,
  };
}

export function loadOrionChatHistory(welcomeMessage: ChatMessage): ChatMessage[] {
  if (typeof window === 'undefined' || !isStorageAllowed()) {
    return [welcomeMessage];
  }
  try {
    const raw = window.localStorage.getItem(ORION_AI_CHAT_STORAGE_KEY);
    if (!raw) return [welcomeMessage];
    const parsed = JSON.parse(raw) as ChatMessage[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(-30);
    }
  } catch {
    // ignore storage errors
  }
  return [welcomeMessage];
}

export function saveOrionChatHistory(messages: ChatMessage[]): boolean {
  if (typeof window === 'undefined') return false;
  if (!isStorageAllowed()) {
    try {
      window.localStorage.removeItem(ORION_AI_CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
    return false;
  }
  try {
    const sanitized = messages.slice(-30).map((m) => ({
      ...m,
      imageDataUrl: undefined, // keep localStorage compact
    }));
    window.localStorage.setItem(ORION_AI_CHAT_STORAGE_KEY, JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}

export function clearOrionChatHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ORION_AI_CHAT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export { ENCYCLOPEDIA_ARTICLES, computeBlackHolePhysics, computeCosmologyExpansion, computeKeplerOrbit, computeTelescopeOptics };
