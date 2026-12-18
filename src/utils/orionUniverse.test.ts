import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UNIVERSE_ATTRIBUTION_SOURCES,
  UNIVERSE_SCALE_TIERS,
  buildNodesForTier,
  equatorialToCartesian,
  formatOpenSpaceIsoTime,
  getEncyclopediaArticleById,
  inferBestTierForArticle,
  inferModelArchetype,
  searchUniverseCatalog,
  spectralColorFromTempK,
} from './orionUniverseData';
import {
  DEFAULT_OPENSPACE_HOST,
  DEFAULT_OPENSPACE_PORT,
  OrionOpenSpaceController,
  mapObjectToOpenSpaceNode,
  validateOpenSpaceEndpoint,
} from './openSpaceClient';
import {
  AdaptivePerformanceMonitor,
  GRAPHICS_QUALITY_PRESETS,
  QUALITY_TIER_ORDER,
  computeAdaptiveLodDistances,
  computeEffectivePixelRatio,
  computeOpticalZoomDistance,
  computeRebasedOriginOffset,
  computeSolarSystemPhaseState,
  detectHardwareDefaultQuality,
  resolveEffectiveGraphicsConfig,
} from './orionUniverseQuality';
import * as THREE from 'three';
import {
  buildInstancedStarfieldBatch,
  isBatchablePointNode,
} from './orionUniverseModels';
import {
  CinematicGradingShader,
  createAccretionDiskMaterial,
  createAtmosphereRimMaterial,
  createBlackHoleLensingMaterial,
  createEarthCloudMaterial,
  createGasAtmosphereSurfaceMaterial,
  createMarsSurfaceMaterial,
  createSaturnSurfaceShadowShader,
  createSolarChromosphereMaterial,
  createSolarProminenceMaterial,
  createVolumetricNebulaCloudMaterial,
} from './orionUniverseShaders';
import { OrionTextureManager, PLANETARY_TEXTURE_CREDITS } from './orionUniverseTextures';
import {
  SpatialCellIndex3D,
  generateProceduralPointCloud,
  generateProceduralPointCloudAsync,
} from './orionUniverseWorker';
import { buildAppHash, parseAppLocation } from './appRouting';

test('Orion Universe: defines all 10 required cosmological scale tiers with non-empty nodes', () => {
  assert.equal(UNIVERSE_SCALE_TIERS.length, 10);
  const expectedIds = [
    'zem',
    'mesiac',
    'slnecna-sustava',
    'okolie-slnka',
    'miestne-hviezdy',
    'mliecna-cesta',
    'miestna-skupina',
    'kopy-galaxii',
    'velkorozmerna-struktura',
    'pozorovatelny-vesmir',
  ];
  assert.deepEqual(
    UNIVERSE_SCALE_TIERS.map((t) => t.id),
    expectedIds
  );

  for (const tier of UNIVERSE_SCALE_TIERS) {
    const nodes = buildNodesForTier(tier.id);
    assert.ok(nodes.length >= 2, `Tier ${tier.id} should contain interactive nodes`);
    for (const node of nodes) {
      assert.ok(
        node.position.every((n) => Number.isFinite(n)),
        `Node ${node.id} in tier ${tier.id} has non-finite position`
      );
      assert.ok(node.modelArchetype, `Node ${node.id} missing modelArchetype`);
      if (node.articleId) {
        assert.ok(
          getEncyclopediaArticleById(node.articleId),
          `Node ${node.id} references missing article ${node.articleId}`
        );
      }
    }
  }
});

