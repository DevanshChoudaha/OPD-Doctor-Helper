// ⚠️  PLACEHOLDER CLINICAL DATA — ALL DOSING VALUES REQUIRE CLINICIAN REVIEW
// ⚠️  BEFORE USE IN ANY REAL PATIENT ENCOUNTER.
// ⚠️  These values are illustrative scaffolding only.
// Source for reference: IAP Drug Formulary / Nelson's Textbook of Pediatrics
// Last clinician review: NOT YET REVIEWED

export interface DrugFormulation {
  label: string;         // display name, e.g. "Syrup 250 mg/5 mL"
  type: 'syrup' | 'tablet' | 'nebulization' | 'powder';
  concMgPerMl?: number;  // for syrups: mg per mL
  tabletMg?: number;     // for tablets: mg per tablet
}

export interface DrugConfig {
  id: string;
  name: string;
  category: string;
  formulations: DrugFormulation[];
  defaultFormulationIndex: number;
  dosePerKgPerDose: number;   // mg/kg/dose  ⚠️ PLACEHOLDER
  maxDosePerDose?: number;    // mg, single dose cap
  maxDailyDose?: number;      // mg/day cap
  frequencyLabel: string;     // e.g. "every 6 hours"
  frequencyPerDay: number;    // for daily dose cap calculation
  defaultDuration: string;    // e.g. "5 days"
  roundingMl?: number;        // round syrup to nearest X mL (default 0.5)
  instructions?: string;      // extra instruction line
  notes?: string;             // clinical notes shown on hover
  placeholder: true;          // always true — removes when clinician signs off
}

// Helper used by dosing engine
export function calculateDose(drug: DrugConfig, weightKg: number): {
  doseText: string;
  formulationLabel: string;
  fullInstruction: string;
} {
  const form = drug.formulations[drug.defaultFormulationIndex];
  const rawMg = drug.dosePerKgPerDose * weightKg;
  const cappedMg = drug.maxDosePerDose ? Math.min(rawMg, drug.maxDosePerDose) : rawMg;

  let doseText = '';
  let formulationLabel = form.label;

  if (form.type === 'syrup' && form.concMgPerMl) {
    const rawMl = cappedMg / form.concMgPerMl;
    const round = drug.roundingMl ?? 0.5;
    const roundedMl = Math.round(rawMl / round) * round;
    const finalMl = Math.max(roundedMl, round); // at least one unit
    doseText = `${finalMl} mL`;
  } else if (form.type === 'tablet' && form.tabletMg) {
    const rawTablets = cappedMg / form.tabletMg;
    // Round to nearest 0.25 tablet
    const rounded = Math.round(rawTablets * 4) / 4;
    doseText = `${rounded} tablet${rounded !== 1 ? 's' : ''}`;
  } else if (form.type === 'nebulization') {
    doseText = `${cappedMg.toFixed(2)} mg`;
  } else {
    doseText = `${cappedMg.toFixed(1)} mg`;
  }

  const extra = drug.instructions ? ` (${drug.instructions})` : '';
  const fullInstruction =
    `${drug.name} ${formulationLabel} — ${doseText} ${drug.frequencyLabel} for ${drug.defaultDuration}${extra}`;

  return { doseText, formulationLabel, fullInstruction };
}

// ─── Drug List ─────────────────────────────────────────────────────────────
// ⚠️ ALL DOSING VALUES ARE PLACEHOLDERS — REVIEW BEFORE CLINICAL USE

