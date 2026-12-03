/**
 * The Notenbrücke mark: an arc carrying a hollow point (the Indian marks) to a solid one
 * (the German grade). Colours come from the theme tokens, so it follows light and dark mode.
 */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect className="logo-tile" width="32" height="32" rx="8" />
      <path className="logo-line" d="M8 19C10 10 22 10 24 19" pathLength={1} fill="none" strokeWidth="2.6" strokeLinecap="round" />
      <circle className="logo-ring" cx="8" cy="19" r="2.6" strokeWidth="2" />
      <circle className="logo-dot" cx="24" cy="19" r="3.6" />
    </svg>
  );
}
