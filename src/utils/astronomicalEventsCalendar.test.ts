import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActiveCalendarEvents,
  isCalendarEventActive,
  ONE_DAY_MS,
} from './astronomicalEventsCalendar';

test('Astronomical Calendar Events: includes dynamic lunar cycles (Nov, 1. štvrť, Spln, 3. štvrť)', () => {
  const refDate = new Date('2026-12-16T12:00:00Z');
  const events = getActiveCalendarEvents(refDate);

  assert.ok(events.length >= 10, 'Expected at least 10 active events');

  const lunarEvents = events.filter((e) => e.type === 'Lunárny cyklus');
  assert.ok(lunarEvents.length >= 4, 'Expected at least 4 upcoming lunar cycle events');

  const phaseTypes = new Set(lunarEvents.map((e) => e.lunarPhaseType));
  assert.ok(phaseTypes.has('first-quarter'), 'Missing first quarter');
  assert.ok(phaseTypes.has('full'), 'Missing full moon');
  assert.ok(phaseTypes.has('last-quarter'), 'Missing last quarter');
  assert.ok(phaseTypes.has('new'), 'Missing new moon');

  for (const lev of lunarEvents) {
    assert.ok(lev.title.includes('Mesiac'), 'Lunar title must mention Mesiac');
    assert.ok(lev.window.length > 0, 'Lunar window must be non-empty');
    assert.ok(lev.note.length > 15, 'Lunar note must have descriptive text');
    assert.equal(lev.targetId, 'moon-luna');
  }
});

test('Astronomical Calendar Events: 1-day expiration rule removes events older than 24h', () => {
  const now = new Date('2026-12-16T12:00:00Z');

  // Geminids peak was on 2026-12-14 22:00 UTC (more than 24h past Dec 14)
  const dec14Timestamp = new Date('2026-12-14T22:00:00Z').getTime();
  assert.equal(
    isCalendarEventActive(dec14Timestamp, now),
    false,
    'Event older than 24h must be inactive'
  );

  // Geminids on Dec 15 at 12:00 UTC was within the 1-day (24h) grace period
  const dec15Midday = new Date('2026-12-15T12:00:00Z');
  assert.equal(
    isCalendarEventActive(dec14Timestamp, dec15Midday),
    true,
    'Event within 24h must remain active'
  );

  // Future event is active
  const futureTimestamp = new Date('2026-12-21T21:00:00Z').getTime();
  assert.equal(isCalendarEventActive(futureTimestamp, now), true);

  // Active events list on Dec 16 must not contain geminids-2026
  const activeDec16 = getActiveCalendarEvents(now);
  assert.equal(
    activeDec16.some((e) => e.id === 'geminids-2026'),
    false,
    'Expired event must not appear in active events list'
  );

  // Active events on Dec 15 must contain geminids-2026
  const activeDec15 = getActiveCalendarEvents(dec15Midday);
  assert.equal(
    activeDec15.some((e) => e.id === 'geminids-2026'),
    true,
    'Event in 24h grace window must appear'
  );
});

test('Astronomical Calendar Events: events are sorted strictly chronologically ascending', () => {
  const events = getActiveCalendarEvents();
  for (let i = 1; i < events.length; i++) {
    assert.ok(
      events[i].timestampMs >= events[i - 1].timestampMs,
      `Events not sorted chronologically: ${events[i - 1].date} (${events[i - 1].timestampMs}) > ${events[i].date} (${events[i].timestampMs})`
    );
  }
});
