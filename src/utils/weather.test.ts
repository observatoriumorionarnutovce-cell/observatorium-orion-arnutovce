import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_WEATHER } from '../data/observatoryData';
import {
  clearWeatherCache,
  fetchOpenMeteoWeather,
  parseOpenMeteoPayload,
  WEATHER_CACHE_TTL_MS,
  WeatherStorageAdapter,
} from './weather';

function createMemoryStorage(): WeatherStorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function buildValidPayload(hourCount = 52) {
  const start = Date.UTC(2026, 11, 4, 20, 0, 0);
  const times: string[] = [];
  const temp: number[] = [];
  const dew: number[] = [];
  const clouds: number[] = [];
  const precipProb: number[] = [];
  const precip: number[] = [];
  const humidity: number[] = [];
  const wind: number[] = [];
  const windDir: number[] = [];
  const pressure: number[] = [];
  const vis: number[] = [];

  for (let i = 0; i < hourCount; i += 1) {
    const dt = new Date(start + i * 3600_000);
    times.push(dt.toISOString().slice(0, 16));
    temp.push(4.5 - i * 0.05);
    dew.push(-1.2);
    clouds.push(i % 2 === 0 ? 15 : 20);
    precipProb.push(10);
    precip.push(0);
    humidity.push(62);
    wind.push(2.3);
    windDir.push(225);
    pressure.push(1018);
    vis.push(24500);
  }

  return {
    current: {
      time: '2026-12-04T20:00',
      temperature_2m: 4.5,
      relative_humidity_2m: 62,
      dew_point_2m: -1.2,
      precipitation: 0,
      cloud_cover: 15,
      surface_pressure: 1018,
      wind_speed_10m: 2.3,
      wind_direction_10m: 225,
      visibility: 24500,
    },
    hourly: {
      time: times,
      temperature_2m: temp,
      dew_point_2m: dew,
      relative_humidity_2m: humidity,
      precipitation_probability: precipProb,
      precipitation: precip,
      cloud_cover: clouds,
      surface_pressure: pressure,
      wind_speed_10m: wind,
      wind_direction_10m: windDir,
      visibility: vis,
    },
  };
}

test('parses valid Open-Meteo payload with 48h hourly forecast, precipitation, dew point, and wind direction', () => {
  const payload = buildValidPayload();
  const state = parseOpenMeteoPayload(payload, new Date('2026-12-04T20:15:00Z'));

  assert.equal(state.isFallback, false);
  assert.equal(state.isStale, false);
  assert.equal(state.temperature, '4.5 °C');
  assert.equal(state.dewPoint, '-1.2 °C');
  assert.equal(state.clouds, '15 %');
  assert.equal(state.precipitationProb, '10 %');
  assert.equal(state.precipitationMm, '0.0 mm');
  assert.equal(state.humidity, '62 %');
  assert.equal(state.wind, '2.3 m/s');
  assert.equal(state.windDirection, 'JZ (225°)');
  assert.equal(state.pressure, '1018 hPa');
  assert.equal(state.visibility, '24.5 km');
  assert.equal(state.isGood, true);
  assert.equal(state.hourly.length, 48);
  assert.ok(state.raw && state.raw.cloudsPct === 15);
  assert.ok(state.lastUpdated && state.lastUpdated.includes(':'));
});

test('uses cache within TTL unless forceRefresh is true', async () => {
  const storage = createMemoryStorage();
  clearWeatherCache(storage);
  const payload = buildValidPayload();
  let calls = 0;
  const mockFetch = (async () => {
    calls += 1;
    return new Response(JSON.stringify(payload), { status: 200 });
  }) as typeof fetch;

  const first = await fetchOpenMeteoWeather({ fetchImpl: mockFetch, nowMs: 1_000_000, storage });
  assert.equal(first.isFallback, false);
  assert.equal(first.isStale, false);
  assert.equal(calls, 1);

  const cached = await fetchOpenMeteoWeather({
    fetchImpl: mockFetch,
    nowMs: 1_000_000 + 60_000,
    storage,
  });
  assert.equal(cached.temperature, '4.5 °C');
  assert.equal(calls, 1);

  const forced = await fetchOpenMeteoWeather({
    fetchImpl: mockFetch,
    forceRefresh: true,
    nowMs: 1_000_000 + 61_000,
    storage,
  });
  assert.equal(forced.isFallback, false);
  assert.equal(forced.isStale, false);
  assert.equal(calls, 2);
});

test('preserves confirmed data as stale on API failure after cache expiry and refuses fake numbers when no history exists', async () => {
  const storage = createMemoryStorage();
  clearWeatherCache(storage);
  const errorFetch = (async () => new Response('Server error', { status: 500 })) as typeof fetch;

  // 1. No prior confirmed measurement -> isFallback true, displays '—' (never fake numbers)
  const initialUnavailable = await fetchOpenMeteoWeather({
    fetchImpl: errorFetch,
    nowMs: 2_000_000,
    storage,
  });
  assert.equal(initialUnavailable.isFallback, true);
  assert.equal(initialUnavailable.isStale, false);
  assert.equal(initialUnavailable.lastUpdated, null);
  assert.equal(initialUnavailable.clouds, '—');
  assert.equal(initialUnavailable.clouds, DEFAULT_WEATHER.clouds);
  assert.equal(initialUnavailable.raw, undefined);

  // 2. Seed valid live fetch into persisted storage, then advance beyond TTL and fail API
  const payload = buildValidPayload();
  const okFetch = (async () => new Response(JSON.stringify(payload), { status: 200 })) as typeof fetch;
  const live = await fetchOpenMeteoWeather({
    fetchImpl: okFetch,
    nowMs: 3_000_000,
    storage,
  });
  assert.equal(live.isFallback, false);

  const staleRecovered = await fetchOpenMeteoWeather({
    fetchImpl: errorFetch,
    nowMs: 3_000_000 + WEATHER_CACHE_TTL_MS + 1000,
    storage,
  });
  assert.equal(staleRecovered.isFallback, false);
  assert.equal(staleRecovered.isStale, true);
  assert.equal(staleRecovered.temperature, '4.5 °C');
  assert.ok(staleRecovered.error?.includes('zastarané'));
});

test('handles AbortError timeout with Slovak error message', async () => {
  const storage = createMemoryStorage();
  clearWeatherCache(storage);
  const abortFetch = (async () => {
    const err = new Error('The operation was aborted.');
    err.name = 'AbortError';
    throw err;
  }) as typeof fetch;

  const res = await fetchOpenMeteoWeather({ fetchImpl: abortFetch, nowMs: 4_000_000, storage });
  assert.equal(res.isFallback, true);
  assert.ok(res.error?.includes('časový limit'));
});
