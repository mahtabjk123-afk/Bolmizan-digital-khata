import assert from 'node:assert/strict';
import test from 'node:test';
import { computeSqlLedgerEntryHash, type SqlLedgerHashInput } from '../server/sqlLedgerIntegrity.ts';

const base: SqlLedgerHashInput = {
  id: 'entry-1',
  terminalId: 'shop-1',
  customerName: 'Customer',
  customerPhone: '+923001234567',
  entryType: 'CREDIT_GIVEN',
  amountPaisa: 250000,
  note: 'invoice',
  voiceTranscript: 'recorded by merchant',
  prevHash: 'previous-entry-hash',
  createdAt: '2026-12-14T08:00:00.000Z',
};

test('SQL ledger hash binds phone, note, transcript, and every existing chain field', () => {
  const originalHash = computeSqlLedgerEntryHash(base);
  const variants: Array<[string, SqlLedgerHashInput]> = [
    ['customer phone', { ...base, customerPhone: null }],
    ['note', { ...base, note: 'edited invoice' }],
    ['voice transcript', { ...base, voiceTranscript: 'edited transcript' }],
    ['customer name', { ...base, customerName: 'Different customer' }],
    ['amount', { ...base, amountPaisa: base.amountPaisa + 1 }],
    ['previous hash', { ...base, prevHash: 'different-previous-hash' }],
  ];
  for (const [field, changed] of variants) {
    assert.notEqual(computeSqlLedgerEntryHash(changed), originalHash, `${field} must affect the digest`);
  }
});
