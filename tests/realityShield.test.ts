import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { realityRouter } from "../server/bolmizanRealityShield";

test("BolMizan 4 Real-World Threat Shields", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/reality", realityRouter);
  const server = app.listen(0);
  const addr: any = server.address();
  const base = "http://127.0.0.1:" + addr.port + "/api/v1/reality";
  try {
    const werRes = await fetch(base + "/wer-benchmark", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ groundTruth: "Aslam je khate mein panj hazar rupiya likho", hypothesis: "Aslam je khate mein panj hazar rupiya likho" }) });
    assert.equal((await werRes.json()).bolmizanWerPercent, 0);
    const noConsent = await fetch(base + "/field-record", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ participantName: "Ustad Muhammad Urs" }) });
    assert.equal(noConsent.status, 400);
    const fRes = await fetch(base + "/field-record", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ participantName: "Ustad Muhammad Urs", role: "Kirana Merchant", location: "Main Bazaar Sakrand", consentSigned: true, manualSeconds: 50, bolmizanSeconds: 5 }) });
    assert.equal((await fRes.json()).status, "VERIFIED_FIELD_RECORD_SAVED");
    const regRes = await fetch(base + "/regulatory-compliance");
    assert.equal((await regRes.json()).custodialFundsHeldPkr, 0);
  } finally {
    server.close();
  }
});
