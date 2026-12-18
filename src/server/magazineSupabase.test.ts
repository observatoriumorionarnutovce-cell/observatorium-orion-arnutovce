import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { AddressInfo } from 'node:net';
import { INITIAL_MAGAZINE_ARTICLES } from '../data/magazineData';
import { MagazineArticle } from '../types/magazine';
import { evaluateServerSupabaseEnv } from './supabase';
import {
  enforceEditorialInvariants,
  MagazineRepository,
  mapArticleToDbRow,
  mapDbRowToArticle,
  RepositoryError,
  validateAndSanitizeArticleInput,
} from './magazineRepository';
import { MagazinePersistenceService } from './persistence';
import { createApiRouter } from './apiRouter';

class InMemoryMagazineRepo implements MagazineRepository {
  public store = new Map<string, MagazineArticle>();
  public simulateOutage = false;
  public configured = true;

  constructor(seed: MagazineArticle[] = []) {
    for (const item of seed) {
      this.store.set(item.id, structuredClone(item));
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  async checkConnection(): Promise<{ available: boolean; message: string }> {
    if (!this.configured) {
      return { available: false, message: 'Not configured' };
    }
    if (this.simulateOutage) {
      return { available: false, message: 'Simulated DB outage' };
    }
    return { available: true, message: 'Connected' };
  }

  async listAll(): Promise<MagazineArticle[]> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB read outage', 503, 'DB_READ_FAILED');
    }
    return Array.from(this.store.values()).map((a) => structuredClone(a));
  }

  async getById(id: string): Promise<MagazineArticle | null> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB read outage', 503, 'DB_READ_FAILED');
    }
    const found = this.store.get(id);
    return found ? structuredClone(found) : null;
  }

  async getBySlug(slug: string): Promise<MagazineArticle | null> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB read outage', 503, 'DB_READ_FAILED');
    }
    for (const item of this.store.values()) {
      if (item.slug === slug) return structuredClone(item);
    }
    return null;
  }

  async create(article: MagazineArticle): Promise<MagazineArticle> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB write outage', 503, 'DB_WRITE_FAILED');
    }
    if (this.store.has(article.id)) {
      throw new RepositoryError('Duplicate ID', 409, 'DUPLICATE_ARTICLE');
    }
    for (const item of this.store.values()) {
      if (item.slug === article.slug) {
        throw new RepositoryError('Duplicate slug', 409, 'DUPLICATE_ARTICLE');
      }
    }
    const safe = enforceEditorialInvariants(structuredClone(article));
    this.store.set(safe.id, safe);
    return structuredClone(safe);
  }

  async update(id: string, article: MagazineArticle): Promise<MagazineArticle> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB write outage', 503, 'DB_WRITE_FAILED');
    }
    if (!this.store.has(id)) {
      throw new RepositoryError('Not found', 404, 'NOT_FOUND');
    }
    for (const item of this.store.values()) {
      if (item.id !== id && item.slug === article.slug) {
        throw new RepositoryError('Duplicate slug', 409, 'DUPLICATE_SLUG');
      }
    }
    const safe = enforceEditorialInvariants(structuredClone(article));
    this.store.set(id, safe);
    return structuredClone(safe);
  }

  async delete(id: string): Promise<boolean> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB delete outage', 503, 'DB_DELETE_FAILED');
    }
    return this.store.delete(id);
  }

  async seedMissing(seedArticles: MagazineArticle[]): Promise<{ inserted: number; skipped: number }> {
    if (this.simulateOutage) {
      throw new RepositoryError('Simulated DB seed outage', 503, 'DB_WRITE_FAILED');
    }
    let inserted = 0;
    let skipped = 0;
    const slugs = new Set(Array.from(this.store.values()).map((a) => a.slug));
    for (const seed of seedArticles) {
      if (this.store.has(seed.id) || slugs.has(seed.slug)) {
        skipped += 1;
        continue;
      }
      this.store.set(seed.id, enforceEditorialInvariants(structuredClone(seed)));
      slugs.add(seed.slug);
      inserted += 1;
    }
    return { inserted, skipped };
  }
}

