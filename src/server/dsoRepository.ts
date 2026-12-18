import { SupabaseClient } from '@supabase/supabase-js';
import {
  DsoAvailabilityStatus,
  DsoCategoryId,
  DsoLibraryRecord,
  DsoLibrarySettings,
  DsoVerificationStatus,
  DsoWcsCalibration,
} from '../types/dsoLibrary';
import { RepositoryError } from './magazineRepository';
import { evaluateServerSupabaseEnv, getServerSupabaseClient } from './supabase';

export const DSO_PHOTOS_BUCKET = 'dso-photos';
export const DSO_SETTINGS_ROW_ID = 'global';

export interface DsoReadinessStatus {
  configured: boolean;
  available: boolean;
  tableReady: boolean;
  settingsTableReady?: boolean;
  storageReady: boolean;
  message: string;
}

export interface DsoPhotoRepository {
  isConfigured(): boolean;
  checkReadiness(): Promise<DsoReadinessStatus>;
  getSettings(): Promise<DsoLibrarySettings>;
  updateSettings(patch: Partial<DsoLibrarySettings>): Promise<DsoLibrarySettings>;
  listAll(): Promise<DsoLibraryRecord[]>;
  listAllWithSignedUrls(): Promise<DsoLibraryRecord[]>;
  listPublicPublished(): Promise<DsoLibraryRecord[]>;
  getById(id: string): Promise<DsoLibraryRecord | null>;
  upsertRecord(record: DsoLibraryRecord): Promise<DsoLibraryRecord>;
  bulkInsertMissing(records: DsoLibraryRecord[]): Promise<{ inserted: number; skipped: number }>;
  uploadPhotoToStorage(
    storagePath: string,
    buffer: Buffer,
    contentType: string
  ): Promise<{ publicUrl: string }>;
  checkStorageObjectExists(storagePath: string): Promise<boolean>;
  listStorageObjects?(folder?: string): Promise<Set<string>>;
}

