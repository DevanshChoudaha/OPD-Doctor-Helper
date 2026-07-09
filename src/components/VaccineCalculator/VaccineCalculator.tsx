import { useState, useMemo } from 'react';
import {
  calculateVaccineStatuses, summariseVaccines, groupByMilestone,
  type VaccineStatusEntry, type VaccineStatus,
} from '../../utils/vaccineCalc';
import type { VaccineCategory } from '../../config/iapSchedule';
import { calculateAge } from '../../hooks/useAgeCalc';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  dob: string;
  visitDate: string;
  givenVaccines: string[];
  toggleVaccineGiven: ConsultationActions['toggleVaccineGiven'];
}

// ─── Status styling ─────────────────────────────────────────────────────────

const STATUS_STYLE: Record<VaccineStatus, { badge: string; row: string; label: string }> = {
  overdue:        { badge: 'bg-red-100 text-red-700 border-red-300',    row: 'bg-red-50 border-red-200',    label: 'OVERDUE' },
  due:            { badge: 'bg-green-100 text-green-700 border-green-300', row: 'bg-green-50 border-green-200', label: 'DUE NOW' },
  'due-soon':     { badge: 'bg-amber-100 text-amber-700 border-amber-300', row: 'bg-amber-50 border-amber-200', label: 'DUE SOON' },
  given:          { badge: 'bg-blue-100 text-blue-700 border-blue-300',  row: 'bg-blue-50 border-blue-100',  label: 'GIVEN ✓' },
  upcoming:       { badge: 'bg-slate-100 text-slate-500 border-slate-200', row: 'bg-white border-slate-100', label: 'UPCOMING' },
  'catchup-closed': { badge: 'bg-slate-200 text-slate-400 border-slate-300', row: 'bg-slate-50 border-slate-200', label: 'AGE LIMIT' },
};

const CATEGORY_LABEL: Record<VaccineCategory, string> = {
  mandatory: 'Mandatory',
  recommended: 'Recommended',
  optional: 'Optional',
};

// ─── Single vaccine row ──────────────────────────────────────────────────────