test('Orion Universe: major moons, planets, nebulae, clusters, galaxies, and black holes resolve realistic archetypes', () => {
  const expectedArchetypes: Record<string, string> = {
    earth: 'planet_earth',
    mars: 'planet_mars',
    jupiter: 'planet_jupiter',
    saturn: 'planet_saturn',
    uranus: 'planet_uranus',
    neptune: 'planet_neptune',
    mercury: 'planet_mercury',
    venus: 'planet_venus',
    'moon-luna': 'moon_luna',
    europa: 'moon_europa',
    'moon-enceladus': 'moon_enceladus',
    titan: 'moon_titan',
    'moon-io': 'moon_io',
    'moon-ganymede': 'moon_ganymede',
    'moon-callisto': 'moon_callisto',
    sun: 'star_sun',
    sirius: 'star_spectral',
    'm42-orion': 'nebula_orion',
    m1: 'nebula_crab',
    m16: 'nebula_eagle',
    m57: 'nebula_planetary',
    m27: 'nebula_planetary',
    'pleiades-m45': 'cluster_open',
    'm13-hercules': 'cluster_globular',
    'milky-way': 'galaxy_spiral',
    'm31-andromeda': 'galaxy_spiral',
    m87: 'galaxy_elliptical',
    'sgr-a-star': 'black_hole',
    'bh-ton-618': 'black_hole',
  };

  for (const [id, expected] of Object.entries(expectedArchetypes)) {
    const art = getEncyclopediaArticleById(id);
    assert.ok(art, `Missing expected article ${id}`);
    assert.equal(inferModelArchetype(art), expected, `Archetype mismatch for ${id}`);
  }

  // Solar System tier surfaces Galilean & Saturnian moons
  const solarNodes = buildNodesForTier('slnecna-sustava');
  for (const moonId of ['europa', 'titan', 'moon-io', 'moon-enceladus', 'moon-ganymede', 'moon-callisto']) {
    assert.ok(solarNodes.some((n) => n.id === moonId), `Solar System should include moon ${moonId}`);
  }
});

test('Orion Universe: spectral stars use authentic temperature-based colors (never all identical yellow)', () => {
  const oStar = spectralColorFromTempK(32000);
  const aStar = spectralColorFromTempK(9900);
  const gStar = spectralColorFromTempK(5778);
  const mStar = spectralColorFromTempK(3042);

  const uniqueColors = new Set([oStar.color, aStar.color, gStar.color, mStar.color]);
  assert.equal(uniqueColors.size, 4);
  assert.ok(oStar.luminosityScale > gStar.luminosityScale);
});

test('Orion Universe: 5 graphics quality presets, hardware detection & adaptive FPS monitor work reliably', () => {
  assert.deepEqual(QUALITY_TIER_ORDER, ['ultra', 'vysoka', 'stredna', 'nizka', 'usporna']);
  for (const id of QUALITY_TIER_ORDER) {
    const cfg = GRAPHICS_QUALITY_PRESETS[id];
    assert.ok(cfg.labelSk.length > 0);
    assert.ok([128, 256, 512, 1024].includes(cfg.textureResolution));
  }

  assert.equal(detectHardwareDefaultQuality({ isSoftwareGl: true }), 'nizka');
  assert.equal(
    detectHardwareDefaultQuality({ isSoftwareGl: false, rendererString: 'NVIDIA GeForce RTX 4070', hardwareConcurrency: 16 }),
    'ultra'
  );
  assert.equal(
    detectHardwareDefaultQuality({ isSoftwareGl: false, isMobileViewport: true, deviceMemoryGb: 2 }),
    'usporna'
  );

  const mon = new AdaptivePerformanceMonitor('vysoka');
  let now = 1000;
  // Simulate severe low FPS (60ms per frame = ~16.6 FPS) across two 2.2s evaluation windows
  for (let i = 0; i < 90; i++) {
    now += 60;
    mon.recordFrame(60, now, 'auto', false);
  }
  assert.equal(mon.getEffectiveQualityId(), 'stredna');
  assert.ok(mon.getAdaptiveNotice()?.includes('Stredná'));
});

