# ⚡ WATTWISE

**Understand Your Energy. Make Smarter Choices.**

WATTWISE is an energy calculator and management web app for Nigerian households, students and small
businesses. Add your appliances, enter your tariff, and see roughly how much electricity you use, what
it costs in naira, which appliances drive the bill, and what you can do about it.

It runs entirely in the browser. There is no account, server or database.

> All figures are **estimates** calculated from what you enter. They are not meter readings.

![WATTWISE dashboard showing sample data](docs/screenshots/dashboard.png)

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Using the app](#using-the-app)
- [How the numbers work](#how-the-numbers-work)
- [Recommendation rules](#recommendation-rules)
- [Data and privacy](#data-and-privacy)
- [Project structure](#project-structure)
- [Customising](#customising)
- [Design system](#design-system)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations](#limitations)
- [Contributing](#contributing)
- [License](#license)

## Features

| Section | Route | What it does |
| --- | --- | --- |
| **Dashboard** | `/` | Monthly cost and kWh, appliance count, highest consumer, share of the bill, category breakdown, recent calculations and top insights |
| **Energy Calculator** | `/calculator` | Add appliances with a live estimate and a step-by-step calculation. Includes presets for common appliances |
| **Appliances** | `/appliances` | Search, filter by category, sort, edit and delete (with undo) |
| **Analytics** | `/analytics` | Monthly estimates, appliance comparison, category breakdown and top five consumers, in kWh or naira |
| **Saving Tips** | `/recommendations` | Suggestions based on your own appliances, with priority filters and estimated savings |
| **Physics Corner** | `/learn` | Power, energy, voltage, current, kilowatt-hours and efficiency, each with a "try it yourself" calculator |
| **Settings** | `/settings` | Tariff, naira display (with or without kobo), profile preferences and clearing all data |

Also included:

- Form validation, empty states, loading placeholders and success or error notifications
- Sidebar navigation on large screens, and a bottom tab bar on phones and tablets
- Keyboard-friendly controls, visible focus styles, a skip link, text labels on charts and reduced-motion support
- Data that survives a refresh and stays in step across open tabs

## Screenshots

These show the built-in sample data that a first-time visitor sees.

| Energy Calculator | Analytics |
| --- | --- |
| ![Energy calculator with a live estimate](docs/screenshots/calculator.png) | ![Analytics charts](docs/screenshots/analytics.png) |

<p align="center">
  <img src="docs/screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-tips.png" alt="Saving tips on a phone" width="260">
</p>

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) and React 19
- TypeScript, in strict mode
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Recharts](https://recharts.org/) for charts
- [Lucide React](https://lucide.dev/) for icons
- Plus Jakarta Sans, self-hosted through Fontsource (it includes the ₦ sign)
- Browser LocalStorage for persistence

## Getting started

### Requirements

- **Node.js 22.18 or newer** (the tests run TypeScript files directly)
- npm

### Install and run

```bash
git clone https://github.com/Zenskistudios/wattwise.git
cd wattwise
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are needed.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Check types without emitting files |
| `npm test` | Run the unit tests |

## Using the app

1. **Open WATTWISE.** Until you add something, you see an example home marked as **Sample data**.
2. **Go to the Energy Calculator.** Type any appliance you want to check. Suggestions and a *Common appliances* list are optional shortcuts that fill typical values.
3. **Check the power rating.** It is usually printed on the appliance or its adapter, in watts. If you only know volts and amps, use *Don't know the watts?* (watts = volts × amps).
4. **Set your usage:** quantity, hours per day and days per month.
5. **Enter your tariff.** Find the rate per kWh on your bill or prepaid token receipt.
6. **Add the appliance.** The sample data is replaced by your own figures.
7. **Check Saving Tips and Analytics** to see where changes would matter most.

### Input limits

| Field | Allowed values |
| --- | --- |
| Name | Required, up to 60 characters. Anything you like. The category is guessed from the name and you can change it |
| Power rating (each) | Above 0, up to 100,000 W |
| Quantity | Whole number, 1 to 500 |
| Hours used daily | Above 0, up to 24 (decimals allowed) |
| Days used monthly | Whole number, 1 to 31 |
| Tariff | Above 0, up to ₦10,000 per kWh |

Categories: Cooling, Refrigeration, Lighting, Electronics, Kitchen, Laundry, Water and Other.

## How the numbers work

```
Monthly energy (kWh) = Power (W) × Quantity × Hours per day × Days per month ÷ 1000
Monthly cost (₦)     = Monthly energy × Tariff (₦ per kWh)
Energy per day of use = Power × Quantity × Hours per day ÷ 1000
Average per day       = Monthly total ÷ 30
```

**Example.** A 1,200 W air conditioner used 5 hours a day for 30 days at ₦200 per kWh:

```
1200 × 1 × 5 × 30 ÷ 1000 = 180 kWh
180 × 200                = ₦36,000 a month
```

### About tariffs

One tariff applies to all appliances. The default is **₦209.50 per kWh**, an approximate Band A figure.
Settings offers approximate shortcuts for Bands A, B and C. Rates differ between distribution companies
and change over time, so use the rate on your own bill or receipt.

### Fridges, freezers and air conditioners

These switch their compressors on and off. A rated-power calculation assumes full power for every hour
entered, so real consumption can be noticeably different.

## Recommendation rules

Tips are generated by fixed rules in [`lib/recommendations.ts`](lib/recommendations.ts). No AI service is involved.

| Trigger | Suggestion |
| --- | --- |
| Top appliance uses 25% or more (with at least two appliances) | Flag it as the biggest consumer |
| Refrigeration | Door seals, airflow and fewer openings. Never suggests switching it off |
| Lighting above 15 W per bulb | Consider an LED (about 15% of the wattage, minimum 5 W) |
| Other appliances used 1 hour or more a day | Use it less: 15 minutes, 1, 2 or 4 hours depending on current use. Shown only if it saves at least 1 kWh a month |
| Cooling, 500 W or more | Temperature setting, filter cleaning and inverter models |
| Cooling below 500 W | Switch fans off in empty rooms |
| Electronics, Laundry, Kitchen, Water | Everyday habit tips |

The **potential saving** counts only the largest measurable saving for each appliance, so overlapping
ideas are not added twice. It is an upper estimate that depends on you actually making the change.

## Data and privacy

Everything stays in your browser, under the LocalStorage key `wattwise:v1`. The app sends none of it anywhere.

```ts
{
  appliances: Appliance[];       // name, category, watts, quantity, hours, days
  history: Calculation[];        // last 20 additions and edits
  snapshots: MonthSnapshot[];    // one estimate per month, last 12
  settings: {
    tariff: number;
    showKobo: boolean;
    displayName: string;
    profileType: "Household" | "Student" | "Small business";
  };
}
```

- Stored data is checked when loaded, and invalid entries are ignored.
- Sample data is never saved.
- The monthly chart is built from your appliance list at the time. It is not a usage history from a meter.
- Clearing your browser data, or using **Settings → Clear all data**, removes everything permanently.

## Project structure

```
wattwise/
├── app/                    # Routes, layout, global styles and icon
│   ├── analytics/
│   ├── appliances/
│   ├── calculator/
│   ├── learn/
│   ├── recommendations/
│   └── settings/
├── components/
│   ├── views/              # Page content for each section
│   ├── app-shell.tsx       # Sidebar, header and mobile navigation
│   ├── appliance-form.tsx  # Add and edit form with live estimate
│   ├── appliance-list.tsx  # Appliance rows with edit and delete
│   ├── charts.tsx          # Recharts wrappers
│   ├── store.tsx           # App state and LocalStorage persistence
│   ├── toast.tsx           # Notifications
│   └── ui.tsx              # Buttons, cards, fields, dialogs
├── lib/
│   ├── catalog.ts          # Presets, sample data, tariff bands, colours
│   ├── energy.ts           # Formulas, totals and validation
│   ├── energy.test.ts      # Unit tests
│   ├── format.ts           # Naira, kWh and date formatting
│   ├── recommendations.ts  # Saving-tip rules
│   ├── storage.ts          # Loading, sanitising and monthly snapshots
│   └── types.ts            # Shared types
└── docs/screenshots/
```

Calculation logic lives in `lib/`, separate from the interface, so it can be tested on its own.

## Customising

| To change | Edit |
| --- | --- |
| Appliance presets or sample home | `lib/catalog.ts` |
| Tariff band shortcuts | `TARIFF_PRESETS` in `lib/catalog.ts` |
| Default tariff | `DEFAULT_DATA` in `lib/storage.ts` |
| Categories | `CATEGORIES` in `lib/types.ts`, plus a colour in `lib/catalog.ts` |
| Brand colours | `@theme` in `app/globals.css` (charts also set some colours in `components/charts.tsx`) |
| Learning topics | `components/views/learn.tsx` |

## Design system

| Token | Colour |
| --- | --- |
| Primary green | `#15803D` |
| Deep green | `#14532D` |
| Light green | `#DCFCE7` |
| Background | `#F7FAF7` |
| Main text | `#17251B` |
| Secondary text | `#647067` |

Light theme only, with white cards, subtle borders and shadows, and rounded corners.

## Testing

```bash
npm test
npm run typecheck
```

The unit tests cover the energy and cost formulas, totals and ranking, input validation, recommendation
logic, and loading of stored data. There are no automated interface tests in the repository yet.

## Deployment

### Vercel

1. Sign in to [Vercel](https://vercel.com/) and choose **Add New → Project**.
2. Import `Zenskistudios/wattwise`.
3. Keep the detected Next.js settings and select **Deploy**.

### Other hosts

Any host that runs Next.js will work:

```bash
npm install
npm run build
npm start
```

## Limitations

- Estimates only, with no meter or DisCo integration
- Taxes and other charges are not included
- No compressor duty cycle, seasonal change or generator and solar costs
- One tariff for all appliances
- Data does not sync between devices, and there is no export or backup
- Does not work offline as an installable app

### Possible next steps

- Export and import of data
- Generator fuel cost comparison
- Inverter and solar sizing helper
- Installable offline app (PWA)

## Contributing

1. Fork the repository and create a branch.
2. Make your change, adding tests for any calculation logic.
3. Run `npm test`, `npm run typecheck` and `npm run build`.
4. Open a pull request describing what changed and why.

## License

[MIT](LICENSE) © 2026 Jedidiah Jegede Olomola
