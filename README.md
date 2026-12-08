# WATTWISE

**Understand Your Energy. Make Smarter Choices.**

A frontend-only energy calculator for Nigerian households, students and small businesses.
Built with Next.js (App Router), TypeScript, Tailwind CSS, Recharts and Lucide.

## Run it

Needs Node 22.18 or newer (the tests run TypeScript directly).

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run typecheck`, `npm test`.

To deploy, push the folder to GitHub and import it in Vercel. No environment variables are needed.

## How the numbers work

- Monthly kWh = watts × quantity × hours per day × days per month ÷ 1000
- Monthly cost = monthly kWh × tariff
- "Average per day" is the monthly total ÷ 30
- One tariff applies to all appliances. The default is ₦209.50 (approximate Band A). Users should enter the rate on their own bill.

## Data

Everything is stored in LocalStorage under `wattwise:v1`. Sample data appears only while there are no
appliances, is labelled as sample, and is never saved. The monthly chart keeps one estimate per month
(last 12), taken from the appliance list. It is not a meter history.

## Layout

```
app/            routes (one folder per section)
components/     shell, form, list, charts, UI primitives, store, toasts
components/views/  page content for each section
lib/            calculations, recommendations, storage, presets, tests
```

Presets and band rates live in `lib/catalog.ts`. Recommendation rules live in `lib/recommendations.ts`.
