import crypto from 'crypto';
import { MagazineArticle } from '../types/magazine';

export interface SupabaseBackupSnapshot {
  formatVersion: 1;
  projectRef: string;
  createdAt: string;
  tables: {
    magazine_articles: {
      count: number;
      rows: Array<Record<string, unknown>>;
    };
    admin_audit_logs: {
      count: number;
      rows: Array<Record<string, unknown>>;
    };
  };
  migrationFiles: Array<{
    name: string;
    sha256: string;
  }>;
  payloadSha256: string;
}

export interface BackupVerificationResult {
  ok: boolean;
  errors: string[];
  articleCount: number;
  auditLogCount: number;
  publishedCount: number;
  pendingCount: number;
  migrationCount: number;
}

export function computeBackupPayloadSha256(
  snapshotWithoutHash: Omit<SupabaseBackupSnapshot, 'payloadSha256'>
): string {
  const canonical = JSON.stringify(snapshotWithoutHash);
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

export function buildBackupSnapshot(input: {
  projectRef: string;
  createdAt?: string;
  articles: Array<Record<string, unknown>>;
  auditLogs: Array<Record<string, unknown>>;
  migrationFiles: Array<{ name: string; sha256: string }>;
}): SupabaseBackupSnapshot {
  const base: Omit<SupabaseBackupSnapshot, 'payloadSha256'> = {
    formatVersion: 1,
    projectRef: input.projectRef,
    createdAt: input.createdAt || new Date().toISOString(),
    tables: {
      magazine_articles: {
        count: input.articles.length,
        rows: input.articles,
      },
      admin_audit_logs: {
        count: input.auditLogs.length,
        rows: input.auditLogs,
      },
    },
    migrationFiles: input.migrationFiles,
  };
  return {
    ...base,
    payloadSha256: computeBackupPayloadSha256(base),
  };
}

export function verifyBackupSnapshot(snapshot: unknown): BackupVerificationResult {
  const errors: string[] = [];
  if (!snapshot || typeof snapshot !== 'object') {
    return {
      ok: false,
      errors: ['Záloha nemá platnú štruktúru JSON objektu.'],
      articleCount: 0,
      auditLogCount: 0,
      publishedCount: 0,
      pendingCount: 0,
      migrationCount: 0,
    };
  }

  const snap = snapshot as SupabaseBackupSnapshot;
  if (snap.formatVersion !== 1) {
    errors.push(`Nepodporovaná verzia formátu zálohy: ${String(snap.formatVersion)}`);
  }
  if (!snap.tables?.magazine_articles || !Array.isArray(snap.tables.magazine_articles.rows)) {
    errors.push('V zálohe chýba pole riadkov pre magazine_articles.');
  }
  if (!snap.tables?.admin_audit_logs || !Array.isArray(snap.tables.admin_audit_logs.rows)) {
    errors.push('V zálohe chýba pole riadkov pre admin_audit_logs.');
  }
  if (typeof snap.payloadSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(snap.payloadSha256)) {
    errors.push('V zálohe chýba alebo je poškodený SHA-256 kontrolný súčet.');
  } else if (snap.tables?.magazine_articles && snap.tables?.admin_audit_logs) {
    const { payloadSha256, ...rest } = snap;
    const actualHash = computeBackupPayloadSha256(rest);
    if (actualHash !== payloadSha256) {
      errors.push('Kontrolný súčet SHA-256 nesúhlasí — súbor zálohy mohol byť zmenený alebo poškodený.');
    }
  }

  const rows = Array.isArray(snap.tables?.magazine_articles?.rows)
    ? snap.tables.magazine_articles.rows
    : [];
  const auditRows = Array.isArray(snap.tables?.admin_audit_logs?.rows)
    ? snap.tables.admin_audit_logs.rows
    : [];

  if (snap.tables?.magazine_articles && snap.tables.magazine_articles.count !== rows.length) {
    errors.push('Deklarovaný počet článkov nesedí so skutočným počtom záznamov.');
  }

  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  let publishedCount = 0;
  let pendingCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] as Partial<MagazineArticle> & Record<string, unknown>;
    const id = typeof r.id === 'string' ? r.id : '';
    const slug = typeof r.slug === 'string' ? r.slug : '';
    const title = typeof r.title === 'string' ? r.title : '';
    const status = typeof r.status === 'string' ? r.status : '';
    const archived = Boolean(r.archived);
    const approved = Boolean(r.approved_by_admin ?? r.approvedByAdmin);

    if (!id || !slug || !title) {
      errors.push(`Záznam článku #${i + 1} nemá povinné polia (id, slug, title).`);
      continue;
    }
    if (seenIds.has(id)) errors.push(`Duplicitné ID článku v zálohe: ${id}`);
    if (seenSlugs.has(slug)) errors.push(`Duplicitný slug článku v zálohe: ${slug}`);
    seenIds.add(id);
    seenSlugs.add(slug);

    if (status === 'Publikované' && !approved) {
      errors.push(`Článok ${id} porušuje bezpečnostný invariant (Publikované bez schválenia adminom).`);
    }
    if (status === 'Publikované' && !archived && approved) publishedCount += 1;
    if (status === 'Čaká na schválenie' && !archived) pendingCount += 1;
  }

  return {
    ok: errors.length === 0,
    errors,
    articleCount: rows.length,
    auditLogCount: auditRows.length,
    publishedCount,
    pendingCount,
    migrationCount: Array.isArray(snap.migrationFiles) ? snap.migrationFiles.length : 0,
  };
}
