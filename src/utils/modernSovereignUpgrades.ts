export class ModernSovereignUpgrades {
  static generateRaastQrPayload(ibanOrPhone: string, merchantName: string, amountPKR: number): string {
    const cleanId = ibanOrPhone.replace(/\s+/g, '');
    const amtStr = amountPKR > 0 ? amountPKR.toFixed(2) : '';
    return '00020101021226340014pk.raast.p2m0112' + cleanId.slice(0, 12) + '52045411530358654' + String(amtStr.length).padStart(2, '0') + amtStr + '5802PK59' + String(merchantName.slice(0, 20).length).padStart(2, '0') + merchantName.slice(0, 20) + '6304BMZ1';
  }

  static evaluateInlineMath(text: string): string {
    return text.replace(/(\d+(?:\.\d+)?)\s*([*+\-/])\s*(\d+(?:\.\d+)?)/g, (_, a, op, b) => {
      const n1 = Number(a), n2 = Number(b);
      if (op === '*') return String(Math.round(n1 * n2));
      if (op === '+') return String(Math.round(n1 + n2));
      if (op === '-') return String(Math.round(n1 - n2));
      if (op === '/' && n2 !== 0) return String(Math.round(n1 / n2));
      return _;
    });
  }

  static speakConfirmation(message: string) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(message);
      utter.lang = 'ur-PK';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }
  }

  static exportEncryptedSnapshot(records: unknown[], phone: string): string {
    const payload = { app: 'BOLMIZAN-OMEGA-3026', owner: phone, exportedAt: new Date().toISOString(), records };
    return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  }
}
