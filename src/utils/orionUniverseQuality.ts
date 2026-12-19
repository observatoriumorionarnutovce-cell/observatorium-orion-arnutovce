export type GraphicsQualityPresetId = 'ultra' | 'vysoka' | 'stredna' | 'nizka' | 'usporna';
export type GraphicsQualitySelection = 'auto' | GraphicsQualityPresetId;

export interface GraphicsQualityConfig {
  id: GraphicsQualityPresetId;
  labelSk: string;
  shortDescSk: string;
  pixelRatioCap: number;
  textureResolution: 128 | 256 | 512 | 1024;
  sphereSegments: number;
  particleBudgetMultiplier: number;
  enableAtmosphericShaders: boolean;
  enableNightLights: boolean;
  enableCloudLayer: boolean;
  enableVolumetrics: boolean;
  enableShadows: boolean;
  enableBloom: boolean;
  enableAntialias: boolean;
  enableChromaticAberration: boolean;
  enableLensFlare: boolean;
  enableFxaa: boolean;
  shadowMapSize: 512 | 1024 | 2048;
  targetFps: number;
}

export interface GraphicsManualOverrides {
  textureResolution?: 128 | 256 | 512 | 1024;
  geometryDetailScale?: number; // 0.5 .. 1.35
  enableShadows?: boolean;
  shadowMapSize?: 512 | 1024 | 2048;
  enableAtmosphericShaders?: boolean;
  enableVolumetrics?: boolean;
  enableBloom?: boolean;
  enableChromaticAberration?: boolean;
  enableLensFlare?: boolean;
  enableFxaa?: boolean;
  enableAntialias?: boolean;
  pixelRatioCap?: number; // 0.75 .. 2.0
  particleBudgetScale?: number; // 0.25 .. 1.5
}

export const GRAPHICS_QUALITY_PRESETS: Record<GraphicsQualityPresetId, GraphicsQualityConfig> = {
  ultra: {
    id: 'ultra',
    labelSk: 'Ultra',
    shortDescSk:
      'Maximálne 1024 px mapy, normálové mapy, dynamické tiene, atmosféra, volumetria a bloom',
    pixelRatioCap: 2.0,
    textureResolution: 1024,
    sphereSegments: 64,
    particleBudgetMultiplier: 1.45,
    enableAtmosphericShaders: true,
    enableNightLights: true,
    enableCloudLayer: true,
    enableVolumetrics: true,
    enableShadows: true,
    enableBloom: true,
    enableAntialias: true,
    enableChromaticAberration: false,
    enableLensFlare: true,
    enableFxaa: true,
    shadowMapSize: 2048,
    targetFps: 50,
  },
  vysoka: {
    id: 'vysoka',
    labelSk: 'Vysoká',
    shortDescSk:
      'Ostré 512 px textúry, normálové mapy, tiene prstencov a telies, atmosféra a jemný bloom',
    pixelRatioCap: 1.75,
    textureResolution: 512,
    sphereSegments: 48,
    particleBudgetMultiplier: 1.0,
    enableAtmosphericShaders: true,
    enableNightLights: true,
    enableCloudLayer: true,
    enableVolumetrics: true,
    enableShadows: true,
    enableBloom: true,
    enableAntialias: true,
    enableChromaticAberration: false,
    enableLensFlare: true,
    enableFxaa: true,
    shadowMapSize: 1024,
    targetFps: 45,
  },
  stredna: {
    id: 'stredna',
    labelSk: 'Stredná',
    shortDescSk:
      'Vyvážený výkon s 256 px textúrami, tieňmi prstencov, atmosférou a optimalizovanými časticami',
    pixelRatioCap: 1.35,
    textureResolution: 256,
    sphereSegments: 36,
    particleBudgetMultiplier: 0.65,
    enableAtmosphericShaders: true,
    enableNightLights: true,
    enableCloudLayer: true,
    enableVolumetrics: true,
    enableShadows: true,
    enableBloom: false,
    enableAntialias: true,
    enableChromaticAberration: false,
    enableLensFlare: false,
    enableFxaa: false,
    shadowMapSize: 1024,
    targetFps: 40,
  },
  nizka: {
    id: 'nizka',
    labelSk: 'Nízka',
    shortDescSk:
      'Úsporné 256 px textúry, zjednodušená geometria bez náročného post-processingu pre slabšie GPU',
    pixelRatioCap: 1.0,
    textureResolution: 256,
    sphereSegments: 24,
    particleBudgetMultiplier: 0.36,
    enableAtmosphericShaders: false,
    enableNightLights: false,
    enableCloudLayer: false,
    enableVolumetrics: false,
    enableShadows: false,
    enableBloom: false,
    enableAntialias: false,
    enableChromaticAberration: false,
    enableLensFlare: false,
    enableFxaa: false,
    shadowMapSize: 512,
    targetFps: 30,
  },
  usporna: {
    id: 'usporna',
    labelSk: 'Úsporná',
    shortDescSk:
      'Minimálna spotreba energie a pamäte, 128 px textúry optimalizované pre mobilné zariadenia',
    pixelRatioCap: 1.0,
    textureResolution: 128,
    sphereSegments: 16,
    particleBudgetMultiplier: 0.2,
    enableAtmosphericShaders: false,
    enableNightLights: false,
    enableCloudLayer: false,
    enableVolumetrics: false,
    enableShadows: false,
    enableBloom: false,
    enableAntialias: false,
    enableChromaticAberration: false,
    enableLensFlare: false,
    enableFxaa: false,
    shadowMapSize: 512,
    targetFps: 24,
  },
};

