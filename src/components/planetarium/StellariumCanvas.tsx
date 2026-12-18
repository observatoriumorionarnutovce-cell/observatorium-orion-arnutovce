import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NavigateFn } from '../../types/navigation';
import {
  computeUpcomingPlanetariumEvents,
  DSO_SKY_PHOTO_CATALOG,
  getActiveDsoSkyPhotoCatalog,
  loadPublicDsoLibraryCatalog,
  matchEncyclopediaArticle,
  UpcomingPlanetariumEvent,
} from '../../utils/planetariumCatalogs';
import {
  loadStellariumScriptOnce,
  probeWebGLCapabilities,
  StelInstance,
  StellariumDsoSkyRenderer,
  SweModule,
  SweVecObj,
  verifyPlanetariumAssetsReachable,
} from '../../utils/planetariumEngine';
import {
  collectObjectMediaGallery,
  PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS,
  resolveCanonicalSolarSystemId,
  SOLAR_SYSTEM_BODY_MEDIA,
} from '../../utils/planetariumTextures';
import {
  ARNUTOVCE_OBSERVER_PRESET,
  dateToMjd,
  DEFAULT_PLANETARIUM_LAYERS,
  degToRad,
  formatCompassAndDeg,
  formatRaFromRad,
  formatSignedDegFromRad,
  mjdToDate,
  normalizeAstroQuery,
  ObserverLocationPreset,
  PlanetariumLayerState,
  QUICK_SKY_TARGETS,
  radToDeg,
  resolveDirectStellariumDesignations,
  resolvePlanetariumAssetUrls,
  SkySearchResult,
  translateOtypeToSlovak,
  translateStellariumLabel,
  validateObserverCoords,
} from '../../utils/stellariumPlanetarium';
import { OpenControlPanel, PlanetariumControls } from './PlanetariumControls';
import { PlanetariumInfoCard, SelectedTelemetry } from './PlanetariumInfoCard';

interface IndexedSkyEntry {
  lookupKey: string;
  searchTokens: string;
  displayName: string;
  subtitle: string;
  otypeLabel: string;
  vmag?: number;
  category: SkySearchResult['category'];
}

function formatSkDateTime(date: Date): string {
  return date.toLocaleString('sk-SK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function cleanupDesignationDisplay(raw: string): string {
  if (!raw) return '';
  if (raw.startsWith('NAME ')) {
    return translateStellariumLabel('sky', raw.slice(5));
  }
  if (raw.startsWith('CON western ')) {
    return translateStellariumLabel('skyculture', raw.slice(12));
  }
  return raw;
}

function getObjTypeCode(obj: SweVecObj): string | undefined {
  try {
    const types = obj.jsonData?.types;
    return Array.isArray(types) && types.length > 0 ? types[0] : undefined;
  } catch {
    return undefined;
  }
}

function buildSelectionTelemetry(stel: StelInstance, obj: SweVecObj): SelectedTelemetry {
  const designations = obj.designations();
  const primaryRaw =
    designations.find((d) => d.startsWith('NAME ')) ||
    designations.find((d) => d.startsWith('M ')) ||
    designations.find((d) => d.startsWith('CON ')) ||
    designations[0] ||
    'Neznámy objekt';

  const otypeRaw = getObjTypeCode(obj);
  const canonicalSsoId = resolveCanonicalSolarSystemId(designations, otypeRaw);
  const vmag = obj.getInfo('vmag') as number | undefined;
  const radecVec = obj.getInfo('radec') as number[] | undefined;

  let raLabel = '—';
  let decLabel = '—';
  let azLabel = '—';
  let altLabel = '—';

  if (Array.isArray(radecVec) && radecVec.length >= 3) {
    const obs = stel.core.observer;
    const cirs = stel.convertFrame(obs, 'ICRF', 'CIRS', radecVec);
    const radecSph = stel.c2s(cirs);
    const ra = stel.anp(radecSph[0]);
    const dec = stel.anpm(radecSph[1]);
    const observed = stel.convertFrame(obs, 'CIRS', 'OBSERVED', cirs);
    const azaltSph = stel.c2s(observed);
    const az = stel.anp(azaltSph[0]);
    const alt = stel.anpm(azaltSph[1]);

    raLabel = formatRaFromRad(ra);
    decLabel = formatSignedDegFromRad(dec);
    azLabel = formatCompassAndDeg(az);
    altLabel = `${radToDeg(alt).toFixed(1)}° (${alt >= 0 ? 'nad obzorom' : 'pod obzorom'})`;
  }

  let visibilityNote = 'Pozorovateľnosť podľa aktuálnej polohy.';
  try {
    const vis = obj.computeVisibility?.();
    if (vis && vis.length === 0) {
      visibilityNote = 'Pre zvolenú polohu nevychádza nad horizont.';
    } else if (vis && vis[0]) {
      const { rise, set } = vis[0];
      if (rise === null && set === null) {
        visibilityNote = 'Cirkumpolárny objekt (trvalo nad horizontom).';
      } else {
        const riseText = rise
          ? mjdToDate(rise).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })
          : '—';
        const setText = set
          ? mjdToDate(set).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })
          : '—';
        visibilityNote = `Východ: ${riseText} · Západ: ${setText}`;
      }
    }
  } catch {
    // Some object types do not support computeVisibility
  }

  const foundArticle = matchEncyclopediaArticle(designations, otypeRaw);
  const ssoMedia = canonicalSsoId ? SOLAR_SYSTEM_BODY_MEDIA[canonicalSsoId] : undefined;
  const cleanedTitle = ssoMedia?.slovakName || cleanupDesignationDisplay(primaryRaw);
  const activeCatalog = getActiveDsoSkyPhotoCatalog();
  const dsoCatalogSpec = foundArticle
    ? activeCatalog.find((item) => item.articleId === foundArticle.id) ||
      DSO_SKY_PHOTO_CATALOG.find((item) => item.articleId === foundArticle.id)
    : undefined;

  return {
    id: designations[0] || primaryRaw,
    canonicalSsoId,
    title: cleanedTitle,
    rawDesignations: designations.slice(0, 5),
    typeLabel: translateOtypeToSlovak(otypeRaw),
    vmagLabel:
      typeof vmag === 'number' && Number.isFinite(vmag) ? `${vmag.toFixed(2)} mag` : 'Neuvedená',
    raLabel,
    decLabel,
    azLabel,
    altLabel,
    visibilityNote,
    textureCreditSk: ssoMedia?.textureCreditSk,
    angularSizeArcmin: dsoCatalogSpec?.angularArcmin,
    gallery: collectObjectMediaGallery(foundArticle, canonicalSsoId),
    encyclopediaArticle: foundArticle,
  };
}

