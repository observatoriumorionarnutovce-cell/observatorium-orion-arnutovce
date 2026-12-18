import { computeMoonPhaseInfo } from '../utils/astronomy';

export interface MeteorShowerEntry {
  id: string;
  iauCode: string;
  nameSk: string;
  radiantConstellationSk: string;
  activePeriodSk: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  peakMonth: number;
  peakDay: number;
  peakDateSk: string;
  zhr: string;
  velocityKmS: number;
  parentBody: string;
  parentBodyUrlId?: string;
  descriptionSk: string;
  observationTipSk: string;
}

export const MAJOR_METEOR_SHOWERS: MeteorShowerEntry[] = [
  {
    id: 'quadrantids',
    iauCode: '010 QUA',
    nameSk: 'Kvadrantidy',
    radiantConstellationSk: 'Pastier (hranica s Drakom)',
    activePeriodSk: '28. december – 12. január',
    startMonth: 12,
    startDay: 28,
    endMonth: 1,
    endDay: 12,
    peakMonth: 1,
    peakDay: 3,
    peakDateSk: '3. – 4. január',
    zhr: '80 – 120',
    velocityKmS: 41,
    parentBody: 'Asteroid 2003 EH1',
    descriptionSk:
      'Prvý veľký roj roka s veľmi ostrým maximom, ktoré trvá iba niekoľko hodín. Produkuje jasné modrobiele meteory.',
    observationTipSk:
      'Najviac meteorov letí v druhej polovici noci až do svitania, keď radiant vystúpi vysoko nad severovýchod.',
  },
  {
    id: 'lyrids',
    iauCode: '006 LYR',
    nameSk: 'Lyridy',
    radiantConstellationSk: 'Lýra (blízko Vegy)',
    activePeriodSk: '14. apríl – 30. apríl',
    startMonth: 4,
    startDay: 14,
    endMonth: 4,
    endDay: 30,
    peakMonth: 4,
    peakDay: 22,
    peakDateSk: '22. – 23. apríl',
    zhr: '15 – 20',
    velocityKmS: 49,
    parentBody: 'Kométa C/1861 G1 (Thatcher)',
    descriptionSk:
      'Historicky jeden z najstarších zaznamenaných rojov (pozorovaný už vyše 2 700 rokov). Stredná aktivita s občasnými jasnými bolidmi.',
    observationTipSk:
      'Sledujte oblohu po 23:00 SELČ mimo pouličných lámp smerom na východ až juhovýchod.',
  },
  {
    id: 'eta-aquariids',
    iauCode: '031 ETA',
    nameSk: 'Éta Akvaridy',
    radiantConstellationSk: 'Vodnár',
    activePeriodSk: '19. apríl – 28. máj',
    startMonth: 4,
    startDay: 19,
    endMonth: 5,
    endDay: 28,
    peakMonth: 5,
    peakDay: 6,
    peakDateSk: '5. – 6. máj',
    zhr: '40 – 50',
    velocityKmS: 66,
    parentBody: 'Kométa 1P/Halley',
    parentBodyUrlId: 'comet-halley',
    descriptionSk:
      'Veľmi rýchle meteory pochádzajúce z Halleyho kométy. Na Slovensku býva radiant nízko nad obzorom, preto vytvárajú dlhé dráhy.',
    observationTipSk:
      'Krátke okno tesne pred svitaním medzi 02:30 a 04:00 SELČ nad nízkym juhovýchodným obzorom.',
  },
  {
    id: 'southern-delta-aquariids',
    iauCode: '005 SDA',
    nameSk: 'Južné Delta Akvaridy',
    radiantConstellationSk: 'Vodnár',
    activePeriodSk: '12. júl – 23. august',
    startMonth: 7,
    startDay: 12,
    endMonth: 8,
    endDay: 23,
    peakMonth: 7,
    peakDay: 30,
    peakDateSk: '29. – 30. júl',
    zhr: '15 – 25',
    velocityKmS: 41,
    parentBody: 'Kométa 96P/Machholz',
    descriptionSk:
      'Stredne rýchle letné meteory, ktoré sa v druhej polovici júla prekrývajú s prvými Perzeidami.',
    observationTipSk:
      'Sledujte tmavú oblohu nad južným horizontom po polnoci z otvorenej lúky.',
  },
  {
    id: 'perseids',
    iauCode: '007 PER',
    nameSk: 'Perzeidy',
    radiantConstellationSk: 'Perzeus',
    activePeriodSk: '17. júl – 24. august',
    startMonth: 7,
    startDay: 17,
    endMonth: 8,
    endDay: 24,
    peakMonth: 8,
    peakDay: 12,
    peakDateSk: '12. – 13. august',
    zhr: '80 – 100',
    velocityKmS: 59,
    parentBody: 'Kométa 109P/Swift–Tuttle',
    parentBodyUrlId: 'comet-swift-tuttle',
    descriptionSk:
      'Najobľúbenejší letný meteorický roj na Spiši. Prináša rýchle, jasné meteory s častými dohasínajúcimi ionizačnými stopami.',
    observationTipSk:
      'Najlepšie z Vyšného alebo Dolného kraja Arnutoviec v ľahu voľným okom, od 22:30 až do úsvitu.',
  },
  {
    id: 'draconids',
    iauCode: '009 DRA',
    nameSk: 'Drakonidy',
    radiantConstellationSk: 'Drak',
    activePeriodSk: '6. október – 10. október',
    startMonth: 10,
    startDay: 6,
    endMonth: 10,
    endDay: 10,
    peakMonth: 10,
    peakDay: 8,
    peakDateSk: '8. – 9. október',
    zhr: '5 – 15 (výnimočne viac)',
    velocityKmS: 20,
    parentBody: 'Kométa 21P/Giacobini–Zinner',
    descriptionSk:
      'Jeden z najpomalších rojov na oblohe; na rozdiel od väčšiny rojov vrcholí už večer po zotmení, pretože súhvezdie Drak je cirkumpolárne.',
    observationTipSk:
      'Pozorujte hneď večer po zotmení medzi 19:30 a 23:00 SELČ.',
  },
  {
    id: 'orionids',
    iauCode: '008 ORI',
    nameSk: 'Orionidy',
    radiantConstellationSk: 'Orión',
    activePeriodSk: '2. október – 7. november',
    startMonth: 10,
    startDay: 2,
    endMonth: 11,
    endDay: 7,
    peakMonth: 10,
    peakDay: 21,
    peakDateSk: '21. – 22. október',
    zhr: '15 – 25',
    velocityKmS: 66,
    parentBody: 'Kométa 1P/Halley',
    parentBodyUrlId: 'comet-halley',
    descriptionSk:
      'Druhý prúd častíc Halleyho kométy. Rýchle jesenné meteory vychádzajúce severne od Betelgeuze v Orióne.',
    observationTipSk:
      'Orión kulminuje až po polnoci, najlepší čas je medzi 01:00 a 05:00.',
  },
  {
    id: 'leonids',
    iauCode: '013 LEO',
    nameSk: 'Leonidy',
    radiantConstellationSk: 'Lev',
    activePeriodSk: '6. november – 30. november',
    startMonth: 11,
    startDay: 6,
    endMonth: 11,
    endDay: 30,
    peakMonth: 11,
    peakDay: 17,
    peakDateSk: '17. – 18. november',
    zhr: '10 – 15',
    velocityKmS: 71,
    parentBody: 'Kométa 55P/Tempel–Tuttle',
    descriptionSk:
      'Najrýchlejšie známe každoročné meteory (71 km/s), známe svojimi historickými meteorickými búrkami približne každých 33 rokov.',
    observationTipSk:
      'Súhvezdie Leva vychádza až neskoro v noci; najlepšie pred svitaním nad východným obzorom.',
  },
  {
    id: 'geminids',
    iauCode: '004 GEM',
    nameSk: 'Geminidy',
    radiantConstellationSk: 'Blíženci (pri Kastorovi)',
    activePeriodSk: '4. december – 20. december',
    startMonth: 12,
    startDay: 4,
    endMonth: 12,
    endDay: 20,
    peakMonth: 12,
    peakDay: 14,
    peakDateSk: '13. – 14. december',
    zhr: '100 – 150',
    velocityKmS: 35,
    parentBody: 'Asteroid 3200 Phaethon',
    parentBodyUrlId: 'ast-phaethon',
    descriptionSk:
      'Najbohatší a najspoľahlivejší meteorický roj celého roka. Stredne pomalé, jasné a často farebné meteory pochádzajúce z kamenného asteroidu.',
    observationTipSk:
      'Radiant v Blížencoch je vysoko na oblohe už od 21:00 SEČ; maximum vrcholí v prvej aj druhej polovici noci.',
  },
  {
    id: 'ursids',
    iauCode: '015 URS',
    nameSk: 'Urzidy',
    radiantConstellationSk: 'Malá medvedica (pri Polárke)',
    activePeriodSk: '17. december – 26. december',
    startMonth: 12,
    startDay: 17,
    endMonth: 12,
    endDay: 26,
    peakMonth: 12,
    peakDay: 22,
    peakDateSk: '22. – 23. december',
    zhr: '10',
    velocityKmS: 33,
    parentBody: 'Kométa 8P/Tuttle',
    descriptionSk:
      'Skromný zimný roj okolo zimného slnovratu s radiantom v blízkosti Polárky, ktorý je na severnom obzore po celú noc.',
    observationTipSk:
      'Dobrý doplnok počas dlhých decembrových nocí pri zimnom slnovrate.',
  },
];

