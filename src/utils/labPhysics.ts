/**
 * Fyzikálne a astronomické výpočty pre Laboratórium Orion.
 * Všetky modely rešpektujú známe fyzikálne zákony; pri zjednodušených modeloch je táto skutočnosť explicitne označená.
 */

export const G_CONST = 6.6743e-11; // m^3 kg^-1 s^-2
export const C_LIGHT = 2.99792458e8; // m/s
export const SOLAR_MASS_KG = 1.98847e30; // kg
export const EARTH_MASS_KG = 5.9722e24; // kg
export const AU_METERS = 1.495978707e11; // m
export const WIEN_B = 2.897771955e-3; // m·K
export const PLANCK_H = 6.62607015e-34; // J·s
export const BOLTZMANN_K = 1.380649e-23; // J/K

export interface OrbitSimulationResult {
  periodYears: number;
  periodDays: number;
  meanVelocityKmS: number;
  perihelionAu: number;
  aphelionAu: number;
  perihelionVelocityKmS: number;
  aphelionVelocityKmS: number;
  isSimplifiedModel: boolean;
  modelNoteSk: string;
}

export function computeKeplerOrbit(
  semiMajorAxisAu: number,
  eccentricity: number,
  starMassSolar: number
): OrbitSimulationResult {
  const a = Math.max(0.05, semiMajorAxisAu);
  const e = Math.max(0, Math.min(0.95, eccentricity));
  const m = Math.max(0.08, starMassSolar);

  const periodYears = Math.sqrt(Math.pow(a, 3) / m);
  const periodDays = periodYears * 365.25;

  const mu = G_CONST * m * SOLAR_MASS_KG;
  const aMeters = a * AU_METERS;
  const rPeri = a * (1 - e);
  const rAph = a * (1 + e);

  const vMean = Math.sqrt(mu / aMeters) / 1000;
  const vPeri = Math.sqrt(mu * (2 / (rPeri * AU_METERS) - 1 / aMeters)) / 1000;
  const vAph = Math.sqrt(mu * (2 / (rAph * AU_METERS) - 1 / aMeters)) / 1000;

  return {
    periodYears: Number(periodYears.toFixed(3)),
    periodDays: Math.round(periodDays),
    meanVelocityKmS: Number(vMean.toFixed(2)),
    perihelionAu: Number(rPeri.toFixed(3)),
    aphelionAu: Number(rAph.toFixed(3)),
    perihelionVelocityKmS: Number(vPeri.toFixed(2)),
    aphelionVelocityKmS: Number(vAph.toFixed(2)),
    isSimplifiedModel: true,
    modelNoteSk: 'Dvojteliesový Keplerov model v rovine (zanedbáva gravitačné poruchy ostatných planét).',
  };
}

export interface GravityForceResult {
  forceNewtons: number;
  orbitalVelocityKmS: number;
  escapeVelocityKmS: number;
  surfaceAccelMS2: number;
}

export function computeNewtonGravity(
  mass1EarthMasses: number,
  mass2Kg: number,
  distanceKm: number
): GravityForceResult {
  const m1Kg = Math.max(0.001, mass1EarthMasses) * EARTH_MASS_KG;
  const m2 = Math.max(1, mass2Kg);
  const rMeters = Math.max(500, distanceKm) * 1000;

  const forceNewtons = (G_CONST * m1Kg * m2) / (rMeters * rMeters);
  const orbitalVelocityKmS = Math.sqrt((G_CONST * m1Kg) / rMeters) / 1000;
  const escapeVelocityKmS = Math.sqrt((2 * G_CONST * m1Kg) / rMeters) / 1000;
  const surfaceAccelMS2 = (G_CONST * m1Kg) / (rMeters * rMeters);

  return {
    forceNewtons,
    orbitalVelocityKmS: Number(orbitalVelocityKmS.toFixed(2)),
    escapeVelocityKmS: Number(escapeVelocityKmS.toFixed(2)),
    surfaceAccelMS2: Number(surfaceAccelMS2.toFixed(3)),
  };
}