interface StellariumCanvasProps {
  onFocusReady?: (focusFn: (desig: string) => boolean) => void;
  onNavigate?: NavigateFn;
}

export function StellariumCanvas({ onFocusReady, onNavigate }: StellariumCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const stelRef = useRef<StelInstance | null>(null);
  const dsoRendererRef = useRef<StellariumDsoSkyRenderer | null>(null);
  const indexRef = useRef<IndexedSkyEntry[]>([]);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingLabel, setLoadingLabel] = useState<string>(
    'Overujem podporu WebGL a dátové súbory Stellarium Web Engine…'
  );
  const [retryToken, setRetryToken] = useState(0);

  const webglInfo = useMemo(() => probeWebGLCapabilities(), []);
  const [fps, setFps] = useState<number>(60);
  const [adaptiveQualityNote, setAdaptiveQualityNote] = useState<string>('Plná kvalita (až 2× DPR)');
  const [activeDsoPhotoCount, setActiveDsoPhotoCount] = useState<number>(0);

  const [layers, setLayers] = useState<PlanetariumLayerState>(DEFAULT_PLANETARIUM_LAYERS);
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const serverDsoPhotosEnabledRef = useRef<boolean>(false);

  const [bortleIndex, setBortleIndex] = useState<number>(4);
  const [projectionId, setProjectionId] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [naturalMoonScale, setNaturalMoonScale] = useState(true);
  const [meteorZhr, setMeteorZhr] = useState<number>(30);
  const [orbitFocusActive, setOrbitFocusActive] = useState(true);
  const orbitFocusActiveRef = useRef(orbitFocusActive);
  orbitFocusActiveRef.current = orbitFocusActive;

  const [activePresetId, setActivePresetId] = useState<string>(ARNUTOVCE_OBSERVER_PRESET.id);
  const [observerCoords, setObserverCoords] = useState({
    name: ARNUTOVCE_OBSERVER_PRESET.name,
    lat: ARNUTOVCE_OBSERVER_PRESET.lat,
    lng: ARNUTOVCE_OBSERVER_PRESET.lng,
    elevation: ARNUTOVCE_OBSERVER_PRESET.elevation,
  });

  const [customLat, setCustomLat] = useState(String(ARNUTOVCE_OBSERVER_PRESET.lat));
  const [customLng, setCustomLng] = useState(String(ARNUTOVCE_OBSERVER_PRESET.lng));
  const [customElev, setCustomElev] = useState(String(ARNUTOVCE_OBSERVER_PRESET.elevation));
  const [locationError, setLocationError] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<OpenControlPanel>('none');

  const observerCoordsRef = useRef(observerCoords);
  observerCoordsRef.current = observerCoords;

  const [skyDate, setSkyDate] = useState<Date>(() => new Date());
  const [timeSpeed, setTimeSpeed] = useState<number>(1);
  const [fovDeg, setFovDeg] = useState<number>(85);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedInfo, setSelectedInfo] = useState<SelectedTelemetry | null>(null);
  const selectedArticleIdRef = useRef<string | undefined>(undefined);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);

  const assets = useMemo(
    () =>
      resolvePlanetariumAssetUrls(
        import.meta.env.BASE_URL || '/',
        typeof window !== 'undefined' ? window.location.href : 'http://localhost:3000/'
      ),
    []
  );

  const upcomingEvents = useMemo(
    () => computeUpcomingPlanetariumEvents(new Date(), observerCoords.lat, observerCoords.lng),
    [observerCoords.lat, observerCoords.lng]
  );

  const syncEngineLayers = useCallback(
    (stel: StelInstance, next: PlanetariumLayerState, currentFovDeg?: number) => {
      const c = stel.core;
      c.constellations.lines_visible = next.constellationLines;
      c.constellations.labels_visible = next.constellationLabels;
      c.constellations.bounds_visible = next.constellationBounds;
      c.constellations.images_visible = next.constellationArt;
      c.atmosphere.visible = next.atmosphere;
      c.landscapes.visible = next.landscape;
      c.dsos.visible = next.dsos;
      c.milkyway.visible = next.milkyway;
      c.satellites.visible = next.satellites;
      c.lines.azimuthal.visible = next.azimuthalGrid;
      c.lines.equatorial_jnow.visible = next.equatorialGrid;
      c.lines.ecliptic.visible = next.eclipticLine;
      c.lines.meridian.visible = next.meridianLine;
      c.planets.srt_show_orbits = Boolean(
        next.planetOrbits && orbitFocusActiveRef.current && c.planets.special_render_target
      );
      if (c.meteors) {
        c.meteors.visible = next.meteors;
      }

      const effFov = currentFovDeg ?? radToDeg(c.fov);
      // Reveal progressively fainter stars and DSO labels as user zooms into medium/telescopic views
      if (effFov < 8) {
        c.stars.hints_mag_offset = 1.6;
        c.dsos.hints_mag_offset = 2.4;
      } else if (effFov < 25) {
        c.stars.hints_mag_offset = 0.8;
        c.dsos.hints_mag_offset = 1.2;
      } else {
        c.stars.hints_mag_offset = 0;
        c.dsos.hints_mag_offset = 0;
      }

      if (dsoRendererRef.current) {
        const enabledByAdmin = Boolean(next.dsos && serverDsoPhotosEnabledRef.current);
        const count = dsoRendererRef.current.update(
          enabledByAdmin,
          effFov,
          selectedArticleIdRef.current
        );
        setActiveDsoPhotoCount(count);
      }
    },
    []
  );

  const refreshServerDsoVisibility = useCallback(() => {
    void loadPublicDsoLibraryCatalog(true).then((activated) => {
      serverDsoPhotosEnabledRef.current = activated;
      setLayers((prev) => {
        const next = prev.dsoSkyPhotos === activated ? prev : { ...prev, dsoSkyPhotos: activated };
        if (stelRef.current) {
          syncEngineLayers(
            stelRef.current,
            next,
            radToDeg(stelRef.current.core.fov)
          );
        }
        return next;
      });
    });
  }, [syncEngineLayers]);

  const rebuildSearchIndex = useCallback((stel: StelInstance) => {
    const entries: IndexedSkyEntry[] = [];
    const seen = new Set<string>();
    const obs = stel.core.observer;

    const addFromModule = (
      mod: SweModule | undefined,
      maxMag: number,
      category: SkySearchResult['category']
    ) => {
      if (!mod || typeof mod.listObjs !== 'function') return;
      try {
        const objs = mod.listObjs(obs, maxMag, () => true);
        for (const obj of objs) {
          try {
            const dsgn = obj.designations();
            if (!dsgn || dsgn.length === 0) continue;
            const lookupKey = dsgn.find((d) => d.startsWith('NAME ')) || dsgn[0];
            if (!lookupKey || seen.has(lookupKey)) continue;
            seen.add(lookupKey);

            const otype = getObjTypeCode(obj);
            const vmag = obj.getInfo('vmag') as number | undefined;
            const display = cleanupDesignationDisplay(lookupKey);
            const allLabels = [display, ...dsgn.map(cleanupDesignationDisplay), ...dsgn];

            entries.push({
              lookupKey,
              searchTokens: normalizeAstroQuery(allLabels.join(' ')),
              displayName: display || lookupKey,
              subtitle: dsgn.slice(0, 2).join(' · '),
              otypeLabel: translateOtypeToSlovak(otype),
              vmag: typeof vmag === 'number' && Number.isFinite(vmag) ? vmag : undefined,
              category,
            });
          } finally {
            obj.destroy();
          }
        }
      } catch {
        // Data module may still be loading asynchronously
      }
    };

    addFromModule(stel.core.planets, 25, 'sso');
    addFromModule(stel.core.constellations, 99, 'constellation');
    addFromModule(stel.core.stars, 5.5, 'star');
    addFromModule(stel.core.dsos, 11.5, 'dso');
    addFromModule(stel.core.comets, 16.0, 'sso');
    addFromModule(stel.core.minor_planets, 14.0, 'sso');
    addFromModule(stel.core.satellites, 20.0, 'satellite');

    indexRef.current = entries;
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const host = canvasHostRef.current;
    if (!host) return;

    setStatus('loading');
    setErrorMsg(null);
    setLoadingLabel('Overujem WebGL a dostupnosť WebAssembly jadra Stellarium…');

    if (!webglInfo.supported) {
      setStatus('error');
      setErrorMsg(
        'Váš prehliadač alebo zariadenie nemá aktivovanú podporu WebGL, ktorú Stellarium Web Engine potrebuje na vykresľovanie hviezdnej oblohy.'
      );
      return;
    }

    host.replaceChildren();
    const canvas = document.createElement('canvas');
    canvas.id = 'stel-planetarium-canvas';
    canvas.setAttribute('data-testid', 'stellarium-canvas');
    canvas.setAttribute('aria-label', 'Interaktívna obloha Stellarium Web Engine');
    canvas.className = 'w-full h-full block touch-none select-none cursor-grab active:cursor-grabbing';
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      if (!cancelled) {
        setStatus('error');
        setErrorMsg(
          'Grafický kontext WebGL bol prerušený. Kliknite na „Skúsiť znova“ pre opätovné spustenie planetária.'
        );
      }
    });
    host.appendChild(canvas);

    let telemetryTimer = 0;

    verifyPlanetariumAssetsReachable(assets)
      .then((preflight) => {
        if (cancelled) return;
        if (!preflight.ok) {
          throw new Error(preflight.details);
        }
        setLoadingLabel('Načítavam jadro Stellarium Web Engine (JS + WASM)…');
        return loadStellariumScriptOnce(assets.scriptUrl);
      })
      .then(() => {
        if (cancelled) return;
        const factory = window.StelWebEngine;
        if (!factory) {
          throw new Error('Stellarium Web Engine nie je po načítaní skriptu dostupný.');
        }

        setLoadingLabel('Inicializujem vesmírne katalógy, planéty a atmosféru…');

        factory({
          wasmFile: assets.wasmUrl,
          canvas,
          translateFn: translateStellariumLabel,
          onReady: (stel: StelInstance) => {
            if (cancelled) {
              stel.stop?.();
              return;
            }
            stelRef.current = stel;
            if (webglInfo.isSoftwareRenderer) {
              stel.maxDpr = 1;
              setAdaptiveQualityNote('1× DPR (softvérový WebGL)');
            }

            const core = stel.core;
            const initialObs = observerCoordsRef.current;
            core.observer.latitude = degToRad(initialObs.lat);
            core.observer.longitude = degToRad(initialObs.lng);
            core.observer.elevation = initialObs.elevation;
            core.observer.utc = dateToMjd(new Date());
            core.observer.yaw = degToRad(180);
            core.observer.pitch = degToRad(26);
            core.fov = degToRad(85);
            core.time_speed = 1;
            core.bortle_index = 4;
            core.projection = 2; // Stereographic
            core.planets.scale_moon = false;
            core.planets.special_render_target = null;
            core.planets.srt_show_orbits = false;
            core.planets.srt_show_features = true;
            if (core.meteors) {
              core.meteors.zhr = 30;
              core.meteors.visible = true;
            }

            const baseSky = assets.skydataBaseUrl;
            core.stars.addDataSource({ url: `${baseSky}stars` });
            core.skycultures.addDataSource({ url: `${baseSky}skycultures/western`, key: 'western' });
            core.skycultures.current_id = 'western';
            core.dsos.addDataSource({ url: `${baseSky}dso` });
            core.landscapes.addDataSource({ url: `${baseSky}landscapes/guereins`, key: 'guereins' });
            core.milkyway.addDataSource({ url: `${baseSky}surveys/milkyway` });
            core.minor_planets.addDataSource({ url: `${baseSky}mpcorb.dat`, key: 'mpc_asteroids' });
            core.comets.addDataSource({ url: `${baseSky}CometEls.txt`, key: 'mpc_comets' });
            core.satellites.addDataSource({ url: `${baseSky}tle_satellite.jsonl.gz`, key: 'jsonl/sat' });

            // CRITICAL FIX: Register dedicated HiPS surface/atmosphere surveys for EVERY Solar System body.
            // Never register a `default` survey so bodies without HiPS never fall back to the Moon texture.
            for (const body of PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS) {
              core.planets.addDataSource({
                url: `${baseSky}surveys/sso/${body.key}`,
                key: body.key,
              });
            }

            dsoRendererRef.current = new StellariumDsoSkyRenderer(stel);
            syncEngineLayers(stel, layersRef.current, 85);

            refreshServerDsoVisibility();

            Promise.all([
              stel.setFont('regular', assets.fontRegularUrl, 1.38).catch(() => undefined),
              stel.setFont('bold', assets.fontBoldUrl, 1.38).catch(() => undefined),
            ]).finally(() => {
              if (!cancelled) {
                setStatus('ready');
              }
            });

            const warmIndex = () => {
              if (!cancelled && stelRef.current) {
                rebuildSearchIndex(stelRef.current);
              }
            };
            window.setTimeout(warmIndex, 900);
            window.setTimeout(warmIndex, 2800);

            let lastSync = 0;
            let lowFpsStreak = 0;
            stel.change((_obj, attr) => {
              if (cancelled || attr === 'hovered') return;
              const now = performance.now();

              if (attr === 'selection') {
                const sel = stel.core.selection;
                if (sel) {
                  const dsgn = sel.designations();
                  const otype = getObjTypeCode(sel);
                  const ssoId = resolveCanonicalSolarSystemId(dsgn, otype);
                  if (ssoId && orbitFocusActiveRef.current) {
                    stel.core.planets.special_render_target = sel;
                    stel.core.planets.srt_show_orbits = layersRef.current.planetOrbits;
                  } else {
                    stel.core.planets.special_render_target = null;
                    stel.core.planets.srt_show_orbits = false;
                  }
                  const telemetry = buildSelectionTelemetry(stel, sel);
                  selectedArticleIdRef.current = telemetry.encyclopediaArticle?.id;
                  setSelectedInfo(telemetry);
                  syncEngineLayers(stel, layersRef.current, radToDeg(stel.core.fov));
                } else {
                  stel.core.planets.special_render_target = null;
                  stel.core.planets.srt_show_orbits = false;
                  selectedArticleIdRef.current = undefined;
                  setSelectedInfo(null);
                  syncEngineLayers(stel, layersRef.current, radToDeg(stel.core.fov));
                }
                return;
              }

              if (now - lastSync < 160) return;
              lastSync = now;
              const curFov = radToDeg(stel.core.fov);
              setSkyDate(mjdToDate(stel.core.observer.utc));
              setFovDeg(Math.round(curFov * 10) / 10);
              setTimeSpeed(stel.core.time_speed);

              syncEngineLayers(stel, layersRef.current, curFov);
            });

            telemetryTimer = window.setInterval(() => {
              if (cancelled || !stelRef.current) return;
              const curStel = stelRef.current;
              const curFov = radToDeg(curStel.core.fov);
              const curFps = Math.round(curStel.core.fps || 60);
              setFps(curFps);
              setSkyDate(mjdToDate(curStel.core.observer.utc));
              setFovDeg(Math.round(curFov * 10) / 10);

              if (curFps > 0 && curFps < 20) {
                lowFpsStreak += 1;
                if (lowFpsStreak >= 3 && curStel.maxDpr !== 1) {
                  curStel.maxDpr = 1;
                  setAdaptiveQualityNote('1× DPR (automatická optimalizácia FPS)');
                }
              } else {
                lowFpsStreak = 0;
              }

              syncEngineLayers(curStel, layersRef.current, curFov);

              if (curStel.core.selection) {
                setSelectedInfo(buildSelectionTelemetry(curStel, curStel.core.selection));
              }
            }, 850);
          },
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus('error');
        setErrorMsg(
          err instanceof Error
            ? `Nepodarilo sa spustiť jadro Stellarium Web Engine: ${err.message}`
            : 'Nepodarilo sa spustiť jadro Stellarium Web Engine.'
        );
      });

    return () => {
      cancelled = true;
      if (telemetryTimer) window.clearInterval(telemetryTimer);
      dsoRendererRef.current?.dispose();
      dsoRendererRef.current = null;
      stelRef.current?.stop?.();
      stelRef.current = null;
      host.replaceChildren();
    };
  }, [assets, rebuildSearchIndex, refreshServerDsoVisibility, retryToken, syncEngineLayers, webglInfo.isSoftwareRenderer, webglInfo.supported]);

  useEffect(() => {
    const handleVisibilityRefresh = () => {
      if (document.visibilityState === 'visible') {
        refreshServerDsoVisibility();
      }
    };
    window.addEventListener('focus', refreshServerDsoVisibility);
    document.addEventListener('visibilitychange', handleVisibilityRefresh);
    return () => {
      window.removeEventListener('focus', refreshServerDsoVisibility);
      document.removeEventListener('visibilitychange', handleVisibilityRefresh);
    };
  }, [refreshServerDsoVisibility]);

  const applyLayerToggle = useCallback(
    (key: keyof PlanetariumLayerState) => {
      if (key === 'dsoSkyPhotos') {
        return;
      }
      setLayers((prev) => {
        const next: PlanetariumLayerState = {
          ...prev,
          [key]: !prev[key],
        };
        if (key === 'constellationLines') {
          next.constellationLabels = next.constellationLines;
        }
        if (stelRef.current) {
          syncEngineLayers(stelRef.current, next);
        }
        return next;
      });
    },
    [syncEngineLayers]
  );

  const handleApplyObserverLocation = (preset: {
    id?: string;
    name: string;
    lat: number;
    lng: number;
    elevation: number;
  }) => {
    const check = validateObserverCoords(preset);
    if (!check.valid) {
      setLocationError(check.error || 'Neplatné súradnice.');
      return;
    }
    setLocationError(null);
    setActivePresetId(preset.id || 'custom');
    setObserverCoords({
      name: preset.name,
      lat: check.lat,
      lng: check.lng,
      elevation: check.elevation,
    });
    setCustomLat(String(check.lat));
    setCustomLng(String(check.lng));
    setCustomElev(String(check.elevation));

    if (stelRef.current) {
      stelRef.current.core.observer.latitude = degToRad(check.lat);
      stelRef.current.core.observer.longitude = degToRad(check.lng);
      stelRef.current.core.observer.elevation = check.elevation;
      window.setTimeout(() => {
        if (stelRef.current) rebuildSearchIndex(stelRef.current);
      }, 300);
    }
  };

  const handleSubmitCustomLocation = (e: React.FormEvent) => {
    e.preventDefault();
    handleApplyObserverLocation({
      id: 'custom',
      name: `Vlastná poloha (${Number(customLat).toFixed(2)}° N, ${Number(customLng).toFixed(2)}° E)`,
      lat: Number(customLat),
      lng: Number(customLng),
      elevation: Number(customElev),
    });
  };

  const handleSetSkyDate = (nextDate: Date) => {
    if (Number.isNaN(nextDate.getTime())) return;
    setSkyDate(nextDate);
    if (stelRef.current) {
      stelRef.current.core.observer.utc = dateToMjd(nextDate);
      if (stelRef.current.core.selection) {
        setSelectedInfo(buildSelectionTelemetry(stelRef.current, stelRef.current.core.selection));
      }
    }
  };

  const handleShiftTimeMinutes = (minutes: number) => {
    const current = stelRef.current ? mjdToDate(stelRef.current.core.observer.utc) : skyDate;
    handleSetSkyDate(new Date(current.getTime() + minutes * 60000));
  };

  const handleSetTimeSpeed = useCallback((speed: number) => {
    setTimeSpeed(speed);
    if (stelRef.current) {
      stelRef.current.core.time_speed = speed;
    }
  }, []);

  const handleZoomFactor = useCallback(
    (factor: number) => {
      const stel = stelRef.current;
      if (!stel) return;
      const currentRad = stel.core.fov;
      const minRad = degToRad(0.05);
      const maxRad = degToRad(150);
      const nextRad = Math.min(maxRad, Math.max(minRad, currentRad * factor));
      stel.zoomTo(nextRad, 0.35);
      const nextDeg = radToDeg(nextRad);
      setFovDeg(Math.round(nextDeg * 10) / 10);
      syncEngineLayers(stel, layersRef.current, nextDeg);
    },
    [syncEngineLayers]
  );

  const focusDesignation = useCallback(
    (designation: string, targetFovDeg?: number) => {
      const stel = stelRef.current;
      if (!stel) return false;
      const candidates = resolveDirectStellariumDesignations(designation);
      for (const cand of candidates) {
        const obj = stel.getObj(cand);
        if (obj) {
          stel.core.selection = obj;
          stel.pointAndLock(obj, 0.85);
          if (targetFovDeg) {
            stel.zoomTo(degToRad(targetFovDeg), 0.75);
          }
          const dsgn = obj.designations();
          const otype = getObjTypeCode(obj);
          if (resolveCanonicalSolarSystemId(dsgn, otype) && orbitFocusActiveRef.current) {
            stel.core.planets.special_render_target = obj;
            stel.core.planets.srt_show_orbits = layersRef.current.planetOrbits;
          } else {
            stel.core.planets.special_render_target = null;
            stel.core.planets.srt_show_orbits = false;
          }
          setSelectedInfo(buildSelectionTelemetry(stel, obj));
          setSearchOpen(false);
          return true;
        }
      }
      return false;
    },
    [orbitFocusActive]
  );

  useEffect(() => {
    if (status === 'ready' && onFocusReady) {
      onFocusReady((desig: string) => focusDesignation(desig));
    }
  }, [status, onFocusReady, focusDesignation]);

  const handleJumpToEvent = (ev: UpcomingPlanetariumEvent) => {
    handleSetSkyDate(ev.date);
    handleSetTimeSpeed(1);
    window.setTimeout(() => {
      focusDesignation(ev.focusDesignation, ev.recommendedFovDeg);
    }, 120);
  };

  // Keyboard navigation shortcuts (Stellarium-compatible)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      const stel = stelRef.current;
      if (!stel || status !== 'ready') return;

      const obs = stel.core.observer;
      const panStepRad = Math.max(degToRad(0.5), stel.core.fov * 0.14);

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          obs.yaw -= panStepRad;
          break;
        case 'ArrowRight':
          e.preventDefault();
          obs.yaw += panStepRad;
          break;
        case 'ArrowUp':
          e.preventDefault();
          obs.pitch = Math.min(degToRad(89), obs.pitch + panStepRad);
          break;
        case 'ArrowDown':
          e.preventDefault();
          obs.pitch = Math.max(degToRad(-65), obs.pitch - panStepRad);
          break;
        case '+':
        case '=':
          e.preventDefault();
          handleZoomFactor(0.72);
          break;
        case '-':
        case '_':
          e.preventDefault();
          handleZoomFactor(1.38);
          break;
        case 'c':
        case 'C':
          applyLayerToggle('constellationLines');
          break;
        case 'b':
        case 'B':
          applyLayerToggle('constellationBounds');
          break;
        case 'a':
        case 'A':
          applyLayerToggle('atmosphere');
          break;
        case 'l':
        case 'L':
        case 'h':
        case 'H':
          applyLayerToggle('landscape');
          break;
        case 'd':
        case 'D':
          applyLayerToggle('dsos');
          break;
        case 'g':
        case 'G':
          applyLayerToggle('equatorialGrid');
          break;
        case 'm':
        case 'M':
          applyLayerToggle('milkyway');
          break;
        case ' ':
          e.preventDefault();
          handleSetTimeSpeed(timeSpeed === 0 ? 1 : 0);
          break;
        case 'Escape':
          stel.core.selection = null;
          stel.core.planets.special_render_target = null;
          setSelectedInfo(null);
          setOpenPanel('none');
          setSearchOpen(false);
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyLayerToggle, handleSetTimeSpeed, handleZoomFactor, status, timeSpeed]);

  const searchResults = useMemo<SkySearchResult[]>(() => {
    const norm = normalizeAstroQuery(searchQuery);
    if (!norm) return [];

    if (stelRef.current && indexRef.current.length < 15) {
      rebuildSearchIndex(stelRef.current);
    }

    const directCandidates = resolveDirectStellariumDesignations(searchQuery);
    const matched: Array<{ item: SkySearchResult; score: number }> = [];
    const seenKeys = new Set<string>();

    if (stelRef.current) {
      for (const cand of directCandidates) {
        const directObj = stelRef.current.getObj(cand);
        if (directObj) {
          const dsgn = directObj.designations();
          const key = dsgn[0] || cand;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            const otype = getObjTypeCode(directObj);
            const vmag = directObj.getInfo('vmag') as number | undefined;
            matched.push({
              item: {
                id: `direct:${key}`,
                designation: key,
                displayName: cleanupDesignationDisplay(
                  dsgn.find((d) => d.startsWith('NAME ')) || key
                ),
                subtitle: dsgn.slice(0, 2).join(' · '),
                otypeLabel: translateOtypeToSlovak(otype),
                vmag: typeof vmag === 'number' ? vmag : undefined,
                category:
                  otype === 'Con'
                    ? 'constellation'
                    : otype === 'Pla' || otype === 'Moo' || otype === 'Sun'
                    ? 'sso'
                    : 'star',
              },
              score: 500,
            });
          }
        }
      }
    }

    const tokens = norm.split(' ').filter(Boolean);
    for (const entry of indexRef.current) {
      if (seenKeys.has(entry.lookupKey)) continue;
      if (!tokens.every((tok) => entry.searchTokens.includes(tok))) continue;
      seenKeys.add(entry.lookupKey);
      const dispNorm = normalizeAstroQuery(entry.displayName);
      let score = 50;
      if (dispNorm === norm) score += 200;
      else if (dispNorm.startsWith(norm)) score += 120;
      if (entry.category === 'sso') score += 40;
      if (entry.category === 'constellation') score += 25;
      if (typeof entry.vmag === 'number') {
        score += Math.max(0, 10 - entry.vmag);
      }
      matched.push({
        item: {
          id: entry.lookupKey,
          designation: entry.lookupKey,
          displayName: entry.displayName,
          subtitle: entry.subtitle,
          otypeLabel: entry.otypeLabel,
          vmag: entry.vmag,
          category: entry.category,
        },
        score,
      });
    }

    matched.sort((a, b) => b.score - a.score || a.item.displayName.localeCompare(b.item.displayName, 'sk'));
    return matched.slice(0, 10).map((m) => m.item);
  }, [rebuildSearchIndex, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      focusDesignation(searchResults[0].designation);
      return;
    }
    focusDesignation(searchQuery);
  };

  const handleToggleFullscreen = async () => {
    const el = viewportRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setPseudoFullscreen(false);
      } else if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
      } else {
        setPseudoFullscreen((prev) => !prev);
      }
    } catch {
      setPseudoFullscreen((prev) => !prev);
    }
  };

  const isWideFs = isFullscreen || pseudoFullscreen;

  return (
    <div
      ref={viewportRef}
      data-stel-status={status}
      data-stel-lat={observerCoords.lat.toFixed(2)}
      data-stel-lng={observerCoords.lng.toFixed(2)}
      data-stel-selection={selectedInfo?.title || ''}
      className={
        isWideFs
          ? 'fixed inset-0 z-[80] w-screen h-screen bg-[#060913] flex flex-col overflow-hidden'
          : 'relative w-full h-[540px] sm:h-[580px] lg:h-[calc(100vh-300px)] lg:min-h-[480px] lg:max-h-[640px] rounded-2xl overflow-hidden border border-[#18243A] bg-[#060913] shadow-[0_24px_64px_rgba(2,6,18,0.75)] flex flex-col'
      }
    >
      {/* Dedicated WebGL Mount Container (never contains React overlays directly) */}
      <div ref={canvasHostRef} className="absolute inset-0 w-full h-full" />

      {/* Loading Overlay */}
      {status === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-30 bg-[#060913]/95 flex flex-col items-center justify-center p-6 text-center gap-4"
        >
          <div className="relative w-12 h-12 flex items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-[#E6AC49]/20" />
            <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#E6AC49] animate-spin" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E6AC49]" />
          </div>
          <div className="space-y-1 max-w-md">
            <p className="text-sm font-semibold text-[#F4F6FC]">Spúšťam planetárium Orion</p>
            <p className="text-xs text-[#8995AA] font-mono">{loadingLabel}</p>
          </div>
        </div>
      )}

      {/* Honest Error Overlay with Exact Diagnostics */}
      {status === 'error' && (
        <div
          role="alert"
          className="absolute inset-0 z-30 bg-[#060913]/95 flex flex-col items-center justify-center p-6 text-center gap-4"
        >
          <span className="material-symbols-outlined text-4xl text-[#E65B55]" aria-hidden="true">
            error_outline
          </span>
          <div className="max-w-lg space-y-2">
            <h2 className="text-lg font-semibold text-[#F4F6FC]">
              Planetárium sa nepodarilo spustiť
            </h2>
            <p className="text-sm text-[#8995AA]">{errorMsg}</p>
            <p className="text-xs font-mono text-[#8995AA]">
              WebGL: {webglInfo.version} · {webglInfo.renderer}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRetryToken((t) => t + 1)}
            className="px-4 py-2.5 rounded-xl bg-[#E6AC49] text-[#060913] font-semibold text-sm cursor-pointer hover:bg-[#f0ba5a] transition-colors"
          >
            Skúsiť znova
          </button>
        </div>
      )}

      {/* Top HUD Bar: Search + Location + Time + Diagnostics */}
      <div className="relative z-20 p-3 sm:p-4 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="w-full sm:w-80 md:w-96 pointer-events-auto relative">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 rounded-xl bg-[#0D1323]/95 border border-[#18243A] focus-within:border-[#E6AC49] px-3 py-2 shadow-xl backdrop-blur-md"
          >
            <span className="material-symbols-outlined text-[19px] text-[#E6AC49] shrink-0" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Hľadať objekt (Jupiter, Saturn, M31, M42…)"
              aria-label="Vyhľadať astronomický objekt na oblohe"
              className="w-full bg-transparent text-sm text-[#F4F6FC] placeholder:text-[#8995AA] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
                aria-label="Vymazať vyhľadávanie objektu"
                className="text-xs text-[#8995AA] hover:text-[#F4F6FC] px-1 cursor-pointer"
              >
                ✕
              </button>
            )}
          </form>

          {searchOpen && (
            <div className="mt-1.5 rounded-xl bg-[#0D1323] border border-[#18243A] shadow-2xl overflow-hidden max-h-80 overflow-y-auto">
              {!searchQuery.trim() ? (
                <div className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#8995AA]">
                      Rýchly výber objektov
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="text-xs text-[#8995AA] hover:text-[#F4F6FC] cursor-pointer"
                    >
                      Zavrieť
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {QUICK_SKY_TARGETS.map((item) => (
                      <button
                        key={item.designation}
                        type="button"
                        onClick={() =>
                          focusDesignation(
                            item.designation,
                            item.category === 'sso' ? 0.5 : item.category === 'dso' ? 4 : undefined
                          )
                        }
                        className="text-left px-2.5 py-2 rounded-lg bg-[#060913] hover:bg-[#18243A] border border-[#18243A] hover:border-[#E6AC49]/60 text-xs text-[#F4F6FC] font-medium transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-3 text-xs text-[#8995AA] flex items-center justify-between gap-2">
                  <span>Objekt „{searchQuery}“ sa v aktuálnom katalógu nenašiel.</span>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="text-[#E6AC49] hover:underline cursor-pointer shrink-0"
                  >
                    Zavrieť
                  </button>
                </div>
              ) : (
                <ul role="listbox" aria-label="Výsledky vyhľadávania objektov" className="divide-y divide-[#18243A]/70">
                  {searchResults.map((res) => (
                    <li key={res.id}>
                      <button
                        type="button"
                        onClick={() =>
                          focusDesignation(
                            res.designation,
                            res.category === 'sso' ? 0.5 : res.category === 'dso' ? 3.5 : undefined
                          )
                        }
                        className="w-full text-left px-3 py-2.5 hover:bg-[#18243A] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#F4F6FC] truncate">
                            {res.displayName}
                          </div>
                          <div className="text-[11px] text-[#8995AA] truncate">
                            {res.otypeLabel} · {res.subtitle}
                          </div>
                        </div>
                        {typeof res.vmag === 'number' && (
                          <span className="text-[11px] font-mono text-[#E6AC49] shrink-0">
                            {res.vmag.toFixed(1)} mag
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenPanel((p) => (p === 'location' ? 'none' : 'location'))}
            className="px-3 py-2 rounded-xl bg-[#0D1323]/95 border border-[#18243A] hover:border-[#E6AC49]/60 text-xs text-[#F4F6FC] flex items-center gap-2 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <span className="material-symbols-outlined text-[16px] text-[#E6AC49]" aria-hidden="true">
              location_on
            </span>
            <span className="font-medium truncate max-w-[160px] sm:max-w-[220px]">
              {observerCoords.name}
            </span>
            <span className="font-mono text-[11px] text-[#49E6DA] hidden md:inline">
              {observerCoords.lat.toFixed(2)}°N, {observerCoords.lng.toFixed(2)}°E
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOpenPanel((p) => (p === 'time' ? 'none' : 'time'))}
            className="px-3 py-2 rounded-xl bg-[#0D1323]/95 border border-[#18243A] hover:border-[#E6AC49]/60 text-xs text-[#F4F6FC] flex items-center gap-2 cursor-pointer shadow-lg font-mono backdrop-blur-md"
          >
            <span className="material-symbols-outlined text-[16px] text-[#E6AC49]" aria-hidden="true">
              schedule
            </span>
            <span>{formatSkDateTime(skyDate)}</span>
            {timeSpeed !== 1 && (
              <span className="text-[10px] text-[#E6AC49]">
                {timeSpeed === 0 ? 'PAUZA' : `${timeSpeed}×`}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Selected Object Info Card (Click-only with 4 Detail Levels) */}
      {selectedInfo && (
        <PlanetariumInfoCard
          info={selectedInfo}
          onClose={() => {
            if (stelRef.current) {
              stelRef.current.core.selection = null;
              stelRef.current.core.planets.special_render_target = null;
            }
            setSelectedInfo(null);
          }}
          onFocusObject={(desig) => focusDesignation(desig)}
          onZoomClose={() => handleZoomFactor(0.42)}
          onNavigate={onNavigate}
          orbitFocusActive={orbitFocusActive}
          onToggleOrbitFocus={() => {
            setOrbitFocusActive((prev) => {
              const next = !prev;
              orbitFocusActiveRef.current = next;
              if (stelRef.current) {
                const c = stelRef.current.core;
                const activeTarget = next ? c.selection : null;
                c.planets.special_render_target = activeTarget;
                c.planets.srt_show_orbits = Boolean(
                  next && layersRef.current.planetOrbits && activeTarget
                );
              }
              return next;
            });
          }}
        />
      )}

      {/* Spacer between HUD and bottom dock */}
      <div className="flex-1 pointer-events-none" />

      {/* Expandable Control Drawers */}
      <PlanetariumControls
        openPanel={openPanel}
        onClose={() => setOpenPanel('none')}
        activePresetId={activePresetId}
        customLat={customLat}
        customLng={customLng}
        customElev={customElev}
        locationError={locationError}
        onChangeCustomLat={setCustomLat}
        onChangeCustomLng={setCustomLng}
        onChangeCustomElev={setCustomElev}
        onSelectPreset={handleApplyObserverLocation}
        onSubmitCustomLocation={handleSubmitCustomLocation}
        skyDate={skyDate}
        timeSpeed={timeSpeed}
        onSetSkyDate={handleSetSkyDate}
        onShiftTimeMinutes={handleShiftTimeMinutes}
        onSetTimeSpeed={handleSetTimeSpeed}
        upcomingEvents={upcomingEvents}
        onJumpToEvent={handleJumpToEvent}
        layers={layers}
        onToggleLayer={applyLayerToggle}
        bortleIndex={bortleIndex}
        onChangeBortle={(val) => {
          setBortleIndex(val);
          if (stelRef.current) stelRef.current.core.bortle_index = val;
        }}
        projectionId={projectionId}
        onChangeProjection={(id) => {
          setProjectionId(id);
          if (stelRef.current) stelRef.current.core.projection = id;
        }}
        flipHorizontal={flipHorizontal}
        flipVertical={flipVertical}
        onToggleFlipHorizontal={() => {
          setFlipHorizontal((prev) => {
            const next = !prev;
            if (stelRef.current) stelRef.current.core.flip_view_horizontal = next;
            return next;
          });
        }}
        onToggleFlipVertical={() => {
          setFlipVertical((prev) => {
            const next = !prev;
            if (stelRef.current) stelRef.current.core.flip_view_vertical = next;
            return next;
          });
        }}
        naturalMoonScale={naturalMoonScale}
        onToggleNaturalMoonScale={() => {
          setNaturalMoonScale((prev) => {
            const next = !prev;
            if (stelRef.current) stelRef.current.core.planets.scale_moon = !next;
            return next;
          });
        }}
        meteorZhr={meteorZhr}
        onChangeMeteorZhr={(zhr) => {
          setMeteorZhr(zhr);
          if (stelRef.current?.core.meteors) stelRef.current.core.meteors.zhr = zhr;
        }}
        webglInfo={webglInfo}
        fps={fps}
        adaptiveQualityNote={adaptiveQualityNote}
        activeDsoPhotoCount={activeDsoPhotoCount}
        assets={assets}
      />

      {/* Bottom Dock Bar */}
      <div className="relative z-20 px-3 sm:px-4 pb-3 pt-2 bg-[#060913]/94 border-t border-[#18243A] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={layers.constellationLines}
            onClick={() => applyLayerToggle('constellationLines')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              layers.constellationLines
                ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                : 'bg-[#0D1323] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              star
            </span>
            <span>Súhvezdia</span>
          </button>

          <button
            type="button"
            aria-pressed={layers.dsos}
            onClick={() => applyLayerToggle('dsos')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              layers.dsos
                ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                : 'bg-[#0D1323] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              flare
            </span>
            <span>Objekty DSO</span>
          </button>

          <button
            type="button"
            aria-pressed={layers.atmosphere}
            onClick={() => applyLayerToggle('atmosphere')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              layers.atmosphere
                ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                : 'bg-[#0D1323] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              cloud
            </span>
            <span>Atmosféra</span>
          </button>

          <button
            type="button"
            aria-pressed={layers.landscape}
            onClick={() => applyLayerToggle('landscape')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              layers.landscape
                ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                : 'bg-[#0D1323] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              landscape
            </span>
            <span>Horizont</span>
          </button>

          <button
            type="button"
            aria-expanded={openPanel === 'layers'}
            onClick={() => setOpenPanel((p) => (p === 'layers' ? 'none' : 'layers'))}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              openPanel === 'layers'
                ? 'bg-[#18243A] border-[#E6AC49] text-[#E6AC49]'
                : 'bg-[#0D1323] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              tune
            </span>
            <span>Optika a vrstvy</span>
          </button>

          <button
            type="button"
            aria-expanded={openPanel === 'diagnostics'}
            onClick={() => setOpenPanel((p) => (p === 'diagnostics' ? 'none' : 'diagnostics'))}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              openPanel === 'diagnostics'
                ? 'bg-[#18243A] border-[#49E6DA] text-[#49E6DA]'
                : 'bg-[#0D1323] text-[#8995AA] border-[#18243A] hover:text-[#F4F6FC]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              speed
            </span>
            <span className="hidden lg:inline">Diagnostika</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden md:inline text-[11px] font-mono text-[#8995AA] mr-1">
            Zorné pole: {fovDeg < 5 ? fovDeg.toFixed(1) : Math.round(fovDeg)}°
          </span>

          <button
            type="button"
            onClick={() => handleZoomFactor(0.68)}
            aria-label="Priblížiť oblohu"
            className="w-8 h-8 rounded-lg bg-[#0D1323] border border-[#18243A] hover:border-[#E6AC49] text-[#F4F6FC] flex items-center justify-center cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => handleZoomFactor(1.42)}
            aria-label="Oddialiť oblohu"
            className="w-8 h-8 rounded-lg bg-[#0D1323] border border-[#18243A] hover:border-[#E6AC49] text-[#F4F6FC] flex items-center justify-center cursor-pointer"
          >
            −
          </button>

          <button
            type="button"
            onClick={() => handleSetTimeSpeed(timeSpeed === 0 ? 1 : 0)}
            aria-label={timeSpeed === 0 ? 'Spustiť plynutie času' : 'Pozastaviť čas'}
            className="px-2.5 py-1.5 rounded-lg bg-[#0D1323] border border-[#18243A] hover:border-[#E6AC49] text-xs text-[#F4F6FC] inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              {timeSpeed === 0 ? 'play_arrow' : 'pause'}
            </span>
            <span className="hidden sm:inline">{timeSpeed === 0 ? 'Spustiť' : 'Pauza'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isWideFs ? 'Ukončiť celú obrazovku' : 'Celá obrazovka'}
            className="px-2.5 py-1.5 rounded-lg bg-[#0D1323] border border-[#18243A] hover:border-[#E6AC49] text-xs text-[#F4F6FC] inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {isWideFs ? 'fullscreen_exit' : 'fullscreen'}
            </span>
            <span className="hidden sm:inline">
              {isWideFs ? 'Zmenšiť' : 'Celá obrazovka'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
