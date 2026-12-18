import test from 'node:test';
import assert from 'node:assert/strict';
import { OBSERVING_SITES } from '../data/observingData';
import { computeAstronomicalSnapshot } from './astronomy';
import { computeObservingScores } from './observingScore';

// Night timestamp with Sun well below -18 deg and First Quarter Moon up
const WINTER_NIGHT_DATE = new Date('2026-12-04T21:00:00Z');
const WINTER_ASTRO = computeAstronomicalSnapshot(WINTER_NIGHT_DATE);

test('computes unavailable scores cleanly when weather telemetry is missing', () => {
  const report = computeObservingScores({
    weatherRaw: undefined,
    astroSnapshot: WINTER_ASTRO,
    site: OBSERVING_SITES[0],
    date: WINTER_NIGHT_DATE,
  });

  assert.equal(report.available, false);
  for (const item of report.orderedScores) {
    assert.equal(item.score, null);
    assert.equal(item.ratingSk, 'Nedostupné');
  }
});

test('scores clear dark calm night high and explains contributing factors', () => {
  const clearDarkAstro = {
    ...WINTER_ASTRO,
    sunPosition: { ...WINTER_ASTRO.sunPosition, altitudeDeg: -35 },
    moonPosition: { ...WINTER_ASTRO.moonPosition, altitudeDeg: 35 },
    moonPhase: { ...WINTER_ASTRO.moonPhase, illuminationPct: 45, phaseNameSk: 'Prvá štvrť' },
  };

  const report = computeObservingScores({
    weatherRaw: {
      tempC: 4.0,
      dewPointC: -2.0,
      cloudsPct: 5,
      precipProbPct: 0,
      precipMm: 0,
      humidityPct: 60,
      windMs: 1.8,
      windDirDeg: 180,
      pressureHpa: 1022,
      visibilityKm: 28,
    },
    astroSnapshot: clearDarkAstro,
    site: OBSERVING_SITES[2], // Dolný kraj
    date: WINTER_NIGHT_DATE,
  });

  assert.equal(report.available, true);
  assert.ok((report.scores.planets.score ?? 0) >= 85);
  assert.ok((report.scores.moon.score ?? 0) >= 85);
  assert.ok((report.scores.deepSky.score ?? 0) >= 70);
  assert.ok((report.scores.astrophotography.score ?? 0) >= 80);

  for (const card of report.orderedScores) {
    assert.ok(card.factors.length >= 4, `Expected factor explanations on ${card.id}`);
  }
});

test('penalizes rain, overcast sky, strong wind, and full Moon glare appropriately', () => {
  const fullMoonHighAstro = {
    ...WINTER_ASTRO,
    sunPosition: { ...WINTER_ASTRO.sunPosition, altitudeDeg: -30 },
    moonPosition: { ...WINTER_ASTRO.moonPosition, altitudeDeg: 45 },
    moonPhase: { ...WINTER_ASTRO.moonPhase, illuminationPct: 98, phaseNameSk: 'Spln' },
  };

  const stormy = computeObservingScores({
    weatherRaw: {
      tempC: 3.0,
      dewPointC: 2.5,
      cloudsPct: 92,
      precipProbPct: 85,
      precipMm: 2.4,
      humidityPct: 95,
      windMs: 9.5,
      windDirDeg: 270,
      pressureHpa: 995,
      visibilityKm: 4,
    },
    astroSnapshot: fullMoonHighAstro,
    site: OBSERVING_SITES[0],
  });

  for (const card of stormy.orderedScores) {
    assert.ok((card.score ?? 100) <= 20, `Stormy ${card.id} score should be <= 20, got ${card.score}`);
  }

  // Clear sky with bright full moon hurts DSO far more than Planets or Moon
  const clearFullMoon = computeObservingScores({
    weatherRaw: {
      tempC: 5.0,
      dewPointC: 0.0,
      cloudsPct: 5,
      precipProbPct: 0,
      precipMm: 0,
      humidityPct: 68,
      windMs: 2.0,
      windDirDeg: 180,
      pressureHpa: 1020,
      visibilityKm: 25,
    },
    astroSnapshot: fullMoonHighAstro,
    site: OBSERVING_SITES[0],
  });

  assert.ok((clearFullMoon.scores.planets.score ?? 0) > (clearFullMoon.scores.deepSky.score ?? 100));
});
