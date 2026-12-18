import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { AddressInfo } from 'node:net';
import {
  buildSeedDsoLibraryRecords,
  getTop150EncyclopediaArticles,
} from '../data/dsoTop150Catalog';
import {
  DsoLibraryRecord,
  DsoLibrarySettings,
} from '../types/dsoLibrary';
import { DsoPhotoRepository, DsoReadinessStatus } from './dsoRepository';
import {
  computeDsoLibraryStats,
  DsoLibraryService,
  evaluateDsoCandidateMatch,
  isAllowedDsoDownloadUrl,
  isAllowedDsoLicense,
  parseImageBinaryMetadata,
  verifyDsoPreUploadIdentity,
} from './dsoPhotoService';
import { RepositoryError } from './magazineRepository';
import { createApiRouter } from './apiRouter';

class InMemoryDsoPhotoRepo implements DsoPhotoRepository {
  public records = new Map<string, DsoLibraryRecord>();
  public settings: DsoLibrarySettings = {
    id: 'global',
    publicLibraryEnabled: false,
    stageLabel: 'Pripravuje sa etapa 1 (TOP 150 DSO)',
  };
  public storageObjects = new Map<string, { buffer: Buffer; contentType: string; publicUrl: string }>();
  public configured = true;
  public simulateOutage = false;

  isConfigured(): boolean {
    return this.configured;
  }

  async checkReadiness(): Promise<DsoReadinessStatus> {
    if (!this.configured) {
      return {
        configured: false,
        available: false,
        tableReady: false,
        storageReady: false,
        message: 'Not configured',
      };
    }
    if (this.simulateOutage) {
      return {
        configured: true,
        available: false,
        tableReady: false,
        storageReady: false,
        message: 'Simulated DB outage',
      };
    }
    return {
      configured: true,
      available: true,
      tableReady: true,
      storageReady: true,
      message: 'Ready',
    };
  }

  async getSettings(): Promise<DsoLibrarySettings> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    return structuredClone(this.settings);
  }

  async updateSettings(patch: Partial<DsoLibrarySettings>): Promise<DsoLibrarySettings> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    this.settings = {
      ...this.settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return structuredClone(this.settings);
  }

  async listAll(): Promise<DsoLibraryRecord[]> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    return Array.from(this.records.values())
      .map((r) => structuredClone(r))
      .sort((a, b) => a.rankOrder - b.rankOrder);
  }

  async listAllWithSignedUrls(): Promise<DsoLibraryRecord[]> {
    return this.listAll();
  }

  async listPublicPublished(): Promise<DsoLibraryRecord[]> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    if (!this.settings.publicLibraryEnabled) return [];
    return Array.from(this.records.values())
      .filter(
        (r) =>
          r.isPublished &&
          r.verificationStatus === 'approved' &&
          r.availabilityStatus === 'available' &&
          Boolean(r.publicUrl)
      )
      .map((r) => structuredClone(r));
  }

  async getById(id: string): Promise<DsoLibraryRecord | null> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    const found = this.records.get(id);
    return found ? structuredClone(found) : null;
  }

  async upsertRecord(record: DsoLibraryRecord): Promise<DsoLibraryRecord> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    const saved = structuredClone(record);
    saved.updatedAt = new Date().toISOString();
    this.records.set(saved.id, saved);
    return structuredClone(saved);
  }

  async bulkInsertMissing(records: DsoLibraryRecord[]): Promise<{ inserted: number; skipped: number }> {
    if (this.simulateOutage) throw new RepositoryError('DB outage', 503, 'DB_ERROR');
    let inserted = 0;
    let skipped = 0;
    for (const r of records) {
      if (this.records.has(r.id)) {
        skipped += 1;
      } else {
        this.records.set(r.id, structuredClone(r));
        inserted += 1;
      }
    }
    return { inserted, skipped };
  }

  async uploadPhotoToStorage(
    storagePath: string,
    buffer: Buffer,
    contentType: string
  ): Promise<{ publicUrl: string }> {
    if (this.simulateOutage) throw new RepositoryError('Storage outage', 502, 'STORAGE_UPLOAD_ERROR');
    const clean = storagePath.replace(/^\/+/, '');
    const publicUrl = `https://demo-project.supabase.co/storage/v1/object/sign/dso-photos/${clean}?token=test-signed-token`;
    this.storageObjects.set(clean, { buffer, contentType, publicUrl });
    return { publicUrl };
  }

  async checkStorageObjectExists(storagePath: string): Promise<boolean> {
    return this.storageObjects.has(storagePath.replace(/^\/+/, ''));
  }

  async listStorageObjects(folder = 'top150'): Promise<Set<string>> {
    const prefix = folder.replace(/^\/+|\/+$/g, '');
    const out = new Set<string>();
    for (const key of this.storageObjects.keys()) {
      if (!prefix || key.startsWith(`${prefix}/`)) {
        out.add(key);
      }
    }
    return out;
  }
}

