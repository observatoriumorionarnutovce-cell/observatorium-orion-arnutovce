import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARNUTOVCE_COORDS,
  computeEquatorialToHorizontal,
} from './astronomy';
import {
  computeSeeingModel,
  computeTransparencyModel,
  parseDailyForecast,
} from './weather';
import {
  recommendSkyObjects,
} from './skyRecommender';
import {
  generateEveningPlan,
  getAstronomicalAlerts,
} from './skyPlanner';
import {
  loadSkyQualityHistory,
  recordCurrentWeatherSession,
  getInitialObservatoryHistory,
} from './skyHistory';
import { DEFAULT_WEATHER } from '../data/observatoryData';

test('computeEquatorialToHorizontal converts RA/Dec to realistic topocentric Alt/Az in Arnutovce', () => {
  // Polar star Polaris: Dec ~ +89.3° -> in Arnutovce (lat 48.99° N), altitude should be close to 49°
  const now = new Date(Date.UTC(2026, 2, 21, 21, 0, 0)); // 21:00 UTC
  const polaris = computeEquatorialToHorizontal(
    2.53, // RA ~2h 31m
    89.26, // Dec ~89.26°
    now,
    ARNUTOVCE_COORDS.latitude,
    ARNUTOVCE_COORDS.longitude
  );

  assert.ok(polaris.altitudeDeg > 47 && polaris.altitudeDeg < 51, `Polaris alt expected ~49°, got ${polaris.altitudeDeg}`);
  assert.ok(polaris.azimuthDeg >= 0 && polaris.azimuthDeg < 360, `Azimuth should be 0..360, got ${polaris.azimuthDeg}`);
  assert.equal(typeof polaris.compassSk, 'string');
});

test('computeSeeingModel returns realistic Pickering 1..10 and FWHM', () => {
  // Calm, cool, dry mountain night: low wind, moderate humidity, clear sky, no rain
  const calmNight = computeSeeingModel(1.2, 45, 0, 0);

  assert.ok(calmNight.pickeringScale >= 7 && calmNight.pickeringScale <= 10, `Calm night pickering should be high, got ${calmNight.pickeringScale}`);
  assert.ok(calmNight.fwhmArcsec <= 2.0, `Calm night FWHM should be sharp, got ${calmNight.fwhmArcsec}`);
  assert.ok(calmNight.ratingSk.length > 0);

  // Stormy, turbulent night with high wind and rain
  const stormyNight = computeSeeingModel(12.0, 95, 90, 4.5);

  assert.ok(stormyNight.pickeringScale <= 3, `Stormy night pickering should be low, got ${stormyNight.pickeringScale}`);
  assert.ok(stormyNight.fwhmArcsec >= 2.5, `Stormy night FWHM should be degraded, got ${stormyNight.fwhmArcsec}`);
});

test('computeTransparencyModel evaluates aerosol and cloud extinction', () => {
  const crystalClear = computeTransparencyModel(45, 40, 0);
  assert.equal(crystalClear.ratingSk, 'Vynikajúca priehľadnosť');
  assert.ok(crystalClear.visibilityKm >= 40);

  const foggy = computeTransparencyModel(4, 96, 90);
  assert.equal(foggy.ratingSk, 'Znížená priehľadnosť');
  assert.ok(foggy.visibilityKm < 10);
});

test('parseDailyForecast parses Open-Meteo 7-day daily data and scores each night', () => {
  const mockDailyJson = {
    time: [
      '2026-03-21',
      '2026-03-22',
      '2026-03-23',
      '2026-03-24',
      '2026-03-25',
      '2026-03-26',
      '2026-03-27',
    ],
    temperature_2m_max: [12, 14, 15, 13, 11, 10, 12],
    temperature_2m_min: [1, 2, 3, 0, -1, 1, 2],
    precipitation_sum: [0, 0, 1.2, 0, 0, 4.5, 0],
    precipitation_probability_max: [5, 10, 65, 15, 10, 80, 5],
    wind_speed_10m_max: [10, 12, 25, 14, 8, 30, 9],
    wind_direction_10m_dominant: [180, 200, 310, 270, 90, 330, 160],
  };

  const parsed = parseDailyForecast(mockDailyJson, undefined, new Date(Date.UTC(2026, 2, 21, 12, 0, 0)));
  assert.equal(parsed.length, 7);

  parsed.forEach((day, idx) => {
    assert.equal(day.dateYmd, mockDailyJson.time[idx]);
    assert.ok(day.nightScore >= 0 && day.nightScore <= 100, `Night score must be 0-100, got ${day.nightScore}`);
    assert.ok(day.moonIllumPct >= 0 && day.moonIllumPct <= 100);
    assert.ok(day.moonPhaseNameSk.length > 0);
    assert.ok(day.nightRatingSk.length > 0);
  });
});

