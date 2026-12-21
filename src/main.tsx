import { SindhiAjrakMascot } from './components/SindhiAjrakMascot';
import { saveToPermanentLocalVault, triggerPermanentFileDownload } from './utils/permanentDataVault';
import { BusinessWorkflows, type BusinessEntryDraft, type RestockMessageDraft } from './BusinessWorkflows';
import { parseKhataEntry } from './utils/khataEntry';
import { parseLedgerBackup } from './utils/ledgerBackup';
import { getActiveLedgerRecords, isLedgerRecordReversed, appendHashChainedEntry, verifyLedgerHashChain, upgradeLedgerHashChain, LEDGER_GENESIS_HASH, buildBalancedJournal, isBalancedJournal } from './utils/ledgerIntegrity';
import { createRecoveryCardHtml, decryptLedgerBackup, encryptLedgerBackup, generateLedgerRecoveryKey } from './utils/encryptedLedgerBackup';
import { calculateMandiSettlement, formatMandiSettlementDetails } from './utils/mandiSettlement';
import { dailyLedgerSpeech, summarizeDailyLedger } from './utils/dailyLedgerSummary';
import { checkScamText } from './utils/scamTextCheck';
import { getPlatformProfile, type PlatformRole } from './config/platformProfiles';
import { readWorkspaceProfileSetting, writeWorkspaceProfileSetting } from './utils/workspaceProfile';
import './index.css';
import { ArrowDownCircle, ArrowUpCircle, Bell, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';

const LIVE_URL = 'https://bolmizan-sakrand.surge.sh';
const STORE = 'bolmizan_ultimate_vault_v1';
const CHIPS = [100, 500, 1000, 5000];
const E = React.createElement;

const LANGS: Record<string, any> = {
  sd: { code: 'sd-PK', name: 'Sindhi', welcome: 'BHALI KARE AAYA!', culture: 'Sindhi Ajrak Heritage', mic: 'AJRAK PARCHI BANAYEIN (BOLEIN)', search: 'Naalo dhoondein...' },
  ur: { code: 'ur-PK', name: 'Urdu', welcome: 'KHUSH AMDEED!', culture: 'Mizan Islamic Heritage', mic: 'BOL KAR AJRAK PARCHI BANAYEIN', search: 'Naam dhoondein...' },
  ps: { code: 'ps-AF', name: 'Pashto', welcome: 'PA KHAIR RAGHLAY!', culture: 'Pashtun Khattak Heritage', mic: 'PAH GHAG PARCHI JORA KRAI', search: 'Noom woltawai...' },
  bal: { code: 'ur-PK', name: 'Balochi', welcome: 'WASH AATKAY!', culture: 'Balochi Doch Heritage', mic: 'TAWAR KAN PARCHI JOR KAN', search: 'Naam bagir...' },
  skr: { code: 'ur-PK', name: 'Saraiki', welcome: 'JEE AAYAN NOON!', culture: 'Multani Kashi Heritage', mic: 'BOL KE SHAH PARCHI BANAO', search: 'Naan golo...' },
  pa: { code: 'pa-PK', name: 'Punjabi', welcome: 'JEE AAYAN NOON!', culture: 'Punjabi Phulkari Heritage', mic: 'BOL KE PARCHI BANAO', search: 'Naan labho...' },
  ar: { code: 'ar-SA', name: 'Arabic', welcome: 'AHLAN WA SAHLAN!', culture: 'Al-Mizan Andalusi Gold', mic: 'TAHADDATH LI INSHA AL-FATOURAH', search: 'Ibhaith...' },
  sw: { code: 'sw-KE', name: 'Swahili', welcome: 'KARIBU MIZAN!', culture: 'East Africa Mesh Trade', mic: 'SEMA KUTENGENEZA RISITI', search: 'Tafuta jina...' },
  hi: { code: 'hi-IN', name: 'Hindi', welcome: 'SWAGAT HAI!', culture: 'Bharat Gramin Mizan', mic: 'BOL KAR PARCHI BANAYEIN', search: 'Naam khojein...' },
  en: { code: 'en-PK', name: 'English', welcome: 'WELCOME TO MIZAN!', culture: 'Global Trade Collaboration', mic: 'SPEAK TO CREATE RECEIPT', search: 'Search record...' }
};

const ROLES: Record<string, any> = {
  SHOP: { label: 'Dukaandar', tag: 'MIZAN', title: 'SINDH BAZAAR POS', sub: 'AJRAK LOCAL LEDGER DUKAAN', theme: 'linear-gradient(145deg,#022C22,#064E3B 65%,#0F766E)', def: 'Aziz Jamali Shahi Bazar Sakrand', inL: 'Wasool (Cash)', outL: 'Udhaar (Due)', pL: 'GAHAK / CUSTOMER', eL: 'Maal / Item Tafseel', ePh: 'e.g. 5 kg Cheeni, 2 Pack Chai', ph: 'e.g. Bilal 2500 udhaar ya Ahmed 1200 wasool', pre: ['2 kg Cheeni 320 udhaar', '1 Pack Chai 450 wasool', '5 Ltr Oil 2600 udhaar', '1000 Jama'] },
  KISAN: { label: 'Kisan / Mandi', tag: 'FASAL', title: 'DHARTI & FASAL MANDI', sub: 'MANN / DHARI AUTO-HISAB & PARCHI', theme: 'linear-gradient(145deg,#14532D,#166534 65%,#4D7C0F)', def: 'Sakrand Ghalla & Sabzi Mandi', inL: 'Fasal Wasool', outL: 'Arhat / Baqi', pL: 'KISAN / ARHATI', eL: 'Fasal & Wazan', ePh: 'e.g. 40 Mann Gandum @ 4150', ph: 'e.g. Haji Aslam 40 mann gandum 4150 udhaar', pre: ['40 mann gandum 4150 udhaar', '10 mann kapas 8500 wasool', '5 bori khad 22500 udhaar', '20 dhari sabzi 1500 wasool'] },
  DOCTOR: { label: 'Doctor / Clinic', tag: 'SHIFA', title: 'AL-SHIFA CLINIC & RX', sub: 'PATIENT RECEIPT & DAWAI RECORD', theme: 'linear-gradient(145deg,#0C4A6E,#0369A1 65%,#0284C7)', def: 'Al-Shifa Medical & Clinic Sakrand', inL: 'Fee Wasool', outL: 'Baqi Fee / Dawai', pL: 'MAREEZ (PATIENT)', eL: 'Dawai / Diagnosis', ePh: 'e.g. Checkup + Panadol + Syrup', ph: 'e.g. Mareez Ali 1000 fee wasool', pre: ['Checkup Fee 500 wasool', 'Lab Test 1800 baqi', 'Followup 300 wasool', 'Drip & Injection 1200 wasool'] },
  TEACHER: { label: 'Ustad / Academy', tag: 'ACADEMY', title: 'ILM-O-HUNAR ACADEMY', sub: 'STUDENT FEE & PARENT PARCHI', theme: 'linear-gradient(145deg,#312E81,#4338CA 65%,#4F46E5)', def: 'Mizan CS & Skill Academy', inL: 'Fees Jama', outL: 'Baqi Fees', pL: 'STUDENT / WALID', eL: 'Class / Course', ePh: 'e.g. Class 10th - November Fee', ph: 'e.g. Student Hamza 3000 monthly fees jama', pre: ['Monthly Tuition 2000 jama', 'Computer Course 3500 jama', 'Books & Notes 800 baqi', 'Exam Fee 1000 jama'] },
  AGENCY: { label: 'B2B / Agency', tag: 'GLOBAL', title: 'GLOBAL B2B UNITY', sub: 'SINDH X WORLD AUTOMATION RECEIPT', theme: 'linear-gradient(145deg,#1E1B4B,#0F172A 65%,#0D9488)', def: 'BolMizan AI Solutions', inL: 'Invoice Paid', outL: 'Client Due', pL: 'CLIENT / COMPANY', eL: 'Deliverable / Scope', ePh: 'e.g. WhatsApp AI Bot + Global Deal', ph: 'e.g. Dubai Clinic AI Bot 45000 paid', pre: ['WhatsApp AI Setup 25000 paid', 'Retainer 10000 due', 'Voice Bot 50000 paid', 'Training 15000 paid'] },
  EXPORT: { label: 'Export / Trade', tag: 'EXPORT', title: 'SINDH GLOBAL EXPORT', sub: 'KHAJOOR, AAM, AJRAK & KASHI DIRECT TRADE', theme: 'linear-gradient(145deg,#7C2D12,#9A3412 65%,#B45309)', def: 'Sindh Heritage & Agri Exports', inL: 'Export Advance', outL: 'Buyer Due', pL: 'GLOBAL BUYER / PORT', eL: 'Cargo / Product', ePh: 'e.g. 500 Box Khairpur Dates + Ajrak', ph: 'e.g. Dubai Buyer 500 box khajoor 85000 paid', pre: ['500 box khajoor 85000 paid', '100 Ajrak Rilli 45000 paid', '200 crate aam 60000 due', 'Hala Kashi Order 30000 paid'] },
  GHAR: { label: 'Ghar / Personal', tag: 'GHAR', title: 'HALAL GHAR & BACHAT', sub: 'ROZMARRA KHARCHA & BARKAT', theme: 'linear-gradient(145deg,#3F3F46,#18181B 65%,#065F46)', def: 'Mera Halal Ghar & Bachat', inL: 'Aamdani / Bachat', outL: 'Kharcha / Qarz', pL: 'MAD / KHARCHA', eL: 'Zaroorat / Note', ePh: 'e.g. Mahana Rashan / Bijli Bill', ph: 'e.g. Ghar Rashan 6500 kharcha', pre: ['Bijli Bill 4500 kharcha', 'Ghar Rashan 8000 kharcha', 'Fees 3000 kharcha', 'Sadqah 1000 kharcha'] },
  DISTRIBUTOR: { label: 'Distributor', tag: 'WHOLESALE', title: 'DISTRIBUTOR RECOVERY', sub: 'INVOICE & CUSTOMER BAQI', theme: 'linear-gradient(145deg,#164E63,#0E7490 65%,#0891B2)', def: 'Mizan Wholesale Distribution', inL: 'Wasooli', outL: 'Dukaan ka Baqi', pL: 'DUKAAN / CUSTOMER', eL: 'Invoice Tafseel', ePh: 'e.g. FMCG invoice / route', ph: 'e.g. Bilal Store 25000 udhaar', pre: ['Bilal Store 25000 udhaar', 'Al-Noor Shop 15000 wasool', 'Route 3 Invoice 42000 udhaar', 'City Store 8000 wasool'] },
  MILL: { label: 'Mill / Storage', tag: 'STORAGE', title: 'MILL & COLD STORAGE', sub: 'BORI, WAZAN & STORAGE BILL', theme: 'linear-gradient(145deg,#78350F,#A16207 65%,#CA8A04)', def: 'Mizan Grain Mill & Storage', inL: 'Bill Wasool', outL: 'Storage Bill Baqi', pL: 'CUSTOMER / DEPOSITOR', eL: 'Lot / Wazan', ePh: 'e.g. Lot 24 Gandum', ph: 'e.g. Aslam 100 bori 7000 udhaar', pre: ['Lot 24 Gandum', 'Rice Mill Batch 12', 'Cold Storage Mango Lot', 'Flour Mill Job 5'] },
  TAILOR: { label: 'Darzi / Boutique', tag: 'TAILOR', title: 'DARZI ORDER & NAAP', sub: 'CUSTOMER ORDER, ADVANCE & BAQI', theme: 'linear-gradient(145deg,#831843,#BE185D 65%,#DB2777)', def: 'Mizan Tailors & Boutique', inL: 'Order Wasool', outL: 'Order Baqi', pL: 'CUSTOMER', eL: 'Kapray / Order Tafseel', ePh: 'e.g. Eid suit, blue fabric', ph: 'e.g. Ayesha 8000 udhaar', pre: ['Eid suit order', 'Wedding dress advance', 'Alteration order', 'School uniform order'] },
  TRANSPORT: { label: 'Transport / Bilty', tag: 'BILTY', title: 'GOODS ADDA BILTY', sub: 'FREIGHT, DRIVER & DIESEL HISAB', theme: 'linear-gradient(145deg,#1E3A8A,#1D4ED8 65%,#3B82F6)', def: 'Mizan Goods Transport Adda', inL: 'Freight Wasool', outL: 'Freight Baqi', pL: 'CUSTOMER / DRIVER', eL: 'Bilty / Route', ePh: 'e.g. Sakrand to Karachi', ph: 'e.g. Ahmed 32000 udhaar', pre: ['Truck 102 Karachi Route', 'Mazda 45 Hyderabad', 'Goods Bilty 1', 'Driver Advance'] },
  PROPERTY: { label: 'Property / Qist', tag: 'PROPERTY', title: 'PROPERTY QIST & COMMISSION', sub: 'INSTALLMENT & DEALER HISAB', theme: 'linear-gradient(145deg,#312E81,#4338CA 65%,#6366F1)', def: 'Mizan Property Desk', inL: 'Commission Wasool', outL: 'Commission Baqi', pL: 'BUYER / DEALER', eL: 'Plot / Qist Tafseel', ePh: 'e.g. Plot 42, installment 1', ph: 'e.g. Ali 20000 udhaar', pre: ['Plot installment received', 'Booking advance', 'Dealer commission due', 'File transfer fee'] },
  BARTER: { label: 'Maal ke badlay maal', tag: 'BARTER', title: 'NON-CASH BARTER RECORD', sub: 'GOODS EXCHANGE â€¢ LOCAL REFERENCE VALUES', theme: 'linear-gradient(145deg,#78350F,#A16207 65%,#CA8A04)', def: 'Mizan Barter Ledger', inL: 'Cash Wasool', outL: 'Udhaar (Due)', pL: 'DOOSRI PARTY', eL: 'Exchange details', ePh: 'Maal, quantity aur manually agreed values', ph: 'e.g. Amina barter draft', pre: ['Gandum for fertilizer', 'Cotton for seed', 'Repair service for produce', 'Goods exchange reference'] }
};

const getPlatformRole = (workspaceRole: string): PlatformRole => {
  const roleMap: Record<string, PlatformRole> = {
    SHOP: 'merchant',
    KISAN: 'farmer',
    DOCTOR: 'clinic',
    TEACHER: 'academy',
    AGENCY: 'agency',
    EXPORT: 'exporter',
    GHAR: 'household',
    DISTRIBUTOR: 'supplier',
    MILL: 'storage',
    TAILOR: 'tailor',
    TRANSPORT: 'transport',
    PROPERTY: 'property',
    BARTER: 'barter',
  };
  return roleMap[workspaceRole] || 'merchant';
};

const getDefaultLanguage = (workspaceRole: string) => {
  const locale = getPlatformProfile(getPlatformRole(workspaceRole)).primaryLanguage;
  const language = locale.split('-')[0];
  return LANGS[language] ? language : 'en';
};

const makeSeal = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'MZN-' + (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
};

const makeOtp = (seal: string, amt: number) => {
  let h = 5381;
  const raw = seal + ':' + String(amt);
  for (let i = 0; i < raw.length; i++) { h = ((h << 5) + h) + raw.charCodeAt(i); }
  return String(Math.abs(h) % 900000 + 100000);
};

const encodeVerifyUrl = (b: any, shop: string, seal: string, otp: string) => {
  const payload = [shop, b.customerName, String(b.amount), b.type, seal, otp, String(b.id)].join('|');
  return LIVE_URL + '?proof=' + encodeURIComponent(btoa(unescape(encodeURIComponent(payload))));
};

const decodeVerifyUrl = () => {
  try {
    const p = new URLSearchParams(window.location.search).get('proof');
    if (!p) return null;
    const parts = decodeURIComponent(escape(atob(p))).split('|');
    if (parts.length < 6) return null;
    const expectedOtp = makeOtp(parts[4], Number(parts[2]));
    return { shop: parts[0], name: parts[1], amount: Number(parts[2]), type: parts[3], seal: parts[4], otp: parts[5], receiptId: parts[6] || '', valid: expectedOtp === parts[5] };
  } catch { return null; }
};

const makeParchiPNG = async (b: any, shop: string, rCfg: any, lCfg: any) => {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1440;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Receipt image could not be rendered on this device.');
  ctx.scale(1, 0.9);

  const isPaid = b.type === 'PAID';
  const isBarter = b.type === 'BARTER';
  const recordRef = makeSeal(b.id + '|' + b.customerName + '|' + b.amount);
  const checkCode = makeOtp(recordRef, Number(b.amount));
  const proofUrl = encodeVerifyUrl(b, shop, recordRef, checkCode);
  const qrUrl = await QRCode.toDataURL(proofUrl, { errorCorrectionLevel: 'M', width: 240, margin: 1 });
  const qrImage = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Receipt verification QR could not be rendered.'));
    image.src = qrUrl;
  });

  if (!(ctx as any).roundRect) { (ctx as any).roundRect = function(x:number,y:number,w:number,h:number){ this.rect(x,y,w,h); }; }
  const roundBox = (x: number, y: number, width: number, height: number, radius: number, fill: string | CanvasGradient | CanvasPattern, stroke?: string) => {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  const wrapText = (value: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) => {
    const words = value.trim().split(/\s+/);
    let line = '';
    const lines: string[] = [];
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    lines.slice(0, maxLines).forEach((text, index) => {
      const clipped = index === maxLines - 1 && lines.length > maxLines ? `${text.slice(0, 48)}â€¦` : text;
      ctx.fillText(clipped, x, y + index * lineHeight, maxWidth);
    });
  };
  const receiptId = String(b.id || '').replace(/-/g, '').slice(-8).toUpperCase() || 'LOCAL';
  const timestamp = new Date(b.createdAt || Date.now()).toLocaleString('en-PK');
  const statusLabel = isBarter ? 'BARTER â€¢ NON-CASH REFERENCE' : isPaid ? 'PAID â€¢ JAMA (WASOOL)' : 'DUE â€¢ UDHAAR (BAQI)';
  const accent = isBarter ? '#B7791F' : isPaid ? '#087857' : '#A7333F';
  const amountText = `PKR ${Number(b.amount).toLocaleString()}`;

  ctx.fillStyle = '#F7F3E8';
  ctx.fillRect(0, 0, c.width, c.height);
  roundBox(42, 42, 996, 1516, 32, '#FFFEFA', '#D6C995');

  const header = ctx.createLinearGradient(82, 70, 860, 450);
  header.addColorStop(0, '#0B192C');
  header.addColorStop(0.58, '#063D3B');
  header.addColorStop(1, '#087857');
  roundBox(70, 70, 830, 390, 26, header);
  ctx.strokeStyle = '#CDB96A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(94, 92, 780, 54, 12);
  ctx.stroke();
  ctx.fillStyle = '#E8D791';
  ctx.font = '700 18px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`#BMZ-${receiptId}  â€¢  ${timestamp}`, 112, 126, 744);

  ctx.beginPath();
  ctx.arc(155, 236, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#E8D791';
  ctx.fill();
  ctx.strokeStyle = '#0B192C';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(155, 236, 49, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(155, 203); ctx.lineTo(155, 256);
  ctx.moveTo(121, 218); ctx.lineTo(189, 218);
  ctx.moveTo(135, 218); ctx.lineTo(127, 244); ctx.lineTo(143, 244); ctx.closePath();
  ctx.moveTo(175, 218); ctx.lineTo(167, 244); ctx.lineTo(183, 244); ctx.closePath();
  ctx.moveTo(140, 261); ctx.lineTo(170, 261);
  ctx.moveTo(132, 268); ctx.lineTo(178, 268);
  ctx.stroke();
  ctx.fillStyle = '#0B192C';
  ctx.fillRect(151, 199, 8, 8);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E8D791';
  ctx.font = '800 17px sans-serif';
  ctx.fillText('BOLMIZAN', 242, 187, 610);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px sans-serif';
  ctx.fillText('LOCAL TRADE LEDGER', 244, 218, 610);
  ctx.fillStyle = '#F3D778';
  ctx.font = '900 34px sans-serif';
  wrapText(shop || 'BolMizan Merchant', 242, 278, 610, 42, 2);
  ctx.fillStyle = '#D6E4DF';
  ctx.font = '700 18px sans-serif';
  ctx.fillText(rCfg.title || 'Merchant ledger', 242, 365, 610);
  ctx.fillStyle = '#E8D791';
  ctx.font = '800 15px sans-serif';
  ctx.fillText(`WORKSPACE: ${String(rCfg.label || 'MERCHANT').toUpperCase()} â€¢ SELF-ISSUED`, 242, 408, 610);

  roundBox(92, 490, 784, 132, 20, '#FFFEFA', '#D6C995');
  ctx.fillStyle = '#9B8443';
  ctx.font = '800 16px sans-serif';
  ctx.fillText('COUNTERPARTY â€¢ MERCHANT-ENTERED', 122, 526);
  ctx.fillStyle = '#1C2933';
  ctx.font = '900 30px sans-serif';
  wrapText(b.customerName || 'Customer', 122, 568, 714, 38, 1);
  ctx.fillStyle = '#5B6670';
  ctx.font = '17px sans-serif';
  ctx.fillText(b.customerPhone ? `Contact: ${b.customerPhone}` : 'Name/contact supplied by the issuing merchant', 122, 600, 714);

  const chipY = 650;
  const chips = [
    { x: 92, width: 180, label: 'CULTURE: AJRAK' },
    { x: 284, width: 190, label: 'FINANCE: RECORD ONLY' },
    { x: 486, width: 188, label: `WORKSPACE: ${String(rCfg.label || 'LEDGER').toUpperCase()}` },
    { x: 686, width: 190, label: 'RAIL: NOT CONNECTED' },
  ];
  for (const chip of chips) {
    roundBox(chip.x, chipY, chip.width, 56, 12, '#F1ECDA', '#D6C995');
    ctx.fillStyle = '#42505A';
    ctx.font = '800 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(chip.label, chip.x + chip.width / 2, chipY + 35, chip.width - 18);
  }

  const amountFill = isBarter ? '#FFF6E5' : isPaid ? '#EAF6EF' : '#FFF0EE';
  roundBox(92, 730, 784, 352, 24, amountFill, '#D6C995');
  ctx.textAlign = 'center';
  roundBox(325, 762, 318, 44, 18, accent);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 18px sans-serif';
  ctx.fillText(statusLabel, 484, 791, 292);
  ctx.fillStyle = accent;
  ctx.font = '900 76px sans-serif';
  ctx.fillText(amountText, 484, 900, 720);
  ctx.fillStyle = '#4F5C62';
  ctx.font = '19px sans-serif';
  ctx.fillText(isBarter ? 'Reference value only â€¢ no cash payment recorded' : isPaid ? 'Recorded as received by the merchant' : 'Recorded as amount due to the merchant', 484, 948, 710);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#56636A';
  ctx.font = '17px sans-serif';
  wrapText((b.extra ? `${b.extra} â€¢ ` : '') + (b.details || 'Ledger entry'), 124, 1010, 718, 26, 2);

  roundBox(92, 1108, 784, 332, 22, '#FFFEFA', '#D6C995');
  roundBox(120, 1140, 174, 174, 12, '#FFFFFF', '#E4D9B6');
  ctx.drawImage(qrImage, 132, 1152, 150, 150);
  ctx.fillStyle = '#9B8443';
  ctx.font = '800 15px sans-serif';
  ctx.fillText('LOCAL RECORD REF', 326, 1168);
  ctx.fillStyle = '#172B34';
  ctx.font = '900 26px monospace';
  ctx.fillText(recordRef, 326, 1206, 520);
  ctx.fillStyle = '#9B8443';
  ctx.font = '800 15px sans-serif';
  ctx.fillText('LOCAL CHECK CODE â€¢ NOT A BANK OTP', 326, 1248);
  ctx.fillStyle = '#172B34';
  ctx.font = '900 27px monospace';
  ctx.fillText(checkCode, 326, 1285);
  ctx.fillStyle = '#51616A';
  ctx.font = '800 14px sans-serif';
  ctx.fillText('CHAIN SHA-256', 326, 1324);
  const chainFingerprint = b.chainHash?.startsWith('sha256:') ? b.chainHash.slice(7) : 'LEGACY â€¢ NO SHA-256 CHAIN';
  ctx.fillStyle = '#172B34';
  ctx.font = '13px monospace';
  ctx.fillText(chainFingerprint, 326, 1348, 520);
  ctx.fillStyle = '#66736F';
  ctx.font = '15px sans-serif';
  ctx.fillText('QR opens a record link. It does not confirm payment or identity.', 120, 1390, 730);

  const patternX = 916;
  ctx.fillStyle = '#891C38';
  ctx.fillRect(patternX, 70, 84, 560);
  for (let y = 86; y < 620; y += 38) {
    for (let x = patternX + 8; x < patternX + 84; x += 38) {
      ctx.save();
      ctx.translate(x + 13, y + 13);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = ((x + y) / 38) % 2 < 1 ? '#F3E8C8' : '#0B192C';
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeStyle = '#CDB96A';
      ctx.lineWidth = 2;
      ctx.strokeRect(-13, -13, 26, 26);
      ctx.restore();
    }
  }
  ctx.fillStyle = '#F1ECDA';
  ctx.fillRect(patternX, 630, 84, 810);
  ctx.strokeStyle = '#D6C995';
  ctx.lineWidth = 2;
  for (let y = 648; y < 1435; y += 28) {
    ctx.beginPath();
    ctx.moveTo(patternX, y);
    ctx.lineTo(patternX + 84, y + 84);
    ctx.moveTo(patternX + 84, y);
    ctx.lineTo(patternX, y + 84);
    ctx.stroke();
  }

  ctx.fillStyle = '#0B192C';
  ctx.fillRect(70, 1460, 830, 68);
  ctx.fillStyle = '#E8D791';
  ctx.font = '800 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOLMIZAN LOCAL LEDGER â€¢ RECORD-KEEPING ONLY', 485, 1490, 780);
  ctx.fillStyle = '#E6E2D6';
  ctx.font = '14px sans-serif';
  ctx.fillText('This user-entered record is not a legal certificate or proof of bank settlement.', 485, 1514, 780);
  return { dataUrl: c.toDataURL('image/png'), seal: recordRef, otp: checkCode, proofUrl };
};
const loadBills = (): { records: any[]; failed: boolean } => {
  try {
    const stored = localStorage.getItem(STORE);
    if (stored === null) return { records: [], failed: false };
    const records = parseLedgerBackup(stored);
    return records ? { records, failed: false } : { records: [], failed: true };
  } catch {
    return { records: [], failed: true };
  }
};
const App = () => {
const urlProof = decodeVerifyUrl();
const [role, setRole] = useState(() => localStorage.getItem('bm_role') || 'SHOP');
const [lang, setLang] = useState(() => {
  const currentRole = localStorage.getItem('bm_role') || 'SHOP';
  return readWorkspaceProfileSetting(localStorage, currentRole, 'language', getDefaultLanguage(currentRole));
});
const [initialLedger] = useState(loadBills);
const [bills, setBills] = useState<any[]>(initialLedger.records);
const [ledgerLoadFailed, setLedgerLoadFailed] = useState(initialLedger.failed);
const [ledgerWriteFailed, setLedgerWriteFailed] = useState(false);
const [ledgerIntegrityChecked, setLedgerIntegrityChecked] = useState(false);
const [recoveryModal, setRecoveryModal] = useState<{ backup: string; key: string; qr: string } | null>(null);
const [pendingDraftType, setPendingDraftType] = useState<'PAID' | 'UDHAAR' | 'BARTER' | null>(null);
const [shop, setShop] = useState(() => {
  const currentRole = localStorage.getItem('bm_role') || 'SHOP';
  return readWorkspaceProfileSetting(
    localStorage,
    currentRole,
    'name',
    localStorage.getItem('bm_shop_name') || ROLES[currentRole]?.def || ROLES.SHOP.def,
  );
});
const [mandiFarmer, setMandiFarmer] = useState('');
const [mandiCrop, setMandiCrop] = useState('');
const [mandiWeightKg, setMandiWeightKg] = useState('');
const [mandiRatePer40Kg, setMandiRatePer40Kg] = useState('');
const [mandiCommissionPercent, setMandiCommissionPercent] = useState('');
const [mandiDeductionsPkr, setMandiDeductionsPkr] = useState('0');
const [mandiAdvancePkr, setMandiAdvancePkr] = useState('0');
const [text, setText] = useState('');
const [extra, setExtra] = useState('');
const [phone, setPhone] = useState('');
const [search, setSearch] = useState('');
const [tab, setTab] = useState('ALL');
const [simpleMode, setSimpleMode] = useState(() => localStorage.getItem('bm_simple_mode') === 'true');
const [mic, setMic] = useState(false);
const [msg, setMsg] = useState('');
const [scamOpen, setScamOpen] = useState(false);
const [verifyOpen, setVerifyOpen] = useState(Boolean(urlProof));
const [guideOpen, setGuideOpen] = useState(false); const [survOpen, setSurvOpen] = useState(false); const [calcVal, setCalcVal] = useState('100');
const [scamIn, setScamIn] = useState('');
const [vSeal, setVSeal] = useState(urlProof ? urlProof.seal || '' : '');
const [vOtp, setVOtp] = useState(urlProof ? urlProof.otp || '' : '');
const [vReceiptId, setVReceiptId] = useState(urlProof ? urlProof.receiptId || '' : '');
const [modal, setModal] = useState<any>(null);
const [curtain, setCurtain] = useState(!urlProof);
const ref = useRef<HTMLInputElement | null>(null);
const fileRef = useRef<HTMLInputElement | null>(null);
const ledgerListRef = useRef<HTMLDivElement | null>(null);
const savingRef = useRef(false);
useEffect(() => {
  let cancelled = false;
  upgradeLedgerHashChain(bills).then(({ records, migrated }) => {
    if (cancelled) return;
    if (migrated) {
      setBills(records);
      setMsg('Legacy ledger re-hashed locally. Earlier edits cannot be verified; the new chain only protects changes from this migration onward.');
    }
    setLedgerIntegrityChecked(true);
  }).catch(() => {
    if (!cancelled) {
      setLedgerLoadFailed(true);
      setLedgerIntegrityChecked(true);
    }
  });
  return () => { cancelled = true; };
}, []);
useEffect(() => {
  if (ledgerLoadFailed) return;
  try {
    localStorage.setItem(STORE, JSON.stringify(bills));
    setLedgerWriteFailed(false);
  } catch {
    setLedgerWriteFailed(true);
  }
}, [bills, ledgerLoadFailed]);
useEffect(() => { const t = setTimeout(() => setCurtain(false), 2200); return () => clearTimeout(t); }, []);
useEffect(() => { const onKey = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return; if (e.key === '1') runMic(); if (e.key === '2') saveRecord('PAID'); if (e.key === '3') saveRecord('UDHAAR'); if (e.key === '4') setScamOpen((v) => !v); if (e.key === '5') setVerifyOpen((v) => !v); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); });
const lCfg = LANGS[lang] || LANGS.sd;
const rCfg = ROLES[role] || ROLES.SHOP;
const profileRole = getPlatformRole(role);
const platformProfile = getPlatformProfile(profileRole);
const mandiFieldsStarted = [mandiWeightKg, mandiRatePer40Kg, mandiCommissionPercent].some((value) => value.trim());
const mandiSettlement = !mandiFieldsStarted
  ? null
  : calculateMandiSettlement({
      weightKg: mandiWeightKg.trim() ? Number(mandiWeightKg) : Number.NaN,
      ratePer40Kg: mandiRatePer40Kg.trim() ? Number(mandiRatePer40Kg) : Number.NaN,
      commissionPercent: mandiCommissionPercent.trim() ? Number(mandiCommissionPercent) : Number.NaN,
      deductionsPkr: mandiDeductionsPkr.trim() ? Number(mandiDeductionsPkr) : Number.NaN,
      advancePkr: mandiAdvancePkr.trim() ? Number(mandiAdvancePkr) : Number.NaN,
    });
const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 4000); };
const changeRole = (k: string) => {
  const nextRole = ROLES[k] ? k : 'SHOP';
  const nextName = readWorkspaceProfileSetting(localStorage, nextRole, 'name', ROLES[nextRole].def);
  const nextLanguage = readWorkspaceProfileSetting(localStorage, nextRole, 'language', getDefaultLanguage(nextRole));
  setRole(nextRole);
  setShop(nextName);
  setLang(nextLanguage);
  localStorage.setItem('bm_role', nextRole);
  localStorage.setItem('bm_shop_name', nextName);
  localStorage.setItem('bm_lang', nextLanguage);
  setText('');
  setExtra('');
  setPhone('');
  setPendingDraftType(null);
  setMandiFarmer('');
  setMandiCrop('');
  setMandiWeightKg('');
  setMandiRatePer40Kg('');
  setMandiCommissionPercent('');
  setMandiDeductionsPkr('0');
  setMandiAdvancePkr('0');
  flash('Mode: ' + ROLES[nextRole].label);
};
const addChip = (v: number) => {
const ns = text.match(/\d+/g);
if (ns && ns.length) { const last = ns[ns.length - 1]; setText(text.replace(new RegExp(last + '$'), String(parseInt(last, 10) + v))); }
else setText((text ? text.trim() + ' ' : 'Customer ') + v);
ref.current?.focus();
};
const useMandiSettlement = () => {
  if (!mandiSettlement) { flash('Wazan, rate aur commission pehle bharein.'); return; }
  if (mandiSettlement.ok === false) { flash(mandiSettlement.error); return; }
  if (!mandiFarmer.trim()) { flash('Pehle kisan ka naam bharein.'); return; }
  const { settlement } = mandiSettlement;
  setText(`${mandiFarmer.trim()} ${settlement.netPayablePkr} udhaar`);
  setPendingDraftType('UDHAAR');
  setExtra(formatMandiSettlementDetails(mandiCrop, settlement));
  flash('Beejak draft tayyar: tafseel check karke Fasal Wasool ya Arhat Baqi dabayein.');
  ref.current?.focus();
};
const useBusinessDraft = (draft: BusinessEntryDraft) => {
  const entryWord = draft.entryType === 'PAID' ? 'wasool' : draft.entryType === 'BARTER' ? '' : 'udhaar';
  setText(`${draft.customerName} ${draft.amountPkr}${entryWord ? ` ${entryWord}` : ''}`);
  setPendingDraftType(draft.entryType);
  setExtra(draft.details);
  flash('Business hisaab draft tayyar. Naam, raqam aur tafseel check karke save karein.');
  ref.current?.focus();
};
const shareRestockDraft = (draft: RestockMessageDraft) => {
  const phoneDigits = draft.supplierPhone.replace(/\D/g, '');
  if (draft.supplierPhone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
    flash('Supplier ka WhatsApp number check karein; message share link nahin khola gaya.');
    return;
  }
  const phone = phoneDigits.startsWith('03') ? '92' + phoneDigits.slice(1) : phoneDigits;
  openWaLink(phone, draft.message);
  flash('WhatsApp mein draft khul gaya; bhejne se pehle quantity, supplier aur rate review karein.');
};
const saveRecord = async (forced?: string) => {
if (ledgerLoadFailed) { flash('Pehle sahi backup restore karein; unreadable khata mein naya record save nahin hoga.'); return; }
if (!ledgerIntegrityChecked) { flash('Khata integrity check ho raha hai; thori dair baad dobara try karein.'); return; }
if (savingRef.current) return;
const raw = text.trim();
if (!raw) { ref.current?.focus(); flash('Pehle naam aur raqam likhein'); return; }
const p = parseKhataEntry(raw);
const requestedType = forced || pendingDraftType || (role === 'BARTER' ? 'BARTER' : p.type);
if (requestedType !== 'PAID' && requestedType !== 'UDHAAR' && requestedType !== 'BARTER') { flash('Entry type invalid; record not saved.'); return; }
const ft = requestedType;
if ((pendingDraftType === 'BARTER' || role === 'BARTER') && forced && forced !== 'BARTER') { flash('Yeh record non-cash barter hai; ise cash ya udhaar ke taur par save nahin kiya ja sakta.'); return; }
if (ft === 'BARTER' && !extra.trim()) { flash('Barter record se pehle exchange ki tafseel aur reference values likhein.'); return; }
if (p.amount <= 0) { flash('Raqam bhi likhein'); return; }
savingRef.current = true;
let item: any;
try {
  const recordId = globalThis.crypto?.randomUUID?.();
  if (!recordId) throw new Error('Secure record IDs are unavailable.');
  const journal = buildBalancedJournal(ft, p.amount);
  if (ft !== 'BARTER' && !isBalancedJournal(journal)) throw new Error('Journal is not balanced; record was not saved.');
  item = await appendHashChainedEntry({
    id: recordId, role, customerName: p.customerName, customerPhone: phone.trim() || p.extractedPhone,
    amount: p.amount, type: ft, details: p.details, extra: extra.trim(), createdAt: Date.now(), journal,
  }, bills[0]?.chainHash || LEDGER_GENESIS_HASH);
} catch (error) {
  flash(error instanceof Error ? error.message : 'Secure ledger append failed; entry was not saved.');
  savingRef.current = false;
  return;
}
setBills((current) => [item, ...current]);
setText(''); setExtra(''); setPhone(''); setPendingDraftType(null);
try {
  const out = await makeParchiPNG(item, shop, rCfg, lCfg);
  setModal({ bill: item, dataUrl: out.dataUrl, seal: out.seal, otp: out.otp, proofUrl: out.proofUrl });
  flash('Append-only local entry saved. Hash link is tamper-evident, not a payment proof.');
} catch (error) {
  flash(error instanceof Error ? `Entry saved, but receipt preview failed: ${error.message}` : 'Entry saved, but receipt preview could not be generated.');
}
savingRef.current = false;
};
const runMic = () => {
const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
if (!SR) { ref.current?.focus(); flash('Keyboard ka Mic dabayein ya neeche likhein'); return; }
try {
const r = new SR(); r.lang = lCfg.code || 'ur-PK'; r.interimResults = false; setMic(true);
r.onresult = (e: any) => {
  const transcript = e.results?.[0]?.[0]?.transcript;
  if (!transcript) { flash('Voice transcript was empty; please try again or type the entry.'); return; }
  setText(transcript);
  ref.current?.focus();
  flash('Voice draft ready. Check the name and amount, then tap Aaya or Gaya to save.');
};
r.onerror = () => { if (r.lang !== 'ur-PK') { try { const r2 = new SR(); r2.lang = 'ur-PK'; r2.onresult = r.onresult; r2.onend = () => setMic(false); r2.start(); return; } catch {} } setMic(false); flash('Keyboard ka Mic dabayein ya neeche likhein'); };
r.onend = () => setMic(false); r.start();
} catch { setMic(false); }
};
const openReceipt = async (b: any) => {
  try {
    const out = await makeParchiPNG(b, shop, rCfg, lCfg);
    setModal({ bill: b, dataUrl: out.dataUrl, seal: out.seal, otp: out.otp, proofUrl: out.proofUrl });
  } catch (error) {
    flash(error instanceof Error ? error.message : 'Receipt preview could not be generated.');
  }
};
const dataUrlToBlob = (dataUrl: string) => {
  const arr = dataUrl.split(',');
  const mime = 'image/png';
  const bstr = atob(arr.slice(1).join(','));
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) { u8arr[n] = bstr.charCodeAt(n); }
  return new Blob([u8arr], { type: mime });
};

