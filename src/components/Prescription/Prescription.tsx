import { useState } from 'react';
import { Section } from '../common/Section';
import { DRUGS, calculateDose } from '../../config/drugs';
import type { PrescriptionItem } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  prescriptions: PrescriptionItem[];
  weight: string;
  addPrescription: ConsultationActions['addPrescription'];
  updatePrescription: ConsultationActions['updatePrescription'];
  removePrescription: ConsultationActions['removePrescription'];
}

// Group drugs by category
const grouped = DRUGS.reduce((acc, drug) => {
  if (!acc[drug.category]) acc[drug.category] = [];
  acc[drug.category].push(drug);
  return acc;
}, {} as Record<string, typeof DRUGS>);

function PrescriptionRow({
  item,
  onUpdate,
  onRemove,
}: {
  item: PrescriptionItem;
  onUpdate: (patch: Partial<PrescriptionItem>) => void;
  onRemove: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex items-start gap-3 px-3 py-2.5">
        <div className="flex-1">
          {expanded ? (
            <textarea
              value={item.instructions}
              onChange={e => onUpdate({ instructions: e.target.value, isEdited: true })}
              rows={3}
              className="w-full text-sm text-slate-800 border border-blue-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
            />
          ) : (
            <p className="text-sm text-slate-800 leading-relaxed">
              {item.instructions}
              {item.isEdited && (
                <span className="ml-2 text-xs text-amber-600 font-medium">[edited]</span>
              )}
            </p>
          )}
          <div className="mt-1 flex gap-3 text-xs text-slate-400">
            <span>Weight used: {item.weight} kg</span>
            {!item.isEdited && <span>Auto-calculated</span>}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-2 py-1 text-xs rounded border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            {expanded ? 'Done' : 'Edit'}
          </button>
          <button
            onClick={onRemove}
            className="px-2 py-1 text-xs rounded border border-red-200 text-red-500 hover:bg-red-50"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

export function PrescriptionSection({ prescriptions, weight, addPrescription, updatePrescription, removePrescription }: Props) {
  const weightKg = parseFloat(weight);
  const hasWeight = !isNaN(weightKg) && weightKg > 0;
  const addedDrugIds = new Set(prescriptions.map(p => p.drugId));

  const handleDrugClick = (drug: typeof DRUGS[0]) => {
    if (!hasWeight) {
      alert('Please enter the patient\'s weight (in Vitals or Patient Details) before adding a drug.');
      return;
    }
    if (addedDrugIds.has(drug.id)) return;

    const { fullInstruction, doseText, formulationLabel } = calculateDose(drug, weightKg);
    const item: PrescriptionItem = {
      id: `rx-${drug.id}-${Date.now()}`,
      drugId: drug.id,
      drugName: drug.name,
      formulation: formulationLabel,
      calculatedDose: doseText,
      frequency: drug.frequencyLabel,
      duration: drug.defaultDuration,
      instructions: fullInstruction,
      weight: weightKg,
      isEdited: false,
    };
    addPrescription(item);
  };

  return (
    <Section id="prescription" title="Prescription">
      {/* ⚠️ Dosing disclaimer */}
      <div className="mb-4 bg-amber-50 border border-amber-300 rounded-lg px-3 py-2 text-xs text-amber-800 font-medium">
        ⚠️ PLACEHOLDER DOSES — All auto-calculated doses are provisional. Verify and edit before finalising. Not for clinical use without clinician review.
      </div>

      {!hasWeight && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-sm text-blue-700">
          Enter patient weight in <strong>Patient Details</strong> or <strong>Vitals</strong> to enable weight-based dosing.
        </div>
      )}

      {hasWeight && (
        <div className="mb-4 text-sm text-slate-600">
          Dosing for weight: <strong className="text-blue-700">{weightKg} kg</strong>
        </div>
      )}

      {/* Drug buttons by category */}
      <div className="space-y-4 mb-6">
        {Object.entries(grouped).map(([category, drugs]) => (
          <div key={category}>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">{category}</p>
            <div className="flex flex-wrap gap-2">
              {drugs.map(drug => {
                const added = addedDrugIds.has(drug.id);
                return (
                  <button
                    key={drug.id}
                    onClick={() => handleDrugClick(drug)}
                    disabled={added}
                    title={drug.notes}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                      added
                        ? 'bg-purple-600 text-white border-purple-600 opacity-70 cursor-default'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-purple-50 hover:border-purple-400 hover:text-purple-700 active:scale-95'
                    }`}
                  >
                    {drug.name}
                    {added && ' ✓'}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Prescription list */}
      {prescriptions.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Rx — {prescriptions.length} drug{prescriptions.length !== 1 ? 's' : ''}
          </p>
          {prescriptions.map((item, i) => (
            <div key={item.id} className="flex gap-2 items-start">
              <span className="text-sm font-bold text-purple-600 w-5 flex-shrink-0 mt-2.5">{i + 1}.</span>
              <div className="flex-1">
                <PrescriptionRow
                  item={item}
                  onUpdate={patch => updatePrescription(item.id, patch)}
                  onRemove={() => removePrescription(item.id)}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400 italic">No drugs added yet. Tap a drug above.</p>
      )}
    </Section>
  );
}
