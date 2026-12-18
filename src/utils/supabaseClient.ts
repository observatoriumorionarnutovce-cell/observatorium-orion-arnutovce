import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { isStorageAllowed, subscribeConsent } from './cookieConsent';

export const DEFAULT_ORION_SUPABASE_URL = 'https://yfekbzitudruubcgeaiw.supabase.co';
export const ORION_PROJECT_REF = 'yfekbzitudruubcgeaiw';

export interface SupabaseConfigStatus {
  configured: boolean;
  url: string | null;
  projectRef: string;
  reasonSk: string;
  keyType: 'publishable' | 'anon_jwt' | 'custom' | 'none';
  isBlockedSecret: boolean;
}

/**
 * Statické čítanie premenných prostredia, aby ich Vite správne nahradil pri `vite build`.
 */
function readStaticViteEnv(): {
  url: string;
  publishableKey: string;
  anonKey: string;
} {
  let metaUrl = '';
  let metaPub = '';
  let metaAnon = '';

  try {
    metaUrl = (import.meta.env?.VITE_SUPABASE_URL as string | undefined) || '';
    metaPub = (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || '';
    metaAnon = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined) || '';
  } catch {
    // Node.js test runner bez Vite import.meta.env
  }

  const procEnv = typeof process !== 'undefined' && process.env ? process.env : {};

  return {
    url: (metaUrl || procEnv.VITE_SUPABASE_URL || '').trim(),
    publishableKey: (metaPub || procEnv.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim(),
    anonKey: (metaAnon || procEnv.VITE_SUPABASE_ANON_KEY || '').trim(),
  };
}

function looksLikePlaceholder(val: string): boolean {
  if (!val) return true;
  const lower = val.toLowerCase();
  return (
    lower.includes('your-project-ref') ||
    lower.includes('your_supabase') ||
    lower.includes('my_app_url') ||
    lower.includes('your_anon') ||
    lower.includes('your_publishable') ||
    lower.includes('anon_or_publishable') ||
    lower === 'undefined' ||
    lower === 'null'
  );
}

function decodeJwtRoleUnsafe(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json =
      typeof atob === 'function'
        ? atob(base64)
        : Buffer.from(base64, 'base64').toString('utf8');
    const payload = JSON.parse(json) as { role?: string };
    return payload.role ?? null;
  } catch {
    return null;
  }
}

export function evaluateSupabaseConfig(
  rawUrl?: string,
  rawKey?: string
): SupabaseConfigStatus {
  const staticEnv = readStaticViteEnv();

  const urlToEvaluate =
    rawUrl !== undefined
      ? rawUrl.trim()
      : staticEnv.url || DEFAULT_ORION_SUPABASE_URL;

  const keyToEvaluate =
    rawKey !== undefined
      ? rawKey.trim()
      : staticEnv.publishableKey || staticEnv.anonKey;

  if (!urlToEvaluate || looksLikePlaceholder(urlToEvaluate)) {
    return {
      configured: false,
      url: null,
      projectRef: ORION_PROJECT_REF,
      reasonSk: 'Supabase URL nie je nastavená alebo obsahuje zástupnú hodnotu.',
      keyType: 'none',
      isBlockedSecret: false,
    };
  }

  if (!keyToEvaluate || looksLikePlaceholder(keyToEvaluate)) {
    return {
      configured: false,
      url: null,
      projectRef: ORION_PROJECT_REF,
      reasonSk:
        'Chýba verejný kľúč VITE_SUPABASE_PUBLISHABLE_KEY (alebo záložný VITE_SUPABASE_ANON_KEY) pre projekt Orion Astronomy.',
      keyType: 'none',
      isBlockedSecret: false,
    };
  }

  // Bezpečnostná blokácia tajných / service_role kľúčov v klientskom prostredí
  const lowerKey = keyToEvaluate.toLowerCase();
  if (
    lowerKey.startsWith('sb_secret_') ||
    lowerKey.includes('service_role') ||
    lowerKey.startsWith('secret_')
  ) {
    return {
      configured: false,
      url: null,
      projectRef: ORION_PROJECT_REF,
      reasonSk:
        'Bezpečnostné zablokovanie: Do klientskej aplikácie bol zadaný tajný kľúč (sb_secret_ alebo service_role token). Použite výhradne verejný kľúč sb_publishable_ alebo verejný anon JWT.',
      keyType: 'none',
      isBlockedSecret: true,
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(urlToEvaluate);
  } catch {
    return {
      configured: false,
      url: null,
      projectRef: ORION_PROJECT_REF,
      reasonSk: 'Zadaná adresa Supabase URL nie je platná URL adresa.',
      keyType: 'none',
      isBlockedSecret: false,
    };
  }

  const isLocalHttp =
    parsedUrl.protocol === 'http:' &&
    (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1');

  if (parsedUrl.protocol !== 'https:' && !isLocalHttp) {
    return {
      configured: false,
      url: null,
      projectRef: ORION_PROJECT_REF,
      reasonSk: 'VITE_SUPABASE_URL musí používať zabezpečený protokol HTTPS.',
      keyType: 'none',
      isBlockedSecret: false,
    };
  }

  let keyType: 'publishable' | 'anon_jwt' | 'custom' = 'custom';
  if (keyToEvaluate.startsWith('sb_publishable_')) {
    keyType = 'publishable';
  } else if (keyToEvaluate.startsWith('ey') && keyToEvaluate.split('.').length === 3) {
    const jwtRole = decodeJwtRoleUnsafe(keyToEvaluate);
    if (jwtRole === 'service_role') {
      return {
        configured: false,
        url: null,
        projectRef: ORION_PROJECT_REF,
        reasonSk:
          'Bezpečnostné zablokovanie: Do klientskeho kľúča bol zadaný service_role token. Použite výhradne verejný anon/publishable kľúč.',
        keyType: 'none',
        isBlockedSecret: true,
      };
    }
    keyType = 'anon_jwt';
  }

  return {
    configured: true,
    url: parsedUrl.origin,
    projectRef: parsedUrl.hostname.split('.')[0] || ORION_PROJECT_REF,
    reasonSk: `Supabase klient je pripravený pre projekt ${ORION_PROJECT_REF} (typ kľúča: ${keyType}).`,
    keyType,
    isBlockedSecret: false,
  };
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

export function isSupabaseConfigured(): boolean {
  return evaluateSupabaseConfig().configured;
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  return evaluateSupabaseConfig();
}

export function resetSupabaseClientCache(): void {
  cachedClient = null;
  cachedKeySignature = '';
}

export function getSupabaseClient(): SupabaseClient | null {
  const status = evaluateSupabaseConfig();
  if (!status.configured || !status.url) {
    return null;
  }

  const staticEnv = readStaticViteEnv();
  const key = staticEnv.publishableKey || staticEnv.anonKey;
  if (!key || looksLikePlaceholder(key)) {
    return null;
  }

  const persist = isStorageAllowed();
  const sig = `${status.url}|${key}|${persist}`;

  if (!cachedClient || cachedKeySignature !== sig) {
    cachedClient = createClient(status.url, key, {
      auth: {
        persistSession: persist,
        autoRefreshToken: persist,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    });
    cachedKeySignature = sig;
  }
  return cachedClient;
}

if (typeof window !== 'undefined') {
  subscribeConsent(() => {
    resetSupabaseClientCache();
  });
}
