import { useEffect, useRef, useState } from "react";
import { CheckPage } from "./pages/CheckPage";
import { TablePage } from "./pages/TablePage";
import { MethodPage } from "./pages/MethodPage";
import { CHECKED } from "./engine/sources";
import { Logo } from "./components/Logo";

type Route = "check" | "table" | "method";
type Theme = "system" | "light" | "dark";

const ROUTES: { id: Route; href: string; label: string; short: string; title: string }[] = [
  { id: "check", href: "#/", label: "Eligibility check", short: "Check", title: "Notenbrücke | Class XII marks to German grade" },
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

  return (
    <>
      <button className="skip" onClick={() => mainRef.current?.focus()}>Skip to content</button>
      <header className="topbar no-print">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <Logo />
            <span className="brand-name">Notenbrücke</span>
          </a>
          <nav aria-label="Main">
            {ROUTES.map((r) => (
              <a key={r.id} href={r.href} aria-current={route === r.id ? "page" : undefined}>
                <span className="label-long">{r.label}</span>
                <span className="label-short" aria-hidden="true">{r.short}</span>
              </a>
            ))}
          </nav>
          <button
            className="ghost theme-toggle"
            onClick={() => setTheme(NEXT_THEME[theme])}
            aria-label={`Colour theme: ${THEME_LABEL[theme]}. Switch to ${THEME_LABEL[NEXT_THEME[theme]]}`}
          >
            Theme: {THEME_LABEL[theme]}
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
            Guidance, not an admission decision. APS India verifies documents and each university decides admission.
            Rules last checked {CHECKED}. <a href="#/method">See the method and sources.</a>
          </p>
        </div>
      </footer>
    </>
  );
}
