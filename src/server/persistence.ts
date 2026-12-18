import { INITIAL_MAGAZINE_ARTICLES, MAGAZINE_CATEGORIES, STATIC_MAGAZINE_EVENTS } from '../data/magazineData';
import { MagazineArticle } from '../types/magazine';
import {
  buildMagazineSitemapXml,
  getPublicArticles,
  transitionArticleStatus,
  validateArticleForPublish,
} from '../utils/magazineLogic';
import {
  enforceEditorialInvariants,
  MagazineRepository,
  RepositoryError,
  SupabaseMagazineRepository,
  validateAndSanitizeArticleInput,
} from './magazineRepository';
import { checkSupabaseHealth, getServerSupabaseClient } from './supabase';

export interface MagazineReadResult {
  articles: MagazineArticle[];
  source: 'supabase' | 'fallback';
  dbAvailable: boolean;
  configured: boolean;
  warning?: string;
}

export interface MagazineMutationResult {
  article: MagazineArticle;
  source: 'supabase';
}

export class MagazinePersistenceService {
  private readonly repoFactory: () => MagazineRepository;

  constructor(repoOverride?: MagazineRepository) {
    this.repoFactory = () =>
      repoOverride ?? new SupabaseMagazineRepository(getServerSupabaseClient());
  }

  private getRepo(): MagazineRepository {
    return this.repoFactory();
  }

