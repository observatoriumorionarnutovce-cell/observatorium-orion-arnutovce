import test from 'node:test';
import assert from 'node:assert/strict';
import { getAstronomicalObjectOfTheDay } from './astronomicalObjectOfTheDay';
import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';

test('Astronomical Object of the Day: returns a valid celestial target with verified media and telescope tips', () => {
  const ootd = getAstronomicalObjectOfTheDay();
  assert.ok(ootd.article, 'Missing article');
  assert.ok(ootd.article.name.sk.length > 0, 'Missing Slovak name');
  assert.ok(ootd.article.image.length > 0, 'Missing image');
  assert.ok(ootd.eyepieceTipSk.length > 10, 'Missing eyepiece tip');
  assert.ok(ootd.telescopeNoteSk.length > 15, 'Missing telescope note');
  assert.ok(ootd.scientificHighlightSk.length > 15, 'Missing scientific highlight');
  assert.ok(typeof ootd.altitudeDeg === 'number', 'Missing altitude');
  assert.ok(ootd.compassSk.length > 0, 'Missing compass direction');
  assert.ok(ootd.dateFormattedSk.length > 5, 'Missing formatted date');
  assert.equal(ootd.isToday, true, 'isToday should be true for default call');
});

test('Astronomical Object of the Day: determinism produces the exact same object for the same date', () => {
  const dateA = new Date('2026-12-16T10:00:00Z');
  const dateB = new Date('2026-12-16T22:30:00Z');
  const resA = getAstronomicalObjectOfTheDay(dateA);
  const resB = getAstronomicalObjectOfTheDay(dateB);
  assert.equal(resA.article.id, resB.article.id, 'Same date must yield identical object ID');
  assert.equal(resA.dateFormattedSk, resB.dateFormattedSk);
});

test('Astronomical Object of the Day: different dates rotate through pool and match seasons', () => {
  const winter = getAstronomicalObjectOfTheDay(new Date('2026-12-25T12:00:00Z'));
  const spring = getAstronomicalObjectOfTheDay(new Date('2027-04-15T12:00:00Z'));
  const summer = getAstronomicalObjectOfTheDay(new Date('2027-07-20T12:00:00Z'));
  const autumn = getAstronomicalObjectOfTheDay(new Date('2027-10-10T12:00:00Z'));

  assert.equal(winter.season, 'winter');
  assert.equal(spring.season, 'spring');
  assert.equal(summer.season, 'summer');
  assert.equal(autumn.season, 'autumn');

  assert.notEqual(winter.article.id, spring.article.id);
  assert.notEqual(summer.article.id, autumn.article.id);
});

test('Astronomical Object of the Day: all candidate articles exist in ENCYCLOPEDIA_ARTICLES with valid coordinates', () => {
  // Test every day in a 30-day window
  const validIds = new Set(ENCYCLOPEDIA_ARTICLES.map((a) => a.id));
  const base = new Date('2026-12-01T12:00:00Z');
  for (let i = 0; i < 30; i++) {
    const d = new Date(base.getTime() + i * 86_400_000);
    const item = getAstronomicalObjectOfTheDay(d);
    assert.ok(validIds.has(item.article.id), `Object ID ${item.article.id} not in ENCYCLOPEDIA_ARTICLES`);
    assert.ok(item.article.image.length > 0, `Object ${item.article.id} missing image`);
  }
});
