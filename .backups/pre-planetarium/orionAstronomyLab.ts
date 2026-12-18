// Fyzikálne a optické výpočty pre ORION ASTRONOMY LAB (Arnutovce · Bresser Spica 130/650 EQ3)

export const BRESSER_130_CONFIG = {
  nameSk: 'Bresser Spica 130/650 EQ3',
  apertureMm: 130,
  focalLengthMm: 650,
  focalRatio: 5.0,
  eyepiecesMm: [20, 10, 4] as const,
  barlow: 3.0,
  locationNameSk: 'Arnutovce (48.99° SŠ, 20.53° VD)',
  defaultBortle: 4,
};

export interface MagnificationResult {
  magnification: number;
  exitPupilMm: number;
  maxUsefulMagnification: number;
  isOverUsefulLimit: boolean;
  idealTargetSk: string;
  notesSk: string;
}

export function calculateMagnification(
  eyepieceMm: number,
  barlowFactor = 1.0,
  focalLengthMm = BRESSER_130_CONFIG.focalLengthMm,
  apertureMm = BRESSER_130_CONFIG.apertureMm
): MagnificationResult {
  const safeEyepiece = Math.max(1, eyepieceMm);
  const safeBarlow = Math.max(0.5, barlowFactor);
  const safeFocal = Math.max(50, focalLengthMm);
  const safeAperture = Math.max(20, apertureMm);

  const magnification = Number(((safeFocal * safeBarlow) / safeEyepiece).toFixed(2));
  const exitPupilMm = Number((safeAperture / Math.max(0.1, magnification)).toFixed(2));
  const maxUsefulMagnification = Math.round(safeAperture * 2);
  const isOverUsefulLimit = magnification > maxUsefulMagnification;

  let idealTargetSk = 'Univerzálne pozorovanie jasných objektov a hviezdokôp';
  let notesSk = 'Optimálny pomer jasu a kontrastu pre tento teleskop.';

  if (isOverUsefulLimit) {
    idealTargetSk = 'Nevhodné (prekračuje teoretický limit optiky)';
    notesSk = `Zväčšenie ${magnification}× prekračuje maximálne užitočné zväčšenie (${maxUsefulMagnification}× = 2×D). Obraz bude tmavý a rozostrený vplyvom difrakcie a seeingu.`;
  } else if (exitPupilMm >= 3.5) {
    idealTargetSk = 'Širokouhlé prehliadky Mliečnej cesty, veľké hmloviny a galaxie (M31, M42)';
    notesSk = 'Veľká výstupná pupila zabezpečuje maximálny jas plošných objektov hlbokého vesmíru.';
  } else if (exitPupilMm >= 1.5) {
    idealTargetSk = 'Otvorené hviezdokopy, guľové hviezdokopy (M13) a celý disk Mesiaca';
    notesSk = 'Zlatá stredná cesta pre vizuálne pozorovanie na oblohe v Arnutovciach.';
  } else {
    idealTargetSk = 'Planéty (Jupiter, Saturn, Mars), mesačné krátery a tesné dvojhviezdy';
    notesSk = 'Vysoké planetárne zväčšenie – vyžaduje pokojnú atmosféru (dobrý seeing) a dôkladné vytemperovanie zrkadla.';
  }

  return {
    magnification,
    exitPupilMm,
    maxUsefulMagnification,
    isOverUsefulLimit,
    idealTargetSk,
    notesSk,
  };
}

export interface TrueFieldOfViewResult {
  tfovDeg: number;
  tfovArcmin: number;
  moonFits: boolean;
  summarySk: string;
}

export function calculateTrueFieldOfView(
  afovDeg: number,
  magnification: number
): TrueFieldOfViewResult {
  const safeMag = Math.max(1, magnification);
  const tfovDeg = Number((Math.max(10, afovDeg) / safeMag).toFixed(2));
  const tfovArcmin = Number((tfovDeg * 60).toFixed(1));
  const moonFits = tfovArcmin >= 31;

  const summarySk = moonFits
    ? `Skutočné zorné pole ${tfovDeg}° (${tfovArcmin}') pohodlne pojme celý disk splnu Mesiaca (~31').`
    : `Skutočné zorné pole ${tfovDeg}° (${tfovArcmin}') je užšie než priemer splnu Mesiaca (31') – uvidíte detailný výrez povrchu.`;

  return {
    tfovDeg,
    tfovArcmin,
    moonFits,
    summarySk,
  };
}

export interface ResolvingPowerResult {
  rayleighArcsec: number;
  dawesArcsec: number;
  arnutovceSeeingLimitArcsec: number;
  isDiffractionLimited: boolean;
  summarySk: string;
}

