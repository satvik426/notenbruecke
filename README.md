<div align="center">

<img src="docs/logo.svg" width="72" height="72" alt="">

# Notenbrücke

Indian Class XII marks to the German grade, and the route to a Bachelor's in Germany and ten more European countries.

[**Open the app**](https://notenbruecke.satwiks409.workers.dev/) &nbsp; | &nbsp; [Conversion table](https://notenbruecke.satwiks409.workers.dev/#/table) &nbsp; | &nbsp; [Method and sources](https://notenbruecke.satwiks409.workers.dev/#/method)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.png">
  <img src="docs/screenshots/overview-light.png" width="100%" alt="Notenbrücke on desktop and phone, converting a CBSE result of 84.60% to German grade 1,6">
</picture>

</div>

## Overview

German universities read Indian marks through the modified Bavarian formula, and from Winter Semester 2026/27 APS India requires at least 70% of the overall Class XII marks for the Studienkolleg route. Notenbrücke applies both rules to a NIOS, CBSE, ISC or state board marksheet and shows its working, so students, parents and counsellors can check every number against the source before paying the non-refundable APS fee.

## Features

| Feature | What you get |
| --- | --- |
| **Grade conversion** | Subject marks or an overall percentage, truncated to one decimal as KMK requires, with the unrounded value shown |
| **Entry routes** | Studienkolleg, one year of a Bachelor's in India, and JEE Advanced, each with a verdict and the reason |
| **Grade milestones** | The percentage and the exact number of extra marks needed for the APS minimum and for grades 2,5 to 1,0 |
| **University verdicts** | 26 universities, each matched to a Studienkolleg that teaches the right course, searchable by name or city |
| **Document checklist** | What to collect for APS and for the Studienkolleg or university, with progress saved in your browser |
| **Ireland** | Your marks against the published minimum at eight universities, a foundation route from 50%, and the English proof each one takes |
| **Netherlands** | The Dutch level of your certificate under Nuffic's separate rules for CBSE, ISC, NIOS and state boards |
| **France** | French or English-taught entry, the Campus France steps, fee and deadline |
| **Poland** | The NAWA statement, entrance exam and closed list of B2 certificates that apply since July 2025 |
| **Austria** | The 70% and 50% rules, the competence check in India and the German level |
| **Hungary** | Accepted boards (NIOS included), the Stipendium Hungaricum scholarship and entrance exams |
| **Sweden** | Eligibility, whether your board's English paper replaces IELTS, and the national application dates |
| **Finland** | Three ways in: the joint entrance exam, Class XII marks or the SAT |
| **Lithuania and Italy** | Each subject against Lithuania's 60% entry-subject minimum, English and Italian language checks, the steps from apostille to Universitaly and the visa, and each country's documents |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/results.png" alt="Marksheet inputs beside the next steps and route verdicts"></td>
    <td width="50%"><img src="docs/screenshots/table.png" alt="Conversion table with a single-percentage converter"></td>
  </tr>
  <tr>
    <td align="center">Eligibility check</td>
    <td align="center">Conversion table</td>
  </tr>
</table>

## How the grade is calculated

```
x = 1 + 3 × (Nmax − Nd) / (Nmax − Nmin)
```

`Nmax` is the best possible percentage, `Nd` the student's percentage and `Nmin` the pass mark. The result is cut to one decimal, never rounded.

A CBSE student with 423 of 500 marks has 84.60%. With a 33% pass mark the formula gives 1.6896, which is recorded as **1,6**. Rounding would have given 1,7.

## Rules and sources

| Rule | Source | Code |
| --- | --- | --- |
| Bavarian formula, truncated to one decimal | KMK resolution of 15.03.1991 / 18.11.2004, §4(4) | [`bavarian.ts`](src/engine/bavarian.ts) |
| Pass mark 33% unless the marksheet states otherwise (ISC 35%) | anabin note for India | [`boards.ts`](src/engine/boards.ts) |
| 70% of overall Class XII marks for the Studienkolleg and one-year routes | APS India notice, 23 February 2026 | [`eligibility.ts`](src/engine/eligibility.ts) |
| JEE Advanced opens technical programmes directly; 70% rule unconfirmed | DAAD India, APS JEE leaflet | [`eligibility.ts`](src/engine/eligibility.ts) |
| Studienkolleg locations and courses | studienkollegs.de register | [`universities.ts`](src/engine/universities.ts) |
| Lithuania: 60% per entry subject, English B2, apostilled Class XII | SKVC, KTU, VILNIUS TECH | [`abroad.ts`](src/engine/abroad.ts) |
| Ireland: minimums from 65% to 80%, set by each university | India pages of Galway, Limerick, Maynooth, TU Dublin, UCD, UCC, DCU and Trinity | [`ireland.ts`](src/engine/ireland.ts) |
| Netherlands: HAVO with five passes; VWO with A1 to B1 (CBSE), 75% (ISC) or A to C (NIOS) in five subjects | Nuffic, Maastricht, Radboud, TU Delft | [`netherlands.ts`](src/engine/netherlands.ts) |
| France: Études en France platform, admission request, French B2 or English-taught | Campus France India, French ministry | [`france.ts`](src/engine/france.ts) |
| Poland: NAWA statement, entrance exam, B2 certificate from the official list | NAWA, Journal of Laws 2025 item 1045 | [`poland.ts`](src/engine/poland.ts) |
| Austria: 70% overall, 50% per subject at Graz, competence check | University of Vienna, University of Graz, TU Graz | [`austria.ts`](src/engine/austria.ts) |
| Hungary: five academic subjects with mathematics; scholarship from 60% | University of Pécs, Stipendium Hungaricum, UGC | [`hungary.ts`](src/engine/hungary.ts) |
| Sweden: pass in mathematics; CBSE and ISC English counts | Universityadmissions.se, UHR | [`sweden.ts`](src/engine/sweden.ts) |
| Finland: joint exam, or 60% (CBSE, ISC) and 80% (state boards) at Turku UAS | Studyinfo, UASinfo, Turku UAS, Arcada | [`finland.ts`](src/engine/finland.ts) |
| Italy: 12 years of schooling, DoV or CIMEA, B2 language, Universitaly | MUR procedures 2026/27 and 2027/28, CIMEA | [`abroad.ts`](src/engine/abroad.ts) |

All rules live in [`src/engine/`](src/engine) as plain TypeScript, separate from the interface and covered by tests. [`assess.ts`](src/engine/assess.ts) turns the form into every result in one pure pass, so the components only render. When a rule changes, update the engine and that country's date in [`sources.ts`](src/engine/sources.ts), then run `npm test`.

## For agencies

An agency can put the check on its own website with its name, logo and colour. When a student asks for help, their contact details and result go straight to the agency's sheet or CRM. [See the live preview](https://notenbruecke.satwiks409.workers.dev/agencies), or read [how to add an agency](docs/agencies/setup.md).

## Privacy

On this site everything runs in the browser. There is no account or analytics, and marks never leave the device. A share link carries them after the `#`, a part of the address that browsers do not send to any server, and opening one never replaces the visitor's own saved marks. In an agency's embed, details are sent only when the student fills in the contact form, agrees and presses send. They pass through a Cloudflare Worker to that agency, and no copy is stored. The main site loads its headline font from Google Fonts; the embed loads nothing from anyone else.

## Security

- **Browser rules.** A strict Content Security Policy with Trusted Types: only the site's own scripts run, and no script may turn text into HTML or code. Framing is refused, except the agency embed on that agency's domains.
- **Input.** Saved and shared state is rebuilt from validated fields only. The Worker works every result out again from the marks and never trusts a grade sent by the browser.
- **Contact form.** Same-origin only, 20 kB at most, rate limited per network, per form and per agency. Spreadsheet formulas and links outside the agency's own site are removed. Personal data is never logged.
- **Build chain.** Actions are pinned to a commit, dependencies are locked, audited and signature-checked, updates wait a week, and type check and tests must pass before anything is built.

Found a problem? See [`security.txt`](public/.well-known/security.txt).

## Development

Requires Node 20 or newer.

```
npm install
npm run dev     # local server on http://localhost:5173
npm test        # rules engine tests
npm run build   # production build in dist/
```

Built with React, TypeScript and Vite. Every push to `main` is checked by GitHub Actions and deployed to Cloudflare Workers ([`wrangler.jsonc`](wrangler.jsonc)). The old GitHub Pages address forwards to the new one.

---

<sub>Notenbrücke is guidance, not an admission decision. APS verifies documents and each university decides on admission.</sub>
