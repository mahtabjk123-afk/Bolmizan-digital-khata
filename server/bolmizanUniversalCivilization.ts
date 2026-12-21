import { Router, Request, Response } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";

export const civilizationRouter = Router();
const LEDGER_FILE = path.join(process.cwd(), "data", "ecosystem_ledger.json");
const LIFEPASS_FILE = path.join(process.cwd(), "data", "bolmizan_lifepass_registry.json");
const HERITAGE_FILE = path.join(process.cwd(), "data", "bolmizan_heritage_vault.json");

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

// 1. SOUL & DEEN: 100% Riba-Free Zakat, Sadaqah & Qard-e-Hasana Rail
civilizationRouter.post("/zakat-qard", (req: Request, res: Response) => {
  const mode = String(req.body.mode || "QARD_E_HASANA").toUpperCase();
  const recipientId = String(req.body.recipientId || "sakrand-artisan-001");
  const amountPkr = Number(req.body.amountPkr || 10000);
  const interestRate = Number(req.body.interestRate || 0);

  if (interestRate > 0) {
    return res.status(400).json({
      error: "RIBA_BLOCKED_BY_AL_MIZAN_CORE",
      message: "Interest/Riba is strictly prohibited in BolMizan Sovereign Protocol."
    });
  }

  const txnId = "MZN-DEEN-" + Date.now();
  const seal = crypto.createHash("sha256").update(`${txnId}:${mode}:${recipientId}:${amountPkr}:RIBA_ZERO`).digest("hex");

  const ledger = readJson(LEDGER_FILE);
  ledger.push({
    id: txnId,
    tenantId: recipientId,
    sourceChannel: `ISLAMIC_SOCIAL_FINANCE_${mode}`,
    transcript: `${mode} disbursement of PKR ${amountPkr} (0% Riba)`,
    amountPkr,
    timestamp: new Date().toISOString(),
    hash: seal
  });
  writeJson(LEDGER_FILE, ledger);

  return res.json({
    pillar: "SOUL_AND_DEEN_AL_MIZAN",
    txnId,
    mode,
    recipientId,
    amountPkr,
    interestRatePercent: 0,
    quranicCompliance: "Al-Baqarah 2:282 Witnessed & Riba-Free",
    cryptographicSeal: seal
  });
});

// 2. BODY & SURVIVAL: Offline Voice Life-Pass Health ID
civilizationRouter.post("/life-pass", (req: Request, res: Response) => {
  const citizenId = String(req.body.citizenId || "sakrand-citizen-001");
  const bloodGroup = String(req.body.bloodGroup || "O+");
  const criticalNotes = String(req.body.criticalNotes || "No drug allergies; maternal checkup active");
  const emergencyPhone = String(req.body.emergencyPhone || "+923001122334");

  const passId = "LIFE-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const hash = crypto.createHash("sha256").update(`${passId}:${citizenId}:${bloodGroup}:${criticalNotes}`).digest("hex");

  const registry = readJson(LIFEPASS_FILE);
  const record = {
    passId,
    citizenId,
    bloodGroup,
    criticalNotes,
    emergencyPhone,
    offlineQrPayload: `bolmizan://lifepass?id=${passId}&bg=${bloodGroup}&em=${emergencyPhone}`,
    timestamp: new Date().toISOString(),
    hash
  };
  registry.push(record);
  writeJson(LIFEPASS_FILE, registry);

  return res.json({ pillar: "BODY_AND_SURVIVAL_LIFEPASS", lifePass: record });
});

// 3. CLIMATE & AGRICULTURE: Parametric Auto-Trigger Crop Insurance (Zero Surveyor Delay)
civilizationRouter.post("/parametric-insurance", (req: Request, res: Response) => {
  const farmerId = String(req.body.farmerId || "sakrand-farmer-001");
  const observedTempC = Number(req.body.observedTempC || 47.5);
  const floodLevelMm = Number(req.body.floodLevelMm || 0);
  const insuredAcres = Number(req.body.insuredAcres || 4);

  const triggered = observedTempC >= 46 || floodLevelMm >= 120;
  const payoutPkr = triggered ? insuredAcres * 6500 : 0;
  const claimId = "INS-AUTO-" + Date.now();
  const seal = crypto.createHash("sha256").update(`${claimId}:${farmerId}:${observedTempC}:${payoutPkr}`).digest("hex");

  if (triggered) {
    const ledger = readJson(LEDGER_FILE);
    ledger.push({
      id: claimId,
      tenantId: farmerId,
      sourceChannel: "PARAMETRIC_CLIMATE_AUTO_TRIGGER",
      transcript: `Auto Climate Payout (${observedTempC}C) for ${insuredAcres} acres`,
      amountPkr: payoutPkr,
      timestamp: new Date().toISOString(),
      hash: seal
    });
    writeJson(LEDGER_FILE, ledger);
  }

  return res.json({
    pillar: "CLIMATE_PARAMETRIC_PROTECTION",
    claimId,
    triggered,
    triggerReason: observedTempC >= 46 ? `Extreme Heatwave (${observedTempC}C >= 46C)` : floodLevelMm >= 120 ? "Flood Threshold Exceeded" : "Normal Weather",
    instantPayoutPkr: payoutPkr,
    surveyorRequired: false,
    cryptographicSeal: seal
  });
});

// 4. CULTURE & NEXT 100 YEARS: Living Mother-Tongue Heritage & Dialect Vault
civilizationRouter.post("/heritage-vault", (req: Request, res: Response) => {
  const language = String(req.body.language || "Sindhi (Sakrand / Nawabshah Dialect)");
  const phrase = String(req.body.phrase || "حلال رزق عبادت آهي — Honest livelihood is worship");
  const meaning = String(req.body.meaning || "Core Sindhi ethical principle of fair trade");

  const vault = readJson(HERITAGE_FILE);
  const entryId = "HERITAGE-" + (vault.length + 1);
  const hash = crypto.createHash("sha256").update(`${entryId}:${language}:${phrase}`).digest("hex");

  const item = { entryId, language, phrase, meaning, horizon: "2026-2126", timestamp: new Date().toISOString(), hash };
  vault.push(item);
  writeJson(HERITAGE_FILE, vault);

  return res.json({ pillar: "CULTURE_AND_CENTURY_HERITAGE_VAULT", totalPreservedEntries: vault.length, item });
});
