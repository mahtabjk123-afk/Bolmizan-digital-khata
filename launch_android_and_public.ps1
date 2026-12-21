npm run build
npx cap sync android
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PORT='3000'; npx tsx server.ts"
Start-Sleep -Seconds 3
npx --yes cloudflared tunnel --url http://localhost:3000