async function startTestServer(persistence: MagazinePersistenceService) {
  const app = express();
  app.use(express.json({ limit: '4mb' }));
  app.use('/api', createApiRouter({ persistence }));

  return await new Promise<{
    baseUrl: string;
    close: () => Promise<void>;
  }>((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });
  });
}

test('evaluateServerSupabaseEnv enforces server-only secret key and blocks publishable/anon/HTTP URLs', () => {
  const unconfigured = evaluateServerSupabaseEnv({});
  assert.equal(unconfigured.configured, false);

  const httpBlocked = evaluateServerSupabaseEnv({
    SUPABASE_URL: 'http://example.supabase.co',
    SUPABASE_SECRET_KEY: 'sb_secret_valid_looking_key',
  });
  assert.equal(httpBlocked.configured, false);

  const pubBlocked = evaluateServerSupabaseEnv({
    SUPABASE_URL: 'https://yfekbzitudruubcgeaiw.supabase.co',
    SUPABASE_SECRET_KEY: 'sb_publishable_fake_key',
  });
  assert.equal(pubBlocked.configured, false);

  // Build synthetic anon JWT
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const anonPayload = Buffer.from(JSON.stringify({ role: 'anon' })).toString('base64url');
  const anonJwtBlocked = evaluateServerSupabaseEnv({
    SUPABASE_URL: 'https://yfekbzitudruubcgeaiw.supabase.co',
    SUPABASE_SECRET_KEY: `${header}.${anonPayload}.sig`,
  });
  assert.equal(anonJwtBlocked.configured, false);

  const validSecret = evaluateServerSupabaseEnv({
    SUPABASE_URL: 'https://yfekbzitudruubcgeaiw.supabase.co',
    SUPABASE_SECRET_KEY: 'sb_secret_test_only_123456',
  });
  assert.equal(validSecret.configured, true);
  assert.equal(validSecret.url, 'https://yfekbzitudruubcgeaiw.supabase.co');
  assert.equal(validSecret.hasSecretKey, true);
});

test('mapDbRowToArticle & validateAndSanitizeArticleInput handle snake_case, legacy fields, and XSS URL rejection', () => {
  const mappedLegacy = mapDbRowToArticle({
    id: 'art-legacy-1',
    slug: 'legacy-exoplanet-study',
    title: 'Pozorovanie exoplanéty v lýre',
    excerpt: 'Stručný popis vedeckého pozorovania exoplanéty.',
    content: 'Prvý odsek pozorovania.\n\nDruhý odsek spektrálnej analýzy.',
    category: 'vedecke-vyskumy',
    date: '2026-12-08',
    status: 'Čaká na schválenie',
    generated_by_ai: true,
    approved_by_admin: false,
    archived: false,
  });
  assert.ok(mappedLegacy);
  assert.equal(mappedLegacy.categoryId, 'vedecke-vyskumy');
  assert.equal(mappedLegacy.intro, 'Stručný popis vedeckého pozorovania exoplanéty.');
  assert.equal(mappedLegacy.sections[0].paragraphs.length, 2);
  assert.equal(mappedLegacy.status, 'Čaká na schválenie');

  // Unapproved AI row pretending to be Published must be downgraded safely
  const sanitizedForced = mapDbRowToArticle({
    id: 'art-unsafe-ai',
    slug: 'unsafe-ai',
    title: 'Pokus o neautorizovanú publikáciu',
    intro: 'Testovací článok.',
    status: 'Publikované',
    generated_by_ai: true,
    approved_by_admin: false,
  });
  assert.ok(sanitizedForced);
  assert.equal(sanitizedForced.status, 'Čaká na schválenie');

  // XSS scheme in heroImage must be rejected
  const xssCheck = validateAndSanitizeArticleInput({
    title: 'Test XSS obrany',
    intro: 'Krátky perex testovacieho článku.',
    categoryId: 'astronomicke-novinky',
    heroImage: 'javascript:alert(1)',
    sections: [{ id: 's1', heading: 'Úvod', paragraphs: ['Text sekcie'] }],
  });
  assert.equal(xssCheck.ok, false);

  const row = mapArticleToDbRow(INITIAL_MAGAZINE_ARTICLES[0]);
  assert.equal(row.id, INITIAL_MAGAZINE_ARTICLES[0].id);
  assert.equal(row.approved_by_admin, true);
  assert.equal(typeof row.article, 'object');
  assert.equal((row.article as MagazineArticle).id, INITIAL_MAGAZINE_ARTICLES[0].id);
});

