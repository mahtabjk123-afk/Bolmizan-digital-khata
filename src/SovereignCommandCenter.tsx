import React, { useState, useEffect } from 'react';
import { SovereignLicenseEngine } from './utils/sovereignLicenseEngine';
import { OfflineDialectParser } from './utils/offlineDialectParser';
import { BolmizanGrassrootsService, DebtEdge } from './services/bolmizanGrassrootsService';
import { Omega1000ProfessionalOS } from './omega_1000/omega1000ProfessionalOS';
import { MizanGlobalControlKernel } from './sovereign_omega/mizanGlobalControlKernel';
import { ModernSovereignUpgrades } from './utils/modernSovereignUpgrades';
import { NetworkCompulsionEngine } from './utils/networkCompulsionEngine';
import { CenturyInevitabilityEngine } from './utils/centuryInevitabilityEngine';

interface KhataRecord { id: string; party: string; amount: number; type: 'CREDIT' | 'DEBIT'; date: string; seal: string; eternal: string; }

export const SovereignCommandCenter: React.FC = () => {
  const [tab, setTab] = useState<'KHATA' | 'RAAST' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'>('KHATA');
  const [phone, setPhone] = useState(() => localStorage.getItem('bmz_phone') || '03178752206');
  const [key, setKey] = useState(() => localStorage.getItem('bmz_license') || '');
  const [tier, setTier] = useState<'FREE' | 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE'>('FREE');
  const [input, setInput] = useState('');
  const [raastAmt, setRaastAmt] = useState('2500');
  const [rtlMode, setRtlMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [records, setRecords] = useState<KhataRecord[]>(() => { try { return JSON.parse(localStorage.getItem('bmz_records') || '[]'); } catch { return []; } });
  const [trash, setTrash] = useState<KhataRecord[]>([]);
  const [banner, setBanner] = useState('BOLMIZAN OMEGA-2126 | 195 Countries | Inflation-Proof Gold/Wheat Standard');

  useEffect(() => { localStorage.setItem('bmz_records', JSON.stringify(records)); }, [records]);
  useEffect(() => { if (key && phone) SovereignLicenseEngine.verifyOfflineKey(key, phone).then((r) => { if (r.valid) setTier(r.tier); }); }, [key, phone]);

  const verifyKey = async () => {
    localStorage.setItem('bmz_phone', phone);
    localStorage.setItem('bmz_license', key);
    const res = await SovereignLicenseEngine.verifyOfflineKey(key, phone);
    setTier(res.valid ? res.tier : 'FREE');
    const msg = res.valid ? 'SOVEREIGN LICENSE ACTIVE: ' + res.tier : 'LICENSE ERROR: ' + res.reason;
    setBanner(msg);
    ModernSovereignUpgrades.speakConfirmation(msg);
  };

  const addEntry = async (raw: string) => {
    const mathEvaluated = ModernSovereignUpgrades.evaluateInlineMath(raw);
    const p = OfflineDialectParser.parseVoiceTranscript(mathEvaluated);
    if (!p) { setBanner('Format: "Ahmed 500*12 udhar" ya "Ali 2000 jama"'); return; }
    const eternal = CenturyInevitabilityEngine.convertToEternalUnits(p.amount);
    const deed = await CenturyInevitabilityEngine.mintCenturyCommercialDeed(phone, p.partyName, p.amount, eternal.goldMilligrams);
    const entry: KhataRecord = {
      id: 'TX-' + Date.now(),
      party: p.partyName,
      amount: p.amount,
      type: p.type,
      date: new Date().toLocaleDateString('en-PK'),
      seal: deed.deedId,
      eternal: eternal.eternalTag,
    };
    setRecords([entry, ...records]);
    setInput('');
    const confirmText = p.partyName + ' ke khate mein ' + p.amount + ' rupay (' + eternal.goldMilligrams + ' mg sona) darj ho gaye';
    setBanner('DEED ' + deed.deedId + ': ' + confirmText);
    ModernSovereignUpgrades.speakConfirmation(confirmText);
  };

  const deleteEntry = (id: string) => {
    const target = records.find((r) => r.id === id);
    if (!target) return;
    setTrash([target, ...trash]);
    setRecords(records.filter((r) => r.id !== id));
    setBanner('Entry moved to Trash (Click Undo to restore)');
  };

  const undoDelete = () => {
    if (trash.length === 0) return;
    const [latest, ...rest] = trash;
    setRecords([latest, ...records]);
    setTrash(rest);
    setBanner('Restored: ' + latest.party + ' Rs.' + latest.amount);
  };

  const startMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setBanner('Direct mic support nahi, neeche type karein'); return; }
    const rec = new SR();
    rec.lang = 'ur-PK';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e: any) => { const t = e.results[0][0].transcript; setInput(t); addEntry(t); };
    rec.start();
  };

  const copyViralParchi = (r: KhataRecord) => {
    const base = NetworkCompulsionEngine.buildCompellingParchi(r.party, r.amount, r.type, r.seal, phone);
    const full = base + ' | ETERNAL VALUE LOCK: ' + (r.eternal || 'Gold-Indexed');
    navigator.clipboard?.writeText(full);
    setBanner('100-YEAR SOVEREIGN COMMERCIAL DEED COPIED FOR WHATSAPP!');
  };

  const copyViralInvite = () => {
    const invite = NetworkCompulsionEngine.buildBazaarInviteMessage(phone);
    navigator.clipboard?.writeText(invite);
    setBanner('GLOBAL NETWORK INVITE COPIED! Share to lock your trading network.');
  };

  const copyFullVaultBackup = () => {
    const snap = ModernSovereignUpgrades.exportEncryptedSnapshot(records, phone);
    navigator.clipboard?.writeText(snap);
    setBanner('100-YEAR ENCRYPTED ARCHIVE COPIED (' + records.length + ' records)');
  };

  const udhar = records.filter((r) => r.type === 'DEBIT').reduce((s, r) => s + r.amount, 0);
  const jama = records.filter((r) => r.type === 'CREDIT').reduce((s, r) => s + r.amount, 0);
  const netCash = jama - udhar;
  const amin = NetworkCompulsionEngine.calculateAminTrustScore(jama, udhar, records.length);

  const debts: DebtEdge[] = [
    { fromMerchant: 'Sakrand Store', toMerchant: 'Mandi Arthi', amount: 25000 },
    { fromMerchant: 'Mandi Arthi', toMerchant: 'Transport Adda', amount: 25000 },
    { fromMerchant: 'Transport Adda', toMerchant: 'Sakrand Store', amount: 20000 },
  ];
  const barter = BolmizanGrassrootsService.settleCircularBazaarDebts(debts);
  const treasury = Omega1000ProfessionalOS.calculateSovereignTreasury(jama, 50, 24500, true, 500000);
  const raastPayload = ModernSovereignUpgrades.generateRaastQrPayload(phone, 'BOLMIZAN GLOBAL', Number(raastAmt) || 0);
  const tabs: Array<'KHATA' | 'RAAST' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'> = ['KHATA', 'RAAST', 'BARTER', 'TREASURY', 'GLOBAL', 'LICENSE'];

  const el = React.createElement;
  const cardStyle = { background: '#0f172a', padding: '1rem', borderRadius: 12, border: '1px solid #1e293b' };
  const inputStyle = { padding: '0.75rem', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #334155', width: '100%', boxSizing: 'border-box' as const };

  return el('div', { dir: rtlMode ? 'rtl' : 'ltr', style: { fontFamily: 'system-ui, sans-serif', background: '#060911', color: '#f1f5f9', minHeight: '100vh', padding: '1rem' } },
    el('div', { style: { maxWidth: 860, margin: '0 auto' } },
      el('div', { style: { ...cardStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' } },
        el('div', null,
          el('h1', { style: { margin: 0, fontSize: '1.2rem', color: '#10b981' } }, 'BOLMIZAN OMEGA-2126'),
          el('small', { style: { color: '#fbbf24', fontWeight: 700 } }, amin.badge + ' (' + amin.score + '/1000) • 195 COUNTRIES')
        ),
        el('div', { style: { display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' } },
          el('button', { onClick: copyViralInvite, style: { background: '#10b981', color: '#022c22', border: 'none', borderRadius: 8, padding: '5px 10px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' } }, '+ Invite Network'),
          el('button', { onClick: () => setRtlMode(!rtlMode), style: { background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, rtlMode ? 'LTR' : 'RTL'),
          el('button', { onClick: copyFullVaultBackup, style: { background: '#1e293b', color: '#a78bfa', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, '100yr Vault'),
el('button', { onClick: () => window.print(), style: { background: '#1e293b', color: '#fbbf24', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, 'Print Deed'),
el('span', { style: { background: '#064e3b', color: '#6ee7b7', padding: '5px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 } }, tier)
)
),
el('div', { style: { background: '#020617', border: '1px solid #1e293b', color: '#38bdf8', padding: '0.75rem', borderRadius: 8, fontSize: '0.85rem', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
el('span', null, banner),
trash.length > 0 && el('button', { onClick: undoDelete, style: { background: '#f59e0b', color: '#000', border: 'none', borderRadius: 6, padding: '4px 10px', fontWeight: 700, cursor: 'pointer' } }, 'Undo (' + trash.length + ')')
),
el('div', { style: { display: 'flex', gap: '0.35rem', marginBottom: '0.75rem', overflowX: 'auto' } },
tabs.map((t) => el('button', {
key: t,
onClick: () => setTab(t),
style: { flex: 1, padding: '0.6rem', borderRadius: 8, border: 'none', fontWeight: 700, cursor: 'pointer', background: tab === t ? '#10b981' : '#0f172a', color: tab === t ? '#022c22' : '#cbd5e1' }
}, t))
),
tab === 'KHATA' && el('div', { style: cardStyle },
el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' } },
el('div', { style: { background: '#1e1b4b', padding: '0.75rem', borderRadius: 8 } },
el('div', { style: { fontSize: '0.7rem', color: '#a5b4fc' } }, 'UDHAR (BAQI)'),
el('div', { style: { fontSize: '1.15rem', fontWeight: 800, color: '#f87171' } }, 'Rs. ' + udhar.toLocaleString())
),
el('div', { style: { background: '#064e3b', padding: '0.75rem', borderRadius: 8 } },
el('div', { style: { fontSize: '0.7rem', color: '#6ee7b7' } }, 'JAMA (WASOOL)'),
el('div', { style: { fontSize: '1.15rem', fontWeight: 800, color: '#34d399' } }, 'Rs. ' + jama.toLocaleString())
),
el('div', { style: { background: '#172554', padding: '0.75rem', borderRadius: 8 } },
el('div', { style: { fontSize: '0.7rem', color: '#93c5fd' } }, 'NET ROZNAMCHA'),
el('div', { style: { fontSize: '1.15rem', fontWeight: 800, color: netCash >= 0 ? '#38bdf8' : '#fbbf24' } }, 'Rs. ' + netCash.toLocaleString())
)
),
el('div', { style: { display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' } },
el('input', { value: input, onChange: (e: any) => setInput(e.target.value), onKeyDown: (e: any) => e.key === 'Enter' && addEntry(input), placeholder: 'Ahmed 500*12 udhar (Auto-Gold/Wheat Lock)', style: { ...inputStyle, flex: 1 } }),
el('button', { onClick: startMic, style: { padding: '0 0.9rem', borderRadius: 8, background: listening ? '#ef4444' : '#2563eb', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' } }, listening ? '...' : 'Mic'),
el('button', { onClick: () => addEntry(input), style: { padding: '0 1rem', borderRadius: 8, background: '#10b981', color: '#022c22', border: 'none', fontWeight: 700, cursor: 'pointer' } }, 'Seal')
),
el('div', { style: { display: 'grid', gap: '0.5rem' } },
records.map((r) => el('div', { key: r.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '0.75rem', borderRadius: 8, flexWrap: 'wrap', gap: '0.5rem' } },
el('div', null,
el('div', { style: { fontWeight: 700 } }, r.party + ' • ' + r.seal),
el('small', { style: { color: '#fbbf24' } }, r.date + ' • ' + (r.eternal || ''))
),
el('div', { style: { display: 'flex', alignItems: 'center', gap: '0.4rem' } },
el('span', { style: { fontWeight: 800, color: r.type === 'DEBIT' ? '#f87171' : '#34d399' } }, 'Rs. ' + r.amount.toLocaleString()),
el('button', { onClick: () => copyViralParchi(r), style: { background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, '100yr Deed'),
el('button', { onClick: () => deleteEntry(r.id), style: { background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, 'X')
)
))
)
),
tab === 'RAAST' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.6rem' } },
el('h3', { style: { marginTop: 0, color: '#10b981' } }, 'Pakistan Raast & Global EMVCo Payment QR'),
el('input', { value: raastAmt, onChange: (e: any) => setRaastAmt(e.target.value), placeholder: 'Amount PKR (e.g. 2500)', style: inputStyle }),
el('pre', { style: { background: '#020617', padding: '0.75rem', borderRadius: 8, color: '#38bdf8', overflowX: 'auto', margin: 0 } }, raastPayload)
),
tab === 'BARTER' && el('div', { style: cardStyle },
el('h3', { style: { marginTop: 0, color: '#38bdf8' } }, 'Multilateral Circular-Debt Offset Engine'),
el('div', { style: { color: '#10b981', fontWeight: 800 } }, 'Liquidity Saved: Rs. ' + barter.cashSaved.toLocaleString())
),
tab === 'TREASURY' && el('div', { style: cardStyle },
el('h3', { style: { marginTop: 0, color: '#fbbf24' } }, 'Eternal Sharia Zakat, Ushr & Wirasat Engine'),
el('div', null, 'Zakat Due (2.5%): Rs. ' + treasury.zakatDue.toLocaleString() + ' | Ushr Due (5%): Rs. ' + treasury.ushrDue.toLocaleString())
),
tab === 'GLOBAL' && el('div', { style: cardStyle },
el('h3', { style: { marginTop: 0, color: '#a78bfa' } }, 'Mizan-ul-Alam 195-Country Sovereign Clearing'),
el('button', {
onClick: async () => {
const e1 = await MizanGlobalControlKernel.registerGlobalEntity('Sakrand', 'PAK', 'DUKANDAR');
const e2 = await MizanGlobalControlKernel.registerGlobalEntity('Global', 'UAE', 'ENTERPRISE');
const res = await MizanGlobalControlKernel.clearGlobalTransaction({ txId: 'G-' + Date.now(), fromEntityId: e1.entityId, toEntityId: e2.entityId, amountUSD: 500000, currency: 'USD', timestamp: Date.now() });
setBanner('CLEARED ,000 | Protocol Toll: $' + res.sovereignProtocolFeeUSD);
},
style: { padding: '0.75rem 1rem', borderRadius: 8, background: '#8b5cf6', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }
}, 'Execute  Global Clearing')
),
tab === 'LICENSE' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.6rem' } },
el('h3', { style: { marginTop: 0, color: '#10b981' } }, '100-Year Offline Sovereign License Activation'),
el('input', { value: phone, onChange: (e: any) => setPhone(e.target.value), placeholder: '03178752206', style: inputStyle }),
el('input', { value: key, onChange: (e: any) => setKey(e.target.value), placeholder: 'PRO_DUKANDAR...', style: inputStyle }),
el('button', { onClick: verifyKey, style: { padding: '0.75rem', borderRadius: 8, background: '#10b981', color: '#022c22', fontWeight: 800, border: 'none', cursor: 'pointer' } }, 'Activate 100-Year License')
)
)
);
};
export default SovereignCommandCenter;