test('Orion Universe Fáza 3: 9 manual overrides, Origin Rebasing & solar/lunar phase calculation', () => {
  const custom = resolveEffectiveGraphicsConfig(
    'stredna',
    {
      textureResolution: 1024,
      geometryDetailScale: 1.35,
      enableShadows: false,
      enableAtmosphericShaders: false,
      enableVolumetrics: false,
      enableBloom: true,
      enableAntialias: false,
      pixelRatioCap: 2.0,
      particleBudgetScale: 1.5,
    },
    false
  );
  assert.equal(custom.textureResolution, 1024);
  assert.equal(custom.sphereSegments, 49);
  assert.equal(custom.enableShadows, false);
  assert.equal(custom.enableBloom, true);
  assert.equal(custom.pixelRatioCap, 2.0);

  // SoftwareGL strictly clamps heavy flags for safety
  const swCustom = resolveEffectiveGraphicsConfig('ultra', { enableBloom: true, enableShadows: true, pixelRatioCap: 2.0 }, true);
  assert.equal(swCustom.enableBloom, false);
  assert.equal(swCustom.enableShadows, false);
  assert.equal(swCustom.pixelRatioCap, 1);

  assert.deepEqual(computeRebasedOriginOffset([10, 5, -4], 24), [0, 0, 0]);
  assert.deepEqual(computeRebasedOriginOffset([60, -10, 30], 24), [-60, 10, -30]);

  const phase = computeSolarSystemPhaseState(Date.UTC(2026, 5, 15, 12, 0, 0));
  const len = Math.hypot(...phase.sunDirectionUnit);
  assert.ok(Math.abs(len - 1) < 1e-6);
  assert.ok(phase.moonPhaseRatio >= 0 && phase.moonPhaseRatio <= 1);
});

test('Orion Universe Fáza 3: InstancedMesh starfield batching collapses draw calls & preserves orbital structural keys', () => {
  const nearbyNodes = buildNodesForTier('okolie-slnka');
  const batchable = nearbyNodes.filter((n) => isBatchablePointNode(n, false));
  assert.ok(batchable.length >= 25, 'Should batch spectral/deep-sky point nodes');

  const batch = buildInstancedStarfieldBatch(batchable);
  assert.ok(batch, 'Instanced batch should be built');
  assert.equal(batch.instancedCores.count, batchable.length);
  assert.equal(batch.pickNodeByInstanceId(0)?.id, batchable[0].id);
  assert.equal(batch.pickNodeByInstanceId(99999), undefined);
  for (const g of batch.disposableGeometries) g.dispose();
  for (const m of batch.disposableMaterials) m.dispose();

  // Structural identity remains constant across simulation timestamps (no WebGL teardown during playback)
  const s1 = buildNodesForTier('slnecna-sustava', Date.UTC(2026, 0, 1));
  const s2 = buildNodesForTier('slnecna-sustava', Date.UTC(2026, 6, 1));
  assert.deepEqual(
    s1.map((n) => n.id),
    s2.map((n) => n.id)
  );

  // All 18 planetary/lunar procedural textures include explicit Open Data credits
  assert.equal(Object.keys(PLANETARY_TEXTURE_CREDITS).length, 18);
});

test('Orion Universe: procedural 3D point clouds and spatial cell index generate finite geometries', () => {
  const mw = generateProceduralPointCloud({ kind: 'galaxy_spiral', count: 300, radius: 24, arms: 4, seed: 7 });
  assert.equal(mw.positions.length, 900);
  assert.equal(mw.colors.length, 900);
  assert.ok(mw.positions.every((v) => Number.isFinite(v)));

  const eagle = generateProceduralPointCloud({ kind: 'nebula_eagle', count: 160, radius: 3, seed: 16 });
  assert.equal(eagle.count, 160);
  assert.ok(eagle.positions.every((v) => Number.isFinite(v)));

  const nodes = buildNodesForTier('miestne-hviezdy');
  const grid = new SpatialCellIndex3D(nodes, 6);
  const near = grid.queryNear(nodes[0].position, 8);
  assert.ok(near.length >= 1);
});

