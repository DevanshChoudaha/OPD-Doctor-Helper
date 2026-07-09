import { useState, useCallback } from 'react';
import type {
  ConsultationState, PatientDetails, Vitals,
  ComplaintItem, HistoryItem, ExaminationData, PrescriptionItem, Patient,
} from '../types';
import { GENERAL_EXAM_NORMAL, SYSTEMIC_EXAM_NORMAL } from '../config/templates';

function today(): string {
  return new Date().toISOString().split('T')[0];
}

function currentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const initialPatient: PatientDetails = {
  name: '', dob: '', sex: '', weight: '', height: '',
  headCircumference: '', showHC: false, address: '', mobile: '',
  opdNumber: '', date: today(), time: currentTime(),
};

const initialVitals: Vitals = {
  weight: '', temperature: '', tempUnit: 'F',
  pulse: '', rr: '', spo2: '', bp: '',
};

const initialExam: ExaminationData = {
  generalText: '',
  systemicText: '',
  abnormalFlags: [],
};

const initialState: ConsultationState = {
  patient: initialPatient,
  vitals: initialVitals,
  chiefComplaints: [],
  freeComplaint: '',
  history: [],
  freeHistory: '',
  examination: initialExam,
  diagnoses: [],
  prescriptions: [],
  investigations: [],
  advice: '',
  followUpDate: '',
  givenVaccines: [],
  savedVisitId: null,
  savedPatientId: null,
};

export function useConsultation() {
  const [state, setState] = useState<ConsultationState>(initialState);

  const updatePatient = useCallback((patch: Partial<PatientDetails>) => {
    setState(s => ({ ...s, patient: { ...s.patient, ...patch } }));
  }, []);

  const updateVitals = useCallback((patch: Partial<Vitals>) => {
    setState(s => ({ ...s, vitals: { ...s.vitals, ...patch } }));
  }, []);

  const addComplaint = useCallback((item: ComplaintItem) => {
    setState(s => ({ ...s, chiefComplaints: [...s.chiefComplaints, item] }));
  }, []);

  const updateComplaint = useCallback((id: string, item: Partial<ComplaintItem>) => {
    setState(s => ({
      ...s,
      chiefComplaints: s.chiefComplaints.map(c => c.id === id ? { ...c, ...item } : c),
    }));
  }, []);

  const removeComplaint = useCallback((id: string) => {
    setState(s => ({ ...s, chiefComplaints: s.chiefComplaints.filter(c => c.id !== id) }));
  }, []);

  const setFreeComplaint = useCallback((text: string) => {
    setState(s => ({ ...s, freeComplaint: text }));
  }, []);

  const addHistory = useCallback((item: HistoryItem) => {
    setState(s => ({ ...s, history: [...s.history, item] }));
  }, []);

  const removeHistory = useCallback((id: string) => {
    setState(s => ({ ...s, history: s.history.filter(h => h.id !== id) }));
  }, []);

  const setFreeHistory = useCallback((text: string) => {
    setState(s => ({ ...s, freeHistory: text }));
  }, []);

  const fillNormalExam = useCallback(() => {
    setState(s => ({
      ...s,
      examination: {
        ...s.examination,
        generalText: GENERAL_EXAM_NORMAL,
        systemicText: SYSTEMIC_EXAM_NORMAL,
      },
    }));
  }, []);

  const updateExam = useCallback((patch: Partial<ExaminationData>) => {
    setState(s => ({ ...s, examination: { ...s.examination, ...patch } }));
  }, []);

  const toggleAbnormalFlag = useCallback((flagId: string) => {
    setState(s => {
      const flags = s.examination.abnormalFlags;
      const next = flags.includes(flagId)
        ? flags.filter(f => f !== flagId)
        : [...flags, flagId];
      return { ...s, examination: { ...s.examination, abnormalFlags: next } };
    });
  }, []);

  const addDiagnosis = useCallback((label: string) => {
    setState(s => {
      if (s.diagnoses.includes(label)) return s;
      return { ...s, diagnoses: [...s.diagnoses, label] };
    });
  }, []);

  const removeDiagnosis = useCallback((label: string) => {
    setState(s => ({ ...s, diagnoses: s.diagnoses.filter(d => d !== label) }));
  }, []);

  const addPrescription = useCallback((item: PrescriptionItem) => {
    setState(s => ({ ...s, prescriptions: [...s.prescriptions, item] }));
  }, []);

  const updatePrescription = useCallback((id: string, patch: Partial<PrescriptionItem>) => {
    setState(s => ({
      ...s,
      prescriptions: s.prescriptions.map(p => p.id === id ? { ...p, ...patch, isEdited: true } : p),
    }));
  }, []);

  const removePrescription = useCallback((id: string) => {
    setState(s => ({ ...s, prescriptions: s.prescriptions.filter(p => p.id !== id) }));
  }, []);

  const toggleInvestigation = useCallback((fullName: string) => {
    setState(s => {
      const inv = s.investigations;
      const next = inv.includes(fullName)
        ? inv.filter(i => i !== fullName)
        : [...inv, fullName];
      return { ...s, investigations: next };
    });
  }, []);

  const setAdvice = useCallback((text: string) => {
    setState(s => ({ ...s, advice: text }));
  }, []);

  const setFollowUpDate = useCallback((date: string) => {
    setState(s => ({ ...s, followUpDate: date }));
  }, []);

  const toggleVaccineGiven = useCallback((doseId: string) => {
    setState(s => {
      const given = s.givenVaccines;
      const next = given.includes(doseId)
        ? given.filter(id => id !== doseId)
        : [...given, doseId];
      return { ...s, givenVaccines: next };
    });
  }, []);

  const setSavedVisitId = useCallback((id: number) => {
    setState(s => ({ ...s, savedVisitId: id }));
  }, []);

  const setSavedPatientId = useCallback((id: number) => {
    setState(s => ({ ...s, savedPatientId: id }));
  }, []);

  const resetConsultation = useCallback(() => {
    setState({ ...initialState, patient: { ...initialPatient, date: today(), time: currentTime() } });
  }, []);

  // Pre-fill demographics from an existing patient record (returning patient)
  const loadPatientForNewVisit = useCallback((p: Patient) => {
    setState({
      ...initialState,
      patient: {
        ...initialPatient,
        name: p.name,
        dob: p.dob,
        sex: p.sex,
        address: p.address,
        mobile: p.mobile,
        opdNumber: p.opdNumber,
        date: today(),
        time: currentTime(),
      },
      savedPatientId: p.id ?? null,
      savedVisitId: null,
    });
  }, []);

  return {
    state,
    updatePatient,
    updateVitals,
    addComplaint,
    updateComplaint,
    removeComplaint,
    setFreeComplaint,
    addHistory,
    removeHistory,
    setFreeHistory,
    fillNormalExam,
    updateExam,
    toggleAbnormalFlag,
    addDiagnosis,
    removeDiagnosis,
    addPrescription,
    updatePrescription,
    removePrescription,
    toggleInvestigation,
    setAdvice,
    setFollowUpDate,
    setSavedVisitId,
    toggleVaccineGiven,
    setSavedPatientId,
    resetConsultation,
    loadPatientForNewVisit,
  };
}

export type ConsultationActions = ReturnType<typeof useConsultation>;
