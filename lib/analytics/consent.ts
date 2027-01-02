"use client";

import { useSyncExternalStore } from "react";
import { ASK_FIRST } from "@/lib/analytics/askFirst";
import { isAnalyticsHost } from "@/lib/analytics/hosts";

/**
 * The reader's answer to "Can we use analytics?", for the whole site.
 *
 * www.futurecitizen.co.uk is three apps on one origin (this file is in all
 * three: futurecitizen-app, futurecitizen-marketing, futurecitizen-study-guide),
 * so they share one localStorage and the question is asked once. KEEP THE
 * THREE COPIES IDENTICAL: an app that read the answer differently would go on
 * measuring someone who said no on another page.
 *
 * Nothing optional runs until the answer is "accepted". While ASK_FIRST is
 * false (askFirst.ts) the question is not asked: no answer then counts as
 * "accepted", and a no stays a no, however old and whatever was asked.
 *
 * - `v` is what was asked. Raise CONSENT_VERSION, in all three, when the
 *   question covers something new (session recordings, say): a yes to the old
 *   question is not a yes to the new one, so everyone is asked again.
 *   1: Google Analytics. 2 (January 2027): also PostHog, with recordings.
 * - `at` is when. After MAX_AGE_MS the question is asked again.
 */
export const CONSENT_KEY = "lifeuk:analyticsConsent";
export const CONSENT_VERSION = 2;
const MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export type ConsentChoice = "accepted" | "declined";
/** `null`: not answered. `"pending"`: a server render, where nobody knows yet. */
export type ConsentState = ConsentChoice | null | "pending";

const CHANGE_EVENT = "lifeuk:consent-change";
const OPEN_EVENT = "lifeuk:cookie-settings";

// Kept on the device only so analytics can read it, so it goes with a no.
const ANALYTICS_ONLY_KEYS = ["lifeuk:analyticsUser", "lifeuk:visitDays"];

// The answer on this page where storage is refused, so the banner still goes.
let unsaved: ConsentChoice | null = null;

export function readConsent(): ConsentChoice | null {
  const answer = readAnswer();
  return ASK_FIRST ? answer : (answer ?? "accepted");
}

function readAnswer(): ConsentChoice | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return unsaved;
    const saved = JSON.parse(raw) as { v?: unknown; choice?: unknown; at?: unknown } | null;
    if (!ASK_FIRST && saved?.choice === "declined") return "declined";
    if (saved?.v !== CONSENT_VERSION || typeof saved.at !== "number") return null;
    if (Date.now() - saved.at > MAX_AGE_MS) return null;
    return saved.choice === "accepted" || saved.choice === "declined" ? saved.choice : null;
  } catch {
    return unsaved;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readConsent() === "accepted";
}

/**
 * Adds the answer to the day's totals of yes and no, kept by the app
 * (futurecitizen-app, app/api/answer-count/consent). Sent for a no as well, so
 * it carries the answer and nothing else: no cookie, account or id.
 */
function countAnswer(choice: ConsentChoice, before: ConsentChoice | null): void {
  if (choice === before || !isAnalyticsHost(window.location.hostname)) return;
  try {
    void fetch("/api/answer-count/consent", {
      method: "POST",
      keepalive: true,
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: before ? `changed-to-${choice}` : choice }),
    }).catch(() => undefined);
  } catch {
    // Refused: the count is one low.
  }
}

export function saveConsent(choice: ConsentChoice): void {
  countAnswer(choice, readConsent());
  unsaved = choice;
  try {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ v: CONSENT_VERSION, choice, at: Date.now() }),
    );
  } catch {
    // Storage refused: the answer holds until this page is left.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  // "storage" is the other tabs, whichever of the three apps they are on.
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useConsent(): ConsentState {
  return useSyncExternalStore<ConsentState>(subscribe, readConsent, () => "pending");
}

/**
 * Makes an already loaded Google tag follow the answer. Unmounting the script
 * does not stop it, so Google's own off switch does, including for the events
 * it sends by itself. On a no, what analytics left on the device is removed.
 */
export function applyConsentToGoogle(measurementId: string, choice: ConsentChoice | null): void {
  (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] =
    choice !== "accepted";
  if (choice !== "declined") return;

  for (const key of ANALYTICS_ONLY_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Refused: nothing could have been saved either.
    }
  }
  // Google sets its cookies on the widest domain the browser allows, and a
  // cookie is only removed by naming the domain it was set on.
  const labels = window.location.hostname.split(".");
  const domains = labels.map((_, i) => `; domain=.${labels.slice(i).join(".")}`);
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", ...domains]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
}

/** Shows the banner again, so an answer can be changed (ConsentBanner listens). */
export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onCookieSettingsOpen(callback: () => void): () => void {
  window.addEventListener(OPEN_EVENT, callback);
  return () => window.removeEventListener(OPEN_EVENT, callback);
}
