export interface ValuationMetrics { annualNetProfit: number; activeRepeatCustomers: number; creditScore: number; growthRatePercent: number; }

export class SovereignValuationEngine {
  static calculateBusinessValue(m: ValuationMetrics): { estimatedValuation: number; revenueMultiple: number; grade: string } {
    let multiple = 2.0; // Base SME multiple
    if (m.growthRatePercent > 20) multiple += 1.5;
    if (m.creditScore >= 750) multiple += 1.0;
    if (m.activeRepeatCustomers >= 200) multiple += 1.0;
    const estimatedValuation = Math.round(m.annualNetProfit * multiple);
    const grade = multiple >= 4.5 ? 'SOVEREIGN_ASSET' : multiple >= 3.0 ? 'HIGH_GROWTH_SME' : 'STANDARD_SHOP';
    return { estimatedValuation, revenueMultiple: Number(multiple.toFixed(1)), grade };
  }
}
