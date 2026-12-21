import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyLedgerSpeech, summarizeDailyLedger } from '../src/utils/dailyLedgerSummary';

test('summarizes only the selected local day and separates paid from due entries', () => {
  const day = new Date(2026, 11, 11, 12);
  const summary = summarizeDailyLedger([
    { createdAt: new Date(2026, 11, 11, 8).getTime(), type: 'PAID', amount: 1200 },
    { createdAt: new Date(2026, 11, 11, 9).getTime(), type: 'UDHAAR', amount: 500 },
    { createdAt: new Date(2026, 11, 11, 10).getTime(), type: 'BARTER', amount: 8000 },
    { createdAt: new Date(2026, 11, 10, 23).getTime(), type: 'PAID', amount: 9000 },
  ], day);

  assert.deepEqual(summary, {
    entryCount: 3,
    paidCount: 1,
    paidAmount: 1200,
    dueCount: 1,
    dueAmount: 500,
    barterCount: 1,
    barterReferenceAmount: 8000,
  });
  assert.match(dailyLedgerSpeech(summary), /Aaj 3 entries darj hui/);
  assert.match(dailyLedgerSpeech(summary), /Non-cash barter ki 1 entries, reference value Rs 8,000/);
});

test('ignores malformed dates, amounts, and entry statuses', () => {
  const summary = summarizeDailyLedger([
    { createdAt: Number.NaN, type: 'PAID', amount: 1 },
    { createdAt: new Date(2026, 11, 11).getTime(), type: 'UNKNOWN', amount: 1 },
    { createdAt: new Date(2026, 11, 11).getTime(), type: 'PAID', amount: Number.NaN },
  ], new Date(2026, 11, 11));

  assert.equal(summary.entryCount, 0);
});