function buildMinimalPng(width: number, height: number): Buffer {
  const buf = Buffer.alloc(32);
  // PNG signature
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  buf[24] = 8;
  buf[25] = 2;
  return buf;
}

function buildMinimalJpeg(width: number, height: number): Buffer {
  // SOI + APP0 (length 4) + SOF0 (length 11: prec + h + w + comps) + EOI
  const buf = Buffer.alloc(24);
  buf[0] = 0xff;
  buf[1] = 0xd8; // SOI
  buf[2] = 0xff;
  buf[3] = 0xe0; // APP0
  buf.writeUInt16BE(4, 4);
  buf[8] = 0xff;
  buf[9] = 0xc0; // SOF0
  buf.writeUInt16BE(11, 10);
  buf[12] = 8; // precision
  buf.writeUInt16BE(height, 13);
  buf.writeUInt16BE(width, 15);
  buf[17] = 3; // components
  return buf;
}

test('TOP 150 DSO catalog has exactly 150 unique objects, excludes milky-way, and includes all mandatory showcase targets', () => {
  const top150 = getTop150EncyclopediaArticles();
  assert.equal(top150.length, 150);

  const uniqueIds = new Set(top150.map((a) => a.id));
  assert.equal(uniqueIds.size, 150);
  assert.equal(uniqueIds.has('milky-way'), false);

  const requiredTargets = [
    'm31-andromeda',
    'm42-orion',
    'pleiades-m45',
    'ngc-1499',
    'm51',
    'm57',
    'm13-hercules',
  ];
  for (const id of requiredTargets) {
    assert.ok(uniqueIds.has(id), `Expected ${id} in TOP 150 catalog`);
  }

  const seed = buildSeedDsoLibraryRecords();
  assert.equal(seed.length, 150);
  assert.ok(seed.every((r) => r.isPublished === false));
});

test('parseImageBinaryMetadata extracts true pixel dimensions and rejects HTML or truncated data', () => {
  const png = parseImageBinaryMetadata(buildMinimalPng(1600, 1200));
  assert.ok(png);
  assert.equal(png.format, 'png');
  assert.equal(png.width, 1600);
  assert.equal(png.height, 1200);
  assert.equal(png.sha256.length, 64);

  const jpeg = parseImageBinaryMetadata(buildMinimalJpeg(1280, 960));
  assert.ok(jpeg);
  assert.equal(jpeg.format, 'jpeg');
  assert.equal(jpeg.width, 1280);
  assert.equal(jpeg.height, 960);

  assert.equal(parseImageBinaryMetadata(Buffer.from('<html><body>Not an image</body></html>')), null);
  assert.equal(parseImageBinaryMetadata(Buffer.alloc(10)), null);
});

test('evaluateDsoCandidateMatch blocks Moon textures, diagrams, tiny thumbnails, and catalog number confusion', () => {
  const m31 = {
    id: 'm31-andromeda',
    name: 'Galaxia v Andromede (M31)',
    nameEn: 'Andromeda Galaxy (M31)',
    catalogDesignations: ['M31', 'NGC 224', 'PGC 2557'],
  };

  const good = evaluateDsoCandidateMatch(
    m31,
    'Andromeda Galaxy M31 (NGC 224) Wide Field Astrophotograph',
    'Deep sky optical exposure of Messier 31 by ESO / Wikimedia',
    1280,
    853
  );
  assert.equal(good.accepted, true);

  const moonReject = evaluateDsoCandidateMatch(
    m31,
    'Full Moon and M31 scale comparison diagram',
    'Angular size diagram comparing Moon against Andromeda',
    1200,
    900
  );
  assert.equal(moonReject.accepted, false);

  const m32Mismatch = evaluateDsoCandidateMatch(
    m31,
    'Messier 32 satellite galaxy NGC 221',
    'Elliptical galaxy M32 companion observed by Hubble',
    1200,
    900
  );
  assert.equal(m32Mismatch.accepted, false);

  const tinyReject = evaluateDsoCandidateMatch(
    m31,
    'M31 Andromeda thumbnail',
    'M31 galaxy',
    200,
    150
  );
  assert.equal(tinyReject.accepted, false);
});

