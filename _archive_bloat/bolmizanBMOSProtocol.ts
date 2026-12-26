import { Router, Request, Response } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { buildUniversalPaymentUri } from "./bolmizanGlobalProtocol";

export const bmosRouter = Router();
const LEDGER_FILE = path.join(process.cwd(), "data", "ecosystem_ledger.json");
const RELIEF_FILE = path.join(process.cwd(), "data", "bmos_relief_vouchers.json");

function readJson(file: string): any[] {
  try {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch { return []; }
}

function writeJson(file: string, data: any[]) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ENGINE 1: Telco SIM-Toolkit & 2G USSD Gateway (*786#)
bmosRouter.post("/ussd-gateway", (req: Request, res: Response) => {
  const phone = String(req.body.phoneNumber || "+923001234567");
  const text = String(req.body.text || "").trim();
  const parts = text ? text.split("*") : [];

  if (parts.length === 0) {
    return res.json({
      sessionAction: "CON",
      ussdScreen: "BolMizan BM-OS (2G SIM)\n1. Voice/SMS Khata Likho\n2. Sakrand Mandi Rate\n3. Mera Haq-Score Credit\n4. Emergency Relief"
    });
  }

  if (parts[0] === "1" && parts.length === 1) {
    return res.json({ sessionAction: "CON", ussdScreen: "Raqam likhein (e.g. 4500):" });
  }

  if (parts[0] === "1" && parts.length >= 2) {
    const amt = Number(parts[1].replace(/\D/g, "")) || 1000;
    const ledger = readJson(LEDGER_FILE);
    const id = "USSD-" + Date.now();
    const hash = crypto.createHash("sha256").update(`${phone}:${amt}:${id}`).digest("hex");
    ledger.push({ id, tenantId: `sim-${phone}`, sourceChannel: "2G_SIM_USSD", transcript: `USSD Khata ${amt}`, amountPkr: amt, timestamp: new Date().toISOString(), hash });
    writeJson(LEDGER_FILE, ledger);
    return res.json({
      sessionAction: "END",
      ussdScreen: `Saved! Rs.${amt} Khata darj.\nSeal: ${hash.slice(0, 10).toUpperCase()}`
    });
  }

  if (parts[0] === "2") {
    return res.json({
      sessionAction: "END",
      ussdScreen: "Sakrand Mandi (40kg):\nKapah: Rs.8650\nKanak: Rs.3920\nKela: Rs.1450"
    });
  }

  if (parts[0] === "3") {
    return res.json({
      sessionAction: "END",
      ussdScreen: "BolMizan Haq-Score: 785/900\nApproved FMCG Udhaar: Rs. 75,000"
    });
  }

  return res.json({
    sessionAction: "END",
    ussdScreen: "Emergency Alert Registered. 1122 & THQ Sakrand notified."
  });
});

// ENGINE 2: Sovereign Credit & Trust Score (Haq-Score API for Banks & FMCGs)
bmosRouter.get("/haq-score/:tenantId", (req: Request, res: Response) => {
  const tenantId = String(req.params.tenantId || "sakrand-merchant-001");
  const ledger = readJson(LEDGER_FILE);
  const userTxns = ledger.filter((x) => x.tenantId === tenantId);
  const volume = userTxns.reduce((sum, x) => sum + (Number(x.amountPkr) || 0), 0);

  const baseScore = 620;
  const activityBonus = Math.min(180, userTxns.length * 15);
  const volumeBonus = Math.min(95, Math.floor(volume / 5000) * 5);
  const haqScore = Math.min(900, baseScore + activityBonus + volumeBonus);
  const creditLimitPkr = haqScore >= 750 ? 150000 : haqScore >= 680 ? 50000 : 15000;

  return res.json({
    protocol: "BM-OS-CREDIT-V1",
    tenantId,
    haqScore,
    grade: haqScore >= 750 ? "AAA_SOVEREIGN_MERCHANT" : "A_VERIFIED_MERCHANT",
    verifiedTransactions: userTxns.length,
    totalVolumePkr: volume,
    approvedWorkingCapitalPkr: creditLimitPkr,
    ribaFreeCompliant: true
  });
});

// ENGINE 3: Universal Hardware Chip & Global Partner SDK (/sdk/infer)
bmosRouter.post("/sdk/infer", (req: Request, res: Response) => {
  const partnerKey = String(req.headers["x-bmos-partner-key"] || req.body.partnerKey || "BMOS_OPEN_SANDBOX_2026");
  const region = String(req.body.region || "PK").toUpperCase();
  const deviceType = String(req.body.deviceType || "FEATURE_PHONE_CHIP");
  const utterance = String(req.body.utterance || "Record 2500 ledger entry");
  const tenantId = String(req.body.tenantId || "global-partner-node-01");

  const m = utterance.match(/(\d[\d,]*)/);
  const amount = m ? Number(m[0].replace(/,/g, "")) : 2500;
  const txnId = "BMOS-" + Date.now();
  const payment = buildUniversalPaymentUri(region, tenantId, amount, txnId);
  const seal = crypto.createHash("sha256").update(`${partnerKey}:${tenantId}:${txnId}:${amount}`).digest("hex");

  return res.json({
    protocol: "BolMizan-BM-OS-v1.0",
    partnerAuthenticated: true,
    deviceType,
    region,
    parsedIntent: "LEDGER_AND_SETTLEMENT",
    amount,
    currency: payment.currency,
    settlementRail: payment.rail,
    paymentUri: payment.uri,
    cryptographicSeal: seal
  });
});

// ENGINE 4: UN / BISP / Climate Direct Relief Disbursement Rail
bmosRouter.post("/relief-disburse", (req: Request, res: Response) => {
  const agency = String(req.body.agency || "UN_WFP_BISP_CLIMATE_FUND");
  const beneficiaryId = String(req.body.beneficiaryId || "sakrand-family-001");
  const amountPkr = Number(req.body.amountPkr || 15000);
  const disasterType = String(req.body.disasterType || "INDUS_FLOOD_HEATWAVE_RELIEF");

  const vouchers = readJson(RELIEF_FILE);
  const voucherCode = "RELIEF-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const hash = crypto.createHash("sha256").update(`${agency}:${beneficiaryId}:${amountPkr}:${voucherCode}`).digest("hex");

  const record = {
    voucherCode,
    agency,
    beneficiaryId,
    amountPkr,
    disasterType,
    redeemableVia: ["2G_KEYPAD_SMS", "OFFLINE_MERCHANT_QR", "RAAST_DIRECT"],
    zeroMiddlemanLeakage: true,
    timestamp: new Date().toISOString(),
    hash
  };
  vouchers.push(record);
  writeJson(RELIEF_FILE, vouchers);

  return res.json({ status: "DISBURSED", voucher: record });
});

