export class UniversalDomainAdapter {
  // Domain 4 (Healthcare & Pharmacy): Medicine Expiry & Clinic Triage Check
  static checkPharmacyExpiry(batchName: string, expiryDateISO: string): { status: string; daysLeft: number } {
    const msLeft = new Date(expiryDateISO).getTime() - Date.now();
    const daysLeft = Math.ceil(msLeft / 86400000);
    const status = daysLeft < 0 ? 'EXPIRED_DO_NOT_SELL' : daysLeft <= 30 ? 'EXPIRING_SOON_ALERT' : 'SAFE_STOCK';
    return { status, daysLeft };
  }

  // Domain 5 (Agriculture & Mandi Arthi): Crop Sale, Commission (Arhat) & Bardana Netting
  static calculateMandiCropSettlement(weightKg: number, ratePer40Kg: number, arhatPct = 3.5, bardanaDeductionPKR = 0) {
    const grossValue = Math.round((weightKg / 40) * ratePer40Kg);
    const arhatFee = Math.round(grossValue * (arhatPct / 100));
    const netFarmerPayout = grossValue - arhatFee - bardanaDeductionPKR;
    return { grossValue, arhatFee, bardanaDeductionPKR, netFarmerPayout };
  }

  // Domain 6 (Logistics & Transport Bilty): Freight & Net Trip Profit
  static calculateBiltyTripProfit(freightRevenue: number, dieselCost: number, driverBhatta: number, tollTax: number) {
    const totalExpense = dieselCost + driverBhatta + tollTax;
    return { freightRevenue, totalExpense, netTripProfit: freightRevenue - totalExpense };
  }

  // Domain 7 (Education & Verifiable Credentials): Offline Cryptographic Skill Certificate
  static async issueOfflineSkillBadge(studentName: string, skillTitle: string, issuerPhone: string): Promise<string> {
    const raw = 'MZN-EDU|' + studentName.trim() + '|' + skillTitle.trim() + '|' + issuerPhone;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const hash = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 14).toUpperCase();
    return 'CERT-MZN-' + hash;
  }
}
