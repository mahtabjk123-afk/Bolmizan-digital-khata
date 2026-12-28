import React, { useState, useEffect } from 'react';
import { SovereignLicenseEngine } from './utils/sovereignLicenseEngine';
import { OfflineDialectParser } from './utils/offlineDialectParser';
import { BolmizanGrassrootsService, DebtEdge } from './services/bolmizanGrassrootsService';
import { Omega1000ProfessionalOS } from './omega_1000/omega1000ProfessionalOS';
import { MizanGlobalControlKernel } from './sovereign_omega/mizanGlobalControlKernel';

interface KhataRecord {
  id: string;
  party: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  date: string;
  seal: string;
}

export const SovereignCommandCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'KHATA' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'>('KHATA');
  const [phone, setPhone] = useState(() => localStorage.getItem('bmz_phone') || '03178752206');
  const [licenseKey, setLicenseKey] = useState(() => localStorage.getItem('bmz_license') || '');
  const [tier, setTier] = useState<'FREE' | 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE'>('FREE');
  const [voiceInput, setVoiceInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [records, setRecords] = useState<KhataRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('bmz_records') || '[]');
    } catch {
      return [];
    }
  });
  const [statusBanner, setStatusBanner] = useState('Bolmizan Sovereign OS - 100% Offline & Tamper-Proof');

  useEffect(() => {
    localStorage.setItem('bmz_records', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    if (licenseKey && phone) {
      SovereignLicenseEngine.verifyOfflineKey(licenseKey, phone).then((res) => {
        if (res.valid) setTier(res.tier);
      });
    }
  }, [licenseKey, phone]);

  const handleVerifyLicense = async () => {
    localStorage.setItem('bmz_phone', phone);
    localStorage.setItem('bmz_license', licenseKey);
    const res = await SovereignLicenseEngine.verifyOfflineKey(licenseKey, phone);
    if (res.valid) {
      setTier(res.tier);
      setStatusBanner(`SOVEREIGN LICENSE ACTIVE: ${res.tier}`);
    } else {
      setTier('FREE');
      setStatusBanner(`LICENSE ERROR: ${res.reason}`);
    }
  };

  const handleAddKhataEntry = (rawText: string) => {
    const parsed = OfflineDialectParser.parseVoiceTranscript(rawText);
    if (!parsed) {
      setStatusBanner('Format: "Ahmed 5000 udhar" ya "Ali 2000 jama" likhein ya bolein');
      return;
    }
    const seal = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newEntry: KhataRecord = {
      id: `TX-${Date.now()}`,
      party: parsed.partyName,
      amount: parsed.amount,
      type: parsed.type,
      date: new Date().toLocaleDateString('en-PK'),
      seal,
    };
    setRecords([newEntry, ...records]);
    setVoiceInput('');
    setStatusBanner(`SEAL #${seal}: ${parsed.partyName} - Rs.${parsed.amount.toLocaleString()} (${parsed.type})`);
  };

  const startLiveMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusBanner('Is browser mein direct mic support nahi, neeche type karein');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'ur-PK';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setVoiceInput(transcript);
      handleAddKhataEntry(transcript);
    };
    recognition.start();
  };

  const copyParchiText = (r: KhataRecord) => {
    const typeLabel = r.type === 'DEBIT' ? 'Udhar/Baqi' : 'Jama/Wasool';
    const text = `BOLMIZAN DIGITAL PARCHI | Party: ${r.party} | Rs. ${r.amount.toLocaleString()} (${typeLabel}) | Date: ${r.date} | Seal: #${r.seal}`;
    navigator.clipboard?.writeText(text);
    setStatusBanner(`PARCHI COPIED FOR WHATSAPP: ${text}`);
  };

  const totalUdhar = records.filter((r) => r.type === 'DEBIT').reduce((s, r) => s + r.amount, 0);
  const totalJama = records.filter((r) => r.type === 'CREDIT').reduce((s, r) => s + r.amount, 0);

  const sampleDebts: DebtEdge[] = [
    { fromMerchant: 'Sakrand Store', toMerchant: 'Mandi Arthi', amount: 25000 },
    { fromMerchant: 'Mandi Arthi', toMerchant: 'Transport Adda', amount: 25000 },
    { fromMerchant: 'Transport Adda', toMerchant: 'Sakrand Store', amount: 20000 },
  ];
  const barterResult = BolmizanGrassrootsService.settleCircularBazaarDebts(sampleDebts);
  const treasuryResult = Omega1000ProfessionalOS.calculateSovereignTreasury(totalJama, 50, 24500, true, 500000);
  const tabs: Array<'KHATA' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'> = ['KHATA', 'BARTER', 'TREASURY', 'GLOBAL', 'LICENSE'];

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#060911', color: '#f1f5f9', minHeight: '100vh', padding: '1rem' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', padding: '1rem', borderRadius: 14, border: '1px solid #1e293b', marginBottom: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem', color: '#10b981' }}>BOLMIZAN OMEGA-1000</h1>
            <small style={{ color: '#94a3b8' }}>Zero-Dependency Sovereign Commerce OS</small>
          </div>
          <span style={{ background: tier === 'FREE' ? '#1e293b' : '#064e3b', color: tier === 'FREE' ? '#94a3b8' : '#6ee7b7', padding: '6px 12px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 }}>
            {tier}
          </span>
        </div>

        <div style={{ background: '#020617', border: '1px solid #1e293b', color: '#38bdf8', padding: '0.75rem 1rem', borderRadius: 10, fontSize: '0.85rem', marginBottom: '1rem' }}>
          {statusBanner}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', overflowX: 'auto' }}>
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1,
                padding: '0.7rem',
                borderRadius: 10,
                border: 'none',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeTab === tab ? '#10b981' : '#0f172a',
                color: activeTab === tab ? '#022c22' : '#cbd5e1',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'KHATA' && (
          <div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 14, border: '1px solid #1e293b' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: '#1e1b4b', padding: '1rem', borderRadius: 10 }}>
                <div style={{ fontSize: '0.8rem', color: '#a5b4fc' }}>TOTAL UDHAR (BAQI)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f87171' }}>Rs. {totalUdhar.toLocaleString()}</div>
              </div>
              <div style={{ background: '#064e3b', padding: '1rem', borderRadius: 10 }}>
                <div style={{ fontSize: '0.8rem', color: '#6ee7b7' }}>TOTAL JAMA (WASOOL)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#34d399' }}>Rs. {totalJama.toLocaleString()}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddKhataEntry(voiceInput)}
                placeholder='Bol kar ya likh kar darj karein: "Ahmed 5000 udhar"'
                style={{ flex: 1, padding: '0.8rem', borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #334155' }}
              />
              <button onClick={startLiveMic} style={{ padding: '0 1rem', borderRadius: 10, background: isListening ? '#ef4444' : '#2563eb', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
                {isListening ? 'Listening' : 'Mic'}
              </button>
              <button onClick={() => handleAddKhataEntry(voiceInput)} style={{ padding: '0 1.2rem', borderRadius: 10, background: '#10b981', color: '#022c22', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
                Save
              </button>
            </div>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {records.length === 0 && <p style={{ color: '#64748b', textAlign: 'center' }}>Abhi koi khata entry nahi hai. Upar likh kar ya bol kar shuru karein.</p>}
              {records.map((r) => (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '0.85rem 1rem', borderRadius: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.party} #{r.seal}</div>
                    <small style={{ color: '#94a3b8' }}>{r.date} - {r.type === 'DEBIT' ? 'Udhar Diya' : 'Jama Hua'}</small>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontWeight: 800, color: r.type === 'DEBIT' ? '#f87171' : '#34d399' }}>Rs. {r.amount.toLocaleString()}</span>
                    <button onClick={() => copyParchiText(r)} style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                      Copy Parchi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
Use code with caution.
)}
{activeTab === 'BARTER' && (
<div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 14, border: '1px solid #1e293b' }}>
<h3 style={{ marginTop: 0, color: '#38bdf8' }}>Bazaar Circular-Debt Offset Engine
Bina cash ke dukandaron aur mandiyon ke darmiyan phansay hue udhar ko clear karein:
<div style={{ background: '#020617', padding: '1rem', borderRadius: 10 }}>
<div style={{ color: '#10b981', fontWeight: 800, fontSize: '1.2rem' }}>Cash Saved: Rs. {barterResult.cashSaved.toLocaleString()}
<div style={{ color: '#cbd5e1', fontSize: '0.85rem', marginTop: 6 }}>
Final Net Settlement Needed: {barterResult.optimizedSettlements.map((s) => ${s.fromMerchant} to ${s.toMerchant} (Rs.${s.amount})).join(', ')}



)}
{activeTab === 'TREASURY' && (
<div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 14, border: '1px solid #1e293b' }}>
<h3 style={{ marginTop: 0, color: '#fbbf24' }}>Sovereign Zakat, Ushr & Wirasat Engine
<div style={{ display: 'grid', gap: '0.75rem', background: '#020617', padding: '1rem', borderRadius: 10 }}>
Total Zakatable Assets: Rs. {treasuryResult.totalZakatableWealth.toLocaleString()}
<div style={{ color: '#34d399' }}>Annual Zakat Due (2.5%): Rs. {treasuryResult.zakatDue.toLocaleString()}
<div style={{ color: '#38bdf8' }}>Agricultural Ushr Due (5% Nehri): Rs. {treasuryResult.ushrDue.toLocaleString()}


)}
{activeTab === 'GLOBAL' && (
<div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 14, border: '1px solid #1e293b' }}>
<h3 style={{ marginTop: 0, color: '#a78bfa' }}>Mizan-ul-Alam 195-Country Protocol
Autonomous M2M & Cross-Border Clearing with 0.01% Sovereign Protocol Toll.
<button
onClick={async () => {
const e1 = await MizanGlobalControlKernel.registerGlobalEntity('Sakrand Hub', 'PAK', 'DUKANDAR');
const e2 = await MizanGlobalControlKernel.registerGlobalEntity('Global Node', 'UAE', 'ENTERPRISE');
const res = await MizanGlobalControlKernel.clearGlobalTransaction({ txId: G-${Date.now()}, fromEntityId: e1.entityId, toEntityId: e2.entityId, amountUSD: 500000, currency: 'USD', timestamp: Date.now() });
setStatusBanner(CLEARED $500,000 | Protocol Toll Earned: $${res.sovereignProtocolFeeUSD} | Seal: ${res.settlementSeal});
}}
style={{ padding: '0.8rem 1.2rem', borderRadius: 10, background: '#8b5cf6', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' }}
>
Execute Live $500,000 Clearing Simulation


)}
{activeTab === 'LICENSE' && (
<div style={{ background: '#0f172a', padding: '1.25rem', borderRadius: 14, border: '1px solid #1e293b' }}>
<h3 style={{ marginTop: 0, color: '#10b981' }}>Offline Cryptographic License Activation
<div style={{ display: 'grid', gap: '0.75rem' }}>
<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Merchant Phone (03178752206)" style={{ padding: '0.8rem', borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #334155' }} />
<input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="PRO_DUKANDAR.0.1798..." style={{ padding: '0.8rem', borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #334155' }} />
<button onClick={handleVerifyLicense} style={{ padding: '0.85rem', borderRadius: 10, background: '#10b981', color: '#022c22', fontWeight: 800, border: 'none', cursor: 'pointer' }}>
Verify & Unlock Lifetime License



)}


);
};
export default SovereignCommandCenter;
