# My Spending

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-3fcf8e?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tests](https://img.shields.io/badge/Tests-Vitest-6e9f18?logo=vitest&logoColor=white)](https://vitest.dev/)

My Spending is a finance tracking app to manage accounts, record transactions, monitor monthly activity, and generate accounting-ready ledger previews.

Track your finances from daily entries to accounting-style ledger exports in one workflow.

## Quick Start

### 1) Clone the project

```bash
gh repo clone ColinBertin/my-spending
cd my-spending
```

### 2) Install dependencies

```bash
npm install
```

### 3) Configure environment variables

Create a `.env.local` file at the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=****
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=****
```

### 4) Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5) Run tests (recommended)

```bash
npm run test
```

`npm run test` runs the full test suite once using Vitest (good for CI and quick verification before pushing).

For local development, use watch mode:

```bash
npm run test:watch
```

`npm run test:watch` re-runs related tests when files change, which is useful while implementing features or fixing bugs.

### 6) Run quality checks (recommended)

```bash
npm run lint
npm run type-check
```

## Deployment

After a merge to `main`, once CI passes, the CD workflow (`.github/workflows/cd.yml`) builds the app, pushes Supabase migrations to production, deploys to Vercel without production traffic, checks that `/login` responds, and then promotes the deployment to production and checks `/login` again on the production domain. Vercel's Git auto-deploy for `main` is disabled in `vercel.json`, so migrations always land before the code that depends on them.

The CD workflow triggers on the workflow named `CI`, so it depends on the CI workflow keeping that name.

Only the latest commit on `main` is deployed; re-running an older CI run fails the CD workflow on purpose.

Required GitHub Actions secrets (ideally on the `production` environment, restricted to `main`):

- `SUPABASE_ACCESS_TOKEN` — Supabase dashboard → Account → Access Tokens
- `SUPABASE_DB_PASSWORD` — production database password
- `SUPABASE_PROJECT_REF` — production project ref
- `VERCEL_TOKEN` — Vercel → Account Settings → Tokens
- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` — from `.vercel/project.json` after running `vercel link`
- `VERCEL_AUTOMATION_BYPASS_SECRET` — Vercel project → Settings → Deployment Protection → Protection Bypass for Automation (only needed if Deployment Protection is on)

Required GitHub Actions variable:

- `PRODUCTION_URL` — production domain with `https://` and no trailing slash

### Rolling back

- App: run `vercel rollback`, or promote an earlier deployment from the Vercel dashboard. After a rollback, check that the next CD run's promotion went live.
- Database: an app rollback does not undo migrations. Fix the schema with a new forward migration.

## What This App Does

- Provides authenticated personal/business finance tracking.
- Organizes money data by accounts, categories, and transactions.
- Gives monthly and category-based summaries.
- Offers a professional ledger generation flow for reporting and accounting tasks.

## What Users Can Do

- Create accounts with:
  - Type: `single`, `shared`, `professional`
  - Currency: `JPY`, `EUR`, `USD`
- Create categories (normal/professional) with custom icon and color.
- Add transactions with title, amount, type (`income`/`expense`), date, note, and category.
- Filter transactions by month/year on account details.
- View transaction charts and lists.
- Update or delete transactions from the ledger preview.
- Delete accounts with confirmation safeguards.

## What Users Can Generate

- General ledger preview for the previous year.
- Category-based ledger previews.
- January adjustment ledgers for special accounting cases.
- PDF output through print-ready ledger pages.

## Typical User Flow

1. Create one or more accounts.
2. Create categories.
3. Add income and expense transactions.
4. Review monthly account activity.
5. Open **Pro: Generate Ledger**.
6. Preview and export ledger documents.

## Screenshots

### Dashboard

![Dashboard screenshot](./docs/images/dashboard.png)

### Ledger Generator

![Ledger generator screenshot](./docs/images/general-ledger.png)

### Ledger Preview

![Ledger preview screenshot](./docs/images/ledgers.png)

## Tech Stack

- Next.js (App Router) + React + TypeScript
- Supabase (Auth + database)
- Tailwind CSS
- Chart.js / react-chartjs-2
- Vitest + Testing Library
