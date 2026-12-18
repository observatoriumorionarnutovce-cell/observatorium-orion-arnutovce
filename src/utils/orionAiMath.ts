export interface VerifiedCalculationResult {
  kind:
    | 'distance-conversion'
    | 'angular-size'
    | 'luminosity-magnitude'
    | 'kepler-orbit'
    | 'gravity-escape'
    | 'travel-time'
    | 'schwarzschild'
    | 'hubble-expansion'
    | 'telescope-optics'
    | 'planet-comparison';
  titleSk: string;
  formulaLatex: string;
  stepsSk: string[];
  summarySk: string;
  assumptionsSk: string;
  uncertaintySk: string;
  verifiedData: Record<string, string | number>;
}

const KM_PER_AU = 149_597_870.7; // Exact IAU 2012 definition
const KM_PER_LY = 9_460_730_472_580.8; // Exact Julian year * c
const KM_PER_PC = 30_856_775_814_913.673; // IAU parsec (~3.26156 ly)
const C_KM_S = 299_792.458; // Speed of light km/s
const G_SI = 6.6743e-11; // CODATA 2018/2022 m^3 kg^-1 s^-2
const SIGMA_SB = 5.670374419e-8; // Stefan-Boltzmann W m^-2 K^-4
const SOLAR_MASS_KG = 1.98847e30;
const SOLAR_RADIUS_M = 6.957e8;
const SOLAR_TEMP_K = 5772;
const SOLAR_LUMINOSITY_W = 3.828e26;
const EARTH_MASS_KG = 5.9722e24;
const EARTH_RADIUS_KM = 6371.0;

export type DistanceUnit = 'km' | 'au' | 'ly' | 'pc';

export function convertDistanceUnits(value: number, fromUnit: DistanceUnit) {
  let km = value;
  if (fromUnit === 'au') km = value * KM_PER_AU;
  else if (fromUnit === 'ly') km = value * KM_PER_LY;
  else if (fromUnit === 'pc') km = value * KM_PER_PC;

  const au = km / KM_PER_AU;
  const ly = km / KM_PER_LY;
  const pc = km / KM_PER_PC;
  const lightSeconds = km / C_KM_S;

  return {
    km,
    au,
    ly,
    pc,
    lightSeconds,
  };
}

export function formatSci(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return 'N/A';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e6 || abs < 1e-3) {
    return n.toExponential(digits - 1).replace('e+', ' × 10^').replace('e', ' × 10^');
  }
  return Number(n.toPrecision(digits)).toLocaleString('sk-SK');
}

export function computeAngularSizeCalculation(
  diameterKm: number,
  distanceValue: number,
  distanceUnit: DistanceUnit = 'km'
): VerifiedCalculationResult {
  const safeD = Math.max(0.001, diameterKm);
  const { km: distKm } = convertDistanceUnits(Math.max(0.0001, distanceValue), distanceUnit);
  const thetaRad = 2 * Math.atan(safeD / (2 * distKm));
  const thetaDeg = (thetaRad * 180) / Math.PI;
  const thetaArcmin = thetaDeg * 60;
  const thetaArcsec = thetaDeg * 3600;

  return {
    kind: 'angular-size',
    titleSk: 'Výpočet uhlovej veľkosti telesa',
    formulaLatex: '$$\\theta = 2 \\arctan\\left(\\frac{D}{2d}\\right) \\approx \\frac{D}{d} \\cdot 206\\,265"$$',
    stepsSk: [
      `1. Prevod vzdialenosti na kilometre: $d = ${formatSci(distKm)}\\text{ km}$.`,
      `2. Skutočný priemer telesa: $D = ${formatSci(safeD)}\\text{ km}$.`,
      `3. Uhlový priemer: $\\theta = 2\\arctan(${formatSci(safeD)} / (2 \\cdot ${formatSci(distKm)})) = ${formatSci(thetaRad)}\\text{ rad}$.`,
      `4. Výsledok: **${thetaArcsec.toFixed(2)}"** (${thetaArcmin.toFixed(3)}', teda ${thetaDeg.toFixed(5)}°).`,
    ],
    summarySk: `Teleso s priemerom ${formatSci(safeD)} km vo vzdialenosti ${distanceValue} ${distanceUnit.toUpperCase()} má uhlový priemer **${thetaArcsec.toFixed(2)}"** (${thetaArcmin.toFixed(3)}').`,
    assumptionsSk: 'Predpokladá sa guľová symetria telesa a euklidovská vzdialenosť (zanedbaný kozmologický posun).',
    uncertaintySk: 'Presnosť závisí od presnosti zadaného priemeru a okamžitej geocentrickej vzdialenosti.',
    verifiedData: {
      arcsec: Number(thetaArcsec.toFixed(3)),
      arcmin: Number(thetaArcmin.toFixed(4)),
      deg: Number(thetaDeg.toFixed(6)),
    },
  };
}

