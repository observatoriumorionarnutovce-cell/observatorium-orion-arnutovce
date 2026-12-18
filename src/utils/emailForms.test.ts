import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoUrl,
  formatIsoDateSk,
  FORMSUBMIT_AJAX_ENDPOINT,
  getUpcomingFridaySaturdayDates,
  getUpcomingSaturdayDates,
  isFridayOrSaturday,
  isSaturday,
  isValidEmailAddress,
  OBSERVATORY_TARGET_EMAIL,
  sendFormToObservatoryEmail,
} from './emailForms';

test('targets observatoriumorionarnutovce@gmail.com in endpoint and mailto links', () => {
  assert.equal(OBSERVATORY_TARGET_EMAIL, 'observatoriumorionarnutovce@gmail.com');
  assert.equal(
    FORMSUBMIT_AJAX_ENDPOINT,
    'https://formsubmit.co/ajax/observatoriumorionarnutovce@gmail.com'
  );

  const mailto = buildMailtoUrl({
    formType: 'Žiadosť o pozorovanie',
    senderName: 'Ján Novák',
    senderEmail: 'jan@example.sk',
    subject: 'Žiadosť o pozorovanie – Keď sa zotmie',
    message: 'Radi by sme prišli v piatok.',
    extraFields: { Program: 'Keď sa zotmie', 'Preferovaný dátum': '12.12.2026' },
  });

  assert.ok(mailto.startsWith('mailto:observatoriumorionarnutovce@gmail.com?subject='));
  assert.ok(mailto.includes('Ke%C4%8F%20sa%20zotmie'));
});

test('validates email format strictly', () => {
  assert.equal(isValidEmailAddress('jan@example.sk'), true);
  assert.equal(isValidEmailAddress('not-an-email'), false);
  assert.equal(isValidEmailAddress(''), false);
});

test('accepts only Friday and Saturday dates and generates upcoming weekends', () => {
  // 2026-12-04 is Friday, 2026-12-05 is Saturday, 2026-12-06 is Sunday, 2026-12-07 is Monday
  assert.equal(isFridayOrSaturday('2026-12-04'), true);
  assert.equal(isFridayOrSaturday('2026-12-05'), true);
  assert.equal(isFridayOrSaturday('2026-12-06'), false);
  assert.equal(isFridayOrSaturday('2026-12-07'), false);
  assert.equal(isFridayOrSaturday('invalid'), false);
  assert.equal(formatIsoDateSk('2026-12-04'), 'Piatok 04.12.2026');

  const options = getUpcomingFridaySaturdayDates(4, new Date(2026, 11, 4, 10, 0, 0));
  assert.deepEqual(
    options.map((o) => `${o.iso}:${o.dayName}`),
    [
      '2026-12-04:Piatok',
      '2026-12-05:Sobota',
      '2026-12-11:Piatok',
      '2026-12-12:Sobota',
    ]
  );
});

test('accepts only Saturday dates for solar observing and generates upcoming Saturdays', () => {
  assert.equal(isSaturday('2026-12-04'), false);
  assert.equal(isSaturday('2026-12-05'), true);
  assert.equal(isSaturday('2026-12-06'), false);
  assert.equal(isSaturday('invalid'), false);

  const satOptions = getUpcomingSaturdayDates(4, new Date(2026, 11, 4, 10, 0, 0));
  assert.deepEqual(
    satOptions.map((o) => `${o.iso}:${o.shortLabel}`),
    [
      '2026-12-05:So 05.12.',
      '2026-12-12:So 12.12.',
      '2026-12-19:So 19.12.',
      '2026-12-26:So 26.12.',
    ]
  );
});

test('returns sent when FormSubmit responds with success true', async () => {
  let capturedUrl = '';
  let capturedBody = '';
  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(url);
    capturedBody = String(init?.body || '');
    return new Response(JSON.stringify({ success: 'true', message: 'The form was submitted successfully.' }), {
      status: 200,
    });
  }) as typeof fetch;

  const result = await sendFormToObservatoryEmail(
    {
      formType: 'Kontakt',
      senderName: 'Marek',
      senderEmail: 'marek@test.sk',
      subject: 'Otázka',
      message: 'Kedy pozorujete?',
    },
    mockFetch
  );

  assert.equal(capturedUrl, FORMSUBMIT_AJAX_ENDPOINT);
  assert.ok(capturedBody.includes('marek@test.sk'));
  assert.equal(result.status, 'sent');
  assert.ok(result.feedback.includes(OBSERVATORY_TARGET_EMAIL));
});

test('returns needs_activation when FormSubmit requires first-time inbox activation', async () => {
  const mockFetch = (async () => {
    return new Response(
      JSON.stringify({
        success: 'false',
        message: 'This form needs Activation. Check your email.',
      }),
      { status: 200 }
    );
  }) as typeof fetch;

  const result = await sendFormToObservatoryEmail(
    {
      formType: 'Newsletter',
      senderName: 'Odberateľ',
      senderEmail: 'sub@test.sk',
      subject: 'Newsletter',
      message: 'Prihlásenie na odber',
    },
    mockFetch
  );

  assert.equal(result.status, 'needs_activation');
  assert.ok(result.mailtoUrl.startsWith('mailto:observatoriumorionarnutovce@gmail.com'));
});

test('returns fallback_mailto on network failure', async () => {
  const mockFetch = (async () => {
    throw new Error('Network unreachable');
  }) as typeof fetch;

  const result = await sendFormToObservatoryEmail(
    {
      formType: 'Kontakt',
      senderName: 'Eva',
      senderEmail: 'eva@test.sk',
      subject: 'Pozorovanie',
      message: 'Prosím termín.',
    },
    mockFetch
  );

  assert.equal(result.status, 'fallback_mailto');
  assert.ok(result.mailtoUrl.includes('observatoriumorionarnutovce@gmail.com'));
});
