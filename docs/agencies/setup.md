# Adding an agency

Takes about ten minutes. You need the agency's name, website, brand colour, privacy policy link, contact email, the countries it covers, and a place for its enquiries.

## 1. Choose where enquiries go

Any address that accepts a JSON `POST` works: a webhook from Zapier, Make, n8n or the agency's CRM, or a free Google Sheet.

For a Google Sheet, the agency opens a new sheet, chooses **Extensions > Apps Script**, pastes [`google-sheet.gs`](google-sheet.gs) and selects **Deploy > New deployment > Web app**, with "Execute as: Me" and "Who has access: Anyone". It then sends you the web app address. Treat that address like a password.

## 2. Add the agency

Add an entry to `PARTNERS` in [`src/partners/index.ts`](../../src/partners/index.ts):

```ts
{
  id: "north-way",
  name: "North Way Education",
  logo: "/partners/north-way.svg",   // optional, file goes in public/partners/
  accent: "#0b6e4f",
  countries: ["de", "it"],
  domains: ["northway.example"],     // www and other subdomains are included
  privacyUrl: "https://northway.example/privacy",
  contactEmail: "hello@northway.example",
  gate: false,                       // true asks for contact details before the full plan
  active: true,
},
```

Run `npm test`, which checks the entry, then push.

## 3. Save the enquiry address as a secret

The name is `LEADS_` and the id in capitals, with dashes as underscores. Never put the address in the code, because the repository is public.

```
npx wrangler secret put LEADS_NORTH_WAY
```

It can also be added in the Cloudflare dashboard, under the Worker's **Settings > Variables and Secrets**, as type Secret.

## 4. Send the agency its line of code

```html
<script src="https://notenbruecke.satwiks409.workers.dev/embed.js" data-partner="north-way" async></script>
```

Send one test enquiry through the agency's page together, and check that it arrives.

## Pausing an agency

Set `active: false` and push. The embed then shows "not available" on its website, and its form stops accepting enquiries.

## What the agency receives

| Field | Example |
| --- | --- |
| `lead_id`, `submitted_at`, `partner` | a unique id, the time in UTC, `north-way` |
| `name`, `email`, `phone`, `message` | as typed by the student; the last two can be empty |
| `country`, `subject_area`, `board` | `Germany`, `Engineering, CS, maths, sciences`, `CBSE (AISSCE)` |
| `percentage`, `german_grade` | `84.6`, `1,6` (the grade is empty outside Germany) |
| `open_routes`, `routes_to_confirm`, `closed_routes` | route names, separated by semicolons |
| `summary` | one sentence for a notification or CRM note |
| `page`, `consent` | where the form was filled in (empty unless it is on one of the agency's `domains`), and the exact text the student agreed to |

The Worker passes each enquiry on and stores nothing. It tries twice; if both tries fail, the student is told and shown the agency's email address.