export function computeLuminosityAndAbsoluteMag(params: {
  radiusSolar?: number;
  tempK?: number;
  apparentMag?: number;
  distancePc?: number;
}): VerifiedCalculationResult {
  const R_sun = params.radiusSolar ?? 1.0;
  const T = params.tempK ?? SOLAR_TEMP_K;
  const lumRatio = Math.pow(R_sun, 2) * Math.pow(T / SOLAR_TEMP_K, 4);
  const lumWatts = lumRatio * SOLAR_LUMINOSITY_W;
  // Sun bolometric absolute mag ~ 4.74
  const absBolMag = 4.74 - 2.5 * Math.log10(Math.max(1e-12, lumRatio));

  const steps: string[] = [
    `1. Stefanov-Boltzmannov zákon: $L = 4\\pi R^2 \\sigma T^4$.`,
    `2. Pomer voči Slnku: $L/L_\\odot = (${R_sun})^2 \\cdot (${T} / 5772)^4 = ${formatSci(lumRatio)}\\,L_\\odot$.`,
    `3. Žiarivý výkon: $L \\approx ${formatSci(lumWatts)}\\text{ W}$, bolometrická absolútna magnitúda $M_{\\text{bol}} \\approx ${absBolMag.toFixed(2)}$.`,
  ];

  let absMagFromDist: number | undefined;
  if (typeof params.apparentMag === 'number' && typeof params.distancePc === 'number' && params.distancePc > 0) {
    absMagFromDist = params.apparentMag - 5 * Math.log10(params.distancePc / 10);
    steps.push(
      `4. Modul vzdialenosti (bez extinkcie): $M = m - 5\\log_{10}(d_{\\text{pc}}/10) = ${params.apparentMag} - 5\\log_{10}(${params.distancePc}/10) = ${absMagFromDist.toFixed(2)}\\text{ mag}$.`
    );
  }

  return {
    kind: 'luminosity-magnitude',
    titleSk: 'Výpočet svietivosti a absolútnej hviezdnej veľkosti',
    formulaLatex: '$$L = 4\\pi R^2 \\sigma T^4, \\qquad M = m - 5\\log_{10}\\!\\left(\\frac{d_{\\text{pc}}}{10}\\right)$$',
    stepsSk: steps,
    summarySk:
      absMagFromDist !== undefined
        ? `Absolútna magnitúda z modulu vzdialenosti: **M = ${absMagFromDist.toFixed(2)} mag**. Modelová svietivosť hviezdy ($R=${R_sun}\\,R_\\odot$, $T=${T}\\text{ K}$): **${formatSci(lumRatio)} L☉**.`
        : `Svietivosť hviezdy ($R=${R_sun}\\,R_\\odot$, $T=${T}\\text{ K}$): **${formatSci(lumRatio)} L☉** ($${formatSci(lumWatts)}\\text{ W}$), $M_{\\text{bol}} \\approx ${absBolMag.toFixed(2)}\\text{ mag}$.`,
    assumptionsSk: 'Ideálny žiarič čierneho telesa; pri module vzdialenosti je zanedbaná medzihviezdna extinkcia $A_V = 0$.',
    uncertaintySk: 'Reálne hviezdne atmosféry majú absorpčné pásy a prachové začervenanie môže posunúť $M$ o niekoľko desatín mag.',
    verifiedData: {
      luminositySolar: Number(lumRatio.toPrecision(4)),
      luminosityWatts: lumWatts,
      absBolMag: Number(absBolMag.toFixed(2)),
      ...(absMagFromDist !== undefined ? { absMagDistanceModulus: Number(absMagFromDist.toFixed(2)) } : {}),
    },
  };
}