export const DRUGS: DrugConfig[] = [
  {
    id: 'paracetamol',
    name: 'Paracetamol',
    category: 'Analgesic / Antipyretic',
    formulations: [
      { label: 'Syrup 250 mg/5 mL', type: 'syrup', concMgPerMl: 50 },
      { label: 'Tablet 500 mg', type: 'tablet', tabletMg: 500 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 15,      // ⚠️ PLACEHOLDER: 10-15 mg/kg/dose
    maxDosePerDose: 1000,
    maxDailyDose: 4000,
    frequencyLabel: 'every 6 hours as needed for fever',
    frequencyPerDay: 4,
    defaultDuration: 'as needed',
    roundingMl: 0.5,
    notes: 'Standard: 10-15 mg/kg/dose q6h PRN. Max 1000 mg/dose, 4 g/day.',
    placeholder: true,
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    category: 'NSAID / Antipyretic',
    formulations: [
      { label: 'Syrup 100 mg/5 mL', type: 'syrup', concMgPerMl: 20 },
      { label: 'Tablet 200 mg', type: 'tablet', tabletMg: 200 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 10,      // ⚠️ PLACEHOLDER: 5-10 mg/kg/dose
    maxDosePerDose: 400,
    maxDailyDose: 1200,
    frequencyLabel: 'every 8 hours as needed',
    frequencyPerDay: 3,
    defaultDuration: 'as needed',
    roundingMl: 0.5,
    instructions: 'Give with food',
    notes: 'Avoid under 3 months. 5-10 mg/kg/dose q6-8h. Max 40 mg/kg/day.',
    placeholder: true,
  },
  {
    id: 'ors',
    name: 'ORS',
    category: 'Rehydration',
    formulations: [
      { label: 'Solution (prepared as per packet)', type: 'powder' },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 75,      // ⚠️ PLACEHOLDER: 75 mL/kg over 4h for moderate dehydration
    frequencyLabel: 'sip frequently',
    frequencyPerDay: 1,
    defaultDuration: 'until well',
    notes: 'WHO ORS. 75 mL/kg over 4 hrs for mild-moderate dehydration. Sips frequently.',
    placeholder: true,
  },
  {
    id: 'domperidone',
    name: 'Domperidone',
    category: 'Antiemetic / Prokinetic',
    formulations: [
      { label: 'Syrup 5 mg/5 mL', type: 'syrup', concMgPerMl: 1 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 0.25,    // ⚠️ PLACEHOLDER: 0.2-0.4 mg/kg/dose
    maxDosePerDose: 10,
    frequencyLabel: 'three times daily before meals',
    frequencyPerDay: 3,
    defaultDuration: '3 days',
    roundingMl: 0.5,
    notes: '0.2-0.4 mg/kg/dose TDS before meals. Max 10 mg/dose.',
    placeholder: true,
  },
  {
    id: 'ondansetron',
    name: 'Ondansetron',
    category: 'Antiemetic',
    formulations: [
      { label: 'Syrup 2 mg/5 mL', type: 'syrup', concMgPerMl: 0.4 },
      { label: 'Tablet 4 mg', type: 'tablet', tabletMg: 4 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 0.15,    // ⚠️ PLACEHOLDER: 0.1-0.15 mg/kg/dose
    maxDosePerDose: 4,
    frequencyLabel: 'every 8 hours as needed for vomiting',
    frequencyPerDay: 3,
    defaultDuration: '2 days',
    roundingMl: 0.5,
    notes: '0.1-0.15 mg/kg/dose q8h PRN. Max 4 mg/dose for weight <30 kg.',
    placeholder: true,
  },
  {
    id: 'amoxicillin',
    name: 'Amoxicillin',
    category: 'Antibiotic (Penicillin)',
    formulations: [
      { label: 'Syrup 250 mg/5 mL', type: 'syrup', concMgPerMl: 50 },
      { label: 'Tablet 500 mg', type: 'tablet', tabletMg: 500 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 25,      // ⚠️ PLACEHOLDER: 25-45 mg/kg/dose (standard)
    maxDosePerDose: 500,
    frequencyLabel: 'twice daily',
    frequencyPerDay: 2,
    defaultDuration: '5 days',
    roundingMl: 0.5,
    notes: 'Standard: 25-45 mg/kg/day in 2-3 divided doses. High-dose: 80-90 mg/kg/day for AOM.',
    placeholder: true,
  },
  {
    id: 'amoxicillin-clavulanate',
    name: 'Amoxicillin-Clavulanate',
    category: 'Antibiotic (Penicillin + BLI)',
    formulations: [
      { label: 'Syrup 228 mg/5 mL', type: 'syrup', concMgPerMl: 45.6 }, // amox component
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 22.5,    // ⚠️ PLACEHOLDER: amoxicillin component ~22.5 mg/kg/dose
    maxDosePerDose: 875,
    frequencyLabel: 'twice daily',
    frequencyPerDay: 2,
    defaultDuration: '5 days',
    roundingMl: 0.5,
    instructions: 'Give at start of meal',
    notes: 'Dose based on amoxicillin component. 45 mg/kg/day (amox) in 2 divided doses.',
    placeholder: true,
  },
  {
    id: 'azithromycin',
    name: 'Azithromycin',
    category: 'Antibiotic (Macrolide)',
    formulations: [
      { label: 'Syrup 200 mg/5 mL', type: 'syrup', concMgPerMl: 40 },
      { label: 'Tablet 250 mg', type: 'tablet', tabletMg: 250 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 10,      // ⚠️ PLACEHOLDER: 10 mg/kg/day on Day 1, then 5 mg/kg/day
    maxDosePerDose: 500,
    frequencyLabel: 'once daily',
    frequencyPerDay: 1,
    defaultDuration: '3 days',
    roundingMl: 0.5,
    notes: 'Day 1: 10 mg/kg; Days 2-5: 5 mg/kg (or 3-day course 10 mg/kg/day). Max 500 mg/day.',
    placeholder: true,
  },
  {
    id: 'cefixime',
    name: 'Cefixime',
    category: 'Antibiotic (3rd gen Cephalosporin)',
    formulations: [
      { label: 'Syrup 100 mg/5 mL', type: 'syrup', concMgPerMl: 20 },
      { label: 'Tablet 200 mg', type: 'tablet', tabletMg: 200 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 4,       // ⚠️ PLACEHOLDER: 8 mg/kg/day in 1-2 doses
    maxDosePerDose: 200,
    frequencyLabel: 'twice daily',
    frequencyPerDay: 2,
    defaultDuration: '5 days',
    roundingMl: 0.5,
    notes: '8 mg/kg/day in 1-2 divided doses. Max 400 mg/day.',
    placeholder: true,
  },
  {
    id: 'salbutamol-syrup',
    name: 'Salbutamol',
    category: 'Bronchodilator',
    formulations: [
      { label: 'Syrup 2 mg/5 mL', type: 'syrup', concMgPerMl: 0.4 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 0.1,     // ⚠️ PLACEHOLDER: 0.1-0.15 mg/kg/dose
    maxDosePerDose: 4,
    frequencyLabel: 'three times daily',
    frequencyPerDay: 3,
    defaultDuration: '5 days',
    roundingMl: 0.5,
    notes: '0.1-0.15 mg/kg/dose TDS. Max 4 mg/dose.',
    placeholder: true,
  },
  {
    id: 'salbutamol-nebulization',
    name: 'Salbutamol (Nebulization)',
    category: 'Bronchodilator',
    formulations: [
      { label: 'Respirator solution 5 mg/mL', type: 'nebulization', concMgPerMl: 5 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 0.15,    // ⚠️ PLACEHOLDER: 0.15 mg/kg/dose
    maxDosePerDose: 5,
    frequencyLabel: 'every 20 minutes × 3, then reassess',
    frequencyPerDay: 3,
    defaultDuration: 'as needed',
    notes: 'Dilute in 2.5-3 mL NS. 0.15 mg/kg/dose (min 2.5 mg, max 5 mg).',
    placeholder: true,
  },
  {
    id: 'cetirizine',
    name: 'Cetirizine',
    category: 'Antihistamine',
    formulations: [
      { label: 'Syrup 5 mg/5 mL', type: 'syrup', concMgPerMl: 1 },
      { label: 'Tablet 10 mg', type: 'tablet', tabletMg: 10 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 0.25,    // ⚠️ PLACEHOLDER: 0.25 mg/kg/dose or age-based
    maxDosePerDose: 10,
    frequencyLabel: 'once daily at bedtime',
    frequencyPerDay: 1,
    defaultDuration: '5 days',
    roundingMl: 0.5,
    notes: '<6 yr: 2.5 mg/day; 6-12 yr: 5-10 mg/day; >12 yr: 10 mg/day.',
    placeholder: true,
  },
  {
    id: 'multivitamin',
    name: 'Multivitamin Syrup',
    category: 'Supplement',
    formulations: [
      { label: 'Syrup (as per brand)', type: 'syrup', concMgPerMl: 1 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 1,       // ⚠️ PLACEHOLDER: dose is brand-dependent, typically 5-10 mL
    maxDosePerDose: 10,
    frequencyLabel: 'once daily',
    frequencyPerDay: 1,
    defaultDuration: '30 days',
    roundingMl: 1,
    notes: 'Dose is brand-dependent. Clinician to specify brand and dose manually.',
    placeholder: true,
  },
  {
    id: 'iron-syrup',
    name: 'Iron (Elemental)',
    category: 'Supplement',
    formulations: [
      { label: 'Syrup ~20 mg elemental iron/5 mL', type: 'syrup', concMgPerMl: 4 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 3,       // ⚠️ PLACEHOLDER: 3-6 mg/kg/day elemental iron
    maxDosePerDose: 60,
    frequencyLabel: 'once daily on empty stomach',
    frequencyPerDay: 1,
    defaultDuration: '90 days',
    roundingMl: 0.5,
    instructions: 'Give with Vitamin C (orange juice)',
    notes: 'Therapeutic: 3-6 mg/kg/day elemental iron. Prophylactic: 1-2 mg/kg/day.',
    placeholder: true,
  },
  {
    id: 'zinc-syrup',
    name: 'Zinc Sulfate',
    category: 'Supplement / Antidiarrheal',
    formulations: [
      { label: 'Syrup 10 mg/5 mL (elemental Zn)', type: 'syrup', concMgPerMl: 2 },
    ],
    defaultFormulationIndex: 0,
    dosePerKgPerDose: 1,       // ⚠️ PLACEHOLDER: fixed dose — 10 mg/day <6m, 20 mg/day >6m
    maxDosePerDose: 20,
    frequencyLabel: 'once daily',
    frequencyPerDay: 1,
    defaultDuration: '14 days',
    roundingMl: 0.5,
    notes: 'WHO: 10 mg/day for <6 months; 20 mg/day for >6 months. Use fixed dose, not weight-based.',
    placeholder: true,
  },
];

export const DRUG_CATEGORIES = [...new Set(DRUGS.map(d => d.category))];