test('isAllowedDsoDownloadUrl prevents SSRF to private hosts and allows official astro archives', () => {
  assert.equal(isAllowedDsoDownloadUrl('https://esahubble.org/media/archives/images/screen/heic0601a.jpg'), true);
  assert.equal(isAllowedDsoDownloadUrl('https://upload.wikimedia.org/wikipedia/commons/9/98/Andromeda.jpg'), true);
  assert.equal(isAllowedDsoDownloadUrl('https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/960px-Pleiades_large.jpg'), true);
  assert.equal(isAllowedDsoDownloadUrl('https://images-assets.nasa.gov/image/PIA00001/PIA00001~medium.jpg'), true);
  assert.equal(isAllowedDsoDownloadUrl('http://esahubble.org/image.jpg'), false);
  assert.equal(isAllowedDsoDownloadUrl('https://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isAllowedDsoDownloadUrl('https://localhost:3000/secret.jpg'), false);
  assert.equal(isAllowedDsoDownloadUrl('https://evil.example.com/fake.jpg'), false);
});

test('Migration 012 enforces non-destructive DSO schema, RLS, public_library_enabled staging gate, and Storage bucket', () => {
  const migrationPath = path.resolve(process.cwd(), 'supabase/migrations/012_dso_photo_library.sql');
  const sql = fs.readFileSync(migrationPath, 'utf8');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.dso_library_settings/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.dso_photo_library/i);
  assert.match(sql, /public_library_enabled boolean NOT NULL DEFAULT false/i);
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /REVOKE ALL ON public\.dso_photo_library FROM PUBLIC, anon, authenticated/i);
  assert.match(sql, /GRANT SELECT ON public\.dso_photo_library TO anon, authenticated/i);
  assert.match(sql, /VALUES \(\s*'dso-photos',\s*'dso-photos',\s*false,/i);
  assert.doesNotMatch(sql, /CREATE POLICY "dso_photos_storage_public_read"/i);
  const repositorySource = fs.readFileSync(path.resolve(process.cwd(), 'src/server/dsoRepository.ts'), 'utf8');
  assert.match(repositorySource, /createSignedUrl\(/);
  assert.doesNotMatch(repositorySource, /getPublicUrl\(/);
  assert.match(sql, /UPDATE public\.dso_photo_library SET public_url = ''/i);
});

test('DSO API router enforces 401 admin auth, staged public gate, metadata recalibration, and DB outage handling', async () => {
  const previousAdminKey = process.env.ADMIN_ACCESS_KEY;
  process.env.ADMIN_ACCESS_KEY = 'test-orion-dso-admin-key-2026';

  const repo = new InMemoryDsoPhotoRepo();
  const service = new DsoLibraryService(repo);
  const app = express();
  app.use(express.json());
  app.use('/api', createApiRouter({ dsoService: service }));

  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const port = (server.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Public gate returns empty list while staging is disabled and sets no-store Cache-Control
    const pubInitial = await fetch(`${base}/dso-photos`);
    assert.equal(pubInitial.status, 200);
    assert.match(pubInitial.headers.get('cache-control') || '', /no-store/i);
    const pubInitialJson = (await pubInitial.json()) as {
      ok: boolean;
      publicLibraryEnabled: boolean;
      photos: unknown[];
    };
    assert.equal(pubInitialJson.ok, true);
    assert.equal(pubInitialJson.publicLibraryEnabled, false);
    assert.equal(pubInitialJson.photos.length, 0);

    // Public API must never allow modifying DSO visibility settings
    const pubPostAttempt = await fetch(`${base}/dso-photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true }),
    });
    assert.ok(pubPostAttempt.status >= 400);

    // 2. Unauthenticated admin endpoints reject with 401
    for (const [method, url] of [
      ['GET', `${base}/admin/dso-photos`],
      ['GET', `${base}/admin/dso-photos/report`],
      ['POST', `${base}/admin/dso-photos/sync-catalog`],
      ['POST', `${base}/admin/dso-photos/prepare-top150`],
      ['POST', `${base}/admin/dso-photos/verify-uploaded`],
      ['POST', `${base}/admin/dso-photos/m31-andromeda/search`],
      ['POST', `${base}/admin/dso-photos/m31-andromeda/apply`],
      ['POST', `${base}/admin/dso-photos/m31-andromeda/reverify`],
      ['PUT', `${base}/admin/dso-photos/m31-andromeda`],
      ['POST', `${base}/admin/dso-photos/publish-toggle`],
    ]) {
      const unauth = await fetch(url, { method });
      assert.equal(unauth.status, 401, `Expected 401 for ${method} ${url}`);
    }

    // 3. Admin login
    const loginRes = await fetch(`${base}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'test-orion-dso-admin-key-2026' }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = (await loginRes.json()) as { token: string };
    assert.ok(token);
    const authHeaders = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // 4. Sync TOP 150 seed catalog into DB
    const syncRes = await fetch(`${base}/admin/dso-photos/sync-catalog`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ includeExtended: false }),
    });
    assert.equal(syncRes.status, 200);
    const syncJson = (await syncRes.json()) as { inserted: number; total: number };
    assert.equal(syncJson.inserted, 150);
    assert.equal(syncJson.total, 150);

    // 5. Fail-closed toggle when zero photos are verified & stored in Supabase Storage
    const prematureToggle = await fetch(`${base}/admin/dso-photos/publish-toggle`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ enabled: true }),
    });
    assert.equal(prematureToggle.status, 400);

    // 6. Simulate verified Storage upload for M31 with exact 1280x853 dimensions, then edit metadata
    const m31 = await repo.getById('m31-andromeda');
    assert.ok(m31);
    const m31Buffer = buildMinimalJpeg(1280, 853);
    const m31Metadata = parseImageBinaryMetadata(m31Buffer);
    assert.ok(m31Metadata);
    const uploaded = await repo.uploadPhotoToStorage(
      'top150/m31-andromeda.jpg',
      m31Buffer,
      'image/jpeg'
    );
    await repo.upsertRecord({
      ...m31,
      storagePath: 'top150/m31-andromeda.jpg',
      publicUrl: uploaded.publicUrl,
      width: 1280,
      height: 853,
      format: 'jpeg',
      sha256: m31Metadata.sha256,
      verificationStatus: 'approved',
      availabilityStatus: 'available',
    });

    const editRes = await fetch(`${base}/admin/dso-photos/m31-andromeda`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ angularSizeArcmin: 178, orientationDeg: 35 }),
    });
    assert.equal(editRes.status, 200);
    const editJson = (await editRes.json()) as { record: DsoLibraryRecord };
    assert.ok(Math.abs(editJson.record.wcsCalibration.pixscale - (178 * 60) / 1280) < 0.01);

    // Public endpoint must STILL hide photos until admin activates stage 1
    const stillStaged = await fetch(`${base}/dso-photos`);
    const stillStagedJson = (await stillStaged.json()) as { publicLibraryEnabled: boolean; photos: unknown[] };
    assert.equal(stillStagedJson.publicLibraryEnabled, false);
    assert.equal(stillStagedJson.photos.length, 0);

    // 7. Activate public DSO library explicitly
    const activateRes = await fetch(`${base}/admin/dso-photos/publish-toggle`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ enabled: true }),
    });
    assert.equal(activateRes.status, 200);

    const pubActive = await fetch(`${base}/dso-photos`);
    const pubActiveJson = (await pubActive.json()) as {
      publicLibraryEnabled: boolean;
      photos: DsoLibraryRecord[];
    };
    assert.equal(pubActiveJson.publicLibraryEnabled, true);
    assert.equal(pubActiveJson.photos.length, 1);
    assert.equal(pubActiveJson.photos[0].id, 'm31-andromeda');

    // Fresh service instance reading same DB preserves enabled state
    const restartedService = new DsoLibraryService(repo);
    const afterRestartEnabled = await restartedService.getPublicPhotos();
    assert.equal(afterRestartEnabled.publicLibraryEnabled, true);
    assert.equal(afterRestartEnabled.photos.length, 1);

    // 8. Disabling the library stops the public endpoint from issuing new photo links
    const deactivateRes = await fetch(`${base}/admin/dso-photos/publish-toggle`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ enabled: false }),
    });
    assert.equal(deactivateRes.status, 200);
    const disabledAgain = await fetch(`${base}/dso-photos`);
    const disabledAgainJson = (await disabledAgain.json()) as { publicLibraryEnabled: boolean; photos: unknown[] };
    assert.equal(disabledAgainJson.publicLibraryEnabled, false);
    assert.equal(disabledAgainJson.photos.length, 0);

    const afterRestartDisabled = await restartedService.getPublicPhotos();
    assert.equal(afterRestartDisabled.publicLibraryEnabled, false);
    assert.equal(afterRestartDisabled.photos.length, 0);

    // 9. Legacy pre-feature publicLibraryEnabled=true resets cleanly to OFF once, while explicit admin choice persists
    repo.settings = {
      id: 'global',
      publicLibraryEnabled: true,
      stageLabel: 'Legacy test',
    };
    const legacyCheck = await restartedService.getPublicPhotos();
    assert.equal(legacyCheck.publicLibraryEnabled, false);
    assert.equal(legacyCheck.photos.length, 0);
    assert.equal(repo.settings.lastSyncSummary?.visibilityManagedByAdmin, true);

    // Explicit admin enable persists across restarts
    await fetch(`${base}/admin/dso-photos/publish-toggle`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ enabled: true }),
    });
    const afterExplicitEnable = await new DsoLibraryService(repo).getPublicPhotos();
    assert.equal(afterExplicitEnable.publicLibraryEnabled, true);
    assert.equal(afterExplicitEnable.photos.length, 1);

    // 10. Stats integrity check
    const stats = computeDsoLibraryStats(await repo.listAll());
    assert.equal(stats.top150Count, 150);
    assert.equal(stats.storedInSupabase, 1);

    // 9. Simulated DB outage returns HTTP 503 cleanly on admin mutations
    repo.simulateOutage = true;
    const outageRes = await fetch(`${base}/admin/dso-photos/m31-andromeda`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ orientationDeg: 40 }),
    });
    assert.equal(outageRes.status, 503);
  } finally {
    server.close();
    if (previousAdminKey === undefined) delete process.env.ADMIN_ACCESS_KEY;
    else process.env.ADMIN_ACCESS_KEY = previousAdminKey;
  }
});

