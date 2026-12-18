import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAppHash, parseAppLocation } from './appRouting';
import { ALL_NAV_SEARCH_TARGETS, NAV_PAGE_CATALOG } from './navigationCatalog';
import {
  LEGAL_DOCUMENTS_NAV,
  LEGAL_LAST_UPDATED,
  OPERATOR_VERIFIED_FACTS,
  REAL_STORAGE_INVENTORY,
  REAL_THIRD_PARTY_PROCESSORS,
} from '../data/legalDocumentsData';
import {
  acceptNecessaryOnlyAndStorage,
  COOKIE_CONSENT_KEY,
  declineCookiesAndStorage,
  getConsentPreferences,
  getConsentStatus,
  isPersistenceAllowedForStatus,
  isStorageAllowed,
  parseConsentValue,
  resetConsentStateForTests,
  saveConsentPreferences,
  setNativeStorageHooks,
  shouldShowConsentPrompt,
} from './cookieConsent';
import { sendFormToObservatoryEmail } from './emailForms';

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

test('all 6 legal pages round-trip via appRouting and appear in navigation catalog', () => {
  const expectedIds = [
    'ochrana-osobnych-udajov',
    'podmienky-pouzivania',
    'zasady-cookies',
    'pravidla-zrusenia-rezervacie',
    'pristupnost',
    'identifikacia-prevadzkovatela',
  ] as const;

  assert.equal(LEGAL_DOCUMENTS_NAV.length, expectedIds.length);
  for (const id of expectedIds) {
    assert.ok(
      LEGAL_DOCUMENTS_NAV.some((item) => item.id === id),
      `Missing ${id} in LEGAL_DOCUMENTS_NAV`
    );
    assert.ok(
      NAV_PAGE_CATALOG.some((entry) => entry.id === id),
      `Missing ${id} in NAV_PAGE_CATALOG`
    );
    assert.ok(
      ALL_NAV_SEARCH_TARGETS.some((target) => target.page === id),
      `Missing ${id} in ALL_NAV_SEARCH_TARGETS`
    );

    const hash = buildAppHash(id);
    const parsed = parseAppLocation(hash, '');
    assert.equal(parsed.page, id);
  }
});

test('granular cookie consent separates necessary-only from full functional consent', () => {
  assert.equal(parseConsentValue('necessary'), 'necessary');
  assert.equal(isPersistenceAllowedForStatus('necessary'), false);
  assert.equal(shouldShowConsentPrompt('necessary'), false);

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;
  const localMock = createMockStorage({ optional_cache: 'stale' });
  const sessionMock = createMockStorage({ temp: '1' });

  (globalThis as Record<string, unknown>).window = {
    localStorage: localMock.storage,
    sessionStorage: sessionMock.storage,
  };
  (globalThis as Record<string, unknown>).document = { cookie: '' };

  try {
    resetConsentStateForTests();
    setNativeStorageHooks({
      getItem: (s, k) => s.getItem(k),
      setItem: (s, k, v) => s.setItem(k, v),
      removeItem: (s, k) => s.removeItem(k),
      clear: (s) => s.clear(),
      clearCookies: () => {},
    });

    const necessary = acceptNecessaryOnlyAndStorage();
    assert.equal(necessary, 'necessary');
    assert.equal(getConsentStatus(), 'necessary');
    assert.equal(isStorageAllowed(), false);
    assert.equal(localMock.data.get(COOKIE_CONSENT_KEY), 'necessary');
    assert.equal(localMock.data.has('optional_cache'), false);

    const prefsAfterNecessary = getConsentPreferences();
    assert.equal(prefsAfterNecessary.necessary, true);
    assert.equal(prefsAfterNecessary.functionalPreferences, false);
    assert.equal(prefsAfterNecessary.analytics, false);
    assert.equal(prefsAfterNecessary.marketing, false);

    const enabled = saveConsentPreferences({ functionalPreferences: true });
    assert.equal(enabled, 'accepted');
    assert.equal(isStorageAllowed(), true);
    assert.equal(getConsentPreferences().functionalPreferences, true);

    const revokedToZero = declineCookiesAndStorage();
    assert.equal(revokedToZero, 'declined');
    assert.equal(localMock.data.size, 0);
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

test('honeypot rejects automated bot submissions without outbound fetch', async () => {
  let called = false;
  const mockFetch = (async () => {
    called = true;
    return new Response('{}', { status: 200 });
  }) as typeof fetch;

  const res = await sendFormToObservatoryEmail(
    {
      formType: 'Kontakt',
      senderName: 'Bot',
      senderEmail: 'bot@example.com',
      subject: 'Spam',
      message: 'Buy stuff',
      honeypot: 'http://spam.invalid',
    },
    mockFetch
  );

  assert.equal(called, false);
  assert.equal(res.status, 'sent');
});

test('legal metadata and inventory contain verified codebase facts', () => {
  assert.ok(LEGAL_LAST_UPDATED.length > 0);
  assert.ok(
    OPERATOR_VERIFIED_FACTS.some((item) => item.value === 'observatoriumorionarnutovce@gmail.com')
  );
  assert.ok(REAL_STORAGE_INVENTORY.some((item) => item.key.includes('orion_cookie_consent_v1')));
  assert.ok(REAL_THIRD_PARTY_PROCESSORS.some((p) => p.name.includes('Open-Meteo')));
  assert.ok(REAL_THIRD_PARTY_PROCESSORS.some((p) => p.name.includes('FormSubmit')));
});