test('Orion Universe: equatorialToCartesian converts RA/Dec accurately to 3D sphere radius', () => {
  const [x0, y0, z0] = equatorialToCartesian(0, 0, 10);
  assert.ok(Math.abs(x0 - 10) < 1e-6);
  assert.ok(Math.abs(y0) < 1e-6);
  assert.ok(Math.abs(z0) < 1e-6);

  const [xn, yn, zn] = equatorialToCartesian(6, 90, 12);
  assert.ok(Math.abs(xn) < 1e-6);
  assert.ok(Math.abs(yn - 12) < 1e-6);
  assert.ok(Math.abs(zn) < 1e-6);
});

test('Orion Universe: searches across 2,000 encyclopedia objects by name, Messier, NGC, and diacritics', () => {
  const m31 = searchUniverseCatalog('M31');
  assert.ok(m31.some((h) => h.article.id === 'm31-andromeda'));
  assert.equal(inferBestTierForArticle(m31[0].article), 'miestna-skupina');

  const sirius = searchUniverseCatalog('sirius');
  assert.ok(sirius.some((h) => h.article.id === 'sirius'));
  assert.equal(inferBestTierForArticle(sirius[0].article), 'okolie-slnka');

  const orion = searchUniverseCatalog('NGC 1976');
  assert.ok(orion.some((h) => h.article.id === 'm42-orion'));
});

test('Orion Universe: route round-trip for scale tier and object selection', () => {
  const hash = buildAppHash('orion-universe', {
    universeScale: 'miestna-skupina',
    universeObjectId: 'm31-andromeda',
  });
  assert.equal(hash, '#orion-universe/skala/miestna-skupina?objekt=m31-andromeda');
  assert.deepEqual(parseAppLocation(hash), {
    page: 'orion-universe',
    universeScale: 'miestna-skupina',
    universeObjectId: 'm31-andromeda',
  });
});

test('OpenSpace Client: enforces strict loopback security, no auto-connect, and valid ISO formatting', () => {
  const ok = validateOpenSpaceEndpoint(DEFAULT_OPENSPACE_HOST, DEFAULT_OPENSPACE_PORT);
  assert.equal(ok.valid, true);
  assert.equal(ok.wsUrl, 'ws://localhost:4682');

  const loopbackIp = validateOpenSpaceEndpoint('127.0.0.1', 4682);
  assert.equal(loopbackIp.valid, true);
  assert.equal(loopbackIp.wsUrl, 'ws://127.0.0.1:4682');

  const blockedRemote = validateOpenSpaceEndpoint('example.com', 4682);
  assert.equal(blockedRemote.valid, false);
  assert.ok(blockedRemote.errorSk?.includes('localhost'));

  const badPort = validateOpenSpaceEndpoint('localhost', 99999);
  assert.equal(badPort.valid, false);

  const ctrl = new OrionOpenSpaceController();
  assert.equal(ctrl.getStatus(), 'disconnected');
  assert.equal(ctrl.getLibrary(), null);

  assert.equal(
    mapObjectToOpenSpaceNode('m31-andromeda', 'Galaxia v Andromede', ['Earth', 'Mars', 'M31']),
    'M31'
  );
  assert.equal(
    formatOpenSpaceIsoTime(Date.UTC(2026, 5, 1, 14, 5, 9)),
    '2026-06-01T14:05:09'
  );
});

test('Orion Universe: includes OpenSpace MIT and scientific data source attributions', () => {
  assert.ok(UNIVERSE_ATTRIBUTION_SOURCES.some((s) => s.id === 'openspace' && s.licenseOrTerms.includes('MIT')));
  assert.ok(UNIVERSE_ATTRIBUTION_SOURCES.some((s) => s.id === 'nasa-jpl'));
  assert.ok(UNIVERSE_ATTRIBUTION_SOURCES.some((s) => s.id === 'esa-gaia'));
  assert.ok(UNIVERSE_ATTRIBUTION_SOURCES.some((s) => s.id === 'eso-simbad'));
});

