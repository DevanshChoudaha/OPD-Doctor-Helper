# Pediatric OPD Assistant

A fast, tap-driven consultation tool for solo pediatricians. Designed to complete a full consultation note and prescription in 3–5 minutes during a live OPD visit — no typing-heavy workflows.

Built with **React 19 + TypeScript + Tailwind CSS v4 + Dexie.js (IndexedDB)**. Runs entirely in the browser; no backend required.

---

## Features

### Consultation (Phase 1 & 2)
- **Patient details** — name, DOB, sex, OPD number, address, contact
- **Chief complaint** — tap-to-add chips with inline blank filling (e.g. "Fever since ___ days")
- **History** — one-tap history templates (birth history, immunization, diet, etc.)
- **Examination** — fill normal exam in one tap; toggle abnormal findings
- **Vitals** — weight, temperature (°F/°C), pulse, RR, SpO₂, BP
- **Diagnosis** — fuzzy search across 40+ pediatric diagnoses with ICD hints
- **Prescription** — weight-based auto-calculated doses (per-dose, not daily total); supports syrups and tablets; fully editable
- **Investigations, Advice, Follow-up** — chip-based quick entry
- **Print (A5)** — one-click print-ready prescription with clinic letterhead

### WHO Growth Charts (Phase 3)
- Weight-for-age, Length/Height-for-age, Head Circumference-for-age (0–60 months)
- WHO 2006 LMS percentile curves (P3, P10, P25, P50, P75, P90, P97)
- Patient's current measurement plotted as a scatter point
- Trend dots from prior visits when available
- Z-score and percentile result with color-coded interpretation

### IAP Vaccine Calculator (Phase 4)
- Full IAP 2023 immunization schedule (35 doses)
- Per-dose status: Due / Due Soon / Overdue / Catch-up Closed / Upcoming / Given
- Milestone-grouped display with auto-expanded actionable items
- Mark vaccines as given; persisted with the visit record
- Category filter (Mandatory / Recommended / Optional) and actionable-only toggle

### Patient History Search (Phase 5)
- Fuzzy search by name, mobile, or OPD number (Fuse.js)
- Sort by most recent, name A–Z, or OPD number
- Expandable per-patient visit history timeline
- Tap any past visit for a full read-only detail view (vitals, diagnoses, Rx, vaccines, advice)
- "New Visit" button pre-fills demographics for returning patients

---

## Tech Stack

| Layer | Library |
|---|---|
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Build | Vite 8 |
| Database | Dexie.js (IndexedDB) |
| Search | Fuse.js |
| Charts | Recharts |
| Print | react-to-print v3 |

---

## Getting Started

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`

```bash
npm run build   # production build → dist/
```

---

## Project Structure

```
src/
├── components/
│   ├── ChiefComplaint/
│   ├── Diagnosis/
│   ├── Examination/
│   ├── GrowthCharts/
│   ├── History/
│   ├── PatientDetails/
│   ├── PatientSearch/
│   ├── Prescription/
│   ├── PrintPreview/
│   ├── VaccineCalculator/
│   ├── Vitals/
│   └── common/
├── config/
│   ├── diagnoses.ts       # 40+ diagnosis entries with ICD hints
│   ├── drugs.ts           # Drug dosing config (⚠️ verify doses before clinical use)
│   ├── iapSchedule.ts     # IAP 2023 vaccine schedule
│   ├── templates.ts       # Complaint chips, history templates, exam text, advice
│   └── whoGrowthData.ts   # WHO 2006 LMS tables (⚠️ verify against official WHO CSV)
├── db/
│   └── index.ts           # Dexie.js schema + upsertPatient / saveVisit helpers
├── hooks/
│   ├── useAgeCalc.ts
│   └── useConsultation.ts # Central state hook
├── types/
│   └── index.ts
└── utils/
    ├── growthCalc.ts      # LMS z-score + percentile calculations
    └── vaccineCalc.ts     # Vaccine status engine
```

---

## Clinical Data Disclaimer

> **⚠️ All drug doses, WHO LMS tables, and vaccine schedule data are placeholders for development purposes.**
> Drug dosing values in `src/config/drugs.ts` and growth chart LMS data in `src/config/whoGrowthData.ts` must be verified against authoritative clinical sources before use in a real clinical setting. This tool is not a substitute for clinical judgment.

---

## Data Storage

Patient records and visit history are stored in **IndexedDB** (browser-local). Data does not leave the device. If you need multi-device access, a backend (e.g. Supabase) would need to be added.

---

## Deployment

Since this is a static app, it can be hosted for free on:
- **Netlify** — drag and drop the `dist/` folder
- **Vercel** — `vercel` CLI or connect GitHub repo for auto-deploy
- **GitHub Pages** — via `gh-pages` package
