import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Fuse from 'fuse.js';
import { db, getVisitsForPatient } from '../../db';
import type { Patient, Visit } from '../../types';
import { calculateAge } from '../../hooks/useAgeCalc';
import type { ConsultationActions } from '../../hooks/useConsultation';
import { ABNORMAL_FINDINGS } from '../../config/templates';

interface Props {
  onLoadPatient: ConsultationActions['loadPatientForNewVisit'];
  onNavigateToConsult: () => void;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function timeSince(iso: string) {
  const d = new Date(iso);
  const diffDays = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}m ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

// ─── Past visit detail panel ─────────────────────────────────────────────────

function VisitDetail({ visit, onClose }: { visit: Visit; onClose: () => void }) {
  const complaints = [
    ...visit.chiefComplaints.map(c => c.text),
    ...(visit.freeComplaint ? [visit.freeComplaint] : []),
  ];

  const flaggedFindings = visit.examination.abnormalFlags
    .map(id => ABNORMAL_FINDINGS.find(f => f.id === id)?.text)
    .filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <p className="text-sm font-bold text-slate-800">Visit — {fmtDate(visit.date)}</p>
            <p className="text-xs text-slate-500">{visit.time} · {timeSince(visit.date)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-2xl leading-none w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4 text-sm">

          {/* Vitals strip */}
          {Object.values(visit.vitals).some(v => v && v !== 'F') && (
            <div className="flex flex-wrap gap-3 bg-slate-50 rounded-lg px-3 py-2 text-xs text-slate-600">
              {visit.vitals.weight && <span>Wt: <strong>{visit.vitals.weight} kg</strong></span>}
              {visit.vitals.temperature && <span>T: <strong>{visit.vitals.temperature}°{visit.vitals.tempUnit}</strong></span>}
              {visit.vitals.pulse && <span>PR: <strong>{visit.vitals.pulse}</strong></span>}
              {visit.vitals.rr && <span>RR: <strong>{visit.vitals.rr}</strong></span>}
              {visit.vitals.spo2 && <span>SpO₂: <strong>{visit.vitals.spo2}%</strong></span>}
              {visit.vitals.bp && <span>BP: <strong>{visit.vitals.bp}</strong></span>}
            </div>
          )}

          {/* Chief Complaint */}
          {complaints.length > 0 && (
            <DetailSection title="Chief Complaint">
              {complaints.map((c, i) => <p key={i} className="text-slate-700">{c}</p>)}
            </DetailSection>
          )}

          {/* Diagnosis */}
          {visit.diagnoses.length > 0 && (
            <DetailSection title="Diagnosis">
              <div className="flex flex-wrap gap-1.5">
                {visit.diagnoses.map((d, i) => (
                  <span key={i} className="bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full px-2.5 py-0.5 text-xs font-medium">
                    {d}
                  </span>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Examination (abnormal findings only to keep it compact) */}
          {(visit.examination.generalText || flaggedFindings.length > 0) && (
            <DetailSection title="Examination">
              {visit.examination.generalText && (
                <p className="text-slate-600 text-xs leading-relaxed">{visit.examination.generalText}</p>
              )}
              {flaggedFindings.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {flaggedFindings.map((f, i) => (
                    <li key={i} className="text-red-600 text-xs">⚠ {f}</li>
                  ))}
                </ul>
              )}
            </DetailSection>
          )}

          {/* Prescription */}
          {visit.prescriptions.length > 0 && (
            <DetailSection title={`Prescription (${visit.prescriptions.length} drug${visit.prescriptions.length !== 1 ? 's' : ''})`}>
              <ol className="space-y-1 list-decimal list-inside">
                {visit.prescriptions.map((p, i) => (
                  <li key={i} className="text-slate-700">{p.instructions}</li>
                ))}
              </ol>
            </DetailSection>
          )}

          {/* Investigations */}
          {visit.investigations.length > 0 && (
            <DetailSection title="Investigations">
              <div className="flex flex-wrap gap-1.5">
                {visit.investigations.map((inv, i) => (
                  <span key={i} className="bg-cyan-50 text-cyan-700 border border-cyan-200 rounded-full px-2 py-0.5 text-xs">{inv}</span>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Vaccines given */}
          {visit.givenVaccines?.length > 0 && (
            <DetailSection title="Vaccines Given">
              <div className="flex flex-wrap gap-1.5">
                {visit.givenVaccines.map((id, i) => (
                  <span key={i} className="bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5 text-xs">{id}</span>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Advice */}
          {visit.advice && (
            <DetailSection title="Advice">
              <pre className="text-xs text-slate-600 whitespace-pre-wrap font-sans">{visit.advice}</pre>
            </DetailSection>
          )}

          {/* Follow-up */}
          {visit.followUpDate && (
            <DetailSection title="Follow-up">
              <p className="text-slate-700 font-medium">{fmtDate(visit.followUpDate)}</p>
            </DetailSection>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">{title}</p>
      <div>{children}</div>
    </div>
  );
}

// ─── Visit history row (compact) ────────────────────────────────────────────

function VisitRow({ visit, onView }: { visit: Visit; onView: () => void }) {
  const diagnoses = visit.diagnoses.slice(0, 2);
  const moreCount = visit.diagnoses.length - 2;
  const complaints = [
    ...visit.chiefComplaints.map(c => c.text),
    ...(visit.freeComplaint ? [visit.freeComplaint] : []),
  ].slice(0, 1);

  return (
    <button
      onClick={onView}
      className="w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all group"
    >
      {/* Date column */}
      <div className="flex-shrink-0 w-16 text-center">
        <p className="text-xs font-bold text-slate-700">
          {new Date(visit.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </p>
        <p className="text-xs text-slate-400">
          {new Date(visit.date).getFullYear()}
        </p>
        <p className="text-xs text-blue-500 mt-0.5">{timeSince(visit.date)}</p>
      </div>

      {/* Content column */}
      <div className="flex-1 min-w-0">
        {complaints.length > 0 && (
          <p className="text-xs text-slate-500 truncate mb-0.5">{complaints[0]}</p>
        )}
        {diagnoses.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {diagnoses.map((d, i) => (
              <span key={i} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-2 py-0.5 font-medium truncate max-w-[160px]">
                {d}
              </span>
            ))}
            {moreCount > 0 && (
              <span className="text-xs text-slate-400">+{moreCount} more</span>
            )}
          </div>
        ) : (
          <span className="text-xs text-slate-400 italic">No diagnosis recorded</span>
        )}
        <div className="flex gap-3 mt-1 text-xs text-slate-400">
          {visit.prescriptions.length > 0 && <span>{visit.prescriptions.length} drug{visit.prescriptions.length !== 1 ? 's' : ''}</span>}
          {visit.vitals.weight && <span>Wt: {visit.vitals.weight} kg</span>}
          {visit.followUpDate && <span>F/U: {fmtDate(visit.followUpDate)}</span>}
        </div>
      </div>

      <span className="text-slate-300 group-hover:text-blue-400 text-sm self-center flex-shrink-0">›</span>
    </button>
  );
}

// ─── Patient card ─────────────────────────────────────────────────────────────

function PatientCard({
  patient,
  isExpanded,
  onToggle,
  onNewVisit,
}: {
  patient: Patient;
  isExpanded: boolean;
  onToggle: () => void;
  onNewVisit: () => void;
}) {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);

  const age = useMemo(() => calculateAge(patient.dob), [patient.dob]);

  useEffect(() => {
    if (!isExpanded || !patient.id) return;
    setLoadingVisits(true);
    getVisitsForPatient(patient.id)
      .then(setVisits)
      .finally(() => setLoadingVisits(false));
  }, [isExpanded, patient.id]);

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Patient header row */}
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Avatar */}
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${patient.sex === 'F' ? 'bg-pink-500' : 'bg-blue-600'}`}>
            {patient.name.charAt(0).toUpperCase() || '?'}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0" onClick={onToggle} role="button">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-slate-800 text-sm truncate">{patient.name}</p>
              <span className="text-xs text-slate-400 font-mono">#{patient.opdNumber}</span>
              {patient.sex && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${patient.sex === 'F' ? 'bg-pink-50 text-pink-600' : 'bg-blue-50 text-blue-600'}`}>
                  {patient.sex === 'M' ? '♂ Male' : '♀ Female'}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-slate-400 mt-0.5">
              {age && <span>{age.display} old</span>}
              {patient.dob && <span>DOB: {fmtDate(patient.dob)}</span>}
              {patient.mobile && <span>📱 {patient.mobile}</span>}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={e => { e.stopPropagation(); onNewVisit(); }}
              className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:scale-95 transition-all whitespace-nowrap"
            >
              + New Visit
            </button>
            <button
              onClick={onToggle}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50 text-sm"
            >
              {isExpanded ? '▲' : '▼'}
            </button>
          </div>
        </div>

        {/* Expanded: visit history */}
        {isExpanded && (
          <div className="border-t border-slate-100">
            {loadingVisits ? (
              <div className="px-4 py-6 text-center text-sm text-slate-400">Loading visits…</div>
            ) : visits.length === 0 ? (
              <div className="px-4 py-4 text-sm text-slate-400 italic">No visits recorded yet.</div>
            ) : (
              <div className="px-2 py-2 space-y-0.5">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide px-3 py-1">
                  {visits.length} visit{visits.length !== 1 ? 's' : ''} on record
                </p>
                {visits.map(v => (
                  <VisitRow
                    key={v.id}
                    visit={v}
                    onView={() => setSelectedVisit(v)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Visit detail modal */}
      {selectedVisit && (
        <VisitDetail
          visit={selectedVisit}
          onClose={() => setSelectedVisit(null)}
        />
      )}
    </>
  );
}

// ─── Main PatientSearch component ────────────────────────────────────────────

export function PatientSearch({ onLoadPatient, onNavigateToConsult }: Props) {
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'opd'>('recent');
  const inputRef = useRef<HTMLInputElement>(null);

  // Load all patients on mount
  useEffect(() => {
    db.patients.toArray()
      .then(all => setPatients(all))
      .finally(() => setLoading(false));
  }, []);

  // Fuse.js instance — recreates when patients list changes
  const fuse = useMemo(() => new Fuse(patients, {
    keys: ['name', 'mobile', 'opdNumber', 'address'],
    threshold: 0.35,
    minMatchCharLength: 1,
  }), [patients]);

  // Search + sort
  const results = useMemo(() => {
    let list: Patient[] = query.trim().length >= 1
      ? fuse.search(query).map(r => r.item)
      : [...patients];

    if (!query.trim()) {
      if (sortBy === 'name') {
        list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === 'opd') {
        list = list.slice().sort((a, b) => (a.opdNumber ?? '').localeCompare(b.opdNumber ?? '', undefined, { numeric: true }));
      } else {
        // recent: sort by createdAt desc
        list = list.slice().sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
      }
    }
    return list;
  }, [query, patients, fuse, sortBy]);

  const handleNewVisit = useCallback((patient: Patient) => {
    onLoadPatient(patient);
    onNavigateToConsult();
  }, [onLoadPatient, onNavigateToConsult]);

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex gap-3 items-center">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by name, mobile, or OPD number…"
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            {query && (
              <button
                onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-lg leading-none"
              >
                ×
              </button>
            )}
          </div>

          {/* Sort */}
          {!query && (
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm rounded-lg border border-slate-200 px-2 py-2.5 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="recent">Most recent</option>
              <option value="name">Name A–Z</option>
              <option value="opd">OPD number</option>
            </select>
          )}
        </div>

        {/* Stats */}
        <div className="mt-2 flex gap-4 text-xs text-slate-400">
          <span>{patients.length} patient{patients.length !== 1 ? 's' : ''} on record</span>
          {query && <span>{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</span>}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading patient records…</div>
      ) : patients.length === 0 ? (
        <EmptyState />
      ) : results.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-6 py-10 text-center">
          <p className="text-slate-500 font-medium">No patients found for "{query}"</p>
          <p className="text-sm text-slate-400 mt-1">Try name, mobile number, or OPD number.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {results.map(patient => (
            <PatientCard
              key={patient.id}
              patient={patient}
              isExpanded={expandedId === patient.id}
              onToggle={() => setExpandedId(prev => prev === patient.id ? null : (patient.id ?? null))}
              onNewVisit={() => handleNewVisit(patient)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl px-6 py-14 text-center">
      <p className="text-3xl mb-3">🗂️</p>
      <p className="font-semibold text-slate-600">No patient records yet</p>
      <p className="text-sm text-slate-400 mt-1 max-w-xs mx-auto">
        Patients are saved automatically when you click <strong>Save &amp; Print</strong> in a consultation.
        Complete a consultation first to see records here.
      </p>
    </div>
  );
}