export function computeGravityAndEscapeCalculation(params: {
  massEarth?: number;
  massSolar?: number;
  radiusKm?: number;
  secondMassKg?: number;
  distanceKm?: number;
}): VerifiedCalculationResult {
  const massKg =
    params.massSolar !== undefined
      ? params.massSolar * SOLAR_MASS_KG
      : (params.massEarth ?? 1.0) * EARTH_MASS_KG;
  const radiusM = (params.radiusKm ?? EARTH_RADIUS_KM) * 1000;
  const distM = (params.distanceKm ?? params.radiusKm ?? EARTH_RADIUS_KM) * 1000;

  const surfaceG = (G_SI * massKg) / (distM * distM);
  const escapeKmS = Math.sqrt((2 * G_SI * massKg) / radiusM) / 1000;
  const circularKmS = escapeKmS / Math.SQRT2;
  const forceN =
    params.secondMassKg !== undefined
      ? (G_SI * massKg * params.secondMassKg) / (distM * distM)
      : undefined;

  const steps = [
    `1. Hmotnosť telesa: $M = ${formatSci(massKg)}\\text{ kg}$, referenčný polomer/vzdialenosť $r = ${formatSci(distM / 1000)}\\text{ km}$.`,
    `2. Gravitačné zrýchlenie: $g = G M / r^2 = ${surfaceG.toFixed(3)}\\text{ m/s}^2$ (${(surfaceG / 9.80665).toFixed(2)} g₀).`,
    `3. 1. kozmická rýchlosť (kruhová): $v_1 = ${circularKmS.toFixed(2)}\\text{ km/s}$; 2. kozmická rýchlosť (úniková): $v_{\\text{esc}} = \\sqrt{2GM/R} = ${escapeKmS.toFixed(2)}\\text{ km/s}$.`,
  ];
  if (forceN !== undefined) {
    steps.push(
      `4. Newtonova gravitačná sila na teleso s hmotnosťou $m_2 = ${params.secondMassKg}\\text{ kg}$: $F = G M m_2 / r^2 = ${formatSci(forceN)}\\text{ N}$.`
    );
  }

  return {
    kind: 'gravity-escape',
    titleSk: 'Gravitačné zrýchlenie, sila a úniková rýchlosť',
    formulaLatex: '$$g = \\frac{GM}{r^2}, \\qquad F = \\frac{GMm_2}{r^2}, \\qquad v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}$$',
    stepsSk: steps,
    summarySk: `Gravitačné zrýchlenie: **${surfaceG.toFixed(3)} m/s²**, úniková rýchlosť: **${escapeKmS.toFixed(2)} km/s**${forceN !== undefined ? `, gravitačná sila: **${formatSci(forceN)} N**` : ''}.`,
    assumptionsSk: 'Newtonovský sféricky symetrický model bez slapových korekcií a relativistických efektov.',
    uncertaintySk: 'Pre silné gravitačné polia (neutrónové hviezdy, čierne diery) je nutná všeobecná teória relativity.',
    verifiedData: {
      surfaceGravityMS2: Number(surfaceG.toFixed(4)),
      escapeVelocityKmS: Number(escapeKmS.toFixed(3)),
      ...(forceN !== undefined ? { forceN } : {}),
    },
  };
}

