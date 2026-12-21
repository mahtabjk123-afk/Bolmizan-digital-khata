import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBarterExchange,
  calculateRestockSuggestion,
  calculateFeeBalance,
  calculatePropertyCommission,
  calculateRecoveryBalance,
  calculateStorageBill,
  calculateTailorBalance,
  calculateTransportSettlement,
} from '../src/utils/businessCalculations';

test('calculates remaining distributor recovery after partial payment', () => {
  const result = calculateRecoveryBalance({ invoicePkr: 25000, receivedPkr: 7000 });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.amountPkr, 18000);
  assert.equal(calculateRecoveryBalance({ invoicePkr: 25000, receivedPkr: 25000 }).ok, false);
});

test('calculates bag-per-day storage charges and rejects overpaid storage', () => {
  const result = calculateStorageBill({ bags: 100, kgPerBag: 50, ratePerBagPerDayPkr: 10, days: 7, advancePkr: 5000 });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.amountPkr, 2000);
  assert.equal(calculateStorageBill({ bags: 1, kgPerBag: 40, ratePerBagPerDayPkr: 10, days: 1, advancePkr: 10 }).ok, false);
});

test('calculates tailor order balance and requires valid measurements', () => {
  const result = calculateTailorBalance({
    orderPricePkr: 12000,
    advancePkr: 4000,
    measurements: { chest: 38, waist: 32, length: 42 },
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.amountPkr, 8000);
  assert.equal(calculateTailorBalance({ orderPricePkr: 1000, advancePkr: 0, measurements: { chest: 0 } }).ok, false);
});

test('calculates transport net after commission, driver advance, and diesel', () => {
  const result = calculateTransportSettlement({ freightPkr: 50000, commissionPercent: 10, driverAdvancePkr: 5000, dieselPkr: 8000 });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.amountPkr, 32000);
  assert.equal(calculateTransportSettlement({ freightPkr: 10000, commissionPercent: 20, driverAdvancePkr: 5000, dieselPkr: 4000 }).ok, false);
});

test('calculates school fee balance and property commission', () => {
  const fee = calculateFeeBalance({ feePkr: 5000, lateFeePkr: 500, alreadyPaidPkr: 2000 });
  const commission = calculatePropertyCommission({ installmentPkr: 100000, commissionPercent: 2 });
  assert.equal(fee.ok, true);
  assert.equal(commission.ok, true);
  if (fee.ok) assert.equal(fee.amountPkr, 3500);
  if (commission.ok) assert.equal(commission.amountPkr, 2000);
});

test('suggests reorder quantity from manual sales, lead time, and existing stock', () => {
  const suggestion = calculateRestockSuggestion({
    currentStockQuantity: 3,
    averageDailySalesQuantity: 2,
    supplierLeadTimeDays: 3,
    safetyStockDays: 1,
  });
  assert.deepEqual(suggestion, { ok: true, targetStockQuantity: 8, suggestedQuantity: 5 });

  const noReorderNeeded = calculateRestockSuggestion({
    currentStockQuantity: 12,
    averageDailySalesQuantity: 2,
    supplierLeadTimeDays: 3,
    safetyStockDays: 1,
  });
  assert.equal(noReorderNeeded.ok, true);
  if (noReorderNeeded.ok) assert.equal(noReorderNeeded.suggestedQuantity, 0);

  assert.equal(calculateRestockSuggestion({
    currentStockQuantity: -1,
    averageDailySalesQuantity: 2,
    supplierLeadTimeDays: 3,
    safetyStockDays: 1,
  }).ok, false);
});

test('records barter as a non-cash value comparison, with a balance direction', () => {
  const result = calculateBarterExchange({
    gaveItem: 'Wheat',
    gaveQuantity: 100,
    gaveUnit: 'kg',
    gaveUnitValuePkr: 120,
    receivedItem: 'Fertilizer',
    receivedQuantity: 10,
    receivedUnit: 'bag',
    receivedUnitValuePkr: 1000,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.amountPkr, 12000);
    assert.match(result.details, /Aap ne Rs 2000 zyada reference value di \(cash baqi nahin banaya\)/);
    assert.match(result.details, /NON-CASH BARTER/);
  }
  assert.equal(calculateBarterExchange({
    gaveItem: '',
    gaveQuantity: 1,
    gaveUnit: 'kg',
    gaveUnitValuePkr: 1,
    receivedItem: 'Rice',
    receivedQuantity: 1,
    receivedUnit: 'kg',
    receivedUnitValuePkr: 1,
  }).ok, false);

  const receivedMore = calculateBarterExchange({
    gaveItem: 'Rice',
    gaveQuantity: 10,
    gaveUnit: 'kg',
    gaveUnitValuePkr: 100,
    receivedItem: 'Tools',
    receivedQuantity: 1,
    receivedUnit: 'set',
    receivedUnitValuePkr: 1500,
  });
  assert.equal(receivedMore.ok, true);
  if (receivedMore.ok) assert.match(receivedMore.details, /Aap ne Rs 500 kam reference value di \(cash baqi nahin banaya\)/);

  const equalValues = calculateBarterExchange({
    gaveItem: 'Rice',
    gaveQuantity: 10,
    gaveUnit: 'kg',
    gaveUnitValuePkr: 100,
    receivedItem: 'Tools',
    receivedQuantity: 1,
    receivedUnit: 'set',
    receivedUnitValuePkr: 1000,
  });
  assert.equal(equalValues.ok, true);
  if (equalValues.ok) assert.match(equalValues.details, /reference value barabar hai/);
});
