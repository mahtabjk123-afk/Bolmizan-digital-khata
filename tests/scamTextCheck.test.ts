import test from 'node:test';
import assert from 'node:assert/strict';
import { checkScamText } from '../src/utils/scamTextCheck';

test('flags common suspicious message wording without claiming the transfer was blocked', () => {
  const result = checkScamText('Benazir 8171 inaam, apna OTP pin bhejein');
  assert.equal(result?.status, 'risk-indicators');
  assert.match(result?.reason || '', /official app\/account/);
});

test('never treats a familiar SMS format as authenticated payment evidence', () => {
  const result = checkScamText('From 8558: received Rs. 1,000 TID 12345');
  assert.equal(result?.status, 'unverified');
  assert.match(result?.reason || '', /authenticate nahin huay/);
});

test('returns no result for blank input and unverified for other text', () => {
  assert.equal(checkScamText('   '), null);
  assert.equal(checkScamText('Hello')?.status, 'unverified');
});
