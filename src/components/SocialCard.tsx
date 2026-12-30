"use client";
import { useState } from "react";
import { QrModal } from "./QrModal";

export function SocialCard({ label, href, url }: { label: string; href: string; url: string }) {
  const [qr, setQr] = useState(false);
  return (
    <div className="row">
      <a className="btn" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
      <button className="btn" aria-label={`QR code for ${label}`} onClick={() => setQr(true)}>QR</button>
      {qr && <QrModal value={url} title={label} onClose={() => setQr(false)} />}
    </div>
  );
}
