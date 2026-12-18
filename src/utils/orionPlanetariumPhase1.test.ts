import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeConstellationStickLines,
  computeSkyMapProjections,
  CONSTELLATION_ASTERISMS,
  SKY_OBSERVING_SITES,
} from './skyMapProjection';

test('Orion Planetarium Phase 1: observing sites, constellation asterisms, and sky projection work accurately', () => {
  assert.ok(SKY_OBSERVING_SITES.length >= 4);
  const arnutovce = SKY_OBSERVING_SITES.find((s) => s.id === 'arnutovce');
  assert.ok(arnutovce);
  assert.ok(Math.abs(arnutovce.latitude - 48.99) < 0.05);

  assert.ok(CONSTELLATION_ASTERISMS.length >= 5);
  const winterEvening = new Date(Date.UTC(2026, 0, 15, 20, 30, 0));

  const points = computeSkyMapProjections(winterEvening, 800, 800, 'all');
  assert.ok(points.length >= 50);

  for (const pt of points.slice(0, 25)) {
    assert.ok(Number.isFinite(pt.x) && pt.x >= 0 && pt.x <= 800);
    assert.ok(Number.isFinite(pt.y) && pt.y >= 0 && pt.y <= 800);
    assert.ok(Number.isFinite(pt.altitudeDeg));
    assert.ok(Number.isFinite(pt.azimuthDeg));
  }

  const lines = computeConstellationStickLines(winterEvening, 800, 800);
  assert.ok(lines.length > 0, 'Expected visible winter constellations such as Orion or Ursa Major');
  assert.ok(lines.some((l) => l.constellationId === 'orion' || l.constellationId === 'ursa-major'));
});
