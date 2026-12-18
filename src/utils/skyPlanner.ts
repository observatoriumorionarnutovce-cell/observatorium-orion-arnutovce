import { OBSERVING_SITES } from '../data/observingData';
import { ObservingSite } from '../types/observing';
import { WeatherState } from '../data/observatoryData';
import {
  ARNUTOVCE_COORDS,
  computeAstronomicalSnapshot,
  computeMoonPhaseInfo,
  formatTimeInZone,
} from './astronomy';
import { recommendSkyObjects } from './skyRecommender';

export type PlanTheme =
  | 'all'
  | 'family_beginners'
  | 'deep_sky'
  | 'planets_moon'
  | 'astrophotography';

export interface PlanRecommendedObject {
  id: string;
  nameSk: string;
  categorySk: string;
  eyepieceTipSk: string;
  altitudeDeg: number;
  compassSk: string;
}

export interface EveningPlanStep {
  id: string;
  phaseOrder: number;
  timeWindowFormatted: string;
  titleSk: string;
  summarySk: string;
  equipmentActionSk: string;
  targets: PlanRecommendedObject[];
  cautionNoteSk?: string;
  icon: string;
}

export interface EveningPlan {
  generatedAtIso: string;
  targetDateFormatted: string;
  site: ObservingSite;
  theme: PlanTheme;
  themeLabelSk: string;
  sunsetFormatted: string;
  astronomicalDuskFormatted: string;
  astronomicalDawnFormatted: string;
  nightDurationFormatted: string;
  moonPhaseFormatted: string;
  moonIlluminationPct: number;
  weatherSummarySk: string;
  steps: EveningPlanStep[];
  printableText: string;
}

export interface AstronomicalAlert {
  id: string;
  category: 'meteor' | 'moon' | 'planet' | 'iss' | 'special';
  titleSk: string;
  badgeSk: string;
  windowFormatted: string;
  urgency: 'high' | 'medium' | 'info';
  isActiveToday: boolean;
  daysRemaining: number;
  descriptionSk: string;
  viewingTipSk: string;
  recommendedEquipmentSk: string;
  icon: string;
}

const THEME_LABELS: Record<PlanTheme, string> = {
  all: 'Univerzálny pozorovací večer',
  family_beginners: 'Pre rodiny s deťmi a začiatočníkov',
  deep_sky: 'Hlboký vesmír (galaxie a hmloviny)',
  planets_moon: 'Planéty, Mesiac a dvojhviezdy',
  astrophotography: 'Astrofotografia a dlhé expozície',
};

