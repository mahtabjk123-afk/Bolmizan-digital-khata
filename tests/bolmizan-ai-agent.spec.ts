import { test, expect } from "@playwright/test";

test.describe("BolMizan Universal Ecosystem - Sakrand Merchant Workflow", () => {
  test("executes voice khata, mandi rates, scam shield, and dependent spokes", async ({ request }) => {
    const anonymousLegacyWrite = await request.post("/api/v1/bmos/ussd-gateway", {
      data: { phoneNumber: "+923001234567", text: "1*5000" }
    });
    expect(anonymousLegacyWrite.status()).toBe(401);
    const anonymousLegacyExport = await request.get("/api/v1/moat/export-khata/sakrand-merchant-001");
    expect(anonymousLegacyExport.status()).toBe(401);
    const forgedCookie = await request.post("/api/v1/bmos/ussd-gateway", {
      headers: { cookie: "bmz_session=unsigned-token" },
      data: { phoneNumber: "+923001234567", text: "1*5000" }
    });
    expect(forgedCookie.status()).toBe(401);

    const phoneNumber = `03${Date.now().toString().slice(-9)}`;
    const pin = "12345678";
    const registration = await request.post("/api/merchants/register", {
      data: { shopName: "Pilot Shop", phoneNumber, pin }
    });
    expect(registration.status(), await registration.text()).toBe(201);
    const { account } = await registration.json();

    const anonymous = await request.post("/api/v1/ecosystem/voice-action", {
      headers: { "x-bolmizan-tenant": account.tenantId },
      data: { transcript: "Aslam ko 4500 rupiya udhaar" }
    });
    expect(anonymous.status()).toBe(401);

    const login = await request.post("/api/auth/login", {
      data: { phoneNumber, pin, terminalId: "another-merchant" }
    });
    expect(login.status(), await login.text()).toBe(200);
    expect(login.headers()["set-cookie"]).toContain("HttpOnly");
    const identity = await request.get("/api/auth/me");
    expect((await identity.json()).terminalId).toBe(account.tenantId);

    const merchantLogin = await request.post("/api/merchants/login", {
      data: { phoneNumber, pin }
    });
    expect(merchantLogin.status(), await merchantLogin.text()).toBe(200);
    expect(merchantLogin.headers()["set-cookie"]).toContain("bmz_session=");

    const headers = { "x-bolmizan-tenant": account.tenantId };

    const receiptId = `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const seal = `MZN-${receiptId.slice(-8).toUpperCase()}`;
    const register = await request.post("/api/receipts/register", {
      data: { receiptId, amountPaisa: 450000, seal }
    });
    expect(register.status(), await register.text()).toBe(201);
    const publicVerify = await request.post("/api/receipts/verify", {
      data: { receiptId, seal }
    });
    expect(publicVerify.status(), await publicVerify.text()).toBe(200);
    const publicResult = await publicVerify.json();
    expect(publicResult.verified).toBe(true);
    expect(publicResult.amountPaisa).toBe(450000);
    expect(publicResult.customerName).toBeUndefined();

    const mismatchedTenant = await request.post("/api/v1/ecosystem/voice-action", {
      headers: { "x-bolmizan-tenant": "another-merchant" },
      data: { transcript: "Aslam ko 4500 rupiya udhaar" }
    });
    expect(mismatchedTenant.status()).toBe(200);
    expect((await mismatchedTenant.json()).tenantId).toBe(account.tenantId);

    const noAmount = await request.post("/api/v1/ecosystem/voice-action", {
      headers,
      data: { transcript: "Aslam ko udhaar likho" }
    });
    expect((await noAmount.json()).status).toBe("DRAFT_REQUIRES_AMOUNT");

    // 1. Voice recognition returns a draft; it must not write or imply payment.
    const khataRes = await request.post("/api/v1/ecosystem/voice-action", {
      headers,
      data: { transcript: "Aslam je khate mein 4500 rupiya likho" }
    });
    expect(khataRes.status(), await khataRes.text()).toBe(200);
    const khataJson = await khataRes.json();
    expect(khataJson.status).toBe("DRAFT_READY");
    expect(khataJson.draft.amountPkr).toBe(4500);
    expect(khataJson.draft.entryType).toBe("CREDIT_GIVEN");
    expect(khataJson.requiresMerchantConfirmation).toBe(true);
    expect(khataJson.ledgerCommitted).toBe(false);
    expect(khataJson.settlementCompleted).toBe(false);

    // 2. Static Sakrand mandi reference rates (not a live market feed)
    const mandiRes = await request.post("/api/v1/ecosystem/voice-action", {
      headers,
      data: { transcript: "Aaj Sakrand mandi mein kapah rate chha aahe" }
    });
    expect(mandiRes.status()).toBe(200);
    const mandiJson = await mandiRes.json();
    expect(mandiJson.status).toBe("REFERENCE_ONLY");
    expect(mandiJson.crop.sourceMode).toBe("STATIC_DEMO_RATE");
    expect(mandiJson.crop.ratePkrPer40Kg).toBe(8650);

    // 3. AI Scam Shield
    const scamRes = await request.post("/api/v1/ecosystem/scam-shield", {
      headers,
      data: { message: "Benazir 8171 se 25000 jeet gaye hain apna OTP bhejen" }
    });
    expect((await scamRes.json()).isScam).toBe(true);

    // 4. Voice+Photo Crop Doctor (Dependent on BolMizan Core)
    const cropRes = await request.post("/api/v1/ecosystem/crop-doctor", {
      headers,
      data: { symptom: "cotton yellow leaf curl maror" }
    });
    expect((await cropRes.json()).creditAvailable).toBe(false);

    // 5. Health Triage & 2G Button-Phone Climate Alert
    const healthRes = await request.post("/api/v1/ecosystem/health-triage", {
      headers,
      data: { symptoms: "tez bukhar aur chakkar" }
    });
    expect((await healthRes.json()).emergencyTransportDispatched).toBe(false);

    const climateRes = await request.post("/api/v1/ecosystem/climate-alert", {
      headers,
      data: { tempC: 47 }
    });
    const climate = await climateRes.json();
    expect(climate.severity).toBe("EXTREME_HEATWAVE_WARNING");
    expect(climate.smsSent).toBe(false);

    const spoofedLedgerEntry = await request.post("/api/ledger/entry", {
      data: {
        terminalId: "another-merchant",
        customerName: "=cmd|/C calc",
        customerPhone: "+923001234567",
        entryType: "CREDIT_GIVEN",
        amountPaisa: 250000,
        note: "+1+1",
        voiceTranscript: "merchant-entered",
        idempotencyKey: `spoof-test-${Date.now()}`
      }
    });
    expect(spoofedLedgerEntry.status(), await spoofedLedgerEntry.text()).toBe(201);
    for (const [index, customerName, note] of [
      [1, "-1+1", "@SUM(1,1)"],
      [2, "\t=cmd|/C calc", "\r=1+1"],
    ] as const) {
      const formulaEntry = await request.post("/api/ledger/entry", {
        data: {
          customerName,
          entryType: "CREDIT_GIVEN",
          amountPaisa: 100,
          note,
          idempotencyKey: `csv-formula-${index}-${Date.now()}`
        }
      });
      expect(formulaEntry.status(), await formulaEntry.text()).toBe(201);
    }
    const ledgerSummary = await request.get("/api/ledger/summary");
    const summary = await ledgerSummary.json();
    expect(summary.terminalId).toBe(account.tenantId);
    expect(summary.hashChainIntegrity).toBe("VERIFIED");

    const negativePlan = await request.post("/api/ops/installments", {
      data: {
        customerName: "Test",
        itemName: "Inventory",
        totalPaisa: -100,
        monthlyPaisa: 50,
        nextDueDate: "2026-12-20"
      }
    });
    expect(negativePlan.status()).toBe(400);

    const planResponse = await request.post("/api/ops/installments", {
      data: {
        customerName: "Installment Customer",
        itemName: "Shop Item",
        totalPaisa: 100000,
        monthlyPaisa: 25000,
        nextDueDate: "2026-12-20"
      }
    });
    expect(planResponse.status(), await planResponse.text()).toBe(201);
    const plan = await planResponse.json();
    const negativePayment = await request.post(`/api/ops/installments/${plan.id}/pay`, {
      data: { amountPaisa: -1 }
    });
    expect(negativePayment.status()).toBe(400);
    const overpayment = await request.post(`/api/ops/installments/${plan.id}/pay`, {
      data: { amountPaisa: 100001 }
    });
    expect(overpayment.status()).toBe(400);
    const validPayment = await request.post(`/api/ops/installments/${plan.id}/pay`, {
      data: { amountPaisa: 100000 }
    });
    expect(validPayment.status()).toBe(200);
    const excessAfterCompletion = await request.post(`/api/ops/installments/${plan.id}/pay`, {
      data: { amountPaisa: 1 }
    });
    expect(excessAfterCompletion.status()).toBe(400);

    const csvResponse = await request.get("/api/ops/tax-summary.csv");
    expect(csvResponse.status()).toBe(200);
    const csv = await csvResponse.text();
    expect(csv).toContain("'=cmd|/C calc");
    expect(csv).toContain("'+1+1");
    expect(csv).toContain("'-1+1");
    expect(csv).toContain("'=1+1");
    expect(csv).toContain("'@SUM(1,1)");

    const retiredRouteForAuthenticatedMerchant = await request.post("/api/v1/bmos/ussd-gateway", {
      headers,
      data: { phoneNumber: "+923001234567", text: "1*5000" }
    });
    expect(retiredRouteForAuthenticatedMerchant.status()).toBe(404);

    const secondPhone = `03${(Date.now() + 1).toString().slice(-9)}`;
    const secondRegistration = await request.post("/api/merchants/register", {
      data: { shopName: "Second Pilot Shop", phoneNumber: secondPhone, pin: "87654321" }
    });
    expect(secondRegistration.status()).toBe(201);
    const secondAccount = (await secondRegistration.json()).account;
    const secondLogin = await request.post("/api/auth/login", {
      data: { phoneNumber: secondPhone, pin: "87654321" }
    });
    expect(secondLogin.status()).toBe(200);
    const secondSummaryResponse = await request.get("/api/ledger/summary");
    const secondSummary = await secondSummaryResponse.json();
    expect(secondSummary.terminalId).toBe(secondAccount.tenantId);
    expect(secondSummary.entryCount).toBe(0);
  });
});
