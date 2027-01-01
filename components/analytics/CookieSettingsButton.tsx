"use client";

import { openCookieSettings } from "@/lib/analytics/consent";

/** Reopens the analytics question, so an answer is as easy to change as to give. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={`cursor-pointer ${className ?? ""}`}>
      Cookie settings
    </button>
  );
}