function VaccineRow({
  entry,
  onToggle,
}: {
  entry: VaccineStatusEntry;
  onToggle: () => void;
}) {
  const { dose, status, daysOverdue, daysUntilDue, dueDateDisplay } = entry;
  const style = STATUS_STYLE[status];
  const isActionable = status !== 'upcoming' && status !== 'catchup-closed';

  return (
    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border ${style.row} transition-all`}>
      {/* Checkbox */}
      <button
        onClick={onToggle}
        disabled={status === 'catchup-closed'}
        title={status === 'given' ? 'Click to unmark' : 'Mark as given this visit'}
        className={`w-6 h-6 rounded flex items-center justify-center border-2 flex-shrink-0 transition-all ${
          status === 'given'
            ? 'bg-blue-600 border-blue-600 text-white'
            : status === 'catchup-closed'
            ? 'border-slate-200 bg-slate-100 cursor-not-allowed'
            : 'border-slate-300 hover:border-blue-500 hover:bg-blue-50'
        }`}
      >
        {status === 'given' && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Vaccine info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-sm font-semibold ${status === 'given' ? 'text-blue-700 line-through' : status === 'catchup-closed' ? 'text-slate-400' : 'text-slate-800'}`}>
            {dose.vaccine}
          </span>
          <span className="text-xs text-slate-400">{dose.doseLabel}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded-full border font-medium ${
            dose.category === 'mandatory' ? 'bg-purple-50 text-purple-600 border-purple-200' :
            dose.category === 'recommended' ? 'bg-cyan-50 text-cyan-600 border-cyan-200' :
            'bg-slate-50 text-slate-500 border-slate-200'
          }`}>
            {CATEGORY_LABEL[dose.category]}
          </span>
          {dose.route && (
            <span className="text-xs text-slate-400">({dose.route})</span>
          )}
        </div>

        <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-2">
          <span>Due: {dueDateDisplay}</span>
          {daysOverdue != null && status === 'overdue' && (
            <span className="text-red-600 font-medium">
              {daysOverdue < 7
                ? `${daysOverdue}d overdue`
                : daysOverdue < 30
                ? `${Math.round(daysOverdue / 7)}w overdue`
                : `${Math.round(daysOverdue / 30)}m overdue`}
              {' — give now'}
            </span>
          )}
          {daysUntilDue != null && status === 'due-soon' && (
            <span className="text-amber-600 font-medium">Due in {daysUntilDue}d</span>
          )}
          {dose.notes && isActionable && (
            <span className="text-slate-400 italic">{dose.notes}</span>
          )}
        </div>
      </div>

      {/* Status badge */}
      <span className={`text-xs px-2 py-1 rounded-full border font-bold flex-shrink-0 ${style.badge}`}>
        {style.label}
      </span>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

type ViewMode = 'actionable' | 'full';
type FilterCategory = 'all' | VaccineCategory;

export function VaccineCalculator({ dob, visitDate, givenVaccines, toggleVaccineGiven }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('actionable');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [expandedMilestones, setExpandedMilestones] = useState<Set<string>>(new Set());

  const age = useMemo(() => calculateAge(dob, visitDate), [dob, visitDate]);
  const givenSet = useMemo(() => new Set(givenVaccines), [givenVaccines]);

  const allEntries = useMemo(() => {
    if (!dob) return [];
    return calculateVaccineStatuses(dob, givenSet, visitDate);
  }, [dob, givenSet, visitDate]);

  const summary = useMemo(() => summariseVaccines(allEntries), [allEntries]);

  const filtered = useMemo(() => {
    let entries = viewMode === 'actionable'
      ? allEntries.filter(e => e.status !== 'upcoming' && e.status !== 'catchup-closed')
      : allEntries;
    if (filterCategory !== 'all') {
      entries = entries.filter(e => e.dose.category === filterCategory);
    }
    return entries;
  }, [allEntries, viewMode, filterCategory]);

  const grouped = useMemo(() => groupByMilestone(filtered), [filtered]);

  const toggleMilestone = (label: string) => {
    setExpandedMilestones(prev => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  if (!dob) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-6 text-center text-amber-800">
        <p className="font-semibold">Enter Date of Birth in Patient Details to use the vaccine calculator.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ── Summary banners ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard
          value={summary.overdue}
          label="Overdue"
          color="red"
          icon="⚠️"
          onClick={() => setViewMode('actionable')}
        />
        <SummaryCard
          value={summary.due}
          label="Due today"
          color="green"
          icon="💉"
          onClick={() => setViewMode('actionable')}
        />
        <SummaryCard
          value={summary.dueSoon}
          label="Due in 2 wks"
          color="amber"
          icon="📅"
          onClick={() => setViewMode('actionable')}
        />
        <SummaryCard
          value={summary.given}
          label="Given this visit"
          color="blue"
          icon="✅"
          onClick={() => {}}
        />
      </div>

      {/* ── Patient age + controls ───────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            {age && (
              <>
                Age: <strong className="text-blue-700">{age.display}</strong>
                <span className="text-slate-400 ml-2">({age.totalMonths} months, {age.totalMonths * 30 + age.days} days)</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {/* View toggle */}
            <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs">
              <button
                onClick={() => setViewMode('actionable')}
                className={`px-3 py-1.5 font-medium transition-colors ${viewMode === 'actionable' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                Actionable only
              </button>
              <button
                onClick={() => setViewMode('full')}
                className={`px-3 py-1.5 font-medium transition-colors ${viewMode === 'full' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                Full schedule
              </button>
            </div>

            {/* Category filter */}
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value as FilterCategory)}
              className="text-xs rounded-lg border border-slate-200 px-2 py-1.5 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="all">All categories</option>
              <option value="mandatory">Mandatory only</option>
              <option value="recommended">Recommended only</option>
              <option value="optional">Optional only</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Vaccine list grouped by milestone ───────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-8 text-center text-slate-500">
          <p className="text-lg font-medium">All caught up! 🎉</p>
          <p className="text-sm mt-1">No vaccines are due or overdue for this visit.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...grouped.entries()].map(([milestone, entries]) => {
            const hasOverdue = entries.some(e => e.status === 'overdue');
            const hasDue = entries.some(e => e.status === 'due');
            const isExpanded = viewMode === 'full'
              ? true
              : (hasOverdue || hasDue || expandedMilestones.has(milestone));
            const isDueSoon = entries.some(e => e.status === 'due-soon');

            return (
              <div key={milestone} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {/* Milestone header */}
                <button
                  onClick={() => viewMode !== 'full' && toggleMilestone(milestone)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors ${
                    viewMode === 'full' ? 'cursor-default' : 'hover:bg-slate-50'
                  } ${hasOverdue ? 'bg-red-50' : hasDue ? 'bg-green-50' : isDueSoon ? 'bg-amber-50' : 'bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-700">{milestone}</span>
                    <div className="flex gap-1">
                      {hasOverdue && <span className="text-xs bg-red-100 text-red-600 border border-red-200 px-1.5 py-0.5 rounded-full font-medium">{entries.filter(e => e.status === 'overdue').length} overdue</span>}
                      {hasDue && <span className="text-xs bg-green-100 text-green-600 border border-green-200 px-1.5 py-0.5 rounded-full font-medium">{entries.filter(e => e.status === 'due').length} due</span>}
                      {isDueSoon && !hasDue && !hasOverdue && <span className="text-xs bg-amber-100 text-amber-600 border border-amber-200 px-1.5 py-0.5 rounded-full font-medium">due soon</span>}
                    </div>
                  </div>
                  {viewMode !== 'full' && (
                    <span className="text-slate-400 text-sm">{isExpanded ? '▲' : '▼'}</span>
                  )}
                </button>

                {/* Vaccine rows */}
                {isExpanded && (
                  <div className="px-3 py-2 space-y-1.5">
                    {entries.map(entry => (
                      <VaccineRow
                        key={entry.dose.id}
                        entry={entry}
                        onToggle={() => toggleVaccineGiven(entry.dose.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Given this visit summary ─────────────────────────────────────────── */}
      {summary.given > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
          <p className="text-sm font-semibold text-blue-700 mb-1">
            Vaccines given this visit ({summary.given}):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allEntries
              .filter(e => e.status === 'given')
              .map(e => (
                <span key={e.dose.id} className="text-xs bg-blue-600 text-white rounded-full px-2.5 py-1 font-medium">
                  {e.dose.shortName}
                </span>
              ))
            }
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-slate-400 px-1">
        ⚠️ IAP Immunization Schedule 2023. Verify against current IAP circular before clinical decisions.
        Catch-up schedules, missed doses, and special circumstances may require individualized assessment.
      </p>
    </div>
  );
}

// ─── Summary card ────────────────────────────────────────────────────────────

function SummaryCard({
  value, label, color, icon, onClick,
}: {
  value: number; label: string; color: string; icon: string; onClick: () => void;
}) {
  const colors: Record<string, string> = {
    red: 'bg-red-50 border-red-200 text-red-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
  };

  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-4 text-left hover:shadow-sm active:scale-95 transition-all ${colors[color]}`}
    >
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs font-medium mt-0.5 opacity-80">{icon} {label}</div>
    </button>
  );
}
