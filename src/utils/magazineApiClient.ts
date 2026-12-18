import { MagazineArticle } from '../types/magazine';
import { apiUrl } from './apiBase';

export interface MagazineDbStatus {
  configured: boolean;
  available: boolean;
  tableReady: boolean;
  message: string;
}

export interface MagazineFeedResponse {
  ok: boolean;
  articles: MagazineArticle[];
  source: 'supabase' | 'fallback';
  dbAvailable: boolean;
  configured: boolean;
  warning?: string;
}

export interface AdminActionResult<T = MagazineArticle> {
  ok: boolean;
  data?: T;
  source?: 'supabase';
  error?: string;
  statusCode?: number;
}

function getStoredAdminToken(overrideToken?: string | null): string {
  if (overrideToken && overrideToken.trim()) return overrideToken.trim();
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem('orion_admin_jwt') || '';
  } catch {
    return '';
  }
}

function authHeaders(tokenOverride?: string | null): Record<string, string> {
  const token = getStoredAdminToken(tokenOverride);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const json = (await res.json()) as { error?: string };
    return json?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchPublicMagazineArticles(): Promise<MagazineFeedResponse | null> {
  try {
    const res = await fetch(apiUrl('/api/magazine/articles'), {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<MagazineFeedResponse>;
    if (!Array.isArray(data.articles)) return null;
    return {
      ok: Boolean(data.ok),
      articles: data.articles,
      source: data.source === 'supabase' ? 'supabase' : 'fallback',
      dbAvailable: Boolean(data.dbAvailable),
      configured: Boolean(data.configured),
      warning: data.warning,
    };
  } catch {
    return null;
  }
}

export async function fetchAdminMagazineStatus(
  tokenOverride?: string | null
): Promise<MagazineDbStatus | null> {
  try {
    const res = await fetch(apiUrl('/api/admin/magazine/status'), {
      method: 'GET',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<MagazineDbStatus>;
    return {
      configured: Boolean(data.configured),
      available: Boolean(data.available),
      tableReady: Boolean(data.tableReady),
      message: data.message || '',
    };
  } catch {
    return null;
  }
}

export async function fetchAdminMagazineArticles(
  tokenOverride?: string | null
): Promise<MagazineFeedResponse | null> {
  try {
    const res = await fetch(apiUrl('/api/admin/magazine/articles'), {
      method: 'GET',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<MagazineFeedResponse>;
    if (!Array.isArray(data.articles)) return null;
    return {
      ok: Boolean(data.ok),
      articles: data.articles,
      source: data.source === 'supabase' ? 'supabase' : 'fallback',
      dbAvailable: Boolean(data.dbAvailable),
      configured: Boolean(data.configured),
      warning: data.warning,
    };
  } catch {
    return null;
  }
}

export async function saveAdminMagazineArticle(
  article: MagazineArticle,
  isNew: boolean,
  tokenOverride?: string | null
): Promise<AdminActionResult<MagazineArticle>> {
  try {
    const endpoint = isNew
      ? apiUrl('/api/admin/magazine/articles')
      : apiUrl(`/api/admin/magazine/articles/${encodeURIComponent(article.id)}`);

    const res = await fetch(endpoint, {
      method: isNew ? 'POST' : 'PUT',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
      body: JSON.stringify(article),
    });

    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: await parseErrorMessage(res, 'Nepodarilo sa uložiť článok do databázy Supabase.'),
      };
    }

    const data = (await res.json()) as { article?: MagazineArticle; source?: 'supabase' };
    return {
      ok: true,
      data: data.article,
      source: data.source,
    };
  } catch {
    return {
      ok: false,
      error: 'Chyba siete pri ukladaní článku na server.',
    };
  }
}

async function postArticleAction(
  path: string,
  body?: Record<string, unknown>,
  tokenOverride?: string | null,
  fallbackError = 'Operácia so článkom zlyhala.'
): Promise<AdminActionResult<MagazineArticle>> {
  try {
    const res = await fetch(apiUrl(path), {
      method: 'POST',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: await parseErrorMessage(res, fallbackError),
      };
    }

    const data = (await res.json()) as { article?: MagazineArticle; source?: 'supabase' };
    return {
      ok: true,
      data: data.article,
      source: data.source,
    };
  } catch {
    return {
      ok: false,
      error: 'Chyba siete pri komunikácii so serverom.',
    };
  }
}

export function approveAdminMagazineArticle(
  id: string,
  publish: boolean,
  tokenOverride?: string | null
): Promise<AdminActionResult<MagazineArticle>> {
  return postArticleAction(
    `/api/admin/magazine/articles/${encodeURIComponent(id)}/approve`,
    { publish },
    tokenOverride,
    'Nepodarilo sa schváliť článok v Supabase.'
  );
}

export function unapproveAdminMagazineArticle(
  id: string,
  tokenOverride?: string | null
): Promise<AdminActionResult<MagazineArticle>> {
  return postArticleAction(
    `/api/admin/magazine/articles/${encodeURIComponent(id)}/unapprove`,
    undefined,
    tokenOverride,
    'Nepodarilo sa zrušiť schválenie článku.'
  );
}

export function archiveAdminMagazineArticle(
  id: string,
  tokenOverride?: string | null
): Promise<AdminActionResult<MagazineArticle>> {
  return postArticleAction(
    `/api/admin/magazine/articles/${encodeURIComponent(id)}/archive`,
    undefined,
    tokenOverride,
    'Nepodarilo sa archivovať článok.'
  );
}

export function restoreAdminMagazineArticle(
  id: string,
  tokenOverride?: string | null
): Promise<AdminActionResult<MagazineArticle>> {
  return postArticleAction(
    `/api/admin/magazine/articles/${encodeURIComponent(id)}/restore`,
    undefined,
    tokenOverride,
    'Nepodarilo sa obnoviť článok z archívu.'
  );
}

export async function deleteAdminMagazineArticle(
  id: string,
  tokenOverride?: string | null
): Promise<AdminActionResult<{ deleted: boolean; id: string }>> {
  try {
    const res = await fetch(apiUrl(`/api/admin/magazine/articles/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
    });

    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: await parseErrorMessage(res, 'Nepodarilo sa odstrániť článok zo Supabase.'),
      };
    }

    return { ok: true, data: { deleted: true, id } };
  } catch {
    return {
      ok: false,
      error: 'Chyba siete pri odstraňovaní článku.',
    };
  }
}

export async function searchAdminMagazineImages(
  params: {
    query: string;
    title?: string;
    intro?: string;
    astronomicalObjects?: string[];
    preferredOrganization?: string;
  },
  tokenOverride?: string | null
): Promise<
  AdminActionResult<{
    hero: import('../types/magazine').MagazineImageAsset | null;
    gallery: import('../types/magazine').MagazineImageAsset[];
    candidates: import('../types/magazine').MagazineImageAsset[];
    status: import('../types/magazine').MagazineImageSearchStatus;
  }>
> {
  try {
    const res = await fetch(apiUrl('/api/admin/magazine/search-images'), {
      method: 'POST',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: await parseErrorMessage(res, 'Vyhľadávanie overených astronomických obrázkov zlyhalo.'),
      };
    }

    const data = (await res.json()) as {
      hero?: import('../types/magazine').MagazineImageAsset | null;
      gallery?: import('../types/magazine').MagazineImageAsset[];
      candidates?: import('../types/magazine').MagazineImageAsset[];
      status?: import('../types/magazine').MagazineImageSearchStatus;
    };

    return {
      ok: true,
      data: {
        hero: data.hero ?? null,
        gallery: Array.isArray(data.gallery) ? data.gallery : [],
        candidates: Array.isArray(data.candidates) ? data.candidates : [],
        status: data.status || {
          attempted: true,
          queries: [params.query],
          foundCount: Array.isArray(data.candidates) ? data.candidates.length : 0,
        },
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Chyba siete pri vyhľadávaní astronomických obrázkov.',
    };
  }
}

export async function syncSeedMagazineArticles(
  tokenOverride?: string | null
): Promise<AdminActionResult<{ inserted: number; skipped: number }>> {
  try {
    const res = await fetch(apiUrl('/api/admin/magazine/sync-seed'), {
      method: 'POST',
      headers: authHeaders(tokenOverride),
      credentials: 'include',
    });
    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        error: await parseErrorMessage(res, 'Synchronizácia článkov do Supabase zlyhala.'),
      };
    }
    const data = (await res.json()) as { inserted?: number; skipped?: number };
    return {
      ok: true,
      data: {
        inserted: Number(data.inserted || 0),
        skipped: Number(data.skipped || 0),
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Chyba siete pri synchronizácii článkov do Supabase.',
    };
  }
}
