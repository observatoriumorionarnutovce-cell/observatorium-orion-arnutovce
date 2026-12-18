import {
  ARNUTOVCE_COORDS,
  computeUpcomingLunarMilestones,
  LunarMilestone,
} from './astronomy';

export interface AstronomicalCalendarEvent {
  id: string;
  date: string;
  isoDate: string;
  timestampMs: number;
  title: string;
  type:
    | 'Lunárny cyklus'
    | 'Meteorický roj'
    | 'Planéty'
    | 'Zatmenie'
    | 'Hlboký vesmír'
    | 'Slnovrat a rovnodennosť'
    | 'Slnko';
  category: 'planets' | 'moon' | 'sun' | 'meteors' | 'eclipses' | 'deepsky';
  window: string;
  note: string;
  targetId?: string;
  isLunarCycle?: boolean;
  lunarPhaseType?: LunarMilestone['phaseType'];
  visibilityArnutovce: string;
  altitudeDeg?: number;
  azimuthDeg?: number;
  gearRecommendation: string;
  source: string;
}

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function isCalendarEventActive(
  eventTimestampMs: number,
  fromDate: Date = new Date()
): boolean {
  return eventTimestampMs + ONE_DAY_MS >= fromDate.getTime();
}

interface StaticAstronomicalEventDef {
  id: string;
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  title: string;
  type: AstronomicalCalendarEvent['type'];
  category: AstronomicalCalendarEvent['category'];
  window: string;
  note: string;
  targetId?: string;
  visibilityArnutovce: string;
  altitudeDeg?: number;
  azimuthDeg?: number;
  gearRecommendation: string;
  source: string;
}

