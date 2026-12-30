"use client";
import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

export function QrModal({ value, title, onClose }: { value: string; title: string; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  function download() {
    const a = document.createElement("a");
    a.href = ref.current!.toDataURL("image/png");
    a.download = "elevate-qr.png";
    a.click();
  }
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="modal">
        <h3>{title}</h3>
        <QRCodeCanvas ref={ref} value={value} size={660} level="H" marginSize={4} style={{ width: 220, height: 220 }} />
        <button className="btn dark" onClick={download}>Download QR</button>
        <button className="btn" autoFocus onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
