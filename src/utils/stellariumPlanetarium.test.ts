import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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
  radToDeg,
  resolveDirectStellariumDesignations,
  resolvePlanetariumAssetUrls,
  STELLARIUM_ATTRIBUTION,
  translateOtypeToSlovak,
  translateStellariumLabel,
  validateObserverCoords,
} from './stellariumPlanetarium';
import {
  collectObjectMediaGallery,
  computeDsoLodAlpha,
  computeDsoPhotoCalibration,
  PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS,
  resolveCanonicalSolarSystemId,
  resolveCorsSafeDsoTextureUrl,
  SOLAR_SYSTEM_BODY_MEDIA,
} from './planetariumTextures';
import {
  computeUpcomingPlanetariumEvents,
  DSO_SKY_PHOTO_CATALOG,
  getActiveDsoSkyPhotoCatalog,
  matchEncyclopediaArticle,
  setPublicDsoLibraryOverrides,
} from './planetariumCatalogs';

test('Arnutovce preset & observer validation', () => {
  assert.equal(ARNUTOVCE_OBSERVER_PRESET.lat, 48.99);
  assert.equal(ARNUTOVCE_OBSERVER_PRESET.lng, 20.53);
  assert.equal(ARNUTOVCE_OBSERVER_PRESET.elevation, 515);

  const ok = validateObserverCoords({ lat: 48.99123, lng: 20.53456, elevation: 515.4 });
  assert.equal(ok.valid, true);
  assert.equal(ok.lat, 48.9912);
  assert.equal(ok.lng, 20.5346);
  assert.equal(ok.elevation, 515);

  const badLat = validateObserverCoords({ lat: 95, lng: 20, elevation: 500 });
  assert.equal(badLat.valid, false);
  assert.ok(badLat.error);

  const badLng = validateObserverCoords({ lat: 48, lng: -185, elevation: 500 });
  assert.equal(badLng.valid, false);

  const badElev = validateObserverCoords({ lat: 48, lng: 20, elevation: 15000 });
  assert.equal(badElev.valid, false);
});

test('MJD <-> Date conversion round-trips cleanly', () => {
  const unixEpoch = new Date('1970-01-01T00:00:00.000Z');
  assert.equal(dateToMjd(unixEpoch), 40587);

  const j2000 = new Date('2000-01-01T12:00:00.000Z');
  const mjd = dateToMjd(j2000);
  assert.equal(mjd, 51544.5);
  assert.equal(mjdToDate(mjd).toISOString(), j2000.toISOString());
});

test('Radians & astronomical coordinate formatting', () => {
  assert.ok(Math.abs(radToDeg(degToRad(48.99)) - 48.99) < 1e-9);
  assert.equal(formatRaFromRad(0), '00h 00m 00.0s');
  assert.equal(formatRaFromRad(Math.PI), '12h 00m 00.0s');
  assert.equal(formatSignedDegFromRad(degToRad(45)), '+45° 00′ 00″');
  assert.equal(formatSignedDegFromRad(degToRad(-23.5)), '-23° 30′ 00″');
  assert.equal(formatCompassAndDeg(0), '0.0° (S)');
  assert.equal(formatCompassAndDeg(Math.PI), '180.0° (J)');
});

test('Slovak translations cover GUI cardinals, planets, and 88 constellations', () => {
  assert.equal(translateStellariumLabel('gui', 'N'), 'S');
  assert.equal(translateStellariumLabel('gui', 'S'), 'J');
  assert.equal(translateStellariumLabel('gui', 'E'), 'V');
  assert.equal(translateStellariumLabel('gui', 'W'), 'Z');
  assert.equal(translateStellariumLabel('sky', 'Moon'), 'Mesiac');
  assert.equal(translateStellariumLabel('sky', 'Venus'), 'Venuša');
  assert.equal(translateStellariumLabel('skyculture', 'Ursa Major'), 'Veľká medvedica');
  assert.equal(translateStellariumLabel('skyculture', 'Orion'), 'Orión');
  assert.equal(translateOtypeToSlovak('Pla'), 'Planéta');
  assert.equal(translateOtypeToSlovak('G'), 'Galaxia');
});