const STATIC_ASTRONOMICAL_EVENTS: StaticAstronomicalEventDef[] = [
  {
    id: 'geminids-2026',
    year: 2026,
    month: 12,
    day: 14,
    hour: 22,
    title: 'Maximum meteorického roja Geminidy',
    type: 'Meteorický roj',
    category: 'meteors',
    window: '22:00 – 04:00',
    note: 'Až 80–120 meteorov za hodinu pri priaznivej oblačnosti a nízkom svite Mesiaca v súhvezdí Blížencov.',
    targetId: 'm42-orion',
    visibilityArnutovce: 'Výborná viditeľnosť z Arnutoviec pri vyjasnení (Bortle 4)',
    altitudeDeg: 68,
    azimuthDeg: 195,
    gearRecommendation: 'Voľné oko, ležadlo, teplé oblečenie; pre detaily 7x50 binokulár',
    source: 'IMO / IAU Meteor Shower Online Catalog',
  },
  {
    id: 'solstice-winter-2026',
    year: 2026,
    month: 12,
    day: 21,
    hour: 21,
    title: 'Zimný slnovrat · Najdlhšia pozorovacia noc v roku',
    type: 'Slnovrat a rovnodennosť',
    category: 'sun',
    window: '16:30 – 07:00',
    note: 'Slnko dosahuje najnižšiu poludňajšiu výšku nad obzorom. Noc trvá vyše 15 hodín – ideálne podmienky pre hlboký vesmír.',
    targetId: 'sun',
    visibilityArnutovce: 'Plne viditeľný astronomický jav; dlhá noc vhodná pre celonočné astrofotografovanie',
    altitudeDeg: 18,
    azimuthDeg: 158,
    gearRecommendation: 'Teleskop Bresser Spica 130/650 EQ3, okuláre 20mm a 10mm',
    source: 'NASA/JPL Horizons Ephemeris',
  },
  {
    id: 'conjunction-moon-jupiter-dec2026',
    year: 2026,
    month: 12,
    day: 25,
    hour: 20,
    title: 'Vianočná konjunkcia Mesiaca a Jupitera v Blížencoch',
    type: 'Planéty',
    category: 'planets',
    window: '18:00 – 02:00',
    note: 'Jasný Mesiac v blízkosti plynného obra Jupitera; fascinujúci pohľad voľným okom aj v triédri.',
    targetId: 'jupiter',
    visibilityArnutovce: 'Vynikajúca viditeľność vysoko nad južným obzorom z Arnutoviec',
    altitudeDeg: 54,
    azimuthDeg: 172,
    gearRecommendation: 'Binokulár 10x50 alebo teleskop s nízkym zväčšením pre zorné pole oboch telies',
    source: 'JPL Small-Body Database',
  },
  {
    id: 'quadrantids-2027',
    year: 2027,
    month: 1,
    day: 3,
    hour: 23,
    title: 'Maximum meteorického roja Kvadrantidy',
    type: 'Meteorický roj',
    category: 'meteors',
    window: '23:00 – 05:30',
    note: 'Ostré maximum novoročného roja s očakávanou aktivitou až 110 meteorov za hodinu nadránom.',
    visibilityArnutovce: 'Dobrá viditeľnosť nad severovýchodným obzorom (súhvezdie Pastier / Voči Pastierovi)',
    altitudeDeg: 42,
    azimuthDeg: 45,
    gearRecommendation: 'Voľné oko, teplý čaj, deka',
    source: 'IMO Meteor Data Center',
  },
  {
    id: 'jupiter-opposition-2027',
    year: 2027,
    month: 1,
    day: 10,
    hour: 20,
    title: 'Opozícia Jupitera v súhvezdí Blížencov',
    type: 'Planéty',
    category: 'planets',
    window: '18:30 – 05:00',
    note: 'Planéta je najbližšie k Zemi, dosahuje jasnosť -2,7 mag s vynikajúcou viditeľnosťou pásov a Galileových mesiacov.',
    targetId: 'jupiter',
    visibilityArnutovce: 'Optimálna viditeľnosť celú noc vysoko nad obzorom v Arnutovciach',
    altitudeDeg: 62,
    azimuthDeg: 180,
    gearRecommendation: 'Teleskop Bresser Spica 130/650 EQ3 s Barlow 3x a okulárom 10mm',
    source: 'NASA/JPL Horizons',
  },
  {
    id: 'winter-marathon-2027',
    year: 2027,
    month: 1,
    day: 22,
    hour: 20,
    title: 'Zimný maratón hmloviny M42 a Plejád',
    type: 'Hlboký vesmír',
    category: 'deepsky',
    window: '19:30 – 01:30',
    note: 'Bezmesačná noc s maximálnym kontrastom pre emisné hmloviny a otvorené hviezdokopy v zrkadle Bresser 130/650.',
    targetId: 'm42-orion',
    visibilityArnutovce: 'Vynikajúce podmienky pri priezračnej tme v Arnutovciach',
    altitudeDeg: 58,
    azimuthDeg: 165,
    gearRecommendation: 'Teleskop 130mm, UHC filter pre zvýraznenie hmlovín',
    source: 'Observatórium Orion – Arnutovce',
  },
  {
    id: 'conjunction-venus-jupiter-2027',
    year: 2027,
    month: 2,
    day: 12,
    hour: 5,
    title: 'Ranné stretnutie Venuše a Jupitera nad juhovýchodom',
    type: 'Planéty',
    category: 'planets',
    window: '05:00 – 06:45',
    note: 'Dve najjasnejšie planéty oblohy vzdialené iba niečo vyše jedného stupňa pred svitaním.',
    targetId: 'venus',
    visibilityArnutovce: 'Pozorovateľné nad juhovýchodným obzorom krátko pred svitaním',
    altitudeDeg: 28,
    azimuthDeg: 125,
    gearRecommendation: 'Voľný výhľad na juhovýchod, triéder 7x50',
    source: 'IMCCE Ephemeris',
  },
  {
    id: 'mars-opposition-2027',
    year: 2027,
    month: 2,
    day: 19,
    hour: 22,
    title: 'Opozícia Marsu v Levovi',
    type: 'Planéty',
    category: 'planets',
    window: '19:00 – 04:30',
    note: 'Červená planéta v priaznivej polohe s jasným oranžovým svitom a polárnou čiapočkou v okulári 10 mm + 3× Barlow.',
    targetId: 'mars',
    visibilityArnutovce: 'Výborná viditeľnosť celú noc, červený disk dobre rozlíšiteľný',
    altitudeDeg: 52,
    azimuthDeg: 150,
    gearRecommendation: 'Teleskop Bresser 130/650 s dobrom seeingom',
    source: 'NASA Planetary Data System',
  },
  {
    id: 'equinox-spring-2027',
    year: 2027,
    month: 3,
    day: 20,
    hour: 16,
    title: 'Jarná rovnodennosť · Astronomický začiatok jari',
    type: 'Slnovrat a rovnodennosť',
    category: 'sun',
    window: 'Celý deň',
    note: 'Slnko vstupuje do znamenia Barana a deň s nocou sú rovnako dlhé (12 hodín).',
    targetId: 'sun',
    visibilityArnutovce: 'Oficiálny astronomický okamih rovnodennosti pre stredoeurópsky čas',
    altitudeDeg: 38,
    azimuthDeg: 180,
    gearRecommendation: 'Bezpečný solárny filter pre pozorovanie slnečných škvŕn',
    source: 'IAU / Royal Observatory',
  },
  {
    id: 'lyrids-2027',
    year: 2027,
    month: 4,
    day: 22,
    hour: 23,
    title: 'Maximum meteorického roja Lyridy',
    type: 'Meteorický roj',
    category: 'meteors',
    window: '22:30 – 04:00',
    note: 'Tradičný jarný roj spojený s kométou C/1861 G1 Thatcher. Radiant kulminuje nadránom v súhvezdí Lýry.',
    visibilityArnutovce: 'Dobre viditeľné na tmavej oblohe v Arnutovciach',
    altitudeDeg: 64,
    azimuthDeg: 75,
    gearRecommendation: 'Ležadlo a teplá deka',
    source: 'IMO Meteor Calendar',
  },
  {
    id: 'solstice-summer-2027',
    year: 2027,
    month: 6,
    day: 21,
    hour: 11,
    title: 'Letný slnovrat · Najdlhší deň a astronomický súmrak',
    type: 'Slnovrat a rovnodennosť',
    category: 'sun',
    window: '21:30 – 03:45',
    note: 'Najkratšia noc roka. V Arnutovciach nenastáva pravá astronomická tma, ideálny čas na nočné svietiace oblaky (NLC).',
    targetId: 'sun',
    visibilityArnutovce: 'Maximálna výška Slnka nad obzorom (64°)',
    altitudeDeg: 64,
    azimuthDeg: 180,
    gearRecommendation: 'Bezpečný slnečný filter',
    source: 'NASA/JPL Horizons',
  },
  {
    id: 'perseids-2027',
    year: 2027,
    month: 8,
    day: 12,
    hour: 22,
    title: 'Maximum meteorického roja Perzeidy (Slzy sv. Vavrinca)',
    type: 'Meteorický roj',
    category: 'meteors',
    window: '21:30 – 04:15',
    note: 'Najpopulárnejší letný meteorický roj. Očakávaných 80–100 rýchlych meteorov za hodinu s jasnými stopami.',
    targetId: 'ngc-869-884',
    visibilityArnutovce: 'Vynikajúce letné pozorovacie podmienky v Arnutovciach',
    altitudeDeg: 72,
    azimuthDeg: 40,
    gearRecommendation: 'Voľné oko, triedenie súhvezdia Perzeus',
    source: 'IMO / International Meteor Organization',
  },
  {
    id: 'saturn-opposition-2027',
    year: 2027,
    month: 9,
    day: 21,
    hour: 21,
    title: 'Opozícia Saturnu vo Vodnárovi',
    type: 'Planéty',
    category: 'planets',
    window: '20:00 – 04:00',
    note: 'Saturn najbližšie k Zemi, prstence sa javia maximálne otvorené a kontrastné v 10 mm okulári.',
    targetId: 'saturn',
    visibilityArnutovce: 'Vynikajúca viditeľnosť v noci nad južným obzorom',
    altitudeDeg: 35,
    azimuthDeg: 175,
    gearRecommendation: 'Teleskop 130mm s dobrým zväčšením (100x+)',
    source: 'NASA Planetary Ephemeris',
  },
  {
    id: 'equinox-autumn-2027',
    year: 2027,
    month: 9,
    day: 23,
    hour: 8,
    title: 'Jesenná rovnodennosť · Začiatok astronomickej jesene',
    type: 'Slnovrat a rovnodennosť',
    category: 'sun',
    window: 'Celý deň',
    note: 'Noci sa predlžujú a prichádza obdobie priezračnej jesennej oblohy nad Spišom.',
    targetId: 'sun',
    visibilityArnutovce: 'Rovnaká dĺžka dňa a noci',
    altitudeDeg: 38,
    azimuthDeg: 180,
    gearRecommendation: 'Ideálne pre večerné pozorovanie',
    source: 'IAU',
  },
];

