export type UpiApp = "gpay" | "phonepe" | "paytm" | "whatsapp" | "bhim" | "any";

export interface UpiUriParams {
  vpa: string;
  payeeName: string;
  amount?: number | null;
  note?: string;
  /** Unique per-order transaction reference, sent as `tr`. Required for merchant flows. */
  reference?: string;
  /** Merchant Category Code, sent as `mc`. Use 5999 for apparel / clothing. */
  mc?: string;
}

/**
 * Build a UPI payment URI (`upi://pay?...`).
 *
 * Parameter format follows the NPCI UPI Linking Spec:
 *   pa  — payee VPA (e.g. elevate@ybl)
 *   pn  — payee name
 *   am  — amount, two decimals
 *   cu  — currency, always INR
 *   tn  — transaction note (shown to the payer)
 *   tr  — transaction reference (unique per order, merchant flows)
 *   mc  — merchant category code
 */
export function buildUpiUri(p: UpiUriParams): string {
  const q: string[] = [
    // `@` is left literal in VPA for maximum compatibility across UPI apps
    `pa=${encodeURIComponent(p.vpa).replace("%40", "@")}`,
    `pn=${encodeURIComponent(p.payeeName)}`,
    "cu=INR",
  ];

  if (p.amount && p.amount > 0) {
    q.push(`am=${p.amount.toFixed(2)}`);
  }
  if (p.note) {
    q.push(`tn=${encodeURIComponent(p.note.slice(0, 50))}`);
  }
  if (p.reference) {
    q.push(`tr=${encodeURIComponent(p.reference.slice(0, 35))}`);
  }
  if (p.mc) {
    q.push(`mc=${encodeURIComponent(p.mc)}`);
  }

  return `upi://pay?${q.join("&")}`;
}

/**
 * Detect iOS on the client. Returns false on the server (no navigator).
 * Safe to call from both environments.
 */
function isIOSClient(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

/**
 * App-specific URL scheme prefixes.
 *
 * Android uses `tez://` for Google Pay; iOS uses `gpay://`. Using the wrong
 * one causes the deep link to silently fail on that platform.
 */
const PREFIX_ANDROID: Record<UpiApp, string> = {
  gpay: "tez://upi/pay",
  phonepe: "phonepe://pay",
  paytm: "paytmmp://pay",
  whatsapp: "whatsapp://pay",
  bhim: "bhim://pay",
  any: "upi://pay",
};

const PREFIX_IOS: Record<UpiApp, string> = {
  gpay: "gpay://upi/pay",
  phonepe: "phonepe://pay",
  paytm: "paytmmp://upi/pay", // iOS Paytm uses paytmmp://upi/pay
  whatsapp: "whatsapp://pay",
  bhim: "bhim://pay",
  any: "upi://pay",
};

/**
 * Build an app-specific deep link from an existing UPI URI.
 * Picks the iOS or Android prefix based on the current environment.
 */
export function appScheme(app: UpiApp, upiUri: string): string {
  const query = upiUri.split("?")[1] ?? "";
  const prefix = isIOSClient() ? PREFIX_IOS[app] : PREFIX_ANDROID[app];
  return `${prefix}?${query}`;
}

/**
 * @deprecated Use `appScheme` or `launchAppWithFallback` from
 * `@/lib/app-launcher`. Kept for backwards compatibility with any code
 * that still imports it.
 */
export const appDeepLink = (app: UpiApp, uri: string): string =>
  appScheme(app, uri);