test('Migration 009 SQL audit: idempotent schema, RLS enabled, zero destructive DDL/DML', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/migrations/009_magazine_articles.sql'),
    'utf8'
  );
  const noComments = sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

  assert.equal(/DROP\s+TABLE/i.test(noComments), false, 'Migration 009 must never drop tables');
  assert.equal(/TRUNCATE/i.test(noComments), false, 'Migration 009 must never truncate data');
  assert.equal(/\bDELETE\s+FROM\b/i.test(noComments), false, 'Migration 009 must never delete rows');
  assert.ok(noComments.includes('CREATE TABLE IF NOT EXISTS public.magazine_articles'));
  assert.ok(noComments.includes('ALTER TABLE public.magazine_articles ENABLE ROW LEVEL SECURITY'));
  assert.ok(noComments.includes('REVOKE ALL ON public.magazine_articles FROM PUBLIC, anon, authenticated'));
  assert.ok(noComments.includes('SET search_path = pg_catalog, public'));
});

test('Magazine HTTP API + Persistence: full auth, CRUD, approval workflow, duplicate block, and outage handling', async () => {
  const prevAdminKey = process.env.ADMIN_ACCESS_KEY;
  process.env.ADMIN_ACCESS_KEY = 'TestSuperSecretAdminKey123!';

  const repo = new InMemoryMagazineRepo(INITIAL_MAGAZINE_ARTICLES);
  const persistence = new MagazinePersistenceService(repo);
  const { baseUrl, close } = await startTestServer(persistence);

  try {
    // 1. Health & Connection Check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as Record<string, unknown>;
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.supabaseConfigured, true);
    assert.equal(healthJson.databaseAvailable, true);
    assert.equal(healthJson.databaseTableReady, true);

    // 2. Public feed returns strictly 16 published articles, zero pending/AI articles
    const pubFeedRes = await fetch(`${baseUrl}/api/magazine/articles`);
    assert.equal(pubFeedRes.status, 200);
    const pubFeed = (await pubFeedRes.json()) as { articles: MagazineArticle[]; source: string };
    assert.equal(pubFeed.source, 'supabase');
    assert.equal(pubFeed.articles.length, 16);
    assert.equal(
      pubFeed.articles.some((a) => a.id === 'art-new-01-newtonov-teleskop'),
      false,
      'Pending new articles must NEVER leak into public feed'
    );

    // Pending article slug returns 404 publicly
    const pendingSlugRes = await fetch(
      `${baseUrl}/api/magazine/articles/newtonov-zrkadlovy-teleskop-konstrukcia-kolimacia-prax`
    );
    assert.equal(pendingSlugRes.status, 404);

    // Sitemap excludes pending articles
    const sitemapRes = await fetch(`${baseUrl}/api/magazine/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.equal(sitemapXml.includes('newtonov-zrkadlovy-teleskop'), false);

    // 3. Unauthorized writes & admin reads are strictly blocked (401)
    const unauthAdminList = await fetch(`${baseUrl}/api/admin/magazine/articles`);
    assert.equal(unauthAdminList.status, 401);

    const unauthCreate = await fetch(`${baseUrl}/api/admin/magazine/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Neautorizovaný pokus', intro: 'Nikdy nesmie prejsť.' }),
    });
    assert.equal(unauthCreate.status, 401);

    const unauthApprove = await fetch(
      `${baseUrl}/api/admin/magazine/articles/art-new-01-newtonov-teleskop/approve`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ publish: true }) }
    );
    assert.equal(unauthApprove.status, 401);

    const unauthAiDraft = await fetch(`${baseUrl}/api/magazine/ai-draft`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ focusTopic: 'Mars' }),
    });
    assert.equal(unauthAiDraft.status, 401);

    // 4. Admin login with correct key
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'TestSuperSecretAdminKey123!' }),
    });
    assert.equal(loginRes.status, 200);
    const loginJson = (await loginRes.json()) as { ok: boolean; token: string };
    assert.equal(loginJson.ok, true);
    const adminHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginJson.token}`,
    };

    // Admin list returns all 23 articles
    const adminListRes = await fetch(`${baseUrl}/api/admin/magazine/articles`, { headers: adminHeaders });
    assert.equal(adminListRes.status, 200);
    const adminListJson = (await adminListRes.json()) as { articles: MagazineArticle[] };
    assert.equal(adminListJson.articles.length, 23);

    // 5. Create article & auto-publish guard for AI articles
    const aiCreateRes = await fetch(`${baseUrl}/api/admin/magazine/articles`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        id: 'art-test-ai-01',
        slug: 'test-ai-clanok',
        title: 'AI testovací objav exoplanéty',
        categoryId: 'astronomicke-novinky',
        heroImage: 'https://cdn.eso.org/images/screen/eso2304a.jpg',
        heroAlt: 'Test alt',
        intro: 'Podrobný súhrn testovacieho vedeckého objavu z archívu ESO.',
        sections: [{ id: 's1', heading: 'Analýza', paragraphs: ['Overovací text článku.'] }],
        generatedByAi: true,
        status: 'Publikované',
        approvedByAdmin: true, // Trying to force auto-publish on create
      }),
    });
    assert.equal(aiCreateRes.status, 201);
    const aiCreated = (await aiCreateRes.json()) as { article: MagazineArticle };
    assert.equal(aiCreated.article.status, 'Čaká na schválenie', 'AI draft creation must NEVER auto-publish');
    assert.equal(aiCreated.article.approvedByAdmin, false);

    // Duplicate ID / slug must return 409
    const dupRes = await fetch(`${baseUrl}/api/admin/magazine/articles`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        id: 'art-test-ai-01',
        slug: 'test-ai-clanok',
        title: 'Duplicitný pokus',
        categoryId: 'astronomicke-novinky',
        intro: 'Duplicitný perex testovacieho článku.',
        sections: [{ id: 's1', heading: 'Úvod', paragraphs: ['Text'] }],
      }),
    });
    assert.equal(dupRes.status, 409);

    // 6. Update article (edit title & intro)
    const editRes = await fetch(`${baseUrl}/api/admin/magazine/articles/art-test-ai-01`, {
      method: 'PUT',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'Upravený AI objav exoplanéty HD',
        intro: 'Aktualizovaný a overený perex článku pre čitateľov.',
      }),
    });
    assert.equal(editRes.status, 200);
    const edited = (await editRes.json()) as { article: MagazineArticle };
    assert.equal(edited.article.title, 'Upravený AI objav exoplanéty HD');
    assert.equal(edited.article.approvedByAdmin, false);

    // 7. Approve & Publish -> now visible in public feed & single slug endpoint
    const approveRes = await fetch(`${baseUrl}/api/admin/magazine/articles/art-test-ai-01/approve`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ publish: true }),
    });
    assert.equal(approveRes.status, 200);
    const approved = (await approveRes.json()) as { article: MagazineArticle };
    assert.equal(approved.article.status, 'Publikované');
    assert.equal(approved.article.approvedByAdmin, true);

    const pubAfterApprove = await fetch(`${baseUrl}/api/magazine/articles/test-ai-clanok`);
    assert.equal(pubAfterApprove.status, 200);

    // 8. Archive -> immediately disappears from public feed; Restore -> returns
    const archiveRes = await fetch(`${baseUrl}/api/admin/magazine/articles/art-test-ai-01/archive`, {
      method: 'POST',
      headers: adminHeaders,
    });
    assert.equal(archiveRes.status, 200);
    const pubWhileArchived = await fetch(`${baseUrl}/api/magazine/articles/test-ai-clanok`);
    assert.equal(pubWhileArchived.status, 404);

    const restoreRes = await fetch(`${baseUrl}/api/admin/magazine/articles/art-test-ai-01/restore`, {
      method: 'POST',
      headers: adminHeaders,
    });
    assert.equal(restoreRes.status, 200);
    const pubAfterRestore = await fetch(`${baseUrl}/api/magazine/articles/test-ai-clanok`);
    assert.equal(pubAfterRestore.status, 200);

    // 9. Unapprove -> removed from public feed again
    const unapproveRes = await fetch(`${baseUrl}/api/admin/magazine/articles/art-test-ai-01/unapprove`, {
      method: 'POST',
      headers: adminHeaders,
    });
    assert.equal(unapproveRes.status, 200);
    const pubAfterUnapprove = await fetch(`${baseUrl}/api/magazine/articles/test-ai-clanok`);
    assert.equal(pubAfterUnapprove.status, 404);

    // 10. Non-destructive seed sync does not duplicate or overwrite existing edited row
    const syncRes = await fetch(`${baseUrl}/api/admin/magazine/sync-seed`, {
      method: 'POST',
      headers: adminHeaders,
    });
    assert.equal(syncRes.status, 200);
    const syncJson = (await syncRes.json()) as { inserted: number; skipped: number };
    assert.equal(syncJson.inserted, 0);
    assert.equal(syncJson.skipped, 23);

    // 11. Authorized delete removes article
    const deleteRes = await fetch(`${baseUrl}/api/admin/magazine/articles/art-test-ai-01`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    assert.equal(deleteRes.status, 200);
    assert.equal(repo.store.has('art-test-ai-01'), false);

    // 12. DB outage handling: admin write returns 503 with honest error, public read falls back cleanly
    repo.simulateOutage = true;
    const outageWriteRes = await fetch(`${baseUrl}/api/admin/magazine/articles`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'Pokus počas výpadku DB',
        categoryId: 'astronomicke-novinky',
        intro: 'Testovanie správania aplikácie počas nedostupnosti databázy.',
        sections: [{ id: 's1', heading: 'Test', paragraphs: ['Obsah'] }],
      }),
    });
    assert.equal(outageWriteRes.status, 503);

    const outagePublicRes = await fetch(`${baseUrl}/api/magazine/articles`);
    assert.equal(outagePublicRes.status, 200);
    const outagePublicJson = (await outagePublicRes.json()) as {
      source: string;
      dbAvailable: boolean;
      articles: MagazineArticle[];
    };
    assert.equal(outagePublicJson.source, 'fallback');
    assert.equal(outagePublicJson.dbAvailable, false);
    assert.equal(outagePublicJson.articles.length, 16);
  } finally {
    await close();
    if (prevAdminKey === undefined) {
      delete process.env.ADMIN_ACCESS_KEY;
    } else {
      process.env.ADMIN_ACCESS_KEY = prevAdminKey;
    }
  }
});

test('Migration 011 SQL audit & image asset sanitization: safe schema, blocks SVG data-URI XSS, preserves license metadata', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/migrations/011_magazine_article_images.sql'),
    'utf8'
  );
  const noComments = sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal(/DROP\s+|TRUNCATE|DELETE\s+FROM/i.test(noComments), false);
  assert.ok(noComments.includes('ADD COLUMN IF NOT EXISTS hero_image_meta'));
  assert.ok(noComments.includes('ADD COLUMN IF NOT EXISTS gallery_images'));
  assert.ok(noComments.includes('ADD COLUMN IF NOT EXISTS image_search_status'));

  // Block XSS SVG data URIs
  const svgRejected = validateAndSanitizeArticleInput({
    title: 'SVG XSS test',
    intro: 'Overovací test pre bezpečnosť obrázkových URL.',
    categoryId: 'astronomicke-novinky',
    heroImage: 'data:image/svg+xml;base64,PHN2Zy8+',
    sections: [{ id: 's1', heading: 'Úvod', paragraphs: ['Text sekcie'] }],
  });
  assert.equal(svgRejected.ok, false);

  // Preserve verified heroImageMeta and galleryImages without altering status invariant
  const validWithGallery = validateAndSanitizeArticleInput({
    title: 'Krabia hmlovina M1 vo vysokom rozlíšení',
    intro: 'Odborný článok s overenými snímkami z NASA a ESO.',
    categoryId: 'hviezdy-hmloviny-galaxie',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Crab_Nebula.jpg',
    heroAlt: 'Krabia hmlovina M1',
    heroImageMeta: {
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Crab_Nebula.jpg',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Crab_Nebula.jpg',
      title: 'Crab Nebula Hubble',
      author: 'NASA, ESA',
      source: 'NASA / Wikimedia Commons',
      license: 'Public domain',
      attributionRequired: true,
      attribution: 'Autor: NASA, ESA (Public domain)',
      alt: 'Krabia hmlovina M1',
      caption: 'Mozaika Hubblovho teleskopu',
    },
    galleryImages: [
      {
        url: 'https://images-assets.nasa.gov/image/PIA03606/PIA03606~medium.jpg',
        sourcePageUrl: 'https://images.nasa.gov/details/PIA03606',
        title: 'Crab Composite',
        author: 'NASA/CXC/SAO',
        source: 'NASA Image Library',
        license: 'Public Domain (NASA Media Guidelines)',
        attributionRequired: true,
        attribution: 'NASA/CXC/SAO',
        alt: 'Röntgenová a optická snímka',
        caption: 'Kompozitná snímka Chandra a Hubble',
      },
    ],
    generatedByAi: true,
    status: 'Čaká na schválenie',
    sections: [{ id: 's1', heading: 'Pozorovanie', paragraphs: ['Podrobný text.'] }],
  });

  assert.equal(validWithGallery.ok, true);
  if (validWithGallery.ok) {
    assert.ok(validWithGallery.article.heroImageMeta);
    assert.equal(validWithGallery.article.heroImageMeta?.license, 'Public domain');
    assert.equal(validWithGallery.article.galleryImages?.length, 1);
    assert.equal(validWithGallery.article.approvedByAdmin, false);

    const dbRow = mapArticleToDbRow(validWithGallery.article);
    const roundTrip = mapDbRowToArticle(dbRow);
    assert.ok(roundTrip?.heroImageMeta);
    assert.equal(roundTrip?.galleryImages?.length, 1);
  }
});

test('POST /api/admin/magazine/search-images strictly requires admin auth', async () => {
  const repo = new InMemoryMagazineRepo(INITIAL_MAGAZINE_ARTICLES);
  const persistence = new MagazinePersistenceService(repo);
  const { baseUrl, close } = await startTestServer(persistence);
  try {
    const res = await fetch(`${baseUrl}/api/admin/magazine/search-images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Crab Nebula M1' }),
    });
    assert.equal(res.status, 401);
  } finally {
    await close();
  }
});