export function computeFlightAndLightTime(
  distanceValue: number,
  distanceUnit: DistanceUnit,
  probeSpeedKmS = 17.0 // ~Voyager 1 heliocentric speed
): VerifiedCalculationResult {
  const { km, au, ly, pc } = convertDistanceUnits(Math.max(0.00001, distanceValue), distanceUnit);
  const lightSec = km / C_KM_S;
  const lightMin = lightSec / 60;
  const lightHours = lightSec / 3600;
  const lightYears = km / KM_PER_LY;

  const probeSec = km / Math.max(0.1, probeSpeedKmS);
  const probeDays = probeSec / 86400;
  const probeYears = probeDays / 365.25;

  const lightHuman =
    lightSec < 120
      ? `${lightSec.toFixed(2)} s`
      : lightHours < 48
      ? `${lightMin.toFixed(1)} min (${lightHours.toFixed(2)} h)`
      : `${lightYears.toFixed(4)} rokov`;

  const probeHuman =
    probeDays < 60
      ? `${probeDays.toFixed(1)} dní`
      : `${formatSci(probeYears)} rokov`;

  return {
    kind: 'travel-time',
    titleSk: 'Prevod vzdialenosti a výpočet času letu svetla / sondy',
    formulaLatex: '$$t_{\\text{svetlo}} = \\frac{d}{c}, \\qquad t_{\\text{sonda}} = \\frac{d}{v}$$',
    stepsSk: [
      `1. Vzdialenosť: **${formatSci(km)} km** = **${formatSci(au)} AU** = **${formatSci(ly)} ly** = **${formatSci(pc)} pc**.`,
      `2. Čas letu svetla ($c = 299\\,792.458\\text{ km/s}$): **${lightHuman}**.`,
      `3. Orientačný čas letu pri priemernej rýchlosti sondy $v = ${probeSpeedKmS}\\text{ km/s}$ (bez gravitačných manévrov): **${probeHuman}**.`,
    ],
    summarySk: `Vzdialenosť ${distanceValue} ${distanceUnit.toUpperCase()} zodpovedá ${formatSci(au)} AU (${formatSci(ly)} ly). Svetlo túto dráhu preletí za **${lightHuman}**, sonda rýchlosťou ${probeSpeedKmS} km/s za **${probeHuman}**.`,
    assumptionsSk: `Priamočiara konštantná rýchlosť ${probeSpeedKmS} km/s (zjednodušený kinematický odhad bez Hohmannovej elipsy a gravitačných prakov).`,
    uncertaintySk: 'Skutočné kozmické lety závisia od štartovacieho okna, orbitálnej mechaniky a gravitačných manévrov.',
    verifiedData: {
      km,
      au,
      ly,
      pc,
      lightSeconds: lightSec,
      probeYears,
    },
  };
}

export interface PlanetFactRow {
  id: string;
  nameSk: string;
  typeSk: string;
  distanceAu: number;
  diameterKm: number;
  massEarth: number;
  densityKgM3: number;
  gravityMS2: number;
  orbitalPeriodDays: number;
  orbitalPeriodYears: number;
  meanTempC: number;
  moonsKnown: number;
  rings: string;
}

