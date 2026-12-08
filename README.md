# Meridian — Emily Wilson Sales Overview

Responsive React + TypeScript sales dashboard built from the client-supplied Vite starter, design references, transaction fixtures and SQLite-backed REST API.

## Project structure

```text
.
├── api/
│   ├── server.py
│   ├── sales.sqlite
│   ├── sales.sqlite.backup
│   └── event.json
├── design-references/
│   ├── desktop_1440.png / .svg
│   ├── tablet_768.png / .svg
│   └── mobile_390.png / .svg
├── frontend/
│   ├── public/
│   │   ├── logo.svg
│   │   └── transactions.json
│   └── src/
│       ├── components/
│       │   ├── StatCard.tsx
│       │   ├── StatCard.module.css
│       │   ├── TransactionTable.tsx
│       │   └── TransactionTable.module.css
│       ├── App.tsx
│       ├── App.module.css
│       ├── main.tsx
│       └── types.ts
├── client-reference/
├── TEST_RESULTS.md
└── COMPLETION_NOTE.txt
```

## Requirements

- Node.js 20+ and npm
- Python 3.9+ (standard library only) for the local REST API

## Install and run the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server prints its local URL (normally `http://localhost:5173`).

### Fixture preview mode

If `VITE_API_BASE` is not set, the frontend explicitly uses `public/transactions.json` and calculates the four metrics from those fixtures. The dashboard displays **Preview data · fixture mode**. This is intended for static hosting where the Python API is not deployed.

### Local SQLite API mode

Create `frontend/.env.local` from `frontend/.env.example`:

```env
VITE_API_BASE=http://127.0.0.1:8765
```

Start the API in a separate terminal:

```bash
cd api
python server.py
```

Restart Vite after changing environment variables. The frontend then requests both:

- `GET http://127.0.0.1:8765/api/transactions`
- `GET http://127.0.0.1:8765/api/metrics`

The local API is bound to `127.0.0.1`. It is intended for local development/testing and is not a public production API. API failures are shown with a retry action; the app does not silently switch to fixtures.

## Add a transaction and refresh

1. Run the local API and frontend in API mode.
2. Make a copy of `api/event.json` and assign a new, unique transaction ID.
3. From the `api/` directory, submit it:

```bash
curl -X POST   -H "Content-Type: application/json"   --data-binary @event.json   http://127.0.0.1:8765/api/transactions
```

4. Click **Refresh** in the dashboard. Both API endpoints are requested again; the new transaction and recalculated metrics should appear without a browser reload.

The API validates required fields, positive integer amount, ISO date, allowed status/channel values and unique IDs. HTTP 409 indicates a duplicate ID.

## Metric definitions

- **Paid revenue:** sum of `Paid` transaction amounts only.
- **Transactions:** count of all transactions.
- **Pending:** count of `Pending` transactions only.
- **Average paid order:** paid revenue divided by the number of `Paid` transactions.

The original supplied seed database is preserved in `api/sales.sqlite`; `api/sales.sqlite.backup` is a byte-for-byte backup copy. Do not use the production seed file for destructive test events; use a disposable copy.

## Component behavior

- `DashboardLayout` is composed in `App.tsx`, which owns data loading, metric state, filter state and sorting state.
- `StatCard` is a reusable accessible button. Pending filters pending rows; Paid revenue and Average paid order filter paid rows; Transactions resets the status filter to all.
- `TransactionTable` provides case-insensitive ID/customer search, combined status + channel filters, date/amount sorting, empty state/reset, desktop semantic table and labeled mobile transaction rows.
- All filtering applies to the transaction list only; metric totals remain global.

## Build

```bash
cd frontend
npm run build
```

## Deployment

Deploy the `frontend/` directory as a Vite project on Vercel, Netlify or equivalent. Use fixture mode for the static preview unless you separately deploy a secure, reachable API. Do not expose credentials or database files through a public frontend. Configure the deployment base path if hosting below a subpath.

## Client reference material

The exact client-provided desktop/tablet/mobile PNG and SVG design references and original instruction files are retained in `design-references/` and `client-reference/`.
