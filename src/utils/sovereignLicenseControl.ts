export interface LicenseStatus {
  tier: 'FREE_BASIC' | 'PRO_ACTIVE' | 'PRO_EXPIRED';
  merchantId: string;
  expiresAt: string | null;
  unlockedFeatures: {
    manualKhata: boolean;
    aiVoiceEntry: boolean;
    whatsappTrojanReceipts: boolean;
    scamShieldAndGalla: boolean;
    haqProofVerifiedBadge: boolean;
  };
  bannerMessage: string;
}

const LICENSE_STORAGE_KEY = 'bolmizan_signed_license_v1';

// 1. Founder Generates a Signed License Key (Run in Founder Radar or Console)
export async function issueSovereignLicenseKey(
  merchantId: string,
  daysValid: number,
  founderSecret = 'BOLMIZAN-SAKRAND-MASTER-2026'
): Promise<string> {
  const expiryMs = Date.now() + daysValid * 24 * 60 * 60 * 1000;
  const payload = `${merchantId.trim().toUpperCase()}:${expiryMs}`;
  const sigBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${payload}:${founderSecret}`));
  const sigHex = Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
  return `BMPRO-${btoa(payload)}-${sigHex}`;
}

// 2. Client Device Verifies License Offline (Works with 0% Internet)
export async function verifyMerchantLicense(
  merchantId: string,
  founderSecret = 'BOLMIZAN-SAKRAND-MASTER-2026'
): Promise<LicenseStatus> {
  const savedKey = localStorage.getItem(LICENSE_STORAGE_KEY);

  if (!savedKey || !savedKey.startsWith('BMPRO-')) {
    return {
      tier: 'FREE_BASIC',
      merchantId,
      expiresAt: null,
      unlockedFeatures: {
        manualKhata: true,
        aiVoiceEntry: false,
        whatsappTrojanReceipts: false,
        scamShieldAndGalla: false,
        haqProofVerifiedBadge: false
      },
      bannerMessage: 'Free Basic Mode: AI Voice, WhatsApp Receipts & Scam Shield unlock karne ke liye Pro License active karein.'
    };
  }

  try {
    const [, encodedPayload, providedSig] = savedKey.split('-');
    const decoded = atob(encodedPayload);
    const [licensedMerchant, expiryStr] = decoded.split(':');
    const expiryMs = Number(expiryStr);

    const expectedBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${decoded}:${founderSecret}`));
    const expectedSig = Array.from(new Uint8Array(expectedBuf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();

    if (licensedMerchant !== merchantId.trim().toUpperCase() || providedSig !== expectedSig) {
      throw new Error('Invalid or tampered license signature');
    }

    if (Date.now() > expiryMs) {
      return {
        tier: 'PRO_EXPIRED',
        merchantId,
        expiresAt: new Date(expiryMs).toISOString(),
        unlockedFeatures: {
          manualKhata: true, // Old data stays readable so trust is never broken
          aiVoiceEntry: false,
          whatsappTrojanReceipts: false,
          scamShieldAndGalla: false,
          haqProofVerifiedBadge: false
        },
        bannerMessage: '⚠️ Aapka Pro License khatam ho gaya hai! AI Voice aur WhatsApp Receipts dobara chalu karne ke liye renewal payment karein.'
      };
    }

    return {
      tier: 'PRO_ACTIVE',
      merchantId,
      expiresAt: new Date(expiryMs).toISOString(),
      unlockedFeatures: {
        manualKhata: true,
        aiVoiceEntry: true,
        whatsappTrojanReceipts: true,
        scamShieldAndGalla: true,
        haqProofVerifiedBadge: true
      },
      bannerMessage: `✅ BolMizan Pro Active (Valid until ${new Date(expiryMs).toLocaleDateString('en-PK')})`
    };
  } catch {
    return {
      tier: 'FREE_BASIC',
      merchantId,
      expiresAt: null,
      unlockedFeatures: {
        manualKhata: true,
        aiVoiceEntry: false,
        whatsappTrojanReceipts: false,
        scamShieldAndGalla: false,
        haqProofVerifiedBadge: false
      },
      bannerMessage: 'Invalid License Key.'
    };
  }
}
