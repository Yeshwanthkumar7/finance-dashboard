# Monetra — Personal Finance Dashboard

A modern, responsive personal finance dashboard built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **React Router**. All data is persisted locally in `localStorage` with zero backend dependencies.

## Features

- **Dashboard Overview**:
  - Animated count-up KPI cards for **Total Balance**, **Monthly Income**, **Monthly Expenses**, and **Savings Rate** with month-over-month deltas.
  - **6-Month Income vs Expenses** bar chart (`Recharts`) and **Spending by Category** donut chart with interactive tooltips.
  - **5 Latest Transactions** feed with category icons and quick navigation.
- **Transactions Ledger**:
  - Add, edit, and delete transactions with an **Undo** toast notification.
  - Search by description, category, or notes; filter by type, category, and date range; sort by date, amount, or name; paginated table & mobile cards.
  - **Recurring Transactions** engine with daily, weekly, monthly, and yearly schedules — deterministically deduplicated so page refreshes never create duplicate entries. Manage active/paused rules in the **Recurring** tab.
- **Monthly Budgets**:
  - Per-category monthly spending limits with animated progress bars.
  - Visual threshold states: indigo/violet under 80%, **amber warning** at 80%–100%, and **red alert** above 100%.
  - Month switcher to inspect historical or current utilization.
- **Savings Goals**:
  - Create, edit, delete, and contribute funds to savings goals with animated SVG progress rings and quick-add presets.
- **Financial Reports**:
  - Side-by-side **Month-over-Month** comparison selector (`Income`, `Expenses`, `Net Savings` with percentage deltas).
  - 6-month cash flow area trend chart and **Top Spending Categories** breakdown.
  - One-click **CSV Export** for the selected period (`1M`, `3M`, `6M`, `All`).
- **Settings & Data Portability**:
  - **Light & Dark Themes** with persistent preference and accessible contrast.
  - Multi-currency formatting (`INR ₹` default, `USD`, `EUR`, `GBP`, `JPY`, `AUD`, `CAD`).
  - **JSON Backup Export & Import** with payload validation.
  - **Load Sample Data** (6 months of realistic seeded data on first visit) and **Reset All Data** with confirmation modal.
- **UX, Accessibility & Polish**:
  - Global **`N`** keyboard shortcut to open the New Transaction modal from any page, plus `Escape` to close modals.
  - Respects `prefers-reduced-motion` across Framer Motion transitions, count-up numbers, progress bars, and charts.
  - Responsive desktop sidebar and mobile bottom navigation (`360px` to large screens), plus a custom **404** page.

## Tech Stack

- **Framework**: React 19 + Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router DOM v7
- **Animations**: Framer Motion v12
- **Charts**: Recharts v2
- **Icons**: Lucide React

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Build for production**:
   ```bash
   npm run build
   ```

4. **Preview the production build locally**:
   ```bash
   npm run preview
   ```

## Deploying to Vercel

This repository includes a [`vercel.json`](./vercel.json) rewrite rule so client-side routes (like `/transactions`, `/budgets`, `/goals`, `/reports`, and `/settings`) resolve properly on direct navigation and page refresh.

### Option 1: Deploy via Vercel Dashboard (Recommended)
1. Push this project to a GitHub, GitLab, or Bitbucket repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Verify the build settings (auto-detected by Vercel for Vite):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

### Option 2: Deploy via Vercel CLI
1. Install the Vercel CLI globally:
   ```bash
   npm install -g vercel
   ```
2. Run deployment from the project root:
   ```bash
   vercel
   ```
3. For a production deployment:
   ```bash
   vercel --prod
   ```
