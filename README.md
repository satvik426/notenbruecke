# Notenbrücke

**Live:** https://satvik426.github.io/notenbruecke/

Converts Indian Class XII marks (NIOS, CBSE, ISC, state boards) to the German grade with the modified Bavarian formula, then checks which APS entry routes are open, lists the documents to collect, and gives a verdict for 26 German universities.

```
npm install
npm run dev      # http://localhost:5173
npm test         # rules engine tests
npm run build
```

## How the rules work

| Rule | Source | Code |
| --- | --- | --- |
| `x = 1 + 3 (Nmax - Nd) / (Nmax - Nmin)`, one decimal, truncated not rounded | KMK resolution 15.03.1991 / 18.11.2004, §4(4) | `src/engine/bavarian.ts` |
| Default pass mark 33% unless the marksheet says otherwise | anabin note for India | `src/engine/boards.ts` |
| 70% of max overall Class XII marks for Studienkolleg and one-year routes, from WS 2026/27 | APS India notice, 23 Feb 2026 | `src/engine/eligibility.ts` |
| JEE Advanced opens technical programmes directly (70% applicability unconfirmed) | DAAD India, APS JEE leaflet | `src/engine/eligibility.ts` |
| Studienkolleg locations and courses | studienkollegs.de register | `src/engine/universities.ts` |

All rules sit in `src/engine/` as plain TypeScript with no UI dependencies. When APS or anabin change something, edit the engine, update `CHECKED` in `sources.ts`, and run `npm test`.

Guidance only: APS verifies documents and each university decides admission.

## Security

The site is static and runs entirely in the browser: no server, no accounts, no analytics. Marks never leave the device unless you copy a share link.

- Content Security Policy allows only the site's own files and Google Fonts (`vite.config.ts`).
- Saved progress and shared links are rebuilt field by field from untrusted input (`src/savedState.ts`).
- The deploy workflow pins actions to commit SHAs, skips package install scripts, audits dependencies and runs the tests before publishing. Dependabot proposes updates weekly.
