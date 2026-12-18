import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acceptCookiesAndStorage,
  COOKIE_CONSENT_KEY,
  declineCookiesAndStorage,
  getConsentStatus,
  isPersistenceAllowedForStatus,
  isStorageAllowed,
  parseConsentValue,
  resetConsentStateForTests,
  setNativeStorageHooks,
  shouldShowConsentPrompt,
} from './cookieConsent';

function createMockStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    storage: {
      getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
      setItem: (k: string, v: string) => {
        data.set(k, String(v));
      },
      removeItem: (k: string) => {
        data.delete(k);
      },
      clear: () => {
        data.clear();
      },
      key: (i: number) => Array.from(data.keys())[i] ?? null,
      get length() {
        return data.size;
      },
    } as Storage,
  };
}

test('parseConsentValue accepts only explicit accepted state', () => {
  assert.equal(parseConsentValue(null), 'pending');
  assert.equal(parseConsentValue(undefined), 'pending');
  assert.equal(parseConsentValue(''), 'pending');
  assert.equal(parseConsentValue('declined'), 'pending');
  assert.equal(parseConsentValue('accepted'), 'accepted');
  assert.equal(parseConsentValue('"accepted"'), 'accepted');
});

test('isPersistenceAllowedForStatus and shouldShowConsentPrompt behave strictly', () => {
  assert.equal(isPersistenceAllowedForStatus('pending'), false);
  assert.equal(isPersistenceAllowedForStatus('declined'), false);
  assert.equal(isPersistenceAllowedForStatus('accepted'), true);

  assert.equal(shouldShowConsentPrompt('pending'), true);
  assert.equal(shouldShowConsentPrompt('declined'), false);
  assert.equal(shouldShowConsentPrompt('accepted'), false);
});

test('browser consent lifecycle: pending -> decline wipes everything -> accept enables storage -> decline wipes again', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;

  const localMock = createMockStorage({ stale_key: 'stale_val' });
  const sessionMock = createMockStorage({ stale_sess: '123' });
  let cookieJar = 'legacy_cookie=abc';

  (globalThis as Record<string, unknown>).window = {
    localStorage: localMock.storage,
    sessionStorage: sessionMock.storage,
  };
  (globalThis as Record<string, unknown>).document = {
    get cookie() {
      return cookieJar;
    },
    set cookie(val: string) {
      if (val.includes('expires=Thu, 01 Jan 1970')) {
        cookieJar = '';
      } else {
        cookieJar = val;
      }
    },
  };

  try {
    resetConsentStateForTests();
    setNativeStorageHooks({
      getItem: (s, k) => s.getItem(k),
      setItem: (s, k, v) => s.setItem(k, v),
      removeItem: (s, k) => s.removeItem(k),
      clear: (s) => s.clear(),
      clearCookies: () => {
        cookieJar = '';
      },
    });

    assert.equal(getConsentStatus(), 'pending');
    assert.equal(isStorageAllowed(), false);

    // Decline wipes all existing browser persistence and stores nothing at all
    const declined = declineCookiesAndStorage();
    assert.equal(declined, 'declined');
    assert.equal(getConsentStatus(), 'declined');
    assert.equal(isStorageAllowed(), false);
    assert.equal(localMock.data.size, 0);
    assert.equal(sessionMock.data.size, 0);
    assert.equal(cookieJar, '');

    // Accept writes only consent key and enables persistence
    const accepted = acceptCookiesAndStorage();
    assert.equal(accepted, 'accepted');
    assert.equal(getConsentStatus(), 'accepted');
    assert.equal(isStorageAllowed(), true);
    assert.equal(localMock.data.get(COOKIE_CONSENT_KEY), 'accepted');

    // Simulate user data saved while accepted
    localMock.storage.setItem('orion_local_user_v1', '{"username":"adam"}');
    sessionMock.storage.setItem('temp_session', 'yes');
    cookieJar = 'pref=1';

    // Revoke consent -> wipes everything again, leaving zero keys
    const revoked = declineCookiesAndStorage();
    assert.equal(revoked, 'declined');
    assert.equal(isStorageAllowed(), false);
    assert.equal(localMock.data.size, 0);
    assert.equal(sessionMock.data.size, 0);
    assert.equal(cookieJar, '');
  } finally {
    resetConsentStateForTests();
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
    if (prevDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      (globalThis as Record<string, unknown>).document = prevDocument;
    }
  }
});
