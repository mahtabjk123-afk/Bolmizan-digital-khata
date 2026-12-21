export type PlatformRole =
  | 'merchant'
  | 'farmer'
  | 'clinic'
  | 'academy'
  | 'agency'
  | 'exporter'
  | 'household'
  | 'government'
  | 'bank'
  | 'insurer'
  | 'supplier'
  | 'customer'
  | 'storage'
  | 'tailor'
  | 'transport'
  | 'property'
  | 'barter';

export interface PlatformProfile {
  role: PlatformRole;
  title: string;
  primaryLanguage: string;
  enabledModules: string[];
  complexity: 'simple' | 'standard' | 'advanced';
}

export const PLATFORM_PROFILES: Record<PlatformRole, PlatformProfile> = {
  merchant: { role: 'merchant', title: 'Dukaandar / Retail Merchant', primaryLanguage: 'ur-PK', enabledModules: ['khata', 'receipt', 'scam-shield', 'inventory'], complexity: 'simple' },
  farmer: { role: 'farmer', title: 'Kisan / Farmer', primaryLanguage: 'sd-PK', enabledModules: ['khata', 'receipt', 'crop-triage', 'mandi-reference', 'mandi-beejak-preview'], complexity: 'simple' },
  clinic: { role: 'clinic', title: 'Clinic / Health', primaryLanguage: 'ur-PK', enabledModules: ['khata', 'receipt', 'health-triage'], complexity: 'standard' },
  academy: { role: 'academy', title: 'Academy / Education', primaryLanguage: 'ur-PK', enabledModules: ['khata', 'receipt', 'fees', 'attendance'], complexity: 'standard' },
  agency: { role: 'agency', title: 'Agency / Freelancer', primaryLanguage: 'en-PK', enabledModules: ['invoice', 'receipt', 'contracts', 'projects'], complexity: 'advanced' },
  exporter: { role: 'exporter', title: 'Exporter / Trader', primaryLanguage: 'en-PK', enabledModules: ['trade', 'receipt', 'inventory', 'compliance-review'], complexity: 'advanced' },
  household: { role: 'household', title: 'Ghar / Household', primaryLanguage: 'ur-PK', enabledModules: ['khata', 'receipt', 'budget'], complexity: 'simple' },
  government: { role: 'government', title: 'Government / Public Service', primaryLanguage: 'en-PK', enabledModules: ['register', 'reports', 'audit', 'compliance-review'], complexity: 'advanced' },
  bank: { role: 'bank', title: 'Bank / FinTech', primaryLanguage: 'en-PK', enabledModules: ['ledger-api', 'risk-review', 'reports', 'payment-connector'], complexity: 'advanced' },
  insurer: { role: 'insurer', title: 'Insurance / Risk', primaryLanguage: 'en-PK', enabledModules: ['claims', 'risk-review', 'reports'], complexity: 'advanced' },
  supplier: { role: 'supplier', title: 'Supplier / Distributor', primaryLanguage: 'ur-PK', enabledModules: ['wholesale', 'inventory', 'orders', 'receipt'], complexity: 'standard' },
  customer: { role: 'customer', title: 'Customer / Gahak', primaryLanguage: 'ur-PK', enabledModules: ['receipt-verification', 'payment-history'], complexity: 'simple' },
  storage: { role: 'storage', title: 'Mill / Cold Storage', primaryLanguage: 'ur-PK', enabledModules: ['bag-billing-preview', 'weight-records'], complexity: 'standard' },
  tailor: { role: 'tailor', title: 'Tailor / Boutique', primaryLanguage: 'ur-PK', enabledModules: ['measurements', 'order-advance', 'receipt'], complexity: 'simple' },
  transport: { role: 'transport', title: 'Goods Transport / Bilty', primaryLanguage: 'ur-PK', enabledModules: ['bilty-cost-preview', 'driver-advance', 'receipt'], complexity: 'standard' },
  property: { role: 'property', title: 'Property Dealer', primaryLanguage: 'ur-PK', enabledModules: ['installment-tracking', 'commission-preview', 'receipt'], complexity: 'standard' },
  barter: { role: 'barter', title: 'Non-cash Barter Ledger', primaryLanguage: 'ur-PK', enabledModules: ['in-kind-exchange', 'reference-value', 'local-ledger'], complexity: 'simple' },
};

export const SUPPORTED_UI_LANGUAGES = [
  'ur-PK',
  'sd-PK',
  'pa-PK',
  'skr-PK',
  'ps-AF',
  'bal-PK',
  'ar-SA',
  'sw-KE',
  'hi-IN',
  'en-PK',
] as const;

export function getPlatformProfile(role: PlatformRole): PlatformProfile {
  return PLATFORM_PROFILES[role];
}
