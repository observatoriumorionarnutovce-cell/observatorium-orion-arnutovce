import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyModerationDecision,
  applySyncConflictDecision,
  canModerateContent,
  createContentReport,
  createPreSyncLocalBackup,
  deriveMessierProgressFromRecords,
  detectJournalSyncConflicts,
  isProfilePostingRestricted,
  MESSIER_CHALLENGE_CATALOG,
  NetworkSandboxState,
  ObserverProfile,
  roundCoordinateForPublicMap,
  syncJournalAndCatalogWithCloud,
  validateHandle,
  validateSiteCoordinates,
} from './networkCommunity';
import {
  buildSafeStoragePath,
  detectExifMetadataMarker,
  MAX_IMAGE_BYTES,
  validateImageBuffer,
  verifyImageMagicBytes,
} from './imagePrivacy';
import { evaluateSupabaseConfig } from './supabaseClient';
import {
  loadJournalEntries,
  SAMPLE_JOURNAL_ENTRIES,
  saveJournalEntries,
} from './journalCatalog';

function makeMockJwt(role: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ role, iss: 'supabase' })).toString('base64url');
  return `${header}.${payload}.signature`;
}

test('evaluateSupabaseConfig rejects placeholders, insecure URLs, and service_role keys', () => {
  assert.equal(evaluateSupabaseConfig('', '').configured, false);
  assert.equal(
    evaluateSupabaseConfig('https://YOUR-PROJECT-REF.supabase.co', 'anon-key').configured,
    false
  );
  assert.equal(
    evaluateSupabaseConfig('http://example.supabase.co', makeMockJwt('anon')).configured,
    false
  );
  // Nikdy nesmie prijat service_role kluc na klientovi
  const serviceAttempt = evaluateSupabaseConfig(
    'https://abcxyz.supabase.co',
    makeMockJwt('service_role')
  );
  assert.equal(serviceAttempt.configured, false);
  assert.ok(serviceAttempt.reasonSk.includes('service_role'));

  const validAnon = evaluateSupabaseConfig(
    'https://abcxyz.supabase.co',
    makeMockJwt('anon')
  );
  assert.equal(validAnon.configured, true);
});

