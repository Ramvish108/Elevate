import QRCode from "qrcode";
const site = process.argv[2];
if (!site?.startsWith("https://")) { console.error("Usage: npm run qr -- https://your-domain"); process.exit(1); }
const url = `${site.replace(/\/$/, "")}/s/elevate-menswear`;
await QRCode.toFile("public/qr/master.svg", url, { type: "svg", errorCorrectionLevel: "H", margin: 4, width: 2048 });
console.log("public/qr/master.svg ->", url);
