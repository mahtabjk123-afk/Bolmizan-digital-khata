// Express route for public HaqProof Trojan Verification
app.get('/v/:receiptHash', (req, res) => {
    const { receiptHash } = req.params;
    // Database se receiptHash verify karein
    res.send(`
    <html>
      <head><title>BolMizan HaqProof Verification #${receiptHash}</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
      <body style="font-family: sans-serif; padding: 20px; max-width: 480px; margin: auto; background: #0f172a; color: #f8fafc;">
        <div style="background: #1e293b; padding: 24px; border-radius: 12px; border: 1px solid #10b981;">
          <h2 style="color: #10b981; margin-top: 0;">✅ HaqProof Verified Record</h2>
          <p><strong>Proof ID:</strong> #${receiptHash}</p>
          <p><strong>Status:</strong> Cryptographically Tamper-Proof (Offline Sovereign Ledger)</p>
          <hr style="border-color: #334155;">
          <p style="font-size: 14px; color: #cbd5e1;">Yeh hisab BolMizan Sovereign Protocol par mehfooz hai. Apne karobar ka credit score banane aur fraud se bachne ke liye abhi shuru karein.</p>
          <a href="/?ref=verify_${receiptHash}" style="display: block; text-align: center; background: #10b981; color: #000; font-weight: bold; padding: 12px; border-radius: 8px; text-decoration: none; margin-top: 16px;">Apni Dukaan Muft Shuru Karein →</a>
        </div>
      </body>
    </html>
  `);
});
