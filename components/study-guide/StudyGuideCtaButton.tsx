const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.futurecitizen.co.uk";

// Brand blue and the hover treatment match the shadcn button in the app and
// marketing zones (bg-primary / hover:bg-primary/90), so the CTA reads as the
// same button across all three. So do its heights and corners: 44px below
// 1024px, where it is tapped, and on any touch screen, 36px from 1024 up with a mouse (futurecitizen-app,
// docs/design.md section 3). font-medium and the plain `shadow` are the other
// zones' too.
export function StudyGuideCtaButton() {
  return (
    <a
      href={`${SITE_URL}/practice`}
      className="group inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 lg:h-9 lg:pointer-coarse:h-11"
    >
      <span>Start practice</span>
    </a>
  );
}