// Verified NASA Planetary Fact Sheet values
export const VERIFIED_PLANET_FACTS: Record<string, PlanetFactRow> = {
  mercury: { id: 'mercury', nameSk: 'Merkúr', typeSk: 'Kamenná planéta', distanceAu: 0.387, diameterKm: 4879, massEarth: 0.0553, densityKgM3: 5427, gravityMS2: 3.7, orbitalPeriodDays: 88.0, orbitalPeriodYears: 0.241, meanTempC: 167, moonsKnown: 0, rings: 'Nie' },
  venus: { id: 'venus', nameSk: 'Venuša', typeSk: 'Kamenná planéta', distanceAu: 0.723, diameterKm: 12104, massEarth: 0.815, densityKgM3: 5243, gravityMS2: 8.87, orbitalPeriodDays: 224.7, orbitalPeriodYears: 0.615, meanTempC: 464, moonsKnown: 0, rings: 'Nie' },
  earth: { id: 'earth', nameSk: 'Zem', typeSk: 'Kamenná planéta', distanceAu: 1.0, diameterKm: 12742, massEarth: 1.0, densityKgM3: 5514, gravityMS2: 9.81, orbitalPeriodDays: 365.25, orbitalPeriodYears: 1.0, meanTempC: 15, moonsKnown: 1, rings: 'Nie' },
  mars: { id: 'mars', nameSk: 'Mars', typeSk: 'Kamenná planéta', distanceAu: 1.524, diameterKm: 6779, massEarth: 0.107, densityKgM3: 3933, gravityMS2: 3.71, orbitalPeriodDays: 687.0, orbitalPeriodYears: 1.88, meanTempC: -65, moonsKnown: 2, rings: 'Nie' },
  jupiter: { id: 'jupiter', nameSk: 'Jupiter', typeSk: 'Plynný obor', distanceAu: 5.204, diameterKm: 139820, massEarth: 317.8, densityKgM3: 1326, gravityMS2: 24.79, orbitalPeriodDays: 4331, orbitalPeriodYears: 11.86, meanTempC: -110, moonsKnown: 95, rings: 'Áno (slabé prachové)' },
  saturn: { id: 'saturn', nameSk: 'Saturn', typeSk: 'Plynný obor', distanceAu: 9.582, diameterKm: 116460, massEarth: 95.16, densityKgM3: 687, gravityMS2: 10.44, orbitalPeriodDays: 10747, orbitalPeriodYears: 29.45, meanTempC: -140, moonsKnown: 146, rings: 'Áno (rozsiahle ľadové prstence)' },
  uranus: { id: 'uranus', nameSk: 'Urán', typeSk: 'Ľadový obor', distanceAu: 19.218, diameterKm: 50724, massEarth: 14.54, densityKgM3: 1271, gravityMS2: 8.69, orbitalPeriodDays: 30589, orbitalPeriodYears: 84.01, meanTempC: -195, moonsKnown: 28, rings: 'Áno (13 úzkych prstencov)' },
  neptune: { id: 'neptune', nameSk: 'Neptún', typeSk: 'Ľadový obor', distanceAu: 30.11, diameterKm: 49244, massEarth: 17.15, densityKgM3: 1638, gravityMS2: 11.15, orbitalPeriodDays: 59800, orbitalPeriodYears: 164.8, meanTempC: -200, moonsKnown: 16, rings: 'Áno (5 slabých prstencov)' },
  moon: { id: 'moon', nameSk: 'Mesiac (Luna)', typeSk: 'Prirodzený satelit Zeme', distanceAu: 0.00257, diameterKm: 3474, massEarth: 0.0123, densityKgM3: 3344, gravityMS2: 1.62, orbitalPeriodDays: 27.32, orbitalPeriodYears: 0.075, meanTempC: -23, moonsKnown: 0, rings: 'Nie' },
  pluto: { id: 'pluto', nameSk: 'Pluto', typeSk: 'Trpasličia planéta', distanceAu: 39.48, diameterKm: 2376, massEarth: 0.0022, densityKgM3: 1854, gravityMS2: 0.62, orbitalPeriodDays: 90560, orbitalPeriodYears: 247.9, meanTempC: -225, moonsKnown: 5, rings: 'Nie' },
};

const PLANET_ALIASES: Record<string, string> = {
  merkur: 'mercury', mercury: 'mercury',
  venusa: 'venus', venus: 'venus',
  zem: 'earth', earth: 'earth',
  mars: 'mars',
  jupiter: 'jupiter',
  saturn: 'saturn',
  uran: 'uranus', uranus: 'uranus',
  neptun: 'neptune', neptune: 'neptune',
  mesiac: 'moon', luna: 'moon', moon: 'moon',
  pluto: 'pluto',
};