  async getStatus(): Promise<{
    configured: boolean;
    available: boolean;
    tableReady: boolean;
    message: string;
  }> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      return {
        configured: false,
        available: false,
        tableReady: false,
        message: 'Supabase na serveri nie je nakonfigurované (chýba SUPABASE_URL alebo SUPABASE_SECRET_KEY).',
      };
    }
    const conn = await repo.checkConnection();
    if (!conn.available) {
      const health = await checkSupabaseHealth();
      return {
        configured: true,
        available: false,
        tableReady: health.tableReady,
        message: conn.message || health.message,
      };
    }
    return {
      configured: true,
      available: true,
      tableReady: true,
      message: conn.message,
    };
  }

  /**
   * Non-destructively merges DB records with seed fallback only when DB is empty or missing seed entries.
   * Existing DB records are never overwritten.
   */
  private mergeSeedWithDb(dbArticles: MagazineArticle[]): MagazineArticle[] {
    const byId = new Map<string, MagazineArticle>();
    for (const dbArt of dbArticles) {
      byId.set(dbArt.id, enforceEditorialInvariants(dbArt));
    }
    const existingSlugs = new Set(Array.from(byId.values()).map((a) => a.slug));
    for (const seed of INITIAL_MAGAZINE_ARTICLES) {
      if (!byId.has(seed.id) && !existingSlugs.has(seed.slug)) {
        byId.set(seed.id, enforceEditorialInvariants(seed));
        existingSlugs.add(seed.slug);
      }
    }
    return Array.from(byId.values()).sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    );
  }

  async getPublicArticlesFeed(): Promise<MagazineReadResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      return {
        articles: getPublicArticles(INITIAL_MAGAZINE_ARTICLES).filter((a) => a.approvedByAdmin),
        source: 'fallback',
        dbAvailable: false,
        configured: false,
        warning: 'Databáza nie je nakonfigurovaná, zobrazujú sa predvolené publikované články.',
      };
    }

    try {
      const dbArticles = await repo.listAll();
      const merged = dbArticles.length > 0 ? this.mergeSeedWithDb(dbArticles) : INITIAL_MAGAZINE_ARTICLES;
      const publicOnly = getPublicArticles(merged).filter((a) => Boolean(a.approvedByAdmin));
      return {
        articles: publicOnly,
        source: 'supabase',
        dbAvailable: true,
        configured: true,
      };
    } catch {
      return {
        articles: getPublicArticles(INITIAL_MAGAZINE_ARTICLES).filter((a) => a.approvedByAdmin),
        source: 'fallback',
        dbAvailable: false,
        configured: true,
        warning: 'Výpadok databázy Supabase: verejný feed používa bezpečnú záložnú verziu.',
      };
    }
  }

  async getPublicArticleBySlug(slug: string): Promise<MagazineArticle | null> {
    const feed = await this.getPublicArticlesFeed();
    return feed.articles.find((a) => a.slug === slug) || null;
  }

  async getPublicSitemapXml(baseOrigin = 'https://observatorium-orion.sk'): Promise<string> {
    const feed = await this.getPublicArticlesFeed();
    return buildMagazineSitemapXml(
      feed.articles,
      MAGAZINE_CATEGORIES,
      STATIC_MAGAZINE_EVENTS,
      baseOrigin
    );
  }

  async getAdminArticles(): Promise<MagazineReadResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      return {
        articles: INITIAL_MAGAZINE_ARTICLES.map((a) => enforceEditorialInvariants(a)),
        source: 'fallback',
        dbAvailable: false,
        configured: false,
        warning: 'Supabase nie je na serveri nakonfigurované. Zmeny nemožno trvalo uložiť do databázy.',
      };
    }

    try {
      const dbArticles = await repo.listAll();
      const articles = dbArticles.length > 0 ? this.mergeSeedWithDb(dbArticles) : INITIAL_MAGAZINE_ARTICLES;
      return {
        articles,
        source: 'supabase',
        dbAvailable: true,
        configured: true,
      };
    } catch {
      return {
        articles: INITIAL_MAGAZINE_ARTICLES.map((a) => enforceEditorialInvariants(a)),
        source: 'fallback',
        dbAvailable: false,
        configured: true,
        warning: 'Databáza Supabase je momentálne nedostupná. Zápis do databázy nie je možný.',
      };
    }
  }

  async createArticle(rawInput: unknown): Promise<MagazineMutationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    const validated = validateAndSanitizeArticleInput(rawInput, { requireId: false });
    if (!validated.ok) {
      throw new RepositoryError(validated.error, 400, 'VALIDATION_ERROR');
    }

    // Never allow creation endpoint to directly auto-publish AI articles or bypass approval
    const candidate = validated.article.generatedByAi
      ? enforceEditorialInvariants({
          ...validated.article,
          status: 'Čaká na schválenie',
          approvedByAdmin: false,
        })
      : validated.article;

    if (candidate.status === 'Publikované') {
      const pubCheck = validateArticleForPublish(candidate);
      if (!pubCheck.ok) {
        throw new RepositoryError(pubCheck.error, 400, 'VALIDATION_ERROR');
      }
    }

    const existing = await repo.listAll();
    if (existing.some((a) => a.id === candidate.id || a.slug === candidate.slug)) {
      throw new RepositoryError(
        'Článok s rovnakým identifikátorom (id) alebo slugom už existuje.',
        409,
        'DUPLICATE_ARTICLE'
      );
    }

    const created = await repo.create(candidate);
    return { article: created, source: 'supabase' };
  }

  async updateArticle(id: string, rawInput: unknown): Promise<MagazineMutationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    let existingArticle = await repo.getById(id);
    if (!existingArticle) {
      const seed = INITIAL_MAGAZINE_ARTICLES.find((a) => a.id === id);
      if (!seed) {
        throw new RepositoryError('Článok na úpravu sa v databáze nenašiel.', 404, 'NOT_FOUND');
      }
      existingArticle = await repo.create(seed);
    }

    const mergedPayload = {
      ...existingArticle,
      ...(rawInput && typeof rawInput === 'object' ? (rawInput as Record<string, unknown>) : {}),
      id,
    };
    const validated = validateAndSanitizeArticleInput(mergedPayload, { requireId: true });
    if (!validated.ok) {
      throw new RepositoryError(validated.error, 400, 'VALIDATION_ERROR');
    }

    // Preserve approval guard on edit unless explicitly approved via admin approve action
    const candidate = enforceEditorialInvariants({
      ...validated.article,
      approvedByAdmin: existingArticle.approvedByAdmin,
      status:
        !existingArticle.approvedByAdmin && validated.article.status === 'Publikované'
          ? existingArticle.generatedByAi
            ? 'Čaká na schválenie'
            : 'Rozpracované'
          : validated.article.status,
    });

    const all = await repo.listAll();
    if (all.some((a) => a.id !== id && a.slug === candidate.slug)) {
      throw new RepositoryError('Iný článok už používa rovnaký slug.', 409, 'DUPLICATE_SLUG');
    }

    const updated = await repo.update(id, candidate);
    return { article: updated, source: 'supabase' };
  }

  async approveArticle(id: string, publish = false): Promise<MagazineMutationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    let existing = await repo.getById(id);
    if (!existing) {
      // Allow seamless first-time persist of an existing seed article when approved by admin
      const seed = INITIAL_MAGAZINE_ARTICLES.find((a) => a.id === id);
      if (!seed) {
        throw new RepositoryError('Článok neexistuje.', 404, 'NOT_FOUND');
      }
      existing = await repo.create(seed);
    }

    const nextStatus = publish ? 'Publikované' : 'Schválené';
    if (publish) {
      const check = validateArticleForPublish(existing);
      if (!check.ok) {
        throw new RepositoryError(check.error, 400, 'VALIDATION_ERROR');
      }
    }

    const nextArticle = enforceEditorialInvariants(
      transitionArticleStatus(
        { ...existing, approvedByAdmin: true },
        nextStatus,
        { archived: false }
      )
    );

    const updated = await repo.update(id, nextArticle);
    return { article: updated, source: 'supabase' };
  }

  async unapproveArticle(id: string): Promise<MagazineMutationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    let existing = await repo.getById(id);
    if (!existing) {
      const seed = INITIAL_MAGAZINE_ARTICLES.find((a) => a.id === id);
      if (!seed) {
        throw new RepositoryError('Článok neexistuje.', 404, 'NOT_FOUND');
      }
      existing = await repo.create(seed);
    }

    const nextArticle: MagazineArticle = {
      ...existing,
      status: existing.generatedByAi ? 'Čaká na schválenie' : 'Rozpracované',
      approvedByAdmin: false,
    };

    const updated = await repo.update(id, nextArticle);
    return { article: updated, source: 'supabase' };
  }

  async archiveArticle(id: string): Promise<MagazineMutationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    let existing = await repo.getById(id);
    if (!existing) {
      const seed = INITIAL_MAGAZINE_ARTICLES.find((a) => a.id === id);
      if (!seed) {
        throw new RepositoryError('Článok neexistuje.', 404, 'NOT_FOUND');
      }
      existing = await repo.create(seed);
    }

    const nextArticle = transitionArticleStatus(existing, existing.status, { archived: true });
    const updated = await repo.update(id, nextArticle);
    return { article: updated, source: 'supabase' };
  }

  async restoreArticle(id: string): Promise<MagazineMutationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    let existing = await repo.getById(id);
    if (!existing) {
      const seed = INITIAL_MAGAZINE_ARTICLES.find((a) => a.id === id);
      if (!seed) {
        throw new RepositoryError('Článok neexistuje.', 404, 'NOT_FOUND');
      }
      existing = await repo.create(seed);
    }

    const nextArticle = enforceEditorialInvariants(
      transitionArticleStatus(existing, existing.status, { archived: false })
    );
    const updated = await repo.update(id, nextArticle);
    return { article: updated, source: 'supabase' };
  }

  async deleteArticle(id: string): Promise<{ deleted: boolean }> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    const deleted = await repo.delete(id);
    if (!deleted) {
      throw new RepositoryError('Článok na odstránenie sa nenašiel.', 404, 'NOT_FOUND');
    }
    return { deleted: true };
  }

  async syncSeedArticles(): Promise<{ inserted: number; skipped: number }> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    return repo.seedMissing(INITIAL_MAGAZINE_ARTICLES);
  }
}
