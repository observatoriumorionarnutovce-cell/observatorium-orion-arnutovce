import { EncyclopediaArticle } from '../types/encyclopedia';

export type AstronomicalSourceId =
  | 'NASA JPL Horizons'
  | 'NASA Planetary Fact Sheet'
  | 'ESA Gaia DR3'
  | 'ESA Planck / Herschel'
  | 'SIMBAD (CDS Strasbourg)'
  | 'VizieR Astronomical Catalogs'
  | 'NASA Exoplanet Archive'
  | 'NED (NASA/IPAC)'
  | 'EHT / GRAVITY Collaboration'
  | 'IAU / Minor Planet Center';

export type AstronomicalObjectGroup =
  | 'sun'
  | 'planet'
  | 'moon'
  | 'dwarf_planet'
  | 'asteroid_comet'
  | 'star'
  | 'binary_star'
  | 'cluster'
  | 'nebula'
  | 'galaxy'
  | 'black_hole'
  | 'exoplanet'
  | 'spacecraft'
  | 'cosmology';

export interface AstronomicalProvenance {
  source: AstronomicalSourceId;
  secondarySource?: string;
  dataVersion: string;
  epoch: string;
  uncertaintySk: string;
  measuredVsCompressedSk: string;
}

export interface AstronomicalReferenceRecord {
  id: string;
  nameSk: string;
  objectGroup: AstronomicalObjectGroup;
  diameterKm?: number;
  radiusKm?: number;
  massKg?: number;
  massLabelSk?: string;
  distanceSunAu?: number;
  distanceEarthKm?: number;
  distanceParentKm?: number;
  parentBodyId?: string;
  distanceLy?: number;
  distancePc?: number;
  semiMajorAxisAu?: number;
  orbitalPeriodDays?: number;
  orbitalVelocityKmS?: number;
  inclinationDeg?: number;
  eccentricity?: number;
  axialTiltDeg?: number;
  raHours?: number;
  decDeg?: number;
  uncertainFields?: string[];
  provenance: AstronomicalProvenance;
}

export const LY_PER_PC = 3.261563777;
export const AU_PER_LY = 63241.077;
export const KM_PER_AU = 149_597_870.7;

const SOLAR_PROVENANCE: AstronomicalProvenance = {
  source: 'NASA JPL Horizons',
  secondarySource: 'NASA Planetary Fact Sheet (NSSDC)',
  dataVersion: 'JPL DE440 / 2024.1',
  epoch: 'J2000.0 (Ekliptika)',
  uncertaintySk: '±10⁻⁶ AU (efemeridy polôh), ±0,5 km (priemery)',
  measuredVsCompressedSk:
    'Skutočné dráhy v AU a priemery v km sú zachované v dátach; 3D scéna používa komprimovanú logaritmickú mierku pre viditeľnosť všetkých telies.',
};

const LUNAR_PROVENANCE: AstronomicalProvenance = {
  source: 'NASA JPL Horizons',
  secondarySource: 'JPL Planetary Satellite Ephemeris',
  dataVersion: 'JPL SAT441 / DE440 (2024)',
  epoch: 'J2000.0',
  uncertaintySk: '±1 km (stredná obežná polos), ±0,5–3 km (polomer)',
  measuredVsCompressedSk:
    'Vzdialenosť od materskej planéty (km) je z JPL; v 3D sústave je polomer obežnej dráhy zväčšený mimo prstencov a fotoféry materského telesa.',
};