export function calculateResolvingPower(apertureMm = BRESSER_130_CONFIG.apertureMm): ResolvingPowerResult {
  const safeAperture = Math.max(20, apertureMm);
  const rayleighArcsec = Number((138 / safeAperture).toFixed(2));
  const dawesArcsec = Number((116 / safeAperture).toFixed(2));
  const arnutovceSeeingLimitArcsec = 2.0;
  const isDiffractionLimited = rayleighArcsec >= arnutovceSeeingLimitArcsec;

  const summarySk = isDiffractionLimited
    ? `Rozlíšenie ${rayleighArcsec}" je limitované samotnou difrakciou menšieho objektívu.`
    : `Optický limit ${rayleighArcsec}" (Dawes ${dawesArcsec}") je jemnejší než typický atmosférický seeing v Arnutovciach (${arnutovceSeeingLimitArcsec.toFixed(2)}"), preto jemné detaily určuje predovšetkým pokojnosť vzduchu.`;

  return {
    rayleighArcsec,
    dawesArcsec,
    arnutovceSeeingLimitArcsec,
    isDiffractionLimited,
    summarySk,
  };
}

export interface LightGraspingPowerResult {
  ratioAgainstEye: number;
  magnitudeGain: number;
  summarySk: string;
}

export function calculateLightGraspingPower(
  apertureMm = BRESSER_130_CONFIG.apertureMm,
  pupilMm = 7.0
): LightGraspingPowerResult {
  const safeAperture = Math.max(10, apertureMm);
  const safePupil = Math.max(2, pupilMm);
  const linearRatio = safeAperture / safePupil;
  const ratioAgainstEye = Math.round(Math.pow(linearRatio, 2));
  const magnitudeGain = Number((5 * Math.log10(linearRatio)).toFixed(1));

  return {
    ratioAgainstEye,
    magnitudeGain,
    summarySk: `Zrkadlo s priemerom ${safeAperture} mm sústredí približne ${ratioAgainstEye}× viac svetla než ${safePupil.toFixed(1)} mm zrenička oka (zisk +${magnitudeGain} mag).`,
  };
}

export interface CosmicDistanceResult {
  km: number;
  au: number;
  ly: number;
  pc: number;
  lightTimeSeconds: number;
  lightTimeFormattedSk: string;
}

const AU_IN_KM = 149597870.7;
const C_KM_PER_SEC = 299792.458;
const PC_IN_LY = 3.2616;
const LY_IN_KM = 9.4607304725808e12;

export function calculateCosmicDistances(
  value: number,
  unit: 'km' | 'au' | 'ly' | 'pc'
): CosmicDistanceResult {
  const safeVal = Math.max(0, Number.isFinite(value) ? value : 0);
  let km = 0;

  if (unit === 'km') km = safeVal;
  else if (unit === 'au') km = safeVal * AU_IN_KM;
  else if (unit === 'ly') km = safeVal * LY_IN_KM;
  else km = safeVal * PC_IN_LY * LY_IN_KM;

  const au = Number((km / AU_IN_KM).toFixed(4));
  const ly = unit === 'pc' ? Number((safeVal * PC_IN_LY).toFixed(4)) : Number((km / LY_IN_KM).toFixed(6));
  const pc = Number((ly / PC_IN_LY).toFixed(6));
  const lightTimeSeconds = Number((km / C_KM_PER_SEC).toFixed(2));

  let lightTimeFormattedSk = '';
  if (lightTimeSeconds < 60) {
    lightTimeFormattedSk = `${lightTimeSeconds.toFixed(2)} svetelnej sekundy`;
  } else if (lightTimeSeconds < 3600) {
    lightTimeFormattedSk = `${(lightTimeSeconds / 60).toFixed(2)} svetelnej minúty`;
  } else if (lightTimeSeconds < 86400) {
    lightTimeFormattedSk = `${(lightTimeSeconds / 3600).toFixed(2)} svetelnej hodiny`;
  } else if (lightTimeSeconds < 31557600) {
    lightTimeFormattedSk = `${(lightTimeSeconds / 86400).toFixed(1)} svetelného dňa`;
  } else {
    lightTimeFormattedSk = `${ly.toFixed(3)} svetelných rokov`;
  }

  return {
    km: Number(km.toFixed(1)),
    au,
    ly,
    pc,
    lightTimeSeconds,
    lightTimeFormattedSk,
  };
}

export interface LimitingMagnitudeResult {
  bortleClass: number;
  nakedEyeLimitingMag: number;
  telescopeLimitingMag: number;
  skyDescriptionSk: string;
}

const BORTLE_NELM: Record<number, number> = {
  1: 7.8,
  2: 7.3,
  3: 6.8,
  4: 6.3,
  5: 5.8,
  6: 5.3,
  7: 4.8,
  8: 4.3,
  9: 3.8,
};

export function calculateLimitingMagnitude(
  apertureMm = BRESSER_130_CONFIG.apertureMm,
  bortleClass = 4
): LimitingMagnitudeResult {
  const safeBortle = Math.max(1, Math.min(9, Math.round(bortleClass)));
  const nakedEyeLimitingMag = BORTLE_NELM[safeBortle] ?? 6.3;
  const telescopeGain = 5 * Math.log10(Math.max(10, apertureMm) / 7.0);
  const telescopeLimitingMag = Number((nakedEyeLimitingMag + telescopeGain).toFixed(1));

  const skyDescriptionSk =
    safeBortle <= 3
      ? 'Tmavá vidiecka až horská obloha so zreteľným prachovým pásom Mliečnej cesty.'
      : safeBortle === 4
      ? 'Vidiecka obloha typu Arnutovce (Bortle 4): Mliečna cesta je zreteľná nad obzorom, ideálne podmienky pre hlboký vesmír.'
      : safeBortle <= 6
      ? 'Prímestská obloha s miernym svetelným znečistením pri horizonte.'
      : 'Mestská obloha so silným svetelným smogom – vhodná hlavne na Mesiac, planéty a úzkopásmové filtre.';

  return {
    bortleClass: safeBortle,
    nakedEyeLimitingMag,
    telescopeLimitingMag,
    skyDescriptionSk,
  };
}

