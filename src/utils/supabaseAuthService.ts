import { UserProfile } from '../types/user';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

export interface AuthActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  isSandbox?: boolean;
}

export interface PublicDirectoryResult {
  profiles: UserProfile[];
  errorSk?: string;
  migrationRequired?: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PUBLIC_CATALOG_COLUMNS =
  'id, handle, display_name, bio, equipment, preferred_units, avatar_url, is_public, created_at';

export function isRealSupabaseUserId(id?: string | null): boolean {
  return Boolean(id && UUID_REGEX.test(id));
}

export function localizeAuthErrorSk(rawMessage?: string | null, fallback = 'Nastala chyba pri komunikácii so Supabase Auth.'): string {
  const raw = (rawMessage || '').trim();
  if (!raw) return fallback;
  const lower = raw.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Nesprávna e-mailová adresa alebo heslo.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-mailová adresa ešte nebola potvrdená. Skontrolujte si doručenú poštu.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Účet s touto e-mailovou adresou už existuje.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return 'Heslo nespĺňa bezpečnostné požiadavky (minimálne 8 znakov, písmeno a číslica).';
  }
  if (lower.includes('new password should be different')) {
    return 'Nové heslo sa musí odlišovať od pôvodného hesla.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Príliš veľa pokusov za krátky čas. Počkajte chvíľu a skúste to znova.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired') || lower.includes('invalid grant')) {
    return 'Platnosť odkazu alebo bezpečnostného kódu vypršala. Požiadajte o nový odkaz.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Zadaná e-mailová adresa nemá platný formát.';
  }
  if (lower.includes('auth session missing')) {
    return 'Používateľská relácia vypršala. Prihláste sa znova do svojho Orion ID.';
  }
  if (
    lower.includes('duplicate key value') ||
    lower.includes('profiles_handle_key') ||
    lower.includes('23505')
  ) {
    return 'Táto prezývka (handle) je už obsadená iným používateľom.';
  }
  if (lower.includes('pgrst116') || lower.includes('0 rows')) {
    return 'Profilový záznam používateľa sa v databáze nenašiel.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return 'Nepodarilo sa spojiť so serverom Supabase. Skontrolujte internetové pripojenie.';
  }

  return raw;
}

export function dbProfileToUserProfile(row: Record<string, unknown>, fallbackEmail?: string): UserProfile {
  const handle = String(row.handle || (fallbackEmail ? fallbackEmail.split('@')[0] : 'pozorovatel'));
  const cleanHandle = handle.replace(/[^a-zA-Z0-9._-]/g, '_').toLowerCase();
  const rawRole = typeof row.role === 'string' ? row.role.trim().toLowerCase() : '';
  const role: 'member' | 'moderator' | 'admin' =
    rawRole === 'admin' ? 'admin' : rawRole === 'moderator' ? 'moderator' : 'member';

  return {
    id: String(row.id || `profile-${Date.now()}`),
    username: cleanHandle,
    displayName: String(row.display_name || cleanHandle),
    role,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
    bio: row.bio ? String(row.bio) : '',
    equipment: row.equipment
      ? String(row.equipment)
      : row.equipment_summary
      ? String(row.equipment_summary)
      : '',
    preferredUnits: row.preferred_units === 'imperial' ? 'imperial' : 'metric',
    location: row.location ? String(row.location) : 'Arnutovce, Slovensko',
    astronomyInterests: Array.isArray(row.astronomy_interests)
      ? (row.astronomy_interests as string[])
      : ['Pozorovanie nočnej oblohy', 'Orion Academy'],
    favoritePlanets: ['Saturn', 'Jupiter'],
    isPublic: row.is_public === true,
    createdAt: row.created_at ? String(row.created_at) : new Date().toISOString(),
  };
}

const ORION_PRODUCTION_URL = 'https://dgio45355.github.io/observatorium-orion/';

/**
 * Auth e-maily musia vždy smerovať na nasadenú stránku.
 * Nepoužívame window.location, aby registrácia spustená z localhost
 * neposielala potvrdzovací odkaz späť na localhost.
 */
export function getAuthRedirectUrl(mode: 'reset' | 'confirm' = 'confirm'): string {
  if (mode === 'reset') {
    return `${ORION_PRODUCTION_URL}#/orion-id/recovery`;
  }
  return `${ORION_PRODUCTION_URL}#/orion-id`;
}

/**
 * Získa aktuálnu reláciu a profil používateľa.
 * V online režime číta výhradne zo Supabase session a sandbox používateľov izoluje.
 */
