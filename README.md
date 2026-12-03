# Notenbrücke

Turns an Indian Class XII marksheet into a German grade, then tells you which routes to a German Bachelor's are open to you under the 2026 APS rules.

**[Open the app](https://satvik426.github.io/notenbruecke/)** &nbsp;|&nbsp; [Conversion table](https://satvik426.github.io/notenbruecke/#/table) &nbsp;|&nbsp; [Method and sources](https://satvik426.github.io/notenbruecke/#/method)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-dark.png">
  <img src="docs/screenshots/hero-light.png" alt="Notenbrücke showing a CBSE marksheet of 84.60% converted to German grade 1,6 on two aligned scales, with the 70% APS minimum marked">
</picture>

## Why this exists

German universities read Indian marks through the modified Bavarian formula. Most converters online round the result, ignore the pass mark printed on the marksheet, or predate the APS India notice of February 2026, which sets a 70% Class XII minimum for the Studienkolleg route from Winter Semester 2026/27.

Getting any of those wrong costs real money: the APS fee is 18,000 INR and is not refunded. Notenbrücke follows the published rules exactly and shows its working, so a student, parent or counsellor can check every number against the source.

## What it does

- **Converts the grade.** Enter subject marks or an overall percentage for NIOS, CBSE, ISC or a state board. The grade is truncated to one decimal as KMK requires, and the page shows the unrounded value next to it.
- **Checks the entry routes.** Studienkolleg, one year of a Bachelor's in India, and JEE Advanced, each marked open, open with a condition, or not open yet, with the reason.
- **Gives a verdict for 26 universities.** Each one is matched to a Studienkolleg that teaches the right course (T, M, W, G or S) for your subject area.
- **Lists the documents.** A checklist for APS and for the Studienkolleg or university stage, with progress saved in your browser.
- **Writes a starting paragraph for your SOP** based on your board, grade and route.

<p>
  <img src="docs/screenshots/check-results.png" width="66%" alt="The eligibility check with marksheet inputs on the left, next steps and route verdicts on the right">
  <img src="docs/screenshots/mobile.png" width="31%" alt="The same result on a phone">
</p>

## A worked example

A CBSE student scores 78, 88, 84, 81 and 92 out of 100. That is 423 of 500, or 84.60%. With a pass mark of 33%:

```
x = 1 + 3 × (100 − 84.60) / (100 − 33) = 1.6896…
```

Rounded, that would be 1,7. The KMK rules truncate instead, so the grade is **1,6**. The [conversion table](https://satvik426.github.io/notenbruecke/#/table) lists the percentage range for every grade from 1,0 to 4,0.

<img src="docs/screenshots/table.png" alt="Conversion table with a single-percentage converter and the range for each German grade">

## Where the rules come from

| Rule | Source | Code |
| --- | --- | --- |
| `x = 1 + 3 (Nmax − Nd) / (Nmax − Nmin)`, truncated to one decimal | KMK resolution of 15.03.1991 / 18.11.2004, §4(4) | [`bavarian.ts`](src/engine/bavarian.ts) |
| Pass mark 33% unless the marksheet says otherwise (ISC 35%) | anabin note for India | [`boards.ts`](src/engine/boards.ts) |
| 70% of the maximum overall Class XII marks for the Studienkolleg and one-year routes, from WS 2026/27 | APS India notice, 23 February 2026 | [`eligibility.ts`](src/engine/eligibility.ts) |
| JEE Advanced opens technical programmes directly; whether the 70% rule also applies is not yet confirmed | DAAD India, APS JEE leaflet | [`eligibility.ts`](src/engine/eligibility.ts) |
| Studienkolleg locations and courses | studienkollegs.de register | [`universities.ts`](src/engine/universities.ts) |

The rules live in [`src/engine/`](src/engine) as plain TypeScript with no UI code, and are covered by tests. When APS or anabin change something, edit the engine, update `CHECKED` in [`sources.ts`](src/engine/sources.ts), and run `npm test`.

This is guidance, not a decision. APS verifies your documents and each university decides on admission.

## Privacy and security

The site is static and runs entirely in your browser. There is no server, no account and no analytics, and your marks never leave the device unless you copy a share link yourself.

- A Content Security Policy allows only the site's own files and Google Fonts ([`vite.config.ts`](vite.config.ts)).
- Saved progress and shared links are rebuilt field by field from untrusted input, so a crafted link can only produce a state the form could have produced ([`savedState.ts`](src/savedState.ts)).
- The deploy workflow pins every action to a commit SHA, skips package install scripts, audits dependencies and runs the tests before publishing. Dependabot proposes updates weekly.

## Running it locally

Needs Node 20 or newer.

```
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Built with React, TypeScript and Vite. Pushing to `main` deploys to GitHub Pages.