export interface EclipseSimulationResult {
  eclipseKind: 'none' | 'partial' | 'total' | 'annular';
  eclipseLabelSk: string;
  sunAngularArcmin: number;
  moonAngularArcmin: number;
  ratioMoonToSun: number;
  isSimplifiedModel: boolean;
}

export function computeEclipseGeometry(
  moonDistanceKm: number,
  alignmentOffsetDeg: number
): EclipseSimulationResult {
  const dMoon = Math.max(356000, Math.min(407000, moonDistanceKm));
  const offset = Math.abs(alignmentOffsetDeg);

  // Mean apparent diameters in arcminutes
  const sunAngularArcmin = 31.98;
  const moonRadiusKm = 1737.4;
  const moonAngularArcmin = (2 * Math.atan(moonRadiusKm / dMoon) * 180) / Math.PI * 60;
  const ratio = moonAngularArcmin / sunAngularArcmin;

  let eclipseKind: EclipseSimulationResult['eclipseKind'] = 'none';
  let eclipseLabelSk = 'Bez zatmenia (telesá nie sú v priamke)';

  if (offset <= 0.15) {
    if (ratio >= 1.0) {
      eclipseKind = 'total';
      eclipseLabelSk = 'Úplné zatmenie Slnka (Mesiac plne zakryje fotosféru a odhalí korónu)';
    } else {
      eclipseKind = 'annular';
      eclipseLabelSk = 'Prstencové zatmenie Slnka (Mesiac je v apogeu a zostane ohnivý prstenec)';
    }
  } else if (offset <= 0.53) {
    eclipseKind = 'partial';
    eclipseLabelSk = 'Čiastočné zatmenie (pozorovateľ je v polotieni – penumbre)';
  }

  return {
    eclipseKind,
    eclipseLabelSk,
    sunAngularArcmin: Number(sunAngularArcmin.toFixed(2)),
    moonAngularArcmin: Number(moonAngularArcmin.toFixed(2)),
    ratioMoonToSun: Number(ratio.toFixed(3)),
    isSimplifiedModel: true,
  };
}

export interface StellarLifecycleResult {
  massSolar: number;
  luminositySolar: number;
  surfaceTempK: number;
  spectralClass: 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';
  mainSequenceLifetimeGyr: number;
  endStateSk: string;
  supernovaCapable: boolean;
  isSimplifiedModel: boolean;
}

export function computeStellarLifecycle(massSolar: number): StellarLifecycleResult {
  const m = Math.max(0.1, Math.min(60, massSolar));
  const luminositySolar = Math.pow(m, 3.5);
  const radiusSolar = m <= 1 ? Math.pow(m, 0.8) : Math.pow(m, 0.57);
  const tempK = Math.round(5772 * Math.pow(luminositySolar / (radiusSolar * radiusSolar), 0.25));
  const lifetimeGyr = 10 * Math.pow(m, -2.5);

  let spectralClass: StellarLifecycleResult['spectralClass'] = 'G';
  if (tempK >= 30000) spectralClass = 'O';
  else if (tempK >= 10000) spectralClass = 'B';
  else if (tempK >= 7500) spectralClass = 'A';
  else if (tempK >= 6000) spectralClass = 'F';
  else if (tempK >= 5200) spectralClass = 'G';
  else if (tempK >= 3700) spectralClass = 'K';
  else spectralClass = 'M';

  let endStateSk = 'Pomaly chladnúci biely trpaslík (C/O)';
  if (m < 0.5) {
    endStateSk = 'Hélicový biely trpaslík (po biliónoch rokov)';
  } else if (m >= 8 && m < 20) {
    endStateSk = 'Supernova typu II a rotujúca neutrónová hviezda (pulzar)';
  } else if (m >= 20) {
    endStateSk = 'Kolaps jadra (hypernova / supernova) → hviezdna čierna diera';
  }

  return {
    massSolar: Number(m.toFixed(2)),
    luminositySolar: Number(luminositySolar.toFixed(2)),
    surfaceTempK: tempK,
    spectralClass,
    mainSequenceLifetimeGyr: Number(lifetimeGyr.toFixed(3)),
    endStateSk,
    supernovaCapable: m >= 8,
    isSimplifiedModel: true,
  };
}

