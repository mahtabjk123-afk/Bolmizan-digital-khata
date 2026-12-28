import React, { useState } from 'react';
import { SovereignLicenseEngine } from './utils/sovereignLicenseEngine';
import { OfflineDialectParser } from './utils/offlineDialectParser';
import { BolmizanGrassrootsService } from './services/bolmizanGrassrootsService';
import { Omega1000ProfessionalOS } from './omega_1000/omega1000ProfessionalOS';
import { MizanGlobalControlKernel } from './sovereign_omega/mizanGlobalControlKernel';

export const SovereignCommandCenter: React.FC = () => {
  const [phone, setPhone] = useState('03178752206');
  const [licenseKey, setLicenseKey] = useState('');
  const [tier, setTier] = useState<'FREE' | 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE'>('FREE');
  const [voiceInput, setVoiceInput] = useState('Ahmed panj hazar udhar likh');
  const [outputLog, setOutputLog] = useState<string>('Bolmizan Omega-1000 Sovereign OS Ready (76 Engines Active)');

  const handleVerifyLicense = async () => {
    const res = await SovereignLicenseEngine.verifyOfflineKey(licenseKey, phone);
    if (res.valid) {
      setTier(res.tier);
      setOutputLog(`✅ LICENSE UNLOCKED: ${res.tier} | Offline Cryptographic Seal Verified`);
    } else {
      setOutputLog(`❌ LICENSE FAILED: ${res.reason}`);
    }
  };

  const handleVoiceParse = () => {
    const parsed = OfflineDialectParser.parseVoiceTranscript(voiceInput);
    setOutputLog(parsed
      ? `🎙️ PARSED ENTRY: Party=${parsed.partyName} | Amount=Rs.${parsed.amount} | Type=${parsed.type}`
      : '⚠️ Could not parse amount from voice command');
  };

  const handleRunBazaarDemo = () => {
    const barter = BolmizanGrassrootsService.settleCircularBazaarDebts([
      { fromMerchant: 'Sakrand Store', toMerchant: 'Mandi Arthi', amount: 15000 },
      { fromMerchant: 'Mandi Arthi', toMerchant: 'Transport Adda', amount: 15000 },
      { fromMerchant: 'Transport Adda', toMerchant: 'Sakrand Store', amount: 12000 },
    ]);
    const treasury = Omega1000ProfessionalOS.calculateSovereignTreasury(500000, 100, 24000, true, 300000);
    setOutputLog(
      `🔄 BARTER SAVED: Rs.${barter.cashSaved} Cash Saved | Net Required: Rs.${barter.optimizedSettlements[0]?.amount || 0}\n` +
      `🕌 ZAKAT DUE: Rs.${treasury.zakatDue} | USHR DUE: Rs.${treasury.ushrDue}`
    );
  };

  const handleGlobalClearingTest = async () => {
    const a = await MizanGlobalControlKernel.registerGlobalEntity('Sakrand Hub', 'PAK', 'DUKANDAR');
    const b = await MizanGlobalControlKernel.registerGlobalEntity('Global AI Node', 'USA', 'AI_AGENT');
    const tx = await MizanGlobalControlKernel.clearGlobalTransaction({
      txId: `TX-${Date.now()}`,
      fromEntityId: a.entityId,
      toEntityId: b.entityId,
      amountUSD: 1000000,
      currency: 'USD',
      timestamp: Date.now(),
    });
    setOutputLog(`🌍 GLOBAL CLEARING: Settled $${tx.netDeliveredUSD} | Protocol Toll (0.01%): $${tx.sovereignProtocolFeeUSD}`);
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#090d16', color: '#f8fafc', minHeight: '100vh', padding: '1.5rem' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, color: '#10b981' }}>BOLMIZAN OMEGA-1000 OS</h2>
          <span style={{ background: '#064e3b', color: '#6ee7b7', padding: '4px 12px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 'bold' }}>
            TIER: {tier} • 76 ENGINES
          </span>
        </div>

        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Merchant Phone" style={{ padding: 10, borderRadius: 8, background: '#1f2937', color: '#fff', border: '1px solid #374151' }} />
          <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="Paste Offline Sovereign License Key" style={{ padding: 10, borderRadius: 8, background: '#1f2937', color: '#fff', border: '1px solid #374151' }} />
          <button onClick={handleVerifyLicense} style={{ padding: 10, borderRadius: 8, background: '#10b981', color: '#022c22', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
            Unlock Sovereign License Offline
          </button>
        </div>

        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
          <input value={voiceInput} onChange={(e) => setVoiceInput(e.target.value)} placeholder="Sindhi/Urdu Voice Command" style={{ padding: 10, borderRadius: 8, background: '#1f2937', color: '#fff', border: '1px solid #374151' }} />
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={handleVoiceParse} style={{ flex: 1, padding: 10, borderRadius: 8, background: '#2563eb', color: '#fff', border: 'none', cursor: 'pointer' }}>Run Voice Khata</button>
            <button onClick={handleRunBazaarDemo} style={{ flex: 1, padding: 10, borderRadius: 8, background: '#7c3aed', color: '#fff', border: 'none', cursor: 'pointer' }}>Barter & Zakat Engine</button>
            <button onClick={handleGlobalClearingTest} style={{ flex: 1, padding: 10, borderRadius: 8, background: '#d97706', color: '#fff', border: 'none', cursor: 'pointer' }}>Global Clearing Toll</button>
          </div>
        </div>

        <pre style={{ background: '#030712', padding: '1rem', borderRadius: 8, color: '#38bdf8', whiteSpace: 'pre-wrap', margin: 0 }}>
          {outputLog}
        </pre>
      </div>
    </div>
  );
};
export default SovereignCommandCenter;
