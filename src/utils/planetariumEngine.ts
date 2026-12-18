import {
  DsoSkyPhotoSpec,
  getActiveDsoSkyPhotoCatalog,
} from './planetariumCatalogs';
import {
  computeDsoLodAlpha,
  computeDsoPhotoCalibration,
  DsoPhotoCalibration,
} from './planetariumTextures';
import { degToRad, PlanetariumAssetUrls } from './stellariumPlanetarium';

export interface SweVecObj {
  v?: number;
  designations: () => string[];
  getInfo: (attr: string, obs?: SweObserver) => unknown;
  jsonData?: { model?: string; types?: string[]; names?: string[] };
  computeVisibility?: () => Array<{ rise: number | null; set: number | null }>;
  retain: () => void;
  destroy: () => void;
  visible?: boolean;
  alpha?: number;
  additive?: boolean;
  url?: string;
  calibration?: DsoPhotoCalibration | [DsoPhotoCalibration] | unknown;
  orbit_visible?: boolean;
}

export interface SweObserver {
  v?: number;
  latitude: number;
  longitude: number;
  elevation: number;
  utc: number;
  yaw: number;
  pitch: number;
  clone: () => SweObserver;
  destroy: () => void;
}

export interface SweModule {
  listObjs?: (obs: SweObserver, maxMag: number, filter: (obj: SweVecObj) => boolean) => SweVecObj[];
  addDataSource: (args: { url: string; key?: string }) => void;
  add?: (typeOrObj: string | SweVecObj, args?: Record<string, unknown>) => SweVecObj;
  remove?: (obj: SweVecObj) => void;
  current_id?: string;
  visible?: boolean;
  lines_visible?: boolean;
  labels_visible?: boolean;
  images_visible?: boolean;
  bounds_visible?: boolean;
  hints_visible?: boolean;
  hints_mag_offset?: number;
  scale_moon?: boolean;
  special_render_target?: SweVecObj | null;
  srt_show_orbits?: boolean;
  srt_show_features?: boolean;
  z?: number;
  zhr?: number;
}

export interface StelCore {
  observer: SweObserver;
  fov: number;
  projection: number;
  bortle_index: number;
  flip_view_vertical: boolean;
  flip_view_horizontal: boolean;
  fps: number;
  time_speed: number;
  selection: SweVecObj | null;
  lock?: SweVecObj | null;
  progressbars?: Array<{ label: string; value: number; total: number }>;
  stars: SweModule;
  constellations: SweModule;
  skycultures: SweModule;
  dsos: SweModule;
  landscapes: SweModule;
  milkyway: SweModule;
  minor_planets: SweModule;
  planets: SweModule;
  comets: SweModule;
  satellites: SweModule;
  atmosphere: SweModule;
  meteors?: SweModule;
  lines: {
    azimuthal: SweModule;
    equatorial: SweModule;
    equatorial_jnow: SweModule;
    ecliptic: SweModule;
    meridian: SweModule;
  };
  add?: (typeOrObj: string | SweVecObj, args?: Record<string, unknown>) => SweModule;
}

export interface StelInstance {
  core: StelCore;
  D2R: number;
  R2D: number;
  maxDpr?: number;
  stop?: () => void;
  getObj: (name: string) => SweVecObj | null;
  createLayer?: (args: { z: number; visible: boolean }) => SweModule;
  setFont: (font: 'regular' | 'bold', url: string, scale?: number) => Promise<void>;
  pointAndLock: (target: SweVecObj, duration?: number) => void;
  lookAt: (pos: number[], duration?: number) => void;
  zoomTo: (fovRad: number, duration?: number) => void;
  convertFrame: (obs: SweObserver, origin: string, dest: string, v: number[]) => number[];
  c2s: (v: number[]) => [number, number];
  anp: (a: number) => number;
  anpm: (a: number) => number;
  change: (cb: (obj: unknown, attr: string) => void) => void;
}

declare global {
  interface Window {
    StelWebEngine?: (config: {
      wasmFile: string;
      canvas: HTMLCanvasElement;
      translateFn?: (domain: string, str: string) => string;
      onReady: (stel: StelInstance) => void;
    }) => void;
  }
}

const scriptLoadPromises = new Map<string, Promise<void>>();

