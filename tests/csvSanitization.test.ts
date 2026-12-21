import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeCsvCell } from '../server/csvSanitization.ts';

test('CSV cells neutralize spreadsheet formulas and leading control characters', () => {
  for (const prefix of ['=', '+', '-', '@', '\t', '\r']) {
    assert.equal(sanitizeCsvCell(`${prefix}1+1`), `"\'${prefix}1+1"`);
  }
  assert.equal(sanitizeCsvCell('  =1+1'), '"\'  =1+1"');
  assert.equal(sanitizeCsvCell('safe "text"'), '"safe ""text"""');
});
