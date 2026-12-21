import test from 'node:test';
import assert from 'node:assert/strict';
import { parseKhataEntry } from '../src/utils/khataEntry';

test('parses a spoken rupee amount without saving the voice draft', () => {
  const draft = parseKhataEntry('Aslam je khate mein 4500 rupiya likho');
  assert.equal(draft.amount, 4500);
});

test('supports comma-grouped amounts and does not multiply an unmarked total by quantity', () => {
  const draft = parseKhataEntry('Aslam ko 5 bori cheeni 45,000 ki udhaar di');
  assert.equal(draft.amount, 45000);
  assert.equal(draft.type, 'UDHAAR');
  assert.equal(draft.customerName, 'Aslam');
});

test('multiplies quantity only when the spoken entry explicitly says per-unit rate', () => {
  const draft = parseKhataEntry('Aslam 5 bori cheeni @ 9000 udhaar');
  assert.equal(draft.amount, 45000);
  assert.equal(draft.formula, '5 x 9000 = Rs. 45,000');
});

test('classifies jama and received amounts as paid, and diya/due amounts as udhaar', () => {
  assert.equal(parseKhataEntry('Ali 1000 Jama').type, 'PAID');
  assert.equal(parseKhataEntry('Ali 1000 wasool').type, 'PAID');
  assert.equal(parseKhataEntry('Ali 1000 received').type, 'PAID');
  assert.equal(parseKhataEntry('Ali 1000 diya').type, 'UDHAAR');
  assert.equal(parseKhataEntry('Ali 1000 due').type, 'UDHAAR');
});

test('normalizes Urdu and Arabic-Indic amount digits before parsing', () => {
  assert.equal(parseKhataEntry('علی ۱۲۳۴ jama').amount, 1234);
  assert.equal(parseKhataEntry('علي ١٢٣٤ udhaar').amount, 1234);
});
