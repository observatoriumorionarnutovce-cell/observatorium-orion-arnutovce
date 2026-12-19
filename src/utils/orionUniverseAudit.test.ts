import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  PLANETS_3D_CATALOG,
  computeOrbitPoint3D,
} from './solarSystem3D';
import {
  UniverseNode3D,
  buildNodesForTier,
  equatorialToGalactic,
  galacticToGalactocentric3D,
  getEncyclopediaArticleById,
} from './orionUniverseData';
import {
  AUTHORITATIVE_REFERENCE_RECORDS,
  formatDistanceWithUnitsSk,
  formatMassDisplaySk,
  getAstronomicalReferenceRecord,
} from './orionUniverseReferenceCatalog';
import {
  auditTierNodes,
  cartesianToEquatorial,
  runAstronomicalUniverseAudit,
} from './orionUniverseAudit';
import { buildRealisticNodeModel } from './orionUniverseModels';
import { GRAPHICS_QUALITY_PRESETS } from './orionUniverseQuality';
import { OrionTextureManager } from './orionUniverseTextures';
import { formatParameterValueSk } from '../components/universe/OrionUniverseObjectPanel';

test('Phase 6: Keplerian elliptical solver preserves perihelion/aphelion invariants for planets', () => {
  const mercury = PLANETS_3D_CATALOG[0];
  assert.equal(mercury.id, 'merkur');
  assert.ok(mercury.eccentricity > 0.2);

  let minDist = Infinity;
  let maxDist = 0;
  for (let i = 0; i < 360; i++) {
    const angle = (i / 360) * Math.PI * 2;
    const p = computeOrbitPoint3D(
      mercury.orbitRadius3D,
      angle,
      mercury.inclinationDeg,
      mercury.eccentricity,
      mercury.argumentPerihelionDeg,
      mercury.longitudeAscendingNodeDeg
    );
    const d = Math.hypot(p.x, p.y, p.z);
    if (d < minDist) minDist = d;
    if (d > maxDist) maxDist = d;
  }

  const expectedPeri = mercury.orbitRadius3D * (1 - mercury.eccentricity);
  const expectedAp = mercury.orbitRadius3D * (1 + mercury.eccentricity);
  assert.ok(Math.abs(minDist - expectedPeri) < 0.03, `Perihelion mismatch: ${minDist} vs ${expectedPeri}`);
  assert.ok(Math.abs(maxDist - expectedAp) < 0.03, `Aphelion mismatch: ${maxDist} vs ${expectedAp}`);
});

test('Phase 6: IAU J2000 Equatorial -> Galactic transform accurately places NGP and Sgr A*', () => {
  // North Galactic Pole: RA = 12h 51m 26.28s (12.8573h), Dec = +27.12825 deg -> b = +90 deg
  const ngp = equatorialToGalactic(192.85948 / 15, 27.12825);
  assert.ok(ngp.bDeg > 89.95, `Expected b ≈ +90°, got ${ngp.bDeg}`);

  // Sagittarius A*: RA = 17.7611h, Dec = -29.0078 deg -> Galactic Center (l ≈ 359.94°, b ≈ -0.05°)
  const sgrGal = equatorialToGalactic(17.7611, -29.0078);
  assert.ok(sgrGal.lDeg > 359.5 || sgrGal.lDeg < 0.5, `Expected l near 0/360, got ${sgrGal.lDeg}`);
  assert.ok(Math.abs(sgrGal.bDeg) < 0.3, `Expected b near 0, got ${sgrGal.bDeg}`);

  // At heliocentric distance 26,670 ly, galactocentric position lands at Sgr A* origin [0,0,0]
  const pos3d = galacticToGalactocentric3D(17.7611, -29.0078, 26670);
  const errFromOrigin = Math.hypot(...pos3d);
  assert.ok(errFromOrigin < 0.15, `Expected Sgr A* near origin, got err=${errFromOrigin}`);
});

test('Phase 6: Planetary axial tilt aligns Saturn ring normal and spin geometry cleanly', () => {
  const solarNodes = buildNodesForTier('slnecna-sustava');
  const saturn = solarNodes.find((n) => n.id === 'saturn');
  assert.ok(saturn);
  const tm = new OrionTextureManager(4, 8, 64);
  const low = new THREE.SphereGeometry(1, 8, 6);
  const mid = new THREE.SphereGeometry(1, 12, 8);

  const built = buildRealisticNodeModel(saturn, {
    tierId: 'slnecna-sustava',
    isSelected: false,
    quality: GRAPHICS_QUALITY_PRESETS.nizka,
    dynamicScale: 1,
    texManager: tm,
    sunDir: new THREE.Vector3(1, 0, 0),
    earthWorldPos: new THREE.Vector3(0, 0, 0),
    sharedLowSphereGeo: low,
    sharedMidSphereGeo: mid,
    pixelRatio: 1,
    geometryDetailScale: 1,
  });

  const expectedNormal = new THREE.Vector3(0, 1, 0)
    .applyEuler(new THREE.Euler(0, 0, (-26.73 * Math.PI) / 180))
    .normalize();
  assert.ok(built.saturnRingNormal, 'Saturn should compute saturnRingNormal');
  assert.ok(
    built.saturnRingNormal.distanceTo(expectedNormal) < 1e-4,
    'Saturn ring normal should match true 26.73° planetary axial tilt'
  );

  for (const g of built.disposableGeometries) g.dispose();
  for (const m of built.disposableMaterials) m.dispose();
  low.dispose();
  mid.dispose();
  tm.disposeAll();
});

