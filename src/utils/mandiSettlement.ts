export interface MandiSettlementInput {
  weightKg: number;
  ratePer40Kg: number;
  commissionPercent: number;
  deductionsPkr: number;
  advancePkr: number;
}

export interface MandiSettlement {
  weightKg: number;
  grossPkr: number;
  commissionPercent: number;
  commissionPkr: number;
  deductionsPkr: number;
  advancePkr: number;
  netPayablePkr: number;
}

export type MandiSettlementResult =
  | { ok: true; settlement: MandiSettlement }
  | { ok: false; error: string };

export function calculateMandiSettlement(input: MandiSettlementInput): MandiSettlementResult {
  const { weightKg, ratePer40Kg, commissionPercent, deductionsPkr, advancePkr } = input;

  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    return { ok: false, error: 'Wazan zero se zyada hona chahiye.' };
  }
  if (!Number.isFinite(ratePer40Kg) || ratePer40Kg <= 0) {
    return { ok: false, error: '40 kg ka rate zero se zyada hona chahiye.' };
  }
  if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 100) {
    return { ok: false, error: 'Commission 0 se 100 percent ke darmiyan hona chahiye.' };
  }
  if (!Number.isSafeInteger(deductionsPkr) || deductionsPkr < 0) {
    return { ok: false, error: 'Katoti poore, zero ya zyada rupay mein likhein.' };
  }
  if (!Number.isSafeInteger(advancePkr) || advancePkr < 0) {
    return { ok: false, error: 'Advance poore, zero ya zyada rupay mein likhein.' };
  }

  const grossPkr = Math.round((weightKg / 40) * ratePer40Kg);
  if (!Number.isSafeInteger(grossPkr) || grossPkr <= 0) {
    return { ok: false, error: 'Is wazan aur rate se raqam calculate nahin ho saki.' };
  }

  const commissionPkr = Math.round((grossPkr * commissionPercent) / 100);
  const netPayablePkr = grossPkr - commissionPkr - deductionsPkr - advancePkr;
  if (!Number.isSafeInteger(commissionPkr)) {
    return { ok: false, error: 'Commission ki raqam safe calculation limit se bahar hai.' };
  }
  if (deductionsPkr + advancePkr > grossPkr - commissionPkr) {
    return { ok: false, error: 'Katoti aur advance gross raqam se zyada hain.' };
  }
  if (!Number.isSafeInteger(netPayablePkr) || netPayablePkr <= 0) {
    return { ok: false, error: 'Farmer ka baqi zero se zyada hona chahiye.' };
  }

  return {
    ok: true,
    settlement: {
      weightKg,
      grossPkr,
      commissionPercent,
      commissionPkr,
      deductionsPkr,
      advancePkr,
      netPayablePkr,
    },
  };
}

export function formatMandiSettlementDetails(
  crop: string,
  settlement: MandiSettlement,
): string {
  const cropPart = crop.trim() ? `${crop.trim()} | ` : '';
  return `${cropPart}${settlement.weightKg} kg | Gross Rs ${settlement.grossPkr} | Commission ${settlement.commissionPercent}% (Rs ${settlement.commissionPkr}) | Katoti Rs ${settlement.deductionsPkr} | Advance Rs ${settlement.advancePkr} | Farmer baqi Rs ${settlement.netPayablePkr}`;
}
