"use client";

import { useEffect } from "react";

export function VisitPing() {
  useEffect(() => {
    // Use a ref-free one-shot call; ignore errors silently
    fetch("/api/review/visit", { method: "POST", keepalive: true }).catch(() => {});
  }, []);
  return null;
}