import type { ReactNode } from 'react';
import { Section } from '../common/Section';
import type { Vitals } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  vitals: Vitals;
  patientWeight?: string;
  updateVitals: ConsultationActions['updateVitals'];
}

function VitalField({ label, children, unit }: { label: string; children: ReactNode; unit?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</label>
      <div className="flex items-center gap-1">
        {children}
        {unit && <span className="text-xs text-slate-400 whitespace-nowrap">{unit}</span>}
      </div>
    </div>
  );
}

const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500';

export function VitalsSection({ vitals, patientWeight, updateVitals }: Props) {
  const displayWeight = vitals.weight || patientWeight || '';

  const toCelsius = (f: string) => {
    const n = parseFloat(f);
    return isNaN(n) ? '' : ((n - 32) * 5 / 9).toFixed(1);
  };
  const toFahrenheit = (c: string) => {
    const n = parseFloat(c);
    return isNaN(n) ? '' : (n * 9 / 5 + 32).toFixed(1);
  };

  return (
    <Section id="vitals" title="Vitals">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        <VitalField label="Weight" unit="kg">
          <input
            type="number"
            value={displayWeight}
            onChange={e => updateVitals({ weight: e.target.value })}
            placeholder={patientWeight || 'kg'}
            className={inputCls}
          />
        </VitalField>

        <VitalField
          label="Temperature"
          unit={vitals.tempUnit}
        >
          <div className="flex gap-1 items-center w-full">
            <input
              type="number"
              value={vitals.temperature}
              onChange={e => updateVitals({ temperature: e.target.value })}
              placeholder={vitals.tempUnit === 'F' ? '98.6' : '37.0'}
              className={inputCls}
              step="0.1"
            />
            <button
              onClick={() => {
                const newUnit = vitals.tempUnit === 'F' ? 'C' : 'F';
                const converted = vitals.temperature
                  ? (newUnit === 'C' ? toCelsius(vitals.temperature) : toFahrenheit(vitals.temperature))
                  : '';
                updateVitals({ tempUnit: newUnit, temperature: converted });
              }}
              className="flex-shrink-0 px-2 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-600 hover:bg-slate-100 bg-white"
            >
              °{vitals.tempUnit === 'F' ? 'C' : 'F'}
            </button>
          </div>
        </VitalField>

        <VitalField label="Pulse" unit="bpm">
          <input
            type="number"
            value={vitals.pulse}
            onChange={e => updateVitals({ pulse: e.target.value })}
            placeholder="e.g. 100"
            className={inputCls}
          />
        </VitalField>

        <VitalField label="Resp. Rate" unit="/min">
          <input
            type="number"
            value={vitals.rr}
            onChange={e => updateVitals({ rr: e.target.value })}
            placeholder="e.g. 28"
            className={inputCls}
          />
        </VitalField>

        <VitalField label="SpO₂" unit="%">
          <input
            type="number"
            value={vitals.spo2}
            onChange={e => updateVitals({ spo2: e.target.value })}
            placeholder="e.g. 98"
            className={inputCls}
            min="0" max="100"
          />
        </VitalField>

        <VitalField label="Blood Pressure" unit="mmHg">
          <input
            type="text"
            value={vitals.bp}
            onChange={e => updateVitals({ bp: e.target.value })}
            placeholder="e.g. 100/70"
            className={inputCls}
          />
        </VitalField>
      </div>

      {/* Vitals summary / flags */}
      <div className="mt-3 flex flex-wrap gap-2">
        {vitals.temperature && parseFloat(vitals.temperature) >= (vitals.tempUnit === 'F' ? 100.4 : 38) && (
          <span className="text-xs bg-orange-100 text-orange-700 border border-orange-300 rounded-full px-2 py-0.5 font-medium">
            🌡️ Febrile
          </span>
        )}
        {vitals.spo2 && parseFloat(vitals.spo2) < 95 && (
          <span className="text-xs bg-red-100 text-red-700 border border-red-300 rounded-full px-2 py-0.5 font-medium">
            ⚠️ Low SpO₂
          </span>
        )}
        {vitals.rr && parseFloat(vitals.rr) > 60 && (
          <span className="text-xs bg-yellow-100 text-yellow-700 border border-yellow-300 rounded-full px-2 py-0.5 font-medium">
            ⚠️ Tachypnoea
          </span>
        )}
      </div>
    </Section>
  );
}
