import { useState, useMemo, useRef, useEffect } from 'react';
import Fuse from 'fuse.js';
import { Section } from '../common/Section';
import { MEDICINES } from '../../config/medicines';
import type { PrescriptionItem } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  prescriptions: PrescriptionItem[];
  addPrescription: ConsultationActions['addPrescription'];
  updatePrescription: ConsultationActions['updatePrescription'];
  removePrescription: ConsultationActions['removePrescription'];
}

const fuse = new Fuse(MEDICINES, { threshold: 0.4, minMatchCharLength: 1 });

export function PrescriptionSection({
  prescriptions,
  addPrescription,
  updatePrescription,
  removePrescription,
}: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return fuse.search(query).slice(0, 8).map(r => r.item);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addDrug = (name: string) => {
    addPrescription({
      id: `rx-${Date.now()}`,
      drugName: name,
      instructions: `${name} — `,
    });
    setQuery('');
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        addDrug(suggestions[0]);
      } else if (query.trim()) {
        addDrug(query.trim());
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <Section id="prescription" title="Prescription">
      {/* Autocomplete input */}
      <div ref={containerRef} className="relative mb-5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">💊</span>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => query && setOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search medicine name and select, or press Enter to add custom…"
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {query && (
              <button
                onClick={() => { setQuery(''); setOpen(false); inputRef.current?.focus(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-lg"
              >
                ×
              </button>
            )}
          </div>
          {query.trim() && (
            <button
              onClick={() => addDrug(query.trim())}
              className="px-4 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 active:scale-95 transition-all whitespace-nowrap"
            >
              + Add
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && suggestions.length > 0 && (
          <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
            {suggestions.map((medicine, i) => (
              <button
                key={i}
                onMouseDown={e => e.preventDefault()}
                onClick={() => addDrug(medicine)}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-purple-50 hover:text-purple-700 border-b border-slate-100 last:border-0 transition-colors"
              >
                {medicine}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Prescription list */}
      {prescriptions.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Rx — {prescriptions.length} drug{prescriptions.length !== 1 ? 's' : ''}
          </p>
          {prescriptions.map((item, i) => (
            <div key={item.id} className="flex gap-2 items-start">
              <span className="text-sm font-bold text-purple-600 w-5 flex-shrink-0 mt-3">{i + 1}.</span>
              <textarea
                value={item.instructions}
                onChange={e => updatePrescription(item.id, { instructions: e.target.value })}
                rows={2}
                className="flex-1 text-sm text-slate-800 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none leading-relaxed"
                placeholder="e.g. Amoxicillin syrup 250mg/5mL — 5 mL TDS × 5 days after food"
              />
              <button
                onClick={() => removePrescription(item.id)}
                className="mt-2 px-2 py-1.5 text-xs rounded border border-red-200 text-red-400 hover:bg-red-50 hover:text-red-600 flex-shrink-0"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400 italic">
          Search a medicine above and select, or type any name and press Enter / "+ Add".
        </p>
      )}
    </Section>
  );
}
