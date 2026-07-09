import { IAP_SCHEDULE, type VaccineDose } from '../config/iapSchedule';

export type VaccineStatus =
  | 'given'           // marked as given this visit or past visit
  | 'due'             // within recommended window today
  | 'due-soon'        // due within the next 14 days
  | 'overdue'         // past windowMax but within catchUpMaxDays (give now)
  | 'catchup-closed'  // past catchUpMaxDays (no longer recommended)
  | 'upcoming';       // not yet due

export interface VaccineStatusEntry {
  dose: VaccineDose;
  status: VaccineStatus;
  ageAtDueDays: number;          // scheduledDays
  daysUntilDue: number | null;   // null if past due
  daysOverdue: number | null;    // null if not yet overdue
  dueDateDisplay: string;        // human-readable due date
}

// ─── Calculate actual calendar date for a given age in days from DOB
function addDays(dob: string, days: number): Date {
  const d = new Date(dob);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

// ─── Main calculator
export function calculateVaccineStatuses(
  dob: string,
  givenIds: Set<string>,
  referenceDate?: string,
): VaccineStatusEntry[] {
  const today = referenceDate ? new Date(referenceDate) : new Date();
  today.setHours(0, 0, 0, 0);

  const birth = new Date(dob);
  birth.setHours(0, 0, 0, 0);
  const ageInDays = Math.floor((today.getTime() - birth.getTime()) / 86400000);

  return IAP_SCHEDULE.map(dose => {
    const dueDate = addDays(dob, dose.scheduledDays);
    const catchUpDate = dose.catchUpMaxDays != null
      ? addDays(dob, dose.catchUpMaxDays)
      : null;

    const daysUntilDue = dose.windowMin - ageInDays;   // +ve = future, -ve = past min
    const daysOverdue = ageInDays - dose.windowMax;     // +ve = past window end
    const daysPastCatchUp = catchUpDate
      ? Math.floor((today.getTime() - catchUpDate.getTime()) / 86400000)
      : -1;

    let status: VaccineStatus;

    if (givenIds.has(dose.id)) {
      status = 'given';
    } else if (catchUpDate && daysPastCatchUp > 0) {
      status = 'catchup-closed';
    } else if (daysOverdue > 0) {
      status = 'overdue';
    } else if (ageInDays >= dose.windowMin && ageInDays <= dose.windowMax) {
      status = 'due';
    } else if (daysUntilDue > 0 && daysUntilDue <= 14) {
      status = 'due-soon';
    } else {
      status = 'upcoming';
    }

    return {
      dose,
      status,
      ageAtDueDays: dose.scheduledDays,
      daysUntilDue: daysUntilDue > 0 ? daysUntilDue : null,
      daysOverdue: daysOverdue > 0 ? daysOverdue : null,
      dueDateDisplay: formatDate(dueDate),
    };
  });
}

// ─── Summary counts
export interface VaccineSummary {
  overdue: number;
  due: number;
  dueSoon: number;
  given: number;
  catchupClosed: number;
}

export function summariseVaccines(entries: VaccineStatusEntry[]): VaccineSummary {
  return {
    overdue: entries.filter(e => e.status === 'overdue').length,
    due: entries.filter(e => e.status === 'due').length,
    dueSoon: entries.filter(e => e.status === 'due-soon').length,
    given: entries.filter(e => e.status === 'given').length,
    catchupClosed: entries.filter(e => e.status === 'catchup-closed').length,
  };
}

// ─── Group by milestone for display
export function groupByMilestone(
  entries: VaccineStatusEntry[],
): Map<string, VaccineStatusEntry[]> {
  const map = new Map<string, VaccineStatusEntry[]>();
  for (const entry of entries) {
    const key = entry.dose.milestoneLabel;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(entry);
  }
  return map;
}

// ─── Filter to only "actionable" entries (due/overdue/due-soon)
export function getActionableVaccines(entries: VaccineStatusEntry[]): VaccineStatusEntry[] {
  return entries.filter(e =>
    e.status === 'due' || e.status === 'overdue' || e.status === 'due-soon'
  );
}
