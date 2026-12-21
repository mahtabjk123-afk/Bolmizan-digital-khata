import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLedgerBackup } from '../src/utils/ledgerBackup';

const validRecord = {
  id: 'receipt-1',
  role: 'SHOP',
  customerName: 'Amina',
  customerPhone: '',
  amount: 1250,
  type: 'PAID',
  details: 'Sale',
  extra: '',
  createdAt: 1760000000000,
  prevHash: 'previous',
  chainHash: 'current',
};

test('parses valid backups and preserves supported ledger fields', () => {
  const records = parseLedgerBackup(JSON.stringify([validRecord]));

  assert.equal(records?.length, 1);
  assert.equal(records?.[0].customerName, 'Amina');
  assert.equal(records?.[0].amount, 1250);
  assert.equal(records?.[0].chainHash, 'current');
});

test('preserves barter backup records as a distinct non-cash type', () => {
  const records = parseLedgerBackup(JSON.stringify([{ ...validRecord, type: 'BARTER', details: 'NON-CASH BARTER' }]));

  assert.equal(records?.[0].type, 'BARTER');
  assert.match(records?.[0].details || '', /NON-CASH BARTER/);
});

test('preserves reversal references and balanced journal postings in backups', () => {
  const reversal = {
    ...validRecord,
    type: 'REVERSAL',
    reversalOfId: 'original-1',
    journal: [
      { account: 'CUSTOMER_RECEIVABLE', side: 'CREDIT', amountMinor: 125000, currency: 'PKR' },
      { account: 'MERCHANT_TRADE_CLEARING', side: 'DEBIT', amountMinor: 125000, currency: 'PKR' },
    ],
  };
  const records = parseLedgerBackup(JSON.stringify([reversal]));

  assert.equal(records?.[0].type, 'REVERSAL');
  assert.equal(records?.[0].reversalOfId, 'original-1');
  assert.equal(records?.[0].journal?.length, 2);
  assert.equal(parseLedgerBackup(JSON.stringify([{ ...reversal, journal: [{ account: 'INVALID' }] }])), null);
});

test('rejects malformed or mixed-validity backups instead of partially importing', () => {
  assert.equal(parseLedgerBackup('{invalid'), null);
  assert.equal(parseLedgerBackup(JSON.stringify({ records: [validRecord] })), null);
  assert.equal(parseLedgerBackup(JSON.stringify([validRecord, { ...validRecord, amount: -1 }])), null);
  assert.equal(parseLedgerBackup(JSON.stringify([{ ...validRecord, type: 'SETTLED' }])), null);
});

test('accepts an empty ledger backup', () => {
  assert.deepEqual(parseLedgerBackup('[]'), []);
});