export interface BlackHoleResult {
  massSolar: number;
  schwarzschildRadiusKm: number;
  photonSphereKm: number;
  timeDilationFactorAtRatio: number; // sqrt(1 - Rs/r)
  tidalAccelRatioRelative: number;
  isSimplifiedModel: boolean;
}

export function computeBlackHolePhysics(
  massSolar: number,
  distanceInRsUnits: number
): BlackHoleResult {
  const m = Math.max(3, massSolar);
  const rRatio = Math.max(1.05, distanceInRsUnits);

  const rsMeters = (2 * G_CONST * m * SOLAR_MASS_KG) / (C_LIGHT * C_LIGHT);
  const rsKm = rsMeters / 1000;
  const photonSphereKm = 1.5 * rsKm;
  const dilationFactor = Math.sqrt(Math.max(0, 1 - 1 / rRatio));
  const tidalRelative = 100 / Math.pow(m, 2); // Tidal force at horizon drops as 1/M^2

  return {
    massSolar: m,
    schwarzschildRadiusKm: Number(rsKm.toFixed(2)),
    photonSphereKm: Number(photonSphereKm.toFixed(2)),
    timeDilationFactorAtRatio: Number(dilationFactor.toFixed(4)),
    tidalAccelRatioRelative: Number(tidalRelative.toFixed(4)),
    isSimplifiedModel: true,
  };
}

export interface CosmologyResult {
  hubbleConstant: number;
  distanceMpc: number;
  recessionVelocityKmS: number;
  approxRedshiftZ: number;
  hubbleTimeGyr: number;
  isSimplifiedModel: boolean;
}

export function computeCosmologyExpansion(
  distanceMpc: number,
  hubbleConstant: number = 70
): CosmologyResult {
  const d = Math.max(1, distanceMpc);
  const h0 = Math.max(50, Math.min(90, hubbleConstant));
  const v = h0 * d;
  const cKmS = C_LIGHT / 1000;
  const z = v / cKmS;
  const mpcMeters = 3.085677581e22;
  const h0PerSec = (h0 * 1000) / mpcMeters;
  const hubbleTimeGyr = 1 / h0PerSec / (365.25 * 86400 * 1e9);

  return {
    hubbleConstant: h0,
    distanceMpc: d,
    recessionVelocityKmS: Math.round(v),
    approxRedshiftZ: Number(z.toFixed(4)),
    hubbleTimeGyr: Number(hubbleTimeGyr.toFixed(2)),
    isSimplifiedModel: true,
  };
}

export interface ExoplanetTransitResult {
  transitDepthFraction: number;
  transitDepthPct: number;
  transitDepthPpm: number;
  equilibriumTempK: number;
  inHabitableZone: boolean;
}

export function computeExoplanetTransit(
  planetRadiusEarth: number,
  starRadiusSolar: number,
  orbitalDistanceAu: number,
  starTempK: number = 5772
): ExoplanetTransitResult {
  const rpMeters = Math.max(0.3, planetRadiusEarth) * 6.371e6;
  const rStarMeters = Math.max(0.1, starRadiusSolar) * 6.957e8;
  const ratio = rpMeters / rStarMeters;
  const depth = ratio * ratio;

  // Simplified radiative equilibrium temperature (Bond albedo = 0.3)
  const aMeters = Math.max(0.02, orbitalDistanceAu) * AU_METERS;
  const tEq = starTempK * Math.sqrt(rStarMeters / (2 * aMeters)) * Math.pow(0.7, 0.25);

  const lStarSolar = Math.pow(starRadiusSolar, 2) * Math.pow(starTempK / 5772, 4);
  const innerHz = 0.95 * Math.sqrt(lStarSolar);
  const outerHz = 1.67 * Math.sqrt(lStarSolar);

  return {
    transitDepthFraction: depth,
    transitDepthPct: Number((depth * 100).toFixed(4)),
    transitDepthPpm: Math.round(depth * 1_000_000),
    equilibriumTempK: Math.round(tEq),
    inHabitableZone: orbitalDistanceAu >= innerHz && orbitalDistanceAu <= outerHz,
  };
}

