// ⚠️ PLACEHOLDER LIST — Edit/extend this array with your personal top-diagnoses.
// This list drives the fuzzy-search dropdown in the Diagnosis section.
// Format: { label, category, icdHint? }

export interface DiagnosisEntry {
  label: string;
  category: string;
  icdHint?: string;  // optional ICD-10 hint for future reference
}

export const DIAGNOSES: DiagnosisEntry[] = [
  // Fever / Infections
  { label: 'Viral Fever', category: 'Infections', icdHint: 'A09.9' },
  { label: 'Dengue Fever (suspected)', category: 'Infections', icdHint: 'A90' },
  { label: 'Malaria (suspected)', category: 'Infections', icdHint: 'B54' },
  { label: 'Typhoid Fever', category: 'Infections', icdHint: 'A01.0' },
  { label: 'Urinary Tract Infection', category: 'Infections', icdHint: 'N39.0' },
  { label: 'Sepsis (suspected)', category: 'Infections' },

  // Respiratory
  { label: 'Acute Nasopharyngitis (Common Cold)', category: 'Respiratory', icdHint: 'J00' },
  { label: 'Acute Pharyngitis', category: 'Respiratory', icdHint: 'J02.9' },
  { label: 'Acute Tonsillitis', category: 'Respiratory', icdHint: 'J03.9' },
  { label: 'Acute Otitis Media', category: 'Respiratory', icdHint: 'H66.9' },
  { label: 'Acute Bronchitis', category: 'Respiratory', icdHint: 'J20.9' },
  { label: 'Bronchiolitis', category: 'Respiratory', icdHint: 'J21.9' },
  { label: 'Pneumonia', category: 'Respiratory', icdHint: 'J18.9' },
  { label: 'Asthma — Acute Exacerbation', category: 'Respiratory', icdHint: 'J45.1' },
  { label: 'Viral Upper Respiratory Infection', category: 'Respiratory', icdHint: 'J06.9' },
  { label: 'Allergic Rhinitis', category: 'Respiratory', icdHint: 'J30.4' },
  { label: 'Croup (Laryngotracheobronchitis)', category: 'Respiratory', icdHint: 'J05.0' },

  // Gastrointestinal
  { label: 'Acute Gastroenteritis', category: 'Gastrointestinal', icdHint: 'A09' },
  { label: 'Acute Diarrhea', category: 'Gastrointestinal', icdHint: 'A09' },
  { label: 'Acute Vomiting / Nausea', category: 'Gastrointestinal' },
  { label: 'Dehydration — Mild', category: 'Gastrointestinal' },
  { label: 'Dehydration — Moderate', category: 'Gastrointestinal' },
  { label: 'Constipation', category: 'Gastrointestinal', icdHint: 'K59.0' },
  { label: 'Abdominal Pain (Functional)', category: 'Gastrointestinal' },
  { label: 'GERD / Reflux', category: 'Gastrointestinal', icdHint: 'K21.9' },

  // Neurological
  { label: 'Febrile Seizure — Simple', category: 'Neurological', icdHint: 'R56.0' },
  { label: 'Febrile Seizure — Complex', category: 'Neurological', icdHint: 'R56.0' },
  { label: 'Epilepsy — Follow-up', category: 'Neurological', icdHint: 'G40' },
  { label: 'Developmental Delay', category: 'Neurological' },

  // Dermatology
  { label: 'Atopic Dermatitis / Eczema', category: 'Dermatology', icdHint: 'L20.9' },
  { label: 'Urticaria', category: 'Dermatology', icdHint: 'L50.9' },
  { label: 'Impetigo', category: 'Dermatology', icdHint: 'L01.0' },
  { label: 'Scabies', category: 'Dermatology', icdHint: 'B86' },
  { label: 'Chickenpox (Varicella)', category: 'Dermatology', icdHint: 'B01.9' },
  { label: 'Hand Foot Mouth Disease', category: 'Dermatology', icdHint: 'B08.4' },

  // Nutrition / Growth
  { label: 'Iron Deficiency Anemia', category: 'Nutrition / Growth', icdHint: 'D50.9' },
  { label: 'Protein Energy Malnutrition', category: 'Nutrition / Growth', icdHint: 'E46' },
  { label: 'Vitamin D Deficiency / Rickets', category: 'Nutrition / Growth', icdHint: 'E55.0' },

  // Well child / Other
  { label: 'Well Child Visit', category: 'Well Child' },
  { label: 'Vaccination Visit', category: 'Well Child' },
  { label: 'Neonatal Jaundice', category: 'Neonatal', icdHint: 'P59.9' },
];
