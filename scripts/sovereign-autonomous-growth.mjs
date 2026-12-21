import fs from 'node:fs';
import path from 'node:path';

const generatedAtUTC = new Date().toISOString();
const pilotDescription = 'BolMizan is a local-ledger pilot for recording customer credit and payments, preparing receipts, and reviewing balances.';
const limitations = [
  'BolMizan does not process or settle payments.',
  'Browser ledger data is stored in localStorage and is not encrypted at rest.',
  'Offline reload is not guaranteed for the web app.',
  'SMS, WhatsApp dispatch, emergency response, and 2G/USSD integrations are not connected.',
];

const cyclePayload = {
  product: 'BolMizan',
  mode: 'LOCAL_LEDGER_PILOT',
  generatedAtUTC,
  description: pilotDescription,
  limitations,
  readyToPublishPack: {
    englishDescription: pilotDescription,
    status: 'Local Pilot Mode',
  },
};

fs.mkdirSync('data', { recursive: true });
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync(path.join('data', 'autonomous-viral-feed.json'), JSON.stringify(cyclePayload, null, 2), 'utf8');

const htmlStream = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>BolMizan Local-Ledger Pilot</title>
</head>
<body>
  <main>
    <h1>BolMizan — Local Pilot Mode</h1>
    <p>Updated: ${generatedAtUTC}</p>
    <p>${pilotDescription}</p>
    <h2>Important limits</h2>
    <ul>${limitations.map((item) => `<li>${item}</li>`).join('\n      ')}</ul>
    <p>Receipts are records only; they are not proof of bank settlement or legal certification.</p>
  </main>
</body>
</html>`;

fs.writeFileSync(path.join('public', 'VIRAL_SOCIAL_STREAM.html'), htmlStream, 'utf8');
console.log('Honest BolMizan local-pilot copy generated:', generatedAtUTC);
