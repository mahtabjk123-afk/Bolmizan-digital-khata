import { Router, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";

export const ecosystemRouter = Router();
const LEDGER_FILE = path.join(process.cwd(), "data", "ecosystem_ledger.json");

function readLedger(): any[] {
  if (!fs.existsSync(LEDGER_FILE)) return [];
  const parsed: unknown = JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8"));
  if (!Array.isArray(parsed)) throw new Error("Ecosystem ledger must be a JSON array.");
  return parsed;
}

export function assertBolMizanCoreActive(req: Request, res: Response, next: NextFunction) {
  const tenantId = (req.headers["x-bolmizan-tenant"] as string) || (req.body && req.body.tenantId);
  if (typeof tenantId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$/.test(tenantId)) {
    return res.status(403).json({
      error: "BOLMIZAN_CORE_REQUIRED",
      message: "Module requires an active BolMizan Tenant Identity and Cryptographic Ledger."
    });
  }
  (req as any).bolmizanTenant = tenantId;
  next();
}

const SAKRAND_MANDI: Record<string, { sindhi: string; urdu: string; ratePkrPer40Kg: number; sourceMode: string }> = {
  kapah: { sindhi: "Kapah", urdu: "Kapas", ratePkrPer40Kg: 8650, sourceMode: "STATIC_DEMO_RATE" },
  cotton: { sindhi: "Kapah", urdu: "Kapas", ratePkrPer40Kg: 8650, sourceMode: "STATIC_DEMO_RATE" },
  kanak: { sindhi: "Kanak", urdu: "Gandum", ratePkrPer40Kg: 3920, sourceMode: "STATIC_DEMO_RATE" },
  wheat: { sindhi: "Kanak", urdu: "Gandum", ratePkrPer40Kg: 3920, sourceMode: "STATIC_DEMO_RATE" },
  kela: { sindhi: "Kelo", urdu: "Kela", ratePkrPer40Kg: 1450, sourceMode: "STATIC_DEMO_RATE" },
  banana: { sindhi: "Kelo", urdu: "Kela", ratePkrPer40Kg: 1450, sourceMode: "STATIC_DEMO_RATE" },
  kamad: { sindhi: "Kamad", urdu: "Ganna", ratePkrPer40Kg: 425, sourceMode: "STATIC_DEMO_RATE" }
};

function processVernacularIntent(tenantId: string, transcript: string, sourceChannel = "APP_MIC") {
  if (transcript.length < 1 || transcript.length > 1000) {
    throw new Error("Voice transcript must be between 1 and 1000 characters.");
  }
  const lower = transcript.toLowerCase();
  for (const key of Object.keys(SAKRAND_MANDI)) {
    if (lower.includes(key) && (lower.includes("rate") || lower.includes("bhav") || lower.includes("mandi"))) {
      return { status: "REFERENCE_ONLY", spoke: "MandiIntelligence", tenantId, sourceChannel, crop: SAKRAND_MANDI[key] };
    }
  }
  const amountMatches = Array.from(transcript.matchAll(/\d[\d,]*/g));
  const amountPkr = amountMatches.length
    ? Number(amountMatches[amountMatches.length - 1][0].replace(/,/g, ""))
    : null;
  if (!amountPkr || !Number.isSafeInteger(amountPkr) || amountPkr <= 0) {
    return { status: "DRAFT_REQUIRES_AMOUNT", tenantId, sourceChannel, transcript };
  }
  return {
    status: "DRAFT_READY",
    tenantId,
    sourceChannel,
    draft: {
      transcript,
      amountPkr,
      entryType: /\b(wasool|jama|paid|cash|naqad)\b/i.test(transcript) ? "PAYMENT_RECEIVED" : "CREDIT_GIVEN",
    },
    requiresMerchantConfirmation: true,
    ledgerCommitted: false,
    settlementCompleted: false,
  };
}

ecosystemRouter.post("/voice-action", assertBolMizanCoreActive, (req: Request, res: Response) => {
  return res.json(processVernacularIntent((req as any).bolmizanTenant, String(req.body.transcript || "").trim(), String(req.body.sourceChannel || "APP_LIVE_MIC")));
});

ecosystemRouter.post("/scam-shield", assertBolMizanCoreActive, (req: Request, res: Response) => {
  const text = String(req.body.message || "").toLowerCase();
  const scamSignals = ["benazir", "bisp", "otp", "pin", "lottery", "jeet", "8171", "account block"];
  const matched = scamSignals.filter((s) => text.includes(s));
  const riskScore = Math.min(99, matched.length * 35);
  return res.json({ status: "ANALYZED", isScam: riskScore >= 35, riskScore, matchedSignals: matched });
});

ecosystemRouter.post("/crop-doctor", assertBolMizanCoreActive, (req: Request, res: Response) => {
  const symptom = String(req.body.symptom || "yellow leaf curl").toLowerCase();
  const triage = symptom.includes("curl") || symptom.includes("maror")
    ? { possibleIssue: "Cotton leaf-curl symptoms", suggestedAction: "Seek assessment from a local agricultural extension officer." }
    : { possibleIssue: "Unclassified crop symptoms", suggestedAction: "Seek assessment from a local agricultural extension officer." };
  return res.json({ status: "RULE_BASED_TRIAGE_ONLY", tenantId: (req as any).bolmizanTenant, triage, creditAvailable: false });
});

ecosystemRouter.post("/health-triage", assertBolMizanCoreActive, (req: Request, res: Response) => {
  const symptoms = String(req.body.symptoms || "").toLowerCase();
  const emergency = symptoms.includes("bleed") || symptoms.includes("bukhar") || symptoms.includes("unconscious") || symptoms.includes("chakkar");
  return res.json({ status: "RULE_BASED_TRIAGE_ONLY", urgency: emergency ? "RED_EMERGENCY" : "YELLOW_CLINIC", nearestFacility: "THQ Hospital Sakrand / Rescue 1122", emergencyTransportDispatched: false });
});

ecosystemRouter.post("/climate-alert", assertBolMizanCoreActive, (req: Request, res: Response) => {
  const tempC = Number(req.body.tempC || 46);
  return res.json({ status: "ALERT_PREVIEW_ONLY", channel: "NO_SMS_GATEWAY_CONNECTED", severity: tempC >= 45 ? "EXTREME_HEATWAVE_WARNING" : "NORMAL", smsSent: false, smsBody: `BOLMIZAN ALERT: Sakrand Temp ${tempC}C. Check local agriculture guidance.` });
});

ecosystemRouter.get("/whatsapp-webhook", (req: Request, res: Response) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (verifyToken && req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === verifyToken) {
    return res.status(200).send(req.query["hub.challenge"]);
  }
  return res.sendStatus(403);
});

ecosystemRouter.post("/whatsapp-webhook", (req: Request, res: Response) => {
  return res.status(503).json({ error: "WhatsApp webhook ingestion is disabled until provider signature verification is configured." });
});

ecosystemRouter.get("/jury-evidence", (req: Request, res: Response) => {
  const tenantId = (req as any).bolmizanTenant as string;
  const ledger = readLedger().filter((item) => item.tenantId === tenantId);
  return res.json({
    project: "BolMizan merchant pilot",
    totalTransactions: ledger.length,
    totalVolumePkr: ledger.reduce((acc, item) => acc + (Number(item.amountPkr) || 0), 0),
    evidenceMode: "PILOT_DATA_NOT_INDEPENDENTLY_VERIFIED",
  });
});

