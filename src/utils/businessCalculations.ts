export type BusinessCalculation =
  | { ok: true; amountPkr: number; details: string }
  | { ok: false; error: string };

export type RestockSuggestion =
  | { ok: true; targetStockQuantity: number; suggestedQuantity: number }
  | { ok: false; error: string };

function isPositiveWholeRupees(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeWholeRupees(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

export function calculateRestockSuggestion(input: {
  currentStockQuantity: number;
  averageDailySalesQuantity: number;
  supplierLeadTimeDays: number;
  safetyStockDays: number;
}): RestockSuggestion {
  const { currentStockQuantity, averageDailySalesQuantity, supplierLeadTimeDays, safetyStockDays } = input;
  if (!Number.isFinite(currentStockQuantity) || currentStockQuantity < 0) {
    return { ok: false, error: 'Maujooda stock zero ya us se zyada hona chahiye.' };
  }
  if (!Number.isFinite(averageDailySalesQuantity) || averageDailySalesQuantity < 0) {
    return { ok: false, error: 'Rozana farokht zero ya us se zyada honi chahiye.' };
  }
  if (!Number.isSafeInteger(supplierLeadTimeDays) || supplierLeadTimeDays <= 0) {
    return { ok: false, error: 'Supplier lead time positive whole days mein bharein.' };
  }
  if (!Number.isSafeInteger(safetyStockDays) || safetyStockDays < 0) {
    return { ok: false, error: 'Safety stock zero ya positive whole days mein bharein.' };
  }

  const targetStockQuantity = averageDailySalesQuantity * (supplierLeadTimeDays + safetyStockDays);
  const suggestedQuantity = Math.max(0, Math.ceil((targetStockQuantity - currentStockQuantity) * 100) / 100);
  if (
    !Number.isFinite(targetStockQuantity) ||
    !Number.isFinite(suggestedQuantity) ||
    targetStockQuantity > Number.MAX_SAFE_INTEGER / 100 ||
    suggestedQuantity > Number.MAX_SAFE_INTEGER / 100
  ) {
    return { ok: false, error: 'Restock estimate safe calculation limit se bahar hai.' };
  }

  return { ok: true, targetStockQuantity, suggestedQuantity };
}

export function calculateStorageBill(input: {
  bags: number;
  kgPerBag: number;
  ratePerBagPerDayPkr: number;
  days: number;
  advancePkr: number;
}): BusinessCalculation {
  const { bags, kgPerBag, ratePerBagPerDayPkr, days, advancePkr } = input;
  if (!Number.isSafeInteger(bags) || bags <= 0) return { ok: false, error: 'Bori ki tadaad positive whole number honi chahiye.' };
  if (!Number.isFinite(kgPerBag) || kgPerBag <= 0) return { ok: false, error: 'Har bori ka wazan zero se zyada hona chahiye.' };
  if (!isPositiveWholeRupees(ratePerBagPerDayPkr)) return { ok: false, error: 'Rozana per-bori kiraya positive poore rupay mein bharein.' };
  if (!Number.isSafeInteger(days) || days <= 0) return { ok: false, error: 'Storage ke din positive whole number hon.' };
  if (!isNonNegativeWholeRupees(advancePkr)) return { ok: false, error: 'Advance zero ya positive poore rupay mein bharein.' };

  const grossPkr = bags * ratePerBagPerDayPkr * days;
  const duePkr = grossPkr - advancePkr;
  if (!Number.isSafeInteger(grossPkr)) return { ok: false, error: 'Storage bill calculation safe limit se bahar hai.' };
  if (duePkr <= 0) return { ok: false, error: 'Advance bill ke barabar ya us se zyada hai.' };

  return {
    ok: true,
    amountPkr: duePkr,
    details: `${bags} bori x ${kgPerBag} kg x ${days} din x Rs ${ratePerBagPerDayPkr}/bori/day | Gross Rs ${grossPkr} | Advance Rs ${advancePkr} | Baqi Rs ${duePkr}`,
  };
}

export function calculateTailorBalance(input: {
  orderPricePkr: number;
  advancePkr: number;
  measurements: Record<string, number>;
}): BusinessCalculation {
  const { orderPricePkr, advancePkr, measurements } = input;
  if (!isPositiveWholeRupees(orderPricePkr)) return { ok: false, error: 'Order ki qeemat positive poore rupay mein bharein.' };
  if (!isNonNegativeWholeRupees(advancePkr)) return { ok: false, error: 'Advance zero ya positive poore rupay mein bharein.' };
  const measurementValues = Object.values(measurements);
  if (!measurementValues.length || measurementValues.some((value) => !Number.isFinite(value) || value <= 0)) {
    return { ok: false, error: 'Kam az kam ek naap bharein; tamam naap zero se zyada hon.' };
  }
  const duePkr = orderPricePkr - advancePkr;
  if (duePkr <= 0) return { ok: false, error: 'Advance order ki qeemat se kam hona chahiye.' };
  const measurementNote = Object.entries(measurements).map(([label, value]) => `${label} ${value}`).join(' cm, ');
  return {
    ok: true,
    amountPkr: duePkr,
    details: `Order Rs ${orderPricePkr} | Advance Rs ${advancePkr} | Baqi Rs ${duePkr} | Naap cm: ${measurementNote}`,
  };
}

export function calculateTransportSettlement(input: {
  freightPkr: number;
  commissionPercent: number;
  driverAdvancePkr: number;
  dieselPkr: number;
}): BusinessCalculation {
  const { freightPkr, commissionPercent, driverAdvancePkr, dieselPkr } = input;
  if (!isPositiveWholeRupees(freightPkr)) return { ok: false, error: 'Bilty kiraya positive poore rupay mein bharein.' };
  if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 100) {
    return { ok: false, error: 'Commission 0 se 100 percent ke darmiyan hona chahiye.' };
  }
  if (!isNonNegativeWholeRupees(driverAdvancePkr) || !isNonNegativeWholeRupees(dieselPkr)) {
    return { ok: false, error: 'Driver advance aur diesel poore, zero ya zyada rupay mein bharein.' };
  }
  const commissionPkr = Math.round(freightPkr * commissionPercent / 100);
  const netPkr = freightPkr - commissionPkr - driverAdvancePkr - dieselPkr;
  if (!Number.isSafeInteger(commissionPkr) || !Number.isSafeInteger(netPkr) || netPkr <= 0) {
    return { ok: false, error: 'Commission, advance aur diesel ke baad baqi safe aur zero se zyada hona chahiye.' };
  }
  return {
    ok: true,
    amountPkr: netPkr,
    details: `Freight Rs ${freightPkr} | Commission ${commissionPercent}% (Rs ${commissionPkr}) | Driver advance Rs ${driverAdvancePkr} | Diesel Rs ${dieselPkr} | Net Rs ${netPkr}`,
  };
}

export function calculateFeeBalance(input: {
  feePkr: number;
  lateFeePkr: number;
  alreadyPaidPkr: number;
}): BusinessCalculation {
  const { feePkr, lateFeePkr, alreadyPaidPkr } = input;
  if (!isPositiveWholeRupees(feePkr)) return { ok: false, error: 'Fee positive poore rupay mein bharein.' };
  if (!isNonNegativeWholeRupees(lateFeePkr) || !isNonNegativeWholeRupees(alreadyPaidPkr)) {
    return { ok: false, error: 'Late fee aur jama raqam zero ya positive poore rupay mein hon.' };
  }
  const totalPkr = feePkr + lateFeePkr;
  const duePkr = totalPkr - alreadyPaidPkr;
  if (!Number.isSafeInteger(totalPkr) || duePkr <= 0) return { ok: false, error: 'Jama raqam total fee ke barabar ya zyada hai.' };
  return {
    ok: true,
    amountPkr: duePkr,
    details: `Fee Rs ${feePkr} | Late fee Rs ${lateFeePkr} | Pehle jama Rs ${alreadyPaidPkr} | Baqi Rs ${duePkr}`,
  };
}

export function calculatePropertyCommission(input: {
  installmentPkr: number;
  commissionPercent: number;
}): BusinessCalculation {
  const { installmentPkr, commissionPercent } = input;
  if (!isPositiveWholeRupees(installmentPkr)) return { ok: false, error: 'Qist positive poore rupay mein bharein.' };
  if (!Number.isFinite(commissionPercent) || commissionPercent <= 0 || commissionPercent > 100) {
    return { ok: false, error: 'Commission 0 se zyada aur 100 percent ya us se kam ho.' };
  }
  const commissionPkr = Math.round(installmentPkr * commissionPercent / 100);
  if (!Number.isSafeInteger(commissionPkr) || commissionPkr <= 0) {
    return { ok: false, error: 'Is qist par commission positive whole rupee mein nahin banta.' };
  }
  return {
    ok: true,
    amountPkr: commissionPkr,
    details: `Installment Rs ${installmentPkr} | Commission ${commissionPercent}% | Commission due Rs ${commissionPkr}`,
  };
}

export function calculateRecoveryBalance(input: {
  invoicePkr: number;
  receivedPkr: number;
}): BusinessCalculation {
  const { invoicePkr, receivedPkr } = input;
  if (!isPositiveWholeRupees(invoicePkr)) return { ok: false, error: 'Invoice positive poore rupay mein bharein.' };
  if (!isNonNegativeWholeRupees(receivedPkr)) return { ok: false, error: 'Wasooli zero ya positive poore rupay mein bharein.' };
  const duePkr = invoicePkr - receivedPkr;
  if (duePkr <= 0) return { ok: false, error: 'Wasooli invoice ke barabar ya us se zyada hai.' };
  return {
    ok: true,
    amountPkr: duePkr,
    details: `Invoice Rs ${invoicePkr} | Wasool Rs ${receivedPkr} | Baqi Rs ${duePkr}`,
  };
}

export function calculateBarterExchange(input: {
  gaveItem: string;
  gaveQuantity: number;
  gaveUnit: string;
  gaveUnitValuePkr: number;
  receivedItem: string;
  receivedQuantity: number;
  receivedUnit: string;
  receivedUnitValuePkr: number;
}): BusinessCalculation {
  const { gaveItem, gaveQuantity, gaveUnit, gaveUnitValuePkr, receivedItem, receivedQuantity, receivedUnit, receivedUnitValuePkr } = input;
  if (!gaveItem.trim() || !receivedItem.trim()) return { ok: false, error: 'Dono taraf ke maal ka naam bharein.' };
  if (!Number.isFinite(gaveQuantity) || gaveQuantity <= 0 || !Number.isFinite(receivedQuantity) || receivedQuantity <= 0) {
    return { ok: false, error: 'Dono taraf ki miktar zero se zyada honi chahiye.' };
  }
  if (!gaveUnit.trim() || !receivedUnit.trim()) return { ok: false, error: 'Dono taraf ki unit likhein.' };
  if (!isPositiveWholeRupees(gaveUnitValuePkr) || !isPositiveWholeRupees(receivedUnitValuePkr)) {
    return { ok: false, error: 'Dono maal ki per-unit qeemat positive poore rupay mein bharein.' };
  }

  const gaveValuePkr = Math.round(gaveQuantity * gaveUnitValuePkr);
  const receivedValuePkr = Math.round(receivedQuantity * receivedUnitValuePkr);
  const differencePkr = gaveValuePkr - receivedValuePkr;
  if (!Number.isSafeInteger(gaveValuePkr) || !Number.isSafeInteger(receivedValuePkr) || !Number.isSafeInteger(differencePkr) || gaveValuePkr <= 0 || receivedValuePkr <= 0) {
    return { ok: false, error: 'Barter ki reference value safe calculation limit se bahar hai.' };
  }
  const balance = differencePkr > 0
    ? `Aap ne Rs ${differencePkr} zyada reference value di (cash baqi nahin banaya)`
    : differencePkr < 0
      ? `Aap ne Rs ${Math.abs(differencePkr)} kam reference value di (cash baqi nahin banaya)`
      : 'Dono taraf ki reference value barabar hai';

  return {
    ok: true,
    amountPkr: gaveValuePkr,
    details: `NON-CASH BARTER | Diya: ${gaveQuantity} ${gaveUnit} ${gaveItem} @ Rs ${gaveUnitValuePkr}/${gaveUnit} = Rs ${gaveValuePkr} | Liya: ${receivedQuantity} ${receivedUnit} ${receivedItem} @ Rs ${receivedUnitValuePkr}/${receivedUnit} = Rs ${receivedValuePkr} | ${balance} | Values manually entered; cash/payment verify nahin hua`,
  };
}
