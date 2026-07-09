import { Section } from '../common/Section';
import { ABNORMAL_FINDINGS } from '../../config/templates';
import type { ExaminationData } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  examination: ExaminationData;
  fillNormalExam: ConsultationActions['fillNormalExam'];
  updateExam: ConsultationActions['updateExam'];
  toggleAbnormalFlag: ConsultationActions['toggleAbnormalFlag'];
}

export function ExaminationSection({ examination, fillNormalExam, updateExam, toggleAbnormalFlag }: Props) {
  return (
    <Section id="examination" title="Examination">
      <div className="space-y-4">
        {/* Quick fill buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={fillNormalExam}
            className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 active:scale-95 transition-all"
          >
            ✓ Fill Normal Examination
          </button>
          <button
            onClick={() => updateExam({ generalText: '', systemicText: '', abnormalFlags: [] })}
            className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-600 text-sm hover:bg-slate-50 active:scale-95"
          >
            Clear
          </button>
        </div>

        {/* Abnormal findings chips */}
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
            Toggle Abnormal Findings (appends to/overrides normal exam)
          </p>
          <div className="flex flex-wrap gap-2">
            {ABNORMAL_FINDINGS.map(finding => {
              const active = examination.abnormalFlags.includes(finding.id);
              return (
                <button
                  key={finding.id}
                  onClick={() => toggleAbnormalFlag(finding.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    active
                      ? 'bg-red-100 text-red-700 border-red-400'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-red-50 hover:border-red-300'
                  }`}
                >
                  {active ? '✓ ' : ''}{finding.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* General examination text */}
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wide block mb-1">
            General Examination
          </label>
          <textarea
            value={examination.generalText}
            onChange={e => updateExam({ generalText: e.target.value })}
            placeholder="General examination findings..."
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>

        {/* Systemic examination */}
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wide block mb-1">
            Systemic Examination
          </label>
          <textarea
            value={examination.systemicText}
            onChange={e => updateExam({ systemicText: e.target.value })}
            placeholder="Systemic examination findings..."
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>

        {/* Show flagged abnormal findings */}
        {examination.abnormalFlags.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2">Flagged Findings</p>
            <ul className="space-y-1">
              {examination.abnormalFlags.map(flagId => {
                const f = ABNORMAL_FINDINGS.find(a => a.id === flagId);
                return f ? <li key={flagId} className="text-sm text-red-700">• {f.text}</li> : null;
              })}
            </ul>
          </div>
        )}
      </div>
    </Section>
  );
}
