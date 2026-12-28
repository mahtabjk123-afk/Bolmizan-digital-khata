export class SovereignRevenueEngine {
  static readonly FOUNDER_ACCOUNT = '03178752206';
  static readonly PLANS = {
    PRO_DUKANDAR: { name: 'PRO DUKANDAR (LIFETIME)', pricePKR: 2500, priceUSD: 19, features: 'Unlimited Khata, 100yr Gold/Wheat Deeds, Raast QR, Print PDF' },
    MANDI_ENTERPRISE: { name: 'MANDI ENTERPRISE (LIFETIME)', pricePKR: 25000, priceUSD: 149, features: 'Multi-Branch, Circular Barter Clearer, 50-Shop Network Lock' },
  };

  static buildPaymentProofWhatsAppUrl(customerPhone: string, planKey: 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE', trxId: string): string {
    const plan = this.PLANS[planKey];
    const text = 'BOLMIZAN LICENSE ORDER | Plan: ' + plan.name + ' (Rs.' + plan.pricePKR + ') | Customer Phone: ' + customerPhone + ' | JazzCash/EasyPaisa/Raast TrxID: ' + (trxId || 'SENT') + ' | Please send my 1-Click Magic Activation Link!';
    return 'https://whatsapp.com' + encodeURIComponent(text);
  }
}