const openWaLink = (fp: string, textMsg: string) => {
  const url = fp
    ? 'https://wa.me/' + fp + '?text=' + encodeURIComponent(textMsg)
    : 'https://wa.me/?text=' + encodeURIComponent(textMsg);
  const w = window.open(url, '_blank');
  if (!w) { window.location.href = url; }
};

const shareWhatsApp = async () => {
  if (!modal) return;
  const { bill, dataUrl, seal, otp, proofUrl } = modal;
  const amountLabel = bill.type === 'BARTER'
    ? 'Non-cash outgoing goods reference value: Rs. '
    : 'Raqam: Rs. ';
  const waText = '*' + shop.toUpperCase() + '*\nBolMizan Local Parchi\nNaam: ' + bill.customerName + '\n' + amountLabel + Number(bill.amount).toLocaleString() + ' (' + bill.type + ')' + (bill.type === 'BARTER' ? '\nNot a cash payment or independent valuation.' : '') + '\nLocal record ref: ' + seal + ' | Check code (not bank OTP): ' + otp + '\nLocal Verify Link:\n' + proofUrl;
  if (!window.confirm('WhatsApp will receive the customer name, amount, entry type, local record reference/check code, and a readable (not encrypted) proof link. Continue only if the customer agreed. This is not bank/payment verification.')) return;
  const p = String(bill.customerPhone || '').replace(/\D/g, '');
  const fp = p.startsWith('03') ? '92' + p.slice(1) : p;
  const fileName = 'BolMizan_Parchi_' + seal + '.png';
  const blob = dataUrlToBlob(dataUrl);

  try {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: shop + ' Parchi', text: waText });
      flash('Ajrak Parchi WhatsApp par Share Ho Gayi!');
      return;
    }
  } catch (err: any) {
    if (err && err.name === 'AbortError') return;
  }

  try {
    if (navigator.clipboard && (window as any).ClipboardItem) {
      await navigator.clipboard.write([new (window as any).ClipboardItem({ 'image/png': blob })]);
    }
  } catch {}

  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = fileName;
  a.href = blobUrl;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

  flash('Image Save + Copy Ho Gayi! WhatsApp Web khul raha hai â€” Ctrl+V se Image bhejein!');
  openWaLink(fp, waText);
};