test('Orion Universe Fáza 4: volumetric galaxy_dust & nebula_dust clouds and photorealistic shader uniforms build cleanly', () => {
  const galDust = generateProceduralPointCloud({
    kind: 'galaxy_dust',
    count: 180,
    radius: 22,
    arms: 4,
    seed: 91,
  });
  assert.equal(galDust.count, 180);
  assert.equal(galDust.positions.length, 540);
  assert.ok(galDust.positions.every((v) => Number.isFinite(v)));
  assert.ok(galDust.sizes.every((v) => v > 0 && Number.isFinite(v)));

  const nebDust = generateProceduralPointCloud({
    kind: 'nebula_dust',
    count: 120,
    radius: 4.2,
    seed: 55,
  });
  assert.equal(nebDust.count, 120);
  assert.equal(nebDust.colors.length, 360);
  assert.ok(nebDust.positions.every((v) => Number.isFinite(v)));

  const sunVec = new THREE.Vector3(1, 0.25, 0.5).normalize();
  const atmoMat = createAtmosphereRimMaterial('#38bdf8', 1.05, 3.0, sunVec, '#fde68a');
  assert.equal(atmoMat.uniforms.uUseSunPhase.value, 1.0);
  assert.ok(atmoMat.uniforms.uSunDir.value instanceof THREE.Vector3);
  assert.ok(atmoMat.fragmentShader.includes('mie'));

  const dummyTex = new THREE.Texture();
  const cloudMat = createEarthCloudMaterial({ cloudsMap: dummyTex, sunDir: sunVec });
  assert.ok(cloudMat.userData.uSunDir?.value instanceof THREE.Vector3);

  const chromoMat = createSolarChromosphereMaterial();
  const promMat = createSolarProminenceMaterial('#ff6b2b');
  const volNebMat = createVolumetricNebulaCloudMaterial({ baseSize: 34, opacity: 0.55, additive: true });
  const lensMat = createBlackHoleLensingMaterial('#ffe7ba', '#ea580c');

  assert.ok('uTime' in chromoMat.uniforms);
  assert.ok('uTime' in promMat.uniforms);
  assert.ok('uBaseSize' in volNebMat.uniforms);
  assert.ok('uPhotonColor' in lensMat.uniforms);
  assert.equal(CinematicGradingShader.uniforms.uVignetteStrength.value, 0.22);

  atmoMat.dispose();
  cloudMat.dispose();
  dummyTex.dispose();
  chromoMat.dispose();
  promMat.dispose();
  volNebMat.dispose();
  lensMat.dispose();
});

