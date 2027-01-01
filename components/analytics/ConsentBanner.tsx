"use client";

import { useEffect, useRef, useState } from "react";
import {
  onCookieSettingsOpen,
  saveConsent,
  useConsent,
  type ConsentChoice,
} from "@/lib/analytics/consent";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.futurecitizen.co.uk").replace(
  /\/+$/,
  "",
);

/**
 * "Can we use analytics?" futurecitizen-app and the marketing app have their own
 * copy, in their own styles; the words and the saved answer are the same.
 *
 * Sticky at the foot of the page and last in its flow, so at the end of the
 * page it takes its own space and never covers the footer. It takes no focus
 * by itself and blocks nothing: ignoring it is a no.
 *
 * Both buttons share one class on purpose. Saying no has to be as easy as
 * saying yes, so neither may become the filled one.
 */
// Drawn 36px tall and only as wide as they need; the ::after keeps a 44px
// touch area.
const buttonClass =
  "relative h-9 min-w-24 after:absolute after:inset-x-0 after:-inset-y-[5px] cursor-pointer rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-neutral-600 dark:bg-neutral-800 dark:text-slate-100 dark:hover:bg-neutral-700 dark:focus-visible:outline-blue-400";

export function ConsentBanner() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(
    () =>
      onCookieSettingsOpen(() => {
        openerRef.current = document.activeElement as HTMLElement | null;
        setReopened(true);
      }),
    [],
  );
  // Only when asked for: the reader pressed "Cookie settings" and this is
  // somewhere else on the page.
  useEffect(() => {
    if (reopened) headingRef.current?.focus();
  }, [reopened]);

  if (consent !== null && !(reopened && consent !== "pending")) return null;

  const answer = (choice: ConsentChoice) => {
    saveConsent(choice);
    setReopened(false);
    openerRef.current?.focus();
    openerRef.current = null;
  };

  return (
    <section
      aria-labelledby="consent-heading"
      className="sticky bottom-0 z-40 border-t border-slate-200 bg-white pt-3 pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] text-slate-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-slate-100"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="text-sm">
          <h2
            id="consent-heading"
            ref={headingRef}
            tabIndex={-1}
            className="font-semibold outline-none"
          >
            Can we use analytics?
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            It helps us improve the site. It works the same if you say no.{" "}
            <a
              href={`${SITE_URL}/privacy`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-900 dark:text-slate-100 underline underline-offset-2"
            >
              Privacy policy
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          {consent ? (
            <p className="text-slate-600 dark:text-slate-300">
              Your choice now: {consent === "accepted" ? "analytics on" : "analytics off"}.
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className={buttonClass} onClick={() => answer("accepted")}>
            Accept
          </button>
          <button type="button" className={buttonClass} onClick={() => answer("declined")}>
            Decline
          </button>
        </div>
      </div>
    </section>
  );
}
