export interface StressTestInput { monthlyRevenue: number; monthlyExpenses: number; pendingUdharReceivable: number; cashInHand: number; }
export interface StressTestResult { survivalMonths: number; riskStatus: 'FORTRESS' | 'STABLE' | 'CRITICAL'; maxSafeUdharLimit: number; actionAdvice: string; }

export class BazaarRecessionSimulator {
  static runInflationStressTest(input: StressTestInput, inflationShockPercent = 30, udharDefaultPercent = 25): StressTestResult {
    const shockedExpenses = input.monthlyExpenses * (1 + inflationShockPercent / 100);
    const recoverableUdhar = input.pendingUdharReceivable * (1 - udharDefaultPercent / 100);
    const totalLiquidity = input.cashInHand + recoverableUdhar;
    const monthlyBurn = Math.max(0, shockedExpenses - input.monthlyRevenue * 0.85);
    const survivalMonths = monthlyBurn === 0 ? 99 : Number((totalLiquidity / monthlyBurn).toFixed(1));
    const riskStatus = survivalMonths >= 12 ? 'FORTRESS' : survivalMonths >= 4 ? 'STABLE' : 'CRITICAL';
    const maxSafeUdharLimit = Math.round(input.cashInHand * 0.4);
    const actionAdvice = riskStatus === 'CRITICAL'
      ? `Udhar foran rok dein aur ${maxSafeUdharLimit} se zyada credit na dein.`
      : `Aap ka karobar ${inflationShockPercent}% mehangai jhel sakta hai.`;
    return { survivalMonths, riskStatus, maxSafeUdharLimit, actionAdvice };
  }
}