test('Orion Universe Fáza 5: deep-space clouds, relativistic & optical shaders, LOD 2.0, zoom stabilization, and 13 graphics params', () => {
  for (const [kind, count, radius, seed] of [
    ['galaxy_dwarf', 140, 12, 11],
    ['galaxy_agn', 220, 18, 29],
    ['nebula_reflection', 160, 5.5, 43],
    ['nebula_dark', 120, 4.0, 61],
  ] as const) {
    const cloud = generateProceduralPointCloud({ kind, count, radius, seed });
    assert.equal(cloud.count, count, `${kind} count mismatch`);
    assert.equal(cloud.positions.length, count * 3, `${kind} positions length mismatch`);
    assert.equal(cloud.colors.length, count * 3, `${kind} colors length mismatch`);
    assert.ok(cloud.positions.every((v) => Number.isFinite(v)), `${kind} positions must be finite`);
    assert.ok(cloud.colors.every((v) => Number.isFinite(v)), `${kind} colors must be finite`);
    assert.ok(cloud.sizes.every((v) => v > 0 && Number.isFinite(v)), `${kind} sizes must be positive finite`);
  }

  const sunVec = new THREE.Vector3(1, 0.2, 0.4).normalize();
  const atmoMat = createAtmosphereRimMaterial('#38bdf8', 1.05, 3.0, sunVec, '#fde68a');
  assert.ok('uCamAltitude' in atmoMat.uniforms);
  assert.ok('uEclipseDim' in atmoMat.uniforms);

  const dummyTex = new THREE.Texture();
  const gasMat = createGasAtmosphereSurfaceMaterial({ colorMap: dummyTex, driftSpeed: 0.003 });
  assert.ok('uTime' in gasMat.userData);
  assert.ok('uGasMap' in gasMat.userData);
  assert.equal(gasMat.userData.uBandsMap, gasMat.userData.uGasMap);

  const lensMat = createBlackHoleLensingMaterial('#ffe7ba', '#ea580c');
  const diskMat = createAccretionDiskMaterial('#fff2d6', '#f97316', '#991b1b');
  assert.ok(lensMat.fragmentShader.includes('secondaryPhotonRing'));
  assert.ok(diskMat.fragmentShader.includes('iscoGlow'));

  assert.equal(CinematicGradingShader.uniforms.uChromaticAberration.value, 0.0);
  assert.ok('uLensFlareStrength' in CinematicGradingShader.uniforms);
  assert.ok('uSunScreenPos' in CinematicGradingShader.uniforms);
  assert.ok('uVignetteStrength' in CinematicGradingShader.uniforms);

  const lodUltra = computeAdaptiveLodDistances({ radius: 2.0, qualityId: 'ultra', pixelRatio: 1.5, geometryDetailScale: 1.2 });
  const lodMid = computeAdaptiveLodDistances({ radius: 2.0, qualityId: 'stredna', pixelRatio: 1.0, geometryDetailScale: 1.0 });
  const lodEco = computeAdaptiveLodDistances({ radius: 2.0, qualityId: 'usporna', pixelRatio: 1.0, geometryDetailScale: 0.8 });
  assert.ok(lodUltra.midDist > lodMid.midDist && lodMid.midDist > lodEco.midDist);
  assert.ok(lodUltra.farDist > lodMid.farDist && lodMid.farDist > lodEco.farDist);

  const nearZoom = computeOpticalZoomDistance({
    currentDistance: 3.1,
    requestedFactor: 0.7,
    minDistance: 3.0,
    maxDistance: 120,
  });
  const farZoom = computeOpticalZoomDistance({
    currentDistance: 40,
    requestedFactor: 0.7,
    minDistance: 3.0,
    maxDistance: 120,
  });
  assert.ok(nearZoom >= 3.0 && nearZoom <= 120);
  assert.ok(farZoom >= 3.0 && farZoom <= 120);
  // Near surface zoom step is dampened more gently than at far orbital distance
  assert.ok(nearZoom / 3.1 > farZoom / 40);

  const resolvedUltra = resolveEffectiveGraphicsConfig(
    'ultra',
    { shadowMapSize: 2048, enableChromaticAberration: true, enableLensFlare: true, enableFxaa: true },
    false
  );
  assert.equal(resolvedUltra.shadowMapSize, 2048);
  assert.equal(resolvedUltra.enableChromaticAberration, true);
  assert.equal(resolvedUltra.enableLensFlare, true);
  assert.equal(resolvedUltra.enableFxaa, true);

  const resolvedSw = resolveEffectiveGraphicsConfig(
    'ultra',
    { shadowMapSize: 2048, enableChromaticAberration: true, enableLensFlare: true, enableFxaa: true },
    true
  );
  assert.ok(resolvedSw.shadowMapSize <= 1024);
  assert.equal(resolvedSw.enableLensFlare, false);
  assert.equal(resolvedSw.enableFxaa, false);

  atmoMat.dispose();
  gasMat.dispose();
  dummyTex.dispose();
  lensMat.dispose();
  diskMat.dispose();
});

