# ELEVATE Mens Wear QR Hub

A mobile-first Next.js hub for UPI payments, review drafting, and social destinations.

## Setup

1. Copy `.env.example` to `.env.local` and set server secrets.
2. Edit `content/shops/elevate-menswear.json` with the VPA and destination URLs.
3. Install dependencies: `npm install`
4. Run: `npm run dev`

Open `http://localhost:3000/s/elevate-menswear`.

## Notes

- Review drafts are manually copied and submitted; no review is posted automatically.
- The Google link appears for every rating.
- UPI links do not provide verified payment confirmation.
- The review API falls back to local templates if Gemini is unavailable.