export const QUALITY_TIER_ORDER: GraphicsQualityPresetId[] = [
  'ultra',
  'vysoka',
  'stredna',
  'nizka',
  'usporna',
];

export function resolveEffectiveGraphicsConfig(
  basePresetId: GraphicsQualityPresetId,
  overrides: GraphicsManualOverrides,
  isSoftwareGl: boolean
): GraphicsQualityConfig {
  const base = GRAPHICS_QUALITY_PRESETS[basePresetId];
  const geoScale = Math.max(0.5, Math.min(1.35, overrides.geometryDetailScale ?? 1));
  const partScale = Math.max(0.25, Math.min(1.5, overrides.particleBudgetScale ?? 1));
  return {
    ...base,
    textureResolution: overrides.textureResolution ?? base.textureResolution,
    sphereSegments: Math.max(12, Math.min(84, Math.round(base.sphereSegments * geoScale))),
    particleBudgetMultiplier: Number((base.particleBudgetMultiplier * partScale).toFixed(2)),
    enableShadows: isSoftwareGl ? false : (overrides.enableShadows ?? base.enableShadows),
    enableAtmosphericShaders:
      overrides.enableAtmosphericShaders ?? base.enableAtmosphericShaders,
    enableVolumetrics: overrides.enableVolumetrics ?? base.enableVolumetrics,
    enableBloom: isSoftwareGl ? false : (overrides.enableBloom ?? base.enableBloom),
    enableChromaticAberration: isSoftwareGl
      ? false
      : (overrides.enableChromaticAberration ?? base.enableChromaticAberration),
    enableLensFlare: isSoftwareGl ? false : (overrides.enableLensFlare ?? base.enableLensFlare),
    enableFxaa: isSoftwareGl ? false : (overrides.enableFxaa ?? base.enableFxaa),
    enableAntialias: isSoftwareGl ? false : (overrides.enableAntialias ?? base.enableAntialias),
    shadowMapSize: isSoftwareGl ? 512 : (overrides.shadowMapSize ?? base.shadowMapSize),
    pixelRatioCap: isSoftwareGl
      ? 1
      : Math.max(0.75, Math.min(2.0, overrides.pixelRatioCap ?? base.pixelRatioCap)),
  };
}

export interface HardwareProfileInput {
  isSoftwareGl: boolean;
  rendererString?: string;
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
  isMobileViewport?: boolean;
  devicePixelRatio?: number;
}

export function detectHardwareDefaultQuality(
  profile: HardwareProfileInput
): GraphicsQualityPresetId {
  if (profile.isSoftwareGl) {
    return 'nizka';
  }
  const gpuStr = (profile.rendererString || '').toLowerCase();
  const isIntegratedOrMobileGpu =
    /mali|adreno|powervr|apple gpu|intel\(r\) uhd|hd graphics|vega/i.test(gpuStr);
  const mem = profile.deviceMemoryGb ?? 8;
  const cores = profile.hardwareConcurrency ?? 8;

  if (profile.isMobileViewport || mem <= 2 || cores <= 2) {
    return 'usporna';
  }
  if (mem <= 4 || cores <= 4 || isIntegratedOrMobileGpu) {
    return 'stredna';
  }
  if (/rtx|radeon rx|apple m[2-9]|apple m1 pro|apple m1 max|arc a7/i.test(gpuStr) && cores >= 8) {
    return 'ultra';
  }
  return 'vysoka';
}

