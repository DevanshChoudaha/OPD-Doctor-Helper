// ⚠️ PLACEHOLDER CLINICAL TEXT — Review all wording before real-world use.
// Edit this file to customise templates without touching any component code.

import type { TextSegment } from '../types';

// ─── Chief Complaint Chips ──────────────────────────────────────────────────

export interface ComplaintChip {
  id: string;
  label: string;
  emoji?: string;
  segments: TextSegment[];
}

export const COMPLAINT_CHIPS: ComplaintChip[] = [
  {
    id: 'fever',
    label: 'Fever',
    emoji: '🌡️',
    segments: [
      { type: 'static', text: 'Fever since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days', },
      { type: 'static', text: ', associated with ' },
      { type: 'blank', id: 'assoc', value: '', placeholder: '______' },
      { type: 'static', text: '.' },
    ],
  },
  {
    id: 'cough',
    label: 'Cough',
    segments: [
      { type: 'static', text: 'Cough since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'character', value: '', placeholder: 'dry / productive' },
      { type: 'static', text: ', associated with ' },
      { type: 'blank', id: 'assoc', value: '', placeholder: 'rhinorrhoea / fever / none' },
      { type: 'static', text: '.' },
    ],
  },
  {
    id: 'cold',
    label: 'Cold / Running Nose',
    segments: [
      { type: 'static', text: 'Running nose / cold since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days' },
      { type: 'static', text: ', with ' },
      { type: 'blank', id: 'type', value: '', placeholder: 'watery / mucoid / purulent' },
      { type: 'static', text: ' discharge.' },
    ],
  },
  {
    id: 'vomiting',
    label: 'Vomiting',
    segments: [
      { type: 'static', text: 'Vomiting since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'frequency', value: '', placeholder: '___ times/day' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'character', value: '', placeholder: 'bilious / non-bilious / projectile' },
      { type: 'static', text: '.' },
    ],
  },
  {
    id: 'loose-stool',
    label: 'Loose Stool',
    segments: [
      { type: 'static', text: 'Loose stools since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'frequency', value: '', placeholder: '___ times/day' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'character', value: '', placeholder: 'watery / mucoid / bloody' },
      { type: 'static', text: '. No blood/mucus per rectum.' },
    ],
  },
  {
    id: 'seizure',
    label: 'Seizure',
    segments: [
      { type: 'static', text: 'H/o seizure episode(s) — ' },
      { type: 'blank', id: 'number', value: '', placeholder: '___ episode(s)' },
      { type: 'static', text: ', duration ' },
      { type: 'blank', id: 'duration', value: '', placeholder: '___ minutes' },
      { type: 'static', text: ', type ' },
      { type: 'blank', id: 'type', value: '', placeholder: 'generalised tonic-clonic / focal / absence' },
      { type: 'static', text: '. Post-ictal drowsiness present / absent.' },
    ],
  },
  {
    id: 'poor-feeding',
    label: 'Poor Feeding',
    segments: [
      { type: 'static', text: 'Poor feeding since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days' },
      { type: 'static', text: '. Currently on ' },
      { type: 'blank', id: 'feed', value: '', placeholder: 'breast milk / formula / mixed / solids' },
      { type: 'static', text: '.' },
    ],
  },
  {
    id: 'rash',
    label: 'Rash',
    segments: [
      { type: 'static', text: 'Skin rash since ' },
      { type: 'blank', id: 'days', value: '', placeholder: '___ days' },
      { type: 'static', text: ', located over ' },
      { type: 'blank', id: 'site', value: '', placeholder: 'face / trunk / extremities / generalised' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'type', value: '', placeholder: 'maculopapular / vesicular / urticarial' },
      { type: 'static', text: ', ' },
      { type: 'blank', id: 'pruritus', value: '', placeholder: 'itchy / non-itchy' },
      { type: 'static', text: '.' },
    ],
  },
  {
    id: 'breathlessness',
    label: 'Breathlessness',
    segments: [
      { type: 'static', text: 'Breathlessness / respiratory distress since ' },
      { type: 'blank', id: 'duration', value: '', placeholder: '___ hours/days' },
      { type: 'static', text: ', with ' },
      { type: 'blank', id: 'features', value: '', placeholder: 'wheeze / stridor / subcostal retractions' },
      { type: 'static', text: '.' },
    ],
  },
];

// ─── History Templates ──────────────────────────────────────────────────────

export interface HistoryTemplate {
  id: string;
  label: string;
  text: string;
}

export const HISTORY_TEMPLATES: HistoryTemplate[] = [
  {
    id: 'no-significant-illness',
    label: 'No Significant Past Illness',
    text: 'No significant past illness. No history of hospitalisation.',
  },
  {
    id: 'immunization-utd',
    label: 'Immunization Up To Date',
    text: 'Immunization up to date as per IAP schedule.',
  },
  {
    id: 'development-appropriate',
    label: 'Development Appropriate',
    text: 'Developmental milestones appropriate for age.',
  },
  {
    id: 'birth-history-normal',
    label: 'Birth History Normal',
    text: 'Born full term by normal vaginal delivery. Birth weight appropriate for gestational age. No perinatal complications.',
  },
  {
    id: 'nicu-admission',
    label: 'NICU Admission',
    text: 'H/o NICU admission — duration ___. Indication: ___. Discharged in stable condition.',
  },
  {
    id: 'allergies',
    label: 'Known Allergy',
    text: 'Known allergy to ___. Reaction: ___.',
  },
  {
    id: 'drug-history',
    label: 'Drug History',
    text: 'Currently on: ___. Drug allergies: none known.',
  },
  {
    id: 'no-allergies',
    label: 'No Known Allergy',
    text: 'No known drug or food allergies.',
  },
  {
    id: 'family-history',
    label: 'Family History Unremarkable',
    text: 'Family history unremarkable. No consanguinity.',
  },
];

// ─── Examination Templates ──────────────────────────────────────────────────

export const GENERAL_EXAM_NORMAL =
  'Child is conscious, alert, and oriented. Afebrile at time of examination. No pallor, icterus, cyanosis, clubbing, lymphadenopathy, or oedema. Capillary refill time < 2 seconds. Hydration adequate.';

export const SYSTEMIC_EXAM_NORMAL =
  'Respiratory system: Air entry equal bilaterally, no added sounds. Cardiovascular: S1 S2 heard, no murmur. Abdomen: Soft, non-tender, no organomegaly. CNS: Tone and reflexes normal, no meningeal signs.';

export interface AbnormalFinding {
  id: string;
  label: string;
  text: string;
}

export const ABNORMAL_FINDINGS: AbnormalFinding[] = [
  { id: 'pallor', label: 'Pallor', text: 'Pallor present.' },
  { id: 'cyanosis', label: 'Cyanosis', text: 'Peripheral/central cyanosis noted.' },
  { id: 'dehydration-mild', label: 'Mild Dehydration', text: 'Mild dehydration — sunken eyes, slightly dry mucosa, skin turgor mildly reduced.' },
  { id: 'dehydration-moderate', label: 'Moderate Dehydration', text: 'Moderate dehydration — sunken eyes, dry mouth, decreased skin turgor, CRT 2-3 seconds.' },
  { id: 'wheeze', label: 'Wheeze', text: 'Bilateral expiratory wheeze on auscultation.' },
  { id: 'crackles', label: 'Crackles', text: 'Crepitations / crackles noted on auscultation.' },
  { id: 'subcostal', label: 'Subcostal Retractions', text: 'Subcostal / intercostal retractions present.' },
  { id: 'pharyngitis', label: 'Pharyngitis', text: 'Throat congested, pharynx inflamed. Tonsils enlarged. No exudate.' },
  { id: 'lymphadenopathy', label: 'Lymphadenopathy', text: 'Cervical lymphadenopathy noted — non-tender, soft.' },
  { id: 'hepatomegaly', label: 'Hepatomegaly', text: 'Liver palpable ___ cm below costal margin in MCL.' },
  { id: 'splenomegaly', label: 'Splenomegaly', text: 'Spleen palpable ___ cm below costal margin.' },
  { id: 'rash-desc', label: 'Rash', text: 'Rash present — ___ over ___.' },
];

// ─── Advice Templates ──────────────────────────────────────────────────────

export interface AdviceTemplate {
  id: string;
  label: string;
  text: string;
}

// ⚠️ PLACEHOLDER — Review and personalise all advice text.
export const ADVICE_TEMPLATES: AdviceTemplate[] = [
  {
    id: 'viral-fever',
    label: 'Viral Fever Advice',
    text: `• Give paracetamol for fever >38.5°C only. Do not give for every low-grade fever.
• Ensure adequate fluid intake — oral fluids frequently.
• Tepid sponging if fever is high and child is uncomfortable.
• Light, easily digestible diet. Do not force feed.
• RETURN IMMEDIATELY if: high fever not responding to paracetamol, child becomes drowsy or unresponsive, seizure occurs, rash appears, poor urine output, severe vomiting.
• Review as advised.`,
  },
  {
    id: 'diarrhea-vomiting',
    label: 'Diarrhoea / Vomiting Advice',
    text: `• Give ORS (oral rehydration solution) in small, frequent sips — do not give large amounts at once.
• Continue breastfeeding if applicable — do not stop.
• Age-appropriate diet: BRAT diet (banana, rice, applesauce, toast) for older children.
• Avoid fruit juices, carbonated drinks, sugary drinks.
• Wash hands thoroughly after nappy changes.
• RETURN IMMEDIATELY if: blood in stool, no urine for 6+ hours, sunken eyes / fontanelle, excessive crying / lethargy, vomiting worsens.`,
  },
  {
    id: 'cough-cold',
    label: 'Cough / Cold Advice',
    text: `• Steam inhalation (with adult supervision) for nasal congestion relief.
• Honey (1 tsp) for cough if child >1 year — do not give honey to infants.
• Saline nasal drops for blocked nose. Suction with bulb syringe for infants.
• Keep head slightly elevated during sleep.
• Avoid cold drinks and exposure to smoke / dust.
• Antibiotics are NOT needed for viral colds. Do not insist on them.
• RETURN if: breathing difficulty, high persistent fever, ear pain, child unusually drowsy.`,
  },
  {
    id: 'post-antibiotic',
    label: 'Post-Antibiotic Advice',
    text: `• Complete the full course of antibiotics even if child feels better.
• Do not stop antibiotic early — it can lead to treatment failure.
• Give antibiotic at regular intervals as prescribed. Set a phone reminder if needed.
• If rash, hives, or swelling appears after starting antibiotic, stop and return immediately.
• Probiotic (yogurt or prescribed) may help reduce antibiotic-associated diarrhoea.
• Review as advised.`,
  },
];

// ─── Investigation Chips ────────────────────────────────────────────────────

export interface InvestigationChip {
  id: string;
  label: string;
  fullName: string;
}

export const INVESTIGATION_CHIPS: InvestigationChip[] = [
  { id: 'cbc', label: 'CBC', fullName: 'Complete Blood Count (CBC)' },
  { id: 'crp', label: 'CRP', fullName: 'C-Reactive Protein (CRP)' },
  { id: 'urine-routine', label: 'Urine R/E', fullName: 'Urine Routine/Microscopy' },
  { id: 'blood-culture', label: 'Blood Culture', fullName: 'Blood Culture & Sensitivity' },
  { id: 'electrolytes', label: 'Electrolytes', fullName: 'Serum Electrolytes (Na, K, Cl)' },
  { id: 'xray-chest', label: 'X-ray Chest', fullName: 'X-ray Chest PA view' },
  { id: 'lft', label: 'LFT', fullName: 'Liver Function Tests (LFT)' },
  { id: 'kft', label: 'KFT', fullName: 'Kidney Function Tests (KFT / RFT)' },
  { id: 'malaria-dengue', label: 'Malaria/Dengue', fullName: 'Malaria Antigen + Dengue NS1/IgM/IgG' },
  { id: 'stool-routine', label: 'Stool R/E', fullName: 'Stool Routine/Microscopy' },
  { id: 'blood-glucose', label: 'Blood Glucose', fullName: 'Random Blood Glucose' },
  { id: 'widal', label: 'Widal', fullName: 'Widal Test' },
];

// ─── Clinic Letterhead (edit with real details before go-live) ──────────────

export const CLINIC_DETAILS = {
  doctorName: 'Dr. [Your Name]',
  qualifications: 'MBBS, MD (Paediatrics)',
  regNumber: 'Reg. No.: ________',
  clinicName: '[Clinic Name]',
  address: '[Clinic Address, City — PIN]',
  phone: 'Phone: __________',
  timings: 'OPD Timings: Mon–Sat, 10:00 AM – 1:00 PM & 5:00 PM – 8:00 PM',
};
