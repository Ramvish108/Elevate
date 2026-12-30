export interface VCardData {
  name: string;
  org?: string;
  title?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  website?: string;
  instagram?: string;
}

/**
 * Generate a vCard 3.0 string. vCard 3.0 is the most widely supported
 * format across iOS Contacts, Android, Outlook, and Gmail.
 */
export function buildVCard(data: VCardData): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(data.name)}`,
  ];

  if (data.org) lines.push(`ORG:${escapeVCard(data.org)}`);
  if (data.title) lines.push(`TITLE:${escapeVCard(data.title)}`);

  if (data.phone) {
    lines.push(`TEL;TYPE=CELL:${escapeVCard(data.phone)}`);
  }
  if (data.whatsapp) {
    lines.push(`TEL;TYPE=WORK:${escapeVCard(data.whatsapp)}`);
  }
  if (data.email) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCard(data.email)}`);
  }
  if (data.address) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCard(data.address)};;;;`);
  }
  if (data.website) {
    lines.push(`URL:${escapeVCard(data.website)}`);
  }
  if (data.instagram) {
    lines.push(`X-SOCIALPROFILE;TYPE=instagram:${escapeVCard(data.instagram)}`);
  }

  lines.push("END:VCARD");
  return lines.join("\r\n");
}

function escapeVCard(value: string): string {
  // vCard spec requires escaping commas, semicolons, and newlines
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}