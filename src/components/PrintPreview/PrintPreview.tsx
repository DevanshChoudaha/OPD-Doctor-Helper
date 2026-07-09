import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useReactToPrint } from 'react-to-print';
import type { ConsultationState } from '../../types';
import { CLINIC_DETAILS } from '../../config/templates';
import { calculateAge } from '../../hooks/useAgeCalc';
import { ABNORMAL_FINDINGS } from '../../config/templates';

interface Props {
  state: ConsultationState;
}

function PrintContent({ state }: Props) {
  const { patient, vitals, chiefComplaints, freeComplaint, history, freeHistory,
    examination, diagnoses, prescriptions, investigations, advice, followUpDate } = state;

  const age = calculateAge(patient.dob, patient.date);
  const weight = vitals.weight || patient.weight;

  const allComplaints = [
    ...chiefComplaints.map(c => c.text),
    ...(freeComplaint ? [freeComplaint] : []),
  ];

  const allHistory = [
    ...history.map(h => h.text),
    ...(freeHistory ? [freeHistory] : []),
  ];

  const flaggedFindings = examination.abnormalFlags.map(fid => {
    const f = ABNORMAL_FINDINGS.find(a => a.id === fid);
    return f?.text;
  }).filter(Boolean);

  const examText = [
    examination.generalText,
    ...(flaggedFindings.length ? ['Abnormal findings: ' + flaggedFindings.join(' ')] : []),
    examination.systemicText,
  ].filter(Boolean).join('\n\n');

  const fmt = (iso: string) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
  };

  return (
    <div
      className="print-content bg-white"
      style={{
        width: '148mm',
        minHeight: '210mm',
        padding: '10mm 12mm',
        fontFamily: 'Arial, sans-serif',
        fontSize: '10pt',
        lineHeight: '1.5',
        color: '#1a1a1a',
      }}
    >
      {/* Letterhead */}
      <div style={{ borderBottom: '2px solid #1d4ed8', paddingBottom: '8px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: '16pt', fontWeight: 'bold', color: '#1d4ed8', margin: 0 }}>
              {CLINIC_DETAILS.doctorName}
            </p>
            <p style={{ fontSize: '9pt', color: '#475569', margin: '2px 0 0' }}>
              {CLINIC_DETAILS.qualifications}
            </p>
            <p style={{ fontSize: '8pt', color: '#64748b', margin: '1px 0 0' }}>
              {CLINIC_DETAILS.regNumber}
            </p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '8pt', color: '#64748b' }}>
            <p style={{ margin: 0, fontWeight: '600' }}>{CLINIC_DETAILS.clinicName}</p>
            <p style={{ margin: 0 }}>{CLINIC_DETAILS.address}</p>
            <p style={{ margin: 0 }}>{CLINIC_DETAILS.phone}</p>
            <p style={{ margin: 0 }}>{CLINIC_DETAILS.timings}</p>
          </div>
        </div>
      </div>

      {/* Patient info bar */}
      <div style={{
        background: '#eff6ff',
        border: '1px solid #bfdbfe',
        borderRadius: '6px',
        padding: '6px 10px',
        marginBottom: '10px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '4px',
        fontSize: '9pt',
      }}>
        <div><strong>Name:</strong> {patient.name || '—'}</div>
        <div><strong>OPD No.:</strong> {patient.opdNumber || '—'}</div>
        <div><strong>Date:</strong> {fmt(patient.date)}</div>
        <div><strong>DOB:</strong> {patient.dob ? fmt(patient.dob) : '—'} {age ? `(${age.display})` : ''}</div>
        <div><strong>Sex:</strong> {patient.sex === 'M' ? 'Male' : patient.sex === 'F' ? 'Female' : '—'}</div>
        <div><strong>Wt:</strong> {weight ? `${weight} kg` : '—'}  {patient.height ? `Ht: ${patient.height} cm` : ''}</div>
        {patient.mobile && <div><strong>Mobile:</strong> {patient.mobile}</div>}
        {patient.address && <div style={{ gridColumn: 'span 2' }}><strong>Address:</strong> {patient.address}</div>}
      </div>

      {/* Vitals */}
      {(vitals.temperature || vitals.pulse || vitals.rr || vitals.spo2 || vitals.bp) && (
        <div style={{ fontSize: '9pt', marginBottom: '8px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <strong>Vitals:</strong>
          {vitals.temperature && <span>Temp: {vitals.temperature}°{vitals.tempUnit}</span>}
          {vitals.pulse && <span>PR: {vitals.pulse} bpm</span>}
          {vitals.rr && <span>RR: {vitals.rr}/min</span>}
          {vitals.spo2 && <span>SpO₂: {vitals.spo2}%</span>}
          {vitals.bp && <span>BP: {vitals.bp} mmHg</span>}
        </div>
      )}

      {/* Chief Complaint */}
      {allComplaints.length > 0 && (
        <PrintSection title="Chief Complaint">
          {allComplaints.map((c, i) => <p key={i} style={{ margin: '2px 0' }}>{c}</p>)}
        </PrintSection>
      )}

      {/* History */}
      {allHistory.length > 0 && (
        <PrintSection title="History">
          {allHistory.map((h, i) => <p key={i} style={{ margin: '2px 0' }}>{h}</p>)}
        </PrintSection>
      )}

      {/* Examination */}
      {examText && (
        <PrintSection title="Examination">
          {examText.split('\n\n').map((para, i) => (
            <p key={i} style={{ margin: '2px 0' }}>{para}</p>
          ))}
        </PrintSection>
      )}

      {/* Diagnosis */}
      {diagnoses.length > 0 && (
        <PrintSection title="Diagnosis">
          <ol style={{ margin: '2px 0', paddingLeft: '18px' }}>
            {diagnoses.map((d, i) => <li key={i} style={{ fontWeight: '600' }}>{d}</li>)}
          </ol>
        </PrintSection>
      )}

      {/* Prescription */}
      {prescriptions.length > 0 && (
        <PrintSection title="Prescription (℞)">
          <ol style={{ margin: '2px 0', paddingLeft: '18px', lineHeight: '1.7' }}>
            {prescriptions.map((p, i) => (
              <li key={i} style={{ marginBottom: '4px' }}>{p.instructions}</li>
            ))}
          </ol>
        </PrintSection>
      )}

      {/* Investigations */}
      {investigations.length > 0 && (
        <PrintSection title="Investigations">
          <ul style={{ margin: '2px 0', paddingLeft: '18px' }}>
            {investigations.map((inv, i) => <li key={i}>{inv}</li>)}
          </ul>
        </PrintSection>
      )}

      {/* Advice */}
      {advice && (
        <PrintSection title="Advice">
          <pre style={{ fontFamily: 'inherit', fontSize: 'inherit', margin: 0, whiteSpace: 'pre-wrap' }}>
            {advice}
          </pre>
        </PrintSection>
      )}

      {/* Follow-up */}
      {followUpDate && (
        <div style={{ marginTop: '10px', fontWeight: '600', fontSize: '10pt' }}>
          Follow-up: {fmt(followUpDate)}
        </div>
      )}

      {/* Signature */}
      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ textAlign: 'center', borderTop: '1px solid #94a3b8', paddingTop: '4px', minWidth: '120px' }}>
          <p style={{ margin: 0, fontSize: '9pt', color: '#64748b' }}>Signature</p>
        </div>
      </div>

      {/* Footer disclaimer */}
      <div style={{ marginTop: '12px', borderTop: '1px dashed #cbd5e1', paddingTop: '4px', fontSize: '7.5pt', color: '#94a3b8', textAlign: 'center' }}>
        ⚠️ Dosing values are auto-calculated placeholders. Verify before dispensing. This prescription is computer-generated.
      </div>
    </div>
  );
}

function PrintSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <p style={{
        fontSize: '9pt', fontWeight: 'bold', textTransform: 'uppercase',
        letterSpacing: '0.5px', color: '#1d4ed8', borderBottom: '1px solid #bfdbfe',
        paddingBottom: '2px', marginBottom: '4px',
      }}>
        {title}
      </p>
      {children}
    </div>
  );
}

export function PrintPreview({ state }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `OPD-${state.patient.opdNumber}-${state.patient.name}-${state.patient.date}`,
    pageStyle: `
      @page { size: A5; margin: 0; }
      body { margin: 0; background: white; }
    `,
  });

  return (
    <div className="space-y-4">
      {/* Print controls */}
      <div className="no-print flex items-center gap-3 flex-wrap">
        <button
          onClick={() => handlePrint()}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-base shadow-sm active:scale-95 transition-all"
        >
          🖨️ Print / Save PDF
        </button>
        <p className="text-xs text-slate-500">Opens print dialog. Choose "Save as PDF" for a digital copy.</p>
      </div>

      {/* Preview */}
      <div className="no-print overflow-auto border border-slate-200 rounded-xl shadow-sm bg-slate-100 p-4">
        <div className="shadow-lg inline-block">
          <PrintContent state={state} />
        </div>
      </div>

      {/* Hidden print target */}
      <div style={{ display: 'none' }}>
        <div ref={printRef}>
          <PrintContent state={state} />
        </div>
      </div>
    </div>
  );
}
