export interface PlanetBody3D {
  id: string;
  nameSk: string;
  categorySk: string;
  distanceAu: number;
  orbitalPeriodDays: number;
  meanLongitudeJ2000Deg: number;
  orbitRadius3D: number;
  visualRadius: number;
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
    distanceAu: 0.39,
    orbitalPeriodDays: 87.97,
    meanLongitudeJ2000Deg: 252.25,
    orbitRadius3D: 5.2,
    visualRadius: 0.42,
    axialTiltDeg: 0.03,
    inclinationDeg: 7.0,
    angularSpeed: 0.56,
    colorHex: '#94a3b8',
    bandHex: '#64748b',
    detailsSk:
      'Najbližšia planéta k Slnku s kráterovaným povrchom a extrémnymi teplotnými rozdielmi medzi dňom a nocou.',
    moonsSummarySk: '0 mesiacov',
    observationTipSk: 'Viditeľný nízko nad obzorom krátko po západe alebo pred východom Slnka.',
  },
  {
    id: 'venusa',
    nameSk: 'Venuša',
    categorySk: 'Terestriálna planéta',
    distanceAu: 0.72,
    orbitalPeriodDays: 224.7,
    meanLongitudeJ2000Deg: 181.98,
    orbitRadius3D: 7.6,
    visualRadius: 0.64,
    axialTiltDeg: 177.4,
    inclinationDeg: 3.39,
    angularSpeed: 0.36,
    colorHex: '#E6AC49',
    bandHex: '#fde68a',
    detailsSk:
      'Najjasnejšia planéta na našej oblohe zahalená v hustých mrakoch kyseliny sírovej so silným skleníkovým efektom.',
    moonsSummarySk: '0 mesiacov',
    observationTipSk: 'V ďalekohľade krásne ukazuje fázy podobne ako Mesiac (kosák až štvrť).',
  },
  {
    id: 'zem',
    nameSk: 'Zem a Mesiac',
    categorySk: 'Terestriálna planéta',
    distanceAu: 1.0,
    orbitalPeriodDays: 365.256,
    meanLongitudeJ2000Deg: 100.46,
    orbitRadius3D: 10.4,
    visualRadius: 0.7,
    axialTiltDeg: 23.44,
    inclinationDeg: 0.0,
    angularSpeed: 0.25,
    colorHex: '#4969E6',
    bandHex: '#15803d',
    hasMoon: true,
    detailsSk:
      'Naša domovská planéta s kvapalnou vodou na povrchu, ochrannou magnetosférou a prirodzeným satelitom Mesiacom.',
    moonsSummarySk: '1 prirodzený satelit (Mesiac)',
    observationTipSk: 'Referenčné teleso pre všetky geocentrické pozorovania a výpočty výšky nad obzorom.',
  },
  {
    id: 'mars',
    nameSk: 'Mars',
    categorySk: 'Terestriálna planéta',
    distanceAu: 1.52,
    orbitalPeriodDays: 686.98,
    meanLongitudeJ2000Deg: 355.45,
    orbitRadius3D: 13.4,
    visualRadius: 0.54,
    axialTiltDeg: 25.19,
    inclinationDeg: 1.85,
    angularSpeed: 0.17,
    colorHex: '#ef4444',
    bandHex: '#9a3412',
    detailsSk:
      'Červená planéta s polárnymi čiapočkami zo zmrznutej vody a oxidu uhličitého a sopkou Olympus Mons.',
    moonsSummarySk: '2 mesiace (Phobos, Deimos)',
    observationTipSk: 'Počas opozície sú v Bresseri 130/650 rozlíšiteľné albedové útvary a polárna čiapočka.',
  },
  {
    id: 'jupiter',
    nameSk: 'Jupiter',
    categorySk: 'Plynný obor',
    distanceAu: 5.2,
    orbitalPeriodDays: 4332.59,
    meanLongitudeJ2000Deg: 34.4,
    orbitRadius3D: 18.2,
    visualRadius: 1.45,
    axialTiltDeg: 3.13,
    inclinationDeg: 1.3,
    angularSpeed: 0.095,
    colorHex: '#d97706',
    bandHex: '#fef3c7',
    detailsSk:
      'Najväčšia planéta slnečnej sústavy s výraznými oblačnými pásmi, Veľkou červenou škvrnou a silným magnetickým poľom.',
    moonsSummarySk: '95 potvrdených mesiacov (Io, Europa, Ganymedes, Callisto)',
    observationTipSk: 'Štyri Galileove mesiace a hlavné rovníkové pásy sú ľahko pozorovateľné už pri 65× zväčšení.',
  },
  {
    id: 'saturn',
    nameSk: 'Saturn',
    categorySk: 'Plynný obor',
    distanceAu: 9.58,
    orbitalPeriodDays: 10759.22,
    meanLongitudeJ2000Deg: 49.94,
    orbitRadius3D: 23.6,
    visualRadius: 1.22,
    axialTiltDeg: 26.73,
    inclinationDeg: 2.49,
    angularSpeed: 0.062,
    colorHex: '#eab308',
    bandHex: '#fef08a',
    hasRings: true,
    detailsSk:
      'Druhý najväčší plynný obor známy spektakulárnym systémom prstencov zo zamrznutého vodného ľadu a prachových častíc.',
    moonsSummarySk: '146 potvrdených mesiacov (najväčší Titan)',
    observationTipSk: 'Prstence aj mesiac Titan sú pôsobivým cieľom večerných pozorovaní v Arnutovciach.',
  },
  {
    id: 'uran',
    nameSk: 'Urán',
    categorySk: 'Ľadový obor',
    distanceAu: 19.19,
    orbitalPeriodDays: 30685.4,
    meanLongitudeJ2000Deg: 313.23,
    orbitRadius3D: 28.8,
    visualRadius: 0.92,
    axialTiltDeg: 97.77,
    inclinationDeg: 0.77,
    angularSpeed: 0.04,
    colorHex: '#49E6DA',
    bandHex: '#a5f3fc',
    hasRings: true,
    detailsSk:
      'Ľadový obor s modrozelenou metánovou atmosférou, ktorý obieha okolo Slnka takmer „naležato“ so sklonom osi 97,8°.',
    moonsSummarySk: '28 mesiacov (Titania, Oberon, Miranda)',
    observationTipSk: 'V ďalekohľade sa javí ako drobný tyrkysový kotúčik na tmavej oblohe.',
  },
  {
    id: 'neptun',
    nameSk: 'Neptún',
    categorySk: 'Ľadový obor',
    distanceAu: 30.07,
    orbitalPeriodDays: 60189.0,
    meanLongitudeJ2000Deg: 304.88,
    orbitRadius3D: 33.6,
    visualRadius: 0.88,
    axialTiltDeg: 28.32,
    inclinationDeg: 1.77,
    angularSpeed: 0.028,
    colorHex: '#3b82f6',
    bandHex: '#93c5fd',
    detailsSk:
      'Najvzdialenejšia známa planéta sústavy bičovaná najrýchlejšími vetrami v slnečnej sústave s najväčším mesiacom Tritonom.',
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

export function computeOrbitPoint3D(
  orbitRadius: number,
  angleRad: number,
  inclinationDeg: number = 0
): OrbitPoint3D {
  const incRad = (inclinationDeg * Math.PI) / 180;
  const baseX = Math.cos(angleRad) * orbitRadius;
  const baseZ = Math.sin(angleRad) * orbitRadius;
  return {
    x: baseX,
    y: Math.sin(angleRad) * orbitRadius * Math.sin(incRad),
    z: baseZ * Math.cos(incRad),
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