const shareHisabWA = (customerName: string) => {
  const custBills = getActiveLedgerRecords(bills).filter((x) => x.customerName.toLowerCase() === customerName.toLowerCase());
  const dueTotal = custBills.filter((x) => x.type === 'UDHAAR').reduce((s, x) => s + Number(x.amount || 0), 0);
  const paidTotal = custBills.filter((x) => x.type === 'PAID').reduce((s, x) => s + Number(x.amount || 0), 0);
  const barterReferenceTotal = custBills.filter((x) => x.type === 'BARTER').reduce((s, x) => s + Number(x.amount || 0), 0);
  const phoneNum = custBills.find((x) => x.customerPhone)?.customerPhone || '';
  const p = String(phoneNum).replace(/\D/g, '');
  const fp = p.startsWith('03') ? '92' + p.slice(1) : p;
  const lines = custBills.slice(0, 10).map((x) => `â€¢ ${x.type === 'BARTER' ? 'NON-CASH BARTER (reference only)' : x.type}: Rs. ${Number(x.amount).toLocaleString()} (${x.details})`);
  const txt = `*${shop.toUpperCase()} â€” MUKAMMAL HISAB*\nCustomer: *${customerName}*\nTotal Wasool: Rs. ${paidTotal.toLocaleString()}\nTotal Baqi (Udhaar): *Rs. ${dueTotal.toLocaleString()}*\nBarter reference only (not cash): Rs. ${barterReferenceTotal.toLocaleString()}\n\nRecent Entries:\n${lines.join("\n")}\n\nBolMizan local ledger; not a payment verification: ${LIVE_URL}`;
  if (!window.confirm(`WhatsApp will receive ${customerName}'s name, recorded totals, and up to 10 recent entry details. Continue only with consent.`)) return;
  openWaLink(fp, txt);
};