test('SQL migrations enforce RLS on every Stage 5 table and protect role escalation & privacy', () => {
  const schemaSql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/migrations/001_orion_network_schema.sql'),
    'utf8'
  );
  const rlsSql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/migrations/002_orion_network_rls_and_storage.sql'),
    'utf8'
  );

  const requiredTables = [
    'profiles',
    'observing_sites_public',
    'observing_sites_private',
    'gallery_posts',
    'challenge_progress',
    'community_events',
    'cloud_journal_entries',
    'content_reports',
    'user_restrictions',
    'moderation_audit_log',
  ];

  for (const tbl of requiredTables) {
    assert.ok(
      rlsSql.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY`),
      `Chyba RLS pre tabulku ${tbl}`
    );
  }

  assert.ok(schemaSql.includes('prevent_profile_role_escalation'));
  assert.ok(rlsSql.includes('REVOKE UPDATE (role) ON public.profiles FROM anon, authenticated'));
  assert.ok(schemaSql.includes('round_public_site_coordinates'));
  assert.ok(schemaSql.includes("CHECK (exif_stripped = true)"));
  assert.ok(rlsSql.includes("'community-public'"));
  assert.ok(rlsSql.includes("'community-private'"));
  // V profiles nesmie byt verejne vystaveny e-mail
  assert.equal(/\bemail\s+text\b/i.test(schemaSql), false);
});

test('image validation checks magic bytes, detects EXIF markers, and prevents path traversal', () => {
  // Validny cisty JPEG bez APP1
  const cleanJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
  assert.deepEqual(verifyImageMagicBytes(cleanJpeg, 'image/jpeg'), {
    valid: true,
    detectedMime: 'image/jpeg',
  });
  assert.equal(detectExifMetadataMarker(cleanJpeg), false);

  // JPEG obsahujuci APP1 (EXIF / GPS)
  const jpegWithExif = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe1, 0x00, 0x0a, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0xff, 0xd9,
  ]);
  const validatedExif = validateImageBuffer(jpegWithExif, 'image/jpeg');
  assert.equal(validatedExif.valid, true);
  assert.equal(validatedExif.hasExifOrGpsMarker, true);

  // Podvrhnuty SVG ako JPEG musi byt odmietnuty
  const fakeSvg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  const spoofCheck = validateImageBuffer(fakeSvg, 'image/jpeg');
  assert.equal(spoofCheck.valid, false);

  // Nadrozmerny subor musi byt odmietnuty
  assert.equal(validateImageBuffer(cleanJpeg, 'image/jpeg', MAX_IMAGE_BYTES + 1).valid, false);

  // Path traversal ochrana
  const safePath = buildSafeStoragePath('../../etc/passwd', 'image/jpeg');
  assert.equal(safePath.includes('..'), false);
  assert.ok(safePath.endsWith('.jpg'));
});

test('coordinate anonymization rounds coordinates to ~1.1 km grid and validates handles', () => {
  const rounded = roundCoordinateForPublicMap(48.994812, 20.534991);
  assert.deepEqual(rounded, { approxLat: 48.99, approxLon: 20.53 });

  assert.equal(validateSiteCoordinates(91, 20).valid, false);
  assert.equal(validateSiteCoordinates(48.99, 20.53).valid, true);
  assert.equal(validateHandle('<script>').valid, false);
  assert.equal(validateHandle('spis.pozorovatel_01').valid, true);
});

test('Messier challenge progress derives strictly from journal/catalog records without duplicate inflation', () => {
  assert.ok(MESSIER_CHALLENGE_CATALOG.length >= 10);

  const duplicateEntries = [
    ...SAMPLE_JOURNAL_ENTRIES, // obsahuje M42
    {
      ...SAMPLE_JOURNAL_ENTRIES[0],
      id: 'journal-dup-m42',
    },
  ];
  const catalogStatuses = {
    'pleiades-m45': { articleId: 'pleiades-m45', isObserved: true, observedDate: '2026-11-30' },
  };

  const progress = deriveMessierProgressFromRecords(duplicateEntries, catalogStatuses);
  assert.ok(progress.verifiedClaimsByKey['messier-m42']);
  assert.ok(progress.verifiedClaimsByKey['messier-m45']);
  // Duplicitny zaznam M42 sa zapocita iba raz
  assert.equal(progress.completedCount, 2);
});

test('cloud sync requires consent, creates pre-sync backup, detects conflicts, and resolves cleanly', async () => {
  saveJournalEntries(SAMPLE_JOURNAL_ENTRIES);

  const denied = await syncJournalAndCatalogWithCloud({ cloudSyncEnabled: false });
  assert.equal(denied.status, 'consent_required');

  const unconfigured = await syncJournalAndCatalogWithCloud({
    userId: 'user-1',
    cloudSyncEnabled: true,
  });
  assert.equal(unconfigured.status, 'not_configured');
  assert.ok(unconfigured.backup);
  assert.equal(loadJournalEntries().length, SAMPLE_JOURNAL_ENTRIES.length);

  // Zaloha je ulozena
  const snap = createPreSyncLocalBackup();
  assert.equal(snap.journalCount, SAMPLE_JOURNAL_ENTRIES.length);

  // Detekcia a explicitne riesenie konfliktu
  const cloudDiverged = [
    {
      ...SAMPLE_JOURNAL_ENTRIES[0],
      notes: 'Upravená poznámka z iného zariadenia',
    },
  ];
  const { conflicts } = detectJournalSyncConflicts(SAMPLE_JOURNAL_ENTRIES, cloudDiverged);
  assert.equal(conflicts.length, 1);

  const keepBoth = applySyncConflictDecision(SAMPLE_JOURNAL_ENTRIES, conflicts[0], 'keep_both');
  assert.equal(keepBoth.length, SAMPLE_JOURNAL_ENTRIES.length + 1);

  const useCloud = applySyncConflictDecision(SAMPLE_JOURNAL_ENTRIES, conflicts[0], 'use_cloud');
  assert.equal(useCloud[0].notes, 'Upravená poznámka z iného zariadenia');
});

test('moderation, anti-duplicate reporting, and role guards enforce least privilege', () => {
  const member: ObserverProfile = {
    id: 'user-member',
    handle: 'clen.spis',
    displayName: 'Člen',
    bio: '',
    role: 'member',
    isPublic: false,
    equipmentSummary: '',
    preferredUnits: 'metric',
    cloudSyncEnabled: false,
    updatedAt: '2026-12-01T00:00:00Z',
  };
  const moderator: ObserverProfile = { ...member, id: 'user-mod', handle: 'mod.orion', role: 'moderator' };

  assert.equal(canModerateContent(null), false);
  assert.equal(canModerateContent(member), false);
  assert.equal(canModerateContent(moderator), true);

  let sandbox: NetworkSandboxState = {
    profile: member,
    sites: [],
    gallery: [
      {
        id: 'post-1',
        authorId: 'someone',
        authorHandle: 'autor',
        title: 'Test snímka',
        description: 'Popis',
        observedAt: '2026-12-01',
        equipment: '130/650',
        storageBucket: 'community-public',
        storagePath: 'someone/a.jpg',
        imageUrl: 'https://example.com/a.jpg',
        exifStripped: true,
        visibility: 'public',
        moderationStatus: 'approved',
        createdAt: '2026-12-01T00:00:00Z',
      },
    ],
    events: [],
    reports: [],
    restrictions: [],
    auditLog: [],
    cloudSync: {},
  };

  // Prve hlasenie prejde, duplicitne otvorene hlasenie je blokovane
  const r1 = createContentReport(sandbox, {
    reporter: member,
    targetType: 'gallery_post',
    targetId: 'post-1',
    targetLabel: 'Test snímka',
    reason: 'spam',
    details: 'Opakovaný príspevok',
  });
  assert.equal(r1.ok, true);
  sandbox = r1.nextState;

  const rDup = createContentReport(sandbox, {
    reporter: member,
    targetType: 'gallery_post',
    targetId: 'post-1',
    targetLabel: 'Test snímka',
    reason: 'spam',
    details: 'Duplicita',
  });
  assert.equal(rDup.ok, false);

  const reportId = sandbox.reports[0].id;

  // Beznemu clenovi musi byt moderovanie zamietnute
  const unauthorizedMod = applyModerationDecision(sandbox, member, {
    reportId,
    decision: 'hide_target',
    notes: 'Neautorizovaný pokus',
  });
  assert.equal(unauthorizedMod.ok, false);

  // Moderator skryje prispevok a zapise sa nemenna polozka do auditLogu
  const authorizedMod = applyModerationDecision(sandbox, moderator, {
    reportId,
    decision: 'hide_target',
    notes: 'Potvrdený spam',
  });
  assert.equal(authorizedMod.ok, true);
  assert.equal(authorizedMod.nextState.gallery[0].moderationStatus, 'hidden');
  assert.equal(authorizedMod.nextState.auditLog.length, 1);

  // Obmedzenie uctu blokuje pridavanie hlaseni
  const restrictedSandbox: NetworkSandboxState = {
    ...authorizedMod.nextState,
    restrictions: [
      {
        id: 'rest-1',
        userId: member.id,
        handle: member.handle,
        restrictionType: 'posting_blocked',
        reason: 'Opakovaný spam',
        createdAt: '2026-12-01T00:00:00Z',
      },
    ],
  };
  assert.equal(isProfilePostingRestricted(member.id, restrictedSandbox.restrictions), true);
});
