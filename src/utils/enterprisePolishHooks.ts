export class EnterprisePolishHooks {
  static getFounderWhatsAppSupportUrl(merchantPhone: string, issue = 'Bolmizan Pro License / Help'): string {
    const msg = encodeURIComponent('Assalam-o-Alaikum Bolmizan HQ! Number: ' + merchantPhone + ' | Topic: ' + issue);
    return 'https://' + 'wa.me/923178752206?text=' + msg;
  }

  static isNightClosingTime(): boolean {
    const hour = new Date().getHours();
    return hour >= 20 && hour <= 23;
  }

  static parseMagicUrlParams(): { phone: string | null; key: string | null } {
    if (typeof window === 'undefined') return { phone: null, key: null };
    const params = new URLSearchParams(window.location.search);
    return { phone: params.get('phone'), key: params.get('key') };
  }
}
