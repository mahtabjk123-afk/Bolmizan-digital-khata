import test from 'node:test';
import assert from 'node:assert/strict';
import { decryptLedgerBackup, encryptLedgerBackup, generateLedgerRecoveryKey, createRecoveryCardHtml } from '../src/utils/encryptedLedgerBackup';
import type { LedgerBackupRecord } from '../src/utils/ledgerBackup';

const sample: LedgerBackupRecord[] = [{
  id: 'record-1',
  role: 'SHOP',
  customerName: 'Amina Example',
  customerPhone: '03001234567',
  amount: 1234,
  type: 'PAID',
  details: 'Test sale',
  extra: '',
  createdAt: 1760000000000,
}];

test('encrypts ledger contents and restores only with the matching recovery key', async () => {
  const key = generateLedgerRecoveryKey();
  const encrypted = await encryptLedgerBackup(sample, key);

  assert.equal(encrypted.includes('Amina Example'), false);
  assert.deepEqual(await decryptLedgerBackup(encrypted, key), sample);
  await assert.rejects(() => decryptLedgerBackup(encrypted, generateLedgerRecoveryKey()), /Could not decrypt backup/);
});

test('rejects malformed or unsupported encrypted envelopes', async () => {
  const key = generateLedgerRecoveryKey();
  await assert.rejects(() => decryptLedgerBackup('not-json', key), /not valid JSON/);
  await assert.rejects(() => decryptLedgerBackup(JSON.stringify({ format: 'other', version: 1 }), key), /unsupported/);
});

test('recovery card includes a scannable key image and warns that it grants full ledger access', () => {
  const card = createRecoveryCardHtml(generateLedgerRecoveryKey(), 'data:image/png;base64,AA==');
  assert.match(card, /Anyone with this card and your encrypted backup can read the entire ledger/);
  assert.match(card, /data:image\/png;base64/);
});