export const AUTHORITATIVE_REFERENCE_RECORDS: Record<string, AstronomicalReferenceRecord> = {
  sun: {
    id: 'sun',
    nameSk: 'Slnko',
    objectGroup: 'sun',
    diameterKm: 1_392_700,
    radiusKm: 696_350,
    massKg: 1.98847e30,
    massLabelSk: '1,9885 × 10³⁰ kg (1,00 M☉)',
    distanceSunAu: 0,
    distanceEarthKm: 149_597_870.7,
    distanceLy: 0.00001581,
    distancePc: 0.00000485,
    axialTiltDeg: 7.25,
    provenance: {
      source: 'NASA Planetary Fact Sheet',
      secondarySource: 'IAU 2015 Resolution B3',
      dataVersion: 'NASA Sun Fact Sheet (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±100 km (fotosférický polomer)',
      measuredVsCompressedSk:
        'Skutočný priemer Slnka je 109× väčší ako Zem; v 3D prehľade je polomer Slnka vizuálne zmenšený, aby nezakryl vnútorné planéty.',
    },
  },
  mercury: {
    id: 'mercury',
    nameSk: 'Merkúr',
    objectGroup: 'planet',
    diameterKm: 4_879.4,
    radiusKm: 2_439.7,
    massKg: 3.3011e23,
    massLabelSk: '3,301 × 10²³ kg (0,055 M⊕)',
    distanceSunAu: 0.387098,
    semiMajorAxisAu: 0.387098,
    orbitalPeriodDays: 87.969,
    orbitalVelocityKmS: 47.36,
    inclinationDeg: 7.005,
    eccentricity: 0.20563,
    axialTiltDeg: 0.034,
    provenance: SOLAR_PROVENANCE,
  },
  venus: {
    id: 'venus',
    nameSk: 'Venuša',
    objectGroup: 'planet',
    diameterKm: 12_103.6,
    radiusKm: 6_051.8,
    massKg: 4.8675e24,
    massLabelSk: '4,868 × 10²⁴ kg (0,815 M⊕)',
    distanceSunAu: 0.723332,
    semiMajorAxisAu: 0.723332,
    orbitalPeriodDays: 224.701,
    orbitalVelocityKmS: 35.02,
    inclinationDeg: 3.3946,
    eccentricity: 0.006772,
    axialTiltDeg: 177.36,
    provenance: SOLAR_PROVENANCE,
  },
  earth: {
    id: 'earth',
    nameSk: 'Zem',
    objectGroup: 'planet',
    diameterKm: 12_742.0,
    radiusKm: 6_371.0,
    massKg: 5.9722e24,
    massLabelSk: '5,972 × 10²⁴ kg (1,000 M⊕)',
    distanceSunAu: 1.000001,
    distanceEarthKm: 0,
    semiMajorAxisAu: 1.000001,
    orbitalPeriodDays: 365.25636,
    orbitalVelocityKmS: 29.78,
    inclinationDeg: 0.0,
    eccentricity: 0.0167086,
    axialTiltDeg: 23.4393,
    provenance: SOLAR_PROVENANCE,
  },
  mars: {
    id: 'mars',
    nameSk: 'Mars',
    objectGroup: 'planet',
    diameterKm: 6_779.0,
    radiusKm: 3_389.5,
    massKg: 6.4171e23,
    massLabelSk: '6,417 × 10²³ kg (0,107 M⊕)',
    distanceSunAu: 1.523679,
    semiMajorAxisAu: 1.523679,
    orbitalPeriodDays: 686.98,
    orbitalVelocityKmS: 24.07,
    inclinationDeg: 1.85,
    eccentricity: 0.0934,
    axialTiltDeg: 25.19,
    provenance: SOLAR_PROVENANCE,
  },
  jupiter: {
    id: 'jupiter',
    nameSk: 'Jupiter',
    objectGroup: 'planet',
    diameterKm: 139_820,
    radiusKm: 69_910,
    massKg: 1.8982e27,
    massLabelSk: '1,898 × 10²⁷ kg (317,8 M⊕)',
    distanceSunAu: 5.2026,
    semiMajorAxisAu: 5.2026,
    orbitalPeriodDays: 4332.589,
    orbitalVelocityKmS: 13.07,
    inclinationDeg: 1.303,
    eccentricity: 0.0489,
    axialTiltDeg: 3.13,
    provenance: SOLAR_PROVENANCE,
  },
  saturn: {
    id: 'saturn',
    nameSk: 'Saturn',
    objectGroup: 'planet',
    diameterKm: 116_460,
    radiusKm: 58_230,
    massKg: 5.6834e26,
    massLabelSk: '5,683 × 10²⁶ kg (95,16 M⊕)',
    distanceSunAu: 9.55491,
    semiMajorAxisAu: 9.55491,
    orbitalPeriodDays: 10759.22,
    orbitalVelocityKmS: 9.68,
    inclinationDeg: 2.485,
    eccentricity: 0.0565,
    axialTiltDeg: 26.73,
    provenance: SOLAR_PROVENANCE,
  },
  uranus: {
    id: 'uranus',
    nameSk: 'Urán',
    objectGroup: 'planet',
    diameterKm: 50_724,
    radiusKm: 25_362,
    massKg: 8.681e25,
    massLabelSk: '8,681 × 10²⁵ kg (14,54 M⊕)',
    distanceSunAu: 19.2184,
    semiMajorAxisAu: 19.2184,
    orbitalPeriodDays: 30685.4,
    orbitalVelocityKmS: 6.8,
    inclinationDeg: 0.773,
    eccentricity: 0.04638,
    axialTiltDeg: 97.77,
    provenance: SOLAR_PROVENANCE,
  },
  neptune: {
    id: 'neptune',
    nameSk: 'Neptún',
    objectGroup: 'planet',
    diameterKm: 49_244,
    radiusKm: 24_622,
    massKg: 1.02413e26,
    massLabelSk: '1,024 × 10²⁶ kg (17,15 M⊕)',
    distanceSunAu: 30.11039,
    semiMajorAxisAu: 30.11039,
    orbitalPeriodDays: 60189.0,
    orbitalVelocityKmS: 5.43,
    inclinationDeg: 1.77,
    eccentricity: 0.00946,
    axialTiltDeg: 28.32,
    provenance: SOLAR_PROVENANCE,
  },
  'moon-luna': {
    id: 'moon-luna',
    nameSk: 'Mesiac',
    objectGroup: 'moon',
    parentBodyId: 'earth',
    diameterKm: 3_474.8,
    radiusKm: 1_737.4,
    massKg: 7.342e22,
    massLabelSk: '7,342 × 10²² kg (0,0123 M⊕)',
    distanceParentKm: 384_400,
    distanceEarthKm: 384_400,
    distanceSunAu: 1.0,
    orbitalPeriodDays: 27.32166,
    orbitalVelocityKmS: 1.022,
    inclinationDeg: 5.145,
    eccentricity: 0.0549,
    axialTiltDeg: 6.687,
    provenance: LUNAR_PROVENANCE,
  },
  phobos: {
    id: 'phobos',
    nameSk: 'Phobos',
    objectGroup: 'moon',
    parentBodyId: 'mars',
    diameterKm: 22.53,
    radiusKm: 11.27,
    massKg: 1.0659e16,
    massLabelSk: '1,066 × 10¹⁶ kg',
    distanceParentKm: 9_376,
    distanceSunAu: 1.5237,
    orbitalPeriodDays: 0.3189,
    orbitalVelocityKmS: 2.138,
    inclinationDeg: 1.093,
    eccentricity: 0.0151,
    provenance: LUNAR_PROVENANCE,
  },
  deimos: {
    id: 'deimos',
    nameSk: 'Deimos',
    objectGroup: 'moon',
    parentBodyId: 'mars',
    diameterKm: 12.4,
    radiusKm: 6.2,
    massKg: 1.4762e15,
    massLabelSk: '1,476 × 10¹⁵ kg',
    distanceParentKm: 23_463.2,
    distanceSunAu: 1.5237,
    orbitalPeriodDays: 1.263,
    orbitalVelocityKmS: 1.351,
    inclinationDeg: 0.93,
    eccentricity: 0.00033,
    provenance: LUNAR_PROVENANCE,
  },
  'moon-io': {
    id: 'moon-io',
    nameSk: 'Io',
    objectGroup: 'moon',
    parentBodyId: 'jupiter',
    diameterKm: 3_643.2,
    radiusKm: 1_821.6,
    massKg: 8.9319e22,
    massLabelSk: '8,932 × 10²² kg',
    distanceParentKm: 421_700,
    distanceSunAu: 5.2026,
    orbitalPeriodDays: 1.7691,
    orbitalVelocityKmS: 17.334,
    inclinationDeg: 0.05,
    eccentricity: 0.0041,
    provenance: LUNAR_PROVENANCE,
  },
  europa: {
    id: 'europa',
    nameSk: 'Europa',
    objectGroup: 'moon',
    parentBodyId: 'jupiter',
    diameterKm: 3_121.6,
    radiusKm: 1_560.8,
    massKg: 4.7998e22,
    massLabelSk: '4,800 × 10²² kg',
    distanceParentKm: 671_034,
    distanceSunAu: 5.2026,
    orbitalPeriodDays: 3.5512,
    orbitalVelocityKmS: 13.74,
    inclinationDeg: 0.47,
    eccentricity: 0.009,
    provenance: LUNAR_PROVENANCE,
  },
  'moon-ganymede': {
    id: 'moon-ganymede',
    nameSk: 'Ganymedes',
    objectGroup: 'moon',
    parentBodyId: 'jupiter',
    diameterKm: 5_268.2,
    radiusKm: 2_634.1,
    massKg: 1.4819e23,
    massLabelSk: '1,482 × 10²³ kg',
    distanceParentKm: 1_070_412,
    distanceSunAu: 5.2026,
    orbitalPeriodDays: 7.1546,
    orbitalVelocityKmS: 10.88,
    inclinationDeg: 0.2,
    eccentricity: 0.0013,
    provenance: LUNAR_PROVENANCE,
  },
  'moon-callisto': {
    id: 'moon-callisto',
    nameSk: 'Callisto',
    objectGroup: 'moon',
    parentBodyId: 'jupiter',
    diameterKm: 4_820.6,
    radiusKm: 2_410.3,
    massKg: 1.0759e23,
    massLabelSk: '1,076 × 10²³ kg',
    distanceParentKm: 1_882_709,
    distanceSunAu: 5.2026,
    orbitalPeriodDays: 16.689,
    orbitalVelocityKmS: 8.204,
    inclinationDeg: 0.192,
    eccentricity: 0.0074,
    provenance: LUNAR_PROVENANCE,
  },
  'moon-enceladus': {
    id: 'moon-enceladus',
    nameSk: 'Enceladus',
    objectGroup: 'moon',
    parentBodyId: 'saturn',
    diameterKm: 504.2,
    radiusKm: 252.1,
    massKg: 1.0802e20,
    massLabelSk: '1,080 × 10²⁰ kg',
    distanceParentKm: 237_948,
    distanceSunAu: 9.5549,
    orbitalPeriodDays: 1.3702,
    orbitalVelocityKmS: 12.63,
    inclinationDeg: 0.009,
    eccentricity: 0.0047,
    provenance: LUNAR_PROVENANCE,
  },
  titan: {
    id: 'titan',
    nameSk: 'Titan',
    objectGroup: 'moon',
    parentBodyId: 'saturn',
    diameterKm: 5_149.5,
    radiusKm: 2_574.7,
    massKg: 1.3452e23,
    massLabelSk: '1,345 × 10²³ kg',
    distanceParentKm: 1_221_870,
    distanceSunAu: 9.5549,
    orbitalPeriodDays: 15.945,
    orbitalVelocityKmS: 5.57,
    inclinationDeg: 0.3485,
    eccentricity: 0.0288,
    provenance: LUNAR_PROVENANCE,
  },
  triton: {
    id: 'triton',
    nameSk: 'Triton',
    objectGroup: 'moon',
    parentBodyId: 'neptune',
    diameterKm: 2_706.8,
    radiusKm: 1_353.4,
    massKg: 2.139e22,
    massLabelSk: '2,139 × 10²² kg',
    distanceParentKm: 354_759,
    distanceSunAu: 30.1104,
    orbitalPeriodDays: -5.8769,
    orbitalVelocityKmS: 4.39,
    inclinationDeg: 156.885,
    eccentricity: 0.000016,
    provenance: LUNAR_PROVENANCE,
  },
  pluto: {
    id: 'pluto',
    nameSk: 'Pluto',
    objectGroup: 'dwarf_planet',
    diameterKm: 2_376.6,
    radiusKm: 1_188.3,
    massKg: 1.303e22,
    massLabelSk: '1,303 × 10²² kg',
    distanceSunAu: 39.482,
    semiMajorAxisAu: 39.482,
    orbitalPeriodDays: 90560,
    orbitalVelocityKmS: 4.74,
    inclinationDeg: 17.16,
    eccentricity: 0.2488,
    axialTiltDeg: 122.53,
    provenance: SOLAR_PROVENANCE,
  },
  ceres: {
    id: 'ceres',
    nameSk: 'Ceres',
    objectGroup: 'dwarf_planet',
    diameterKm: 939.4,
    radiusKm: 469.7,
    massKg: 9.3835e20,
    massLabelSk: '9,384 × 10²⁰ kg',
    distanceSunAu: 2.7675,
    semiMajorAxisAu: 2.7675,
    orbitalPeriodDays: 1681.63,
    orbitalVelocityKmS: 17.905,
    inclinationDeg: 10.593,
    eccentricity: 0.0758,
    axialTiltDeg: 4.0,
    provenance: SOLAR_PROVENANCE,
  },
  eris: {
    id: 'eris',
    nameSk: 'Eris',
    objectGroup: 'dwarf_planet',
    diameterKm: 2_326,
    radiusKm: 1_163,
    massKg: 1.6466e22,
    massLabelSk: '1,647 × 10²² kg',
    distanceSunAu: 67.864,
    semiMajorAxisAu: 67.864,
    orbitalPeriodDays: 203830,
    orbitalVelocityKmS: 3.434,
    inclinationDeg: 44.04,
    eccentricity: 0.4361,
    provenance: SOLAR_PROVENANCE,
  },
  'comet-halley': {
    id: 'comet-halley',
    nameSk: 'Halleyho kométa (1P/Halley)',
    objectGroup: 'asteroid_comet',
    diameterKm: 11.0,
    radiusKm: 5.5,
    massKg: 2.2e14,
    massLabelSk: '~2,2 × 10¹⁴ kg',
    distanceSunAu: 17.834,
    semiMajorAxisAu: 17.834,
    orbitalPeriodDays: 27500,
    orbitalVelocityKmS: 54.55,
    inclinationDeg: 162.26,
    eccentricity: 0.96714,
    provenance: {
      source: 'NASA JPL Horizons',
      secondarySource: 'IAU / Minor Planet Center',
      dataVersion: 'JPL Small-Body DB (1P/Halley)',
      epoch: 'J2000.0',
      uncertaintySk: 'Stredná polos presná; hmotnosť a rozmery jadra ±15 % (Giotto/Vega)',
      measuredVsCompressedSk:
        'Vysoká excentricita (e = 0,967) prenáša dráhu z blízkosti Slnka (0,586 AU) za Neptún (35,1 AU); 3D scéna komprimuje eliptický rozostup.',
    },
  },
  jwst: {
    id: 'jwst',
    nameSk: 'Vesmírny ďalekohľad Jamesa Webba',
    objectGroup: 'spacecraft',
    diameterKm: 0.02,
    radiusKm: 0.01,
    massKg: 6_161.4,
    massLabelSk: '6 161 kg',
    distanceSunAu: 1.01,
    distanceEarthKm: 1_500_000,
    semiMajorAxisAu: 1.01,
    orbitalPeriodDays: 365.256,
    orbitalVelocityKmS: 30.0,
    inclinationDeg: 0.0,
    eccentricity: 0.0167,
    provenance: {
      source: 'NASA JPL Horizons',
      dataVersion: 'NASA/ESA/CSA JWST L2 Telemetry',
      epoch: 'J2000.0',
      uncertaintySk: 'Halo dráha okolo bodu L2 (~1,5 mil. km od Zeme)',
      measuredVsCompressedSk:
        'Veľkosť sondy v 3D je silne zväčšená pre viditeľnosť; poloha zodpovedá dráhe mimo Zeme v bode L2.',
    },
  },
  'mis-voyager-1': {
    id: 'mis-voyager-1',
    nameSk: 'Voyager 1',
    objectGroup: 'spacecraft',
    diameterKm: 0.0037,
    radiusKm: 0.00185,
    massKg: 721.9,
    massLabelSk: '721,9 kg (suchá hmotnosť)',
    distanceSunAu: 166.0,
    orbitalVelocityKmS: 16.99,
    provenance: {
      source: 'NASA JPL Horizons',
      dataVersion: 'NASA/JPL Deep Space Network (2025)',
      epoch: 'J2000.0',
      uncertaintySk: '±10 000 km (rádiová telemetria DSN)',
      measuredVsCompressedSk:
        'Skutočná vzdialenosť >165 AU ďaleko za Neptúnom je v 3D zobrazená na vonkajšom okraji pre prehľadnosť.',
    },
  },
  'proxima-centauri': {
    id: 'proxima-centauri',
    nameSk: 'Proxima Centauri',
    objectGroup: 'star',
    diameterKm: 214_550,
    radiusKm: 107_275,
    massKg: 2.428e29,
    massLabelSk: '0,1221 M☉',
    distanceLy: 4.2465,
    distancePc: 1.3019,
    raHours: 14.4953,
    decDeg: -62.6795,
    provenance: {
      source: 'ESA Gaia DR3',
      secondarySource: 'SIMBAD (HIP 70890)',
      dataVersion: 'Gaia DR3 (2022)',
      epoch: 'J2000.0 / J2016.0',
      uncertaintySk: '±0,0004 ly (paralaxa 768,0665 mas)',
      measuredVsCompressedSk: 'Uhlové smery RA/Dec zodpovedajú oblohe; polomer scény je komprimovaný.',
    },
  },
  'exo-proxima-b': {
    id: 'exo-proxima-b',
    nameSk: 'Proxima Centauri b',
    objectGroup: 'exoplanet',
    diameterKm: 13_100,
    radiusKm: 6_550,
    massKg: 6.39e24,
    massLabelSk: '1,07 M⊕ (minimálna hmotnosť)',
    distanceLy: 4.2465,
    distancePc: 1.3019,
    semiMajorAxisAu: 0.04856,
    orbitalPeriodDays: 11.186,
    eccentricity: 0.02,
    raHours: 14.4953,
    decDeg: -62.6795,
    provenance: {
      source: 'NASA Exoplanet Archive',
      secondarySource: 'ESO ESPRESSO / Gaia DR3',
      dataVersion: 'NASA Exoplanet Archive (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±0,08 M⊕, polomer odhadnutý z hmotnosti (nie je tranzitujúca)',
      measuredVsCompressedSk:
        'V 3D poli okolia Slnka má mierny lokálny rozostup od materskej hviezdy, aby sa objekty neprekrývali.',
    },
  },
  sirius: {
    id: 'sirius',
    nameSk: 'Sírius (α Canis Majoris)',
    objectGroup: 'binary_star',
    diameterKm: 2_384_400,
    radiusKm: 1_192_200,
    massKg: 4.099e30,
    massLabelSk: '2,063 M☉',
    distanceLy: 8.6,
    distancePc: 2.637,
    raHours: 6.7525,
    decDeg: -16.7161,
    provenance: {
      source: 'ESA Gaia DR3',
      secondarySource: 'Hipparcos / SIMBAD',
      dataVersion: 'HIP 32349 / Gaia DR3',
      epoch: 'J2000.0',
      uncertaintySk: '±0,04 ly (paralaxa 379,21 mas)',
      measuredVsCompressedSk: 'Smer a relatívna vzdialenosť v okolí Slnka sú zachované z astrometrie.',
    },
  },
  'trappist-1': {
    id: 'trappist-1',
    nameSk: 'TRAPPIST-1',
    objectGroup: 'star',
    diameterKm: 165_900,
    radiusKm: 82_950,
    massKg: 1.786e29,
    massLabelSk: '0,0898 M☉',
    distanceLy: 40.66,
    distancePc: 12.47,
    raHours: 23.1081,
    decDeg: -5.0414,
    provenance: {
      source: 'ESA Gaia DR3',
      secondarySource: 'NASA Exoplanet Archive',
      dataVersion: 'Gaia DR3 (2022)',
      epoch: 'J2000.0',
      uncertaintySk: '±0,04 ly (paralaxa 80,21 mas)',
      measuredVsCompressedSk: 'Smer RA/Dec z ICRS, radiálna vzdialenosť logaritmicky komprimovaná.',
    },
  },
  'exo-trappist-1e': {
    id: 'exo-trappist-1e',
    nameSk: 'TRAPPIST-1e',
    objectGroup: 'exoplanet',
    diameterKm: 11_722,
    radiusKm: 5_861,
    massKg: 4.133e24,
    massLabelSk: '0,692 M⊕',
    distanceLy: 40.66,
    distancePc: 12.47,
    semiMajorAxisAu: 0.02925,
    orbitalPeriodDays: 6.101,
    eccentricity: 0.0051,
    inclinationDeg: 89.79,
    raHours: 23.1081,
    decDeg: -5.0414,
    provenance: {
      source: 'NASA Exoplanet Archive',
      secondarySource: 'Agol et al. 2021 / Spitzer TTV',
      dataVersion: 'NASA Exoplanet Archive (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±0,022 M⊕, ±0,012 R⊕',
      measuredVsCompressedSk: 'Zdieľa súradnice sústavy TRAPPIST-1 s vizuálnym orbitálnym odstupom.',
    },
  },
  'kepler-186f': {
    id: 'kepler-186f',
    nameSk: 'Kepler-186f',
    objectGroup: 'exoplanet',
    diameterKm: 14_908,
    radiusKm: 7_454,
    distanceLy: 579,
    distancePc: 177.5,
    semiMajorAxisAu: 0.432,
    orbitalPeriodDays: 129.944,
    inclinationDeg: 89.96,
    raHours: 19.9106,
    decDeg: 43.955,
    uncertainFields: ['massKg'],
    provenance: {
      source: 'NASA Exoplanet Archive',
      secondarySource: 'ESA Gaia DR3',
      dataVersion: 'NASA Exoplanet Archive / Gaia DR3',
      epoch: 'J2000.0',
      uncertaintySk: '±14 ly; hmotnosť zatiaľ nebola priamo zmeraná radiálnou rýchlosťou',
      measuredVsCompressedSk: 'Vzdialenosť 579 ly je v mierke Miestne hviezdy logaritmicky komprimovaná.',
    },
  },
  'm42-orion': {
    id: 'm42-orion',
    nameSk: 'Hmlovina v Orióne (M42)',
    objectGroup: 'nebula',
    diameterKm: 2.27e14,
    distanceLy: 1_344,
    distancePc: 412,
    raHours: 5.5881,
    decDeg: -5.3911,
    provenance: {
      source: 'SIMBAD (CDS Strasbourg)',
      secondarySource: 'VLBA / ESA Gaia DR3',
      dataVersion: 'SIMBAD / Menten et al. VLBA',
      epoch: 'J2000.0',
      uncertaintySk: '±20 ly (rádiová paralaxa VLBA)',
      measuredVsCompressedSk: 'Smer a poloha v Ramene Orióna sú presné; 3D objem hmloviny je rekonštrukcia.',
    },
  },
  m1: {
    id: 'm1',
    nameSk: 'Krabia hmlovina (M1)',
    objectGroup: 'nebula',
    diameterKm: 1.04e14,
    distanceLy: 6_500,
    distancePc: 1_993,
    raHours: 5.5755,
    decDeg: 22.0145,
    provenance: {
      source: 'SIMBAD (CDS Strasbourg)',
      secondarySource: 'NASA Chandra / Hubble',
      dataVersion: 'SIMBAD / Chandra Crab Archive',
      epoch: 'J2000.0',
      uncertaintySk: '±1 600 ly (rádiové merania disperzie a expanzie)',
      measuredVsCompressedSk: 'Prevedená do galaktocentrických súradníc disku Mliečnej cesty.',
    },
  },
  'cassiopeia-a': {
    id: 'cassiopeia-a',
    nameSk: 'Cassiopeia A',
    objectGroup: 'nebula',
    diameterKm: 9.46e13,
    distanceLy: 11_000,
    distancePc: 3_373,
    raHours: 23.3906,
    decDeg: 58.815,
    provenance: {
      source: 'SIMBAD (CDS Strasbourg)',
      secondarySource: 'NASA Chandra 3D Dataset / Smithsonian',
      dataVersion: 'Chandra Cas A / SIMBAD (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±1 000 ly',
      measuredVsCompressedSk: 'Originálny NASA Chandra GLB mesh s galaktocentrickou polohou v Mliečnej ceste.',
    },
  },
  'sgr-a-star': {
    id: 'sgr-a-star',
    nameSk: 'Sagittarius A*',
    objectGroup: 'black_hole',
    diameterKm: 24_000_000,
    radiusKm: 12_000_000,
    massKg: 8.54e36,
    massLabelSk: '4,297 × 10⁶ M☉',
    distanceLy: 26_670,
    distancePc: 8_178,
    raHours: 17.7611,
    decDeg: -29.0078,
    provenance: {
      source: 'EHT / GRAVITY Collaboration',
      secondarySource: 'SIMBAD / VLTI GRAVITY',
      dataVersion: 'GRAVITY 2022 / EHT 2022',
      epoch: 'J2000.0',
      uncertaintySk: '±100 ly (vzdialenosť k jadru Galaxie R₀ = 8,178 ± 0,026 kpc)',
      measuredVsCompressedSk:
        'Slúži ako počiatok galaktocentrických súradníc v mierke Mliečna cesta [0, 0, 0].',
    },
  },
  'milky-way': {
    id: 'milky-way',
    nameSk: 'Mliečna cesta',
    objectGroup: 'galaxy',
    diameterKm: 1.0e18,
    massKg: 2.3e42,
    massLabelSk: '~1,15 × 10¹² M☉ (vrátane temnej hmoty)',
    distanceLy: 26_670,
    distancePc: 8_178,
    provenance: {
      source: 'ESA Gaia DR3',
      secondarySource: 'SIMBAD / NED',
      dataVersion: 'Gaia DR3 Galactic Kinematics (2022)',
      epoch: 'Galaktocentrická epocha',
      uncertaintySk: '±10 % (hmotnosť hala), ±2 000 ly (vonkajší priemer disku)',
      measuredVsCompressedSk:
        'Štruktúra špirálového disku je vedecká rekonštrukcia zo sčítania hviezd a HI rádio-mapovania.',
    },
  },
  'm31-andromeda': {
    id: 'm31-andromeda',
    nameSk: 'Galaxia v Andromede (M31)',
    objectGroup: 'galaxy',
    diameterKm: 2.08e18,
    massKg: 2.98e42,
    massLabelSk: '~1,5 × 10¹² M☉',
    distanceLy: 2_537_000,
    distancePc: 778_000,
    raHours: 0.7122,
    decDeg: 41.2688,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SIMBAD / HST Cepheid & TRGB',
      dataVersion: 'NED Extragalactic Database (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±55 000 ly (~2,2 %)',
      measuredVsCompressedSk: 'Uhlový smer zodpovedá M31 na oblohe; vzdialenosť v Mly je logaritmicky zmenšená.',
    },
  },
  m33: {
    id: 'm33',
    nameSk: 'Galaxia v Trojuholníku (M33)',
    objectGroup: 'galaxy',
    diameterKm: 5.68e17,
    massKg: 1.0e41,
    massLabelSk: '~5 × 10¹⁰ M☉',
    distanceLy: 2_730_000,
    distancePc: 837_000,
    raHours: 1.5642,
    decDeg: 30.6602,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SIMBAD (NGC 598)',
      dataVersion: 'NED (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±100 000 ly',
      measuredVsCompressedSk: 'Presné J2000 RA/Dec z ICRS, radiálna os v Miestnej skupine je komprimovaná.',
    },
  },
  'lmc-large-magellanic-cloud': {
    id: 'lmc-large-magellanic-cloud',
    nameSk: 'Veľké Magellanovo mračno (LMC)',
    objectGroup: 'galaxy',
    diameterKm: 3.04e17,
    massKg: 2.74e41,
    massLabelSk: '~1,38 × 10¹¹ M☉',
    distanceLy: 163_000,
    distancePc: 49_970,
    raHours: 5.3928,
    decDeg: -69.7561,
    provenance: {
      source: 'ESA Gaia DR3',
      secondarySource: 'NED / Pietrzyński et al. (Eclipsing Binaries)',
      dataVersion: 'Araucaria Project / Gaia DR3',
      epoch: 'J2000.0',
      uncertaintySk: '±1,2 % (49,59 ± 0,54 kpc)',
      measuredVsCompressedSk: 'Poloha satelitnej galaxie vzhľadom na Mliečnu cestu v Miestnej skupine.',
    },
  },
  'ngc-292-smc': {
    id: 'ngc-292-smc',
    nameSk: 'Malé Magellanovo mračno (SMC)',
    objectGroup: 'galaxy',
    diameterKm: 1.79e17,
    massKg: 1.3e40,
    massLabelSk: '~6,5 × 10⁹ M☉',
    distanceLy: 203_700,
    distancePc: 62_450,
    raHours: 0.8781,
    decDeg: -72.8003,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'ESA Gaia DR3',
      dataVersion: 'NED / Gaia DR3 (NGC 292)',
      epoch: 'J2000.0',
      uncertaintySk: '±4 000 ly',
      measuredVsCompressedSk: 'Vzdialenosť je vedecky overená; v 3D je škálovaná k blízkosti Mliečnej cesty.',
    },
  },
  m51: {
    id: 'm51',
    nameSk: 'Vírová galaxia (M51)',
    objectGroup: 'galaxy',
    diameterKm: 7.19e17,
    massKg: 3.18e41,
    massLabelSk: '~1,6 × 10¹¹ M☉',
    distanceLy: 23_500_000,
    distancePc: 7_205_000,
    raHours: 13.4979,
    decDeg: 47.1952,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SIMBAD (NGC 5194)',
      dataVersion: 'NED (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±1,5 mil. ly',
      measuredVsCompressedSk: 'Poloha smerovo zodpovedá J2000 súradniciam v Kope galaxií.',
    },
  },
  m104: {
    id: 'm104',
    nameSk: 'Galaxia Sombrero (M104)',
    objectGroup: 'galaxy',
    diameterKm: 4.73e17,
    massKg: 1.59e42,
    massLabelSk: '~8,0 × 10¹¹ M☉',
    distanceLy: 29_350_000,
    distancePc: 9_000_000,
    raHours: 12.6665,
    decDeg: -11.6231,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SIMBAD (NGC 4594)',
      dataVersion: 'NED / Spitzer SINGS',
      epoch: 'J2000.0',
      uncertaintySk: '±1,0 mil. ly',
      measuredVsCompressedSk: 'Šikmý prachový disk v 3D je založený na katalógovej geometrii M104.',
    },
  },
  m82: {
    id: 'm82',
    nameSk: 'Galaxia Cigara (M82)',
    objectGroup: 'galaxy',
    diameterKm: 3.5e17,
    massKg: 9.94e40,
    massLabelSk: '~5,0 × 10¹⁰ M☉',
    distanceLy: 11_400_000,
    distancePc: 3_495_000,
    raHours: 9.9313,
    decDeg: 69.6797,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SIMBAD (NGC 3034)',
      dataVersion: 'NED (2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±600 000 ly',
      measuredVsCompressedSk: 'Poloha smerovo zodpovedá J2000 súradniciam na rozhraní Miestnej skupiny.',
    },
  },
  m87: {
    id: 'm87',
    nameSk: 'Eliptická galaxia M87',
    objectGroup: 'galaxy',
    diameterKm: 1.135e18,
    massKg: 4.77e42,
    massLabelSk: '~2,4 × 10¹² M☉ (v okruhu 32 kpc)',
    distanceLy: 53_500_000,
    distancePc: 16_400_000,
    raHours: 12.5137,
    decDeg: 12.3911,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'EHT Collaboration (M87*)',
      dataVersion: 'NED / EHT Paper VI',
      epoch: 'J2000.0',
      uncertaintySk: '±1,3 mil. ly',
      measuredVsCompressedSk: 'Ťažisková galaxia Kopy v Panne (Virgo Cluster) v tejto mierke.',
    },
  },
  'bh-m87-star': {
    id: 'bh-m87-star',
    nameSk: 'M87* (čierna diera)',
    objectGroup: 'black_hole',
    diameterKm: 3.84e10,
    radiusKm: 1.92e10,
    massKg: 1.29e40,
    massLabelSk: '6,5 × 10⁹ M☉',
    distanceLy: 53_500_000,
    distancePc: 16_400_000,
    raHours: 12.5137,
    decDeg: 12.3911,
    provenance: {
      source: 'EHT / GRAVITY Collaboration',
      secondarySource: 'SIMBAD',
      dataVersion: 'EHT M87* (2019/2024)',
      epoch: 'J2000.0',
      uncertaintySk: '±0,7 × 10⁹ M☉ (hmotnosť), ±1,3 mil. ly (vzdialenosť)',
      measuredVsCompressedSk: 'V Kope galaxií má lokálny rozostup od jadra M87 pre samostatný výber v 3D.',
    },
  },
  'bh-ton-618': {
    id: 'bh-ton-618',
    nameSk: 'TON 618',
    objectGroup: 'black_hole',
    diameterKm: 3.9e11,
    massKg: 1.31e41,
    massLabelSk: '~6,6 × 10¹⁰ M☉',
    distanceLy: 10_400_000_000,
    distancePc: 3_189_000_000,
    raHours: 12.4735,
    decDeg: 26.7503,
    provenance: {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SDSS / SIMBAD (z = 2,219)',
      dataVersion: 'NED / Planck18 Cosmology',
      epoch: 'J2000.0',
      uncertaintySk: 'Kozmologická vzdialenosť zo z = 2,219 závisí od modelu ΛCDM; hmotnosť je viriálny odhad',
      measuredVsCompressedSk: 'Logaritmicky premietnutý na okraj mierky Pozorovateľného vesmíru.',
    },
  },
};