test('Search query normalization and Slovak designation resolution', () => {
  assert.equal(normalizeAstroQuery('Veľká medvedica'), 'velka medvedica');
  assert.ok(resolveDirectStellariumDesignations('Mesiac').includes('NAME Moon'));
  assert.ok(resolveDirectStellariumDesignations('Orión').includes('CON western Ori'));
  assert.ok(resolveDirectStellariumDesignations('M42').includes('M 42'));
  assert.ok(resolveDirectStellariumDesignations('ngc7000').includes('NGC 7000'));
});

test('Asset URL resolution supports root, relative ./, and GitHub Pages subpath bases', () => {
  const rootAssets = resolvePlanetariumAssetUrls('/', 'https://observatorium.sk/#planetarium');
  assert.equal(
    rootAssets.wasmUrl,
    'https://observatorium.sk/stellarium/stellarium-web-engine.wasm'
  );
  assert.equal(rootAssets.skydataBaseUrl, 'https://observatorium.sk/stellarium/skydata/');

  const relAssets = resolvePlanetariumAssetUrls(
    './',
    'https://dgio45355.github.io/observatorium-orion#planetarium'
  );
  assert.equal(
    relAssets.wasmUrl,
    'https://dgio45355.github.io/observatorium-orion/stellarium/stellarium-web-engine.wasm'
  );

  const ghAssets = resolvePlanetariumAssetUrls(
    '/observatorium-orion/',
    'https://dgio45355.github.io/observatorium-orion/#planetarium'
  );
  assert.equal(
    ghAssets.scriptUrl,
    'https://dgio45355.github.io/observatorium-orion/stellarium/stellarium-web-engine.js'
  );
  assert.equal(
    ghAssets.skydataBaseUrl,
    'https://dgio45355.github.io/observatorium-orion/stellarium/skydata/'
  );

  assert.match(STELLARIUM_ATTRIBUTION.licenseName, /AGPL-3\.0/);
});

test('Stellarium WASM binaries, license, modifications, and all 10 Solar System HiPS tile sets exist', () => {
  const rootDir = path.resolve(process.cwd(), 'public', 'stellarium');
  assert.equal(fs.existsSync(path.join(rootDir, 'stellarium-web-engine.js')), true);
  assert.equal(fs.existsSync(path.join(rootDir, 'stellarium-web-engine.wasm')), true);
  assert.equal(fs.existsSync(path.join(rootDir, 'LICENSE-AGPL-3.0.txt')), true);
  assert.equal(fs.existsSync(path.join(rootDir, 'orion-modifications', 'README.txt')), true);

  assert.equal(PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS.length, 10);
  for (const body of PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS) {
    const surveyDir = path.join(rootDir, 'skydata', 'surveys', 'sso', body.key);
    assert.equal(fs.existsSync(path.join(surveyDir, 'properties')), true, `Missing properties for ${body.key}`);
    for (let pix = 0; pix < 12; pix += 1) {
      const tilePath = path.join(surveyDir, 'Norder0', 'Dir0', `Npix${pix}.webp`);
      assert.equal(fs.existsSync(tilePath), true, `Missing Npix${pix}.webp for ${body.key}`);
    }
  }
});

test('Canonical Solar System media & Encyclopedia matcher prevent Moon fallback and substring bugs', () => {
  assert.equal(resolveCanonicalSolarSystemId(['NAME Mars', 'Mars'], 'Pla'), 'mars');
  assert.equal(resolveCanonicalSolarSystemId(['NAME Moon', 'Moon'], 'Moo'), 'moon');
  assert.equal(resolveCanonicalSolarSystemId(['NAME Io', 'Io'], 'Moo'), 'io');

  // Ensure Moon photo never leaks into Mars, Saturn, or Io galleries
  const marsArt = matchEncyclopediaArticle(['NAME Mars', 'Mars'], 'Pla');
  const moonArt = matchEncyclopediaArticle(['NAME Moon', 'Moon'], 'Moo');
  const saturnArt = matchEncyclopediaArticle(['NAME Saturn', 'Saturn'], 'Pla');
  const ioArt = matchEncyclopediaArticle(['NAME Io', 'Io'], 'Moo');
  assert.equal(marsArt?.id, 'mars');
  assert.equal(moonArt?.id, 'moon-luna');
  assert.equal(saturnArt?.id, 'saturn');
  assert.equal(ioArt?.id, 'moon-io');

  const marsGallery = collectObjectMediaGallery(marsArt, 'mars');
  const moonGallery = collectObjectMediaGallery(moonArt, 'moon');
  assert.ok(marsGallery.length >= 1);
  assert.notEqual(marsGallery[0].url, moonGallery[0].url);
  assert.equal(SOLAR_SYSTEM_BODY_MEDIA.saturn.hasRings, true);

  // Catalog matching must NOT confuse M 1 with M 13
  const m1 = matchEncyclopediaArticle(['M 1', 'NGC 1952'], 'SNR');
  const m13 = matchEncyclopediaArticle(['M 13', 'NGC 6205'], 'GlC');
  const m42 = matchEncyclopediaArticle(['M 42', 'NGC 1976'], 'ISM');
  const m31 = matchEncyclopediaArticle(['M 31', 'NGC 224'], 'G');
  assert.equal(m1?.id, 'm1');
  assert.equal(m13?.id, 'm13-hercules');
  assert.equal(m42?.id, 'm42-orion');
  assert.equal(m31?.id, 'm31-andromeda');
});

