import React, { useState, useEffect } from 'react';
import { SovereignLicenseEngine } from './utils/sovereignLicenseEngine';
import { OfflineDialectParser } from './utils/offlineDialectParser';
import { BolmizanGrassrootsService, DebtEdge } from './services/bolmizanGrassrootsService';
import { Omega1000ProfessionalOS } from './omega_1000/omega1000ProfessionalOS';
import { MizanGlobalControlKernel } from './sovereign_omega/mizanGlobalControlKernel';
import { ModernSovereignUpgrades } from './utils/modernSovereignUpgrades';
import { NetworkCompulsionEngine } from './utils/networkCompulsionEngine';
import { CenturyInevitabilityEngine } from './utils/centuryInevitabilityEngine';
import { UniversalUniverseBridge } from './utils/universalUniverseBridge';
import { WorldDependencyLock } from './utils/worldDependencyLock';
import { SoftwareKingCore } from './utils/softwareKingCore';
import { EnterprisePolishHooks } from './utils/enterprisePolishHooks';
import { SovereignRevenueEngine } from './utils/sovereignRevenueEngine';
import { Global100Suite, KhataItem } from './utils/global100Suite';

export const SovereignCommandCenter: React.FC = () => {
  const [tab, setTab] = useState<'KHATA' | 'ANALYTICS' | 'UPGRADE' | 'ABSORB' | 'RAAST' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'>('KHATA');
  const [shopName, setShopName] = useState(() => localStorage.getItem('bmz_shop') || 'BOLMIZAN OMEGA-3026');
  const [phone, setPhone] = useState(() => localStorage.getItem('bmz_phone') || '03178752206');
  const [key, setKey] = useState(() => localStorage.getItem('bmz_license') || '');
  const [tier, setTier] = useState<'FREE' | 'PRO_DUKANDAR' | 'MANDI_ENTERPRISE'>('FREE');
  const [trxId, setTrxId] = useState('');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [costP, setCostP] = useState('1000');
  const [saleP, setSaleP] = useState('1250');
  const [qtyP, setQtyP] = useState('10');
  const [largeFont, setLargeFont] = useState(false);
  const [privacyOn, setPrivacyOn] = useState(false);
  const [did, setDid] = useState('');
  const [importBlob, setImportBlob] = useState('Ahmed Kiryana, 15000, Udhar\nSakrand Rice Mill, 45000, Jama');
  const [raastAmt, setRaastAmt] = useState('2500');
  const [rtlMode, setRtlMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [records, setRecords] = useState<KhataItem[]>(() => { try { return JSON.parse(localStorage.getItem('bmz_records') || '[]'); } catch { return []; } });
  const [trash, setTrash] = useState<KhataItem[]>([]);
  const [banner, setBanner] = useState(() => EnterprisePolishHooks.isNightClosingTime() ? 'NIGHTLY RITUAL (8 PM+): Seal Roznamcha & Export CSV!' : 'BOLMIZAN OMEGA-3026 | Global 100 Software Suite Active');

  useEffect(() => { localStorage.setItem('bmz_records', JSON.stringify(records)); }, [records]);
  useEffect(() => { localStorage.setItem('bmz_shop', shopName); }, [shopName]);

  useEffect(() => {
    const magic = EnterprisePolishHooks.parseMagicUrlParams();
    const activePhone = magic.phone || phone;
    const activeKey = magic.key || key;
    if (magic.phone) { setPhone(magic.phone); localStorage.setItem('bmz_phone', magic.phone); }
    if (magic.key) { setKey(magic.key); localStorage.setItem('bmz_license', magic.key); }
    WorldDependencyLock.mintUniversalDID(activePhone, 'PAK').then(setDid);
    if (activeKey && activePhone) {
      SovereignLicenseEngine.verifyOfflineKey(activeKey, activePhone).then((r) => {
        if (r.valid) { setTier(r.tier); if (magic.key) setBanner('MAGIC LINK ACTIVATED: ' + r.tier + ' UNLOCKED!'); }
      });
    }
  }, [key, phone]);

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
    if (tier === 'FREE' && records.length >= 10) {
      setTab('UPGRADE');
      setBanner('FREE TRIAL (10 ENTRIES) COMPLETE! Upgrade to PRO DUKANDAR (Rs. 2,500 Lifetime).');
      return;
    }
    const mathEvaluated = ModernSovereignUpgrades.evaluateInlineMath(raw);
    const p = OfflineDialectParser.parseVoiceTranscript(mathEvaluated);
    if (!p) { setBanner('Format: "Ahmed 500*12 udhar" ya "Ali 2000 jama"'); return; }
    const eternal = CenturyInevitabilityEngine.convertToEternalUnits(p.amount);
    const deed = await CenturyInevitabilityEngine.mintCenturyCommercialDeed(phone, p.partyName, p.amount, eternal.goldMilligrams);
    const entry: KhataItem = { id: 'TX-' + Date.now(), party: p.partyName, amount: p.amount, type: p.type, date: new Date().toLocaleDateString('en-PK'), seal: deed.deedId, eternal: eternal.eternalTag };
    setRecords([entry, ...records]);
    setInput('');
    const confirmText = p.partyName + ' ke khate mein ' + p.amount + ' rupay darj ho gaye';
    setBanner('DEED ' + deed.deedId + ': ' + confirmText);
    ModernSovereignUpgrades.speakConfirmation(confirmText);
  };

  const appendQuickAmount = (addVal: number) => {
    const m = input.match(/(\d+)/);
    if (m) setInput(input.replace(/(\d+)/, String(Number(m[1]) + addVal)));
    else setInput((input ? input.trim() + ' ' : 'Customer ') + addVal + ' udhar');
  };

  const exportCsvFile = () => {
    const header = 'Party,Amount,Type,Date,Seal,EternalValue\n';
    const rows = records.map((r) => "",,,"","","").join('\n');
    const dataStr = 'data:text/csv;charset=utf-8,' + encodeURIComponent(header + rows);
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', 'bolmizan-khata-' + new Date().toISOString().slice(0, 10) + '.csv');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setBanner('EXCEL CSV FILE EXPORTED!');
  };

  const handleUniversalAbsorb = async () => {
    const imported = UniversalUniverseBridge.absorbAnySoftwareData(importBlob);
    if (imported.length === 0) { setBanner('No valid records detected'); return; }
    const newEntries: KhataItem[] = [];
    for (const item of imported) {
      const eternal = CenturyInevitabilityEngine.convertToEternalUnits(item.amount);
      const deed = await CenturyInevitabilityEngine.mintCenturyCommercialDeed(phone, item.party, item.amount, eternal.goldMilligrams);
      newEntries.push({ id: 'IMP-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), party: item.party, amount: item.amount, type: item.type, date: new Date().toLocaleDateString('en-PK'), seal: deed.deedId, eternal: eternal.eternalTag });
    }
    setRecords([...newEntries, ...records]);
    setTab('KHATA');
    setBanner('ABSORBED ' + newEntries.length + ' RECORDS INTO ' + shopName + '!');
  };

  const deleteEntry = (id: string) => {
    const target = records.find((r) => r.id === id);
    if (!target) return;
    setTrash([target, ...trash]);
    setRecords(records.filter((r) => r.id !== id));
    setBanner('Moved to Trash (Click Undo to restore)');
  };

  const undoDelete = () => {
    if (trash.length === 0) return;
    const [latest, ...rest] = trash;
    setRecords([latest, ...records]);
    setTrash(rest);
    setBanner('Restored: ' + latest.party);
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

  const copyViralParchi = async (r: KhataItem) => {
    const lock = await WorldDependencyLock.createCounterpartyLock(did, r.party, r.amount);
    const base = NetworkCompulsionEngine.buildCompellingParchi(r.party, r.amount, r.type, r.seal, phone);
    navigator.clipboard?.writeText(shopName + ' | ' + base + ' | LOCK: ' + lock.lockCode + ' | ' + (r.eternal || ''));
    setBanner('2-SIDED COUNTERPARTY LOCK PARCHI COPIED (' + lock.lockCode + ')');
  };

  const udhar = records.filter((r) => r.type === 'DEBIT').reduce((s, r) => SoftwareKingCore.addExactPKR(s, r.amount), 0);
  const jama = records.filter((r) => r.type === 'CREDIT').reduce((s, r) => SoftwareKingCore.addExactPKR(s, r.amount), 0);
  const netCash = SoftwareKingCore.addExactPKR(jama, -udhar);
  const amin = NetworkCompulsionEngine.calculateAminTrustScore(jama, udhar, records.length);
  const recoverySeed = SoftwareKingCore.generateRecoveryPhrase(phone);
  const filteredRecords = records.filter((r) => r.party.toLowerCase().includes(search.toLowerCase()));
  const searchPartyNet = search.trim() ? filteredRecords.reduce((s, r) => SoftwareKingCore.addExactPKR(s, r.type === 'DEBIT' ? r.amount : -r.amount), 0) : 0;
  const recentParties = Array.from(new Set(records.map((r) => r.party))).slice(0, 5);
  const quickChips =;

  const leaderboard = Global100Suite.getCustomerLeaderboard(records);
  const trial = Global100Suite.computeTrialBalance(records);
  const margin = Global100Suite.calculateTradeMargin(Number(costP) || 0, Number(saleP) || 0, Number(qtyP) || 0, 0);

  const debts: DebtEdge[] = [
    { fromMerchant: 'Sakrand Store', toMerchant: 'Mandi Arthi', amount: 25000 },
    { fromMerchant: 'Mandi Arthi', toMerchant: 'Transport Adda', amount: 25000 },
    { fromMerchant: 'Transport Adda', toMerchant: 'Sakrand Store', amount: 20000 },
  ];
  const barter = BolmizanGrassrootsService.settleCircularBazaarDebts(debts);
  const treasury = Omega1000ProfessionalOS.calculateSovereignTreasury(jama, 50, 24500, true, 500000);
const raastPayload = ModernSovereignUpgrades.generateRaastQrPayload(phone, shopName, Number(raastAmt) || 0);
const tabs: Array<'KHATA' | 'ANALYTICS' | 'UPGRADE' | 'ABSORB' | 'RAAST' | 'BARTER' | 'TREASURY' | 'GLOBAL' | 'LICENSE'> = ['KHATA', 'ANALYTICS', 'UPGRADE', 'ABSORB', 'RAAST', 'BARTER', 'TREASURY', 'GLOBAL', 'LICENSE'];
const el = React.createElement;
const cardStyle = { background: '#0f172a', padding: '1rem', borderRadius: 12, border: '1px solid #1e293b' };
const inputStyle = { padding: '0.75rem', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #334155', width: '100%', boxSizing: 'border-box' as const, fontSize: largeFont ? '1.1rem' : '0.95rem' };
return el('div', { dir: rtlMode ? 'rtl' : 'ltr', style: { fontFamily: 'system-ui, sans-serif', background: '#060911', color: '#f1f5f9', minHeight: '100vh', padding: '1rem', fontSize: largeFont ? '1.12rem' : '1rem' } },
el('div', { style: { maxWidth: 940, margin: '0 auto' } },
el('div', { style: { ...cardStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' } },
el('div', null,
el('h1', { style: { margin: 0, fontSize: '1.2rem', color: '#10b981' } }, shopName),
el('small', { style: { color: '#fbbf24', fontWeight: 700 } }, amin.badge + ' (' + amin.score + '/1000) • Recovery: ' + trial.recoveryRatio + '%')
),
el('div', { style: { display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' } },
el('button', { onClick: () => setTab('UPGRADE'), style: { background: '#f59e0b', color: '#000', border: 'none', borderRadius: 8, padding: '5px 9px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' } }, 'Upgrade'),
el('a', { href: EnterprisePolishHooks.getFounderWhatsAppSupportUrl(phone), target: '_blank', rel: 'noreferrer', style: { background: '#16a34a', color: '#fff', textDecoration: 'none', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 800 } }, 'Help HQ'),
el('button', { onClick: () => setLargeFont(!largeFont), style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, largeFont ? 'A-' : 'A+'),
el('button', { onClick: () => setPrivacyOn(!privacyOn), style: { background: privacyOn ? '#ef4444' : '#1e293b', color: '#fff', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, privacyOn ? 'Show' : 'Hide'),
el('button', { onClick: exportCsvFile, style: { background: '#1e293b', color: '#a78bfa', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, 'CSV'),
el('button', { onClick: () => setRtlMode(!rtlMode), style: { background: '#1e293b', color: '#38bdf8', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, rtlMode ? 'LTR' : 'RTL'),
el('button', { onClick: () => window.print(), style: { background: '#1e293b', color: '#fbbf24', border: '1px solid #334155', borderRadius: 8, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, 'Print'),
el('span', { style: { background: '#064e3b', color: '#6ee7b7', padding: '5px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 } }, tier)
)
),
el('div', { style: { background: '#020617', border: '1px solid #1e293b', color: '#38bdf8', padding: '0.75rem', borderRadius: 8, fontSize: '0.85rem', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
el('span', null, banner),
trash.length > 0 && el('button', { onClick: undoDelete, style: { background: '#f59e0b', color: '#000', border: 'none', borderRadius: 6, padding: '4px 10px', fontWeight: 700, cursor: 'pointer' } }, 'Undo (' + trash.length + ')')
),
el('div', { style: { display: 'flex', gap: '0.28rem', marginBottom: '0.75rem', overflowX: 'auto' } },
tabs.map((t) => el('button', {
key: t,
onClick: () => setTab(t),
style: { flex: 1, padding: '0.5rem', borderRadius: 8, border: 'none', fontWeight: 700, fontSize: '0.74rem', cursor: 'pointer', background: tab === t ? '#10b981' : '#0f172a', color: tab === t ? '#022c22' : '#cbd5e1' }
}, t))
),
tab === 'KHATA' && el('div', { style: cardStyle },
el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' } },
el('div', { style: { background: '#1e1b4b', padding: '0.75rem', borderRadius: 8 } },
el('div', { style: { fontSize: '0.7rem', color: '#a5b4fc' } }, 'UDHAR (BAQI)'),
el('div', { style: { fontSize: '1.15rem', fontWeight: 800, color: '#f87171' } }, SoftwareKingCore.formatAmount(udhar, privacyOn))
),
el('div', { style: { background: '#064e3b', padding: '0.75rem', borderRadius: 8 } },
el('div', { style: { fontSize: '0.7rem', color: '#6ee7b7' } }, 'JAMA (WASOOL)'),
el('div', { style: { fontSize: '1.15rem', fontWeight: 800, color: '#34d399' } }, SoftwareKingCore.formatAmount(jama, privacyOn))
),
el('div', { style: { background: '#172554', padding: '0.75rem', borderRadius: 8 } },
el('div', { style: { fontSize: '0.7rem', color: '#93c5fd' } }, 'NET ROZNAMCHA'),
el('div', { style: { fontSize: '1.15rem', fontWeight: 800, color: netCash >= 0 ? '#38bdf8' : '#fbbf24' } }, SoftwareKingCore.formatAmount(netCash, privacyOn))
)
),
el('div', { style: { display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' } },
el('input', { value: input, onChange: (e: any) => setInput(e.target.value), onKeyDown: (e: any) => e.key === 'Enter' && addEntry(input), placeholder: 'Ahmed 500*12 udhar (Voice + Math)', style: { ...inputStyle, flex: 1 } }),
el('button', { onClick: startMic, style: { padding: '0 0.9rem', borderRadius: 8, background: listening ? '#ef4444' : '#2563eb', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer' } }, listening ? '...' : 'Mic'),
el('button', { onClick: () => addEntry(input), style: { padding: '0 1rem', borderRadius: 8, background: '#10b981', color: '#022c22', border: 'none', fontWeight: 700, cursor: 'pointer' } }, 'Seal')
),
el('div', { style: { display: 'flex', gap: '0.4rem', marginBottom: '0.6rem', flexWrap: 'wrap' } },
quickChips.map((amt) => el('button', { key: amt, onClick: () => appendQuickAmount(amt), style: { background: '#1e293b', color: '#34d399', border: '1px solid #334155', borderRadius: 6, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, '+Rs.' + amt.toLocaleString())),
recentParties.map((name) => el('button', { key: name, onClick: () => setInput(name + ' 1000 udhar'), style: { background: '#0f172a', color: '#38bdf8', border: '1px solid #1e293b', borderRadius: 6, padding: '4px 10px', fontSize: '0.75rem', cursor: 'pointer' } }, '@' + name))
),
records.length > 0 && el('input', { value: search, onChange: (e: any) => setSearch(e.target.value), placeholder: 'Search customer name for net balance...', style: { ...inputStyle, marginBottom: '0.6rem', padding: '0.55rem' } }),
search.trim() && el('div', { style: { background: '#1e1b4b', padding: '0.6rem 0.9rem', borderRadius: 8, marginBottom: '0.6rem', fontWeight: 700, color: '#fbbf24', display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
el('span', null, 'Customer "' + search + '" Net Baqi: ' + SoftwareKingCore.formatAmount(searchPartyNet, privacyOn)),
searchPartyNet !== 0 && el('button', { onClick: () => addEntry(search + ' ' + Math.abs(searchPartyNet) + (searchPartyNet > 0 ? ' jama' : ' udhar')), style: { background: '#10b981', color: '#022c22', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' } }, 'Settle Zero')
),
el('div', { style: { display: 'grid', gap: '0.5rem' } },
filteredRecords.map((r) => el('div', { key: r.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '0.75rem', borderRadius: 8, flexWrap: 'wrap', gap: '0.5rem' } },
el('div', null,
el('div', { style: { fontWeight: 700 } }, r.party + ' • ' + r.seal),
el('small', { style: { color: '#fbbf24' } }, r.date + ' • ' + (r.eternal || ''))
),
el('div', { style: { display: 'flex', alignItems: 'center', gap: '0.4rem' } },
el('span', { style: { fontWeight: 800, color: r.type === 'DEBIT' ? '#f87171' : '#34d399' } }, SoftwareKingCore.formatAmount(r.amount, privacyOn)),
el('button', { onClick: () => copyViralParchi(r), style: { background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, 'Lock Parchi'),
el('button', { onClick: () => deleteEntry(r.id), style: { background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' } }, 'X')
)
))
)
),
tab === 'ANALYTICS' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.8rem' } },
el('h3', { style: { margin: 0, color: '#38bdf8' } }, 'Tally / KhataBook / Shopify Analytics & Defaulter Radar'),
el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' } },
el('input', { value: costP, onChange: (e: any) => setCostP(e.target.value), placeholder: 'Cost Price', style: inputStyle }),
el('input', { value: saleP, onChange: (e: any) => setSaleP(e.target.value), placeholder: 'Sale Price', style: inputStyle }),
el('input', { value: qtyP, onChange: (e: any) => setQtyP(e.target.value), placeholder: 'Qty', style: inputStyle })
),
el('div', { style: { background: '#020617', padding: '0.75rem', borderRadius: 8, color: '#10b981', fontWeight: 700 } },
'Net Trade Profit: Rs. ' + margin.netProfit.toLocaleString() + ' (' + margin.marginPct + '% Margin)'
),
el('div', { style: { fontWeight: 700, color: '#fbbf24' } }, 'Top Baqayadaar (Defaulter Leaderboard):'),
leaderboard.map((c) => el('div', { key: c.party, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '0.65rem', borderRadius: 8 } },
el('span', null, c.party + ' (Baqi: Rs. ' + c.netBaqi.toLocaleString() + ')'),
c.netBaqi > 0 && el('div', { style: { display: 'flex', gap: '0.35rem' } },
el('button', { onClick: () => { navigator.clipboard?.writeText(Global100Suite.buildCollectionReminder(c.party, c.netBaqi, shopName, 'SOFT')); setBanner('SOFT REMINDER COPIED FOR ' + c.party); }, style: { background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 8px', fontSize: '0.75rem', cursor: 'pointer' } }, 'Soft Reminder'),
el('button', { onClick: () => { navigator.clipboard?.writeText(Global100Suite.buildCollectionReminder(c.party, c.netBaqi, shopName, 'STRICT')); setBanner('STRICT NOTICE COPIED FOR ' + c.party); }, style: { background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 8px', fontSize: '0.75rem', cursor: 'pointer' } }, 'Strict Notice')
)
))
),
tab === 'UPGRADE' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.75rem' } },
el('h3', { style: { margin: 0, color: '#fbbf24' } }, 'Unlock Lifetime Sovereign License (Zero Monthly Rent)'),
el('div', { style: { background: '#020617', padding: '0.8rem', borderRadius: 8, fontSize: '0.85rem', color: '#cbd5e1' } },
'Step 1: Send JazzCash / EasyPaisa / Raast to Official Account: ',
el('strong', { style: { color: '#10b981' } }, SovereignRevenueEngine.FOUNDER_ACCOUNT)
),
el('input', { value: phone, onChange: (e: any) => setPhone(e.target.value), placeholder: 'Your Mobile Number', style: inputStyle }),
el('input', { value: trxId, onChange: (e: any) => setTrxId(e.target.value), placeholder: 'Enter JazzCash / EasyPaisa Transaction ID', style: inputStyle }),
el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' } },
el('div', { style: { background: '#1e293b', padding: '1rem', borderRadius: 10, border: '1px solid #10b981' } },
el('div', { style: { fontWeight: 800, color: '#10b981' } }, 'PRO DUKANDAR'),
el('div', { style: { fontSize: '1.3rem', fontWeight: 900, margin: '0.3rem 0' } }, 'Rs. 2,500 / Lifetime'),
el('p', { style: { fontSize: '0.8rem', color: '#94a3b8' } }, SovereignRevenueEngine.PLANS.PRO_DUKANDAR.features),
el('a', { href: SovereignRevenueEngine.buildPaymentProofWhatsAppUrl(phone, 'PRO_DUKANDAR', trxId), target: '_blank', rel: 'noreferrer', style: { display: 'block', textAlign: 'center', background: '#10b981', color: '#022c22', padding: '0.6rem', borderRadius: 8, fontWeight: 800, textDecoration: 'none' } }, 'Order Pro on WhatsApp')
),
el('div', { style: { background: '#1e293b', padding: '1rem', borderRadius: 10, border: '1px solid #f59e0b' } },
el('div', { style: { fontWeight: 800, color: '#fbbf24' } }, 'MANDI ENTERPRISE'),
el('div', { style: { fontSize: '1.3rem', fontWeight: 900, margin: '0.3rem 0' } }, 'Rs. 25,000 / Lifetime'),
el('p', { style: { fontSize: '0.8rem', color: '#94a3b8' } }, SovereignRevenueEngine.PLANS.MANDI_ENTERPRISE.features),
el('a', { href: SovereignRevenueEngine.buildPaymentProofWhatsAppUrl(phone, 'MANDI_ENTERPRISE', trxId), target: '_blank', rel: 'noreferrer', style: { display: 'block', textAlign: 'center', background: '#f59e0b', color: '#000', padding: '0.6rem', borderRadius: 8, fontWeight: 800, textDecoration: 'none' } }, 'Order Mandi on WhatsApp')
)
)
),
tab === 'ABSORB' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.6rem' } },
el('h3', { style: { marginTop: 0, color: '#38bdf8' } }, 'Universal Software Universe Absorber (Tally / Excel / KhataBook / JSON)'),
el('textarea', { rows: 5, value: importBlob, onChange: (e: any) => setImportBlob(e.target.value), placeholder: 'Paste CSV, Excel, KhataBook, or JSON...', style: inputStyle }),
el('button', { onClick: handleUniversalAbsorb, style: { padding: '0.8rem', borderRadius: 8, background: '#2563eb', color: '#fff', border: 'none', fontWeight: 800, cursor: 'pointer' } }, 'Absorb Into Bolmizan Sovereign OS')
),
tab === 'RAAST' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.6rem' } },
el('h3', { style: { marginTop: 0, color: '#10b981' } }, 'Pakistan Raast & Global EMVCo Payment QR'),
el('input', { value: raastAmt, onChange: (e: any) => setRaastAmt(e.target.value), placeholder: 'Amount PKR', style: inputStyle }),
el('pre', { style: { background: '#020617', padding: '0.75rem', borderRadius: 8, color: '#38bdf8', overflowX: 'auto', margin: 0 } }, raastPayload)
),
tab === 'BARTER' && el('div', { style: cardStyle },
el('h3', { style: { marginTop: 0, color: '#38bdf8' } }, 'Multilateral Circular-Debt Offset Engine'),
el('div', { style: { color: '#10b981', fontWeight: 800 } }, 'Liquidity Saved: Rs. ' + barter.cashSaved.toLocaleString())
),
tab === 'TREASURY' && el('div', { style: cardStyle },
el('h3', { style: { marginTop: 0, color: '#fbbf24' } }, 'Eternal Sharia Zakat & Ushr'),
el('div', null, 'Zakat Due (2.5%): Rs. ' + treasury.zakatDue.toLocaleString() + ' | Ushr Due (5%): Rs. ' + treasury.ushrDue.toLocaleString())
),
tab === 'GLOBAL' && el('div', { style: { ...cardStyle, display: 'grid', gap: '0.5rem' } },
el('h3', { style: { marginTop: 0, color: '#a78bfa' } }, '195-Country Sovereign DID & Clearing'),
el('div', { style: { fontSize: '0.8rem', color: '#94a3b8' } }, 'Your Universal Merchant DID: ' + did),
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
el('h3', { style: { marginTop: 0, color: '#10b981' } }, 'Shop Identity, License & 12-Word Seed Phrase'),
el('input', { value: shopName, onChange: (e: any) => setShopName(e.target.value), placeholder: 'Your Shop / Business Name', style: inputStyle }),
el('div', { style: { background: '#020617', padding: '0.75rem', borderRadius: 8, fontSize: '0.8rem', color: '#fbbf24' } }, '12-Word Sindhi/Urdu Recovery Phrase: ' + recoverySeed),
el('input', { value: phone, onChange: (e: any) => setPhone(e.target.value), placeholder: '03178752206', style: inputStyle }),
el('input', { value: key, onChange: (e: any) => setKey(e.target.value), placeholder: 'PRO_DUKANDAR...', style: inputStyle }),
el('button', { onClick: verifyKey, style: { padding: '0.75rem', borderRadius: 8, background: '#10b981', color: '#022c22', fontWeight: 800, border: 'none', cursor: 'pointer' } }, 'Activate Lifetime License')
)
)
);
};
export default SovereignCommandCenter;
