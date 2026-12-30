import { ComponentType, useEffect, useRef, useState } from "react";
import { CheckPage } from "./pages/CheckPage";
import { Logo } from "./components/Logo";
import { useSlidingFill } from "./hooks/useSlidingFill";
import { sharedCode } from "./share";

type Route = "check" | "table" | "method";
type Theme = "system" | "light" | "dark";

const ROUTES: { id: Route; href: string; label: string; short: string; title: string }[] = [
  { id: "check", href: "#/", label: "Eligibility check", short: "Check", title: "Notenbrücke | Class XII marks to a Bachelor's in Europe" },
  { id: "table", href: "#/table", label: "Conversion table", short: "Table", title: "Conversion table | Notenbrücke" },
  { id: "method", href: "#/method", label: "Method and sources", short: "Method", title: "Method and sources | Notenbrücke" },
];

/** The check opens at once; the other two pages are fetched while the browser is idle. */
const LOAD: Record<Route, () => Promise<ComponentType>> = {
  check: async () => CheckPage,
  table: async () => (await import("./pages/TablePage")).TablePage,
  method: async () => (await import("./pages/MethodPage")).MethodPage,
};

const THEME_KEY = "notenbruecke:theme";
const NEXT_THEME: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
const THEME_LABEL: Record<Theme, string> = { system: "Auto", light: "Light", dark: "Dark" };
function parseRoute(): Route {
  const h = window.location.hash.replace(/^#\/?/, "");
  return h === "table" || h === "method" ? h : "check";
}

function loadTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}

export function Shell() {
  const [{ route, Page }, setView] = useState<{ route: Route; Page: ComponentType | null }>(() => {
    const first = parseRoute();
    return { route: first, Page: first === "check" ? CheckPage : null };
  });
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const mainRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useSlidingFill(navRef, fillRef, 'a[aria-current="page"]', route);

  useEffect(() => {
    let current = true;
    const open = async (animate: boolean) => {
      const next = parseRoute();
      let Page: ComponentType;
      try {
        Page = await LOAD[next]();
      } catch {
        // After a new release the old page files are gone; a reload fetches the current ones.
        if (animate && navigator.onLine) window.location.reload();
        return;
      }
      // Another link may have been pressed while this page was loading.
      if (!current || next !== parseRoute()) return;
      setView({ route: next, Page });
      if (animate) window.scrollTo(0, 0);
    };
    if (parseRoute() !== "check") open(false);
    const onHash = () => {
      // A share link pasted into an open tab only changes the hash; a reload reads it.
      if (sharedCode(window.location.hash, "")) window.location.reload();
      else open(true);
    };
    window.addEventListener("hashchange", onHash);
    const idle = window.setTimeout(() => { LOAD.table(); LOAD.method(); }, 2500);
    return () => { current = false; window.removeEventListener("hashchange", onHash); window.clearTimeout(idle); };
  }, []);

  useEffect(() => {
    document.title = ROUTES.find((r) => r.id === route)!.title;
  }, [route]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* preference stays for this visit only */ }
  }, [theme]);

  // On phones the bottom bar hides while scrolling down and comes back on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const nav = navRef.current;
        const y = window.scrollY;
        if (!nav || Math.abs(y - last) < 6) return;
        const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
        if (y > last && y > 120 && !atBottom && !nav.contains(document.activeElement)) nav.dataset.hidden = "";
        else delete nav.dataset.hidden;
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <>
      <button className="skip" onClick={() => mainRef.current?.focus()}>Skip to content</button>
      <header className="topbar no-print">
        <div className="topbar-inner">
          <a className="brand glass" href="#/">
            <Logo />
            <span className="brand-name">Notenbrücke</span>
          </a>
          <nav aria-label="Main" ref={navRef} className="glass">
            <span className="fill" ref={fillRef} aria-hidden="true" />
            {ROUTES.map((r) => (
              <a key={r.id} href={r.href} aria-current={route === r.id ? "page" : undefined}>
                <span className="label-long">{r.label}</span>
                <span className="label-short" aria-hidden="true">{r.short}</span>
              </a>
            ))}
          </nav>
          <button
            className="glass theme-toggle"
            onClick={() => setTheme(NEXT_THEME[theme])}
            aria-label={`Colour theme: ${THEME_LABEL[theme]}. Switch to ${THEME_LABEL[NEXT_THEME[theme]]}`}
          >
            {THEME_LABEL[theme]}
          </button>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        {Page && <Page />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p>
            Guidance, not an admission decision. Each university decides admission, and in Germany APS India verifies documents first.
            <a href="#/method">See the method, the sources and when each country was last checked.</a>{" "}
            Run an agency? <a href="/agencies">Put this check on your website.</a>
          </p>
        </div>
      </footer>
    </>
  );
}
