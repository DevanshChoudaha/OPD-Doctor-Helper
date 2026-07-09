import { useEffect } from 'react';
import type { ReactNode, InputHTMLAttributes } from 'react';
import { Section } from '../common/Section';
import type { PatientDetails as PD } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';
import { useAgeCalc } from '../../hooks/useAgeCalc';
import { getNextOpdNumber } from '../../db';

interface Props {
  patient: PD;
  updatePatient: ConsultationActions['updatePatient'];
}

export function PatientDetailsForm({ patient, updatePatient }: Props) {
  const age = useAgeCalc(patient.dob);

  useEffect(() => {
    if (!patient.opdNumber) {
      getNextOpdNumber().then(n => updatePatient({ opdNumber: n }));
    }
  }, []);

  // Auto-toggle HC for infants
  useEffect(() => {
    if (age) {
      updatePatient({ showHC: age.totalMonths < 36 });
    }
  }, [age?.totalMonths]);

  const field = (label: string, node: ReactNode, hint?: string) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</label>
      {node}
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </div>
  );

  const input = (key: keyof PD, placeholder?: string, type = 'text', extra?: InputHTMLAttributes<HTMLInputElement>) => (
    <input
      type={type}
      value={patient[key] as string}
      onChange={e => updatePatient({ [key]: e.target.value } as Partial<PD>)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      {...extra}
    />
  );

  return (
    <Section id="patient-details" title="Patient Details">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {field('OPD No.',
          <input
            type="text"
            value={patient.opdNumber}
            onChange={e => updatePatient({ opdNumber: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono font-semibold text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}
        {field('Date', input('date', '', 'date'))}
        {field('Time', input('time', '', 'time'))}

        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          {field('Patient Name',
            <input
              type="text"
              value={patient.name}
              onChange={e => updatePatient({ name: e.target.value })}
              placeholder="Full name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          )}
        </div>

        {field('Date of Birth',
          <div className="flex flex-col gap-1">
            <input
              type="date"
              value={patient.dob}
              onChange={e => updatePatient({ dob: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {age && (
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-0.5">
                Age: {age.display}
              </span>
            )}
          </div>
        )}

        {field('Sex',
          <select
            value={patient.sex}
            onChange={e => updatePatient({ sex: e.target.value as 'M' | 'F' | '' })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Select</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
        )}

        {field('Weight (kg)', input('weight', 'e.g. 12.5', 'number'))}
        {field('Height (cm)', input('height', 'e.g. 85', 'number'))}

        {patient.showHC && field('Head Circumference (cm)', input('headCircumference', 'e.g. 46', 'number'),
          'Auto-shown for children < 3 years'
        )}

        <div className="col-span-2">
          {field('Mobile No.', input('mobile', '10-digit mobile number', 'tel'))}
        </div>

        <div className="col-span-2 lg:col-span-2">
          {field('Address',
            <input
              type="text"
              value={patient.address}
              onChange={e => updatePatient({ address: e.target.value })}
              placeholder="Address (optional)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>
      </div>
    </Section>
  );
}
