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

function SegmentedComplaint({
  item,
  onUpdate,
  onRemove,
}: {
  item: ComplaintItem;
  onUpdate: (patch: Partial<ComplaintItem>) => void;
  onRemove: () => void;
}) {
  const updateBlank = (segId: string, value: string) => {
    const newSegments = item.segments.map(seg =>
      seg.type === 'blank' && seg.id === segId ? { ...seg, value } : seg
    );
    // Rebuild text from segments
    const text = newSegments.map(seg =>
      seg.type === 'static' ? seg.text : (seg.value || seg.placeholder)
    ).join('');
    onUpdate({ segments: newSegments, text });
  };

  return (
    <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
      <div className="flex-1 flex flex-wrap items-baseline gap-0.5 text-sm text-slate-800 leading-relaxed">
        {item.segments.map((seg, i) => {
          if (seg.type === 'static') {
            return <span key={i}>{seg.text}</span>;
          }
          return (
            <input
              key={seg.id}
              type="text"
              value={seg.value}
              placeholder={seg.placeholder}
              onChange={e => updateBlank(seg.id, e.target.value)}
              className="inline-block bg-white border-b-2 border-blue-400 px-1 text-sm text-blue-700 font-medium placeholder:text-blue-300 focus:outline-none focus:border-blue-600 min-w-[60px]"
              style={{ width: `${Math.max(seg.value.length || seg.placeholder.length, 6)}ch` }}
            />
          );
        })}
      </div>
      <button
        onClick={onRemove}
        className="text-slate-400 hover:text-red-500 text-lg leading-none flex-shrink-0 mt-0.5"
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
              <SegmentedComplaint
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
