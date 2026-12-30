import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CheckPage } from "./pages/CheckPage";
import { TablePage } from "./pages/TablePage";
import { MethodPage } from "./pages/MethodPage";
import { CHECKED } from "./engine/sources";
import { Logo } from "./components/Logo";

type Route = "check" | "table" | "method";
type Theme = "system" | "light" | "dark";

const ROUTES: { id: Route; href: string; label: string; short: string; title: string }[] = [
  { id: "check", href: "#/", label: "Eligibility check", short: "Check", title: "Notenbrücke | Class XII marks to Germany, Lithuania and Italy" },
  { id: "table", href: "#/table", label: "Conversion table", short: "Table", title: "Conversion table | Notenbrücke" },
  { id: "method", href: "#/method", label: "Method and sources", short: "Method", title: "Method and sources | Notenbrücke" },
];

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
  const [route, setRoute] = useState<Route>(parseRoute);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const mainRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // The glass highlight slides to the current page; it is sized from the link itself.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const place = () => {
      const a = nav?.querySelector<HTMLElement>('a[aria-current="page"]');
      if (!nav || !a) return;
      nav.style.setProperty("--pill-x", `${a.offsetLeft}px`);
      nav.style.setProperty("--pill-w", `${a.offsetWidth}px`);
      // The first placement jumps into position; only later changes slide.
      if (!nav.dataset.ready) requestAnimationFrame(() => { nav.dataset.ready = "1"; });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [route]);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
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
            <span className="nav-pill" aria-hidden="true" />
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
        <div className="view" key={route}>
          {route === "check" && <CheckPage />}
          {route === "table" && <TablePage />}
          {route === "method" && <MethodPage />}
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p>
            Guidance, not an admission decision. Each university decides admission, and in Germany APS India verifies documents first.
            Rules last checked {CHECKED}. <a href="#/method">See the method and sources.</a>{" "}
            Run an agency? <a href="/agencies">Put this check on your website.</a>
          </p>
        </div>
      </footer>
    </>
  );
}
