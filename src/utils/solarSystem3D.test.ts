import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLANETS_3D_CATALOG,
  J2000_UTC_MS,
  computeInitialMeanLongitudeRad,
  computeOrbitPoint3D,
  computeOverviewCameraPreset,
  computePlanetFocusPreset,
} from './solarSystem3D';

test('PLANETS_3D_CATALOG contains all 8 solar system planets in outward order', () => {
  assert.equal(PLANETS_3D_CATALOG.length, 8);
  assert.equal(PLANETS_3D_CATALOG[0].id, 'merkur');
  assert.equal(PLANETS_3D_CATALOG[2].id, 'zem');
  assert.equal(PLANETS_3D_CATALOG[2].hasMoon, true);
  assert.equal(PLANETS_3D_CATALOG[5].id, 'saturn');
  assert.equal(PLANETS_3D_CATALOG[5].hasRings, true);
  assert.equal(PLANETS_3D_CATALOG[7].id, 'neptun');

  for (let i = 1; i < PLANETS_3D_CATALOG.length; i++) {
    assert.ok(
      PLANETS_3D_CATALOG[i].orbitRadius3D > PLANETS_3D_CATALOG[i - 1].orbitRadius3D,
      `Orbit radius should increase outward at index ${i}`
    );
  }
});

test('computeInitialMeanLongitudeRad returns deterministic radian value in [0, 2pi)', () => {
  const atJ2000 = computeInitialMeanLongitudeRad(365.256, 100.46, J2000_UTC_MS);
  const expectedAtJ2000 = (100.46 * Math.PI) / 180;
  assert.ok(Math.abs(atJ2000 - expectedAtJ2000) < 1e-6);

  const halfYearLater = computeInitialMeanLongitudeRad(
    365.256,
    100.46,
    J2000_UTC_MS + 182.628 * 86_400_000
  );
  assert.ok(halfYearLater >= 0 && halfYearLater < Math.PI * 2);
});

test('computeOrbitPoint3D maintains orbital radius distance from Sun origin', () => {
  const pt = computeOrbitPoint3D(10, Math.PI / 3, 2.5);
  const dist = Math.hypot(pt.x, pt.y, pt.z);
  assert.ok(Math.abs(dist - 10) < 1e-6);
});

test('camera presets position overview closer for inner planets and offset around focused planet', () => {
  const full = computeOverviewCameraPreset(false);
  const inner = computeOverviewCameraPreset(true);
  assert.ok(inner.position.z < full.position.z);
  assert.ok(inner.position.y < full.position.y);

  const saturnPos = computeOrbitPoint3D(23.6, 0.8, 2.49);
  const focus = computePlanetFocusPreset(saturnPos, 1.22);
  assert.deepEqual(focus.target, saturnPos);
  const camDist = Math.hypot(
    focus.position.x - focus.target.x,
    focus.position.y - focus.target.y,
    focus.position.z - focus.target.z
  );
  assert.ok(camDist >= 4.5);
});
