export interface PlanetBody3D {
  id: string;
  nameSk: string;
  categorySk: string;
  distanceAu: number;
  semiMajorAxisAu: number;
  orbitalPeriodDays: number;
  orbitalVelocityKmS: number;
  meanLongitudeJ2000Deg: number;
  eccentricity: number;
  argumentPerihelionDeg: number;
  longitudeAscendingNodeDeg: number;
  orbitRadius3D: number;
  visualRadius: number;
  diameterKm: number;
  radiusKm: number;
  massKg: number;
  axialTiltDeg: number;
  inclinationDeg: number;
  angularSpeed: number;
  colorHex: string;
  bandHex: string;
  hasRings?: boolean;
  hasMoon?: boolean;
  detailsSk: string;
  moonsSummarySk: string;
  observationTipSk: string;
}

export const PLANETS_3D_CATALOG: PlanetBody3D[] = [
  {
    id: 'merkur',
    nameSk: 'Merkúr',
    categorySk: 'Terestriálna planéta',
    distanceAu: 0.387098,
    semiMajorAxisAu: 0.387098,
    orbitalPeriodDays: 87.969,
    orbitalVelocityKmS: 47.36,
    meanLongitudeJ2000Deg: 252.25,
    eccentricity: 0.20563,
    argumentPerihelionDeg: 29.124,
    longitudeAscendingNodeDeg: 48.331,
    orbitRadius3D: 5.4,
    visualRadius: 0.42,
    diameterKm: 4879.4,
    radiusKm: 2439.7,
    massKg: 3.3011e23,
    axialTiltDeg: 0.034,
    inclinationDeg: 7.005,
    angularSpeed: 0.56,
    colorHex: '#94a3b8',
    bandHex: '#64748b',
    detailsSk:
      'Najbližšia planéta k Slnku s kráterovaným povrchom, výraznou excentricitou dráhy (e = 0,2056) a extrémnymi teplotnými rozdielmi.',
    moonsSummarySk: '0 mesiacov',
    observationTipSk: 'Viditeľný nízko nad obzorom krátko po západe alebo pred východom Slnka.',
  },
  {
    id: 'venusa',
    nameSk: 'Venuša',
    categorySk: 'Terestriálna planéta',
    distanceAu: 0.723332,
    semiMajorAxisAu: 0.723332,
    orbitalPeriodDays: 224.701,
    orbitalVelocityKmS: 35.02,
    meanLongitudeJ2000Deg: 181.98,
    eccentricity: 0.006772,
    argumentPerihelionDeg: 54.884,
    longitudeAscendingNodeDeg: 76.68,
    orbitRadius3D: 7.8,
    visualRadius: 0.64,
    diameterKm: 12103.6,
    radiusKm: 6051.8,
    massKg: 4.8675e24,
    axialTiltDeg: 177.36,
    inclinationDeg: 3.3946,
    angularSpeed: 0.36,
    colorHex: '#E6AC49',
    bandHex: '#fde68a',
    detailsSk:
      'Najjasnejšia planéta na našej oblohe s takmer kruhovou dráhou a retrográdnou rotáciou (sklon osi 177,4°).',
    moonsSummarySk: '0 mesiacov',
    observationTipSk: 'V ďalekohľade krásne ukazuje fázy podobne ako Mesiac (kosák až štvrť).',
  },
  {
    id: 'zem',
    nameSk: 'Zem a Mesiac',
    categorySk: 'Terestriálna planéta',
    distanceAu: 1.000001,
    semiMajorAxisAu: 1.000001,
    orbitalPeriodDays: 365.25636,
    orbitalVelocityKmS: 29.78,
    meanLongitudeJ2000Deg: 100.46,
    eccentricity: 0.0167086,
    argumentPerihelionDeg: 114.208,
    longitudeAscendingNodeDeg: -11.261,
    orbitRadius3D: 10.4,
    visualRadius: 0.7,
    diameterKm: 12742.0,
    radiusKm: 6371.0,
    massKg: 5.9722e24,
    axialTiltDeg: 23.4393,
    inclinationDeg: 0.0,
    angularSpeed: 0.25,
    colorHex: '#4969E6',
    bandHex: '#15803d',
    hasMoon: true,
    detailsSk:
      'Naša domovská planéta v strednej vzdialenosti 1,000 AU (149,6 mil. km) od Slnka s prirodzeným satelitom Mesiacom.',
    moonsSummarySk: '1 prirodzený satelit (Mesiac)',
    observationTipSk: 'Referenčné teleso pre všetky geocentrické pozorovania a ekliptickú rovinu (sklon 0°).',
  },
  {
    id: 'mars',
    nameSk: 'Mars',
    categorySk: 'Terestriálna planéta',
    distanceAu: 1.523679,
    semiMajorAxisAu: 1.523679,
    orbitalPeriodDays: 686.98,
    orbitalVelocityKmS: 24.07,
    meanLongitudeJ2000Deg: 355.45,
    eccentricity: 0.0934,
    argumentPerihelionDeg: 286.502,
    longitudeAscendingNodeDeg: 49.558,
    orbitRadius3D: 13.4,
    visualRadius: 0.54,
    diameterKm: 6779.0,
    radiusKm: 3389.5,
    massKg: 6.4171e23,
    axialTiltDeg: 25.19,
    inclinationDeg: 1.85,
    angularSpeed: 0.17,
    colorHex: '#ef4444',
    bandHex: '#9a3412',
    detailsSk:
      'Červená planéta s výraznou excentricitou dráhy (e = 0,0934), polárnymi čiapočkami a sopkou Olympus Mons.',
    moonsSummarySk: '2 mesiace (Phobos, Deimos)',
    observationTipSk: 'Počas opozície sú v Bresseri 130/650 rozlíšiteľné albedové útvary a polárna čiapočka.',
  },
  {
    id: 'jupiter',
    nameSk: 'Jupiter',
    categorySk: 'Plynný obor',
    distanceAu: 5.2026,
    semiMajorAxisAu: 5.2026,
    orbitalPeriodDays: 4332.589,
    orbitalVelocityKmS: 13.07,
    meanLongitudeJ2000Deg: 34.4,
    eccentricity: 0.0489,
    argumentPerihelionDeg: 273.867,
    longitudeAscendingNodeDeg: 100.464,
    orbitRadius3D: 18.2,
    visualRadius: 1.45,
    diameterKm: 139820,
    radiusKm: 69910,
    massKg: 1.8982e27,
    axialTiltDeg: 3.13,
    inclinationDeg: 1.303,
    angularSpeed: 0.095,
    colorHex: '#d97706',
    bandHex: '#fef3c7',
    detailsSk:
      'Najväčšia planéta slnečnej sústavy (priemer 139 820 km) s výraznými oblačnými pásmi, Veľkou červenou škvrnou a rýchlou rotáciou.',
    moonsSummarySk: '95 potvrdených mesiacov (Io, Europa, Ganymedes, Callisto)',
    observationTipSk: 'Štyri Galileove mesiace a hlavné rovníkové pásy sú ľahko pozorovateľné už pri 65× zväčšení.',
  },
  {
    id: 'saturn',
    nameSk: 'Saturn',
    categorySk: 'Plynný obor',
    distanceAu: 9.55491,
    semiMajorAxisAu: 9.55491,
    orbitalPeriodDays: 10759.22,
    orbitalVelocityKmS: 9.68,
    meanLongitudeJ2000Deg: 49.94,
    eccentricity: 0.0565,
    argumentPerihelionDeg: 339.392,
    longitudeAscendingNodeDeg: 113.665,
    orbitRadius3D: 23.6,
    visualRadius: 1.22,
    diameterKm: 116460,
    radiusKm: 58230,
    massKg: 5.6834e26,
    axialTiltDeg: 26.73,
    inclinationDeg: 2.485,
    angularSpeed: 0.062,
    colorHex: '#eab308',
    bandHex: '#fef08a',
    hasRings: true,
    detailsSk:
      'Druhý najväčší plynný obor známy systémom prstencov skloneným pod uhlom 26,73° voči rovine obehu.',
    moonsSummarySk: '146 potvrdených mesiacov (Enceladus, Titan)',
    observationTipSk: 'Prstence aj mesiac Titan sú pôsobivým cieľom večerných pozorovaní v Arnutovciach.',
  },
  {
    id: 'uran',
    nameSk: 'Urán',
    categorySk: 'Ľadový obor',
    distanceAu: 19.2184,
    semiMajorAxisAu: 19.2184,
    orbitalPeriodDays: 30685.4,
    orbitalVelocityKmS: 6.8,
    meanLongitudeJ2000Deg: 313.23,
    eccentricity: 0.04638,
    argumentPerihelionDeg: 96.999,
    longitudeAscendingNodeDeg: 74.006,
    orbitRadius3D: 28.8,
    visualRadius: 0.92,
    diameterKm: 50724,
    radiusKm: 25362,
    massKg: 8.681e25,
    axialTiltDeg: 97.77,
    inclinationDeg: 0.773,
    angularSpeed: 0.04,
    colorHex: '#49E6DA',
    bandHex: '#a5f3fc',
    hasRings: true,
    detailsSk:
      'Ľadový obor s modrozelenou metánovou atmosférou, ktorý obieha okolo Slnka takmer „naležato“ so sklonom osi 97,77°.',
    moonsSummarySk: '28 mesiacov (Titania, Oberon, Miranda)',
    observationTipSk: 'V ďalekohľade sa javí ako drobný tyrkysový kotúčik na tmavej oblohe.',
  },
  {
    id: 'neptun',
    nameSk: 'Neptún',
    categorySk: 'Ľadový obor',
    distanceAu: 30.11039,
    semiMajorAxisAu: 30.11039,
    orbitalPeriodDays: 60189.0,
    orbitalVelocityKmS: 5.43,
    meanLongitudeJ2000Deg: 304.88,
    eccentricity: 0.00946,
    argumentPerihelionDeg: 276.336,
    longitudeAscendingNodeDeg: 131.784,
    orbitRadius3D: 33.6,
    visualRadius: 0.88,
    diameterKm: 49244,
    radiusKm: 24622,
    massKg: 1.02413e26,
    axialTiltDeg: 28.32,
    inclinationDeg: 1.77,
    angularSpeed: 0.028,
    colorHex: '#3b82f6',
    bandHex: '#93c5fd',
    detailsSk:
      'Najvzdialenejšia známa planéta sústavy (30,11 AU) bičovaná extrémnymi vetrami s najväčším mesiacom Tritonom.',
    moonsSummarySk: '16 mesiacov (Triton)',
    observationTipSk: 'Vyžaduje dobrú hviezdnu mapu a tmavú oblohu bez mesačného svitu.',
  },
];