export function compareBodiesMathematically(idA: string, idB: string): VerifiedCalculationResult | null {
  const a = VERIFIED_PLANET_FACTS[idA];
  const b = VERIFIED_PLANET_FACTS[idB];
  if (!a || !b || a.id === b.id) return null;

  const diamRatio = (a.diameterKm / b.diameterKm).toFixed(2);
  const massRatio = (a.massEarth / b.massEarth).toFixed(2);
  const periodRatio = (b.orbitalPeriodYears / a.orbitalPeriodYears).toFixed(2);

  return {
    kind: 'planet-comparison',
    titleSk: `Kvantitatívne porovnanie: ${a.nameSk} vs. ${b.nameSk}`,
    formulaLatex: '$$\\frac{M_A}{M_B}, \\quad \\frac{D_A}{D_B}, \\quad T \\propto a^{3/2}$$',
    stepsSk: [
      `| Parameter | ${a.nameSk} | ${b.nameSk} |`,
      `| --- | --- | --- |`,
      `| Typ telesa | ${a.typeSk} | ${b.typeSk} |`,
      `| Stredná vzdialenosť od Slnka | ${a.distanceAu} AU | ${b.distanceAu} AU |`,
      `| Rovníkový priemer | ${a.diameterKm.toLocaleString('sk-SK')} km | ${b.diameterKm.toLocaleString('sk-SK')} km |`,
      `| Hmotnosť (M⊕ = 1) | ${a.massEarth} M⊕ | ${b.massEarth} M⊕ |`,
      `| Stredná hustota | ${a.densityKgM3} kg/m³ | ${b.densityKgM3} kg/m³ |`,
      `| Povrchová gravitácia (1 bar / povrch) | ${a.gravityMS2} m/s² | ${b.gravityMS2} m/s² |`,
      `| Obežná doba | ${a.orbitalPeriodYears} r. | ${b.orbitalPeriodYears} r. |`,
      `| Známe mesiace / prstence | ${a.moonsKnown} / ${a.rings} | ${b.moonsKnown} / ${b.rings} |`,
    ],
    summarySk: `${a.nameSk} má ${diamRatio}× priemer a ${massRatio}× hmotnosť oproti telesu ${b.nameSk}. Obežná doba ${b.nameSk} je ${periodRatio}× dlhšia než pri ${a.nameSk} (v súlade s 3. Keplerovým zákonom).`,
    assumptionsSk: 'Hodnoty pochádzajú z NASA Planetary Fact Sheet (pri plynných obroch je gravitácia uvádzaná na hladine tlaku 1 bar).',
    uncertaintySk: 'Počty menších mesiacov sa priebežne aktualizujú podľa potvrdených objavov IAU Minor Planet Center.',
    verifiedData: {
      diameterRatio: Number(diamRatio),
      massRatio: Number(massRatio),
    },
  };
}

