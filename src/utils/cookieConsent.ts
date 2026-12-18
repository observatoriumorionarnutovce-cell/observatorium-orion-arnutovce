export type ConsentStatus = 'pending' | 'accepted' | 'necessary' | 'declined';

export const COOKIE_CONSENT_KEY = 'orion_cookie_consent_v1';

export interface ConsentPreferences {
  status: ConsentStatus;
  necessary: boolean;
  functionalPreferences: boolean;
  analytics: false;
  marketing: false;
}

export interface NativeStorageHooks {
  getItem: (storage: Storage, key: string) => string | null;
  setItem: (storage: Storage, key: string, value: string) => void;
  removeItem: (storage: Storage, key: string) => void;
  clear: (storage: Storage) => void;
  clearCookies: () => void;
  flushVolatileToNative?: () => void;
  clearVolatile?: () => void;
}

export function parseConsentValue(raw: string | null | undefined): ConsentStatus {
  if (!raw) return 'pending';
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'accepted' || normalized === '"accepted"') {
    return 'accepted';
  }
  if (normalized === 'necessary' || normalized === '"necessary"') {
    return 'necessary';
  }
  if (normalized.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { functionalPreferences?: boolean; status?: string };
      if (parsed.status === 'accepted' || parsed.functionalPreferences === true) {
        return 'accepted';
      }
      if (parsed.status === 'necessary' || parsed.functionalPreferences === false) {
        return 'necessary';
      }
    } catch {
      return 'pending';
    }
  }
  return 'pending';
}

export function isPersistenceAllowedForStatus(status: ConsentStatus): boolean {
  return status === 'accepted';
}

export function shouldShowConsentPrompt(status: ConsentStatus): boolean {
  return status === 'pending';
}

let currentStatus: ConsentStatus | null = null;
let nativeHooks: NativeStorageHooks | null = null;
const consentListeners = new Set<(status: ConsentStatus) => void>();
const preferencesListeners = new Set<() => void>();

export function setNativeStorageHooks(hooks: NativeStorageHooks | null): void {
  nativeHooks = hooks;
  currentStatus = null;
}

function readInitialBrowserStatus(): ConsentStatus {
  if (typeof window === 'undefined') {
    return 'pending';
  }
  try {
    const raw = nativeHooks
      ? nativeHooks.getItem(window.localStorage, COOKIE_CONSENT_KEY)
      : window.localStorage.getItem(COOKIE_CONSENT_KEY);
    return parseConsentValue(raw);
  } catch {
    return 'pending';
  }
}

export function getConsentStatus(): ConsentStatus {
  if (currentStatus === null) {
    currentStatus = readInitialBrowserStatus();
  }
  return currentStatus;
}

export function getConsentPreferences(): ConsentPreferences {
  const status = getConsentStatus();
  return {
    status,
    necessary: status === 'accepted' || status === 'necessary',
    functionalPreferences: status === 'accepted',
    analytics: false,
    marketing: false,
  };
}

/**
 * Returns true if optional browser persistence (localStorage / sessionStorage / cookies for preferences) is allowed.
 * In non-browser environments (Node.js unit tests where `window` is undefined),
 * pure utility functions receive explicit/mock storage or in-memory fallbacks.
 */
export function isStorageAllowed(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  return isPersistenceAllowedForStatus(getConsentStatus());
}

function notifyConsentListeners(status: ConsentStatus): void {
  consentListeners.forEach((listener) => {
    try {
      listener(status);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function subscribeConsent(listener: (status: ConsentStatus) => void): () => void {
  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

export function subscribePreferencesOpen(listener: () => void): () => void {
  preferencesListeners.add(listener);
  return () => {
    preferencesListeners.delete(listener);
  };
}

export function openCookiePreferences(): void {
  preferencesListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function clearAllBrowserPersistence(): void {
  if (typeof window === 'undefined') return;

  try {
    if (nativeHooks) {
      nativeHooks.clear(window.localStorage);
    } else if (window.localStorage) {
      window.localStorage.clear();
    }
  } catch {
    // Ignore storage access errors
  }

  try {
    if (nativeHooks) {
      nativeHooks.clear(window.sessionStorage);
    } else if (window.sessionStorage) {
      window.sessionStorage.clear();
    }
  } catch {
    // Ignore storage access errors
  }

  try {
    if (nativeHooks) {
      nativeHooks.clearCookies();
    } else if (typeof document !== 'undefined' && document.cookie) {
      const cookies = document.cookie.split(';');
      for (const cookie of cookies) {
        const eqIdx = cookie.indexOf('=');
        const name = (eqIdx > -1 ? cookie.slice(0, eqIdx) : cookie).trim();
        if (!name) continue;
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      }
    }
  } catch {
    // Ignore cookie errors
  }
}

export function acceptCookiesAndStorage(): ConsentStatus {
  currentStatus = 'accepted';

  if (typeof window !== 'undefined') {
    try {
      if (nativeHooks) {
        nativeHooks.setItem(window.localStorage, COOKIE_CONSENT_KEY, 'accepted');
        nativeHooks.flushVolatileToNative?.();
      } else if (window.localStorage) {
        window.localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  notifyConsentListeners('accepted');
  return 'accepted';
}

export function acceptNecessaryOnlyAndStorage(): ConsentStatus {
  currentStatus = 'necessary';
  nativeHooks?.clearVolatile?.();
  clearAllBrowserPersistence();

  if (typeof window !== 'undefined') {
    try {
      if (nativeHooks) {
        nativeHooks.setItem(window.localStorage, COOKIE_CONSENT_KEY, 'necessary');
      } else if (window.localStorage) {
        window.localStorage.setItem(COOKIE_CONSENT_KEY, 'necessary');
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  notifyConsentListeners('necessary');
  return 'necessary';
}

export function declineCookiesAndStorage(): ConsentStatus {
  currentStatus = 'declined';
  nativeHooks?.clearVolatile?.();
  clearAllBrowserPersistence();
  notifyConsentListeners('declined');
  return 'declined';
}

export function saveConsentPreferences(options: {
  functionalPreferences: boolean;
}): ConsentStatus {
  if (options.functionalPreferences) {
    return acceptCookiesAndStorage();
  }
  return acceptNecessaryOnlyAndStorage();
}

export function resetConsentStateForTests(): void {
  currentStatus = null;
  nativeHooks = null;
  consentListeners.clear();
  preferencesListeners.clear();
}