export const J2000_UTC_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

export function computeInitialMeanLongitudeRad(
  orbitalPeriodDays: number,
  meanLongitudeJ2000Deg: number,
  nowMs: number = Date.now()
): number {
  const daysSinceJ2000 = (nowMs - J2000_UTC_MS) / 86_400_000;
  const rawDeg = (meanLongitudeJ2000Deg + (360 / orbitalPeriodDays) * daysSinceJ2000) % 360;
  const normalizedDeg = rawDeg < 0 ? rawDeg + 360 : rawDeg;
  return (normalizedDeg * Math.PI) / 180;
}

export interface OrbitPoint3D {
  x: number;
  y: number;
  z: number;
}

export function solveEccentricAnomaly(meanAnomalyRad: number, eccentricity: number): number {
  const e = Math.max(0, Math.min(0.99, eccentricity));
  let E = e < 0.8 ? meanAnomalyRad : Math.PI;
  for (let i = 0; i < 10; i++) {
    const f = E - e * Math.sin(E) - meanAnomalyRad;
    const fp = 1 - e * Math.cos(E);
    const delta = f / Math.max(1e-6, fp);
    E -= delta;
    if (Math.abs(delta) < 1e-7) break;
  }
  return E;
}

export function computeOrbitPoint3D(
  orbitRadius: number,
  angleRad: number,
  inclinationDeg: number = 0,
  eccentricity: number = 0,
  argumentPerihelionDeg: number = 0,
  longitudeAscendingNodeDeg: number = 0
): OrbitPoint3D {
  const incRad = (inclinationDeg * Math.PI) / 180;
  if (!eccentricity || eccentricity <= 1e-6) {
    const baseX = Math.cos(angleRad) * orbitRadius;
    const baseZ = Math.sin(angleRad) * orbitRadius;
    return {
      x: baseX,
      y: Math.sin(angleRad) * orbitRadius * Math.sin(incRad),
      z: baseZ * Math.cos(incRad),
    };
  }

  const omega = (argumentPerihelionDeg * Math.PI) / 180;
  const ascNode = (longitudeAscendingNodeDeg * Math.PI) / 180;
  const meanAnomaly = angleRad - omega - ascNode;
  const E = solveEccentricAnomaly(meanAnomaly, eccentricity);

  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const bScale = Math.sqrt(Math.max(0.01, 1 - eccentricity * eccentricity));
  // Orbital plane coordinates with focus (Sun) at origin
  const orbX = orbitRadius * (cosE - eccentricity);
  const orbY = orbitRadius * bScale * sinE;

  const cosO = Math.cos(ascNode);
  const sinO = Math.sin(ascNode);
  const cosW = Math.cos(omega);
  const sinW = Math.sin(omega);
  const cosI = Math.cos(incRad);
  const sinI = Math.sin(incRad);

  const px = cosO * cosW - sinO * sinW * cosI;
  const py = sinO * cosW + cosO * sinW * cosI;
  const pz = sinW * sinI;

  const qx = -cosO * sinW - sinO * cosW * cosI;
  const qy = -sinO * sinW + cosO * cosW * cosI;
  const qz = cosW * sinI;

  // Map astronomy ecliptic (X_ecl, Y_ecl, Z_ecl) -> Three.js (x=X_ecl, y=Z_ecl, z=-Y_ecl)
  const eclX = px * orbX + qx * orbY;
  const eclY = py * orbX + qy * orbY;
  const eclZ = pz * orbX + qz * orbY;

  return {
    x: eclX,
    y: eclZ,
    z: -eclY,
  };
}

export interface CameraPreset3D {
  position: OrbitPoint3D;
  target: OrbitPoint3D;
}

export function computeOverviewCameraPreset(focusInnerOnly: boolean): CameraPreset3D {
  if (focusInnerOnly) {
    return {
      position: { x: 0, y: 15.5, z: 22.5 },
      target: { x: 0, y: 0, z: 0 },
    };
  }
  return {
    position: { x: 0, y: 31, z: 48 },
    target: { x: 0, y: 0, z: 0 },
  };
}

export function computePlanetFocusPreset(
  planetPos: OrbitPoint3D,
  visualRadius: number
): CameraPreset3D {
  const offsetDist = Math.max(4.5, visualRadius * 4.6);
  const len = Math.hypot(planetPos.x, planetPos.z) || 1;
  const nx = planetPos.x / len;
  const nz = planetPos.z / len;
  return {
    position: {
      x: planetPos.x + nx * offsetDist + nz * (offsetDist * 0.45),
      y: planetPos.y + offsetDist * 0.55,
      z: planetPos.z + nz * offsetDist - nx * (offsetDist * 0.45),
    },
    target: { ...planetPos },
  };
}
