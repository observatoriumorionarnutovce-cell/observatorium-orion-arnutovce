import test from 'node:test';
import assert from 'node:assert/strict';
import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import { DEFAULT_WEATHER } from '../data/observatoryData';
import {
  askOrionAiStream,
  clearOrionChatHistory,
  loadOrionChatHistory,
  saveOrionChatHistory,
} from './aiAssistant';
import {
  declineCookiesAndStorage,
  acceptCookiesAndStorage,
  resetConsentStateForTests,
} from './cookieConsent';
import {
  buildLiveObservatoryContext,
  ORION_AI_MODES,
  parseAstronomicalDataText,
  searchEncyclopediaSmart,
} from './orionAiKnowledge';
import {
  compareBodiesMathematically,
  computeAngularSizeCalculation,
  computeFlightAndLightTime,
  computeGravityAndEscapeCalculation,
  computeLuminosityAndAbsoluteMag,
  convertDistanceUnits,
  detectAndRunCalculation,
} from './orionAiMath';

test('Orion AI exposes all distinct scientific, research and educational modes', () => {
  assert.ok(ORION_AI_MODES.length >= 7);
  const ids = ORION_AI_MODES.map((m) => m.id);
  for (const expected of [
    'astronomer',
    'teacher',
    'scientist',
    'calculator',
    'observer',
    'analyst',
    'encyclopedia',
  ]) {
    assert.ok(ids.includes(expected as (typeof ids)[number]), `Missing mode: ${expected}`);
  }
});

test('Astronomical math calculations are exact and verified', () => {
  const conv = convertDistanceUnits(1, 'pc');
  assert.ok(Math.abs(conv.ly - 3.26156) < 0.01);

  // Jupiter (~139,820 km) at 5.204 AU -> angular diameter ~ 37 arcsec
  const ang = computeAngularSizeCalculation(139820, 5.204, 'au');
  const arcsec = Number(ang.verifiedData.arcsec);
  assert.ok(arcsec > 35 && arcsec < 39, `Expected ~37 arcsec, got ${arcsec}`);

  // Luminosity & absolute magnitude via Stefan-Boltzmann + distance modulus
  const lum = computeLuminosityAndAbsoluteMag({
    radiusSolar: 2,
    tempK: 5772,
    apparentMag: 5.0,
    distancePc: 100,
  });
  assert.ok(Math.abs(Number(lum.verifiedData.luminositySolar) - 4) < 0.05);
  assert.equal(lum.verifiedData.absMagDistanceModulus, 0);

  // Gravity & escape velocity for Earth
  const grav = computeGravityAndEscapeCalculation({ massEarth: 1, radiusKm: 6371 });
  assert.ok(Math.abs(Number(grav.verifiedData.surfaceGravityMS2) - 9.81) < 0.05);
  assert.ok(Math.abs(Number(grav.verifiedData.escapeVelocityKmS) - 11.19) < 0.1);

  // Flight & light time (1 AU -> ~499 light seconds)
  const flight = computeFlightAndLightTime(1, 'au', 17);
  assert.ok(Math.abs(Number(flight.verifiedData.lightSeconds) - 499) < 2);

  // Quantitative planet comparison (Jupiter vs Saturn)
  const comp = compareBodiesMathematically('jupiter', 'saturn');
  assert.ok(comp && comp.stepsSk.some((s) => s.includes('139') && s.includes('116')));

  // Natural Slovak prompt detection without diacritics
  const detectedSchwarz = detectAndRunCalculation('Vypocitaj Schwarzschildov polomer pre 10 hmotnosti slnka');
  assert.equal(detectedSchwarz?.kind, 'schwarzschild');
  assert.ok(Number(detectedSchwarz?.verifiedData.schwarzschildRadiusKm) > 29 && Number(detectedSchwarz?.verifiedData.schwarzschildRadiusKm) < 30.5);
});

test('2,000-object Encyclopedia search handles diacritics-free, typos, constellation filters, and telescope visibility', () => {
  assert.equal(ENCYCLOPEDIA_ARTICLES.length, 2000);

  // Galaxies in Andromeda
  const andromedaGalaxies = searchEncyclopediaSmart('Najdi mi vsetky galaxie v Andromede', 10);
  assert.ok(andromedaGalaxies.matches.length >= 1);
  assert.ok(
    andromedaGalaxies.matches.some((m) => m.scientificDesignation.includes('M31') || m.id === 'm31')
  );
  assert.ok(andromedaGalaxies.matches.every((m) => m.category === 'galaxie'));

  // Typo tolerance ("Andormeda")
  const typoHit = searchEncyclopediaSmart('galaxia Andormeda', 5);
  assert.ok(typoHit.matches.length > 0);

  // Telescope filter ("Ktoré objekty môžem pozorovať teleskopom?")
  const telescopeTargets = searchEncyclopediaSmart('Ktore objekty mozem pozorovat teleskopom?', 6);
  assert.ok(telescopeTargets.telescopeOnlyFilter);
  assert.ok(telescopeTargets.matches.length >= 3);
  assert.ok(telescopeTargets.matches.every((m) => m.visibleInBresser130 || m.nakedEyeVisible));
});

