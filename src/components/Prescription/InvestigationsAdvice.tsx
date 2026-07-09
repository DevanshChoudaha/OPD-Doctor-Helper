import { Section } from '../common/Section';
import { INVESTIGATION_CHIPS, ADVICE_TEMPLATES } from '../../config/templates';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface InvProps {
  investigations: string[];
  toggleInvestigation: ConsultationActions['toggleInvestigation'];
}

export function InvestigationsSection({ investigations, toggleInvestigation }: InvProps) {
  return (
    <Section id="investigations" title="Investigations">
      <div className="flex flex-wrap gap-2 mb-3">
        {INVESTIGATION_CHIPS.map(chip => {
          const active = investigations.includes(chip.fullName);
          return (
            <button
              key={chip.id}
              onClick={() => toggleInvestigation(chip.fullName)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                active
                  ? 'bg-cyan-600 text-white border-cyan-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-cyan-50 hover:border-cyan-400 active:scale-95'
              }`}
            >
              {active ? '✓ ' : ''}{chip.label}
            </button>
          );
        })}
      </div>
      {investigations.length > 0 && (
        <ul className="space-y-1">
          {investigations.map((inv, i) => (
            <li key={i} className="text-sm text-slate-700 flex items-center gap-2">
              <span className="text-cyan-500 font-bold">·</span> {inv}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

interface AdviceProps {
  advice: string;
  setAdvice: ConsultationActions['setAdvice'];
}

export function AdviceSection({ advice, setAdvice }: AdviceProps) {
  return (
    <Section id="advice" title="Advice to Parents">
      <div className="flex flex-wrap gap-2 mb-3">
        {ADVICE_TEMPLATES.map(tmpl => (
          <button
            key={tmpl.id}
            onClick={() => setAdvice(advice ? `${advice}\n\n${tmpl.text}` : tmpl.text)}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-emerald-50 hover:border-emerald-400 hover:text-emerald-700 active:scale-95 transition-all"
          >
            + {tmpl.label}
          </button>
        ))}
      </div>
      <textarea
        value={advice}
        onChange={e => setAdvice(e.target.value)}
        placeholder="Advice to parents / guardian..."
        rows={6}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y font-mono"
      />
    </Section>
  );
}

interface FollowupProps {
  followUpDate: string;
  setFollowUpDate: ConsultationActions['setFollowUpDate'];
}

export function FollowUpSection({ followUpDate, setFollowUpDate }: FollowupProps) {
  const today = new Date();
  const addDays = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  const options = [
    { label: 'Review in 2 days', days: 2 },
    { label: 'Review in 5 days', days: 5 },
    { label: 'Review in 1 week', days: 7 },
    { label: 'Review in 2 weeks', days: 14 },
    { label: 'Review in 1 month', days: 30 },
  ];

  const fmt = (iso: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <Section id="follow-up" title="Follow-up">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {options.map(o => (
            <button
              key={o.days}
              onClick={() => setFollowUpDate(addDays(o.days))}
              className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                followUpDate === addDays(o.days)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-blue-50 hover:border-blue-400 active:scale-95'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-500 uppercase tracking-wide font-medium">Custom date</label>
          <input
            type="date"
            value={followUpDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={e => setFollowUpDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {followUpDate && (
            <span className="text-sm font-semibold text-blue-700">{fmt(followUpDate)}</span>
          )}
        </div>
      </div>
    </Section>
  );
}
