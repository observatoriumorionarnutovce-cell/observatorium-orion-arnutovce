import {
  COOKIE_CONSENT_KEY,
  isStorageAllowed,
  setNativeStorageHooks,
} from './cookieConsent';

let guardInstalled = false;

const volatileLocal = new Map<string, string>();
const volatileSession = new Map<string, string>();

export function installStorageConsentGuard(): void {
  if (guardInstalled || typeof window === 'undefined') {
    return;
  }
  guardInstalled = true;

  const nativeGetItem = Storage.prototype.getItem;
  const nativeSetItem = Storage.prototype.setItem;
  const nativeRemoveItem = Storage.prototype.removeItem;
  const nativeClear = Storage.prototype.clear;

  const cookieDescriptor =
    Object.getOwnPropertyDescriptor(Document.prototype, 'cookie') ??
    Object.getOwnPropertyDescriptor(HTMLDocument.prototype, 'cookie');

  const clearNativeCookies = () => {
    if (!cookieDescriptor?.get || !cookieDescriptor?.set) return;
    try {
      const raw = String(cookieDescriptor.get.call(document) || '');
      if (!raw) return;
      const host = window.location.hostname;
      const parts = raw.split(';');
      for (const part of parts) {
        const eqIdx = part.indexOf('=');
        const name = (eqIdx > -1 ? part.slice(0, eqIdx) : part).trim();
        if (!name) continue;
        cookieDescriptor.set.call(
          document,
          `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
        );
        if (host) {
          cookieDescriptor.set.call(
            document,
            `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${host}`
          );
        }
      }
    } catch {
      // Ignore cookie clearing errors
    }
  };

  setNativeStorageHooks({
    getItem: (storage, key) => nativeGetItem.call(storage, key),
    setItem: (storage, key, value) => nativeSetItem.call(storage, key, value),
    removeItem: (storage, key) => nativeRemoveItem.call(storage, key),
    clear: (storage) => nativeClear.call(storage),
    clearCookies: clearNativeCookies,
    flushVolatileToNative: () => {
      try {
        volatileLocal.forEach((val, key) => {
          if (key !== COOKIE_CONSENT_KEY) {
            nativeSetItem.call(window.localStorage, key, val);
          }
        });
        volatileSession.forEach((val, key) => {
          nativeSetItem.call(window.sessionStorage, key, val);
        });
      } catch {
        // Ignore quota errors
      } finally {
        volatileLocal.clear();
        volatileSession.clear();
      }
    },
    clearVolatile: () => {
      volatileLocal.clear();
      volatileSession.clear();
    },
  });

  // If the user has NOT granted functional persistence, ensure no stale optional items remain
  if (!isStorageAllowed()) {
    try {
      const savedConsent = nativeGetItem.call(window.localStorage, COOKIE_CONSENT_KEY);
      nativeClear.call(window.localStorage);
      if (savedConsent && savedConsent.trim().toLowerCase() === 'necessary') {
        nativeSetItem.call(window.localStorage, COOKIE_CONSENT_KEY, 'necessary');
      }
      nativeClear.call(window.sessionStorage);
      clearNativeCookies();
    } catch {
      // Ignore storage access errors
    }
  }

  Storage.prototype.getItem = function (key: string): string | null {
    if (isStorageAllowed()) {
      return nativeGetItem.call(this, key);
    }
    const bucket = this === window.sessionStorage ? volatileSession : volatileLocal;
    const strKey = String(key);
    return bucket.has(strKey) ? bucket.get(strKey)! : null;
  };

  Storage.prototype.setItem = function (key: string, value: string): void {
    if (isStorageAllowed()) {
      nativeSetItem.call(this, key, String(value));
      return;
    }
    const bucket = this === window.sessionStorage ? volatileSession : volatileLocal;
    bucket.set(String(key), String(value));
  };

  Storage.prototype.removeItem = function (key: string): void {
    if (isStorageAllowed()) {
      nativeRemoveItem.call(this, key);
      return;
    }
    const bucket = this === window.sessionStorage ? volatileSession : volatileLocal;
    bucket.delete(String(key));
  };

  Storage.prototype.clear = function (): void {
    if (isStorageAllowed()) {
      nativeClear.call(this);
      return;
    }
    const bucket = this === window.sessionStorage ? volatileSession : volatileLocal;
    bucket.clear();
  };

  if (cookieDescriptor && cookieDescriptor.configurable && cookieDescriptor.get && cookieDescriptor.set) {
    try {
      Object.defineProperty(document, 'cookie', {
        configurable: true,
        enumerable: true,
        get() {
          if (!isStorageAllowed()) {
            return '';
          }
          return cookieDescriptor.get!.call(document);
        },
        set(val: string) {
          if (!isStorageAllowed()) {
            return;
          }
          cookieDescriptor.set!.call(document, val);
        },
      });
    } catch {
      // Fallback safely if environment disallows redefining document.cookie
    }
  }
}
