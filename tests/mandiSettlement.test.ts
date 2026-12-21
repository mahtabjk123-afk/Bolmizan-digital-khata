import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMandiSettlement, formatMandiSettlementDetails } from '../src/utils/mandiSettlement';

test('calculates gross, commission, deductions, advance, and farmer net payable', () => {
  const result = calculateMandiSettlement({
    weightKg: 1000,
    ratePer40Kg: 4150,
    commissionPercent: 5,
    deductionsPkr: 2000,
    advancePkr: 10000,
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.settlement, {
    weightKg: 1000,
    grossPkr: 103750,
    commissionPercent: 5,
    commissionPkr: 5188,
    deductionsPkr: 2000,
    advancePkr: 10000,
    netPayablePkr: 86562,
  });
  assert.match(formatMandiSettlementDetails('Gandum', result.settlement), /Gandum.*Farmer baqi Rs 86562/);
});

test('rejects invalid quantities, rates, commission, fractional deductions, and overpayment', () => {
  const base = {
    weightKg: 1000,
    ratePer40Kg: 4150,
    commissionPercent: 5,
    deductionsPkr: 0,
    advancePkr: 0,
  };

  assert.equal(calculateMandiSettlement({ ...base, weightKg: 0 }).ok, false);
  assert.equal(calculateMandiSettlement({ ...base, ratePer40Kg: -1 }).ok, false);
  assert.equal(calculateMandiSettlement({ ...base, commissionPercent: 101 }).ok, false);
  assert.equal(calculateMandiSettlement({ ...base, deductionsPkr: 1.5 }).ok, false);
  assert.equal(calculateMandiSettlement({ ...base, advancePkr: 100000 }).ok, false);
});