export interface UniversePerformanceTelemetry {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  activeGeometries: number;
  activeTextures: number;
  configuredSelection: GraphicsQualitySelection;
  effectiveQualityId: GraphicsQualityPresetId;
  dynamicScaleFactor: number;
  pixelRatio: number;
  textureResolution: number;
  ktx2Supported: boolean;
  originRebased: boolean;
  isPaused: boolean;
  isSoftwareGl: boolean;
  estimatedVramMb?: number;
  maxAnisotropy?: number;
  adaptiveNoticeSk?: string;
}

/**
 * Computes normalized camera-relative offset when exploring distant targets
 * so WebGL single-precision floating point coordinates stay rock-solid without jitter.
 */
export function computeRebasedOriginOffset(
  focusPosition: [number, number, number],
  thresholdUnits = 24
): [number, number, number] {
  const distSq =
    focusPosition[0] * focusPosition[0] +
    focusPosition[1] * focusPosition[1] +
    focusPosition[2] * focusPosition[2];
  if (distSq < thresholdUnits * thresholdUnits) {
    return [0, 0, 0];
  }
  return [-focusPosition[0], -focusPosition[1], -focusPosition[2]];
}

/**
 * LOD 2.0 adaptive threshold calculator factoring object radius, quality detail scale,
 * and pixel ratio so high-detail meshes persist closer on Ultra/HiDPI screens without abrupt pops.
 */
export type LodLevelOverride = 'auto' | 'high' | 'medium' | 'low';

export function computeAdaptiveLodDistances(opts: {
  radius: number;
  qualityId: GraphicsQualityPresetId;
  pixelRatio?: number;
  geometryDetailScale?: number;
  lodOverride?: LodLevelOverride;
}): { midDist: number; farDist: number } {
  if (opts.lodOverride === 'high') {
    return { midDist: 2500, farDist: 5000 };
  }
  if (opts.lodOverride === 'medium') {
    return { midDist: 1.5, farDist: 2500 };
  }
  if (opts.lodOverride === 'low') {
    return { midDist: 0.5, farDist: 1.0 };
  }
  const tierFactor =
    opts.qualityId === 'ultra'
      ? 1.45
      : opts.qualityId === 'vysoka'
      ? 1.18
      : opts.qualityId === 'stredna'
      ? 1.0
      : opts.qualityId === 'nizka'
      ? 0.72
      : 0.56;
  const dprBoost = Math.min(1.35, Math.max(0.85, (opts.pixelRatio ?? 1) * 0.75 + 0.25));
  const detailBoost = Math.max(0.6, Math.min(1.35, opts.geometryDetailScale ?? 1));
  const mult = tierFactor * dprBoost * detailBoost;
  return {
    midDist: Math.max(11, Number((Math.max(14, opts.radius * 16) * mult).toFixed(2))),
    farDist: Math.max(26, Number((Math.max(36, opts.radius * 42) * mult).toFixed(2))),
  };
}

/**
 * Stabilized logarithmic zoom scaling near minDistance and extreme outer cosmological distances.
 */
export function computeOpticalZoomDistance(opts: {
  currentDistance: number;
  requestedFactor: number;
  minDistance: number;
  maxDistance: number;
}): number {
  const clampedCur = Math.max(opts.minDistance, Math.min(opts.maxDistance, opts.currentDistance));
  const proximityNorm = Math.min(
    1,
    Math.max(0, (clampedCur - opts.minDistance) / Math.max(0.5, opts.maxDistance * 0.08))
  );
  // Dampen zoom step gently right next to a planet surface so close-up inspection stays smooth
  const effectiveFactor =
    opts.requestedFactor < 1
      ? 1 - (1 - opts.requestedFactor) * (0.45 + 0.55 * proximityNorm)
      : 1 + (opts.requestedFactor - 1) * (0.65 + 0.35 * proximityNorm);
  return Math.max(opts.minDistance, Math.min(opts.maxDistance, clampedCur * effectiveFactor));
}