export interface SpectrumPoint {
  wavelengthNm: number;
  normalizedIntensity: number;
}

export function computePlanckSpectrum(temperatureK: number): {
  wienPeakNm: number;
  colorClassSk: string;
  curve: SpectrumPoint[];
} {
  const temp = Math.max(2000, Math.min(25000, temperatureK));
  const peakNm = (WIEN_B / temp) * 1e9;

  const wavelengths: number[] = [];
  for (let nm = 380; nm <= 740; nm += 20) {
    wavelengths.push(nm);
  }

  const rawValues = wavelengths.map((nm) => {
    const lambda = nm * 1e-9;
    const exponent = (PLANCK_H * C_LIGHT) / (lambda * BOLTZMANN_K * temp);
    const val = (1 / Math.pow(lambda, 5)) / (Math.exp(Math.min(exponent, 50)) - 1);
    return { nm, val };
  });

  const maxVal = Math.max(...rawValues.map((v) => v.val), 1e-30);
  const curve = rawValues.map((v) => ({
    wavelengthNm: v.nm,
    normalizedIntensity: Number(((v.val / maxVal) * 100).toFixed(1)),
  }));

  let colorClassSk = 'Žlto-biela (podobná Slnku, ~5 800 K)';
  if (temp < 3900) colorClassSk = 'Oranžovo-červená (trieda M/K)';
  else if (temp < 5300) colorClassSk = 'Oranžová (trieda K)';
  else if (temp < 6200) colorClassSk = 'Žlto-biela (trieda G)';
  else if (temp < 8500) colorClassSk = 'Čisto biela (trieda F/A)';
  else colorClassSk = 'Modro-biela horúca hviezda (trieda B/O)';

  return {
    wienPeakNm: Math.round(peakNm),
    colorClassSk,
    curve,
  };
}

export interface TelescopeOpticsResult {
  magnification: number;
  focalRatio: number;
  exitPupilMm: number;
  dawesLimitArcsec: number;
  maxUsefulMagnification: number;
  lightGatheringVsEye: number;
  isExceedingUsefulLimit: boolean;
}

export function computeTelescopeOptics(
  apertureMm: number,
  focalLengthMm: number,
  eyepieceMm: number,
  barlowFactor: number = 1
): TelescopeOpticsResult {
  const d = Math.max(30, apertureMm);
  const f = Math.max(100, focalLengthMm) * Math.max(1, barlowFactor);
  const ok = Math.max(2, eyepieceMm);

  const magnification = f / ok;
  const focalRatio = focalLengthMm / d;
  const exitPupilMm = d / magnification;
  const dawesLimitArcsec = 116 / d;
  const maxUsefulMagnification = d * 2;
  const lightGatheringVsEye = Math.pow(d / 7, 2);

  return {
    magnification: Number(magnification.toFixed(1)),
    focalRatio: Number(focalRatio.toFixed(1)),
    exitPupilMm: Number(exitPupilMm.toFixed(2)),
    dawesLimitArcsec: Number(dawesLimitArcsec.toFixed(2)),
    maxUsefulMagnification: Math.round(maxUsefulMagnification),
    lightGatheringVsEye: Math.round(lightGatheringVsEye),
    isExceedingUsefulLimit: magnification > maxUsefulMagnification,
  };
}

export function computeAngularSizeKm(angularArcsec: number, distanceKm: number): number {
  const rad = (angularArcsec / 3600) * (Math.PI / 180);
  return Math.round(rad * distanceKm);
}