export function generateEveningPlan(options: {
  date?: Date;
  siteId?: string;
  theme?: PlanTheme;
  weather?: WeatherState;
}): EveningPlan {
  const {
    date = new Date(),
    siteId = 'site-luka-pred-domom',
    theme = 'all',
    weather,
  } = options;

  const site =
    OBSERVING_SITES.find((s) => s.id === siteId) ?? OBSERVING_SITES[0];
  const astro = computeAstronomicalSnapshot(
    date,
    ARNUTOVCE_COORDS.latitude,
    ARNUTOVCE_COORDS.longitude,
    ARNUTOVCE_COORDS.timeZone
  );

  const sunset = astro.sunEvents.sunsetFormatted;
  const dusk = astro.sunEvents.astronomicalDuskFormatted;
  const dawn = astro.sunEvents.astronomicalDawnFormatted;
  const nightDuration = astro.sunEvents.astronomicalNightFormatted;
  const moonPhase = astro.moonPhase.phaseNameSk;
  const moonIllum = astro.moonPhase.illuminationPct;

  // Fetch real target recommendations for midnight and dusk
  const rawTargets = recommendSkyObjects({
    date,
    instrument:
      theme === 'astrophotography'
        ? 'astrophoto'
        : theme === 'family_beginners'
        ? 'bresser_130'
        : 'all',
    category:
      theme === 'planets_moon'
        ? 'planets_moon'
        : theme === 'deep_sky'
        ? 'galaxies'
        : 'all',
    maxResults: 12,
  });

  const mapTargets = (list: typeof rawTargets): PlanRecommendedObject[] =>
    list.map((c) => ({
      id: c.article.id,
      nameSk: c.article.name.sk,
      categorySk: c.article.objectType.sk,
      eyepieceTipSk: c.eyepieceTipSk,
      altitudeDeg: Math.round(c.altitudeDeg),
      compassSk: c.compassSk,
    }));

  const steps: EveningPlanStep[] = [];

  // Step 1: Temperácia a príprava optiky
  steps.push({
    id: 'step-1-temperacia',
    phaseOrder: 1,
    timeWindowFormatted: `${sunset} – 45 minút po západe`,
    titleSk: '1. Vynesenie ďalekohľadu a temperácia zrkadla',
    summarySk:
      'Parabolické zrkadlo Bresser Spica 130/650 potrebuje vyrovnať teplotu s vonkajším vzduchom v Arnutovciach pre ostrý obraz bez vnútorného prúdenia.',
    equipmentActionSk:
      'Rozloženie statívu na rovnom teréne, vodorovné vyváženie montáže EQ3 a príprava okulárov 20 mm, 10 mm a 4 mm.',
    targets: [],
    cautionNoteSk:
      site.accessNote.includes('230 V')
        ? 'Zapojenie 230 V predlžovačky z domu pre vyhrievanie a napájanie kamery.'
        : 'Nezabudnite nabitú powerbanku, na stanovišti nie je stály prívod 230 V.',
    icon: 'thermostat',
  });

  // Step 2: Súmrak a jasné objekty
  const twilightTargets = mapTargets(
    rawTargets.filter(
      (t) =>
        t.article.category === 'slnecna-sustava' ||
        t.article.category === 'hviezdy' ||
        t.article.name.sk.includes('Mesiac')
    )
  ).slice(0, 3);

  steps.push({
    id: 'step-2-sumrak',
    phaseOrder: 2,
    timeWindowFormatted: `Od západu do ${dusk}`,
    titleSk: '2. Námorný súmrak · Ustavenie EQ3 a prvé objekty',
    summarySk:
      'Zameranie montáže na Polárku (severný nebeský pól) a nastavenie LED hľadáčika. Sledovanie Mesiaca a jasných planét, ktoré sú kontrastné už za súmraku.',
    equipmentActionSk:
      'Základný okulár 20 mm (32,5×) pre vyhľadanie cieľa, následne okulár 10 mm (65×) pre detaily.',
    targets:
      twilightTargets.length > 0
        ? twilightTargets
        : [
            {
              id: 'moon',
              nameSk: `Mesiac (${moonPhase})`,
              categorySk: 'Prirodzený satelit Zeme',
              eyepieceTipSk: 'Okulár 10 mm (65×) pre krátery pozdĺž terminátora.',
              altitudeDeg: Math.round(astro.moonPosition.altitudeDeg),
              compassSk: astro.moonPosition.compassSk,
            },
          ],
    icon: 'wb_twilight',
  });

  // Step 3: Astronomická tma – Hlboký vesmír
  const deepSkyTargets = mapTargets(
    rawTargets.filter(
      (t) =>
        t.article.category === 'galaxie' ||
        t.article.category === 'hmloviny' ||
        t.article.category === 'hviezdokopy'
    )
  ).slice(0, 4);

  steps.push({
    id: 'step-3-hlboky-vesmir',
    phaseOrder: 3,
    timeWindowFormatted: `${dusk} – 23:30 (hlavné pozorovacie okno)`,
    titleSk: '3. Plná astronomická tma · Hlboký vesmír',
    summarySk:
      'Vrchol večera v plnej astronomickej tme (Slnko pod -18°). Adaptácia očí na tmu (iba červené svetlo) a sledovanie vzdialených hmlovín, galaxií a hviezdokôp.',
    equipmentActionSk:
      'Okulár 20 mm (32,5×) so širokým zorným poľom; technika bočného videnia pre zachytenie slabých okrajových závojov plynu.',
    targets: deepSkyTargets,
    cautionNoteSk:
      moonIllum > 60
        ? 'Jasnejší Mesiac osvetľuje pozadie oblohy — zamerajte sa skôr na otvorené hviezdokopy a dvojhviezdy.'
        : 'Bezmesačná tma poskytuje najvyšší kontrast pre galaxiu M31 a hmlovinu M42.',
    icon: 'auto_awesome',
  });

  // Step 4: Astrofotografia alebo špeciálne ciele
  const lateTargets = mapTargets(rawTargets.slice(3, 7));
  steps.push({
    id: 'step-4-foto-zaver',
    phaseOrder: 4,
    timeWindowFormatted: '23:30 – 00:45',
    titleSk:
      theme === 'astrophotography'
        ? '4. Séria expozícií a skladanie snímok'
        : '4. Výberové objekty noci a nočný obzor',
    summarySk:
      theme === 'astrophotography'
        ? 'Séria krátkych expozícií (15–30 s) bez pointácie na montáži EQ3 alebo planetárne video cez kameru ToupSky.'
        : 'Sledovanie kulminujúcich súhvezdí vysoko na juhu smerom k Slovenskému raju a meteorov.',
    equipmentActionSk:
      theme === 'astrophotography'
        ? 'Kamera ToupSky v ohnisku tubusu 650 mm f/5, zaostrenie cez masku Bahtinova.'
        : 'Okulár 10 mm (65×) pre jemné rozlíšenie hviezdnych polí.',
    targets: lateTargets,
    icon: 'photo_camera',
  });

  // Step 5: Zbalenie a prevencia rosy
  steps.push({
    id: 'step-5-balenie',
    phaseOrder: 5,
    timeWindowFormatted: 'Koniec relácie',
    titleSk: '5. Zbalenie techniky a ochrana pred kondenzáciou',
    summarySk:
      'Zadekovanie tubusu priamo vonku v chlade skôr, ako sa optika prenesie do teplej miestnosti, aby sa zabránilo oroseniu primárneho a sekundárneho zrkadla.',
    equipmentActionSk:
      'Uloženie okulárov do polstrovaného kufríka, vysušenie vonkajšej vlhkosti z tubusu handričkou z mikrovlákna.',
    targets: [],
    cautionNoteSk:
      'Nikdy neutierajte sklenenú plochu zrkadla handrou, aby nedošlo k poškriabaniu hliníkovej odrazovej vrstvy.',
    icon: 'inventory_2',
  });

  const weatherSummarySk = weather && !weather.isFallback
    ? `${weather.clouds} oblačnosti, teplota ${weather.temperature}, vietor ${weather.wind}`
    : 'Meteorologická predpoveď je overovaná cez Open-Meteo pre Arnutovce.';

  const plainText = [
    `OBSERVATÓRIUM ORION · ARNUTOVCE`,
    `PLÁN POZOROVACIEHO VEČERA: ${THEME_LABELS[theme].toUpperCase()}`,
    `Dátum: ${formatTimeInZone(date)} · Lokalita: ${site.name}`,
    `Západ Slnka: ${sunset} | Začiatok tmy: ${dusk} | Koniec tmy: ${dawn} (noc trvá ${nightDuration})`,
    `Mesiac: ${moonPhase} (${moonIllum} % osvetlenia)`,
    `Počasie: ${weatherSummarySk}`,
    `------------------------------------------------------------`,
    ...steps.map(
      (s) =>
        `[${s.timeWindowFormatted}] ${s.titleSk}\n` +
        `  ${s.summarySk}\n` +
        `  Výbava: ${s.equipmentActionSk}\n` +
        (s.targets.length > 0
          ? `  Odporúčané ciele: ${s.targets
              .map((t) => `${t.nameSk} (${t.altitudeDeg}° ${t.compassSk})`)
              .join(', ')}\n`
          : '') +
        (s.cautionNoteSk ? `  Upozornenie: ${s.cautionNoteSk}\n` : '')
    ),
    `------------------------------------------------------------`,
    `Vygenerované v Orion Sky Intelligence · Observatórium Orion Arnutovce`,
  ].join('\n');

  return {
    generatedAtIso: new Date().toISOString(),
    targetDateFormatted: formatTimeInZone(date),
    site,
    theme,
    themeLabelSk: THEME_LABELS[theme],
    sunsetFormatted: sunset,
    astronomicalDuskFormatted: dusk,
    astronomicalDawnFormatted: dawn,
    nightDurationFormatted: nightDuration,
    moonPhaseFormatted: moonPhase,
    moonIlluminationPct: moonIllum,
    weatherSummarySk,
    steps,
    printableText: plainText,
  };
}

