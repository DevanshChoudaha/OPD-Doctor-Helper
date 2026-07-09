// IAP Immunization Schedule 2023
// Source: Indian Academy of Pediatrics — Immunization Timetable 2023
// https://www.iapindia.org/
//
// ⚠️ This schedule reflects IAP 2023 recommended vaccines.
// Always verify against the current IAP circular before clinical use,
// as the schedule is updated annually.
//
// Edit this file to add, remove, or adjust doses — no component code changes needed.

export type VaccineCategory = 'mandatory' | 'recommended' | 'optional';
export type VaccineRoute = 'Oral' | 'IM' | 'SC' | 'ID';

export interface VaccineDose {
  id: string;              // unique, stable ID — do not change once used
  vaccine: string;         // full vaccine name displayed in UI
  shortName: string;       // compact label (for badges/chips)
  doseLabel: string;       // e.g. "Dose 1", "Booster 1", "Birth dose"
  category: VaccineCategory;
  route: VaccineRoute;
  milestoneLabel: string;  // e.g. "6 weeks", "9 months"
  scheduledDays: number;   // ideal age in days from birth
  windowMin: number;       // earliest acceptable age (days)
  windowMax: number;       // latest before considered overdue (days)
  catchUpMaxDays?: number; // hard age limit after which vaccine no longer recommended
  notes?: string;          // clinical note shown as tooltip/hint
}

// ─── Helper: days conversion ────────────────────────────────────────────────

const w = (n: number) => n * 7;   // weeks to days
const m = (n: number) => Math.round(n * 30.44); // months to days (approx)
const y = (n: number) => Math.round(n * 365.25); // years to days

// ─── IAP 2023 Schedule ──────────────────────────────────────────────────────

