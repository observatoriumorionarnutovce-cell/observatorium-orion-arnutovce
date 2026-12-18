import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSkyMapProjections } from './skyMapProjection';
import {
  loadJournalEntries,
  addJournalEntry,
  deleteJournalEntry,
  loadCatalogStatus,
  toggleArticleObserved,
  exportJournalAndCatalogJson,
  importJournalAndCatalogJson,
} from './journalCatalog';

test('computeSkyMapProjections generates valid coordinates for sky map', () => {
  const now = new Date(Date.UTC(2026, 2, 21, 20, 0, 0));
  const projections = computeSkyMapProjections(now, 600, 600, 'all');
  assert.ok(projections.length > 0, 'Should generate projections for encyclopedia articles');

  const sample = projections[0];
  assert.equal(typeof sample.x, 'number');
  assert.equal(typeof sample.y, 'number');
  assert.equal(typeof sample.altitudeDeg, 'number');
  assert.equal(typeof sample.azimuthDeg, 'number');
  assert.equal(typeof sample.compassSk, 'string');
});

test('journal persistence, add, delete, and toggle catalog status function cleanly', () => {
  // Test journal add
  const initialCount = loadJournalEntries().length;
  const updatedJournal = addJournalEntry({
    dateLabel: '04.12.2026',
    timeLabel: '05:00',
    siteName: 'Lúka pred domom',
    objectName: 'Test Planet',
    equipmentUsed: 'Spica 130 + 3x Barlow',
    seeingQuality: 'Výborný',
    transparency: 'Vynikajúca',
    ratingScore: 5,
    notes: 'Unit test observation note',
    weatherSummary: 'Jasno',
  });

  assert.equal(updatedJournal.length, initialCount + 1);
  const createdId = updatedJournal[0].id;

  // Test delete
  const afterDelete = deleteJournalEntry(createdId);
  assert.equal(afterDelete.length, initialCount);

  // Test catalog toggle
  const catalogMap = loadCatalogStatus();
  const testArticleId = 'sun';
  const toggledMap = toggleArticleObserved(testArticleId, 'Test observed');
  assert.ok(toggledMap[testArticleId]?.isObserved);

  // Toggle off
  const toggledOff = toggleArticleObserved(testArticleId);
  assert.equal(toggledOff[testArticleId], undefined);
});

test('export and import JSON handles backup data safely', () => {
  const json = exportJournalAndCatalogJson();
  assert.ok(json.length > 0);
  assert.ok(json.includes('Observatorium Orion'));

  const importResult = importJournalAndCatalogJson(json);
  assert.equal(importResult.success, true);

  const badImport = importJournalAndCatalogJson('invalid-json');
  assert.equal(badImport.success, false);
});
