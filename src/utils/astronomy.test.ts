import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARNUTOVCE_COORDS,
  computeAstronomicalSnapshot,
  computeDewPointCelsius,
  computeDewPointNumber,
  computeLunarMonthCalendar,
  computeMoonEvents,
  computeMoonPhaseInfo,
  computeMoonPosition,
  computePlanetEphemeris,
  computeSunEvents,
  computeSunPosition,
  computeUpcomingLunarMilestones,
  formatCompassDirectionSk,
} from './astronomy';

test('computes New Moon phase near reference epoch accurately', () => {
  const info = computeMoonPhaseInfo(new Date(Date.UTC(2000, 0, 6, 18, 14, 0)));
  assert.equal(info.illuminationPct, 0);
  assert.equal(info.phaseNameSk, 'Nov');
  assert.equal(info.phaseNameEn, 'New Moon');
  assert.equal(info.shortPhaseSk, 'Nov');
});

test('computes Full Moon and First Quarter phases accurately', () => {
  const synodicMs = 29.53058867 * 86_400_000;
  const epoch = Date.UTC(2000, 0, 6, 18, 14, 0);

  const firstQuarter = computeMoonPhaseInfo(new Date(epoch + synodicMs * 0.25));
  assert.ok(firstQuarter.illuminationPct >= 48 && firstQuarter.illuminationPct <= 52);
  assert.equal(firstQuarter.phaseNameSk, 'Prvá štvrť');
  assert.equal(firstQuarter.phaseNameEn, 'First Quarter');

  const fullMoon = computeMoonPhaseInfo(new Date(epoch + synodicMs * 0.5));
  assert.ok(fullMoon.illuminationPct >= 99);
  assert.equal(fullMoon.phaseNameSk, 'Spln');
  assert.equal(fullMoon.phaseNameEn, 'Full Moon');
});

test('computes solar position and winter sunrise/sunset & astronomical night for Arnutovce', () => {
  // Winter noon UTC (~13:00 CET) on Dec 4, 2026: Sun should be clearly above southern horizon
  const winterNoon = new Date('2026-12-04T11:00:00Z');
  const sunNoon = computeSunPosition(winterNoon, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.ok(sunNoon.altitudeDeg > 15 && sunNoon.altitudeDeg < 22, `Expected winter noon alt ~18°, got ${sunNoon.altitudeDeg}`);
  assert.ok(sunNoon.azimuthDeg > 150 && sunNoon.azimuthDeg < 210);
  assert.equal(sunNoon.isAboveHorizon, true);

  // Winter events on Dec 4, 2026 in Arnutovce: sunrise ~07:10-07:25, sunset ~15:35-15:55, long astro night > 11h
  const events = computeSunEvents(winterNoon, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.ok(events.sunrise && events.sunset);
  assert.equal(events.hasAstronomicalNight, true);
  assert.ok(events.astronomicalDusk && events.astronomicalDawn);
  assert.ok(events.astronomicalNightMinutes > 600, `Expected >600 min astro night, got ${events.astronomicalNightMinutes}`);
  assert.match(events.sunriseFormatted, /^07:/);
  assert.match(events.sunsetFormatted, /^15:/);
  assert.match(events.astronomicalDuskFormatted, /^17:/);
  assert.match(events.astronomicalDawnFormatted, /^05:/);
});

test('handles summer solstice at 48.99° N where Sun stays above -18° (no full astronomical night)', () => {
  const summerDate = new Date('2026-06-21T12:00:00Z');
  const events = computeSunEvents(summerDate, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.equal(events.hasAstronomicalNight, false);
  assert.equal(events.astronomicalNightMinutes, 0);
  assert.ok(events.minSunAltitudeDeg > -18.0 && events.minSunAltitudeDeg < -17.0);
  assert.ok(events.astronomicalNightFormatted.includes('Bez plnej tmy'));
});

test('computes topocentric Moon position, rise/set, and full AstronomicalSnapshot', () => {
  const date = new Date('2026-12-04T21:00:00Z');
  const moonPos = computeMoonPosition(date, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.ok(moonPos.distanceKm > 350_000 && moonPos.distanceKm < 410_000);
  assert.ok(moonPos.azimuthDeg >= 0 && moonPos.azimuthDeg < 360);
  assert.ok(moonPos.altitudeDeg >= -90 && moonPos.altitudeDeg <= 90);

  const moonEvents = computeMoonEvents(date, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.ok(moonEvents.moonriseFormatted.length >= 4);
  assert.ok(moonEvents.moonsetFormatted.length >= 4);

  const snapshot = computeAstronomicalSnapshot(date);
  assert.equal(snapshot.nightCurve.length, 17);
  assert.equal(formatCompassDirectionSk(0), 'S');
  assert.equal(formatCompassDirectionSk(180), 'J');
  assert.equal(formatCompassDirectionSk(270), 'Z');
});

test('computes dew point Celsius and guards invalid inputs', () => {
  assert.equal(computeDewPointCelsius('20 °C', '50 %'), '9.3 °C');
  assert.equal(computeDewPointCelsius('10 °C', '100 %'), '10.0 °C');
  assert.equal(computeDewPointCelsius('—', '50 %'), '—');
  assert.equal(computeDewPointCelsius('12 °C', '0 %'), '—');
  assert.equal(computeDewPointNumber(20, 50), 9.3);
});

test('computes extended sun twilight timings, lunar calendar, milestones, and Keplerian planet ephemerides', () => {
  const winterNoon = new Date('2026-12-04T11:00:00Z');
  const sun = computeSunEvents(winterNoon, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.ok(sun.dayLengthMinutes > 460 && sun.dayLengthMinutes < 530);
  assert.match(sun.dayLengthFormatted, /^\d+ h \d{2} min$/);
  assert.match(sun.solarNoonFormatted, /^11:/);
  assert.ok(sun.maxSunAltitudeDeg > 15 && sun.maxSunAltitudeDeg < 22);
  assert.match(sun.civilDuskFormatted, /^\d{2}:\d{2}$/);
  assert.match(sun.nauticalDuskFormatted, /^\d{2}:\d{2}$/);

  const milestones = computeUpcomingLunarMilestones(winterNoon, 4);
  assert.equal(milestones.length, 4);
  for (let i = 1; i < milestones.length; i += 1) {
    assert.ok(milestones[i].date.getTime() > milestones[i - 1].date.getTime());
  }

  const decDays = computeLunarMonthCalendar(2026, 12);
  assert.equal(decDays.length, 31);
  assert.ok(decDays.some((d) => d.milestoneType === 'new'));
  assert.ok(decDays.some((d) => d.milestoneType === 'full'));

  const planets = computePlanetEphemeris(winterNoon, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude);
  assert.equal(planets.length, 7);
  for (const p of planets) {
    assert.ok(p.earthDistanceAu > 0);
    assert.ok(p.sunDistanceAu > 0.25);
    assert.ok(p.raDeg >= 0 && p.raDeg < 360);
    assert.ok(p.decDeg >= -90 && p.decDeg <= 90);
    assert.ok(p.angularDiameterArcsec > 0);
  }
});