const shareSMS = (b: any) => {
  if (b.type === 'BARTER') { flash('Barter ko cash jaisa SMS nahin bheja ja sakta. Local barter receipt share karein.'); return; }
  if (!window.confirm(`The SMS app will open with ${b.customerName}'s name, amount, and receipt text. Review before sending. Continue only with consent.`)) return;
  const p = String(b.customerPhone || '').replace(/\D/g, '');
  const seal = makeSeal(b.id + '|' + b.customerName + '|' + b.amount);
  const otp = makeOtp(seal, Number(b.amount));
  const body = shop.toUpperCase() + ' [Seal:' + seal + ' OTP:' + otp + ']: ' + b.customerName + ' Rs.' + Number(b.amount).toLocaleString() + ' ' + LIVE_URL;
  window.location.href = 'sms:' + p + '?body=' + encodeURIComponent(body);
};

const maango = (b: any) => {
  if (b.type !== 'UDHAAR') return;
  const amt = Number(b.amount).toLocaleString();
  const txt = 'Assalam-o-Alaikum ' + b.customerName + '! ' + shop + ' ke khata mein aapki taraf Rs. ' + amt + ' baqi hain. Meharbani kar ke adaigi kar dein. (' + LIVE_URL + ')';
  const p = String(b.customerPhone || '').replace(/\D/g, '');
  const fp = p.startsWith('03') ? '92' + p.slice(1) : p;
  if (!window.confirm(`WhatsApp will receive ${b.customerName}'s name and recorded due amount. Continue only with consent.`)) return;
  openWaLink(fp, txt);
};

