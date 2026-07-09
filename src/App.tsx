import { useState, useCallback } from 'react';
import './index.css';
import { useConsultation } from './hooks/useConsultation';
import { PatientDetailsForm } from './components/PatientDetails/PatientDetails';
import { ChiefComplaintSection } from './components/ChiefComplaint/ChiefComplaint';
import { HistorySection } from './components/History/History';
import { ExaminationSection } from './components/Examination/Examination';
import { VitalsSection } from './components/Vitals/Vitals';
import { DiagnosisSection } from './components/Diagnosis/Diagnosis';
import { PrescriptionSection } from './components/Prescription/Prescription';
import { InvestigationsSection, AdviceSection, FollowUpSection } from './components/Prescription/InvestigationsAdvice';
import { PrintPreview } from './components/PrintPreview/PrintPreview';
import { GrowthCharts } from './components/GrowthCharts/GrowthCharts';
import { VaccineCalculator } from './components/VaccineCalculator/VaccineCalculator';
import { PatientSearch } from './components/PatientSearch/PatientSearch';
import { saveVisit, upsertPatient } from './db';

const TABS = [
  { id: 'patients', label: '👥 Patients' },
  { id: 'consult', label: 'Consultation' },
  { id: 'growth', label: '📈 Growth' },
  { id: 'vaccines', label: '💉 Vaccines' },
  { id: 'print', label: '🖨️ Print / Rx' },
] as const;

type Tab = typeof TABS[number]['id'];

const SECTIONS = [
  'patient-details', 'chief-complaint', 'history',
  'examination', 'vitals', 'diagnosis',
  'prescription', 'investigations', 'advice', 'follow-up',
] as const;

const SECTION_LABELS: Record<string, string> = {
  'patient-details': 'Patient',
  'chief-complaint': 'Complaint',
  'history': 'History',
  'examination': 'Exam',
  'vitals': 'Vitals',
  'diagnosis': 'Diagnosis',
  'prescription': 'Rx',
  'investigations': 'Inv.',
  'advice': 'Advice',
  'follow-up': 'Follow-up',
};