/**
 * Dynamic resolution scaling helper that gently reduces pixel ratio when GPU fill-rate dips
 * under heavy scenes while staying strictly capped on software WebGL.
 */
export function computeEffectivePixelRatio(opts: {
  baseCap: number;
  devicePixelRatio: number;
  dynamicScaleFactor: number;
  isSoftwareGl: boolean;
}): number {
  if (opts.isSoftwareGl) return 1;
  const rawPr = Math.min(Math.max(0.75, opts.devicePixelRatio || 1), Math.max(0.75, opts.baseCap));
  const scaleFactor = Math.max(0.65, Math.min(1.0, opts.dynamicScaleFactor));
  // Smooth fill-rate scaling curve (0.65 dynamicScale -> ~0.87x DPR to preserve UI/edge crispness)
  const scaled = rawPr * (0.62 + 0.38 * scaleFactor);
  return Math.max(0.75, Math.min(2.0, Number(scaled.toFixed(2))));
}

/**
 * Computes astronomical Sun direction + Moon phase illumination fraction for a given simulation time.
 */
export function computeSolarSystemPhaseState(simTimeMs: number): {
  sunDirectionUnit: [number, number, number];
  moonPhaseRatio: number; // 0 = new moon, 0.5 = quarter, 1 = full moon
  lunarAngleRad: number;
} {
  // Synodic lunar period = 29.530589 days
  const daysSinceRef = (simTimeMs - Date.UTC(2000, 0, 6, 18, 14, 0)) / 86_400_000;
  const lunarCycle = ((daysSinceRef / 29.530589) % 1 + 1) % 1;
  const lunarAngleRad = lunarCycle * Math.PI * 2;
  const sunAngleRad = ((daysSinceRef / 365.256) % 1) * Math.PI * 2;

  const sx = Math.cos(sunAngleRad);
  const sy = 0.22;
  const sz = Math.sin(sunAngleRad);
  const len = Math.hypot(sx, sy, sz) || 1;

  return {
    sunDirectionUnit: [sx / len, sy / len, sz / len],
    moonPhaseRatio: (1 - Math.cos(lunarAngleRad)) * 0.5,
    lunarAngleRad,
  };
}

/**
 * Rolling FPS governor with hysteresis and minimum cooldown intervals
 * to eliminate oscillatory quality thrashing.
 */
export class AdaptivePerformanceMonitor {
  private samplesMs: number[] = [];
  private lastWindowEvalMs = 0;
  private lastQualityTransitionMs = 0;
  private lastScaleTransitionMs = 0;
  private consecutiveLowWindows = 0;
  private consecutiveHighWindows = 0;
  private effectiveQualityId: GraphicsQualityPresetId;
  private dynamicScaleFactor = 1.0;
  private adaptiveNoticeSk: string | undefined;

  constructor(initialPreset: GraphicsQualityPresetId) {
    this.effectiveQualityId = initialPreset;
  }

  public setPreset(preset: GraphicsQualityPresetId): void {
    this.effectiveQualityId = preset;
    this.dynamicScaleFactor = 1.0;
    this.consecutiveLowWindows = 0;
    this.consecutiveHighWindows = 0;
    this.samplesMs = [];
    this.lastQualityTransitionMs = 0;
    this.lastScaleTransitionMs = 0;
    this.adaptiveNoticeSk = undefined;
  }

  public recordFrame(
    deltaMs: number,
    nowMs: number,
    selection: GraphicsQualitySelection,
    isSoftwareGl: boolean
  ): { changedQuality: boolean; changedScale: boolean } {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > 2500) {
      return { changedQuality: false, changedScale: false };
    }
    this.samplesMs.push(deltaMs);
    if (this.samplesMs.length > 96) {
      this.samplesMs.shift();
    }

    if (this.lastWindowEvalMs === 0) {
      this.lastWindowEvalMs = nowMs;
      return { changedQuality: false, changedScale: false };
    }

    // Evaluate window every 2.2s, with >= 5.5s hysteresis cooldown between preset switches
    if (nowMs - this.lastWindowEvalMs < 2200 || this.samplesMs.length < 18) {
      return { changedQuality: false, changedScale: false };
    }
    this.lastWindowEvalMs = nowMs;

