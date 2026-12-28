import { LedgerTx } from './p2pSovereignMesh';
export interface SovereignCreditProof { score: number; repaymentVelocityDays: number; fraudRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH'; syntheticVolumeBand: 'MICRO' | 'SMALL' | 'MEDIUM' | 'WHOLESALE'; proofHash: string; }
export class SyntheticCreditEngine {
  static async generateZeroKnowledgeCreditScore(ledger: LedgerTx[]): Promise<SovereignCreditProof> {
    if (ledger.length === 0) return { score: 500, repaymentVelocityDays: 0, fraudRiskLevel: 'LOW', syntheticVolumeBand: 'MICRO', proofHash: 'EMPTY_LEDGER_PROOF' };
    let totalCredit = 0, totalDebit = 0, roundNumberAnomalies = 0;
    for (const tx of ledger) {
      if (tx.type === 'CREDIT') totalCredit += tx.amount;
      else totalDebit += tx.amount;
      if (tx.amount >= 50000 && tx.amount % 10000 === 0) roundNumberAnomalies++;
    }
    const repaymentRatio = totalDebit > 0 ? Math.min(totalCredit / totalDebit, 1.5) : 1.0;
    const consistencyBonus = Math.min(ledger.length * 1.5, 150);
    const anomalyRatio = roundNumberAnomalies / ledger.length;
    const score = Math.round(Math.max(300, Math.min(900, 450 + repaymentRatio * 200 + consistencyBonus - anomalyRatio * 100)));
    const totalVolume = totalCredit + totalDebit;
    const syntheticVolumeBand = totalVolume > 5000000 ? 'WHOLESALE' : totalVolume > 1000000 ? 'MEDIUM' : totalVolume > 200000 ? 'SMALL' : 'MICRO';
    const fraudRiskLevel = anomalyRatio > 0.4 ? 'HIGH' : anomalyRatio > 0.2 ? 'MEDIUM' : 'LOW';
    const hashBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${score}|${syntheticVolumeBand}|${fraudRiskLevel}|${ledger.length}`));
    const proofHash = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
    return { score, repaymentVelocityDays: Math.max(1, Math.round(30 / (repaymentRatio || 1))), fraudRiskLevel, syntheticVolumeBand, proofHash };
  }
}