export const IAP_SCHEDULE: VaccineDose[] = [

  // ── BIRTH ─────────────────────────────────────────────────────────────────

  {
    id: 'bcg-1',
    vaccine: 'BCG',
    shortName: 'BCG',
    doseLabel: 'Birth dose',
    category: 'mandatory',
    route: 'ID',
    milestoneLabel: 'Birth',
    scheduledDays: 0,
    windowMin: 0,
    windowMax: w(4),           // ideally at birth; up to 4 weeks
    catchUpMaxDays: y(1),      // can give up to 1 year (catch-up)
    notes: 'Give at birth (or as soon as possible). Intradermal, left deltoid.',
  },
  {
    id: 'hbv-1',
    vaccine: 'Hepatitis B',
    shortName: 'HBV-1',
    doseLabel: 'Birth dose (Dose 1)',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: 'Birth',
    scheduledDays: 0,
    windowMin: 0,
    windowMax: w(4),
    notes: 'Within 24 hours of birth ideally. Right anterolateral thigh.',
  },
  {
    id: 'opv-0',
    vaccine: 'OPV',
    shortName: 'OPV-0',
    doseLabel: 'Birth dose (Dose 0)',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: 'Birth',
    scheduledDays: 0,
    windowMin: 0,
    windowMax: w(4),
    notes: 'Zero dose at birth. Does not count as primary series.',
  },

  // ── 6 WEEKS ───────────────────────────────────────────────────────────────

  {
    id: 'penta-1',
    vaccine: 'Pentavalent (DTwP + HBV + Hib)',
    shortName: 'Penta-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '6 weeks',
    scheduledDays: w(6),
    windowMin: w(6),
    windowMax: w(10) - 1,
    notes: 'Left anterolateral thigh. Minimum interval 4 weeks between doses.',
  },
  {
    id: 'ipv-1',
    vaccine: 'IPV (Inactivated Poliovirus)',
    shortName: 'IPV-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '6 weeks',
    scheduledDays: w(6),
    windowMin: w(6),
    windowMax: w(10) - 1,
    notes: 'Right anterolateral thigh. Can co-administer with Pentavalent.',
  },
  {
    id: 'opv-1',
    vaccine: 'OPV',
    shortName: 'OPV-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '6 weeks',
    scheduledDays: w(6),
    windowMin: w(6),
    windowMax: w(10) - 1,
  },
  {
    id: 'rota-1',
    vaccine: 'Rotavirus',
    shortName: 'Rota-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '6 weeks',
    scheduledDays: w(6),
    windowMin: w(6),
    windowMax: w(10) - 1,
    catchUpMaxDays: w(24),   // Rotarix max: 24 weeks for last dose
    notes: 'Give before 24 weeks (last dose). Do not start series after 15 weeks.',
  },
  {
    id: 'pcv-1',
    vaccine: 'PCV (Pneumococcal Conjugate)',
    shortName: 'PCV-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '6 weeks',
    scheduledDays: w(6),
    windowMin: w(6),
    windowMax: w(10) - 1,
    notes: 'IAP 2023: 3+1 schedule — 6w, 14w, 9m booster. Some centers add 10w.',
  },

  // ── 10 WEEKS ──────────────────────────────────────────────────────────────

  {
    id: 'penta-2',
    vaccine: 'Pentavalent (DTwP + HBV + Hib)',
    shortName: 'Penta-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '10 weeks',
    scheduledDays: w(10),
    windowMin: w(10),
    windowMax: w(14) - 1,
  },
  {
    id: 'opv-2',
    vaccine: 'OPV',
    shortName: 'OPV-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '10 weeks',
    scheduledDays: w(10),
    windowMin: w(10),
    windowMax: w(14) - 1,
  },
  {
    id: 'rota-2',
    vaccine: 'Rotavirus',
    shortName: 'Rota-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '10 weeks',
    scheduledDays: w(10),
    windowMin: w(10),
    windowMax: w(14) - 1,
    catchUpMaxDays: w(24),
  },

  // ── 14 WEEKS ──────────────────────────────────────────────────────────────

  {
    id: 'penta-3',
    vaccine: 'Pentavalent (DTwP + HBV + Hib)',
    shortName: 'Penta-3',
    doseLabel: 'Dose 3',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '14 weeks',
    scheduledDays: w(14),
    windowMin: w(14),
    windowMax: m(6) - 1,
  },
  {
    id: 'ipv-2',
    vaccine: 'IPV (Inactivated Poliovirus)',
    shortName: 'IPV-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '14 weeks',
    scheduledDays: w(14),
    windowMin: w(14),
    windowMax: m(6) - 1,
  },
  {
    id: 'opv-3',
    vaccine: 'OPV',
    shortName: 'OPV-3',
    doseLabel: 'Dose 3',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '14 weeks',
    scheduledDays: w(14),
    windowMin: w(14),
    windowMax: m(6) - 1,
  },
  {
    id: 'rota-3',
    vaccine: 'Rotavirus',
    shortName: 'Rota-3',
    doseLabel: 'Dose 3(if 3-dose vaccine)',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '14 weeks',
    scheduledDays: w(14),
    windowMin: w(14),
    windowMax: w(24),          // hard limit for rotavirus
    catchUpMaxDays: w(32),     // Rotateq: 32 weeks absolute max
    notes: 'Only if using 3-dose Rotateq; skip if using 2-dose Rotarix.',
  },
  {
    id: 'pcv-2',
    vaccine: 'PCV (Pneumococcal Conjugate)',
    shortName: 'PCV-2',
    doseLabel: 'Dose 2 (primary)',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '14 weeks',
    scheduledDays: w(14),
    windowMin: w(14),
    windowMax: m(6) - 1,
    notes: 'IAP 2023: Primary series — 6w + 14w, then booster at 9 months.',
  },

  // ── 6 MONTHS ──────────────────────────────────────────────────────────────

  {
    id: 'influenza-1',
    vaccine: 'Influenza',
    shortName: 'Flu-1',
    doseLabel: 'Dose 1 (first season)',
    category: 'recommended',
    route: 'IM',
    milestoneLabel: '6 months',
    scheduledDays: m(6),
    windowMin: m(6),
    windowMax: m(7),
    notes: 'Annual vaccine from 6 months. First year: 2 doses, 4 weeks apart. Subsequent years: 1 dose.',
  },
  {
    id: 'influenza-2',
    vaccine: 'Influenza',
    shortName: 'Flu-2',
    doseLabel: 'Dose 2 (first season only)',
    category: 'recommended',
    route: 'IM',
    milestoneLabel: '7 months',
    scheduledDays: m(7),
    windowMin: m(6) + 28,
    windowMax: m(9) - 1,
    notes: 'Only needed in first year of influenza vaccination. 4 weeks after Dose 1.',
  },

  // ── 9 MONTHS ──────────────────────────────────────────────────────────────

  {
    id: 'mmr-1',
    vaccine: 'MMR (Measles-Mumps-Rubella)',
    shortName: 'MMR-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'SC',
    milestoneLabel: '9 months',
    scheduledDays: m(9),
    windowMin: m(9),
    windowMax: m(12) - 1,
    notes: 'Subcutaneous. Can use MR vaccine if MMR not available at 9m.',
  },
  {
    id: 'tcv-1',
    vaccine: 'TCV (Typhoid Conjugate Vaccine)',
    shortName: 'TCV-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '9 months',
    scheduledDays: m(9),
    windowMin: m(9),
    windowMax: m(12) - 1,
    notes: 'Replaced Vi polysaccharide in IAP 2020. Single primary dose; booster at 2 years.',
  },
  {
    id: 'pcv-booster',
    vaccine: 'PCV (Pneumococcal Conjugate)',
    shortName: 'PCV-B',
    doseLabel: 'Booster',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '9 months',
    scheduledDays: m(9),
    windowMin: m(9),
    windowMax: m(18),
    notes: 'Booster dose — at least 6 months after Dose 2.',
  },
  {
    id: 'mening-1',
    vaccine: 'Meningococcal (MCV4)',
    shortName: 'Mening-1',
    doseLabel: 'Dose 1',
    category: 'optional',
    route: 'IM',
    milestoneLabel: '9 months',
    scheduledDays: m(9),
    windowMin: m(9),
    windowMax: m(24),
    notes: 'Optional. Recommended for high-risk groups. Booster after 3 years.',
  },

  // ── 12 MONTHS ─────────────────────────────────────────────────────────────

  {
    id: 'hepa-1',
    vaccine: 'Hepatitis A',
    shortName: 'HepA-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '12 months',
    scheduledDays: m(12),
    windowMin: m(12),
    windowMax: m(15) - 1,
    notes: '2 doses: 12 months and 18 months (6 months apart).',
  },

  // ── 15 MONTHS ─────────────────────────────────────────────────────────────

  {
    id: 'mmr-2',
    vaccine: 'MMR (Measles-Mumps-Rubella)',
    shortName: 'MMR-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'SC',
    milestoneLabel: '15 months',
    scheduledDays: m(15),
    windowMin: m(15),
    windowMax: m(18),
    notes: 'At least 4 weeks after MMR-1.',
  },
  {
    id: 'varicella-1',
    vaccine: 'Varicella (Chickenpox)',
    shortName: 'Varicella-1',
    doseLabel: 'Dose 1',
    category: 'mandatory',
    route: 'SC',
    milestoneLabel: '15 months',
    scheduledDays: m(15),
    windowMin: m(15),
    windowMax: m(24),
    notes: '2 doses recommended (IAP 2021): 15m and 4-6 years.',
  },
  {
    id: 'dtp-b1',
    vaccine: 'DTwP (or DTaP)',
    shortName: 'DTP-B1',
    doseLabel: 'Booster 1',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '15–18 months',
    scheduledDays: m(15),
    windowMin: m(15),
    windowMax: m(24),
    notes: 'Minimum 6 months after primary series Dose 3.',
  },
  {
    id: 'opv-b1',
    vaccine: 'OPV',
    shortName: 'OPV-B1',
    doseLabel: 'Booster 1',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '15–18 months',
    scheduledDays: m(15),
    windowMin: m(15),
    windowMax: m(24),
  },
  {
    id: 'hib-b',
    vaccine: 'Hib (Haemophilus influenzae type b)',
    shortName: 'Hib-B',
    doseLabel: 'Booster',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '15–18 months',
    scheduledDays: m(15),
    windowMin: m(15),
    windowMax: m(24),
    notes: 'Given as tetravalent booster (DTP + Hib) at 15-18 months.',
  },

  // ── 18 MONTHS ─────────────────────────────────────────────────────────────

  {
    id: 'hepa-2',
    vaccine: 'Hepatitis A',
    shortName: 'HepA-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '18 months',
    scheduledDays: m(18),
    windowMin: m(12) + 28 * 6, // 6 months after dose 1 (at 12m)
    windowMax: m(24),
    notes: '6 months after Dose 1.',
  },

  // ── 2 YEARS ───────────────────────────────────────────────────────────────

  {
    id: 'tcv-b',
    vaccine: 'TCV (Typhoid Conjugate Vaccine)',
    shortName: 'TCV-B',
    doseLabel: 'Booster',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '2 years',
    scheduledDays: y(2),
    windowMin: y(2),
    windowMax: y(3),
    notes: 'Booster at 2 years. Subsequent boosters every 3 years as per IAP.',
  },

  // ── 4–6 YEARS ─────────────────────────────────────────────────────────────

  {
    id: 'dtp-b2',
    vaccine: 'DTwP (or DTaP)',
    shortName: 'DTP-B2',
    doseLabel: 'Booster 2',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '4–6 years',
    scheduledDays: y(5),
    windowMin: y(4),
    windowMax: y(7),
    notes: 'Pre-school booster. Can use Tdap instead of DTwP at 4-6 years.',
  },
  {
    id: 'opv-b2',
    vaccine: 'OPV',
    shortName: 'OPV-B2',
    doseLabel: 'Booster 2',
    category: 'mandatory',
    route: 'Oral',
    milestoneLabel: '4–6 years',
    scheduledDays: y(5),
    windowMin: y(4),
    windowMax: y(7),
  },
  {
    id: 'varicella-2',
    vaccine: 'Varicella (Chickenpox)',
    shortName: 'Varicella-2',
    doseLabel: 'Dose 2',
    category: 'mandatory',
    route: 'SC',
    milestoneLabel: '4–6 years',
    scheduledDays: y(5),
    windowMin: y(4),
    windowMax: y(7),
    notes: 'At least 3 months after Dose 1 (IAP minimum interval).',
  },
  {
    id: 'typhoid-b2',
    vaccine: 'Typhoid (Vi PS or TCV)',
    shortName: 'Typhoid-B2',
    doseLabel: 'Booster (5 years)',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '5 years',
    scheduledDays: y(5),
    windowMin: y(4),
    windowMax: y(6),
    notes: 'Booster every 3 years after primary TCV series.',
  },

  // ── 9–14 YEARS ────────────────────────────────────────────────────────────

  {
    id: 'tdap-1',
    vaccine: 'Tdap (Tetanus-diphtheria-acellular pertussis)',
    shortName: 'Tdap',
    doseLabel: 'Single dose',
    category: 'mandatory',
    route: 'IM',
    milestoneLabel: '10–12 years',
    scheduledDays: y(11),
    windowMin: y(10),
    windowMax: y(13),
    notes: 'Replaces one Td dose in adolescents. Then Td every 10 years.',
  },
  {
    id: 'hpv-1',
    vaccine: 'HPV (Human Papillomavirus)',
    shortName: 'HPV-1',
    doseLabel: 'Dose 1',
    category: 'recommended',
    route: 'IM',
    milestoneLabel: '9–14 years',
    scheduledDays: y(11),
    windowMin: y(9),
    windowMax: y(14),
    notes: 'IAP 2023: 2-dose schedule if given 9-14 years (0 and 6m). 3-dose if ≥15 years.',
  },
  {
    id: 'hpv-2',
    vaccine: 'HPV (Human Papillomavirus)',
    shortName: 'HPV-2',
    doseLabel: 'Dose 2 (6 months after Dose 1)',
    category: 'recommended',
    route: 'IM',
    milestoneLabel: '9–14 years (+6m)',
    scheduledDays: y(11) + m(6),
    windowMin: y(9) + m(5),
    windowMax: y(15),
    notes: '6 months after Dose 1. 3rd dose required if Dose 1 given ≥15 years.',
  },
];

// ─── Milestone grouping (for display order) ─────────────────────────────────

export const MILESTONES = [
  'Birth',
  '6 weeks',
  '10 weeks',
  '14 weeks',
  '6 months',
  '7 months',
  '9 months',
  '12 months',
  '15 months',
  '15–18 months',
  '18 months',
  '2 years',
  '4–6 years',
  '5 years',
  '10–12 years',
  '9–14 years',
  '9–14 years (+6m)',
] as const;