    const avgMs = this.samplesMs.reduce((a, b) => a + b, 0) / this.samplesMs.length;
    const avgFps = avgMs > 0 ? 1000 / avgMs : 60;
    const lowThreshold = isSoftwareGl ? 14 : 28;
    const highThreshold = isSoftwareGl ? 34 : 54;
    const qualityCooldownActive =
      this.lastQualityTransitionMs > 0 && nowMs - this.lastQualityTransitionMs < 5500;
    const scaleCooldownActive =
      this.lastScaleTransitionMs > 0 && nowMs - this.lastScaleTransitionMs < 2000;

    let changedQuality = false;
    let changedScale = false;

    if (avgFps < lowThreshold) {
      this.consecutiveLowWindows++;
      this.consecutiveHighWindows = 0;
      if (selection === 'auto' && this.consecutiveLowWindows >= 2 && !qualityCooldownActive) {
        const curIdx = QUALITY_TIER_ORDER.indexOf(this.effectiveQualityId);
        if (curIdx >= 0 && curIdx < QUALITY_TIER_ORDER.length - 1) {
          this.effectiveQualityId = QUALITY_TIER_ORDER[curIdx + 1];
          this.dynamicScaleFactor = 1.0;
          this.consecutiveLowWindows = 0;
          this.lastQualityTransitionMs = nowMs;
          this.adaptiveNoticeSk = `Adaptívna ochrana znížila kvalitu na ${GRAPHICS_QUALITY_PRESETS[this.effectiveQualityId].labelSk} (${Math.round(avgFps)} FPS).`;
          changedQuality = true;
        } else if (this.dynamicScaleFactor > 0.65 && !scaleCooldownActive) {
          this.dynamicScaleFactor = Math.max(0.65, Number((this.dynamicScaleFactor - 0.15).toFixed(2)));
          this.lastScaleTransitionMs = nowMs;
          changedScale = true;
        }
      } else if (this.dynamicScaleFactor > 0.7 && !scaleCooldownActive) {
        this.dynamicScaleFactor = Math.max(0.7, Number((this.dynamicScaleFactor - 0.15).toFixed(2)));
        this.lastScaleTransitionMs = nowMs;
        changedScale = true;
      }
    } else if (avgFps >= highThreshold) {
      this.consecutiveHighWindows++;
      this.consecutiveLowWindows = 0;
      if (this.dynamicScaleFactor < 1.0 && this.consecutiveHighWindows >= 2 && !scaleCooldownActive) {
        this.dynamicScaleFactor = Math.min(1.0, Number((this.dynamicScaleFactor + 0.15).toFixed(2)));
        this.consecutiveHighWindows = 0;
        this.lastScaleTransitionMs = nowMs;
        changedScale = true;
      } else if (
        selection === 'auto' &&
        this.consecutiveHighWindows >= 5 &&
        !isSoftwareGl &&
        !qualityCooldownActive
      ) {
        const curIdx = QUALITY_TIER_ORDER.indexOf(this.effectiveQualityId);
        if (curIdx > 1) {
          this.effectiveQualityId = QUALITY_TIER_ORDER[curIdx - 1];
          this.consecutiveHighWindows = 0;
          this.lastQualityTransitionMs = nowMs;
          this.adaptiveNoticeSk = `Stabilný výkon (${Math.round(avgFps)} FPS) zvýšil detaily na ${GRAPHICS_QUALITY_PRESETS[this.effectiveQualityId].labelSk}.`;
          changedQuality = true;
        }
      }
    } else {
      this.consecutiveLowWindows = 0;
    }

    return { changedQuality, changedScale };
  }

  public getAverageFps(): { fps: number; frameTimeMs: number } {
    if (this.samplesMs.length === 0) return { fps: 60, frameTimeMs: 16.7 };
    const avgMs = this.samplesMs.reduce((a, b) => a + b, 0) / this.samplesMs.length;
    return {
      fps: Math.max(1, Math.min(144, Math.round(1000 / avgMs))),
      frameTimeMs: Number(avgMs.toFixed(1)),
    };
  }

  public getEffectiveQualityId(): GraphicsQualityPresetId {
    return this.effectiveQualityId;
  }

  public getDynamicScaleFactor(): number {
    return this.dynamicScaleFactor;
  }

  public getAdaptiveNotice(): string | undefined {
    return this.adaptiveNoticeSk;
  }
}