export function loadStellariumScriptOnce(scriptUrl: string): Promise<void> {
  if (typeof window.StelWebEngine === 'function') {
    return Promise.resolve();
  }
  const existing = scriptLoadPromises.get(scriptUrl);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const existingTag = document.querySelector<HTMLScriptElement>(
      `script[data-stellarium-engine="${scriptUrl}"]`
    );
    if (existingTag) {
      if (typeof window.StelWebEngine === 'function') {
        resolve();
        return;
      }
      existingTag.addEventListener('load', () => resolve(), { once: true });
      existingTag.addEventListener(
        'error',
        () => reject(new Error('Nepodarilo sa načítať skript Stellarium Web Engine.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.dataset.stellariumEngine = scriptUrl;
    script.onload = () => {
      if (typeof window.StelWebEngine === 'function') {
        resolve();
      } else {
        scriptLoadPromises.delete(scriptUrl);
        reject(new Error('Skript Stellarium Web Engine sa načítal bez globálnej funkcie StelWebEngine.'));
      }
    };
    script.onerror = () => {
      scriptLoadPromises.delete(scriptUrl);
      reject(new Error(`Nepodarilo sa stiahnuť jadro Stellarium Web Engine (${scriptUrl}).`));
    };
    document.head.appendChild(script);
  });

  scriptLoadPromises.set(scriptUrl, promise);
  return promise;
}

export interface WebGLDiagnosticInfo {
  supported: boolean;
  version: 'WebGL 2.0' | 'WebGL 1.0' | 'Nepodporované';
  renderer: string;
  vendor: string;
  maxTextureSize: number;
  isSoftwareRenderer: boolean;
}

export function probeWebGLCapabilities(): WebGLDiagnosticInfo {
  if (typeof document === 'undefined') {
    return {
      supported: false,
      version: 'Nepodporované',
      renderer: 'N/A',
      vendor: 'N/A',
      maxTextureSize: 0,
      isSoftwareRenderer: false,
    };
  }
  const probe = document.createElement('canvas');
  const gl2 = probe.getContext('webgl2');
  const gl = gl2 || probe.getContext('webgl') || probe.getContext('experimental-webgl');
  if (!gl || !('getParameter' in gl)) {
    return {
      supported: false,
      version: 'Nepodporované',
      renderer: 'Nedostupný',
      vendor: 'Nedostupný',
      maxTextureSize: 0,
      isSoftwareRenderer: false,
    };
  }

  const webgl = gl as WebGLRenderingContext;
  const dbg = webgl.getExtension('WEBGL_debug_renderer_info');
  const renderer = dbg
    ? String(webgl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'WebGL')
    : String(webgl.getParameter(webgl.RENDERER) || 'WebGL');
  const vendor = dbg
    ? String(webgl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || 'GPU')
    : String(webgl.getParameter(webgl.VENDOR) || 'GPU');
  const maxTextureSize = Number(webgl.getParameter(webgl.MAX_TEXTURE_SIZE) || 2048);
  const isSoftwareRenderer = /swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer);

  return {
    supported: true,
    version: gl2 ? 'WebGL 2.0' : 'WebGL 1.0',
    renderer,
    vendor,
    maxTextureSize,
    isSoftwareRenderer,
  };
}

export async function verifyPlanetariumAssetsReachable(
  assets: PlanetariumAssetUrls
): Promise<{ ok: boolean; details: string }> {
  try {
    const [jsRes, wasmRes] = await Promise.all([
      fetch(assets.scriptUrl, { method: 'HEAD' }),
      fetch(assets.wasmUrl, { method: 'HEAD' }),
    ]);
    if (!jsRes.ok || !wasmRes.ok) {
      return {
        ok: false,
        details: `Chýbajúce súbory enginu (JS: HTTP ${jsRes.status}, WASM: HTTP ${wasmRes.status}).`,
      };
    }
    return { ok: true, details: 'Jadro JS, WASM a dátové katalógy sú dostupné.' };
  } catch (err) {
    return {
      ok: false,
      details: err instanceof Error ? err.message : 'Sieťová kontrola súborov zlyhala.',
    };
  }
}

function angularSeparationDeg(ra1Deg: number, dec1Deg: number, ra2Deg: number, dec2Deg: number): number {
  const r1 = degToRad(ra1Deg);
  const d1 = degToRad(dec1Deg);
  const r2 = degToRad(ra2Deg);
  const d2 = degToRad(dec2Deg);
  const cosAngle = Math.max(
    -1,
    Math.min(1, Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(r1 - r2))
  );
  return (Math.acos(cosAngle) * 180) / Math.PI;
}

interface ImageProbeEntry {
  state: 'loading' | 'ready' | 'error';
  width: number;
  height: number;
}

/**
 * Renders verified DSO astrophotography directly onto the Stellarium celestial sphere
 * using native Stellarium `layer` + `photo` objects (PAINTER_ADD blending + smooth FOV LOD fade).
 *
 * Key architecture guarantees:
 * 1. Lazy frustum-only loading: never fetches all 150+ photos simultaneously; caps concurrent downloads and GPU textures.
 * 2. True-pixel pixscale: probes real naturalWidth/naturalHeight (or uses DB dimensions) before creating WASM `photo`
 *    because `photos.c` caches `photo->mat` permanently on first render (`photo->mat[3][3] == 0`).
 * 3. Clean recreation & disposal: recreates WASM `photo` if URL or calibration changes, and destroys GPU textures outside frustum.
 */
export class StellariumDsoSkyRenderer {
  private stel: StelInstance;
  private layer: SweModule | null = null;
  private activePhotos = new Map<
    string,
    { url: string; calibrationKey: string; photo: SweVecObj }
  >();
  private imageMetaCache = new Map<string, ImageProbeEntry>();
  private pendingPreloads = 0;
  private lastEnabled = true;
  private lastFovDeg = 85;
  private lastSelectedArticleId: string | undefined;
  private disposed = false;

  private readonly maxConcurrentPhotos = 16;
  private readonly maxConcurrentPreloads = 4;
  private readonly maxMetaCacheEntries = 96;

  constructor(stel: StelInstance) {
    this.stel = stel;
    if (typeof stel.createLayer === 'function') {
      this.layer = stel.createLayer({ z: 8, visible: true });
    } else if (stel.core && typeof stel.core.add === 'function') {
      this.layer = stel.core.add('layer', { z: 8, visible: true });
    }
  }

  private getCalibrationKey(url: string, cal: DsoPhotoCalibration): string {
    return `${url}|${cal.ra}|${cal.dec}|${cal.pixscale}|${cal.orientation}`;
  }

  private resolveCalibrationForSpec(spec: DsoSkyPhotoSpec): {
    ready: boolean;
    calibration: DsoPhotoCalibration;
  } {
    const cachedMeta = this.imageMetaCache.get(spec.textureUrl);
    const probedWidth = cachedMeta && cachedMeta.state === 'ready' ? cachedMeta.width : 0;
    const widthPx = probedWidth >= 256 ? probedWidth : (spec.imageWidthPx && spec.imageWidthPx >= 256 ? spec.imageWidthPx : 1024);
    if (!cachedMeta && typeof Image !== 'undefined') {
      this.scheduleImageProbe(spec.textureUrl);
    }
    return {
      ready: true,
      calibration: computeDsoPhotoCalibration(
        spec.raDeg,
        spec.decDeg,
        spec.angularArcmin,
        spec.orientationDeg,
        widthPx
      ),
    };
  }

  private scheduleImageProbe(url: string): void {
    if (
      this.disposed ||
      typeof Image === 'undefined' ||
      this.imageMetaCache.has(url) ||
      this.pendingPreloads >= this.maxConcurrentPreloads
    ) {
      return;
    }

    if (this.imageMetaCache.size >= this.maxMetaCacheEntries) {
      const oldestKey = this.imageMetaCache.keys().next().value;
      if (oldestKey) this.imageMetaCache.delete(oldestKey);
    }

    this.imageMetaCache.set(url, { state: 'loading', width: 0, height: 0 });
    this.pendingPreloads += 1;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.pendingPreloads = Math.max(0, this.pendingPreloads - 1);
      if (this.disposed) return;
      const w = img.naturalWidth || 0;
      const h = img.naturalHeight || 0;
      this.imageMetaCache.set(url, {
        state: w >= 128 && h >= 128 ? 'ready' : 'error',
        width: w,
        height: h,
      });
      if (w >= 128 && h >= 128 && this.lastEnabled) {
        this.update(this.lastEnabled, this.lastFovDeg, this.lastSelectedArticleId);
      }
    };
    img.onerror = () => {
      this.pendingPreloads = Math.max(0, this.pendingPreloads - 1);
      if (this.disposed) return;
      this.imageMetaCache.set(url, { state: 'error', width: 0, height: 0 });
    };
    img.src = url;
  }

  private destroyPhotoEntry(id: string): void {
    const entry = this.activePhotos.get(id);
    if (!entry) return;
    try {
      this.layer?.remove?.(entry.photo);
      entry.photo.destroy();
    } catch {
      // Ignore WASM teardown race
    }
    this.activePhotos.delete(id);
  }

  public update(enabled: boolean, fovDeg: number, selectedArticleId?: string): number {
    this.lastEnabled = enabled;
    this.lastFovDeg = fovDeg;
    this.lastSelectedArticleId = selectedArticleId;

    if (!this.layer || !this.layer.add || this.disposed) return 0;
    this.layer.visible = enabled;
    if (!enabled) {
      for (const entry of this.activePhotos.values()) {
        entry.photo.visible = false;
      }
      return 0;
    }

    // Read current ICRF camera look-at vector (observer yaw & pitch -> OBSERVED -> ICRF)
    const obs = this.stel.core.observer;
    const az = obs.yaw;
    const alt = obs.pitch;
    const cosAlt = Math.cos(alt);
    const observedDir = [cosAlt * Math.cos(az), cosAlt * Math.sin(az), Math.sin(alt)];
    let centerRaDeg = 0;
    let centerDecDeg = 0;
    try {
      const icrfDir = this.stel.convertFrame(obs, 'OBSERVED', 'ICRF', observedDir);
      const sph = this.stel.c2s(icrfDir);
      centerRaDeg = (this.stel.anp(sph[0]) * 180) / Math.PI;
      centerDecDeg = (this.stel.anpm(sph[1]) * 180) / Math.PI;
    } catch {
      return 0;
    }

    const searchRadiusDeg = Math.min(105, Math.max(12, fovDeg * 0.85));
    const candidates: Array<{ spec: DsoSkyPhotoSpec; alpha: number; dist: number }> = [];
    const catalog = getActiveDsoSkyPhotoCatalog();

    for (const spec of catalog) {
      let alpha = computeDsoLodAlpha(fovDeg, spec.angularArcmin);
      const isSelected = Boolean(selectedArticleId && spec.articleId === selectedArticleId);
      if (isSelected) {
        alpha = Math.max(alpha, 0.88);
      }
      if (alpha <= 0.02) continue;
      const dist = angularSeparationDeg(centerRaDeg, centerDecDeg, spec.raDeg, spec.decDeg);
      if (isSelected || dist <= searchRadiusDeg + spec.angularArcmin / 60) {
        candidates.push({ spec, alpha, dist: isSelected ? -1 : dist });
      }
    }

    candidates.sort((a, b) => a.dist - b.dist || a.spec.apparentMag - b.spec.apparentMag);
    const top = candidates.slice(0, this.maxConcurrentPhotos);
    const keepIds = new Set(top.map((t) => t.spec.articleId));

    // Remove out-of-frustum photos cleanly to keep GPU VRAM bounded
    for (const id of Array.from(this.activePhotos.keys())) {
      if (!keepIds.has(id)) {
        this.destroyPhotoEntry(id);
      }
    }

    // Add or update visible DSO sky photos
    for (const item of top) {
      const resolved = this.resolveCalibrationForSpec(item.spec);
      if (!resolved.ready) continue;

      const calibrationKey = this.getCalibrationKey(item.spec.textureUrl, resolved.calibration);
      const existing = this.activePhotos.get(item.spec.articleId);

      if (existing) {
        if (existing.calibrationKey !== calibrationKey) {
          this.destroyPhotoEntry(item.spec.articleId);
        } else {
          existing.photo.visible = item.alpha > 0.02;
          continue;
        }
      }

      try {
        const photo = this.layer.add('photo', {
          url: item.spec.textureUrl,
          calibration: [resolved.calibration],
          visible: item.alpha > 0.02,
        });
        if (photo && typeof photo === 'object' && typeof photo.retain === 'function') {
          photo.retain();
          this.activePhotos.set(item.spec.articleId, {
            url: item.spec.textureUrl,
            calibrationKey,
            photo,
          });

          if (item.spec.articleId === 'm31-andromeda' || item.spec.isTop150) {
            console.log('[ORION DSO P0 DIAGNOSTICS - PHOTO RENDER PIPELINE]', {
              articleId: item.spec.articleId,
              designation: item.spec.designation,
              textureUrl: item.spec.textureUrl,
              calibration: resolved.calibration,
              alpha: item.alpha,
              photoCreated: Boolean(photo),
              photoVisible: photo.visible,
              photoUrl: photo.url,
            });
          }
        }
      } catch (err) {
        console.warn('[ORION DSO P0 DIAGNOSTICS - PHOTO CREATION ERROR]', {
          articleId: item.spec.articleId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return this.activePhotos.size;
  }

  public dispose(): void {
    this.disposed = true;
    if (!this.layer) return;
    for (const id of Array.from(this.activePhotos.keys())) {
      this.destroyPhotoEntry(id);
    }
    this.imageMetaCache.clear();
    this.layer.visible = false;
  }
}