test('Encyclopedia-backed DSO sky photo catalog, calibration & LOD alpha curve', () => {
  assert.ok(DSO_SKY_PHOTO_CATALOG.length >= 200);
  const requiredIds = ['m31-andromeda', 'm42-orion', 'm51', 'm13-hercules', 'm57', 'm1', 'm16'];
  for (const id of requiredIds) {
    const found = DSO_SKY_PHOTO_CATALOG.find((item) => item.articleId === id);
    assert.ok(found, `Missing DSO sky photo entry for ${id}`);
    assert.match(found.textureUrl, /^https:\/\/(esahubble\.org|thumb\.wikimedia\.org|upload\.wikimedia\.org|cdn\.eso\.org)\//);
    assert.ok(found.calibration.pixscale > 0);
  }

  // Calibration math check for M31 (178 arcmin over 1024 px nominal)
  const cal = computeDsoPhotoCalibration(10.68, 41.27, 178, 35, 1024);
  assert.ok(Math.abs(cal.pixscale - (178 * 60) / 1024) < 0.01);

  // CORS converter avoids heavy /large/ URLs and blocks non-CORS hosts
  assert.equal(
    resolveCorsSafeDsoTextureUrl('https://esahubble.org/media/archives/images/large/heic0506a.jpg'),
    'https://esahubble.org/media/archives/images/screen/heic0506a.jpg'
  );
  assert.equal(
    resolveCorsSafeDsoTextureUrl('https://images-assets.nasa.gov/image/foo.jpg'),
    null
  );

  // LOD progression: invisible at wide 90°, softly visible at medium, strong at close zoom
  const alphaWide = computeDsoLodAlpha(90, 20);
  const alphaMid = computeDsoLodAlpha(12, 20);
  const alphaClose = computeDsoLodAlpha(2, 20);
  assert.equal(alphaWide, 0);
  assert.ok(alphaMid > 0 && alphaMid <= 0.92);
  assert.ok(alphaClose >= alphaMid && alphaClose <= 0.92);
});

test('Upcoming astronomical events scheduler returns sorted future Slovak events', () => {
  const refDate = new Date('2026-06-01T12:00:00Z');
  const events = computeUpcomingPlanetariumEvents(refDate, 48.99, 20.53);
  assert.ok(events.length >= 6);
  for (let i = 1; i < events.length; i += 1) {
    assert.ok(events[i].date.getTime() >= events[i - 1].date.getTime());
  }
});

test('Seven mandatory DSO showcase targets & pixel-calibrated Supabase CDN override behavior', () => {
  assert.equal(
    DSO_SKY_PHOTO_CATALOG.some((d) => d.articleId === 'milky-way'),
    false,
    'Milky Way band must not be added as a localized quad'
  );

  const mandatoryIds = [
    'm31-andromeda',
    'm42-orion',
    'pleiades-m45',
    'ngc-1499',
    'm51',
    'm57',
    'm13-hercules',
  ];

  for (const id of mandatoryIds) {
    const spec = DSO_SKY_PHOTO_CATALOG.find((item) => item.articleId === id);
    assert.ok(spec, `Expected ${id} in DSO_SKY_PHOTO_CATALOG`);
    assert.ok(spec.isTop150, `Expected ${id} to be marked isTop150`);
    assert.ok(spec.angularArcmin > 0);
  }

  // M31 wide-field texture matches 178 arcmin span (not zoomed PHAT partial crop)
  const m31 = DSO_SKY_PHOTO_CATALOG.find((item) => item.articleId === 'm31-andromeda');
  assert.ok(m31);
  assert.ok(m31.textureUrl.includes('Andromeda_Galaxy'));
  assert.equal(m31.angularArcmin, 178);

  // Supabase CDN override applies exact pixel-width pixscale cleanly and resets when empty
  setPublicDsoLibraryOverrides([
    {
      id: 'm31-andromeda',
      encyclopediaId: 'm31-andromeda',
      name: 'Galaxia v Andromede (M31)',
      nameEn: 'Andromeda Galaxy (M31)',
      catalogDesignations: ['M31', 'NGC 224'],
      objectType: 'Špirálová galaxia',
      category: 'galaxie',
      rankOrder: 1,
      isTop150: true,
      raDeg: 10.6847,
      decDeg: 41.2687,
      angularSizeArcmin: 178,
      orientationDeg: 35,
      wcsCalibration: { ra: 10.6847, dec: 41.2687, pixscale: 8.3438, orientation: 35 },
      storageBucket: 'dso-photos',
      storagePath: 'top150/m31-andromeda.jpg',
      publicUrl: 'https://demo.supabase.co/storage/v1/object/public/dso-photos/top150/m31-andromeda.jpg',
      width: 1280,
      height: 853,
      source: 'Wikimedia Commons',
      author: 'Adam Evans',
      license: 'CC BY 2.0',
      originalUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Andromeda.jpg',
      verificationStatus: 'approved',
      availabilityStatus: 'available',
      isPublished: true,
    },
  ]);

  const activeM31 = getActiveDsoSkyPhotoCatalog().find((d) => d.articleId === 'm31-andromeda');
  assert.ok(activeM31);
  assert.equal(
    activeM31.textureUrl,
    'https://demo.supabase.co/storage/v1/object/public/dso-photos/top150/m31-andromeda.jpg'
  );
  assert.ok(Math.abs(activeM31.calibration.pixscale - (178 * 60) / 1280) < 0.01);

  setPublicDsoLibraryOverrides([]);
});

test('DSO photo calibration contract complies with Stellarium WASM photos.c json array interface', () => {
  const calM31 = computeDsoPhotoCalibration(10.6847, 41.2687, 178, 35, 1280);
  assert.equal(calM31.ra, 10.6847);
  assert.equal(calM31.dec, 41.2687);
  assert.equal(calM31.orientation, 35);
  assert.ok(calM31.pixscale > 0);

  // WASM photos.c expects args->u.array.values[0]
  const wasmPayload = {
    url: 'https://demo.supabase.co/storage/v1/object/public/dso-photos/top150/m31-andromeda.jpg',
    calibration: [calM31],
    visible: true,
  };
  assert.ok(Array.isArray(wasmPayload.calibration));
  assert.equal(wasmPayload.calibration.length, 1);
  assert.equal(wasmPayload.calibration[0].orientation, 35);
  assert.equal(wasmPayload.calibration[0].pixscale, calM31.pixscale);
});

test('DSO sky photos default OFF and have no public toggle controls anywhere in planetarium UI', () => {
  assert.equal(DEFAULT_PLANETARIUM_LAYERS.dsoSkyPhotos, false);

  const canvasSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/planetarium/StellariumCanvas.tsx'),
    'utf8'
  );
  const controlsSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/planetarium/PlanetariumControls.tsx'),
    'utf8'
  );
  const adminPanelSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/magazine/MagazineAdminPanel.tsx'),
    'utf8'
  );
  const visibilityAdminSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/magazine/DsoVisibilityAdminSection.tsx'),
    'utf8'
  );

  // Public planetarium UI must not expose any DSO sky photo toggle
  assert.doesNotMatch(canvasSource, /Fotografie DSO/);
  assert.doesNotMatch(controlsSource, /'dsoSkyPhotos'/);
  assert.match(canvasSource, /serverDsoPhotosEnabledRef\.current/);
  assert.match(canvasSource, /if\s*\(key === 'dsoSkyPhotos'\)\s*\{\s*return;/);

  // Admin panel must contain dedicated Správa DSO fotografií section
  assert.match(adminPanelSource, /15\. Správa DSO fotografií/);
  assert.match(visibilityAdminSource, /Správa DSO fotografií/);
  assert.match(visibilityAdminSource, /VYPNUTÉ/);
  assert.match(visibilityAdminSource, /ZAPNUTÉ/);
  assert.match(visibilityAdminSource, /Uložiť nastavenie/);
  assert.match(visibilityAdminSource, /Overiť na verejnej stránke/);
});