test('recommendSkyObjects filters 2 000 encyclopedia objects by altitude and criteria', () => {
  const testDate = new Date(Date.UTC(2026, 2, 21, 20, 0, 0)); // Spring evening 20:00 UTC (21:00 CET)

  // Recommend with default options
  const recommendations = recommendSkyObjects({
    date: testDate,
    category: 'all',
    instrument: 'all',
    minAltitudeDeg: 15,
    maxResults: 12,
  });

  assert.ok(recommendations.length > 0, 'Should find visible objects from 2 000 catalog');
  assert.ok(recommendations.length <= 12);

  // All returned objects should be above the min altitude
  for (const item of recommendations) {
    assert.ok(item.altitudeDeg >= 15, `Item ${item.article.id} altitude ${item.altitudeDeg}° < 15°`);
    assert.ok(item.suitabilityScore >= 0 && item.suitabilityScore <= 100);
    assert.ok(item.eyepieceTipSk.length > 0);
    assert.ok(item.recommendationReasonSk.length > 0);
  }

  // Test filtering for Bresser 130
  const bresserRecs = recommendSkyObjects({
    date: testDate,
    category: 'all',
    instrument: 'bresser_130',
    minAltitudeDeg: 18,
    maxResults: 8,
  });
  assert.ok(bresserRecs.length > 0);
  bresserRecs.forEach((r) => {
    assert.ok(r.altitudeDeg >= 18);
    if (r.article.apparentMag != null) {
      assert.ok(r.article.apparentMag <= 14.5, `Object ${r.article.name.sk} mag too faint for 130mm`);
    }
  });

  // Test category filter for galaxies
  const galaxyRecs = recommendSkyObjects({
    date: testDate,
    category: 'galaxies',
    instrument: 'all',
    minAltitudeDeg: 10,
    maxResults: 10,
  });
  galaxyRecs.forEach((r) => {
    assert.equal(r.article.category, 'galaxie');
  });
});

test('generateEveningPlan generates 5 logical time phases for tonight', () => {
  const plan = generateEveningPlan({
    theme: 'all',
    weather: DEFAULT_WEATHER,
    date: new Date(Date.UTC(2026, 2, 21, 16, 0, 0)),
  });

  assert.ok(plan.steps.length >= 4, `Expected at least 4 plan steps, got ${plan.steps.length}`);
  assert.ok(plan.themeLabelSk.length > 0);
  assert.ok(plan.printableText.length > 0);

  // Phase titles should cover sequential evening progression
  const titles = plan.steps.map((s) => s.titleSk);
  assert.ok(titles.some((t) => t.includes('Temperácia') || t.includes('Príprava') || t.includes('Vynesenie')));
  assert.ok(titles.some((t) => t.includes('súmrak') || t.includes('Zotmenie') || t.includes('Ustavenie')));
  assert.ok(titles.some((t) => t.includes('tma') || t.includes('Okno') || t.includes('vrchol')));
});

test('getAstronomicalAlerts returns active or upcoming celestial highlights', () => {
  const alerts = getAstronomicalAlerts(new Date(Date.UTC(2026, 7, 10, 20, 0, 0))); // Perseids window
  assert.ok(alerts.length >= 1, 'Expected at least 1 alert during Perseids window');

  alerts.forEach((alert) => {
    assert.ok(alert.id.length > 0);
    assert.ok(alert.titleSk.length > 0);
    assert.ok(alert.descriptionSk.length > 0);
    assert.ok(['high', 'medium', 'info'].includes(alert.urgency));
    assert.ok(alert.viewingTipSk.length > 0);
  });
});

test('loadSkyQualityHistory and recordCurrentWeatherSession handle fallback gracefully', () => {
  // When no window/localStorage exists in Node, it returns initial observatory history
  const history = loadSkyQualityHistory();
  assert.ok(Array.isArray(history));
  assert.ok(history.length >= getInitialObservatoryHistory().length);

  // Recording in Node environment shouldn't crash
  const updated = recordCurrentWeatherSession(DEFAULT_WEATHER, 'Lúka pred domom (515 m)');
  assert.ok(Array.isArray(updated));
  assert.ok(updated.length >= history.length);
});