export default function App() {
  const consultation = useConsultation();
  const { state } = consultation;
  const [activeTab, setActiveTab] = useState<Tab>('consult');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const effectiveWeight = state.vitals.weight || state.patient.weight;

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveAndPrint = useCallback(async () => {
    setSaving(true);
    try {
      const patientId = await upsertPatient({
        id: state.savedPatientId ?? undefined,
        name: state.patient.name,
        dob: state.patient.dob,
        sex: state.patient.sex,
        address: state.patient.address,
        mobile: state.patient.mobile,
        opdNumber: state.patient.opdNumber,
        createdAt: new Date().toISOString(),
      });

      const visitId = await saveVisit({
        patientId,
        date: state.patient.date,
        time: state.patient.time,
        chiefComplaints: state.chiefComplaints,
        freeComplaint: state.freeComplaint,
        history: state.history,
        freeHistory: state.freeHistory,
        examination: state.examination,
        vitals: state.vitals,
        diagnoses: state.diagnoses,
        prescriptions: state.prescriptions,
        investigations: state.investigations,
        advice: state.advice,
        followUpDate: state.followUpDate,
        givenVaccines: state.givenVaccines,
        createdAt: new Date().toISOString(),
      });

      consultation.setSavedVisitId(visitId);
      consultation.setSavedPatientId(patientId);
      setSaveMsg(`Saved (Visit #${visitId})`);
      setActiveTab('print');
      setTimeout(() => setSaveMsg(''), 4000);
    } catch (err) {
      console.error(err);
      setSaveMsg('Save failed — check console');
    } finally {
      setSaving(false);
    }
  }, [state, consultation]);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top header */}
      <header className="bg-blue-700 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md no-print">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold tracking-tight">👶 Peds OPD</span>
          {state.patient.name && (
            <span className="text-blue-200 text-sm">
              — {state.patient.name}
              {state.patient.opdNumber ? ` (#${state.patient.opdNumber})` : ''}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {saveMsg && (
            <span className="text-sm text-blue-200 font-medium">{saveMsg}</span>
          )}
          <button
            onClick={handleSaveAndPrint}
            disabled={saving}
            className="px-4 py-2 bg-white text-blue-700 font-semibold rounded-lg text-sm hover:bg-blue-50 active:scale-95 transition-all disabled:opacity-60"
          >
            {saving ? 'Saving...' : '💾 Save & Print'}
          </button>
          <button
            onClick={consultation.resetConsultation}
            className="px-3 py-2 text-blue-200 hover:text-white text-sm rounded-lg hover:bg-blue-600 transition-all"
          >
            New Patient
          </button>
        </div>
      </header>

      {/* Tab bar */}
      <div className="bg-white border-b border-slate-200 px-4 no-print">
        <div className="flex gap-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'consult' && (
        <div className="flex">
          {/* Section jump nav */}
          <nav className="hidden lg:flex flex-col gap-1 w-36 shrink-0 p-3 sticky top-[105px] self-start no-print">
            {SECTIONS.map(sec => (
              <button
                key={sec}
                onClick={() => scrollTo(sec)}
                className="text-xs text-left text-slate-500 hover:text-blue-600 px-2 py-1.5 rounded-lg hover:bg-blue-50 transition-all font-medium"
              >
                {SECTION_LABELS[sec]}
              </button>
            ))}
          </nav>

          {/* Main consultation form */}
          <main className="flex-1 min-w-0 p-4 space-y-4">
            <PatientDetailsForm
              patient={state.patient}
              updatePatient={consultation.updatePatient}
            />
            <ChiefComplaintSection
              complaints={state.chiefComplaints}
              freeText={state.freeComplaint}
              addComplaint={consultation.addComplaint}
              updateComplaint={consultation.updateComplaint}
              removeComplaint={consultation.removeComplaint}
              setFreeComplaint={consultation.setFreeComplaint}
            />
            <HistorySection
              history={state.history}
              freeText={state.freeHistory}
              addHistory={consultation.addHistory}
              removeHistory={consultation.removeHistory}
              setFreeHistory={consultation.setFreeHistory}
            />
            <ExaminationSection
              examination={state.examination}
              fillNormalExam={consultation.fillNormalExam}
              updateExam={consultation.updateExam}
              toggleAbnormalFlag={consultation.toggleAbnormalFlag}
            />
            <VitalsSection
              vitals={state.vitals}
              patientWeight={state.patient.weight}
              updateVitals={consultation.updateVitals}
            />
            <DiagnosisSection
              diagnoses={state.diagnoses}
              addDiagnosis={consultation.addDiagnosis}
              removeDiagnosis={consultation.removeDiagnosis}
            />
            <PrescriptionSection
              prescriptions={state.prescriptions}
              weight={effectiveWeight}
              addPrescription={consultation.addPrescription}
              updatePrescription={consultation.updatePrescription}
              removePrescription={consultation.removePrescription}
            />
            <InvestigationsSection
              investigations={state.investigations}
              toggleInvestigation={consultation.toggleInvestigation}
            />
            <AdviceSection
              advice={state.advice}
              setAdvice={consultation.setAdvice}
            />
            <FollowUpSection
              followUpDate={state.followUpDate}
              setFollowUpDate={consultation.setFollowUpDate}
            />

            {/* Bottom save button */}
            <div className="flex justify-end pt-2 pb-8">
              <button
                onClick={handleSaveAndPrint}
                disabled={saving}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-base shadow-md active:scale-95 transition-all disabled:opacity-60"
              >
                {saving ? 'Saving...' : '💾 Save & Go to Print'}
              </button>
            </div>
          </main>
        </div>
      )}

      {activeTab === 'growth' && (
        <main className="p-4 max-w-5xl mx-auto">
          <GrowthCharts state={state} />
        </main>
      )}

      {activeTab === 'vaccines' && (
        <main className="p-4 max-w-3xl mx-auto">
          <VaccineCalculator
            dob={state.patient.dob}
            visitDate={state.patient.date}
            givenVaccines={state.givenVaccines}
            toggleVaccineGiven={consultation.toggleVaccineGiven}
          />
        </main>
      )}

      {activeTab === 'patients' && (
        <main className="p-4 max-w-3xl mx-auto">
          <PatientSearch
            onLoadPatient={consultation.loadPatientForNewVisit}
            onNavigateToConsult={() => setActiveTab('consult')}
          />
        </main>
      )}

      {activeTab === 'print' && (
        <main className="p-4 max-w-3xl mx-auto">
          <PrintPreview state={state} />
        </main>
      )}
    </div>
  );
}