function inferProvenanceForCategory(article: EncyclopediaArticle): AstronomicalProvenance {
  if (
    article.category === 'slnecna-sustava' ||
    article.category === 'trpaslicie-planety' ||
    article.id.startsWith('comet-') ||
    article.id.startsWith('ast-') ||
    article.id.startsWith('moon-')
  ) {
    return {
      source: 'NASA JPL Horizons',
      secondarySource: 'IAU / Minor Planet Center',
      dataVersion: 'JPL Small-Body & Planetary DB',
      epoch: 'J2000.0',
      uncertaintySk: 'Parametre sú zo štandardných katalógov JPL/MPC; niektoré menšie telesá majú odhadnutý priemer',
      measuredVsCompressedSk: 'Poloha v 3D scéne používa vizuálne upravený polomer dráhy pri zachovaní skutočných hodnôt v katalógu.',
    };
  }
  if (article.id.startsWith('exo-') || /exoplanét/i.test(article.objectType.sk)) {
    return {
      source: 'NASA Exoplanet Archive',
      secondarySource: 'ESA Gaia DR3',
      dataVersion: 'NASA Exoplanet Archive Composite',
      epoch: 'J2000.0',
      uncertaintySk: 'Vzdialenosť z paralaxy Gaia DR3; hmotnosť alebo polomer môže byť len spodný odhad (m sin i)',
      measuredVsCompressedSk: 'Zdieľa súradnice materskej hviezdy s miernym vizuálnym posunom pre oddelený 3D výber.',
    };
  }
  if (article.category === 'hviezdy') {
    return {
      source: 'ESA Gaia DR3',
      secondarySource: 'SIMBAD (CDS Strasbourg)',
      dataVersion: 'Gaia DR3 / Hipparcos',
      epoch: 'J2000.0',
      uncertaintySk: 'Presnosť vzdialenosti závisí od paralaxy (typicky ±0,1–8 %)',
      measuredVsCompressedSk: 'Uhlový smer RA/Dec je presný; radiálna vzdialenosť je logaritmicky komprimovaná.',
    };
  }
  if (article.category === 'galaxie' || article.category === 'kozmologia') {
    return {
      source: 'NED (NASA/IPAC)',
      secondarySource: 'SIMBAD / ESA Planck',
      dataVersion: 'NED Extragalactic Catalog',
      epoch: 'J2000.0',
      uncertaintySk: 'Vzdialenosti galaxií z červeného posunu / Tully-Fisher (typicky ±5–15 %)',
      measuredVsCompressedSk: 'Smer na oblohe je z ICRS J2000; hĺbka v scéne je logaritmicky škálovaná.',
    };
  }
  if (article.category === 'cierne-diery') {
    return {
      source: 'EHT / GRAVITY Collaboration',
      secondarySource: 'SIMBAD / NED',
      dataVersion: 'Astrophysical BH Catalog / SIMBAD',
      epoch: 'J2000.0',
      uncertaintySk: 'Hmotnosti a vzdialenosti kompaktných objektov obsahujú štatistickú chybu merania',
      measuredVsCompressedSk: 'Vizuálny polomer horizontu udalostí je zväčšený oproti fyzikálnemu Schwarzschildovmu polomeru.',
    };
  }
  return {
    source: 'VizieR Astronomical Catalogs',
    secondarySource: 'SIMBAD (CDS Strasbourg)',
    dataVersion: 'VizieR / NGC-IC / Messier',
    epoch: 'J2000.0',
    uncertaintySk: 'Štandardné astrometrické neistoty katalógov hlbokého vesmíru',
    measuredVsCompressedSk: 'Katalógové smery J2000 s vizuálne komprimovanou 3D hĺbkou.',
  };
}

