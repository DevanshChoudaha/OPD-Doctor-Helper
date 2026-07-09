import { useId } from 'react';
import { Section } from '../common/Section';
import { HISTORY_TEMPLATES } from '../../config/templates';
import type { HistoryItem } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  history: HistoryItem[];
  freeText: string;
  addHistory: ConsultationActions['addHistory'];
  removeHistory: ConsultationActions['removeHistory'];
  setFreeHistory: ConsultationActions['setFreeHistory'];
}

export function HistorySection({ history, freeText, addHistory, removeHistory, setFreeHistory }: Props) {
  const uid = useId();
  const usedIds = new Set(history.map(h => h.templateId));

  return (
    <Section id="history" title="History">
      <div className="space-y-4">
        {/* Template chips */}
        <div className="flex flex-wrap gap-2">
          {HISTORY_TEMPLATES.map(tmpl => {
            const used = usedIds.has(tmpl.id);
            return (
              <button
                key={tmpl.id}
                onClick={() => {
                  if (used) return;
                  addHistory({ id: `${uid}-${tmpl.id}`, templateId: tmpl.id, text: tmpl.text });
                }}
                disabled={used}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                  used
                    ? 'bg-green-600 text-white border-green-600 opacity-70 cursor-default'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-green-50 hover:border-green-400 hover:text-green-700 active:scale-95'
                }`}
              >
                {tmpl.label}
              </button>
            );
          })}
        </div>

        {/* Active history items */}
        {history.length > 0 && (
          <div className="space-y-2">
            {history.map(item => (
              <div key={item.id} className="flex items-start gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <span className="flex-1 text-sm text-slate-700">{item.text}</span>
                <button
                  onClick={() => removeHistory(item.id)}
                  className="text-slate-400 hover:text-red-500 text-lg leading-none flex-shrink-0"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Free text */}
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wide block mb-1">
            Additional History
          </label>
          <textarea
            value={freeText}
            onChange={e => setFreeHistory(e.target.value)}
            placeholder="Additional history, social history, birth history details..."
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>
      </div>
    </Section>
  );
}
