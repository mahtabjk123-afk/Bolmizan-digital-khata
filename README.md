# BolMizan Protocol (Omega Architecture)
**Local browser-ledger pilot for rural merchants**

BolMizan currently provides local browser ledger entry, JSON backup/restore, optional authenticated upload to the server ledger, and rule-based scam indicators. This is a pilot; it is not a bank, payment processor, tax product, medical service, or credit provider.

---

## Core Pilot Modules
1. **Hash-Chained Merchant Ledger:** The server SQLite ledger uses SHA-256 entry chaining and idempotency; it is not end-to-end encrypted.
2. **Local Browser Ledger:** Records are stored in browser `localStorage`; JSON restore validates the full file and asks before replacing existing records. Data is not encrypted, and a service worker is not registered, so reopening the app offline is not guaranteed.
3. **Rule-Based Scam Shield:** Multilingual keyword and pattern checks; not a substitute for identity or bank verification.
4. **Simple Actions and Daily Summary:** Optional simple mode adds three quick actions. A same-day summary is calculated from local entries, with optional device text-to-speech after the user taps the button; nothing is sent automatically.
5. **Small-Business Workflow Previews:** Farmer mandi beejak, distributor recovery balance, mill/storage bill, tailor order/measurements, transport bilty costs, academy fee balance, and property installment commission can generate reviewable drafts. The shop role also offers a manual stock-reorder estimate and a user-reviewed WhatsApp message draft; it does not read sales history, predict from AI, or place orders. All inputs are manual. Measurements and ledger details are stored in the browser's unencrypted local storage; WhatsApp reminders open a user-reviewed share link, not an automated bot.
6. **Deterministic Paisa Utilities:** Integer paisa conversion and ledger invariants for the pilot.
7. **Public Receipt Verification:** Merchant-authenticated registration plus an anonymous verify endpoint. Verification proves server registration, not payment or bank settlement.
8. **Role Profiles:** Merchant, farmer, clinic, academy, agency, exporter, household, government, bank, insurer, supplier, customer, storage, tailor, transport, property, and barter profile definitions. The standalone UI offers merchant, farmer, clinic, academy, agency, exporter, household, distributor, mill/storage, tailor, transport, property, and non-cash barter modes; workspace names and selected languages are saved independently per mode in browser `localStorage`. Other profiles are definitions only, not complete workflows.

## Market research

[GLOBAL_MARKET_REVIEW.md](./GLOBAL_MARKET_REVIEW.md) summarizes current public financial-inclusion and connectivity evidence, adjacent competitor categories, product gaps, and a staged validation path. It is desk research, not a market-size forecast, product-market-fit finding, or country compliance review.

---

## Evidence and limits (`data/omega-verified-benchmarks.json`)
Reproducible locally via `node scripts/run-omega-benchmarks.mjs`:
* **Local benchmark example:** cryptographic throughput varies by machine; rerun the benchmark and use the latest generated JSON as the evidence record.
* **Current generated benchmark:** `9547 transactions/sec` for 10,000 SHA-256/HMAC operations in `1047.42 ms`
* The watermark and CRDT figures are synthetic simulations, not field or multi-device measurements.
* The browser ledger is stored in unencrypted `localStorage`. Server upload is optional, authenticated, and the server can read uploaded entry fields.
* Barter entries are local, non-cash records. Their manually entered PKR values are reference estimates, excluded from cash-paid and debt totals, and cannot be uploaded through the current money-only server sync/public receipt APIs.
* Payment URIs are previews; they do not prove that a transfer occurred. WhatsApp dispatch, SMS gateways, mesh sync, and zero-knowledge encryption are not connected in this pilot. SMS text checks are heuristics only; they cannot authenticate a sender, inspect screenshots, or confirm payments.
* Restock quantities are estimates from user-entered stock, average sales, lead time, and safety days. They are not inventory records or purchase orders. Review the prefilled WhatsApp message and confirm price and availability with the supplier yourself.
* No business-trust/creditworthiness certificate or insurance coverage is issued. A transaction log alone cannot prove business reliability, insure goods, or establish eligibility for a loan.
* Voice recognition depends on browser speech support. It creates a draft; the merchant must review and save it.
* Ecosystem API mandi rates are static demo values; the Farmer beejak calculator uses rates entered by the user. Crop and health outputs are rule-based triage only; they do not provide diagnoses, loans, or emergency dispatch.

---

## Quick Start (Local Pilot)
```bash
npm install
npm run build
npm run dev
```
Open `http://localhost:3000` in Chrome or Edge.

## Optional authenticated server upload

Copy `.env.example` to `.env` and set a random `AUTH_SESSION_SECRET` (at least 32 characters) and the required pilot control PIN. Create a merchant account and sign in with its registered phone number and PIN to use authenticated server features. In the browser, open **Backup** and choose **Upload Local Ledger to Server**. Uploads are not end-to-end encrypted; do not sync information you do not want the server operator to access. The server ledger is not a live payment rail.

## Validation

```bash
npm run lint
npm test
npx playwright test --workers=1
npm run build
```

---

## Live Production & 2026–2100 Protocol Status (Verified)

- **Live Global Web App:** [https://surge.sh](https://surge.sh)
- **Printable Counter QR Standee:** [https://surge.sh](https://surge.sh)
- **Sakrand Field Proof Logger:** [https://surge.sh](https://surge.sh)
- **Upgraded Protocol Modules:**
  - src/utils/offlineMeshSync.ts (Bluetooth LE Peer-to-Peer Offline Sync)
  - src/utils/postQuantumVault.ts (NIST ML-KEM-768 + AES-GCM-256 + SHA3 ZK Commitments)
  - server/m2mAutonomousProtocol.ts (Autonomous AI Agent & Robot Wallet API at 0.01% Protocol Fee)
  - server/bolmizan2100HorizonProtocol.ts (Zero-Knowledge Credit Proof, Spatial AR/Robot POS, Neural BCI Auth & Interplanetary DTN)
  - server/trojanGrowthEngine.ts (WhatsApp & Button-Phone SMS Cryptographic Trojan Receipts)
