import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DiaryEntry, GradeLevel, PILLARS, PillarId } from '../data/gdcdData';

interface QuickLogModalProps {
  isOpen: boolean;
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  onClose: () => void;
  onAddEntry: (entry: Omit<DiaryEntry, 'id' | 'date' | 'pointsEarned'>) => void;
}

export function QuickLogModal({
  isOpen,
  selectedGrade = 6,
  lockedGrade = null,
  onClose,
  onAddEntry,
}: QuickLogModalProps) {
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState<PillarId>('ethics');
  const [gradeChoice, setGradeChoice] = useState<GradeLevel>(lockedGrade ?? selectedGrade);
  const [reflection, setReflection] = useState('');
  const [impactScore, setImpactScore] = useState(4);

  if (!isOpen) return null;

  const effectiveGrade: GradeLevel = lockedGrade ?? gradeChoice;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reflection.trim()) return;
    onAddEntry({
      title: title.trim(),
      pillar,
      gradeLevel: effectiveGrade,
      reflection: reflection.trim(),
      impactScore,
    });
    setTitle('');
    setReflection('');
    setImpactScore(4);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-log-title"
    >
      <div className="island-card bg-white rounded-2xl w-full max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3.5">
          <div>
            <p className="text-[11px] font-semibold text-emerald-600">
              NHẬT KÝ VIỆC TỐT · LỚP {effectiveGrade}
            </p>
            <h2 id="quick-log-title" className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Ghi nhận việc tốt & Ứng xử GDCD
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-5 h-5 text-slate-700" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!lockedGrade && (
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Khối lớp
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {([6, 7, 8, 9] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeChoice(g)}
                    className={`game-btn py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      effectiveGrade === g
                        ? 'bg-[#0F2922] text-white'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    Lớp {g}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="quick-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Hành động hoặc tình huống vừa thực hiện
            </label>
            <input
              id="quick-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Nhắc bạn đội mũ bảo hiểm khi đi xe đạp điện"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-blue-600 text-sm text-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="quick-pillar"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Chủ đề GDCD
              </label>
              <select
                id="quick-pillar"
                value={pillar}
                onChange={(e) => setPillar(e.target.value as PillarId)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-blue-600 text-sm text-slate-900 focus:outline-none"
              >
                {PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mức độ tích cực (Cấp {Math.min(4, impactScore)}/4)
              </span>
              <div className="grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setImpactScore(n)}
                    className={`game-btn py-2 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      impactScore === n
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    C{n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="quick-reflection"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Điều em tâm đắc hoặc rút ra từ việc này
            </label>
            <textarea
              id="quick-reflection"
              required
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Ghi ngắn gọn suy nghĩ của em..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-blue-600 text-sm text-slate-900 resize-none focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="game-btn px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold text-white cursor-pointer"
            >
              Lưu & Nhận +1 Sao + 3 Kim cương
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
