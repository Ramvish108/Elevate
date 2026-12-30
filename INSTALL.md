# Install and run ELEVATE in VS Code

## You need
- Node.js LTS (20.9 or newer) from nodejs.org
- VS Code from code.visualstudio.com
- Internet for the first install

## Steps
1. Right-click Elevate.zip and choose Extract All (Mac: double-click). VS Code opens folders, not zips.
2. VS Code: File > Open Folder > pick the `Elevate` folder (the one containing package.json).
3. Terminal > New Terminal, then run:

       npm install
       npm run check

4. Create your local settings file. Windows: `copy .env.example .env.local`. Mac/Linux: `cp .env.example .env.local`.
   Add a key from aistudio.google.com after `GEMINI_API_KEY=` (optional).
5. `npm run dev`, then open http://localhost:3000. Stop with Ctrl+C.

## Fill in your details
Edit `content/shops/elevate-menswear.json`: UPI ID, Google Place ID, WhatsApp and Facebook links.
Until then, payment buttons are disabled and missing links are hidden.

## Before going live
    npm run build
    npm audit
    npm run start
Deploy to Vercel, add GEMINI_API_KEY as a secret, then run `npm run qr -- https://your-domain` and print `public/qr/master.svg`.
Commit `package-lock.json` to Git.

## Test on real phones
Pay Rs 1 with each app button. App-specific links can fail on some phones, especially iPhone; "Any UPI app" and the QR are the backups.

## Problems
- `npm` not recognised: reinstall Node.js and restart VS Code.
- PowerShell blocks npm: use `npm.cmd`, or choose Command Prompt as the terminal.
- Port 3000 busy: `npm run dev -- -p 3001`
