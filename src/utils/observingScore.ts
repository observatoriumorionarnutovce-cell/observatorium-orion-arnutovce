import { WeatherNumericSnapshot } from '../data/observatoryData';
import { ObservingSite } from '../types/observing';
import {
  ARNUTOVCE_COORDS,
  AstronomicalSnapshot,
  computeAstronomicalSnapshot,
} from './astronomy';

export type ObservingTargetId = 'planets' | 'moon' | 'deepSky' | 'astrophotography';

export type FactorImpact = 'positive' | 'neutral' | 'negative';

export interface ScoreFactor {
  id: string;
  label: string;
  valueText: string;
  impact: FactorImpact;
  pointsDelta: number;
  note: string;
}

export interface TargetObservingScore {
  id: ObservingTargetId;
  titleSk: string;
  subtitleSk: string;
  score: number | null;
  ratingSk: string;
  summarySk: string;
  factors: ScoreFactor[];
}

export interface ObservingScoresReport {
  available: boolean;
  evaluatedAtIso: string;
  siteId: string;
  siteName: string;
  sharedForecastDisclosure: string;
  dewSpreadC: number | null;
  overallBestTargetId: ObservingTargetId | null;
  scores: Record<ObservingTargetId, TargetObservingScore>;
  orderedScores: TargetObservingScore[];
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getScoreRatingSk(score: number | null): string {
  if (score === null) return 'Nedostupné';
  if (score >= 82) return 'Výborné';
  if (score >= 65) return 'Dobré';
  if (score >= 45) return 'Priemerné';
  if (score >= 22) return 'Slabé';
  return 'Nevhodné';
}

function getSiteHorizonBonus(
  targetId: ObservingTargetId,
  site?: ObservingSite
): { delta: number; note: string; label: string } {
  if (!site) {
    return {
      delta: 0,
      label: 'Arnutovce (Bortle 4)',
      note: 'Štandardná vidiecka obloha Bortle 4.',
    };
  }
  if (site.id === 'site-dolny-kraj') {
    if (targetId === 'deepSky' || targetId === 'astrophotography') {
      return {
        delta: 3,
        label: 'Dolný kraj (522 m)',
        note: 'Najtmavší južný obzor bez lámp (+3 body pre hlboký vesmír).',
      };
    }
    return {
      delta: 1,
      label: 'Dolný kraj (522 m)',
      note: 'Tichý okraj obce mimo priameho osvetlenia.',
    };
  }
  if (site.id === 'site-vysny-kraj') {
    if (targetId === 'moon' || targetId === 'planets') {
      return {
        delta: 2,
        label: 'Vyšný kraj (535 m)',
        note: 'Vyvýšený otvorený obzor pomáha nízko položeným planétam a Mesiacu.',
      };
    }
    return {
      delta: 1,
      label: 'Vyšný kraj (535 m)',
      note: 'Široký obzor s mierne exponovanejším vetrom.',
    };
  }
  // site-luka-pred-domom
  if (targetId === 'astrophotography') {
    return {
      delta: 2,
      label: 'Lúka pred domom (515 m)',
      note: 'Stabilný bezbariérový podklad a dostupné 230 V napájanie pre techniku.',
    };
  }
  return {
    delta: 0,
    label: 'Lúka pred domom (515 m)',
    note: 'Domovské zázemie s dobrým výhľadom na juh.',
  };
}

function buildUnavailableReport(
  astro: AstronomicalSnapshot,
  site?: ObservingSite
): ObservingScoresReport {
  const siteLabel = site?.name ?? 'Arnutovce';
  const makeUnavailable = (
    id: ObservingTargetId,
    titleSk: string,
    subtitleSk: string
  ): TargetObservingScore => ({
    id,
    titleSk,
    subtitleSk,
    score: null,
    ratingSk: 'Nedostupné',
    summarySk: 'Chýbajú potvrdené meteorologické údaje z Open-Meteo — skóre sa nevypočíta.',
    factors: [
      {
        id: 'weather-missing',
        label: 'Meteorológia (Open-Meteo)',
        valueText: 'Nedostupné',
        impact: 'negative',
        pointsDelta: 0,
        note: 'Bez oblačnosti, vetra a vlhkosti nemožno seriózne hodnotiť podmienky.',
      },
      {
        id: 'astro-darkness',
        label: 'Astronomická tma',
        valueText:
          astro.sunPosition.altitudeDeg <= -18
            ? 'Plná tma'
            : `Slnko ${astro.sunPosition.altitudeDeg.toFixed(1)}°`,
        impact: astro.sunPosition.altitudeDeg <= -18 ? 'positive' : 'neutral',
        pointsDelta: 0,
        note: astro.sunEvents.hasAstronomicalNight
          ? `Astronomická noc ${astro.sunEvents.astronomicalDuskFormatted} – ${astro.sunEvents.astronomicalDawnFormatted}.`
          : 'V lete bez plnej astronomickej tmy.',
      },
    ],
  });

  const planets = makeUnavailable('planets', 'Pozorovanie planét', 'Jupiter, Saturn, Venuša');
  const moon = makeUnavailable('moon', 'Pozorovanie Mesiaca', 'Krátery, moria a terminátor');
  const deepSky = makeUnavailable('deepSky', 'Deep-sky objekty', 'Galaxie, hmloviny, hviezdokopy');
  const astrophotography = makeUnavailable(
    'astrophotography',
    'Astrofotografia',
    'Dlhé expozície a montáž EQ3'
  );

  return {
    available: false,
    evaluatedAtIso: astro.timestampIso,
    siteId: site?.id ?? 'site-luka-pred-domom',
    siteName: siteLabel,
    sharedForecastDisclosure:
      'Predpoveď počasia Open-Meteo je spoločná pre oblasť Arnutoviec (48,99° N, 20,53° E).',
    dewSpreadC: null,
    overallBestTargetId: null,
    scores: { planets, moon, deepSky, astrophotography },
    orderedScores: [planets, moon, deepSky, astrophotography],
  };
}

export interface ComputeObservingScoresInput {
  weatherRaw?: WeatherNumericSnapshot;
  astroSnapshot?: AstronomicalSnapshot;
  site?: ObservingSite;
  date?: Date;
}

/**
 * Computes transparent 0–100 observing scores for planets, Moon, deep-sky, and astrophotography.
 */
export function computeObservingScores(
  input: ComputeObservingScoresInput
): ObservingScoresReport {
  const evalDate = input.date ?? new Date();
  const astro =
    input.astroSnapshot ??
    computeAstronomicalSnapshot(
      evalDate,
      ARNUTOVCE_COORDS.latitude,
      ARNUTOVCE_COORDS.longitude,
      ARNUTOVCE_COORDS.timeZone
    );

  if (!input.weatherRaw) {
    return buildUnavailableReport(astro, input.site);
  }

  const w = input.weatherRaw;
  const dewSpreadC = Number((w.tempC - w.dewPointC).toFixed(1));
  const sunAlt = astro.sunPosition.altitudeDeg;
  const moonAlt = astro.moonPosition.altitudeDeg;
  const moonIllum = astro.moonPhase.illuminationPct;

  const isAstroDark = sunAlt <= -18;
  const isNauticalOrAstro = sunAlt <= -12;
  const isCivilTwilight = sunAlt > -12 && sunAlt <= -0.833;
  const isDaylight = sunAlt > -0.833;

  // 1. Planets Score (seeing/wind stability, clouds, precip, humidity, dark sky/twilight)
  const evaluatePlanets = (): TargetObservingScore => {
    let score = 96;
    const factors: ScoreFactor[] = [];

    // Clouds
    let cloudDelta = 0;
    if (w.cloudsPct > 15) {
      cloudDelta = -Math.round((w.cloudsPct - 15) * 0.92);
    } else if (w.cloudsPct <= 10) {
      cloudDelta = 2;
    }
    score += cloudDelta;
    factors.push({
      id: 'clouds',
      label: 'Oblačnosť',
      valueText: `${w.cloudsPct} %`,
      impact: w.cloudsPct <= 25 ? 'positive' : w.cloudsPct <= 50 ? 'neutral' : 'negative',
      pointsDelta: cloudDelta,
      note:
        w.cloudsPct <= 20
          ? 'Minimálna oblačnosť umožňuje nerušené sledovanie planetárnych detailov.'
          : w.cloudsPct <= 55
          ? 'Medzery v oblakoch umožnia krátke pohľady na jasné planéty.'
          : 'Silná oblačnosť zakrýva planéty.',
    });

    // Precipitation
    let precipDelta = 0;
    if (w.precipMm > 0) precipDelta = -55;
    else if (w.precipProbPct >= 60) precipDelta = -35;
    else if (w.precipProbPct >= 30) precipDelta = -12;
    score += precipDelta;
    factors.push({
      id: 'precip',
      label: 'Zrážky',
      valueText: `${w.precipProbPct} % · ${w.precipMm.toFixed(1)} mm`,
      impact: precipDelta === 0 ? 'positive' : precipDelta >= -15 ? 'neutral' : 'negative',
      pointsDelta: precipDelta,
      note:
        precipDelta === 0
          ? 'Bez zrážok — bezpečné pre otvorenie zrkadla ďalekohľadu.'
          : 'Riziko alebo výskyt zrážok bráni rozloženiu optiky.',
    });

    // Wind (high magnification planets suffer from mount vibration)
    let windDelta = 0;
    if (w.windMs <= 2.5) windDelta = 2;
    else if (w.windMs > 3.5 && w.windMs <= 6) windDelta = -Math.round((w.windMs - 3.5) * 4);
    else if (w.windMs > 6) windDelta = -Math.round(10 + (w.windMs - 6) * 5.5);
    score += windDelta;
    factors.push({
      id: 'wind',
      label: 'Vietor',
      valueText: `${w.windMs.toFixed(1)} m/s`,
      impact: w.windMs <= 3.5 ? 'positive' : w.windMs <= 6 ? 'neutral' : 'negative',
      pointsDelta: windDelta,
      note:
        w.windMs <= 3.5
          ? 'Pokojný vietor zabezpečuje stabilný obraz aj pri 130× zväčšení.'
          : 'Nárazy vetra rozochvievajú obraz planét vo vysokom zväčšení.',
    });

    // Dew / Humidity
    let dewDelta = 0;
    if (dewSpreadC <= 1.5 || w.humidityPct >= 90) dewDelta = -12;
    else if (dewSpreadC <= 3.0 || w.humidityPct >= 82) dewDelta = -5;
    score += dewDelta;
    factors.push({
      id: 'dew',
      label: 'Vlhkosť a rosný bod',
      valueText: `${w.humidityPct} % (ΔT ${dewSpreadC.toFixed(1)} °C)`,
      impact: dewDelta === 0 ? 'positive' : dewDelta >= -6 ? 'neutral' : 'negative',
      pointsDelta: dewDelta,
      note:
        dewDelta === 0
          ? 'Bezpečná rezerva od rosného bodu — nízke riziko zarosenia.'
          : 'Blízkosť rosného bodu zvyšuje riziko rosenia okulárov a sekundárneho zrkadla.',
    });

    // Darkness (planets tolerate bright twilight well, daylight hurts contrast)
    let darkDelta = 0;
    if (isDaylight) darkDelta = -45;
    else if (isCivilTwilight) darkDelta = -12;
    score += darkDelta;
    factors.push({
      id: 'darkness',
      label: 'Svetlo / tma',
      valueText: isAstroDark
        ? 'Astronomická tma'
        : isNauticalOrAstro
        ? 'Súmrak'
        : isCivilTwilight
        ? 'Podvečerný súmrak'
        : 'Denné svetlo',
      impact: darkDelta === 0 ? 'positive' : darkDelta >= -15 ? 'neutral' : 'negative',
      pointsDelta: darkDelta,
      note: isDaylight
        ? `Slnko je nad obzorom (${sunAlt.toFixed(1)}°). Planéty najlepšie vyniknú po západe Slnka (${astro.sunEvents.sunsetFormatted}).`
        : 'Jasné planéty (Jupiter, Saturn, Venuša) dobre kontrastujú aj pri svite Mesiaca.',
    });

    const siteMod = getSiteHorizonBonus('planets', input.site);
    score += siteMod.delta;
    if (siteMod.delta !== 0) {
      factors.push({
        id: 'site',
        label: siteMod.label,
        valueText: `+${siteMod.delta} b`,
        impact: 'positive',
        pointsDelta: siteMod.delta,
        note: siteMod.note,
      });
    }

    if (w.precipMm > 0 || w.cloudsPct >= 88) {
      score = Math.min(score, 16);
    }

    const finalScore = clampScore(score);
    return {
      id: 'planets',
      titleSk: 'Pozorovanie planét',
      subtitleSk: 'Jupiter, Saturn, Mars a Venuša',
      score: finalScore,
      ratingSk: getScoreRatingSk(finalScore),
      summarySk:
        finalScore >= 70
          ? 'Priaznivé podmienky na detaily planetárnych kotúčikov a Galileových mesiacov.'
          : finalScore >= 45
          ? 'Planéty sú pozorovateľné s obmedzením oblačnosti alebo chvenia vzduchu.'
          : 'Aktuálne podmienky neumožňujú kvalitné planetárne pozorovanie.',
      factors,
    };
  };

  // 2. Moon Score (Moon altitude + illumination + clouds + precip + wind)
  const evaluateMoon = (): TargetObservingScore => {
    let score = 95;
    const factors: ScoreFactor[] = [];

    // Moon above horizon & phase
    let moonTargetDelta = 0;
    if (moonIllum <= 3) {
      moonTargetDelta = -70;
    } else if (moonAlt <= -1) {
      moonTargetDelta = -65;
    } else if (moonAlt < 12) {
      moonTargetDelta = -18;
    } else if (moonIllum >= 20 && moonIllum <= 80) {
      moonTargetDelta = 4; // Best terminator shadow relief
    } else if (moonIllum > 90) {
      moonTargetDelta = -5; // Flat lighting at full moon
    }
    score += moonTargetDelta;
    factors.push({
      id: 'moon-visibility',
      label: 'Poloha a fáza Mesiaca',
      valueText: `${moonIllum} % · výška ${moonAlt.toFixed(0)}°`,
      impact:
        moonTargetDelta >= 0 ? 'positive' : moonTargetDelta >= -20 ? 'neutral' : 'negative',
      pointsDelta: moonTargetDelta,
      note:
        moonIllum <= 3
          ? 'Mesiac je v nove (takmer neosvetlený kotúč).'
          : moonAlt <= -1
          ? `Mesiac je aktuálne pod obzorom (východ: ${astro.moonEvents.moonriseFormatted}).`
          : moonIllum >= 20 && moonIllum <= 80
          ? 'Výrazné tiene pozdĺž terminátora dodávajú kráterom vysoký kontrast.'
          : moonIllum > 90
          ? 'Kotúč je blízko splnu — ostré lúče kráterov, odporúčaný mesačný filter.'
          : 'Mesiac je nad obzorom.',
    });

    // Clouds (Moon shines through thin clouds better than DSO, but thick clouds block it)
    let cloudDelta = 0;
    if (w.cloudsPct > 20) {
      cloudDelta = -Math.round((w.cloudsPct - 20) * 0.9);
    }
    score += cloudDelta;
    factors.push({
      id: 'clouds',
      label: 'Oblačnosť',
      valueText: `${w.cloudsPct} %`,
      impact: w.cloudsPct <= 30 ? 'positive' : w.cloudsPct <= 60 ? 'neutral' : 'negative',
      pointsDelta: cloudDelta,
      note:
        w.cloudsPct <= 30
          ? 'Čistá obloha pre detailný povrch Mesiaca.'
          : 'Oblačnosť znižuje kontrast a zakrýva mesačný disk.',
    });

    // Precipitation
    let precipDelta = 0;
    if (w.precipMm > 0) precipDelta = -55;
    else if (w.precipProbPct >= 60) precipDelta = -35;
    else if (w.precipProbPct >= 30) precipDelta = -10;
    score += precipDelta;
    factors.push({
      id: 'precip',
      label: 'Zrážky',
      valueText: `${w.precipProbPct} % · ${w.precipMm.toFixed(1)} mm`,
      impact: precipDelta === 0 ? 'positive' : 'negative',
      pointsDelta: precipDelta,
      note:
        precipDelta === 0
          ? 'Bez zrážok.'
          : 'Zrážky neumožňujú bezpečné používanie ďalekohľadu.',
    });

    // Wind & Dew
    let windDewDelta = 0;
    if (w.windMs > 5.5) windDewDelta -= Math.round((w.windMs - 5.5) * 4.5);
    if (dewSpreadC <= 1.5) windDewDelta -= 8;
    score += windDewDelta;
    factors.push({
      id: 'wind-dew',
      label: 'Vietor a rosa',
      valueText: `${w.windMs.toFixed(1)} m/s · ΔT ${dewSpreadC.toFixed(1)} °C`,
      impact: windDewDelta === 0 ? 'positive' : windDewDelta >= -8 ? 'neutral' : 'negative',
      pointsDelta: windDewDelta,
      note:
        windDewDelta === 0
          ? 'Stabilný vzduch bez výrazného rosenia.'
          : 'Silnejší vietor alebo riziko rosy obmedzuje dlhšie pozorovanie.',
    });

    // Daylight minor reduction (Moon is visible in late afternoon, best after sunset)
    let lightDelta = 0;
    if (isDaylight) lightDelta = -15;
    score += lightDelta;
    if (lightDelta < 0) {
      factors.push({
        id: 'daylight',
        label: 'Denný kontrast',
        valueText: `Slnko ${sunAlt.toFixed(1)}°`,
        impact: 'neutral',
        pointsDelta: lightDelta,
        note: 'Denná obloha znižuje kontrast jemných morských útvarov.',
      });
    }

    if (w.precipMm > 0 || w.cloudsPct >= 90 || moonAlt <= -1 || moonIllum <= 3) {
      score = Math.min(score, moonAlt <= -1 || moonIllum <= 3 ? 25 : 16);
    }

    const finalScore = clampScore(score);
    return {
      id: 'moon',
      titleSk: 'Pozorovanie Mesiaca',
      subtitleSk: `${astro.moonPhase.phaseNameSk} · ${moonIllum} %`,
      score: finalScore,
      ratingSk: getScoreRatingSk(finalScore),
      summarySk:
        moonAlt <= -1
          ? `Mesiac je pod obzorom — najbližší východ ${astro.moonEvents.moonriseFormatted}.`
          : finalScore >= 70
          ? 'Výrazný kontrast kráterov a pohorí pozdĺž lunárneho terminátora.'
          : 'Podmienené pozorovanie podľa aktuálnej oblačnosti alebo polohy Mesiaca.',
      factors,
    };
  };

  // 3. Deep-Sky Score (Very sensitive to clouds, Moon brightness above horizon, and astronomical darkness)
  const evaluateDeepSky = (): TargetObservingScore => {
    let score = 97;
    const factors: ScoreFactor[] = [];

    // Clouds
    let cloudDelta = 0;
    if (w.cloudsPct > 10) {
      cloudDelta = -Math.round((w.cloudsPct - 10) * 1.1);
    }
    score += cloudDelta;
    factors.push({
      id: 'clouds',
      label: 'Oblačnosť',
      valueText: `${w.cloudsPct} %`,
      impact: w.cloudsPct <= 15 ? 'positive' : w.cloudsPct <= 35 ? 'neutral' : 'negative',
      pointsDelta: cloudDelta,
      note:
        w.cloudsPct <= 15
          ? 'Jasná obloha nutná pre slabé galaxie a difúzne hmloviny.'
          : 'Aj riedka oblačnosť rýchlo maže jemné detaily objektov hlbokého vesmíru.',
    });

    // Astronomical darkness
    let darkDelta = 0;
    if (isDaylight) darkDelta = -70;
    else if (isCivilTwilight) darkDelta = -45;
    else if (!isAstroDark) darkDelta = -18;
    score += darkDelta;
    factors.push({
      id: 'astro-darkness',
      label: 'Astronomická tma',
      valueText: isAstroDark
        ? 'Plná tma (Slnko < -18°)'
        : `Slnko ${sunAlt.toFixed(1)}°`,
      impact: isAstroDark ? 'positive' : darkDelta >= -20 ? 'neutral' : 'negative',
      pointsDelta: darkDelta,
      note: isAstroDark
        ? `Astronomická noc ${astro.sunEvents.astronomicalDuskFormatted} – ${astro.sunEvents.astronomicalDawnFormatted}.`
        : astro.sunEvents.hasAstronomicalNight
        ? `Plná astronomická tma nastáva od ${astro.sunEvents.astronomicalDuskFormatted} do ${astro.sunEvents.astronomicalDawnFormatted}.`
        : 'V období letného slnovratu Slnko v Arnutovciach neklesne pod -18°.',
    });

    // Moon interference (only matters strongly when Moon is above horizon!)
    let moonDelta = 0;
    if (moonAlt > 0) {
      if (moonIllum >= 75) moonDelta = -34;
      else if (moonIllum >= 45) moonDelta = -20;
      else if (moonIllum >= 20) moonDelta = -8;
    }
    score += moonDelta;
    factors.push({
      id: 'moon-glare',
      label: 'Vplyv Mesiaca',
      valueText: moonAlt <= 0 ? 'Pod obzorom' : `${moonIllum} % (${moonAlt.toFixed(0)}°)`,
      impact: moonDelta === 0 ? 'positive' : moonDelta >= -10 ? 'neutral' : 'negative',
      pointsDelta: moonDelta,
      note:
        moonAlt <= 0
          ? 'Mesiac je pod obzorom a vôbec neruší tmavú oblohu.'
          : moonIllum >= 50
          ? 'Jasný Mesiac presvetľuje pozadie oblohy a znižuje kontrast galaxií.'
          : 'Slabší mesačný svit mierne obmedzuje len najslabšie hmloviny.',
    });

    // Precip & Humidity/Dew
    let atmoDelta = 0;
    if (w.precipMm > 0 || w.precipProbPct >= 50) atmoDelta -= 45;
    else if (w.precipProbPct >= 25) atmoDelta -= 12;
    if (dewSpreadC <= 1.5 || w.humidityPct >= 88) atmoDelta -= 14;
    else if (w.humidityPct >= 80) atmoDelta -= 6;
    if (w.windMs > 6.5) atmoDelta -= 8;
    score += atmoDelta;
    factors.push({
      id: 'humidity-precip',
      label: 'Vlhkosť, zrážky a vietor',
      valueText: `${w.humidityPct} % · ${w.precipProbPct} % zrážok`,
      impact: atmoDelta === 0 ? 'positive' : atmoDelta >= -10 ? 'neutral' : 'negative',
      pointsDelta: atmoDelta,
      note:
        atmoDelta === 0
          ? 'Transparentný suchší vzduch podporuje kontrast slabých objektov.'
          : 'Vyššia vlhkosť, zrážky alebo vietor znižujú priezračnosť a komfort.',
    });

    const siteMod = getSiteHorizonBonus('deepSky', input.site);
    score += siteMod.delta;
    if (siteMod.delta !== 0) {
      factors.push({
        id: 'site',
        label: siteMod.label,
        valueText: `+${siteMod.delta} b`,
        impact: 'positive',
        pointsDelta: siteMod.delta,
        note: siteMod.note,
      });
    }

    if (w.precipMm > 0 || w.cloudsPct >= 75 || isDaylight) {
      score = Math.min(score, isDaylight ? 18 : 15);
    }

    const finalScore = clampScore(score);
    return {
      id: 'deepSky',
      titleSk: 'Deep-sky objekty',
      subtitleSk: 'Galaxie, hmloviny a hviezdokopy',
      score: finalScore,
      ratingSk: getScoreRatingSk(finalScore),
      summarySk:
        finalScore >= 75
          ? 'Tmavá bezoblačná obloha ideálna pre M42, M31, M13 a slabé hmloviny.'
          : finalScore >= 45
          ? 'Vhodnejšie pre jasnejšie otvorené a guľové hviezdokopy než slabé galaxie.'
          : 'Podmienky aktuálne neprajú objektom hlbokého vesmíru.',
      factors,
    };
  };

  // 4. Astrophotography Score (Strictest on wind, dew, clouds, darkness, moon)
  const evaluateAstroPhoto = (): TargetObservingScore => {
    let score = 96;
    const factors: ScoreFactor[] = [];

    // Clouds
    let cloudDelta = 0;
    if (w.cloudsPct > 10) cloudDelta = -Math.round((w.cloudsPct - 10) * 1.15);
    score += cloudDelta;
    factors.push({
      id: 'clouds',
      label: 'Oblačnosť',
      valueText: `${w.cloudsPct} %`,
      impact: w.cloudsPct <= 15 ? 'positive' : w.cloudsPct <= 35 ? 'neutral' : 'negative',
      pointsDelta: cloudDelta,
      note:
        w.cloudsPct <= 15
          ? 'Stabilná jasná obloha pre dlhé expozičné série.'
          : 'Prechádzajúca oblačnosť prerušuje pointáciu a kazí jednotlivé snímky.',
    });

    // Wind stability on EQ3
    let windDelta = 0;
    if (w.windMs <= 2.5) windDelta = 2;
    else if (w.windMs > 2.5 && w.windMs <= 4.5) windDelta = -Math.round((w.windMs - 2.5) * 6);
    else if (w.windMs > 4.5) windDelta = -Math.round(12 + (w.windMs - 4.5) * 9);
    score += windDelta;
    factors.push({
      id: 'wind',
      label: 'Stabilita montáže (vietor)',
      valueText: `${w.windMs.toFixed(1)} m/s`,
      impact: w.windMs <= 3.0 ? 'positive' : w.windMs <= 5.0 ? 'neutral' : 'negative',
      pointsDelta: windDelta,
      note:
        w.windMs <= 3.0
          ? 'Nízky vietor umožňuje ostré hviezdy pri dlhšej expozícii na EQ3.'
          : 'Silnejší vietor rozochvieva tubus Bresser 130/650 a spôsobuje pretiahnutie hviezd.',
    });

    // Dew point & Humidity (critical for multi-hour imaging)
    let dewDelta = 0;
    if (dewSpreadC <= 1.2 || w.humidityPct >= 90) dewDelta = -24;
    else if (dewSpreadC <= 2.5 || w.humidityPct >= 82) dewDelta = -12;
    else if (dewSpreadC >= 4.0) dewDelta = 2;
    score += dewDelta;
    factors.push({
      id: 'dew',
      label: 'Riziko zarosenia',
      valueText: `ΔT ${dewSpreadC.toFixed(1)} °C · ${w.humidityPct} %`,
      impact: dewDelta >= 0 ? 'positive' : dewDelta >= -12 ? 'neutral' : 'negative',
      pointsDelta: dewDelta,
      note:
        dewDelta >= 0
          ? 'Optika zostane suchá bez potreby intenzívneho vyhrievania.'
          : 'Vysoké riziko zarosenia sekundárneho zrkadla počas dlhšej série snímok.',
    });

    // Darkness & Moon
    let skyDelta = 0;
    if (isDaylight) skyDelta -= 68;
    else if (isCivilTwilight) skyDelta -= 42;
    else if (!isAstroDark) skyDelta -= 15;
    if (moonAlt > 0 && moonIllum >= 65) skyDelta -= 22;
    else if (moonAlt > 0 && moonIllum >= 35) skyDelta -= 10;
    score += skyDelta;
    factors.push({
      id: 'darkness-moon',
      label: 'Tma a svit Mesiaca',
      valueText: isAstroDark
        ? moonAlt > 0
          ? `Tma · Mesiac ${moonIllum} %`
          : 'Plná tma · bez Mesiaca'
        : `Slnko ${sunAlt.toFixed(1)}°`,
      impact: skyDelta === 0 ? 'positive' : skyDelta >= -16 ? 'neutral' : 'negative',
      pointsDelta: skyDelta,
      note:
        skyDelta === 0
          ? 'Optimálny kontrast pozadia bez mesačného gradientu.'
          : isDaylight
          ? `Na fotografovanie hlbokého vesmíru počkajte na tmu po ${astro.sunEvents.astronomicalDuskFormatted}.`
          : 'Súmrak alebo svit Mesiaca vytvára svetelný gradient v pozadí snímok.',
    });

    // Precipitation
    let precipDelta = 0;
    if (w.precipMm > 0 || w.precipProbPct >= 45) precipDelta = -55;
    else if (w.precipProbPct >= 20) precipDelta = -15;
    score += precipDelta;
    if (precipDelta !== 0) {
      factors.push({
        id: 'precip',
        label: 'Pravdepodobnosť zrážok',
        valueText: `${w.precipProbPct} %`,
        impact: 'negative',
        pointsDelta: precipDelta,
        note: 'Riziko dažďa alebo prehánok je pre elektroniku a kameru nebezpečné.',
      });
    }

    const siteMod = getSiteHorizonBonus('astrophotography', input.site);
    score += siteMod.delta;
    if (siteMod.delta !== 0) {
      factors.push({
        id: 'site',
        label: siteMod.label,
        valueText: `+${siteMod.delta} b`,
        impact: 'positive',
        pointsDelta: siteMod.delta,
        note: siteMod.note,
      });
    }

    if (w.precipMm > 0 || w.cloudsPct >= 75 || isDaylight) {
      score = Math.min(score, isDaylight ? 18 : 14);
    }

    const finalScore = clampScore(score);
    return {
      id: 'astrophotography',
      titleSk: 'Astrofotografia',
      subtitleSk: 'Dlhé expozície a kamera ToupSky',
      score: finalScore,
      ratingSk: getScoreRatingSk(finalScore),
      summarySk:
        finalScore >= 75
          ? 'Výborné podmienky na sériu ostrých expozícií bez vetra a zarosenia.'
          : finalScore >= 45
          ? 'Vhodné na kratšie expozície (Mesiac, planéty alebo jasné hviezdokopy).'
          : 'Vysoké riziko rozmazania vetrom, oblačnosťou alebo rosou.',
      factors,
    };
  };

  const planets = evaluatePlanets();
  const moon = evaluateMoon();
  const deepSky = evaluateDeepSky();
  const astrophotography = evaluateAstroPhoto();
  const orderedScores = [planets, moon, deepSky, astrophotography];

  const best = [...orderedScores].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))[0];

  return {
    available: true,
    evaluatedAtIso: astro.timestampIso,
    siteId: input.site?.id ?? 'site-luka-pred-domom',
    siteName: input.site?.name ?? 'Lúka pred domom (Arnutovce)',
    sharedForecastDisclosure:
      'Predpoveď počasia Open-Meteo je spoločná pre oblasť Arnutoviec (48,99° N, 20,53° E) — jednotlivé lokality využívajú spoločné meteorologické dáta.',
    dewSpreadC,
    overallBestTargetId: best ? best.id : null,
    scores: { planets, moon, deepSky, astrophotography },
    orderedScores,
  };
}