test('Live Arnutovce context builds real weather + calculated Moon ephemeris and targets', () => {
  const ctx = buildLiveObservatoryContext(DEFAULT_WEATHER, new Date(Date.UTC(2026, 2, 21, 21, 0, 0)));
  assert.ok(ctx.summaryBlock.includes('48.99'));
  assert.ok(ctx.moonSummarySk.includes('Fáza Mesiaca'));
  assert.ok(ctx.weatherSummarySk.includes(DEFAULT_WEATHER.clouds));
  assert.ok(ctx.recommendedTargetsNow.length > 0);
});

test('CSV photometric transit data analysis computes stats and dip depth accurately', () => {
  const csv = [
    'time_h,flux',
    '0.0,1.000',
    '0.5,0.999',
    '1.0,0.985',
    '1.5,0.985',
    '2.0,1.000',
    '2.5,1.001',
  ].join('\n');

  const summary = parseAstronomicalDataText(csv, 'tranzit.csv');
  assert.equal(summary.rowCount, 6);
  assert.equal(summary.columns.length, 2);
  const fluxCol = summary.columns.find((c) => c.name === 'flux');
  assert.ok(fluxCol && fluxCol.min === 0.985 && fluxCol.max === 1.001);
  assert.ok(summary.scientificNotesSk.some((n) => n.includes('Detegovaný pokles')));
});

test('askOrionAiStream deterministic engine answers complex prompts, corrects errors, and admits unknown live news', async () => {
  // 1. Veľký atraktor (honest note + NASA/NED + explanation)
  const atr = await askOrionAiStream({
    prompt: 'Čo je Veľký atraktor?',
    mode: 'scientist',
    weather: DEFAULT_WEATHER,
  });
  assert.ok(atr.text.includes('Laniakea'));
  assert.ok(atr.sources.some((s) => s.url.includes('ned.ipac.caltech.edu') || s.url.includes('nasa.gov')));

  // 2. Nebula vs Galaxy comparison
  const cmp = await askOrionAiStream({
    prompt: 'Vysvetli mi rozdiel medzi hmlovinou a galaxiou.',
    mode: 'astronomer',
    weather: DEFAULT_WEATHER,
  });
  assert.ok(cmp.text.includes('Hmlovina') && cmp.text.includes('Galaxia'));

  // 3. Flawed premise correction
  const flaw = await askOrionAiStream({
    prompt: 'Svetelny rok je jednotka casu, vsak?',
    mode: 'teacher',
    weather: DEFAULT_WEATHER,
  });
  assert.ok(flaw.text.includes('nie je jednotka času'));

  // 4. Sun filter safety
  const sun = await askOrionAiStream({
    prompt: 'Mozem pozerat na Slnko bez filtra cez teleskop?',
    mode: 'observer',
    weather: DEFAULT_WEATHER,
  });
  assert.ok(sun.text.includes('AstroSolar') || sun.text.includes('nebezpečné'));

  // 5. Honesty on unavailable live news in offline mode
  const news = await askOrionAiStream({
    prompt: 'Ake su najnovsie dnesne spravy NASA o objavoch zo vcera?',
    mode: 'astronomer',
    weather: DEFAULT_WEATHER,
  });
  assert.ok(news.text.includes('nemám overený prístup') || news.text.includes('Obmedzenie'));

  // 6. Ambiguous short prompt prompts for clarification
  const ambig = await askOrionAiStream({
    prompt: 'Mesiac',
    mode: 'astronomer',
    weather: DEFAULT_WEATHER,
  });
  assert.ok(ambig.text.length > 40);
});

test('Cookie consent strictly gates chat history persistence', () => {
  const store: Record<string, string> = {};
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const k of Object.keys(store)) delete store[k];
      },
    },
    sessionStorage: {
      clear: () => {},
    },
  };

  resetConsentStateForTests();
  declineCookiesAndStorage();

  const welcome = {
    id: 'w1',
    sender: 'assistant' as const,
    text: 'Vitajte',
    timestamp: '20:00',
    isAiGenerated: false,
  };

  const savedDeclined = saveOrionChatHistory([
    welcome,
    { id: 'u1', sender: 'user', text: 'Tajna otazka', timestamp: '20:01', isAiGenerated: false },
  ]);
  assert.equal(savedDeclined, false);
  assert.equal(Object.keys(store).length, 0);

  acceptCookiesAndStorage();
  const savedAccepted = saveOrionChatHistory([
    welcome,
    { id: 'u2', sender: 'user', text: 'Ulozena otazka', timestamp: '20:02', isAiGenerated: false },
  ]);
  assert.equal(savedAccepted, true);
  const loaded = loadOrionChatHistory(welcome);
  assert.equal(loaded.length, 2);
  assert.equal(loaded[1].text, 'Ulozena otazka');

  clearOrionChatHistory();
  resetConsentStateForTests();
  delete (globalThis as unknown as { window?: unknown }).window;
});