export interface AstroRule500Result {
  maxExposureSeconds: number;
  rule400Seconds: number;
  effectiveFocalMm: number;
  recommendationSk: string;
}

export function calculateAstrophotographyRule500(
  focalLengthMm: number,
  cropFactor = 1.0
): AstroRule500Result {
  const safeFocal = Math.max(8, focalLengthMm);
  const safeCrop = Math.max(0.5, cropFactor);
  const effectiveFocalMm = Number((safeFocal * safeCrop).toFixed(1));
  const maxExposureSeconds = Number((500 / effectiveFocalMm).toFixed(2));
  const rule400Seconds = Number((400 / effectiveFocalMm).toFixed(2));

  const recommendationSk =
    maxExposureSeconds < 2.0
      ? 'Pri tomto dlhom ohnisku bez poháňanej rovníkovej montáže a pointácie vzniknú stopy hviezd už za zlomok sekundy.'
      : maxExposureSeconds < 8.0
      ? 'Krátka expozícia zo statívu – pre ostrejšie rohy použite pravidlo 400 alebo štartracker.'
      : 'Bezpečná dĺžka expozície zo statívu pre širokouhlé zábery Mliečnej cesty bez viditeľného roztiahnutia hviezd.';

  return {
    maxExposureSeconds,
    rule400Seconds,
    effectiveFocalMm,
    recommendationSk,
  };
}

export interface NightSkyOrientationGuide {
  targetId: 'polaris' | 'summer-triangle' | 'winter-triangle';
  titleSk: string;
  seasonSk: string;
  constellationSk: string;
  guideStars: string[];
  stepsSk: string[];
  arnutovceTipSk: string;
}

export function getNightSkyOrientationGuides(): NightSkyOrientationGuide[] {
  return [
    {
      targetId: 'polaris',
      titleSk: 'Nájdenie Polárky (severný svetový pól)',
      seasonSk: 'Celoročne (cirkumpolárna oblasť)',
      constellationSk: 'Veľká medvedica → Malý voz',
      guideStars: ['Merak (β UMa)', 'Dubhe (α UMa)', 'Polaris (α UMi)'],
      stepsSk: [
        'Nájdite na severnej oblohe výrazný obrazec Veľkého voza.',
        'Spojte zadné dve hviezdy korby – Merak (β UMa) a Dubhe (α UMa).',
        'Predĺžte túto spojnicu približne 5× smerom nahor k poslednej hviezde oja Malého voza – to je Polárka.',
      ],
      arnutovceTipSk:
        'V Arnutovciach leží Polárka vo výške približne 49° nad severným obzorom – rovnaký sklon nastavte na polárnej osi EQ3 montáže.',
    },
    {
      targetId: 'summer-triangle',
      titleSk: 'Letný trojuholník a jadro Mliečnej cesty',
      seasonSk: 'Jún – október',
      constellationSk: 'Lýra · Labuť · Orol',
      guideStars: ['Vega (α Lyr)', 'Deneb (α Cyg)', 'Altair (α Aql)'],
      stepsSk: [
        'Vysoko nad hlavou nájdite najjasnejšiu modrobielu hviezdu Vega v Lýre.',
        'Východne od nej leží Deneb na chvoste Labute v páse Mliečnej cesty.',
        'Južnejšie smerom k obzoru dopĺňa veľký trojuholník hviezda Altair v Orlovi.',
      ],
      arnutovceTipSk:
        'S 20 mm okulárom na Bresser 130/650 prejdite po ramene Labute k dvojhviezde Albireo a k Prstencovej hmlovine M57 v Lýre.',
    },
    {
      targetId: 'winter-triangle',
      titleSk: 'Zimný trojuholník a Veľká hmlovina v Orióne',
      seasonSk: 'December – marec',
      constellationSk: 'Orión · Veľký pes · Malý pes',
      guideStars: ['Betelgeuse (α Ori)', 'Sírius (α CMa)', 'Prokyón (α CMi)'],
      stepsSk: [
        'Nájdite trojicu jasných hviezd v rade – Oriónov pás.',
        'Červenkastý nadobor Betelgeuse v ramene Orióna tvorí horný vrchol trojuholníka.',
        'Spojnica Oriónovho pásu nadol vľavo vedie priamo k najjasnejšej hviezde oblohy Sírius a nad ňou žiari Prokyón.',
      ],
      arnutovceTipSk:
        'Pod Oriónovým pásom v meči ľahko zbadáte Veľkú hmlovinu M42 aj s Trapezom už pri zväčšení 32.5× a 65×.',
    },
  ];
}
