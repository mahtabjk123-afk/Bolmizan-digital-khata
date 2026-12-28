export interface SovereignLicensePayload {
  licenseId: string;
  merchantPhone: string;
  tier: 'FREE' | 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE';
  issuedAt: number;
  expiresAt: number;
  maxDevices: number;
}
export class SovereignLicenseEngine {
  private static readonly SOVEREIGN_PUBLIC_SEED = 'BOLMIZAN-SAKRAND-2026-SOVEREIGN-ROOT';
  static async computeSignature(payload: SovereignLicensePayload): Promise<string> {
    const raw = `${payload.licenseId}|${payload.merchantPhone}|${payload.tier}|${payload.issuedAt}|${payload.expiresAt}|${this.SOVEREIGN_PUBLIC_SEED}`;
    const data = new TextEncoder().encode(raw);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24).toUpperCase();
  }
  static async verifyOfflineKey(licenseKey: string, merchantPhone: string) {
    try {
      const parts = licenseKey.trim().split('.');
      if (parts.length !== 5) return { valid: false, tier: 'FREE' as const, reason: 'INVALID_FORMAT' };
      const [tier, expiresStr, issuedStr, licenseId, providedSig] = parts;
      const expiresAt = Number(expiresStr);
      const issuedAt = Number(issuedStr);
      if (expiresAt !== 0 && Date.now() > expiresAt) return { valid: false, tier: 'FREE' as const, reason: 'LICENSE_EXPIRED' };
      const payload: SovereignLicensePayload = { licenseId, merchantPhone: merchantPhone.replace(/\D/g, ''), tier: tier as SovereignLicensePayload['tier'], issuedAt, expiresAt, maxDevices: tier === 'MANDI_ENTERPRISE' ? 10 : 2 };
      const expectedSig = await this.computeSignature(payload);
      if (expectedSig !== providedSig) return { valid: false, tier: 'FREE' as const, reason: 'CRYPTO_SIGNATURE_MISMATCH' };
      return { valid: true, tier: payload.tier };
    } catch { return { valid: false, tier: 'FREE' as const, reason: 'VERIFICATION_ERROR' }; }
  }
}
