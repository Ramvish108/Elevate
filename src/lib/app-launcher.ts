// src/lib/app-launcher.ts

export type UpiApp = "gpay" | "phonepe" | "paytm" | "whatsapp" | "bhim" | "any";

export const APP_STORE_LINKS: Record<UpiApp, string> = {
  gpay: "https://play.google.com/store/apps/details?id=com.google.android.apps.nbu.paisa.user",
  phonepe: "https://play.google.com/store/apps/details?id=com.phonepe.app",
  paytm: "https://play.google.com/store/apps/details?id=net.one97.paytm",
  whatsapp: "https://play.google.com/store/apps/details?id=com.whatsapp",
  bhim: "https://play.google.com/store/apps/details?id=in.org.npci.upiapp",
  any: "",
};

export const IOS_STORE_LINKS: Record<UpiApp, string> = {
  gpay: "https://apps.apple.com/in/app/google-pay/id1176924392",
  phonepe: "https://apps.apple.com/in/app/phonepe/id1170055821",
  paytm: "https://apps.apple.com/in/app/paytm/id1086611786",
  whatsapp: "https://apps.apple.com/in/app/whatsapp-messenger/id310633997",
  bhim: "https://apps.apple.com/in/app/bhim/id1183047761",
  any: "",
};

export function appScheme(app: UpiApp, upiUri: string): string {
  const q = upiUri.split("?")[1] ?? "";
  const ios = isIOS();

  switch (app) {
    case "gpay":
      // iOS Google Pay uses gpay:// (tez is legacy Android)
      return ios ? `gpay://upi/pay?${q}` : `tez://upi/pay?${q}`;
    case "phonepe":
      return `phonepe://pay?${q}`;
    case "paytm":
      return `paytmmp://upi/pay?${q}`;
    case "whatsapp":
      // WhatsApp Pay deep link is unreliable on iOS; still try, but UI should prefer QR
      return `whatsapp://pay?${q}`;
    case "bhim":
      return `bhim://pay?${q}`;
    default:
      return upiUri;
  }
}

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function isAndroid(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/.test(navigator.userAgent);
}

export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|Twitter|TikTok|Snapchat|MicroMessenger|; wv\)/i.test(
    navigator.userAgent
  );
}

/**
 * Attempt to open a UPI app. If the app is not installed, redirect to the
 * Play Store (Android) or App Store (iOS) after 1.5 seconds.
 *
 * Returns a promise that resolves with "opened" | "fallback" | "cancelled".
 */
export function launchAppWithFallback(
  app: UpiApp,
  upiUri: string,
  opts: { timeoutMs?: number } = {}
): Promise<"opened" | "fallback" | "cancelled"> {
  const timeoutMs = opts.timeoutMs ?? 1500;

  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve("cancelled");
      return;
    }

    // If "any", just use the generic UPI chooser — no store fallback
    if (app === "any") {
      window.location.href = upiUri;
      resolve("opened");
      return;
    }

    const scheme = appScheme(app, upiUri);
    let settled = false;

    const storeLink = isIOS() ? IOS_STORE_LINKS[app] : APP_STORE_LINKS[app];

    const onVisibility = () => {
      if (document.hidden && !settled) {
        settled = true;
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("blur", onBlur);
        resolve("opened");
      }
    };

    const onBlur = () => {
      if (!settled) {
        settled = true;
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("blur", onBlur);
        resolve("opened");
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);

    // Trigger the deep link
    window.location.href = scheme;

    setTimeout(() => {
      if (settled) return;
      settled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);

      // App did not open → send to store
      if (storeLink) {
        window.location.href = storeLink;
        resolve("fallback");
      } else {
        resolve("cancelled");
      }
    }, timeoutMs);
  });
}