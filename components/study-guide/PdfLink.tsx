import type { ReactNode } from "react";

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/**
 * A link to a PDF that opens in a new tab: a file icon before the words, a
 * new-tab arrow after them. The underline comes from app/nextra.css.
 *
 * The icons are Lucide's "file-text" and "external-link", drawn here because
 * this app has no icon package and needs only these two.
 */
export function PdfLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="whitespace-nowrap">
      <svg {...iconProps} className="mr-1 inline size-[1.1em] align-[-0.15em]">
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" />
      </svg>
      {children}
      <svg {...iconProps} className="ml-1 inline size-[0.9em] align-[-0.05em]">
        <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      </svg>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
