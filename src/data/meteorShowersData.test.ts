import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMeteorShowers, MAJOR_METEOR_SHOWERS } from './meteorShowersData';

test('evaluates annual meteor showers accurately for active peaks and lunar interference', () => {
  assert.equal(MAJOR_METEOR_SHOWERS.length, 10);

  // Perseids active around August 12
  const augPeak = evaluateMeteorShowers(new Date(Date.UTC(2026, 7, 12, 22, 0, 0)));
  const perseids = augPeak.find((s) => s.id === 'perseids');
  assert.ok(perseids);
  assert.equal(perseids.status, 'active');
  assert.ok(perseids.daysUntilPeak <= 1);
  assert.ok(perseids.peakMoonIlluminationPct >= 0 && perseids.peakMoonIlluminationPct <= 100);

  // Geminids active around December 14
  const decPeak = evaluateMeteorShowers(new Date(Date.UTC(2026, 11, 14, 22, 0, 0)));
  const geminids = decPeak.find((s) => s.id === 'geminids');
  assert.ok(geminids);
  assert.equal(geminids.status, 'active');
  assert.ok(geminids.daysUntilPeak <= 1);

  // Sorted nearest peak first and every entry has valid peak ISO date
  for (let i = 1; i < decPeak.length; i += 1) {
    assert.ok(decPeak[i].daysUntilPeak >= decPeak[i - 1].daysUntilPeak);
    assert.match(decPeak[i].nextPeakDateIso, /^\d{4}-\d{2}-\d{2}$/);
  }
});