export function getAstronomicalAlerts(referenceDate: Date = new Date()): AstronomicalAlert[] {
  const moon = computeMoonPhaseInfo(referenceDate);
  const alerts: AstronomicalAlert[] = [];

  const nowMs = referenceDate.getTime();
  const year = referenceDate.getFullYear();

  // Known calendar showers & events
  const events = [
    {
      id: 'alert-geminidy',
      category: 'meteor' as const,
      titleSk: 'Maximum meteorického roja Geminidy',
      badgeSk: 'Meteorický roj',
      startUtc: Date.UTC(year, 11, 7),
      peakUtc: Date.UTC(year, 11, 14, 2),
      endUtc: Date.UTC(year, 11, 17),
      urgency: 'high' as const,
      descriptionSk:
        'Najspoľahlivejší meteorický roj roka s frekvenciou až 120 meteorov za hodinu. Meteory sú pomalšie a často vytvárajú jasné žltozelené stopy.',
      viewingTipSk:
        'Ležadlo, teplá deka a široký výhľad na južnú až zenitovú oblohu z lúky v Arnutovciach.',
      equipmentSk: 'Voľným okom bez ďalekohľadu pre najširšie zorné pole.',
      icon: 'flare',
    },
    {
      id: 'alert-kvadrantidy',
      category: 'meteor' as const,
      titleSk: 'Zimný meteorický roj Kvadrantidy',
      badgeSk: 'Meteorický roj',
      startUtc: Date.UTC(year, 0, 1),
      peakUtc: Date.UTC(year, 0, 4, 3),
      endUtc: Date.UTC(year, 0, 6),
      urgency: 'medium' as const,
      descriptionSk:
        'Krátke, ale intenzívne maximum meteorov vyletujúcich zo severnej oblohy z bývalého súhvezdia Nástenný kvadrant.',
      viewingTipSk: 'Najlepšia aktivita v druhej polovici noci pred ranným svitaním.',
      equipmentSk: 'Voľným okom, teplé oblečenie a termoska s čajom.',
      icon: 'flare',
    },
    {
      id: 'alert-perzeidy',
      category: 'meteor' as const,
      titleSk: 'Letné meteorické slzy Perzeidy',
      badgeSk: 'Meteorický roj',
      startUtc: Date.UTC(year, 6, 20),
      peakUtc: Date.UTC(year, 7, 12, 22),
      endUtc: Date.UTC(year, 7, 24),
      urgency: 'high' as const,
      descriptionSk:
        'Populárny letný roj s rýchlymi meteormi a bohatou aktivitou na letnej oblohe nad Spišom.',
      viewingTipSk: 'Letné pozorovanie na lúke pred domom alebo na vyšnom kraji Arnutoviec.',
      equipmentSk: 'Voľným okom + širokouhlý fotoaparát na statíve.',
      icon: 'flare',
    },
    {
      id: 'alert-jupiter-opposition',
      category: 'planet' as const,
      titleSk: 'Opozícia a optimálna viditeľnosť Jupitera',
      badgeSk: 'Planéty',
      startUtc: Date.UTC(year, 0, 1),
      peakUtc: Date.UTC(year, 0, 10, 20),
      endUtc: Date.UTC(year, 1, 1),
      urgency: 'high' as const,
      descriptionSk:
        'Jupiter je najbližšie k Zemi a dosahuje maximálnu jasnosť (-2,7 mag). Viditeľný po celú noc vysoko nad obzorom.',
      viewingTipSk:
        'Sledujte prechody tieňov mesiacov cez rovníkové oblačné pásy a Veľkú červenú škvrnu.',
      equipmentSk: 'Bresser Spica 130/650 EQ3 s okulárom 10 mm (65×) alebo 4 mm (162,5×).',
      icon: 'public',
    },
  ];

  for (const ev of events) {
    const diffDays = Math.round((ev.peakUtc - nowMs) / 86_400_000);
    const inRange = nowMs >= ev.startUtc && nowMs <= ev.endUtc;

    // Show if active now or coming up in next 45 days
    if (inRange || (diffDays > 0 && diffDays <= 45)) {
      alerts.push({
        id: ev.id,
        category: ev.category,
        titleSk: ev.titleSk,
        badgeSk: ev.badgeSk,
        windowFormatted:
          diffDays === 0
            ? 'Dnes v noci (vrchol úkazu)'
            : diffDays > 0
            ? `Vrchol za ${diffDays} ${diffDays === 1 ? 'deň' : diffDays < 5 ? 'dni' : 'dní'}`
            : 'Aktívny úkaz',
        urgency: diffDays <= 3 ? 'high' : ev.urgency,
        isActiveToday: inRange && Math.abs(diffDays) <= 1,
        daysRemaining: diffDays,
        descriptionSk: ev.descriptionSk,
        viewingTipSk: ev.viewingTipSk,
        recommendedEquipmentSk: ev.equipmentSk,
        icon: ev.icon,
      });
    }
  }

  // Dynamic Moon Alert
  if (moon.illuminationPct >= 40 && moon.illuminationPct <= 65) {
    alerts.unshift({
      id: 'alert-moon-terminator',
      category: 'moon',
      titleSk: `Terminátor Mesiaca (${moon.phaseNameSk})`,
      badgeSk: 'Lunárny reliéf',
      windowFormatted: 'Dnes večer',
      urgency: 'medium',
      isActiveToday: true,
      daysRemaining: 0,
      descriptionSk:
        'Slnečné lúče dopadajú na mesačný povrch pod ostrým uhlom. Krátery Tycho, Copernicus a pohorie Apeniny vrhajú hlboké tiene s maximálnym kontrastom.',
      viewingTipSk:
        'Prechádzajte terminátorom pri zväčšení 65× až 195× – uvidíte centrálne vrcholky kráterov a horské chrbty.',
      recommendedEquipmentSk: 'Okulár 10 mm (65×) alebo 10 mm + 3× Barlow (195×) na Bresser Spica 130/650.',
      icon: 'dark_mode',
    });
  } else if (moon.illuminationPct <= 10) {
    alerts.unshift({
      id: 'alert-dark-sky-window',
      category: 'special',
      titleSk: 'Bezmesačné okno pre hlboký vesmír (Nov)',
      badgeSk: 'Hlboký vesmír',
      windowFormatted: 'Tento týždeň',
      urgency: 'high',
      isActiveToday: true,
      daysRemaining: 0,
      descriptionSk:
        'Mesiac vôbec nepresvetľuje nočnú oblohu. Najtmavšie podmienky mesiaca pre galaxiu M31 v Andromede, hmlovinu M42 v Orióne a slabé difúzne hmloviny.',
      viewingTipSk:
        'Vyberte si dolný kraj Arnutoviec smerom k lesom Slovenského raja bez pouličného osvetlenia.',
      recommendedEquipmentSk: 'Okulár 20 mm (32,5×) a triéder 10×50.',
      icon: 'auto_awesome',
    });
  }

  return alerts;
}
