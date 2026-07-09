// ─── Patient ───────────────────────────────────────────────────────────────

export interface PatientDetails {
  name: string;
  dob: string;           // ISO date string
  sex: 'M' | 'F' | '';
  weight: string;        // kg, string so field can be empty
  height: string;        // cm
  headCircumference: string; // cm
  showHC: boolean;       // toggle for infants
  address: string;
  mobile: string;
  opdNumber: string;
  date: string;          // ISO date
  time: string;          // HH:MM
}

// ─── Vitals ────────────────────────────────────────────────────────────────

export interface Vitals {
  weight: string;        // kg (may differ from patient details if re-measured)
  temperature: string;
  tempUnit: 'F' | 'C';
  pulse: string;         // bpm
  rr: string;            // breaths/min
  spo2: string;          // %
  bp: string;            // e.g. "100/70"
}

// ─── Chief Complaint ───────────────────────────────────────────────────────

export interface ComplaintItem {
  id: string;
  chipId: string;        // which chip generated it
  text: string;          // full editable text including blanks
  segments: TextSegment[]; // structured segments for inline editing
}

export type TextSegment =
  | { type: 'static'; text: string }
  | { type: 'blank'; id: string; value: string; placeholder: string };

// ─── History ───────────────────────────────────────────────────────────────

export interface HistoryItem {
  id: string;
  templateId: string;
  text: string;
}

// ─── Examination ───────────────────────────────────────────────────────────

export interface ExaminationData {
  generalText: string;
  systemicText: string;
  abnormalFlags: string[];
}

// ─── Prescription ──────────────────────────────────────────────────────────

export interface PrescriptionItem {
  id: string;
  drugId: string;
  drugName: string;
  formulation: string;     // e.g. "syrup 250mg/5mL"
  calculatedDose: string;  // e.g. "6 mL"
  frequency: string;       // e.g. "every 6 hours"
  duration: string;        // e.g. "5 days"
  instructions: string;    // full display string (editable)
  weight: number;          // weight used for calculation
  isEdited: boolean;       // true if doctor manually overrode auto-calc
}

// ─── Visit (stored in IndexedDB) ───────────────────────────────────────────

export interface Visit {
  id?: number;
  patientId: number;
  date: string;
  time: string;
  chiefComplaints: ComplaintItem[];
  freeComplaint: string;
  history: HistoryItem[];
  freeHistory: string;
  examination: ExaminationData;
  vitals: Vitals;
  diagnoses: string[];
  prescriptions: PrescriptionItem[];
  investigations: string[];
  advice: string;
  followUpDate: string;
  givenVaccines: string[];
  createdAt: string;
}

// ─── Patient record stored in IndexedDB ────────────────────────────────────

export interface Patient {
  id?: number;
  name: string;
  dob: string;
  sex: 'M' | 'F' | '';
  address: string;
  mobile: string;
  opdNumber: string;
  createdAt: string;
}

// ─── Full consultation state (in-memory, current session) ──────────────────

export interface ConsultationState {
  patient: PatientDetails;
  vitals: Vitals;
  chiefComplaints: ComplaintItem[];
  freeComplaint: string;
  history: HistoryItem[];
  freeHistory: string;
  examination: ExaminationData;
  diagnoses: string[];
  prescriptions: PrescriptionItem[];
  investigations: string[];
  advice: string;
  followUpDate: string;
  givenVaccines: string[];    // dose IDs marked as given this visit
  savedVisitId: number | null;
  savedPatientId: number | null;
}