test('Phase 6: Reference catalog preserves provenance, uncertainty, and parameter unit formatting', () => {
  assert.ok(AUTHORITATIVE_REFERENCE_RECORDS.earth.provenance.source === 'NASA JPL Horizons');
  assert.ok(AUTHORITATIVE_REFERENCE_RECORDS['proxima-centauri'].provenance.source === 'ESA Gaia DR3');
  assert.ok(AUTHORITATIVE_REFERENCE_RECORDS['m31-andromeda'].provenance.source === 'NED (NASA/IPAC)');
  assert.ok(AUTHORITATIVE_REFERENCE_RECORDS['exo-trappist-1e'].provenance.source === 'NASA Exoplanet Archive');

  const kepler186f = AUTHORITATIVE_REFERENCE_RECORDS['kepler-186f'];
  assert.ok(kepler186f.uncertainFields?.includes('massKg'));
  assert.equal(formatMassDisplaySk(kepler186f), 'Nepotvrdené / nepublikované');

  const saturnDist = formatDistanceWithUnitsSk(AUTHORITATIVE_REFERENCE_RECORDS.saturn);
  assert.ok(saturnDist.includes('AU') && saturnDist.includes('mil. km'));

  const art = getEncyclopediaArticleById('m42-orion');
  const m42Rec = getAstronomicalReferenceRecord('m42-orion', art);
  assert.ok(m42Rec?.provenance.epoch === 'J2000.0');

  // Duplicate unit sanitizer
  assert.equal(formatParameterValueSk('+8.40 mag', 'mag'), '+8.40 mag');
  assert.equal(formatParameterValueSk('30 000 000 K', 'K'), '30 000 000 K');
  assert.equal(formatParameterValueSk('6 779', 'km (0,533 R⊕)'), '6 779 km (0,533 R⊕)');
});

test('Phase 6: Automated astronomical universe audit passes across all 10 tiers & 2,000 catalog items', () => {
  const report = runAstronomicalUniverseAudit({ simTimeMs: Date.UTC(2026, 11, 19, 12, 0, 0) });
  assert.ok(report.checkedUniverseNodes >= 500);
  assert.equal(report.checkedEncyclopediaObjects, 2000);
  assert.ok(report.totalChecksExecuted > 20000);
  assert.equal(report.errorCount, 0, `Expected 0 errors, got: ${JSON.stringify(report.issues.filter((i) => i.severity === 'error'))}`);
  assert.equal(report.overlapCount, 0);
  assert.equal(report.zeroCoordCelestialCount, 0);
  assert.equal(report.auditPassed, true);
  assert.ok(report.verifiedFixCount >= 5);
});

test('Phase 6: Audit module detects synthetic orbital deviations, ring collisions, and wrong coordinates', () => {
  const solar = buildNodesForTier('slnecna-sustava', Date.UTC(2026, 11, 19));
  const corruptedSolar = solar.map((n): UniverseNode3D => {
    if (n.id === 'mars') {
      return { ...n, position: [n.position[0] + 3.5, n.position[1], n.position[2]] };
    }
    if (n.id === 'moon-enceladus') {
      const sat = solar.find((s) => s.id === 'saturn')!;
      return { ...n, position: [sat.position[0] + 2.1, sat.position[1], sat.position[2]] };
    }
    return n;
  });

  const solarAudit = auditTierNodes('slnecna-sustava', corruptedSolar, Date.UTC(2026, 11, 19));
  assert.ok(solarAudit.issues.some((i) => i.id === 'orbit-pos-mars'));
  assert.ok(solarAudit.issues.some((i) => i.id === 'moon-ring-moon-enceladus'));

  const nearby = buildNodesForTier('okolie-slnka');
  const sirius = nearby.find((n) => n.id === 'sirius')!;
  const invSirius = cartesianToEquatorial(sirius.position);
  assert.ok(Math.abs(invSirius.decDeg - (sirius.decDeg ?? 0)) < 0.5);

  const corruptedNearby = nearby.map((n): UniverseNode3D =>
    n.id === 'sirius' ? { ...n, position: [-n.position[0], -n.position[1], -n.position[2]] } : n
  );
  const nearbyAudit = auditTierNodes('okolie-slnka', corruptedNearby);
  assert.ok(nearbyAudit.issues.some((i) => i.id === 'icrs-dir-okolie-slnka-sirius'));
});
