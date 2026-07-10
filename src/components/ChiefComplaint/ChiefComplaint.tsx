import { useId } from 'react';
import { Section } from '../common/Section';
import { COMPLAINT_CHIPS } from '../../config/templates';
import type { ComplaintItem } from '../../types';
import type { ConsultationActions } from '../../hooks/useConsultation';

interface Props {
  complaints: ComplaintItem[];
  freeText: string;
  addComplaint: ConsultationActions['addComplaint'];
  updateComplaint: ConsultationActions['updateComplaint'];
  removeComplaint: ConsultationActions['removeComplaint'];
  setFreeComplaint: ConsultationActions['setFreeComplaint'];
}

function ComplaintRow({
  item,
  onUpdate,
  onRemove,
}: {
  item: ComplaintItem;
  onUpdate: (patch: Partial<ComplaintItem>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
      <input
        type="text"
        value={item.text}
        onChange={e => onUpdate({ text: e.target.value })}
        className="flex-1 bg-transparent text-sm text-slate-800 focus:outline-none placeholder:text-slate-400"
      />
      <button
        onClick={onRemove}
        className="text-slate-400 hover:text-red-500 text-xl leading-none flex-shrink-0"
        title="Remove"
      >
        ×
      </button>
    </div>
  );
}

export function ChiefComplaintSection({
  complaints, freeText,
  addComplaint, updateComplaint, removeComplaint, setFreeComplaint,
}: Props) {
  const uid = useId();
  const existingChipIds = new Set(complaints.map(c => c.chipId));

  const handleChipClick = (chip: typeof COMPLAINT_CHIPS[0]) => {
    if (existingChipIds.has(chip.id)) return;
    const item: ComplaintItem = {
      id: `${uid}-${chip.id}`,
      chipId: chip.id,
      text: chip.segments.map(s => s.type === 'static' ? s.text : s.placeholder).join(''),
      segments: chip.segments.map(s => ({ ...s })),
    };
    addComplaint(item);
  };

  return (
    <Section id="chief-complaint" title="Chief Complaint">
      <div className="space-y-4">
        {/* Chip buttons */}
        <div className="flex flex-wrap gap-2">
          {COMPLAINT_CHIPS.map(chip => {
            const used = existingChipIds.has(chip.id);
            return (
              <button
                key={chip.id}
                onClick={() => handleChipClick(chip)}
                disabled={used}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                  used
                    ? 'bg-blue-600 text-white border-blue-600 opacity-70 cursor-default'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 active:scale-95'
                }`}
              >
                {chip.emoji ? `${chip.emoji} ` : ''}{chip.label}
              </button>
            );
          })}
        </div>

        {/* Active complaints */}
        {complaints.length > 0 && (
          <div className="space-y-2">
            {complaints.map(item => (
              <ComplaintRow
                key={item.id}
                item={item}
                onUpdate={patch => updateComplaint(item.id, patch)}
                onRemove={() => removeComplaint(item.id)}
              />
            ))}
          </div>
        )}

        {/* Free text */}
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wide block mb-1">
            Additional / Free Text
          </label>
          <textarea
            value={freeText}
            onChange={e => setFreeComplaint(e.target.value)}
            placeholder="Any other complaints not listed above..."
            rows={2}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />
        </div>
      </div>
    </Section>
  );
}