function stripDiacritics(input: string): string {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function detectAndRunCalculation(prompt: string): VerifiedCalculationResult | null {
  const norm = stripDiacritics(prompt);
  const nums = prompt.match(/\d+(?:[.,]\d+)?/g)?.map((n) => Number(n.replace(',', '.'))) || [];

  // 1. Compare two Solar System bodies
  const matchedPlanets: string[] = [];
  for (const [alias, id] of Object.entries(PLANET_ALIASES)) {
    const regex = new RegExp(`\\b${alias}\\b`, 'i');
    if (regex.test(norm) && !matchedPlanets.includes(id)) {
      matchedPlanets.push(id);
    }
  }
  if (matchedPlanets.length >= 2 && /porovnaj|rozdiel|vs|proti|compare/.test(norm)) {
    return compareBodiesMathematically(matchedPlanets[0], matchedPlanets[1]);
  }

  // 2. Angular size calculation
  if (/uhlov|angular|arcsec|oblukov/.test(norm) && nums.length >= 2) {
    const unit: DistanceUnit = norm.includes('au')
      ? 'au'
      : norm.includes('ly') || norm.includes('svetel')
      ? 'ly'
      : norm.includes('pc') || norm.includes('parsek')
      ? 'pc'
      : 'km';
    return computeAngularSizeCalculation(nums[0], nums[1], unit);
  }

  // 3. Luminosity / absolute magnitude
  if (/svietivost|absolutn|magnitud|luminos/.test(norm)) {
    if (norm.includes('pc') && nums.length >= 2) {
      return computeLuminosityAndAbsoluteMag({ apparentMag: nums[0], distancePc: nums[1] });
    }
    const r = nums[0] ?? 1.0;
    const t = nums[1] ?? (r > 100 ? r : 5772);
    return computeLuminosityAndAbsoluteMag({
      radiusSolar: r > 100 ? 1.0 : r,
      tempK: r > 100 ? r : t,
    });
  }

  // 4. Gravity / escape velocity
  if (/gravit|unikov|escape|kozmick.*rychlost/.test(norm)) {
    return computeGravityAndEscapeCalculation({
      massEarth: nums[0] ?? 1,
      radiusKm: nums[1] ?? EARTH_RADIUS_KM,
      secondMassKg: nums[2],
    });
  }

  // 5. Schwarzschild / black hole
  if (/schwarzschild|horizont udalosti|cierna diera/.test(norm) && nums.length >= 1) {
    const m = Math.max(0.01, nums[0]);
    const rsKm = (2 * G_SI * (m * SOLAR_MASS_KG)) / ((C_KM_S * 1000) ** 2 * 1000);
    return {
      kind: 'schwarzschild',
      titleSk: 'Výpočet Schwarzschildovho polomeru',
      formulaLatex: '$$R_s = \\frac{2 G M}{c^2}$$',
      stepsSk: [
        `1. Hmotnosť čiernej diery: $M = ${m}\\,M_\\odot = ${formatSci(m * SOLAR_MASS_KG)}\\text{ kg}$.`,
        `2. Polomer horizontu udalostí: $R_s = \\frac{2 \\cdot 6.6743\\times 10^{-11} \\cdot M}{(2.9979\\times 10^8)^2} = ${formatSci(rsKm)}\\text{ km}$.`,
        `3. Fotónová sféra (nerotujúca čierna diera): $1.5\\,R_s = ${formatSci(1.5 * rsKm)}\\text{ km}$.`,
      ],
      summarySk: `Pre nerotujúcu čiernu dieru s hmotnosťou ${m} M☉ je Schwarzschildov polomer **$R_s \\approx ${formatSci(rsKm)}$ km**.`,
      assumptionsSk: 'Platí pre statickú sféricky symetrickú Schwarzschildovu čiernu dieru bez elektrického náboja a rotácie.',
      uncertaintySk: 'Reálne rotujúce Kerrove čierne diery majú horizont menší až o faktor 2 pri maximálnom spine.',
      verifiedData: { solarMasses: m, schwarzschildRadiusKm: Number(rsKm.toFixed(4)) },
    };
  }

  // 6. Kepler's 3rd law / orbit period
  if ((/kepler|obez.*dob|polos|orbit/.test(norm) || (/au/.test(norm) && /rok|dni|period/.test(norm))) && nums.length >= 1) {
    const a = Math.max(0.01, nums[0]);
    const mStar = nums[1] ?? 1.0;
    const tYears = Math.sqrt(Math.pow(a, 3) / Math.max(0.05, mStar));
    const tDays = tYears * 365.25;
    const vKmS = (2 * Math.PI * a * KM_PER_AU) / (tYears * 365.25 * 86400);
    return {
      kind: 'kepler-orbit',
      titleSk: 'Keplerov výpočet obežnej dráhy',
      formulaLatex: '$$T = \\sqrt{\\frac{a^3}{M_1 + M_2}}$$',
      stepsSk: [
        `1. Zadaná veľká polos $a = ${a}\\text{ AU}$ okolo hviezdy s hmotnosťou $M_\\star = ${mStar}\\,M_\\odot$.`,
        `2. Obežná doba: $T = \\sqrt{${a}^3 / ${mStar}} = ${tYears.toFixed(3)}\\text{ roka}$ ($${formatSci(tDays)}\\text{ dní}$).`,
        `3. Stredná orbitálna rýchlosť: $v \\approx ${vKmS.toFixed(2)}\\text{ km/s}$.`,
      ],
      summarySk: `Obežná doba pri $a = ${a}$ AU a $M_\\star = ${mStar}\\,M_\\odot$ je **${tYears.toFixed(3)} roka** (${tDays.toFixed(1)} dní), priemerná rýchlosť **${vKmS.toFixed(2)} km/s**.`,
      assumptionsSk: 'Dvojteliesový problém so zanedbanou hmotnosťou planéty ($M_2 \\ll M_1$) a nulovou alebo malou excentricitou pre priemernú rýchlosť.',
      uncertaintySk: 'Pri vysokých excentricitách sa okamžitá rýchlosť mení medzi perihéliom a aféliom podľa zákona plôch.',
      verifiedData: { semiMajorAxisAu: a, starMassSolar: mStar, periodYears: Number(tYears.toFixed(4)) },
    };
  }

  // 7. Distance conversions & flight time
  if (/preved|prevod|cas letu|ako dlho|svetelnych rokov|svetelne roky|parsek|\bau\b|\bly\b|\bpc\b/.test(norm) && nums.length >= 1) {
    const unit: DistanceUnit = /\bly\b|svetel/.test(norm)
      ? 'ly'
      : /\bpc\b|parsek/.test(norm)
      ? 'pc'
      : /\bau\b/.test(norm)
      ? 'au'
      : 'km';
    const speed = nums.length >= 2 && /rychlost|km\/s|sondu|sonda/.test(norm) ? nums[1] : 17.0;
    return computeFlightAndLightTime(nums[0], unit, speed);
  }

  // 8. Telescope optics (magnification / focal / exit pupil)
  if (/zvacsen|okular|dalekohlad|teleskop|pupila|ohnisk|bresser/.test(norm) && nums.length >= 1) {
    const hasCustomFocal = nums.length >= 2 && nums[0] > 100 && nums[1] < 100;
    const apertureMm = hasCustomFocal && nums.length >= 3 ? nums[2] : 130;
    const focalMm = hasCustomFocal ? nums[0] : 650;
    const eyepieceMm = hasCustomFocal ? nums[1] : nums[0] <= 50 ? nums[0] : 10;
    const mag = focalMm / Math.max(1, eyepieceMm);
    const pupil = apertureMm / mag;
    const dawes = 116 / apertureMm;
    return {
      kind: 'telescope-optics',
      titleSk: 'Výpočet optiky ďalekohľadu',
      formulaLatex: '$$M = \\frac{f_{\\text{obj}}}{f_{\\text{ok}}}, \\qquad d_{\\text{pup}} = \\frac{D}{M}, \\qquad R_{\\text{Dawes}} = \\frac{116"}{D_{\\text{mm}}}$$',
      stepsSk: [
        `1. Priemer objektívu $D = ${apertureMm}\\text{ mm}$, ohnisková vzdialenosť $f_{\\text{obj}} = ${focalMm}\\text{ mm}$, okulár $f_{\\text{ok}} = ${eyepieceMm}\\text{ mm}$.`,
        `2. Zväčšenie: $M = ${focalMm} / ${eyepieceMm} = ${mag.toFixed(1)}\\times$.`,
        `3. Výstupná pupila: $d_{\\text{pup}} = ${apertureMm} / ${mag.toFixed(1)} = ${pupil.toFixed(2)}\\text{ mm}$ (optimálna pre planéty ~0.6–1.5 mm, pre hmloviny ~2–5 mm).`,
        `4. Teoretický Dawesov limit rozlíšenia dvojhviezd: **${dawes.toFixed(2)}"**.`,
      ],
      summarySk: `S ${eyepieceMm} mm okulárom dosiahnete zväčšenie **${mag.toFixed(1)}×** a výstupnú pupilu **${pupil.toFixed(2)} mm**.`,
      assumptionsSk: 'Bez prídavného Barlow člena (ak použijete 3× Barlow na Bresser Spica 130/650, zväčšenie sa strojnásobí).',
      uncertaintySk: 'Reálne rozlíšenie v noci obmedzuje atmosférický seeing (na Slovensku typicky 1.5" až 3").',
      verifiedData: { magnification: Number(mag.toFixed(1)), exitPupilMm: Number(pupil.toFixed(2)), dawesArcsec: Number(dawes.toFixed(2)) },
    };
  }

  return null;
}