export function getAstronomicalReferenceRecord(
  id: string,
  article?: EncyclopediaArticle
): AstronomicalReferenceRecord | undefined {
  const curated = AUTHORITATIVE_REFERENCE_RECORDS[id];
  if (curated) return curated;
  if (!article) return undefined;

  const distLy = article.distanceLySort > 0 ? article.distanceLySort : undefined;
  const distPc = distLy !== undefined ? Number((distLy / LY_PER_PC).toFixed(4)) : undefined;
  const distAu = distLy !== undefined && distLy < 10 ? Number((distLy * AU_PER_LY).toFixed(2)) : undefined;
  const diameterKm =
    typeof article.diameterKm === 'number' && article.diameterKm > 0
      ? article.diameterKm
      : undefined;

  const uncertainFields: string[] = [];
  if (diameterKm === undefined) uncertainFields.push('diameterKm');
  if (distLy === undefined) uncertainFields.push('distanceLy');
  uncertainFields.push('massKg', 'orbitalVelocityKmS');

  let objectGroup: AstronomicalObjectGroup = 'star';
  if (article.category === 'galaxie') objectGroup = 'galaxy';
  else if (article.category === 'hmloviny') objectGroup = 'nebula';
  else if (article.category === 'hviezdokopy') objectGroup = 'cluster';
  else if (article.category === 'cierne-diery') objectGroup = 'black_hole';
  else if (article.id.startsWith('exo-') || /exoplanét/i.test(article.objectType.sk)) objectGroup = 'exoplanet';
  else if (article.category === 'trpaslicie-planety') objectGroup = 'dwarf_planet';
  else if (article.id.startsWith('comet-') || article.id.startsWith('ast-')) objectGroup = 'asteroid_comet';
  else if (article.id.startsWith('moon-')) objectGroup = 'moon';
  else if (article.category === 'kozmonautika' || article.category === 'astronomicke-pristroje') objectGroup = 'spacecraft';
  else if (article.category === 'kozmologia') objectGroup = 'cosmology';

  return {
    id: article.id,
    nameSk: article.name.sk,
    objectGroup,
    diameterKm,
    radiusKm: diameterKm !== undefined ? diameterKm / 2 : undefined,
    distanceSunAu: distAu,
    distanceLy: distLy,
    distancePc: distPc,
    raHours: article.raHours,
    decDeg: article.decDeg,
    uncertainFields,
    provenance: inferProvenanceForCategory(article),
  };
}