test('isAllowedDsoLicense and verifyDsoPreUploadIdentity enforce open licensing and catalog identity rules', () => {
  assert.equal(isAllowedDsoLicense('Public Domain (NASA)').acceptable, true);
  assert.equal(isAllowedDsoLicense('CC BY-SA 4.0').acceptable, true);
  assert.equal(isAllowedDsoLicense('CC0').acceptable, true);
  assert.equal(isAllowedDsoLicense('Fair Use').acceptable, false);
  assert.equal(isAllowedDsoLicense('All Rights Reserved').acceptable, false);
  assert.equal(isAllowedDsoLicense('CC BY-NC 4.0').acceptable, false);
  assert.equal(isAllowedDsoLicense('').acceptable, false);

  const m31 = {
    id: 'm31-andromeda',
    name: 'Galaxia v Andromede (M31)',
    nameEn: 'Andromeda Galaxy (M31)',
    catalogDesignations: ['M31', 'NGC 224'],
  };

  assert.equal(
    verifyDsoPreUploadIdentity(m31, {
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Andromeda_Galaxy.jpg/1280px-Andromeda_Galaxy.jpg',
      title: 'Andromeda Galaxy M31',
      width: 1280,
      height: 853,
      isCuratedPrimary: true,
    }).accepted,
    true
  );

  assert.equal(
    verifyDsoPreUploadIdentity(m31, {
      url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Moon_phase_diagram.jpg',
      title: 'Andromeda Galaxy',
      width: 1280,
      height: 853,
      isCuratedPrimary: true,
    }).accepted,
    false
  );

  assert.equal(
    verifyDsoPreUploadIdentity(m31, {
      url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/M104_Sombrero_Galaxy.jpg',
      title: 'Andromeda',
      width: 1280,
      height: 853,
      isCuratedPrimary: true,
    }).accepted,
    false
  );
});

