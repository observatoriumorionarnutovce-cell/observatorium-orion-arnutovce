import { apiUrl } from './apiBase';
import {
  DsoCandidatePreview,
  DsoLibraryRecord,
  DsoLibraryReport,
  DsoLibrarySettings,
  DsoLibraryStats,
  DsoPostUploadVerificationResult,
  DsoSyncProgress,
} from '../types/dsoLibrary';

export interface DsoAdminOverviewResponse {
  ok: boolean;
  readiness: {
    configured: boolean;
    available: boolean;
    tableReady: boolean;
    settingsTableReady?: boolean;
    storageReady: boolean;
    message: string;
  };
  settings: DsoLibrarySettings;
  stats: DsoLibraryStats;
  progress: DsoSyncProgress;
  records: DsoLibraryRecord[];
}

function buildAdminHeaders(extra?: Record<string, string>): Record<string, string> {
  const token =
    typeof window !== 'undefined' ? window.sessionStorage.getItem('orion_admin_jwt') : null;
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra || {}),
  };
}

async function parseJsonOrThrow<T>(res: Response, fallbackMsg: string): Promise<T> {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errText =
      typeof (payload as { error?: string }).error === 'string'
        ? (payload as { error: string }).error
        : fallbackMsg;
    throw new Error(errText);
  }
  return payload as T;
}

export async function fetchAdminDsoOverview(
  includeExtended = false
): Promise<DsoAdminOverviewResponse> {
  const res = await fetch(
    apiUrl(`/api/admin/dso-photos${includeExtended ? '?includeExtended=true' : ''}`),
    {
      method: 'GET',
      headers: buildAdminHeaders(),
      credentials: 'include',
      cache: 'no-store',
    }
  );
  return parseJsonOrThrow<DsoAdminOverviewResponse>(
    res,
    'Nepodarilo sa načítať administráciu DSO knižnice.'
  );
}

export async function syncAdminDsoCatalog(
  includeExtended = false
): Promise<{ ok: boolean; inserted: number; skipped: number; total: number }> {
  const res = await fetch(apiUrl('/api/admin/dso-photos/sync-catalog'), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ includeExtended }),
  });
  return parseJsonOrThrow(res, 'Synchronizácia katalógu DSO do Supabase zlyhala.');
}

export async function prepareAdminTop150Batch(options?: {
  onlyUnresolved?: boolean;
  limit?: number;
}): Promise<{
  ok: boolean;
  settings: DsoLibrarySettings;
  stats: DsoLibraryStats;
  progress: DsoSyncProgress;
}> {
  const res = await fetch(apiUrl('/api/admin/dso-photos/prepare-top150'), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({
      onlyUnresolved: options?.onlyUnresolved ?? true,
      limit: options?.limit ?? 25,
    }),
  });
  return parseJsonOrThrow(res, 'Hromadné overenie a nahratie TOP 150 fotografií zlyhalo.');
}

export async function searchAdminDsoCandidates(id: string): Promise<{
  ok: boolean;
  record: DsoLibraryRecord;
  candidates: DsoCandidatePreview[];
}> {
  const res = await fetch(apiUrl(`/api/admin/dso-photos/${encodeURIComponent(id)}/search`), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
  });
  return parseJsonOrThrow(res, 'Vyhľadávanie fotografií pre DSO objekt zlyhalo.');
}

export async function applyAdminDsoCandidate(
  id: string,
  payload: {
    url: string;
    source?: string;
    author?: string;
    license?: string;
    licenseUrl?: string;
    sourcePageUrl?: string;
    publishImmediately?: boolean;
  }
): Promise<{ ok: boolean; record: DsoLibraryRecord }> {
  const res = await fetch(apiUrl(`/api/admin/dso-photos/${encodeURIComponent(id)}/apply`), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res, 'Uloženie a overenie fotografie DSO zlyhalo.');
}

export async function reverifyAdminDsoRecord(
  id: string
): Promise<{ ok: boolean; record: DsoLibraryRecord }> {
  const res = await fetch(apiUrl(`/api/admin/dso-photos/${encodeURIComponent(id)}/reverify`), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
  });
  return parseJsonOrThrow(res, 'Opätovné overenie DSO objektu zlyhalo.');
}

export async function updateAdminDsoMetadata(
  id: string,
  patch: Partial<{
    raDeg: number;
    decDeg: number;
    angularSizeArcmin: number;
    minorSizeArcmin: number;
    orientationDeg: number;
    source: string;
    author: string;
    license: string;
    sourcePageUrl: string;
    verificationStatus: DsoLibraryRecord['verificationStatus'];
    isPublished: boolean;
  }>
): Promise<{ ok: boolean; record: DsoLibraryRecord }> {
  const res = await fetch(apiUrl(`/api/admin/dso-photos/${encodeURIComponent(id)}`), {
    method: 'PUT',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(patch),
  });
  return parseJsonOrThrow(res, 'Aktualizácia parametrov DSO objektu zlyhala.');
}

export async function toggleAdminDsoPublicActivation(
  enabled: boolean
): Promise<{ ok: boolean; settings: DsoLibrarySettings }> {
  const res = await fetch(apiUrl('/api/admin/dso-photos/publish-toggle'), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({ enabled }),
  });
  return parseJsonOrThrow(res, 'Prepnutie verejného zverejnenia knižnice DSO zlyhalo.');
}

export async function verifyUploadedAdminDsoPhotos(options?: {
  checkCdnHttp?: boolean;
  scope?: 'top150' | 'all';
}): Promise<{ ok: boolean } & DsoPostUploadVerificationResult> {
  const res = await fetch(apiUrl('/api/admin/dso-photos/verify-uploaded'), {
    method: 'POST',
    headers: buildAdminHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify({
      checkCdnHttp: options?.checkCdnHttp ?? true,
      scope: options?.scope ?? 'top150',
    }),
  });
  return parseJsonOrThrow(res, 'Post-upload overenie fotografií DSO v Supabase Storage zlyhalo.');
}

export async function fetchAdminDsoReport(
  includeExtended = false
): Promise<{ ok: boolean; report: DsoLibraryReport }> {
  const res = await fetch(
    apiUrl(`/api/admin/dso-photos/report${includeExtended ? '?includeExtended=true' : ''}`),
    {
      method: 'GET',
      headers: buildAdminHeaders(),
      credentials: 'include',
    }
  );
  return parseJsonOrThrow(res, 'Načítanie prehľadu stavu DSO fotografií zlyhalo.');
}

export interface PublicDsoVerificationResult {
  ok: boolean;
  publicLibraryEnabled: boolean;
  source: string;
  photosCount: number;
  checkedAt: string;
}

export async function verifyPublicDsoSetting(): Promise<PublicDsoVerificationResult> {
  const res = await fetch(apiUrl('/api/dso-photos'), {
    method: 'GET',
    cache: 'no-store',
  });
  const payload = await parseJsonOrThrow<{
    ok?: boolean;
    publicLibraryEnabled?: boolean;
    source?: string;
    photos?: unknown[];
  }>(res, 'Overenie stavu DSO fotografií na verejnej stránke zlyhalo.');

  return {
    ok: payload.ok !== false,
    publicLibraryEnabled: payload.publicLibraryEnabled === true,
    source: payload.source || (payload.publicLibraryEnabled ? 'supabase' : 'disabled'),
    photosCount: Array.isArray(payload.photos) ? payload.photos.length : 0,
    checkedAt: new Date().toISOString(),
  };
}
