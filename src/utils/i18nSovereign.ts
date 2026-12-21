export type SupportedSovereignLanguage = 'en' | 'ur' | 'sd' | 'ar';
const copy = {
    en: { languageName: 'English', direction: 'ltr', scamScannerPlaceholder: 'Paste SMS or message' },
    ur: { languageName: 'اردو', direction: 'rtl', scamScannerPlaceholder: 'SMS یا پیغام یہاں چسپاں کریں' },
    sd: { languageName: 'سنڌي', direction: 'rtl', scamScannerPlaceholder: 'SMS يا پيغام هتي پيسٽ ڪريو' },
    ar: { languageName: 'العربية', direction: 'rtl', scamScannerPlaceholder: 'الصق الرسالة هنا' },
} as const;
export const SOVEREIGN_COPY = copy;
export function getSovereignCopy(language: SupportedSovereignLanguage) { return copy[language]; }