export async function getCurrentAuthUser(): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    try {
      const saved = localStorage.getItem('orion_current_user');
      return saved ? (JSON.parse(saved) as UserProfile) : null;
    } catch {
      return null;
    }
  }

  try {
    const { data: sessionData, error: sessionErr } = await client.auth.getSession();
    if (sessionErr || !sessionData?.session?.user) {
      try {
        const saved = localStorage.getItem('orion_current_user');
        if (saved) {
          const parsed = JSON.parse(saved) as UserProfile;
          if (!isRealSupabaseUserId(parsed.id)) {
            localStorage.removeItem('orion_current_user');
          }
        }
      } catch {
        // ignore
      }
      return null;
    }

    const authUser = sessionData.session.user;
    const { data: profileRow, error: profileErr } = await client
      .from('profiles')
      .select('id, handle, display_name, bio, equipment, preferred_units, role, is_public, created_at, updated_at, avatar_url')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileErr && profileErr.code === '42703') {
      const { data: baseRow } = await client
        .from('profiles')
        .select('id, handle, display_name, bio, equipment, preferred_units, is_public, created_at, updated_at')
        .eq('id', authUser.id)
        .maybeSingle();

      if (baseRow) {
        return dbProfileToUserProfile(baseRow as Record<string, unknown>, authUser.email);
      }
    }

    if (profileErr) {
      const errMsg = (profileErr.message || '').toLowerCase();
      if (
        profileErr.code === 'PGRST301' ||
        errMsg.includes('jwt') ||
        errMsg.includes('expired') ||
        errMsg.includes('unauthorized')
      ) {
        return null;
      }
    }

    if (!profileRow) {
      const fallbackProfile: UserProfile = {
        id: authUser.id,
        username:
          (authUser.user_metadata?.handle as string) ||
          (authUser.user_metadata?.username as string) ||
          authUser.email?.split('@')[0] ||
          'pozorovatel',
        displayName:
          (authUser.user_metadata?.display_name as string) ||
          authUser.email?.split('@')[0] ||
          'Nový pozorovateľ',
        role: 'member',
        bio: 'Pozorovateľ hviezdnej oblohy v Observatóriu Orion.',
        equipment: '',
        preferredUnits: 'metric',
        location: 'Arnutovce, Slovensko',
        astronomyInterests: ['Nočná obloha', 'Orion Academy'],
        isPublic: false,
        createdAt: authUser.created_at || new Date().toISOString(),
      };
      return fallbackProfile;
    }

    return dbProfileToUserProfile(profileRow as Record<string, unknown>, authUser.email);
  } catch (err) {
    console.warn('Nepodarilo sa načítať online reláciu zo Supabase:', err);
    return null;
  }
}

/**
 * Odhlásenie používateľa a bezpečné vyčistenie stavu relácie
 */
export async function signOutUser(): Promise<void> {
  const client = getSupabaseClient();
  if (client && isSupabaseConfigured()) {
    try {
      await client.auth.signOut();
    } catch {
      // ignore
    }
  }
  try {
    localStorage.removeItem('orion_current_user');
  } catch {
    // ignore
  }
}

/**
 * Žiadosť o obnovu hesla cez Supabase Auth
 */
export async function requestPasswordReset(email: string): Promise<AuthActionResult> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Obnovenie hesla vyžaduje pripojenie k online Supabase Auth.',
    };
  }

  try {
    const redirectTo = getAuthRedirectUrl('reset');
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) {
      return { success: false, error: localizeAuthErrorSk(error.message) };
    }
    return {
      success: true,
      data: { message: 'Inštrukcie na obnovenie hesla boli odoslané na váš e-mail.' },
    };
  } catch (err) {
    return { success: false, error: localizeAuthErrorSk((err as Error).message, 'Chyba pri odosielaní žiadosti.') };
  }
}

/**
 * Bezpečná zmena hesla prihláseného používateľa cez updateUser()
 */
export async function updatePassword(newPassword: string): Promise<AuthActionResult> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Zmena hesla vyžaduje pripojenie k online Supabase Auth.',
    };
  }

  try {
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return { success: true };
  } catch (err) {
    return { success: false, error: localizeAuthErrorSk((err as Error).message, 'Nepodarilo sa aktualizovať heslo.') };
  }
}

/**
 * Bezpečná zmena e-mailovej adresy prihláseného používateľa cez updateUser()
 */
export async function updateUserEmail(newEmail: string): Promise<AuthActionResult> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Zmena e-mailovej adresy vyžaduje pripojenie k online Supabase Auth.',
    };
  }

  try {
    const { error } = await client.auth.updateUser(
      { email: newEmail.trim() },
      { emailRedirectTo: getAuthRedirectUrl('confirm') }
    );
    if (error) throw error;
    return { success: true };
  } catch (err) {
    return { success: false, error: localizeAuthErrorSk((err as Error).message, 'Nepodarilo sa zmeniť e-mailovú adresu.') };
  }
}