interface DbDsoPhotoRow {
  id: string;
  encyclopedia_id: string;
  name: string;
  name_en: string;
  catalog_designations: string[] | null;
  object_type: string;
  category: string;
  rank_order: number | null;
  is_top150: boolean | null;
  ra_deg: number;
  dec_deg: number;
  angular_size_arcmin: number;
  minor_size_arcmin: number | null;
  orientation_deg: number | null;
  wcs_calibration: DsoWcsCalibration | null;
  storage_bucket: string | null;
  storage_path: string | null;
  public_url: string | null;
  width: number | null;
  height: number | null;
  format: string | null;
  file_size_bytes: number | null;
  sha256: string | null;
  source: string | null;
  author: string | null;
  license: string | null;
  license_url: string | null;
  original_url: string | null;
  source_page_url: string | null;
  fetched_at: string | null;
  verification_status: string | null;
  availability_status: string | null;
  is_published: boolean | null;
  failure_reason: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface DbDsoSettingsRow {
  id: string;
  public_library_enabled: boolean;
  stage_label: string;
  last_sync_at: string | null;
  last_sync_summary: DsoLibrarySettings['lastSyncSummary'] | null;
  updated_at: string | null;
}

function isMissingRelationError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const code = String(err.code || '').toUpperCase();
  const msg = String(err.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

function normalizeCategory(val: string): DsoCategoryId {
  if (val === 'galaxie' || val === 'hmloviny' || val === 'hviezdokopy') return val;
  return 'hmloviny';
}

function normalizeVerificationStatus(val: string | null | undefined): DsoVerificationStatus {
  if (val === 'approved' || val === 'pending' || val === 'missing' || val === 'invalid' || val === 'rejected') {
    return val;
  }
  return 'pending';
}

function normalizeAvailabilityStatus(val: string | null | undefined): DsoAvailabilityStatus {
  if (val === 'available' || val === 'missing' || val === 'error' || val === 'pending') {
    return val;
  }
  return 'pending';
}

function mapRowToRecord(row: DbDsoPhotoRow): DsoLibraryRecord {
  return {
    id: row.id,
    encyclopediaId: row.encyclopedia_id || row.id,
    name: row.name,
    nameEn: row.name_en,
    catalogDesignations: Array.isArray(row.catalog_designations) ? row.catalog_designations : [],
    objectType: row.object_type,
    category: normalizeCategory(row.category),
    rankOrder: typeof row.rank_order === 'number' ? row.rank_order : 999,
    isTop150: Boolean(row.is_top150),
    raDeg: Number(row.ra_deg),
    decDeg: Number(row.dec_deg),
    angularSizeArcmin: Number(row.angular_size_arcmin),
    minorSizeArcmin: typeof row.minor_size_arcmin === 'number' ? row.minor_size_arcmin : undefined,
    orientationDeg: typeof row.orientation_deg === 'number' ? row.orientation_deg : 0,
    wcsCalibration: row.wcs_calibration || {
      ra: Number(row.ra_deg),
      dec: Number(row.dec_deg),
      pixscale: Number((((Number(row.angular_size_arcmin) || 15) * 60) / (row.width || 1024)).toFixed(4)),
      orientation: typeof row.orientation_deg === 'number' ? row.orientation_deg : 0,
    },
    storageBucket: row.storage_bucket || DSO_PHOTOS_BUCKET,
    storagePath: row.storage_path || `top150/${row.id}.jpg`,
    publicUrl: row.public_url || '',
    width: typeof row.width === 'number' ? row.width : undefined,
    height: typeof row.height === 'number' ? row.height : undefined,
    format:
      row.format === 'jpeg' || row.format === 'png' || row.format === 'webp'
        ? row.format
        : undefined,
    fileSizeBytes: typeof row.file_size_bytes === 'number' ? row.file_size_bytes : undefined,
    sha256: row.sha256 || undefined,
    source: row.source || '',
    author: row.author || '',
    license: row.license || '',
    licenseUrl: row.license_url || undefined,
    originalUrl: row.original_url || '',
    sourcePageUrl: row.source_page_url || undefined,
    fetchedAt: row.fetched_at || undefined,
    verificationStatus: normalizeVerificationStatus(row.verification_status),
    availabilityStatus: normalizeAvailabilityStatus(row.availability_status),
    isPublished: Boolean(row.is_published),
    failureReason: row.failure_reason || undefined,
    createdAt: row.created_at || undefined,
    updatedAt: row.updated_at || undefined,
  };
}

function mapRecordToRow(record: DsoLibraryRecord): Omit<DbDsoPhotoRow, 'created_at' | 'updated_at'> {
  return {
    id: record.id,
    encyclopedia_id: record.encyclopediaId || record.id,
    name: record.name,
    name_en: record.nameEn,
    catalog_designations: record.catalogDesignations || [],
    object_type: record.objectType,
    category: record.category,
    rank_order: record.rankOrder,
    is_top150: record.isTop150,
    ra_deg: record.raDeg,
    dec_deg: record.decDeg,
    angular_size_arcmin: record.angularSizeArcmin,
    minor_size_arcmin: record.minorSizeArcmin ?? null,
    orientation_deg: record.orientationDeg ?? 0,
    wcs_calibration: record.wcsCalibration,
    storage_bucket: record.storageBucket || DSO_PHOTOS_BUCKET,
    storage_path: record.storagePath || `top150/${record.id}.jpg`,
    // Signed URLs are temporary and must never be persisted in the database.
    public_url: '',
    width: record.width ?? null,
    height: record.height ?? null,
    format: record.format ?? null,
    file_size_bytes: record.fileSizeBytes ?? null,
    sha256: record.sha256 ?? null,
    source: record.source || '',
    author: record.author || '',
    license: record.license || '',
    license_url: record.licenseUrl ?? null,
    original_url: record.originalUrl || '',
    source_page_url: record.sourcePageUrl ?? null,
    fetched_at: record.fetchedAt ?? null,
    verification_status: record.verificationStatus,
    availability_status: record.availabilityStatus,
    is_published: Boolean(record.isPublished),
    failure_reason: record.failureReason ?? null,
  };
}

export class SupabaseDsoPhotoRepository implements DsoPhotoRepository {
  private readonly clientOverride: SupabaseClient | null;

  constructor(clientOverride?: SupabaseClient | null) {
    this.clientOverride = clientOverride ?? null;
  }

  private getClient(): SupabaseClient {
    const client = this.clientOverride ?? getServerSupabaseClient();
    if (!client) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }
    return client;
  }

  private async withSignedPhotoUrl(record: DsoLibraryRecord): Promise<DsoLibraryRecord> {
    if (!record.sha256 || !record.storagePath || record.storageBucket !== DSO_PHOTOS_BUCKET) {
      return { ...record, publicUrl: '' };
    }
    const { data, error } = await this.getClient()
      .storage.from(DSO_PHOTOS_BUCKET)
      .createSignedUrl(record.storagePath, 24 * 60 * 60);
    if (error || !data?.signedUrl) return { ...record, publicUrl: '' };
    return { ...record, publicUrl: data.signedUrl };
  }

  isConfigured(): boolean {
    if (this.clientOverride) return true;
    return evaluateServerSupabaseEnv().configured;
  }

  async checkReadiness(): Promise<DsoReadinessStatus> {
    if (!this.isConfigured()) {
      return {
        configured: false,
        available: false,
        tableReady: false,
        settingsTableReady: false,
        storageReady: false,
        message: 'Supabase na serveri nie je nakonfigurované (chýba SUPABASE_URL alebo SUPABASE_SECRET_KEY).',
      };
    }

    const client = this.getClient();
    try {
      const [tableCheck, settingsCheck, bucketCheck] = await Promise.all([
        client.from('dso_photo_library').select('id').limit(1),
        client.from('dso_library_settings').select('id').limit(1),
        client.storage.getBucket(DSO_PHOTOS_BUCKET),
      ]);

      const photoTableReady = !tableCheck.error;
      const settingsTableReady = !settingsCheck.error;
      const tableReady = photoTableReady && settingsTableReady;
      const storageReady = !bucketCheck.error && Boolean(bucketCheck.data) && bucketCheck.data.public === false;

      if ((!photoTableReady && isMissingRelationError(tableCheck.error)) || (!settingsTableReady && isMissingRelationError(settingsCheck.error))) {
        const missingParts = [
          !photoTableReady ? 'dso_photo_library' : null,
          !settingsTableReady ? 'dso_library_settings' : null,
        ]
          .filter(Boolean)
          .join(', ');
        return {
          configured: true,
          available: false,
          tableReady: false,
          settingsTableReady,
          storageReady,
          message: `V Supabase chýba migrácia 012_dso_photo_library.sql (chýbajúce tabuľky: ${missingParts}).`,
        };
      }

      if (tableCheck.error || settingsCheck.error) {
        return {
          configured: true,
          available: false,
          tableReady: false,
          settingsTableReady,
          storageReady,
          message: `Chyba pripojenia k tabuľkám DSO knižnice: ${tableCheck.error?.message || settingsCheck.error?.message}`,
        };
      }

      return {
        configured: true,
        available: !bucketCheck.data?.public,
        tableReady: true,
        settingsTableReady: true,
        storageReady,
        message: storageReady
          ? 'Supabase tabuľky dso_photo_library, dso_library_settings a súkromný Storage bucket dso-photos sú pripravené.'
          : bucketCheck.data?.public
            ? 'Storage bucket dso-photos je verejný. Aplikujte migráciu súkromného úložiska pred nahrávaním fotografií.'
            : 'Tabuľky dso_photo_library a dso_library_settings sú pripravené; Storage bucket dso-photos zatiaľ neexistuje.',
      };
    } catch {
      return {
        configured: true,
        available: false,
        tableReady: false,
        settingsTableReady: false,
        storageReady: false,
        message: 'Nepodarilo sa overiť stav databázy Supabase.',
      };
    }
  }

  async getSettings(): Promise<DsoLibrarySettings> {
    const client = this.getClient();
    const { data, error } = await client
      .from('dso_library_settings')
      .select('*')
      .eq('id', DSO_SETTINGS_ROW_ID)
      .maybeSingle();

    if (error) {
      if (isMissingRelationError(error)) {
        return {
          id: DSO_SETTINGS_ROW_ID,
          publicLibraryEnabled: false,
          stageLabel: 'Pripravuje sa etapa 1 (TOP 150 DSO)',
        };
      }
      throw new RepositoryError(
        `Nepodarilo sa načítať nastavenia DSO knižnice: ${error.message}`,
        503,
        'DB_ERROR'
      );
    }

    if (!data) {
      return {
        id: DSO_SETTINGS_ROW_ID,
        publicLibraryEnabled: false,
        stageLabel: 'Pripravuje sa etapa 1 (TOP 150 DSO)',
      };
    }

    const row = data as DbDsoSettingsRow;
    return {
      id: row.id,
      publicLibraryEnabled: Boolean(row.public_library_enabled),
      stageLabel: row.stage_label || 'Etapa 1 (TOP 150 DSO)',
      lastSyncAt: row.last_sync_at || undefined,
      lastSyncSummary: row.last_sync_summary || undefined,
      updatedAt: row.updated_at || undefined,
    };
  }

  async updateSettings(patch: Partial<DsoLibrarySettings>): Promise<DsoLibrarySettings> {
    const client = this.getClient();
    const current = await this.getSettings();
    const payload = {
      id: DSO_SETTINGS_ROW_ID,
      public_library_enabled:
        typeof patch.publicLibraryEnabled === 'boolean'
          ? patch.publicLibraryEnabled
          : current.publicLibraryEnabled,
      stage_label: typeof patch.stageLabel === 'string' ? patch.stageLabel : current.stageLabel,
      last_sync_at: patch.lastSyncAt ?? current.lastSyncAt ?? null,
      last_sync_summary: patch.lastSyncSummary ?? current.lastSyncSummary ?? null,
    };

    const { data, error } = await client
      .from('dso_library_settings')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error || !data) {
      throw new RepositoryError(
        `Nepodarilo sa uložiť nastavenia DSO knižnice: ${error?.message || 'neznáma chyba'}`,
        503,
        'DB_ERROR'
      );
    }

    const row = data as DbDsoSettingsRow;
    return {
      id: row.id,
      publicLibraryEnabled: Boolean(row.public_library_enabled),
      stageLabel: row.stage_label,
      lastSyncAt: row.last_sync_at || undefined,
      lastSyncSummary: row.last_sync_summary || undefined,
      updatedAt: row.updated_at || undefined,
    };
  }