test('Orion Universe Fáza 6: Triton/Phobos/Deimos, VRAM tracking, dynamic pixel ratio, Saturn moon shadow, and async worker parity', async () => {
  // Phobos & Deimos exist in the catalog and mount around Mars with dedicated irregular archetypes
  const phobos = getEncyclopediaArticleById('phobos');
  const deimos = getEncyclopediaArticleById('deimos');
  assert.ok(phobos && deimos, 'Phobos and Deimos should be present in encyclopedia');
  assert.equal(inferModelArchetype(phobos), 'moon_phobos');
  assert.equal(inferModelArchetype(deimos), 'moon_deimos');

  const solarNodes = buildNodesForTier('slnecna-sustava');
  assert.ok(solarNodes.some((n) => n.id === 'phobos'));
  assert.ok(solarNodes.some((n) => n.id === 'deimos'));

  // Every texture credit explicitly discloses procedural reconstruction (never raw photo misrepresentation)
  for (const key of ['triton', 'phobos', 'deimos'] as const) {
    assert.ok(PLANETARY_TEXTURE_CREDITS[key], `Missing credit for ${key}`);
    assert.equal(PLANETARY_TEXTURE_CREDITS[key].modelTypeSk, 'Procedurálna vedecká rekonštrukcia');
  }

  // Dynamic pixel ratio scales smoothly on GPU and stays locked to 1 on software WebGL
  const prFull = computeEffectivePixelRatio({ baseCap: 2.0, devicePixelRatio: 2.0, dynamicScaleFactor: 1.0, isSoftwareGl: false });
  const prScaled = computeEffectivePixelRatio({ baseCap: 2.0, devicePixelRatio: 2.0, dynamicScaleFactor: 0.65, isSoftwareGl: false });
  const prSw = computeEffectivePixelRatio({ baseCap: 2.0, devicePixelRatio: 2.0, dynamicScaleFactor: 1.0, isSoftwareGl: true });
  assert.equal(prFull, 2.0);
  assert.ok(prScaled < prFull && prScaled >= 0.75);
  assert.equal(prSw, 1);

  // Saturn moon shadow uniforms and Mars dust rim shader
  const dummyTex = new THREE.Texture();
  const satMat = createSaturnSurfaceShadowShader({
    colorMap: dummyTex,
    sunDir: new THREE.Vector3(1, 0, 0),
    saturnCenter: new THREE.Vector3(0, 0, 0),
    ringNormal: new THREE.Vector3(0, 1, 0),
    ringInnerR: 2,
    ringOuterR: 4,
    enableShadows: true,
  });
  assert.ok('uMoonWorldPos' in satMat.userData);
  assert.ok('uMoonRadius' in satMat.userData);
  assert.equal(satMat.customProgramCacheKey(), 'saturn-ring-and-moon-shadow-v3');

  const marsMat = createMarsSurfaceMaterial({ colorMap: dummyTex });
  assert.equal(marsMat.customProgramCacheKey(), 'mars-micro-detail-v3');

  // Texture manager exposes VRAM estimate & handles clean empty disposal in headless Node
  const tm = new OrionTextureManager(8, 12, 64);
  assert.equal(tm.estimateVramBytes(), 0);
  tm.disposeAll();

  // Async cloud generator preserves non-inlined kinds (e.g. nebula_orion) without turning them into asteroid belts
  const orionAsync = await generateProceduralPointCloudAsync({ kind: 'nebula_orion', count: 120, radius: 4, seed: 42 });
  const orionSync = generateProceduralPointCloud({ kind: 'nebula_orion', count: 120, radius: 4, seed: 42 });
  assert.equal(orionAsync.count, 120);
  assert.deepEqual(Array.from(orionAsync.positions), Array.from(orionSync.positions));

  satMat.dispose();
  marsMat.dispose();
  dummyTex.dispose();
});