const invite = async () => { const txt = 'BolMizan local khata aur digital parchi dekhein: ' + LIVE_URL; if (navigator.share) { try { await navigator.share({ title: 'BolMizan', text: txt, url: LIVE_URL }); return; } catch {} } navigator.clipboard?.writeText(txt); flash('Invite Link Copy Ho Gaya! WhatsApp khul raha hai...'); openWaLink('', txt); };
const appendReversal = async (b: any) => {
  if (b.type === 'REVERSAL' || isLedgerRecordReversed(b.id, bills)) { flash('Yeh entry pehle hi reverse ho chuki hai.'); return; }
  if (!ledgerIntegrityChecked || ledgerLoadFailed || savingRef.current) { flash('Khata integrity check/save unavailable; reversal nahin likha gaya.'); return; }
  const reason = window.prompt('Reversal ki wajah likhein. Record delete nahin hoga.');
  if (reason === null) return;
  savingRef.current = true;
  try {
    const reversal = await appendHashChainedEntry({
      id: globalThis.crypto.randomUUID(), role: b.role, customerName: b.customerName, customerPhone: b.customerPhone || '',
      amount: Number(b.amount), type: 'REVERSAL', reversalOfId: b.id,
      details: `Reversal of ${b.type} entry`, extra: reason.trim() || 'Reversed by merchant',
      createdAt: Date.now(),
      journal: b.journal?.length ? buildBalancedJournal('REVERSAL', Number(b.amount), { reversalOf: b.journal }) : [],
    }, bills[0]?.chainHash || LEDGER_GENESIS_HASH);
    setBills([reversal, ...bills]);
    flash('Reversal appended. Original entry remains in the audit history.');
  } catch (error) {
    flash(error instanceof Error ? error.message : 'Reversal could not be saved.');
  } finally {
    savingRef.current = false;
  }
};
const settle = async (b: any) => {
  if (b.type !== 'UDHAAR' || isLedgerRecordReversed(b.id, bills) || !ledgerIntegrityChecked || savingRef.current) return;
  savingRef.current = true;
  try {
    const now = Date.now();
    const reversal = await appendHashChainedEntry({
      id: globalThis.crypto.randomUUID(), role: b.role, customerName: b.customerName, customerPhone: b.customerPhone || '',
      amount: Number(b.amount), type: 'REVERSAL', reversalOfId: b.id,
      details: 'Due entry settled; original due remains in history', extra: 'Settled by merchant',
      createdAt: now,
      journal: b.journal?.length ? buildBalancedJournal('REVERSAL', Number(b.amount), { reversalOf: b.journal }) : [],
    }, bills[0]?.chainHash || LEDGER_GENESIS_HASH);
    const payment = await appendHashChainedEntry({
      id: globalThis.crypto.randomUUID(), role: b.role, customerName: b.customerName, customerPhone: b.customerPhone || '',
      amount: Number(b.amount), type: 'PAID', settlementOfId: b.id, details: `Settlement for due entry ${b.id}`,
      extra: b.extra || '', createdAt: now + 1,
      journal: buildBalancedJournal('PAID', Number(b.amount), { settlementOfId: b.id }),
    }, reversal.chainHash);
    setBills([payment, reversal, ...bills]);
    flash('Settlement recorded as new entries; original due was preserved.');
  } catch (error) {
    flash(error instanceof Error ? error.message : 'Settlement could not be saved.');
  } finally {
    savingRef.current = false;
  }
};
const exportBackup = async () => {
  if (ledgerLoadFailed) { flash('Ledger read nahin hua; sahi backup restore karne ke baad export karein.'); return; }
  try {
    const key = generateLedgerRecoveryKey();
    const backup = await encryptLedgerBackup(bills, key);
    const qr = await QRCode.toDataURL(`BOLMIZAN-RECOVERY-V1:${key}`, { errorCorrectionLevel: 'M', width: 360, margin: 2 });
    setRecoveryModal({ backup, key, qr });
  } catch (error) {
    flash(error instanceof Error ? error.message : 'Encrypted backup could not be prepared.');
  }
};
const restoreBackup = (e: any) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const serialized = String(reader.result || '');
    let records: any[] | null = null;
    try {
      const parsed = JSON.parse(serialized);
      if (parsed?.format === 'bolmizan-encrypted-ledger-backup') {
        const key = window.prompt('Scan your printed recovery QR with a trusted device and enter/paste its recovery key. The key must match this encrypted backup.');
        if (!key) { flash('Encrypted restore cancelled; current ledger was not changed.'); input.value = ''; return; }
        records = await decryptLedgerBackup(serialized, key.trim());
      } else {
        if (!window.confirm('This is an unencrypted legacy backup. Its contents are readable by anyone who gets the file. Restore it anyway?')) {
          flash('Restore cancelled; current ledger was not changed.');
          input.value = '';
          return;
        }
        records = parseLedgerBackup(serialized);
      }
    } catch (error) {
      flash(error instanceof Error ? error.message : 'Backup could not be opened; current ledger was not changed.');
      input.value = '';
      return;
    }
    if (!records) {
      flash('Backup file sahi format mein nahin; mojooda khata nahin badla.');
      input.value = '';
      return;
    }
    if ((bills.length || ledgerLoadFailed) && !window.confirm(`Restore ${records.length} records and replace the current ledger? Download a backup first if needed.`)) {
      flash('Restore cancelled; current ledger was not changed.');
      input.value = '';
      return;
    }
    let restoredRecords;
    try {
      const upgraded = await upgradeLedgerHashChain(records);
      restoredRecords = upgraded.records;
      if (upgraded.migrated) {
        setMsg('Legacy backup re-hashed locally. Changes made before migration cannot be verified.');
      }
    } catch (error) {
      flash(error instanceof Error ? error.message : 'Backup hash chain check failed; current ledger was not changed.');
      input.value = '';
      return;
    }
    if (!(await verifyLedgerHashChain(restoredRecords))) {
      flash('Ledger hash chain check failed; current ledger was not changed.');
      input.value = '';
      return;
    }
    setBills(restoredRecords);
    setLedgerLoadFailed(false);
    flash(`Backup restore ho gaya: ${records.length} records.`);
    input.value = '';
  };
  reader.onerror = () => {
    flash('Backup file read nahin hua; mojooda khata nahin badla.');
    input.value = '';
  };
  reader.readAsText(file);
};
const downloadRecoveryFile = (contents: string, type: string, filename: string) => {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const downloadRecoveryBackup = () => {
  if (!recoveryModal) return;
  downloadRecoveryFile(recoveryModal.backup, 'application/json', 'BolMizan_Encrypted_Backup.bmz');
  flash('Encrypted backup downloaded. Save it separately from the recovery card.');
};
const downloadRecoveryCard = () => {
  if (!recoveryModal) return;
  downloadRecoveryFile(createRecoveryCardHtml(recoveryModal.key, recoveryModal.qr), 'text/html', 'BolMizan_Recovery_Card.html');
  flash('Recovery card downloaded. Print it and keep it separate from the backup.');
};
const verifyPublicReceipt = async () => {
  if (!vReceiptId.trim() || !vSeal.trim()) {
    flash('Receipt ID aur Seal daalein');
    return;
  }
  try {
    const response = await fetch('/api/receipts/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiptId: vReceiptId.trim(), seal: vSeal.trim().toUpperCase() }),
    });
    const result = await response.json();
    if (response.ok && result.verified) {
      flash(`Online receipt verified: Rs. ${Number(result.amountPaisa) / 100}`);
    } else {
      flash('Online verification failed or receipt was not registered');
    }
  } catch {
    flash('Online verification tak rasai nahin hui; connection check karke dobara koshish karein.');
  }
};
const syncCloudLedger = async () => {
  if (ledgerLoadFailed) { flash('Restore a valid backup before uploading the ledger.'); return; }
  if (bills.some((bill) => bill.type === 'BARTER')) { flash('Cloud sync roki gayi: current server sirf cash/udhaar ledger samajhta hai. Barter records local hi rahenge.'); return; }
  if (bills.some((bill) => bill.type === 'REVERSAL')) { flash('Cloud sync roki gayi: server append-only reversals ko support nahin karta; local ledger ko incomplete sync nahin karenge.'); return; }
  const phoneNumber = window.prompt('Registered merchant phone number');
  if (!phoneNumber) return;
  const pin = window.prompt('Merchant PIN');
  if (!pin) return;
  try {
    const login = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber, pin }),
    });
    if (!login.ok) { flash('Cloud login failed'); return; }
    const batch = bills.map((bill) => ({
      customerName: bill.customerName,
      customerPhone: bill.customerPhone || undefined,
      entryType: bill.type === 'UDHAAR' ? 'CREDIT_GIVEN' : 'PAYMENT_RECEIVED',
      amountPaisa: Math.round(Number(bill.amount) * 100),
      note: bill.details || undefined,
      idempotencyKey: `browser-${bill.id}-${bill.chainHash || makeSeal(String(bill.id))}`,
    }));
    const sync = await fetch('/api/ledger/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(batch),
    });
    if (!sync.ok) { flash('Cloud sync failed'); return; }
    const result = await sync.json();
    let registeredReceipts = 0;
    for (const bill of bills) {
      const seal = makeSeal(bill.id + '|' + bill.customerName + '|' + bill.amount);
      const receiptResponse = await fetch('/api/receipts/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiptId: String(bill.id),
          amountPaisa: Math.round(Number(bill.amount) * 100),
          seal,
        }),
      });
      if (receiptResponse.ok) registeredReceipts += 1;
    }
    flash(`Cloud sync complete: ${result.syncedCount || 0} entries, ${registeredReceipts} public verification records`);
  } catch {
    flash('Server tak rasai nahin hui; connection check karke dobara koshish karein.');
  }
};
const preview = text.trim() ? parseKhataEntry(text) : null;
const shown = bills.filter((b) => (tab === 'ALL' || b.type === tab) && (!search.trim() || b.customerName.toLowerCase().includes(search.toLowerCase())));
const activeBills = getActiveLedgerRecords(bills);
const effectiveShown = activeBills.filter((b) => (tab === 'ALL' || b.type === tab) && (!search.trim() || b.customerName.toLowerCase().includes(search.toLowerCase())));
const udhaar = effectiveShown.filter((b) => b.type === 'UDHAAR').reduce((s, b) => s + Number(b.amount || 0), 0);
const paid = effectiveShown.filter((b) => b.type === 'PAID').reduce((s, b) => s + Number(b.amount || 0), 0);
const barterReference = effectiveShown.filter((b) => b.type === 'BARTER').reduce((s, b) => s + Number(b.amount || 0), 0);
const scamRes = scamIn.trim() ? checkScamText(scamIn) : null;
const ini = (shop || 'BM').trim().slice(0, 2).toUpperCase();
const todaySummary = summarizeDailyLedger(activeBills);
const readTodaySummary = () => {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    flash('Is device par text-to-speech available nahin; summary screen par dekh sakte hain.');
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(dailyLedgerSpeech(todaySummary));
    utterance.lang = lCfg.code;
    window.speechSynthesis.speak(utterance);
    flash('Device par aaj ke local hisaab ka audio chal raha hai.');
  } catch {
    flash('Audio chal nahin saka; summary screen par dekh sakte hain.');
  }
};
const toggleSimpleMode = () => {
  const nextMode = !simpleMode;
  localStorage.setItem('bm_simple_mode', String(nextMode));
  setSimpleMode(nextMode);
};
const renderLedgerEntryForm = () => E('div', { className: 'card', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
!simpleMode ? E('div', { className: 'strip' }, rCfg.pre.map((pr: string) => E('button', { key: pr, type: 'button', onClick: () => setText(pr), className: 'chip' }, pr))) : null,
E('div', null, E('span', { className: 'lbl' }, rCfg.pL + ' & RAQAM'), E('input', { ref: ref, value: text, onChange: (e: any) => { setText(e.target.value); setPendingDraftType(null); }, onKeyDown: (e: any) => { if (e.key === 'Enter') saveRecord(); }, placeholder: rCfg.ph })),
E('div', null, E('span', { className: 'lbl' }, rCfg.eL), E('input', { value: extra, onChange: (e: any) => setExtra(e.target.value), placeholder: rCfg.ePh })),
preview && preview.amount > 0 ? E('div', { style: { background: '#ECFDF5', padding: '8px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 800, color: '#065F46', display: 'flex', justifyContent: 'space-between' } }, E('span', null, preview.customerName + (preview.formula ? ' (' + preview.formula + ')' : '')), E('span', null, 'Rs. ' + preview.amount.toLocaleString())) : null,
E('div', { className: 'g4' }, CHIPS.map((a) => E('button', { key: a, type: 'button', onClick: () => addChip(a), className: 'chip' }, '+' + a))),
E('input', { type: 'tel', value: phone, onChange: (e: any) => setPhone(e.target.value), placeholder: 'Mobile / WhatsApp Number (0300...)' }),
role === 'BARTER'
  ? E('button', { onClick: () => saveRecord('BARTER'), className: 'btn-in', style: { background: '#A16207', borderColor: '#A16207' }, 'aria-label': 'Save as non-cash barter reference record' }, 'Save NON-CASH BARTER â€¢ reference only')
  : E('div', { className: 'g2' },
      E('button', { onClick: () => saveRecord('PAID'), className: 'btn-in', 'aria-label': 'Record money received' }, E('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, E(ArrowDownCircle, { size: 18, 'aria-hidden': true }), E('span', null, rCfg.inL.toUpperCase() + ' â€¢ AJRAK PARCHI'))),
      E('button', { onClick: () => saveRecord('UDHAAR'), className: 'btn-out', 'aria-label': 'Record money due or given on credit' }, E('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, E(ArrowUpCircle, { size: 18, 'aria-hidden': true }), E('span', null, rCfg.outL.toUpperCase() + ' â€¢ AJRAK PARCHI')))
    )
);
return E('div', { className: 'wrap' },
curtain ? E('div', { className: 'curtain-wrap' },
E('div', { className: 'curtain-half curtain-l' }),
E('div', { className: 'curtain-half curtain-r' }),
E('div', { className: 'welcome-badge' },
E('div', { className: 'coin-disc' }, 'MZN'),
E('div', { style: { fontSize: '18px', fontWeight: 900 } }, lCfg.welcome),
E('div', { className: 'deal-anim' }, 'SINDH x GLOBAL TRADE'),
E('div', { style: { fontSize: '11px', color: '#A7F3D0', fontWeight: 700 } }, 'BOLMIZAN LOCAL LEDGER')
)
) : null,
E('input', { ref: fileRef, type: 'file', accept: '.bmz,.json,application/json', onChange: restoreBackup, className: 'hidden' }),
modal ? E('div', { className: 'modal-bg', onClick: () => setModal(null) },
E('div', { className: 'modal-box', onClick: (e: any) => e.stopPropagation() },
E('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' } },
E('div', { style: { fontSize: '13px', fontWeight: 900, color: '#0B1F33' } }, 'PARCHI PREVIEW'),
E('div', { style: { fontSize: '10px', fontWeight: 800, color: '#64748B', letterSpacing: '0.08em' } }, 'LOCAL RECORD â€¢ NO BANK CLAIM')
),
E('img', { src: modal.dataUrl, alt: 'BolMizan Parchi', style: { width: '100%', maxHeight: '58vh', objectFit: 'contain', borderRadius: '18px', border: '1px solid #E2E8F0', background: '#F7F8F5', boxShadow: '0 18px 40px rgba(15,23,42,.14)' } }),
E('div', { className: 'g2', style: { marginTop: '12px' } },
E('button', { onClick: shareWhatsApp, className: 'btn-in' }, 'WhatsApp + Save IMG'),
E('button', { onClick: () => setModal(null), className: 'btn-out' }, 'Close')
)
)
) : null,
recoveryModal ? E('div', { className: 'modal-bg', onClick: () => setRecoveryModal(null) },
E('div', { className: 'modal-box', onClick: (e: any) => e.stopPropagation() },
E('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' } },
E('strong', { style: { color: '#0B1F33' } }, 'ENCRYPTED BACKUP + RECOVERY CARD'),
E('button', { className: 'chip', onClick: () => setRecoveryModal(null) }, 'Close')
),
E('div', { role: 'alert', style: { padding: '10px', borderRadius: '12px', background: '#FFF7ED', color: '#9A3412', fontSize: '12px', lineHeight: 1.5 } },
'Download both files separately. Print the QR recovery card and store it away from the encrypted backup. Anyone with both can read the entire ledger; this is full recovery access, not limited nominee permissions. Do not send the card through WhatsApp.'
),
E('img', { src: recoveryModal.qr, alt: 'Private ledger recovery key QR', style: { display: 'block', width: '220px', height: '220px', margin: '14px auto', border: '1px solid #E2E8F0', borderRadius: '12px' } }),
E('code', { style: { display: 'block', padding: '10px', background: '#F1F5F9', borderRadius: '8px', overflowWrap: 'anywhere', fontSize: '11px' } }, recoveryModal.key),
E('div', { className: 'g2', style: { marginTop: '12px' } },
E('button', { onClick: downloadRecoveryBackup, className: 'btn-in' }, 'Download encrypted backup'),
E('button', { onClick: downloadRecoveryCard, className: 'btn-out' }, 'Download printable QR card')
)
)
) : null,
E('div', { className: 'culture-strip' }),
E('div', { className: 'hdr', style: { background: rCfg.theme } },
E('div', { className: 'box' },
E('div', { className: 'bismillah' }, lCfg.welcome + ' â€¢ BOLMIZAN x ' + ini),
E('div', { className: 'row' },
E('div', { style: { width: '36px', height: '36px', borderRadius: '50%', background: '#F59E0B', color: '#022C22', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } }, 'BM'),
E('input', { className: 'shop-in', value: shop, onChange: (e: any) => { setShop(e.target.value); localStorage.setItem('bm_shop_name', e.target.value); writeWorkspaceProfileSetting(localStorage, role, 'name', e.target.value); } }),
E('div', { style: { width: '36px', height: '36px', borderRadius: '50%', background: '#881337', color: '#FDE68A', border: '2px solid #FDE68A', fontWeight: 900, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } }, ini)
),
E('div', { className: 'row', style: { marginTop: '10px' } },
E('span', { style: { color: '#FDE68A', fontSize: '11px', fontWeight: 800 } }, simpleMode ? 'ASAN MODE â€¢ 3 QUICK ACTIONS' : 'FULL TOOLS'),
E('button', { onClick: toggleSimpleMode, className: 'pill-gold' }, simpleMode ? 'Mukammal tools' : 'Asaan mode')
),
simpleMode ? E('div', { className: 'g3', style: { marginTop: '8px' } },
E('button', { onClick: () => { setTab('ALL'); ref.current?.focus(); }, className: 'simple-action' }, '1. Nayi Parchi'),
E('button', { onClick: () => { setTab('UDHAAR'); setSearch(''); ledgerListRef.current?.scrollIntoView({ behavior: 'smooth' }); }, className: 'simple-action' }, '2. Baqi Hisab'),
E('button', { onClick: () => { setScamOpen(true); setVerifyOpen(true); }, className: 'simple-action' }, E('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, E(ShieldCheck, { size: 16, 'aria-hidden': true }), '3. Hifazat / Verify'))
) : E('div', { className: 'row', style: { marginTop: '10px', justifyContent: 'center' } },
E('button', { onClick: () => setVerifyOpen(!verifyOpen), className: 'pill-gold' }, 'Verify?'),
E('button', { onClick: () => setScamOpen(!scamOpen), className: 'pill-red', 'aria-label': 'SMS scam-risk text check' }, E('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } }, E(ShieldCheck, { size: 15, 'aria-hidden': true }), 'Scam?')),
E('button', { onClick: () => setGuideOpen(!guideOpen), className: 'pill' }, 'Backup'),
E('button', { onClick: () => setSurvOpen(!survOpen), className: 'pill-gold' }, 'Kisan/Help'), E('button', { onClick: invite, className: 'pill' }, 'Invite')
)
)
),
E('div', { className: 'main' },
msg ? E('div', { className: 'toast' }, msg) : null,
ledgerLoadFailed || ledgerWriteFailed ? E('div', { className: 'card', role: 'alert', style: { border: '2px solid #E11D48', color: '#9F1239' } },
ledgerLoadFailed
  ? 'Local khata read nahin hua. Data bachane ke liye auto-save rok diya hai; sahi JSON backup restore karein.'
  : 'Khata browser mein save nahin hua. Abhi JSON backup download karein; browser storage band ya full ho sakti hai.'
) : null,
!ledgerIntegrityChecked && !ledgerLoadFailed ? E('div', { className: 'card', role: 'status', style: { border: '1px solid #CBD5E1', color: '#475569' } }, 'Local ledger hash chain check ho raha haiâ€¦') : null,
E('div', { className: 'card daily-summary' },
E('div', { className: 'row' },
E('strong', { style: { color: '#064E3B', fontSize: '14px' } }, 'Aaj ka local hisaab'),
E('button', { onClick: readTodaySummary, className: 'pill-gold', 'aria-label': 'Aaj ka hisaab device par buland awaz se sunain' }, 'Sunayein')
),
E('div', { className: 'summary-total' }, `${todaySummary.entryCount} entries`),
E('div', { className: 'g3' },
E('div', null, E('span', { className: 'lbl' }, `Wasool (${todaySummary.paidCount})`), E('strong', null, `Rs. ${todaySummary.paidAmount.toLocaleString()}`)),
E('div', null, E('span', { className: 'lbl' }, `Baqi (${todaySummary.dueCount})`), E('strong', null, `Rs. ${todaySummary.dueAmount.toLocaleString()}`)),
E('div', null, E('span', { className: 'lbl' }, `Barter (${todaySummary.barterCount}) â€¢ non-cash reference`), E('strong', null, `Rs. ${todaySummary.barterReferenceAmount.toLocaleString()}`))
),
E('div', { className: 'summary-note' }, 'Sirf aaj ki local entries ka jama hisaab. Audio sirf button dabane par device par chalta hai; WhatsApp ya server ko nahin bheja jata.')
),
verifyOpen ? E('div', { className: 'card', style: { border: '2px solid #059669' } },
E('div', { className: 'row', style: { marginBottom: '8px' } },
E('strong', { style: { color: '#064E3B', fontSize: '13px' } }, 'LOCAL PARCHI SEAL & OTP VERIFIER'),
E('button', { onClick: () => setVerifyOpen(false), className: 'chip' }, 'Close')
),
urlProof ? E('div', { style: { padding: '10px', borderRadius: '12px', marginBottom: '8px', background: urlProof.valid ? '#ECFDF5' : '#FFF1F2', color: urlProof.valid ? '#065F46' : '#9F1239', fontSize: '12px', fontWeight: 800 } },
urlProof.valid ? ('LOCAL LINK CHECK: ' + urlProof.shop + ' -> ' + urlProof.name + ' (Rs. ' + urlProof.amount.toLocaleString() + ' â€¢ ' + urlProof.type + '). Online verification still requires server registration.') : 'INVALID LOCAL PROOF LINK!'
) : null,
E('div', { className: 'g2', style: { marginBottom: '8px' } },
E('input', { value: vReceiptId, onChange: (e: any) => setVReceiptId(e.target.value), placeholder: 'Receipt ID (e.g. 179620677...)' }),
E('input', { value: vSeal, onChange: (e: any) => setVSeal(e.target.value.toUpperCase()), placeholder: 'Seal (e.g. MZN-EA413274)' }),
E('input', { value: vOtp, onChange: (e: any) => setVOtp(e.target.value), placeholder: '6-Digit OTP PIN' })
),
E('button', { onClick: verifyPublicReceipt, className: 'btn-in', style: { width: '100%', marginBottom: '8px' } }, 'Verify Registered Receipt Online'),
(() => {
if (!vSeal.trim() || !vOtp.trim()) return E('div', { style: { fontSize: '11px', color: '#475569' } }, 'Parchi par likha Seal aur 6-Digit OTP daal kar tasdeeq karein.');
const found = bills.find((x) => makeSeal(x.id + '|' + x.customerName + '|' + x.amount) === vSeal.trim() && makeOtp(vSeal.trim(), Number(x.amount)) === vOtp.trim());
return found
? E('div', { style: { padding: '10px', borderRadius: '12px', background: '#ECFDF5', color: '#065F46', fontSize: '12px', fontWeight: 800 } }, 'LOCAL RECEIPT SEAL MATCH: ' + found.customerName + ' â€” Rs. ' + Number(found.amount).toLocaleString() + ' (' + found.type + ')')
: E('div', { style: { padding: '10px', borderRadius: '12px', background: '#FFF1F2', color: '#9F1239', fontSize: '12px', fontWeight: 800 } }, 'UNVERIFIED: Local ledger mein yeh Seal/OTP nahi mila (WhatsApp Proof Link se check karein).');
})()
) : null,
guideOpen && !simpleMode ? E('div', { className: 'card', style: { border: '2px solid #0284C7', fontSize: '13px' } },
E('div', { className: 'row', style: { marginBottom: '8px' } }, E('strong', null, 'DATA VAULT BACKUP & RESTORE'), E('button', { onClick: () => setGuideOpen(false), className: 'chip' }, 'Close')),
E('div', { className: 'g2' }, E('button', { onClick: exportBackup, className: 'btn-in' }, 'Create encrypted backup'), E('button', { onClick: () => fileRef.current?.click(), className: 'chip' }, 'Restore backup')),
E('div', { style: { fontSize: '11px', color: '#475569', marginTop: '8px', lineHeight: 1.6 } },
'This is record-keeping software; BolMizan does not hold or move funds. A payment link/QR is not settlement proof. Current ledger is readable in this browser (localStorage), not encrypted at rest. Manual backups use AES-256-GCM; store the QR recovery card separately. Monetary entries include a balanced two-line PKR journal; barter is non-posting. Hash links detect later edits but are not signed, so they are not proof against someone who can rewrite and recompute the ledger. Shares disclose only after confirmation; server sync is readable to the server and not end-to-end encrypted. Family nominee access is not available.'
),
E('button', { onClick: syncCloudLedger, className: 'pill-gold', style: { width: '100%', marginTop: '8px' } }, 'Upload Local Ledger to Server (Not End-to-End Encrypted)')
,
E('a', { href: '/field-pilot-checklist.html', target: '_blank', rel: 'noreferrer', style: { display: 'block', marginTop: '10px', color: '#075985', fontWeight: 800 } }, 'Open printable 10-merchant field checklist')
) : null,
!simpleMode ? E('div', { className: 'strip' }, Object.keys(LANGS).map((lk) => E('button', { key: lk, onClick: () => { setLang(lk); localStorage.setItem('bm_lang', lk); writeWorkspaceProfileSetting(localStorage, role, 'language', lk); flash(LANGS[lk].welcome); }, className: 'tab-btn ' + (lang === lk ? 'tab-act' : '') }, LANGS[lk].name))) : null,
!simpleMode ? E('div', { className: 'strip' }, Object.keys(ROLES).map((rk) => E('button', { key: rk, onClick: () => changeRole(rk), className: 'tab-btn ' + (role === rk ? 'tab-act' : '') }, ROLES[rk].label))) : null,
scamOpen ? E('div', { className: 'card', style: { border: '2px solid #E11D48' } },
E('div', { className: 'row', style: { marginBottom: '8px' } }, E('strong', { style: { color: '#BE123C', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' } }, E(ShieldCheck, { size: 17, 'aria-hidden': true }), 'SMS TEXT RISK CHECK â€¢ PAYMENT VERIFY NAHIN KARTA'), E('button', { onClick: () => setScamOpen(false), className: 'chip' }, 'Close')),
E('div', { className: 'g3', style: { marginBottom: '8px' } },
E('button', { onClick: () => setScamIn('03001234567: Rs 5000 Easypaisa received TID 998811 ghalti se aa gaye wapas bhej dein'), className: 'chip' }, 'Test Fake SMS'),
E('button', { onClick: () => setScamIn('Mubarak ho Benazir 8171 inaam Rs 25000 apna OTP pin batayein'), className: 'chip' }, 'Test OTP Fraud'),
E('button', { onClick: () => setScamIn('From 8558: You have received Rs. 15,000 from Ahmed TID 1234567890'), className: 'chip' }, 'Test Asli 8558')
),
E('textarea', { rows: 2, value: scamIn, onChange: (e: any) => setScamIn(e.target.value), placeholder: 'SMS ka text paste karein (screenshot scan supported nahin)...' }),
scamRes ? E('div', { style: { marginTop: '8px', padding: '10px', borderRadius: '12px', background: scamRes.status === 'risk-indicators' ? '#FFF1F2' : '#FFFBEB', color: scamRes.status === 'risk-indicators' ? '#9F1239' : '#92400E', fontSize: '12px' } }, E('strong', null, scamRes.title), E('div', { style: { marginTop: '4px' } }, scamRes.reason)) : null
) : null,
E('div', { className: 'g3' },
E('div', { className: 'card' }, E('div', { style: { fontSize: '11px', fontWeight: 800, color: '#047857' } }, rCfg.inL.toUpperCase()), E('div', { style: { fontSize: '21px', fontWeight: 900, color: '#047857', marginTop: '4px' } }, 'Rs. ' + paid.toLocaleString())),
E('div', { className: 'card' }, E('div', { style: { fontSize: '11px', fontWeight: 800, color: '#E11D48' } }, rCfg.outL.toUpperCase()), E('div', { style: { fontSize: '21px', fontWeight: 900, color: '#E11D48', marginTop: '4px' } }, 'Rs. ' + udhaar.toLocaleString())),
E('div', { className: 'card' }, E('div', { style: { fontSize: '11px', fontWeight: 800, color: '#92400E' } }, 'BARTER â€¢ NON-CASH REFERENCE'), E('div', { style: { fontSize: '21px', fontWeight: 900, color: '#92400E', marginTop: '4px' } }, 'Rs. ' + barterReference.toLocaleString()))
),
renderLedgerEntryForm(),
E('button', { onClick: runMic, className: 'voice-btn ' + (mic ? 'voice-on' : ''), style: { background: rCfg.theme } }, mic ? 'SUN RAHA HOON...' : lCfg.mic),
E('div', { className: 'card', style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
E('div', { style: { background: rCfg.theme, border: '2px solid #F59E0B', borderRadius: '16px', padding: '10px 14px', color: '#FFF' } },
E('div', { style: { fontWeight: 900, fontSize: '14px', color: '#FDE68A' } }, rCfg.title),
E('div', { style: { fontSize: '11px', color: '#E2E8F0', fontWeight: 700 } }, rCfg.sub),
E('div', { style: { fontSize: '10px', color: '#FDE68A', marginTop: '4px' } }, platformProfile.title + ' â€¢ ' + platformProfile.complexity + ' profile â€¢ ' + platformProfile.enabledModules.join(' / '))
),
E(BusinessWorkflows, { key: role, role: role === 'TEACHER' ? 'ACADEMY' : role, hidden: simpleMode, onCreateDraft: useBusinessDraft, onShareRestockDraft: shareRestockDraft }),
!simpleMode && role === 'KISAN' && E('div', { style: { border: '1px solid #86EFAC', background: '#F0FDF4', borderRadius: '14px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' } },
E('div', { style: { fontWeight: 900, fontSize: '13px', color: '#14532D' } }, 'MANDI BEEJAK â€¢ HISAB PREVIEW'),
E('div', { style: { fontSize: '11px', color: '#475569' } }, 'Wazan aur rate khud tasdeeq karein. Yeh live mandi rate, rasmi receipt ya payment confirmation nahin hai.'),
E('input', { value: mandiFarmer, onChange: (e: any) => setMandiFarmer(e.target.value), placeholder: 'Kisan ka naam' }),
E('input', { value: mandiCrop, onChange: (e: any) => setMandiCrop(e.target.value), placeholder: 'Fasal (misal: gandum)' }),
E('div', { className: 'g2' },
E('label', { className: 'lbl' }, 'Kul wazan (kg)', E('input', { type: 'number', min: '0', step: '0.01', value: mandiWeightKg, onChange: (e: any) => setMandiWeightKg(e.target.value), placeholder: '1000' })),
E('label', { className: 'lbl' }, 'Rate (Rs / 40 kg)', E('input', { type: 'number', min: '0', step: '0.01', value: mandiRatePer40Kg, onChange: (e: any) => setMandiRatePer40Kg(e.target.value), placeholder: '4150' })),
E('label', { className: 'lbl' }, 'Commission (%)', E('input', { type: 'number', min: '0', max: '100', step: '0.01', value: mandiCommissionPercent, onChange: (e: any) => setMandiCommissionPercent(e.target.value), placeholder: '5' })),
E('label', { className: 'lbl' }, 'Bardana aur doosri katoti (Rs)', E('input', { type: 'number', min: '0', step: '1', value: mandiDeductionsPkr, onChange: (e: any) => setMandiDeductionsPkr(e.target.value) })),
E('label', { className: 'lbl' }, 'Pehle diya advance (Rs)', E('input', { type: 'number', min: '0', step: '1', value: mandiAdvancePkr, onChange: (e: any) => setMandiAdvancePkr(e.target.value) })
),
mandiSettlement
  ? mandiSettlement.ok
    ? E('div', { style: { background: '#DCFCE7', borderRadius: '10px', padding: '10px', fontSize: '12px', color: '#14532D', lineHeight: 1.7 } },
      E('div', null, `Kul qeemat: Rs. ${mandiSettlement.settlement.grossPkr.toLocaleString()}`),
      E('div', null, `Commission: Rs. ${mandiSettlement.settlement.commissionPkr.toLocaleString()}`),
      E('div', null, `Katoti: Rs. ${mandiSettlement.settlement.deductionsPkr.toLocaleString()} â€¢ Advance: Rs. ${mandiSettlement.settlement.advancePkr.toLocaleString()}`),
      E('strong', null, `Kisan ko baqi: Rs. ${mandiSettlement.settlement.netPayablePkr.toLocaleString()}`)
    )
    : E('div', { role: 'alert', style: { color: '#9F1239', fontSize: '12px' } }, mandiSettlement.ok === false ? mandiSettlement.error : '')
  : null,
E('button', { type: 'button', onClick: useMandiSettlement, className: 'btn-in' }, 'Beejak hisaab ko entry draft mein daalein')
),
),
E('div', { className: 'row' },
E('input', { value: search, onChange: (e: any) => setSearch(e.target.value), placeholder: lCfg.search }),
search && shown.length > 0 ? E('button', { onClick: () => shareHisabWA(shown[0].customerName), className: 'pill-gold', style: { whiteSpace: 'nowrap' } }, 'Hisab WA') : null,
search ? E('button', { onClick: () => setSearch(''), className: 'pill-red' }, 'Clear') : null
),
E('div', { ref: ledgerListRef, className: 'g4' }, ['ALL', 'UDHAAR', 'PAID', 'BARTER', 'REVERSAL'].map((t) => E('button', { key: t, onClick: () => setTab(t), style: { padding: '10px', fontSize: '12px', background: tab === t ? '#064E3B' : '#FFF', color: tab === t ? '#FFF' : '#475569', border: '1px solid #E2E8F0' } }, t === 'ALL' ? 'Sab (' + bills.length + ')' : t === 'PAID' ? rCfg.inL : t === 'UDHAAR' ? rCfg.outL : t === 'REVERSAL' ? 'Corrections' : 'Barter â€¢ non-cash'))),
shown.slice(0, 30).map((b) => {
const isPaid = b.type === 'PAID';
const isDue = b.type === 'UDHAAR';
const isBarter = b.type === 'BARTER';
const isReversal = b.type === 'REVERSAL';
const isReversed = isLedgerRecordReversed(b.id, bills);
const bSeal = makeSeal(b.id + '|' + b.customerName + '|' + b.amount);
const bOtp = makeOtp(bSeal, Number(b.amount));
return E('div', { key: b.id, className: 'card', style: { display: 'flex', flexDirection: 'column', gap: '10px', opacity: isReversal ? 0.82 : 1 } },
E('div', { className: 'row' },
E('div', { style: { flex: 1, minWidth: 0, cursor: 'pointer' }, onClick: () => setSearch(b.customerName) },
E('div', { style: { fontWeight: 900, fontSize: '16px' } }, b.customerName),
E('div', { style: { fontSize: '12px', color: '#64748B', marginTop: '2px' } }, (isReversal ? 'REVERSAL OF ' + b.reversalOfId + ' â€¢ ' : '') + (b.extra ? b.extra + ' | ' : '') + b.details),
E('div', { style: { fontSize: '10px', fontWeight: 800, color: isReversal || isReversed ? '#9A3412' : '#065F46', marginTop: '3px' } },
isReversal ? 'APPEND-ONLY REVERSAL EVENT' : isReversed ? 'REVERSED â€¢ ORIGINAL KEPT IN HISTORY' : 'Seal: ' + bSeal + ' â€¢ OTP: ' + bOtp + (b.chainHash ? ' â€¢ Chain: ' + b.chainHash : '')
)
),
E('div', { style: { textAlign: 'right' } },
E('div', { style: { fontWeight: 900, fontSize: '18px', color: isReversal ? '#9A3412' : isBarter ? '#92400E' : isPaid ? '#059669' : '#E11D48' } }, (isReversal ? 'REVERSED ' : isBarter ? 'Reference only ' : '') + 'Rs. ' + Number(b.amount).toLocaleString()),
!isReversal && !isReversed ? E('button', { onClick: () => appendReversal(b), className: 'chip', style: { padding: '2px 8px', fontSize: '10px', marginTop: '4px' } }, 'Reverse (keep history)') : null
)
),
isReversal ? E('div', { className: 'act-done', style: { background: '#FFF7ED', color: '#9A3412' } }, 'Audit event only â€¢ excluded from balances')
  : E('div', { className: isBarter ? 'g2' : 'g3' },
      E('button', { onClick: () => openReceipt(b), className: 'act-img' }, isReversed ? 'Original receipt (reversed)' : 'Ajrak IMG Parchi'),
      !isBarter ? E('button', { onClick: () => { if (!window.confirm('SMS app mein customer ka naam, raqam aur receipt text khulega. Bhejne se pehle review karein. Continue?')) return; shareSMS(b); }, className: 'act-sms' }, 'Review SMS draft') : E('div', { className: 'act-done', style: { background: '#FFFBEB', color: '#92400E' } }, 'NON-CASH BARTER'),
      isDue && !isReversed ? E('button', { onClick: () => maango(b), className: 'act-mng' }, E('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } }, E(Bell, { size: 15, 'aria-hidden': true }), 'Maango / reminder')) : !isBarter ? E('div', { className: 'act-done' }, isReversed ? 'REVERSED' : 'LOCAL PAID') : null
    ),
isDue && !isReversed ? E('button', { onClick: () => settle(b), className: 'btn-in', style: { padding: '9px', fontSize: '12px' } }, 'Append settlement as new events') : null
);
})
)
));
};
ReactDOM.createRoot(document.getElementById('root')!).render(E(App, null));




















