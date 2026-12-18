import { getSupabaseClient, isSupabaseConfigured, DEFAULT_ORION_SUPABASE_URL } from './supabaseClient';
import { isRealSupabaseUserId } from './supabaseAuthService';
import { verifyImageMagicBytes } from './imagePrivacy';

export interface AvatarUploadResult {
  success: boolean;
  avatarUrl?: string;
  objectPath?: string;
  error?: string;
}

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function validateAvatarFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Povolené sú výhradne formáty obrázkov JPEG, PNG a WebP.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Vybraný súbor je prázdny.',
    };
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return {
      valid: false,
      error: `Maximálna povolená veľkosť fotografie je 2 MB (vaša fotografia: ${(file.size / 1024 / 1024).toFixed(1)} MB).`,
    };
  }

  return { valid: true };
}

export async function validateAvatarFileBytes(file: File): Promise<{ valid: boolean; error?: string }> {
  const basic = validateAvatarFile(file);
  if (!basic.valid) return basic;

  try {
    const headerBuffer = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(headerBuffer);
    const magic = verifyImageMagicBytes(bytes, file.type);
    if (!magic.valid) {
      return {
        valid: false,
        error: 'Obsah súboru nezodpovedá bezpečnému obrázku JPEG, PNG alebo WebP.',
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      error: 'Nepodarilo sa overiť formát obrázka.',
    };
  }
}

export function buildSafeAvatarObjectPath(userId: string, mimeType: string): string {
  const ext = MIME_TO_EXT[mimeType] || 'png';
  const rand = Math.random().toString(36).slice(2, 10);
  return `${userId}/avatar-${Date.now()}-${rand}.${ext}`;
}

/**
 * Extrahuje cestu súboru v buckete profile-avatars z uloženej URL alebo cesty.
 */
export function extractProfileAvatarPath(urlOrPath?: string | null): string | null {
  if (!urlOrPath) return null;

  const isSafeRelativePath = (candidate: string): string | null => {
    let decoded = candidate;
    try {
      decoded = decodeURIComponent(candidate);
    } catch {
      return null;
    }
    if (
      !candidate ||
      candidate.includes('..') ||
      decoded.includes('..') ||
      candidate.includes('\\') ||
      decoded.includes('\\') ||
      candidate.startsWith('/') ||
      decoded.startsWith('/')
    ) {
      return null;
    }
    return candidate;
  };

  const marker = '/profile-avatars/';
  const idx = urlOrPath.indexOf(marker);
  if (idx !== -1) {
    const raw = urlOrPath.slice(idx + marker.length).split('?')[0];
    return isSafeRelativePath(raw);
  }
  if (!urlOrPath.startsWith('http') && !urlOrPath.startsWith('data:') && !urlOrPath.startsWith('blob:')) {
    return isSafeRelativePath(urlOrPath);
  }
  return null;
}

/**
 * Bezpečné načítanie obrázka zo súkromného bucketu profile-avatars s rešpektovaním RLS.
 */
export async function resolveAvatarDisplayUrl(urlOrPath?: string): Promise<string | undefined> {
  if (!urlOrPath) return undefined;
  if (urlOrPath.startsWith('blob:') || /^data:image\/(jpeg|png|webp);base64,/i.test(urlOrPath)) {
    return urlOrPath;
  }

  const client = getSupabaseClient();
  const objectPath = extractProfileAvatarPath(urlOrPath);
  if (client && isSupabaseConfigured() && objectPath) {
    try {
      const { data, error } = await client.storage
        .from('profile-avatars')
        .download(objectPath);
      if (!error && data) {
        return URL.createObjectURL(data);
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  return urlOrPath.startsWith('https://') ? urlOrPath : undefined;
}

/**
 * Nahratie profilovej fotografie do súkromného Supabase Storage bucketu 'profile-avatars'
 * Súbor sa ukladá pod bezpečnou cestou: <userId>/avatar-<timestamp>-<rand>.<ext>
 */
export async function uploadAvatarToSupabase(
  userId: string,
  file: File,
  previousAvatarUrl?: string
): Promise<AvatarUploadResult> {
  const validation = await validateAvatarFileBytes(file);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured() || !isRealSupabaseUserId(userId)) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          success: true,
          avatarUrl: reader.result as string,
        });
      };
      reader.onerror = () => {
        resolve({
          success: false,
          error: 'Chyba pri čítaní lokálneho súboru.',
        });
      };
      reader.readAsDataURL(file);
    });
  }

  try {
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData?.user || userData.user.id !== userId) {
      return {
        success: false,
        error: 'Neoprávnený pokus o nahratie fotografie k cudziemu profilu.',
      };
    }

    const filePath = buildSafeAvatarObjectPath(userData.user.id, file.type);

    const { error: uploadError } = await client.storage
      .from('profile-avatars')
      .upload(filePath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    // Súkromný bucket: ukladáme autentifikovanú referenciu chránenú cez RLS
    const protectedRefUrl = `${DEFAULT_ORION_SUPABASE_URL}/storage/v1/object/authenticated/profile-avatars/${filePath}`;

    const { error: dbErr } = await client
      .from('profiles')
      .update({ avatar_url: protectedRefUrl })
      .eq('id', userData.user.id);

    if (dbErr) {
      await client.storage.from('profile-avatars').remove([filePath]).catch(() => undefined);
      throw new Error(`Profilovú fotografiu sa nepodarilo zapísať do databázy: ${dbErr.message}`);
    }

    const oldPath = extractProfileAvatarPath(previousAvatarUrl);
    if (oldPath && oldPath !== filePath && oldPath.startsWith(`${userData.user.id}/`)) {
      await client.storage.from('profile-avatars').remove([oldPath]).catch(() => undefined);
    }

    return { success: true, avatarUrl: protectedRefUrl, objectPath: filePath };
  } catch (err) {
    return {
      success: false,
      error: `Nepodarilo sa nahrať fotografiu do Supabase Storage: ${(err as Error).message}`,
    };
  }
}

export async function removeAvatarFromSupabase(userId: string, currentAvatarUrl?: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured() || !isRealSupabaseUserId(userId)) {
    return true;
  }

  try {
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData?.user || userData.user.id !== userId) {
      return false;
    }

    const objectPath = extractProfileAvatarPath(currentAvatarUrl);
    if (objectPath && objectPath.startsWith(`${userData.user.id}/`)) {
      await client.storage.from('profile-avatars').remove([objectPath]);
    }
    const { error: dbErr } = await client.from('profiles').update({ avatar_url: null }).eq('id', userData.user.id);
    return !dbErr;
  } catch {
    return false;
  }
}
