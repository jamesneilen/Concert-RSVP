import test from 'node:test';
import assert from 'node:assert/strict';
import { getCampaignCountdown } from './countdownCampaign.ts';

test('daily poster rolls over at Cameroon midnight regardless of device timezone', () => {
  const before = getCampaignCountdown(Date.parse('2026-11-28T22:59:59Z'));
  const after = getCampaignCountdown(Date.parse('2026-11-28T23:00:00Z'));
  assert.equal(before.number, '29');
  assert.equal(before.date, '2026-11-28');
  assert.equal(after.number, '28');
  assert.equal(after.date, '2026-11-29');
});

test('final calendar day uses singular; concert day switches to hours', () => {
  assert.equal(getCampaignCountdown(Date.parse('2026-12-26T22:59:59Z')).label, 'DAY TO GO');
  const midnight = getCampaignCountdown(Date.parse('2026-12-26T23:00:00Z'));
  assert.equal(midnight.number, '13');
  assert.equal(midnight.label, 'HOURS TO GO');
  const finalHour = getCampaignCountdown(Date.parse('2026-12-27T11:30:00Z'));
  assert.equal(finalHour.number, '<1');
  assert.equal(finalHour.label, 'HOUR TO GO');
});

test('start time and later dates never produce negative countdowns', () => {
  assert.equal(getCampaignCountdown(Date.parse('2026-12-27T12:00:00Z')).number, 'TODAY');
  assert.equal(getCampaignCountdown(Date.parse('2026-12-27T23:00:00Z')).number, '2026');
});