function formatEventDate(d: Date): string {
  try {
    return new Intl.DateTimeFormat('sk-SK', {
      timeZone: ARNUTOVCE_COORDS.timeZone,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function getActiveCalendarEvents(
  fromDate: Date = new Date()
): AstronomicalCalendarEvent[] {
  const cutoffMs = fromDate.getTime() - ONE_DAY_MS;
  const events: AstronomicalCalendarEvent[] = [];

  const lookbackDate = new Date(fromDate.getTime() - ONE_DAY_MS);
  const lunarMilestones = computeUpcomingLunarMilestones(lookbackDate, 20, ARNUTOVCE_COORDS.timeZone);

  for (const m of lunarMilestones) {
    const timestampMs = m.date.getTime();
    if (timestampMs < cutoffMs) continue;

    let title = '';
    let note = '';
    let window = '';
    let gear = 'Voľné oko, triéder pre detaily morí';

    switch (m.phaseType) {
      case 'new':
        title = `Nov Mesiaca · Bezmesačná noc (${m.illuminationPct} %)`;
        note =
          'Mesiac sa nachádza medzi Zemou a Slnkom. Nastáva najtmavšia noc v mesiaci, ideálna pre slabé galaxie a hmloviny.';
        window = 'Celú noc (bezmesačná tma)';
        gear = 'Teleskop Bresser 130/650 EQ3 na hlboký vesmír';
        break;
      case 'first-quarter':
        title = `Prvá štvrť Mesiaca · Ostré tiene kráterov (${m.illuminationPct} %)`;
        note =
          'Osvetlená je presne pravá polovica disku. Večerný terminátor ponúka úchvatný pohľad na krátery Copernicus a pohorie Apeniny.';
        window = '17:30 – 23:00';
        gear = 'Teleskop s okulárom 10 mm';
        break;
      case 'full':
        title = `Spln Mesiaca · Žiarivý mesačný disk (${m.illuminationPct} %)`;
        note =
          'Plne osvetlený kotúč Mesiaca. Oslnivý pohľad na lúčový systém krátera Tycho a tmavé bazaltové moria.';
        window = 'Celú noc (od východu po západ)';
        gear = 'Triéder 10x50 so slnečným/mesačným filtrom';
        break;
      case 'last-quarter':
        title = `Posledná štvrť Mesiaca · Ranné okno (${m.illuminationPct} %)`;
        note =
          'Osvetlená je ľavá polovica disku. Vychádza po polnoci a poskytuje výborný pohľad na plastický západný reliéf Mesiaca.';
        window = '01:00 – svitanie';
        gear = 'Teleskop 130mm';
        break;
    }

    events.push({
      id: `lunar-${m.id}`,
      date: formatEventDate(m.date),
      isoDate: m.date.toISOString(),
      timestampMs,
      title,
      type: 'Lunárny cyklus',
      category: 'moon',
      window,
      note,
      targetId: 'moon-luna',
      isLunarCycle: true,
      lunarPhaseType: m.phaseType,
      visibilityArnutovce: 'Výborná viditeľnosť z Arnutoviec pri priaznivom obzore',
      gearRecommendation: gear,
      source: 'NASA/JPL Lunar Ephemeris Calculator',
    });
  }

  for (const def of STATIC_ASTRONOMICAL_EVENTS) {
    const dt = new Date(Date.UTC(def.year, def.month - 1, def.day, def.hour, 0, 0));
    const timestampMs = dt.getTime();
    if (timestampMs < cutoffMs) continue;

    events.push({
      id: def.id,
      date: `${def.day}. ${getSlovakMonthGenitive(def.month)} ${def.year}`,
      isoDate: dt.toISOString(),
      timestampMs,
      title: def.title,
      type: def.type,
      category: def.category,
      window: def.window,
      note: def.note,
      targetId: def.targetId,
      visibilityArnutovce: def.visibilityArnutovce,
      altitudeDeg: def.altitudeDeg,
      azimuthDeg: def.azimuthDeg,
      gearRecommendation: def.gearRecommendation,
      source: def.source,
    });
  }

  events.sort((a, b) => a.timestampMs - b.timestampMs);
  return events;
}

function getSlovakMonthGenitive(month1Based: number): string {
  const months = [
    'január',
    'február',
    'marec',
    'apríl',
    'máj',
    'jún',
    'júl',
    'august',
    'september',
    'október',
    'november',
    'december',
  ];
  return months[month1Based - 1] || 'január';
}
