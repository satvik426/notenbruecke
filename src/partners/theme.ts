/** Turns one brand colour into the few tokens the interface needs, keeping text readable (WCAG AA). */

type Rgb = [number, number, number];

const parse = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const toHex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

function luminance(c: Rgb): number {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(parse(a)), luminance(parse(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Darkens a colour step by step until it stands out enough from the background. */
function darkenUntil(hex: string, against: string, ratio: number): string {
  let c = parse(hex);
  while (contrast(toHex(c), against) < ratio) c = c.map((v) => v * 0.94) as Rgb;
  return toHex(c);
}

/** The darkest light surface text sits on in the embed (--raised). */
const PAPER = "#f1f2f4";

export function brandTokens(accent: string): Record<string, string> {
  const text = darkenUntil(accent, PAPER, 4.5);
  const fill = darkenUntil(accent, PAPER, 3);
  const [r, g, b] = parse(text);
  return {
    "--accent": text,
    "--accent-wash": `rgba(${r}, ${g}, ${b}, 0.1)`,
    "--primary-bg": fill,
    "--glass-thumb": fill,
    "--primary-ink": contrast("#ffffff", fill) >= 4.5 ? "#ffffff" : contrast("#000000", fill) >= 4.5 ? "#000000" : "#ffffff",
  };
}