test('Editorial fields round-trip (author, publishedAt, custom SEO, multiple sections) & Phase 24 unauthorized + lockout guards', async () => {
  const customValidated = validateAndSanitizeArticleInput({
    id: 'art-custom-editor-fields',
    slug: 'pozorovanie-hmloviny-orion-m42-arnutovce',
    title: 'Pozorovanie hmloviny Orion M42 z Arnutoviec',
    categoryId: 'hviezdy-hmloviny-galaxie',
    author: 'Mgr. Marek Kováč',
    publishedAt: '2026-12-15',
    heroImage: 'https://cdn.eso.org/images/screen/eso2304a.jpg',
    heroAlt: 'Veľká hmlovina v Orióne M42',
    intro: 'Praktický návod na vizuálne pozorovanie hmloviny M42 cez ďalekohľad 130/650.',
    sections: [
      { id: 's1', heading: 'Úvod k objektu M42', paragraphs: ['Prvý odsek o hmlovine Orion.'] },
      { id: 's2', heading: 'Pozorovanie v 20 mm okulári', paragraphs: ['Druhý odsek o hviezdokope Trapez.'] },
    ],
    seo: {
      seoTitle: 'Vlastný SEO titulok M42 | Observatórium Orion',
      metaDescription: 'Vlastný meta popis pre vyhľadávače o pozorovaní M42 na Spiši.',
    },
    status: 'Rozpracované',
    approvedByAdmin: true,
  });
  assert.equal(customValidated.ok, true);
  if (customValidated.ok) {
    assert.equal(customValidated.article.author, 'Mgr. Marek Kováč');
    assert.equal(customValidated.article.publishedAt, '2026-12-15');
    assert.equal(customValidated.article.sections.length, 2);
    assert.equal(customValidated.article.seo.seoTitle, 'Vlastný SEO titulok M42 | Observatórium Orion');
    assert.equal(
      customValidated.article.seo.metaDescription,
      'Vlastný meta popis pre vyhľadávače o pozorovaní M42 na Spiši.'
    );
    const roundTrip = mapDbRowToArticle(mapArticleToDbRow(customValidated.article));
    assert.ok(roundTrip);
    assert.equal(roundTrip.author, 'Mgr. Marek Kováč');
    assert.equal(roundTrip.seo.seoTitle, 'Vlastný SEO titulok M42 | Observatórium Orion');
  }

  const prevAdminKey = process.env.ADMIN_ACCESS_KEY;
  process.env.ADMIN_ACCESS_KEY = 'SecureAuditKey_2026!';
  const repo = new InMemoryMagazineRepo(INITIAL_MAGAZINE_ARTICLES);
  const persistence = new MagazinePersistenceService(repo);
  const { baseUrl, close } = await startTestServer(persistence);

  try {
    const protectedEndpoints: Array<{ method: string; path: string; body?: unknown }> = [
      { method: 'POST', path: '/api/admin/verify' },
      { method: 'POST', path: '/api/admin/change-key', body: { oldKey: 'a', newKey: 'b', confirmKey: 'b' } },
      { method: 'GET', path: '/api/admin/audit-logs' },
      { method: 'GET', path: '/api/admin/magazine/status' },
      { method: 'GET', path: '/api/admin/magazine/articles' },
      { method: 'POST', path: '/api/admin/magazine/articles', body: {} },
      { method: 'PUT', path: '/api/admin/magazine/articles/art-new-01-newtonov-teleskop', body: {} },
      { method: 'POST', path: '/api/admin/magazine/articles/art-new-01-newtonov-teleskop/approve', body: { publish: true } },
      { method: 'POST', path: '/api/admin/magazine/articles/art-new-01-newtonov-teleskop/unapprove' },
      { method: 'POST', path: '/api/admin/magazine/articles/art-new-01-newtonov-teleskop/archive' },
      { method: 'POST', path: '/api/admin/magazine/articles/art-new-01-newtonov-teleskop/restore' },
      { method: 'DELETE', path: '/api/admin/magazine/articles/art-new-01-newtonov-teleskop' },
      { method: 'POST', path: '/api/admin/magazine/sync-seed' },
    ];

    for (const ep of protectedEndpoints) {
      const noTokenRes = await fetch(`${baseUrl}${ep.path}`, {
        method: ep.method,
        headers: { 'Content-Type': 'application/json' },
        ...(ep.body ? { body: JSON.stringify(ep.body) } : {}),
      });
      assert.equal(noTokenRes.status, 401, `Expected 401 without token on ${ep.method} ${ep.path}`);

      const badTokenRes = await fetch(`${baseUrl}${ep.path}`, {
        method: ep.method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer forged_invalid_token_123',
        },
        ...(ep.body ? { body: JSON.stringify(ep.body) } : {}),
      });
      assert.equal(badTokenRes.status, 401, `Expected 401 with forged token on ${ep.method} ${ep.path}`);
    }

    // 5 failed login attempts must trigger 429 lockout
    for (let i = 1; i <= 4; i++) {
      const failRes = await fetch(`${baseUrl}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: `wrong-key-${i}` }),
      });
      assert.equal(failRes.status, 401);
    }
    const fifthFail = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'wrong-key-5' }),
    });
    assert.equal(fifthFail.status, 429);
  } finally {
    await close();
    if (prevAdminKey === undefined) {
      delete process.env.ADMIN_ACCESS_KEY;
    } else {
      process.env.ADMIN_ACCESS_KEY = prevAdminKey;
    }
  }
});