export interface MeteorShowerEvaluated extends MeteorShowerEntry {
  status: 'active' | 'upcoming' | 'inactive';
  statusLabelSk: string;
  daysUntilPeak: number;
  nextPeakDateIso: string;
  peakMoonIlluminationPct: number;
  peakMoonPhaseSk: string;
}

function makeYearDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day, 23, 0, 0));
}

function isDateWithinRange(
  date: Date,
  startMonth: number,
  startDay: number,
  endMonth: number,
  endDay: number
): boolean {
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const mmdd = m * 100 + d;
  const start = startMonth * 100 + startDay;
  const end = endMonth * 100 + endDay;
  if (start <= end) {
    return mmdd >= start && mmdd <= end;
  }
  return mmdd >= start || mmdd <= end;
}

export function evaluateMeteorShowers(now: Date = new Date()): MeteorShowerEvaluated[] {
  const year = now.getUTCFullYear();

  return MAJOR_METEOR_SHOWERS.map((shower) => {
    const isActive = isDateWithinRange(
      now,
      shower.startMonth,
      shower.startDay,
      shower.endMonth,
      shower.endDay
    );

    let peakDate = makeYearDate(year, shower.peakMonth, shower.peakDay);
    if (peakDate.getTime() < now.getTime() - 2 * 86_400_000) {
      peakDate = makeYearDate(year + 1, shower.peakMonth, shower.peakDay);
    }

    const daysUntilPeak = Math.max(
      0,
      Math.round((peakDate.getTime() - now.getTime()) / 86_400_000)
    );
    const moonAtPeak = computeMoonPhaseInfo(peakDate);

    let status: 'active' | 'upcoming' | 'inactive' = 'inactive';
    let statusLabelSk = 'Mimo hlavného obdobia';

    if (isActive) {
      status = 'active';
      statusLabelSk = daysUntilPeak <= 2 ? 'Maximum v týchto dňoch' : 'Aktívny roj';
    } else if (daysUntilPeak <= 35) {
      status = 'upcoming';
      statusLabelSk = `Blíži sa (o ${daysUntilPeak} dní)`;
    }

    return {
      ...shower,
      status,
      statusLabelSk,
      daysUntilPeak,
      nextPeakDateIso: peakDate.toISOString().slice(0, 10),
      peakMoonIlluminationPct: moonAtPeak.illuminationPct,
      peakMoonPhaseSk: moonAtPeak.phaseNameSk,
    };
  }).sort((a, b) => a.daysUntilPeak - b.daysUntilPeak);
}
