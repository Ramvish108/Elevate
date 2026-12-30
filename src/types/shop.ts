export interface ShopConfig {
  slug: string; name: string; tagline?: string; logo?: string;
  payment: { vpa: string; payeeName: string; fixedAmount?: number | null; note?: string };
  google: { reviewUrl: string };
  contact?: { phone?: string; whatsapp?: string; email?: string; address?: string };
  links: { whatsapp?: string; instagram?: string; facebook?: string; location?: string; website?: string };
}
export const isSet = (v?: string): v is string => !!v && !v.includes("YOUR_");
