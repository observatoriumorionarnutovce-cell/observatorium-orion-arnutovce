import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReservationRulesEmailSummary,
  KEY_VISITOR_RULES,
  RULES_LAST_UPDATED,
  VISITOR_CONFIRMATION_STATEMENTS,
  VISITOR_RULE_SECTIONS,
} from './visitorRulesData';

test('contains all 16 key rules and 31 structured visitor rule sections', () => {
  assert.equal(KEY_VISITOR_RULES.length, 16);
  assert.equal(VISITOR_RULE_SECTIONS.length, 31);
  assert.ok(RULES_LAST_UPDATED.length > 0);

  const keyText = KEY_VISITOR_RULES.map((item) => item.text).join(' ');
  assert.ok(keyText.includes('5 až 10 minút'));
  assert.ok(keyText.includes('od 6 rokov'));
  assert.ok(keyText.includes('6 až 12 rokov'));
  assert.ok(keyText.includes('od 8 rokov'));
  assert.ok(keyText.includes('nenachádza toaleta'));
  assert.ok(keyText.includes('nie je parkovisko'));
  assert.ok(keyText.includes('Wi-Fi'));
  assert.ok(keyText.includes('1 €'));

  const cancellationSection = VISITOR_RULE_SECTIONS.find((s) => s.id === 'zrusenie-zmena');
  assert.ok(cancellationSection?.organizerConfirmNote?.includes('0,50 €'));

  const solarSection = VISITOR_RULE_SECTIONS.find((s) => s.id === 'pozorovanie-slnka');
  assert.equal(solarSection?.highlight, 'solar-danger');

  const fireSection = VISITOR_RULE_SECTIONS.find((s) => s.id === 'zakaz-ohna');
  assert.equal(fireSection?.highlight, 'fire-danger');
});

test('builds reservation email summary with dynamic date, time, constraints, and full rules link', () => {
  const text = buildReservationRulesEmailSummary({
    dateLabel: 'Sobota 12.12.2026',
    timeLabel: '20:30 – 22:30',
    fullRulesUrl: 'https://dgio45355.github.io/observatorium-orion/#pravidla',
  });

  assert.ok(text.includes('Ďakujeme za vašu rezerváciu'));
  assert.ok(text.includes('Sobota 12.12.2026'));
  assert.ok(text.includes('20:30 – 22:30'));
  assert.ok(text.includes('5 až 10 minút'));
  assert.ok(text.includes('1 € za osobu'));
  assert.ok(text.includes('teplé vrstvené oblečenie'));
  assert.ok(text.includes('toaleta'));
  assert.ok(text.includes('parkovisko'));
  assert.ok(text.includes('Wi-Fi'));
  assert.ok(text.includes('zákaz ohňa'));
  assert.ok(text.includes('zákaz alkoholu'));
  assert.ok(text.includes('pokyny organizátora'));
  assert.ok(text.includes('počasia'));
  assert.ok(text.includes('https://dgio45355.github.io/observatorium-orion/#pravidla'));
});

test('includes required distinct visitor and parent confirmation statements', () => {
  assert.ok(VISITOR_CONFIRMATION_STATEMENTS.visitor.includes('Potvrdzujem, že som sa oboznámil/a'));
  assert.ok(
    VISITOR_CONFIRMATION_STATEMENTS.parentOrGuardian.includes('Ako rodič alebo zákonný zástupca')
  );
  assert.ok(VISITOR_CONFIRMATION_STATEMENTS.legalDistinctionNote.includes('osobných údajov'));
});
