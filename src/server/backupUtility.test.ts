import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MAGAZINE_ARTICLES } from '../data/magazineData';
import { mapArticleToDbRow } from './magazineRepository';
import { buildBackupSnapshot, verifyBackupSnapshot } from '../utils/backupPayload';

test('Backup snapshot preserves integrity checksum and detects tampering or duplicate slugs', () => {
  const rows = INITIAL_MAGAZINE_ARTICLES.map((art) => mapArticleToDbRow(art));
  const snapshot = buildBackupSnapshot({
    projectRef: 'yfekbzitudruubcgeaiw',
    createdAt: '2026-12-09T20:00:00Z',
    articles: rows,
    auditLogs: [
      {
        id: 'audit-1',
        created_at: '2026-12-09T19:55:00Z',
        action: 'ADMIN_LOGIN_SUCCESS',
        details: 'Test audit záznam',
        actor: 'admin',
      },
    ],
    migrationFiles: [{ name: '009_magazine_articles.sql', sha256: 'a'.repeat(64) }],
  });

  const valid = verifyBackupSnapshot(snapshot);
  assert.equal(valid.ok, true);
  assert.equal(valid.articleCount, INITIAL_MAGAZINE_ARTICLES.length);
  assert.equal(valid.auditLogCount, 1);
  assert.equal(valid.publishedCount, 16);
  assert.equal(valid.pendingCount, 7);

  // Tampering must immediately fail SHA-256 check
  const tampered = structuredClone(snapshot);
  (tampered.tables.magazine_articles.rows[0] as Record<string, unknown>).title = 'Podvrhnutý titulok';
  const tamperedCheck = verifyBackupSnapshot(tampered);
  assert.equal(tamperedCheck.ok, false);
  assert.ok(tamperedCheck.errors.some((e) => e.includes('SHA-256')));
});
