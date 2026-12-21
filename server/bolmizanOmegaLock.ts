import { Router, Request, Response } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";

export const omegaLockRouter = Router();
const LEDGER_FILE = path.join(process.cwd(), "data", "ecosystem_ledger.json");

function appendLedger(entry: any) {
  try {
    fs.mkdirSync(path.dirname(LEDGER_FILE), { recursive: true });
    const list = fs.existsSync(LEDGER_FILE) ? JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8")) : [];
    list.push(entry);
    fs.writeFileSync(LEDGER_FILE, JSON.stringify(list, null, 2));
  } catch {}
}

// 1. Clean Water & Solar Micro-Grid Hardware PAYG Unlock
omegaLockRouter.post("/hardware-payg-unlock", (req: Request, res: Response) => {
  const deviceId = String(req.body.deviceId || "SOLAR-WATER-ATM-SAKRAND-01");
  const tenantId = String(req.body.tenantId || "sakrand-citizen-01");
  const amountPkr = Number(req.body.amountPkr || 20);
  const litersOrKwh = amountPkr * 2.5;
  const unlockToken = crypto.createHash("sha256").update(`${deviceId}:${tenantId}:${amountPkr}:${Date.now()}`).digest("hex").slice(0, 12).toUpperCase();

  appendLedger({ id: "PAYG-" + Date.now(), tenantId, sourceChannel: "SOLAR_WATER_HARDWARE_BRIDGE", transcript: `Unlocked ${litersOrKwh}L clean water`, amountPkr, timestamp: new Date().toISOString(), hash: unlockToken });

  return res.json({
    pillar: "PHYSICAL_HARDWARE_DEPENDENCY",
    deviceId,
    unlockedUnits: `${litersOrKwh} Liters Clean Water / kWh`,
    hardwarePulseCode: unlockToken
  });
});

// 2. Satellite / Zero-Tower Ultra-Compressed 64-Byte SOS Beacon
omegaLockRouter.post("/satellite-sos", (req: Request, res: Response) => {
  const citizenId = String(req.body.citizenId || "indus-flood-family-01");
  const coords = String(req.body.coords || "26.1384N,68.2736E");
  const emergency = String(req.body.emergency || "FLOOD_MEDICAL_RESCUE");
  const compactPacket = Buffer.from(`${citizenId}|${coords}|${emergency}`).toString("base64").slice(0, 64);

  return res.json({
    pillar: "SATELLITE_AND_DISASTER_SOS_DEPENDENCY",
    byteLength: compactPacket.length,
    compressedPayload: compactPacket,
    rescueDispatch: "NDMA / Rescue 1122 / UN Satellite Relay"
  });
});

// 3. Autonomous Vernacular Outbound Udhaar Reminder Caller
omegaLockRouter.post("/auto-reminder-call", (req: Request, res: Response) => {
  const merchantName = String(req.body.merchantName || "Bismillah Kirana Sakrand");
  const customerName = String(req.body.customerName || "Aslam");
  const duePkr = Number(req.body.duePkr || 4500);

  return res.json({
    pillar: "AUTONOMOUS_VOICE_AGENT_DEPENDENCY",
    status: "CALL_QUEUED",
    spokenScriptSindhiUrdu: `Assalam-o-Alaikum ${customerName} bhau, ${merchantName} je khate mein aap ja Rs. ${duePkr} baaqi aahin. Raast link SMS par bhej diya gaya hai.`,
    raastUri: `raast://pay?pa=sakrand@bolmizan.pk&am=${duePkr}&cu=PKR`
  });
});