/**
 * Aktualizácia používateľského profilu v databáze Supabase (public.profiles)
 * Vracia chybu pri pokuse o úpravu cudzieho profilu (anti-IDOR).
 */
export async function saveProfileToSupabase(
  profile: Partial<UserProfile> & { id: string }
): Promise<AuthActionResult<UserProfile>> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured() || !isRealSupabaseUserId(profile.id)) {
    return {
      success: true,
      isSandbox: true,
      error: 'Profil bol uložený iba do lokálneho testovacieho úložiska.',
    };
  }

  try {
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData?.user) {
      return {
        success: false,
        error: 'Používateľská relácia nie je aktívna. Prihláste sa znova.',
      };
    }

    if (userData.user.id !== profile.id) {
      return {
        success: false,
        error: 'Neoprávnený pokus o úpravu cudzieho používateľského profilu.',
      };
    }

    const updatePayload: Record<string, unknown> = {};
    if (profile.username !== undefined) {
      const cleanHandle = profile.username.trim().toLowerCase();
      if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanHandle)) {
        return {
          success: false,
          error: 'Prezývka (handle) musí mať 3 až 30 znakov (písmená, čísla, podčiarkovník).',
        };
      }
      updatePayload.handle = cleanHandle;
    }
    if (profile.displayName !== undefined) updatePayload.display_name = profile.displayName.trim().substring(0, 60);
    if (profile.bio !== undefined) updatePayload.bio = profile.bio.trim().substring(0, 500);
    if (profile.equipment !== undefined) updatePayload.equipment = profile.equipment.trim().substring(0, 200);
    if (profile.preferredUnits !== undefined) updatePayload.preferred_units = profile.preferredUnits === 'imperial' ? 'imperial' : 'metric';
    if (profile.isPublic !== undefined) updatePayload.is_public = profile.isPublic;
    if (profile.avatarUrl !== undefined) updatePayload.avatar_url = profile.avatarUrl;

    const { data, error } = await client
      .from('profiles')
      .update(updatePayload)
      .eq('id', userData.user.id)
      .select('id, handle, display_name, bio, equipment, preferred_units, role, avatar_url, is_public, created_at, updated_at')
      .single();

    if (error || !data) {
      throw error || new Error('Profil sa nepodarilo uložiť do databázy.');
    }

    const updatedProfile = dbProfileToUserProfile(data as Record<string, unknown>, userData.user.email);
    return { success: true, data: updatedProfile };
  } catch (err) {
    return {
      success: false,
      error: localizeAuthErrorSk((err as Error).message, 'Nepodarilo sa aktualizovať online profil.'),
    };
  }
}

/**
 * Načítanie verejného profilu z chráneného katalógu public_profiles_catalog (len povolené stĺpce, len is_public = true).
 */
export async function fetchPublicProfileByUsername(username: string): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return null;
  }

  try {
    const cleanHandle = username.trim().toLowerCase();
    const { data, error } = await client
      .from('public_profiles_catalog')
      .select(PUBLIC_CATALOG_COLUMNS)
      .eq('handle', cleanHandle)
      .eq('is_public', true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return dbProfileToUserProfile(data as Record<string, unknown>);
  } catch {
    return null;
  }
}

/**
 * Načítanie zoznamu verejných astronómov z bezpečného katalógu public_profiles_catalog.
 */
export async function fetchPublicAstronomersDirectory(): Promise<PublicDirectoryResult> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { profiles: [] };
  }

  try {
    const { data, error } = await client
      .from('public_profiles_catalog')
      .select(PUBLIC_CATALOG_COLUMNS)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      const code = (error as { code?: string }).code || '';
      const msg = error.message || '';
      const isMissingViewOrPerm =
        code === '42501' ||
        code === '42P01' ||
        code === 'PGRST205' ||
        msg.toLowerCase().includes('permission denied') ||
        msg.toLowerCase().includes('public_profiles_catalog');
      return {
        profiles: [],
        migrationRequired: isMissingViewOrPerm,
        errorSk: isMissingViewOrPerm
          ? 'Verejný katalóg profilov vyžaduje spustenie databázovej migrácie 004 v Supabase SQL Editore.'
          : 'Nepodarilo sa načítať verejné profily z databázy.',
      };
    }

    if (!data) {
      return { profiles: [] };
    }

    return {
      profiles: data.map((row) => dbProfileToUserProfile(row as Record<string, unknown>)),
    };
  } catch {
    return {
      profiles: [],
      errorSk: 'Nepodarilo sa pripojiť k verejnému katalógu profilov.',
    };
  }
}
