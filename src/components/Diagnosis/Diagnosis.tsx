import { useState, useRef, useEffect } from 'react';
import Fuse from 'fuse.js';
import { Section } from '../common/Section';
import { DIAGNOSES } from '../../config/diagnoses';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  diagnoses: string[];
  addDiagnosis: ConsultationActions['addDiagnosis'];
  removeDiagnosis: ConsultationActions['removeDiagnosis'];
}

const fuse = new Fuse(DIAGNOSES, {
  keys: ['label', 'category'],
  threshold: 0.4,
  minMatchCharLength: 2,
});

export function DiagnosisSection({ diagnoses, addDiagnosis, removeDiagnosis }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<typeof DIAGNOSES>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length >= 2) {
      const hits = fuse.search(query).map(r => r.item);
      setResults(hits.slice(0, 10));
      setShowDropdown(true);
    } else {
      setResults([]);
      setShowDropdown(false);
    }
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (label: string) => {
    addDiagnosis(label);
    setQuery('');
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      if (results.length > 0) {
        select(results[0].label);
      } else {
        addDiagnosis(query.trim());
        setQuery('');
      }
    }
    if (e.key === 'Escape') setShowDropdown(false);
  };

  return (
    <Section id="diagnosis" title="Diagnosis">
      <div className="space-y-3">
        {/* Search input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => query.length >= 2 && setShowDropdown(true)}
            placeholder='Type diagnosis (e.g. "Pne", "Fever", "Gastro") — Enter to add'
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {showDropdown && results.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-64 overflow-y-auto"
            >
              {results.map((item, i) => (
                <button
                  key={i}
                  onMouseDown={e => { e.preventDefault(); select(item.label); }}
                  className="w-full text-left px-4 py-2.5 hover:bg-blue-50 flex items-center justify-between group border-b border-slate-100 last:border-0"
                >
                  <span className="text-sm text-slate-800 font-medium">{item.label}</span>
                  <span className="text-xs text-slate-400 group-hover:text-blue-500">{item.category}</span>
                </button>
              ))}
              {query.trim() && (
                <button
                  onMouseDown={e => { e.preventDefault(); addDiagnosis(query.trim()); setQuery(''); setShowDropdown(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 border-t border-slate-200 font-medium"
                >
                  + Add "{query.trim()}" as custom diagnosis
                </button>
              )}
            </div>
          )}
        </div>

        {/* Selected diagnoses */}
        {diagnoses.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {diagnoses.map((d, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-full px-3 py-1 text-sm font-medium"
              >
                {i + 1}. {d}
                <button
                  onClick={() => removeDiagnosis(d)}
                  className="text-indigo-400 hover:text-red-500 text-base leading-none"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {diagnoses.length === 0 && (
          <p className="text-sm text-slate-400 italic">No diagnosis added yet.</p>
        )}
      </div>
    </Section>
  );
}
