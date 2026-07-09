import Dexie, { type Table } from 'dexie';
import type { Patient, Visit } from '../types';

class OpdDatabase extends Dexie {
  patients!: Table<Patient, number>;
  visits!: Table<Visit, number>;

  constructor() {
    super('PediatricOPD');

    this.version(1).stores({
      // Indexed fields only — non-indexed fields stored automatically
      patients: '++id, name, mobile, opdNumber, createdAt',
      visits: '++id, patientId, date, createdAt',
    });
  }
}

export const db = new OpdDatabase();

// ─── Patient helpers ────────────────────────────────────────────────────────

export async function getNextOpdNumber(): Promise<string> {
  const count = await db.patients.count();
  return String(count + 1).padStart(4, '0');
}

export async function upsertPatient(patient: Patient): Promise<number> {
  if (patient.id) {
    await db.patients.put(patient);
    return patient.id;
  }
  return db.patients.add(patient);
}

export async function getAllPatients(): Promise<Patient[]> {
  return db.patients.orderBy('name').toArray();
}

export async function getPatientByOpdNumber(opdNumber: string): Promise<Patient | undefined> {
  return db.patients.where('opdNumber').equals(opdNumber).first();
}

// ─── Visit helpers ──────────────────────────────────────────────────────────

export async function saveVisit(visit: Visit): Promise<number> {
  if (visit.id) {
    await db.visits.put(visit);
    return visit.id;
  }
  return db.visits.add(visit);
}

export async function getVisitsForPatient(patientId: number): Promise<Visit[]> {
  return db.visits
    .where('patientId')
    .equals(patientId)
    .reverse()
    .sortBy('date');
}

export async function getVisitById(id: number): Promise<Visit | undefined> {
  return db.visits.get(id);
}