test('verifyUploadedLibrary and getIngestionReport audit Storage existence, SHA-256 duplicates, and DB parity', async () => {
  const repo = new InMemoryDsoPhotoRepo();
  const service = new DsoLibraryService(repo);
  await service.syncCatalogSeed(false);

  const m31 = await repo.getById('m31-andromeda');
  const m42 = await repo.getById('m42-orion');
  const m45 = await repo.getById('pleiades-m45');
  assert.ok(m31 && m42 && m45);

  const m31Buf = buildMinimalJpeg(1280, 853);
  const m31Meta = parseImageBinaryMetadata(m31Buf);
  assert.ok(m31Meta);
  const up1 = await repo.uploadPhotoToStorage('top150/m31-andromeda.jpg', m31Buf, 'image/jpeg');
  await repo.upsertRecord({
    ...m31,
    storagePath: 'top150/m31-andromeda.jpg',
    publicUrl: up1.publicUrl,
    width: m31Meta.width,
    height: m31Meta.height,
    format: m31Meta.format,
    fileSizeBytes: m31Meta.fileSizeBytes,
    sha256: m31Meta.sha256,
    verificationStatus: 'approved',
    availabilityStatus: 'available',
    isPublished: false,
  });

  // Simulate DB record claiming an uploaded file that is MISSING in Storage
  await repo.upsertRecord({
    ...m42,
    storagePath: 'top150/m42-orion.jpg',
    publicUrl: 'https://demo-project.supabase.co/storage/v1/object/public/dso-photos/top150/m42-orion.jpg',
    width: 1200,
    height: 900,
    format: 'jpeg',
    sha256: 'abc123missing',
    verificationStatus: 'approved',
    availabilityStatus: 'available',
  });

  // Simulate duplicate SHA-256 file in Storage on M45 matching M31
  const upDup = await repo.uploadPhotoToStorage('top150/pleiades-m45.jpg', m31Buf, 'image/jpeg');
  await repo.upsertRecord({
    ...m45,
    storagePath: 'top150/pleiades-m45.jpg',
    publicUrl: upDup.publicUrl,
    width: m31Meta.width,
    height: m31Meta.height,
    format: m31Meta.format,
    fileSizeBytes: m31Meta.fileSizeBytes,
    sha256: m31Meta.sha256,
    verificationStatus: 'approved',
    availabilityStatus: 'available',
  });

  // Run post-upload verification (skip external HTTP check against fake demo-project domain)
  const verification = await service.verifyUploadedLibrary({ checkCdnHttp: false, scope: 'top150' });
  assert.equal(verification.verifiedCount, 1);
  assert.equal(verification.duplicateHashesFound, 1);
  assert.equal(verification.invalidCount, 2);
  assert.equal(verification.report.uploaded.length, 1);
  assert.equal(verification.report.uploaded[0].id, 'm31-andromeda');
  assert.equal(verification.report.invalid.length, 2);
  assert.equal(verification.report.publicLibraryEnabled, false);

  const report = await service.getIngestionReport({ includeExtended: false, verifyStorage: true });
  assert.equal(report.summary.verifiedStorageFiles, 2);
  assert.equal(report.uploaded.length, 1);
  assert.equal(report.invalid.length, 2);
});

test('dsoRepository uses exact migration 012 column name is_top150 and checks both tables', () => {
  const repoSource = fs.readFileSync(path.resolve(process.cwd(), 'src/server/dsoRepository.ts'), 'utf8');
  assert.equal(repoSource.includes('is_top_150'), false);
  assert.ok(repoSource.includes('is_top150'));
  assert.ok(repoSource.includes('dso_library_settings'));
  assert.ok(repoSource.includes('dso_photo_library'));
});

