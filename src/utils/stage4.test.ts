import test from 'node:test';
import assert from 'node:assert/strict';
import { askOrionAssistant } from './aiAssistant';
import { DEFAULT_WEATHER } from '../data/observatoryData';

test('askOrionAssistant returns valid response from offline knowledge or assistant', async () => {
  const res = await askOrionAssistant('Bresser Spica', DEFAULT_WEATHER);
  assert.equal(typeof res.text, 'string');
  assert.ok(res.text.length > 0);
  assert.equal(typeof res.isAi, 'boolean');
});