export function formatMassDisplaySk(record?: AstronomicalReferenceRecord): string {
  if (!record) return 'Údaj nie je dostupný';
  if (record.massLabelSk) return record.massLabelSk;
  if (typeof record.massKg === 'number' && Number.isFinite(record.massKg)) {
    return `${record.massKg.toExponential(3).replace('.', ',')} kg`;
  }
  return 'Nepotvrdené / nepublikované';
}

export function formatDistanceWithUnitsSk(
  record?: AstronomicalReferenceRecord,
  fallbackLabel?: string
): string {
  if (record) {
    if (typeof record.distanceParentKm === 'number' && record.distanceParentKm > 0) {
      return `${record.distanceParentKm.toLocaleString('sk-SK')} km (od materskej planéty)`;
    }
    if (typeof record.distanceSunAu === 'number' && record.distanceSunAu > 0 && (record.distanceLy ?? 0) < 0.05) {
      const kmApprox = record.distanceSunAu * KM_PER_AU;
      return `${record.distanceSunAu.toLocaleString('sk-SK', { maximumFractionDigits: 4 })} AU (~${Math.round(kmApprox / 1_000_000).toLocaleString('sk-SK')} mil. km)`;
    }
    if (typeof record.distanceLy === 'number' && record.distanceLy >= 0.05) {
      const pc = record.distancePc ?? record.distanceLy / LY_PER_PC;
      const lyText =
        record.distanceLy >= 1_000_000
          ? `${(record.distanceLy / 1_000_000).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} Mly`
          : `${record.distanceLy.toLocaleString('sk-SK', { maximumFractionDigits: 2 })} ly`;
      const pcText =
        pc >= 1_000_000
          ? `${(pc / 1_000_000).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} Mpc`
          : pc >= 1000
          ? `${(pc / 1000).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} kpc`
          : `${pc.toLocaleString('sk-SK', { maximumFractionDigits: 2 })} pc`;
      return `${lyText} (${pcText})`;
    }
  }
  return fallbackLabel || 'Údaj nie je dostupný';
}
