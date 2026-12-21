import test from 'node:test';
import assert from 'node:assert/strict';
import { appendHashChainedEntry, buildBalancedJournal, getActiveLedgerRecords, isBalancedJournal, isLedgerRecordReversed, LEDGER_GENESIS_HASH, upgradeLedgerHashChain, verifyLedgerHashChain } from '../src/utils/ledgerIntegrity';

test('hash-links appended entries in chronological order and detects edited fields', async () => {
  const first = await appendHashChainedEntry({
    id: 'one', role: 'SHOP', customerName: 'Amina', customerPhone: '', amount: 1250,
    type: 'PAID', details: 'Sale', extra: '', createdAt: 100, journal: buildBalancedJournal('PAID', 1250),
  });
  const second = await appendHashChainedEntry({
    id: 'two', role: 'SHOP', customerName: 'Bilal', customerPhone: '', amount: 500,
    type: 'UDHAAR', details: 'Credit sale', extra: '', createdAt: 200, journal: buildBalancedJournal('UDHAAR', 500),
  }, first.chainHash);

  assert.equal(first.prevHash, LEDGER_GENESIS_HASH);
  assert.equal(second.prevHash, first.chainHash);
  assert.equal(await verifyLedgerHashChain([second, first]), true);
  assert.equal(await verifyLedgerHashChain([{ ...second, amount: 501 }, first]), false);
});

test('upgrades legacy entries into a fresh SHA-256 chain without claiming old history was verified', async () => {
  const legacy = {
    id: 'legacy', role: 'SHOP', customerName: 'Amina', customerPhone: '', amount: 100,
    type: 'PAID' as const, details: 'Old sale', extra: '', createdAt: 100, chainHash: 'MZN-OLD-SEAL',
  };
  const result = await upgradeLedgerHashChain([legacy]);

  assert.equal(result.migrated, true);
  assert.equal(result.records[0].chainHash?.startsWith('sha256:'), true);
  assert.equal(await verifyLedgerHashChain(result.records), true);
  assert.equal(await verifyLedgerHashChain([{ ...result.records[0], details: 'Changed after migration' }]), false);
});

test('refuses to rewrite an already broken modern hash chain', async () => {
  const entry = await appendHashChainedEntry({
    id: 'modern', role: 'SHOP', customerName: 'Amina', customerPhone: '', amount: 100,
    type: 'PAID', details: '', extra: '', createdAt: 100, journal: buildBalancedJournal('PAID', 100),
  });
  await assert.rejects(() => upgradeLedgerHashChain([{ ...entry, amount: 101 }]), /hash chain is invalid/);
});

test('reversals remove original entries from active records without deleting history', () => {
  const original = { id: 'due-1', type: 'UDHAAR' as const };
  const reversal = { id: 'reverse-1', type: 'REVERSAL' as const, reversalOfId: original.id };
  const payment = { id: 'paid-1', type: 'PAID' as const };
  const history = [payment, reversal, original];

  assert.deepEqual(getActiveLedgerRecords(history).map((entry) => entry.id), ['paid-1']);
  assert.equal(isLedgerRecordReversed(original.id, history), true);
  assert.equal(history.length, 3);
});

test('commercial entries are double-entry balanced and reversal postings invert the original', async () => {
  const originalJournal = buildBalancedJournal('UDHAAR', 1250);
  assert.equal(isBalancedJournal(originalJournal), true);
  assert.equal(isBalancedJournal(buildBalancedJournal('BARTER', 1250)), false);
  const original = await appendHashChainedEntry({
    id: 'due-2', role: 'SHOP', customerName: 'Amina', customerPhone: '', amount: 1250,
    type: 'UDHAAR', details: 'Sale on credit', extra: '', createdAt: 300, journal: originalJournal,
  });
  const reversedJournal = buildBalancedJournal('REVERSAL', 1250, { reversalOf: originalJournal });
  const reversal = await appendHashChainedEntry({
    id: 'reverse-2', role: 'SHOP', customerName: 'Amina', customerPhone: '', amount: 1250,
    type: 'REVERSAL', reversalOfId: original.id, details: 'Correction', extra: '', createdAt: 400, journal: reversedJournal,
  }, original.chainHash);

  assert.deepEqual(reversedJournal.map(({ account, side }) => ({ account, side })), [
    { account: 'CUSTOMER_RECEIVABLE', side: 'CREDIT' },
    { account: 'MERCHANT_TRADE_CLEARING', side: 'DEBIT' },
  ]);
  assert.equal(await verifyLedgerHashChain([reversal, original]), true);
  assert.equal(await verifyLedgerHashChain([{ ...reversal, journal: originalJournal }, original]), false);
});