  async listAll(): Promise<DsoLibraryRecord[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('dso_photo_library')
      .select('*')
      .order('rank_order', { ascending: true });

    if (error) {
      if (isMissingRelationError(error)) return [];
      throw new RepositoryError(
        `Nepodarilo sa načítať záznamy DSO knižnice: ${error.message}`,
        503,
        'DB_ERROR'
      );
    }

    return ((data || []) as DbDsoPhotoRow[]).map(mapRowToRecord);
  }

  async listAllWithSignedUrls(): Promise<DsoLibraryRecord[]> {
    const records = await this.listAll();
    return Promise.all(records.map((record) => this.withSignedPhotoUrl(record)));
  }

  async listPublicPublished(): Promise<DsoLibraryRecord[]> {
    const settings = await this.getSettings();
    if (!settings.publicLibraryEnabled) {
      return [];
    }

    const client = this.getClient();
    const { data, error } = await client
      .from('dso_photo_library')
      .select('*')
      .eq('is_published', true)
      .eq('verification_status', 'approved')
      .eq('availability_status', 'available')
      .order('rank_order', { ascending: true });

    if (error) {
      if (isMissingRelationError(error)) return [];
      throw new RepositoryError(
        `Nepodarilo sa načítať verejnú DSO knižnicu: ${error.message}`,
        503,
        'DB_ERROR'
      );
    }

    const records = ((data || []) as DbDsoPhotoRow[])
      .map(mapRowToRecord)
      .filter((r) => Boolean(r.sha256 && r.storagePath));
    return Promise.all(records.map((record) => this.withSignedPhotoUrl(record)));
  }

