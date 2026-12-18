import { createClient, SupabaseClient } from '@supabase/supabase-js';

if (typeof window !== 'undefined') {
  throw new Error('Serverový Supabase modul nesmie byť importovaný v prehliadači.');
}

export interface ServerSupabaseConfig {
  configured: boolean;
  url: string | null;
  hasSecretKey: boolean;
  reason: string;
}

export interface SupabaseHealthStatus {
  configured: boolean;
  available: boolean;
  tableReady: boolean;
  latencyMs: number;
  message: string;
}

function looksLikePlaceholder(value: string): boolean {
  const lower = value.trim().toLowerCase();
  if (!lower) return true;
  return (
    lower.includes('your_secret') ||
    lower.includes('your_service_role') ||
    lower.includes('your-project-ref') ||
    lower.includes('your_supabase') ||
    lower.includes('my_app_url') ||
    lower === 'undefined' ||
    lower === 'null'
  );
}

function decodeJwtRoleUnsafe(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(Buffer.from(base64, 'base64').toString('utf8')) as {
      role?: string;
    };
    return typeof decoded.role === 'string' ? decoded.role : null;
  } catch {
    return null;
  }
}

export function evaluateServerSupabaseEnv(
  env: NodeJS.ProcessEnv = process.env
): ServerSupabaseConfig {
  const rawUrl = (env.SUPABASE_URL || '').trim();
  const rawSecretKey = (env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!rawUrl || looksLikePlaceholder(rawUrl)) {
    return {
      configured: false,
      url: null,
      hasSecretKey: false,
      reason: 'Premenná prostredia SUPABASE_URL nie je na serveri nastavená.',
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return {
      configured: false,
      url: null,
      hasSecretKey: false,
      reason: 'Premenná SUPABASE_URL nemá platný formát URL.',
    };
  }

  const isLocalHttp =
    parsedUrl.protocol === 'http:' &&
    (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1');

  if (parsedUrl.protocol !== 'https:' && !isLocalHttp) {
    return {
      configured: false,
      url: null,
      hasSecretKey: false,
      reason: 'SUPABASE_URL musí používať zabezpečený protokol HTTPS.',
    };
  }

  if (!rawSecretKey || looksLikePlaceholder(rawSecretKey)) {
    return {
      configured: false,
      url: parsedUrl.origin,
      hasSecretKey: false,
      reason: 'Premenná prostredia SUPABASE_SECRET_KEY nie je na serveri nastavená.',
    };
  }

  const lowerKey = rawSecretKey.toLowerCase();
  if (lowerKey.startsWith('sb_publishable_')) {
    return {
      configured: false,
      url: parsedUrl.origin,
      hasSecretKey: false,
      reason: 'SUPABASE_SECRET_KEY nesmie byť verejný sb_publishable_ kľúč.',
    };
  }

  const jwtRole = decodeJwtRoleUnsafe(rawSecretKey);
  if (jwtRole === 'anon') {
    return {
      configured: false,
      url: parsedUrl.origin,
      hasSecretKey: false,
      reason: 'SUPABASE_SECRET_KEY nesmie byť verejný anon JWT token.',
    };
  }

  return {
    configured: true,
    url: parsedUrl.origin,
    hasSecretKey: true,
    reason: 'Serverový Supabase klient je bezpečne nakonfigurovaný.',
  };
}

let cachedServerClient: SupabaseClient | null = null;
let cachedSignature = '';

export function resetServerSupabaseClient(): void {
  cachedServerClient = null;
  cachedSignature = '';
}

export function getServerSupabaseClient(
  env: NodeJS.ProcessEnv = process.env
): SupabaseClient | null {
  const status = evaluateServerSupabaseEnv(env);
  if (!status.configured || !status.url) {
    return null;
  }

  const secretKey = (env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const signature = `${status.url}|${secretKey.slice(0, 8)}|${secretKey.length}`;

  if (!cachedServerClient || cachedSignature !== signature) {
    cachedServerClient = createClient(status.url, secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedSignature = signature;
  }

  return cachedServerClient;
}

export async function checkSupabaseHealth(
  env: NodeJS.ProcessEnv = process.env
): Promise<SupabaseHealthStatus> {
  const started = Date.now();
  const cfg = evaluateServerSupabaseEnv(env);
  if (!cfg.configured) {
    return {
      configured: false,
      available: false,
      tableReady: false,
      latencyMs: Date.now() - started,
      message: cfg.reason,
    };
  }

  const client = getServerSupabaseClient(env);
  if (!client) {
    return {
      configured: false,
      available: false,
      tableReady: false,
      latencyMs: Date.now() - started,
      message: 'Nepodarilo sa inicializovať serverový Supabase klient.',
    };
  }

  try {
    const { error } = await client
      .from('magazine_articles')
      .select('id')
      .limit(1);

    const latencyMs = Date.now() - started;

    if (error) {
      return {
        configured: true,
        available: false,
        tableReady: false,
        latencyMs,
        message: 'Databáza Supabase momentálne nie je dostupná alebo chýba tabuľka magazine_articles.',
      };
    }

    return {
      configured: true,
      available: true,
      tableReady: true,
      latencyMs,
      message: 'Pripojenie k Supabase a tabuľke magazine_articles je aktívne.',
    };
  } catch {
    return {
      configured: true,
      available: false,
      tableReady: false,
      latencyMs: Date.now() - started,
      message: 'Chyba sieťového spojenia pri overovaní dostupnosti Supabase.',
    };
  }
}
