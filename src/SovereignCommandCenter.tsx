import React, { useState, useEffect } from 'react';
import { SovereignLicenseEngine } from './utils/sovereignLicenseEngine';
import { OfflineDialectParser } from './utils/offlineDialectParser';
import { BolmizanGrassrootsService, DebtEdge } from './services/bolmizanGrassrootsService';
import { Omega1000ProfessionalOS } from './omega_1000/omega1000ProfessionalOS';
import { MizanGlobalControlKernel } from './sovereign_omega/mizanGlobalControlKernel';

interface KhataRecord { id: string; party: string; amount: number; type: 'CREDIT' | 'DEBIT'; date: string; seal: string; }

export const SovereignCommandCenter: React.FC = () => {
  const [tab, setTab] = useState<'KHATA' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'>('KHATA');
  const [phone, setPhone] = useState(() => localStorage.getItem('bmz_phone') || '03178752206');
  const [key, setKey] = useState(() => localStorage.getItem('bmz_license') || '');
  const [tier, setTier] = useState<'FREE' | 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE'>('FREE');
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [records, setRecords] = useState<KhataRecord[]>(() => { try { return JSON.parse(localStorage.getItem('bmz_records') || '[]'); } catch { return []; } });
  const [banner, setBanner] = useState('Bolmizan Sovereign OS - 100% Offline & Tamper-Proof');

  useEffect(() => { localStorage.setItem('bmz_records', JSON.stringify(records)); }, [records]);
  useEffect(() => { if (key && phone) SovereignLicenseEngine.verifyOfflineKey(key, phone).then((r) => { if (r.valid) setTier(r.tier); }); }, [key, phone]);

  const verifyKey = async () => {
    localStorage.setItem('bmz_phone', phone);
    localStorage.setItem('bmz_license', key);
    const res = await SovereignLicenseEngine.verifyOfflineKey(key, phone);
    setTier(res.valid ? res.tier : 'FREE');
    setBanner(res.valid ? 'SOVEREIGN LICENSE ACTIVE: ' + res.tier : 'LICENSE ERROR: ' + res.reason);
  };

  const addEntry = (raw: string) => {
    const p = OfflineDialectParser.parseVoiceTranscript(raw);
    if (!p) { setBanner('Format: "Ahmed 5000 udhar" ya "Ali 2000 jama"'); return; }
    const seal = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRecords([{ id: 'TX-' + Date.now(), party: p.partyName, amount: p.amount, type: p.type, date: new Date().toLocaleDateString('en-PK'), seal }, ...records]);
    setInput('');
    setBanner('SEAL #' + seal + ': ' + p.partyName + ' - Rs.' + p.amount.toLocaleString());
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

  const copyParchi = (r: KhataRecord) => {
    const msg = 'BOLMIZAN PARCHI | ' + r.party + ' | Rs.' + r.amount.toLocaleString() + ' (' + r.type + ') | Seal #' + r.seal;
    navigator.clipboard?.writeText(msg);
    setBanner('COPIED: ' + msg);
  };

  const udhar = records.filter((r) => r.type === 'DEBIT').reduce((s, r) => s + r.amount, 0);
  const jama = records.filter((r) => r.type === 'CREDIT').reduce((s, r) => s + r.amount, 0);
  const debts: DebtEdge[] = [
    { fromMerchant: 'Sakrand Store', toMerchant: 'Mandi Arthi', amount: 25000 },
    { fromMerchant: 'Mandi Arthi', toMerchant: 'Transport Adda', amount: 25000 },
    { fromMerchant: 'Transport Adda', toMerchant: 'Sakrand Store', amount: 20000 },
  ];
  const barter = BolmizanGrassrootsService.settleCircularBazaarDebts(debts);
  const treasury = Omega1000ProfessionalOS.calculateSovereignTreasury(jama, 50, 24500, true, 500000);
  const tabs: Array<'KHATA' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'> = ['KHATA', 'BARTER', 'TREASURY', 'GLOBAL', 'LICENSE'];

  const el = React.createElement;
  const cardStyle = { background: '#0f172a', padding: '1.1rem', borderRadius: 12, border: '1px solid #1e293b' };
  const inputStyle = { padding: '0.75rem', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #334155', width: '100%', boxSizing: 'border-box' as const };

  return el('div', { style: { fontFamily: 'system-ui, sans-serif', background: '#060911', color: '#f1f5f9', minHeight: '100vh', padding: '1rem' } },
    el('div', { style: { maxWidth: 800, margin: '0 auto' } },
      el('div', { style: { ...cardStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' } },
        el('div', null,
          el('h1', { style: { margin: 0, fontSize: '1.2rem', color: '#10b981' } }, 'BOLMIZAN OMEGA-1000'),
          el('small', { style: { color: '#94a3b8' } }, 'Zero-Dependency Sovereign Commerce OS')
        ),
        el('span', { style: { background: '#064e3b', color: '#6ee7b7', padding: '4px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 } }, tier)
      ),
      el('div', { style: { background: '#020617', border: '1px solid #1e293b', color: '#38bdf8', padding: '0.75rem', borderRadius: 8, fontSize: '0.85rem', marginBottom: '1rem' } }, banner),
      el('div', { style: { display: 'flex', gap: '0.4rem', marginBottom: '1rem' } },
        tabs.map((t) => el('button', {
          key: t,
          onClick: () => setTab(t),
          style: { flex: 1, padding: '0.65rem', borderRadius: 8, border: 'none', fontWeight: 700, cursor: 'pointer', background: tab === t ? '#10b981' : '#0f172a', color: tab === t ? '#022c22' : '#cbd5e1' }
        }, t))
      ),
      tab === 'KHATA' && el('div', { style: cardStyle },
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' } },
          el('div', { style: { background: '#1e1b4b', padding: '0.8rem', borderRadius: 8 } },
            el('div', { style: { fontSize: '0.75rem', color: '#a5b4fc' } }, 'UDHAR (BAQI)'),
            el('div', { style: { fontSize: '1.3rem', fontWeight: 800, color: '#f87171' } }, 'Rs. ' + udhar.toLocaleString())
          ),
          el('div', { style: { background: '#064e3b', padding: '0.8rem', borderRadius: 8 } },
            el('div', { style: { fontSize: '0.75rem', color: '#6ee7b7' } }, 'JAMA (WASOOL)'),
            el('div', { style: { fontSize: '1.3rem', fontWeight: 800, color: '#34d399' } }, 'Rs. ' + jama.toLocaleString())
          )
        ),
        el('div', { style: { display: 'flex', gap: '0.5rem', marginBottom: '1rem' } },
          el('input', { value: input, onChange: (e: any) => setInput(e.target.value), onKeyDown: (e: any) => e.key === 'Enter' && addEntry(input), placeholder: 'Ahmed 5000 udhar', style: { ...inputStyle, flex: 1 } }),
          el('button', { onClick: startMic, style: { padding: '0 0.9rem', borderRadius: 8, background: listening ? '#ef4444' : '#2563eb', color: '#fff', border: 'none', fontWeight: 700 } }, listening ? '...' : 'Mic'),
          el('button', { onClick: () => addEntry(input), style: { padding: '0 1rem', borderRadius: 8, background: '#10b981', color: '#022c22', border: 'none', fontWeight: 700 } }, 'Save')
        ),
        el('div', { style: { display: 'grid', gap: '0.5rem' } },
          records.map((r) => el('div', { key: r.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '0.75rem', borderRadius: 8 } },
            el('div', null,
              el('div', { style: { fontWeight: 700 } }, r.party + ' #' + r.seal),
              el('small', { style: { color: '#94a3b8' } }, r.date + ' - ' + r.type)
            ),
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '0.5rem' } },
              el('span', { style: { fontWeight: 800, color: r.type === 'DEBIT' ? '#f87171' : '#34d399' } }, 'Rs. ' + r.amount.toLocaleString()),
              el('button', { onClick: () => copyParchi(r), style: { background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700 } }, 'Copy')
            )
          ))
        )
      ),
      tab === 'BARTER' && el('div', { style: cardStyle },
        el('h3', { style: { marginTop: 0, color: '#38bdf8' } }, 'Circular-Debt Barter Clearer'),
        el('div', { style: { color: '#10b981', fontWeight: 800 } }, 'Cash Saved: Rs. ' + barter.cashSaved.toLocaleString())
      ),
      tab === 'TREASURY' && el('div', { style: cardStyle },
        el('h3', { style: { marginTop: 0, color: '#fbbf24' } }, 'Sharia Zakat & Ushr'),
        el('div', null, 'Zakat Due: Rs. ' + treasury.zakatDue.toLocaleString() + ' | Ushr Due: Rs. ' + treasury.ushrDue.toLocaleString())
      ),
      tab === 'GLOBAL' && el('div', { style: cardStyle },
        el('h3', { style: { marginTop: 0, color: '#a78bfa' } }, '195-Country Protocol Clearing'),
        el('button', {
          onClick: async () => {
            const e1 = await MizanGlobalControlKernel.registerGlobalEntity('Sakrand', 'PAK', 'DUKANDAR');
            const e2 = await MizanGlobalControlKernel.registerGlobalEntity('Global', 'UAE', 'ENTERPRISE');
            const res = await MizanGlobalControlKernel.clearGlobalTransaction({ txId: 'G-' + Date.now(), fromEntityId: e1.entityId, toEntityId: e2.entityId, amountUSD: 500000, currency: 'USD', timestamp: Date.now() });
            setBanner('CLEARED $500,000 | Fee: $' + res.sovereignProtocolFeeUSD);
          },
          style: { padding: '0.75rem 1rem', borderRadius: 8, background: '#8b5cf6', color: '#fff', border: 'none', fontWeight: 700 }
        }, 'Run $500k Clearing')
      ),
      tab === 'LICENSE' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.6rem' } },
        el('h3', { style: { marginTop: 0, color: '#10b981' } }, 'Offline License Activation'),
Use code with caution.
el('input', { value: phone, onChange: (e: any) => setPhone(e.target.value), placeholder: '03178752206', style: inputStyle }),
el('input', { value: key, onChange: (e: any) => setKey(e.target.value), placeholder: 'PRO_DUKANDAR...', style: inputStyle }),
el('button', { onClick: verifyKey, style: { padding: '0.75rem', borderRadius: 8, background: '#10b981', color: '#022c22', fontWeight: 800, border: 'none' } }, 'Verify License')
)
)
);
};
export default SovereignCommandCenter;