  async getById(id: string): Promise<DsoLibraryRecord | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('dso_photo_library')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      if (isMissingRelationError(error)) return null;
      throw new RepositoryError(
        `Nepodarilo sa načítať DSO objekt "${id}": ${error.message}`,
        503,
        'DB_ERROR'
      );
    }

    return data ? this.withSignedPhotoUrl(mapRowToRecord(data as DbDsoPhotoRow)) : null;
  }

  async upsertRecord(record: DsoLibraryRecord): Promise<DsoLibraryRecord> {
    const client = this.getClient();
    const row = mapRecordToRow(record);
    const { data, error } = await client
      .from('dso_photo_library')
      .upsert(row, { onConflict: 'id' })
      .select('*')
      .single();

    if (error || !data) {
      throw new RepositoryError(
        `Nepodarilo sa uložiť DSO záznam "${record.id}": ${error?.message || 'neznáma chyba'}`,
        503,
        'DB_ERROR'
      );
    }

    return this.withSignedPhotoUrl(mapRowToRecord(data as DbDsoPhotoRow));
  }

  async bulkInsertMissing(records: DsoLibraryRecord[]): Promise<{ inserted: number; skipped: number }> {
    const existing = await this.listAll();
    const existingIds = new Set(existing.map((r) => r.id));
    const toInsert = records.filter((r) => !existingIds.has(r.id));

    if (toInsert.length === 0) {
      return { inserted: 0, skipped: records.length };
    }

    const client = this.getClient();
    const chunkSize = 50;
    let inserted = 0;

    for (let i = 0; i < toInsert.length; i += chunkSize) {
      const chunk = toInsert.slice(i, i + chunkSize).map(mapRecordToRow);
      const { error } = await client
        .from('dso_photo_library')
        .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
      if (error) {
        throw new RepositoryError(
          `Chyba pri hromadnom vkladaní DSO záznamov: ${error.message}`,
          503,
          'DB_ERROR'
        );
      }
      inserted += chunk.length;
    }

    return { inserted, skipped: records.length - inserted };
  }

  async uploadPhotoToStorage(
    storagePath: string,
    buffer: Buffer,
    contentType: string
  ): Promise<{ publicUrl: string }> {
    const client = this.getClient();
    const cleanPath = storagePath.replace(/^\/+/, '');

    // Ensure bucket exists lazily if server credentials have storage admin permission
    const bucketRes = await client.storage.getBucket(DSO_PHOTOS_BUCKET);
    if (bucketRes.error) {
      await client.storage.createBucket(DSO_PHOTOS_BUCKET, {
        public: false,
        fileSizeLimit: 15_728_640,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
      });
    }

    if (bucketRes.data?.public) {
      throw new RepositoryError(
        'Supabase bucket dso-photos je verejny. Najprv aplikujte bezpecnostnu migraciu sukromneho uloziska.',
        503,
        'STORAGE_BUCKET_NOT_PRIVATE'
      );
    }

    const { error } = await client.storage.from(DSO_PHOTOS_BUCKET).upload(cleanPath, buffer, {
      contentType,
      upsert: true,
      cacheControl: '0',
    });

    if (error) {
      throw new RepositoryError(
        `Nahrávanie DSO fotografie do Supabase Storage zlyhalo: ${error.message}`,
        502,
        'STORAGE_UPLOAD_ERROR'
      );
    }

    const { data: signedData, error: signedError } = await client
      .storage.from(DSO_PHOTOS_BUCKET)
      .createSignedUrl(cleanPath, 24 * 60 * 60);
    if (signedError || !signedData?.signedUrl) {
      throw new RepositoryError(
        `Nepodarilo sa vytvoriť časovo obmedzený odkaz na súkromnú fotografiu: ${signedError?.message || 'neznáma chyba'}`,
        502,
        'STORAGE_SIGNED_URL_ERROR'
      );
    }
    // Zachovávame názov API poľa kvôli kompatibilite; ide o dočasný podpísaný odkaz.
    return { publicUrl: signedData.signedUrl };
  }

  async checkStorageObjectExists(storagePath: string): Promise<boolean> {
    const client = this.getClient();
    const cleanPath = storagePath.replace(/^\/+/, '');
    if (!cleanPath) return false;
    const slashIdx = cleanPath.lastIndexOf('/');
    const folder = slashIdx >= 0 ? cleanPath.slice(0, slashIdx) : '';
    const fileName = slashIdx >= 0 ? cleanPath.slice(slashIdx + 1) : cleanPath;

    const { data, error } = await client.storage.from(DSO_PHOTOS_BUCKET).list(folder, {
      limit: 50,
      search: fileName,
    });
    if (error || !Array.isArray(data)) return false;
    return data.some((item) => item.name === fileName);
  }

  async listStorageObjects(folder = 'top150'): Promise<Set<string>> {
    const client = this.getClient();
    const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
    const out = new Set<string>();
    let offset = 0;
    const pageSize = 200;

    while (offset < 2000) {
      const { data, error } = await client.storage.from(DSO_PHOTOS_BUCKET).list(cleanFolder, {
        limit: pageSize,
        offset,
      });
      if (error || !Array.isArray(data) || data.length === 0) break;
      for (const item of data) {
        if (item?.name) {
          out.add(cleanFolder ? `${cleanFolder}/${item.name}` : item.name);
        }
      }
      if (data.length < pageSize) break;
      offset += pageSize;
    }

    return out;
  }
}
