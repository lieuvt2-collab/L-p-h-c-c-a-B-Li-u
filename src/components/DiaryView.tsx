import { BookHeart, Lock, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  DiaryEntry,
  GradeLevel,
  PILLARS,
  PillarId,
  getPillarShortLabel,
} from '../data/gdcdData';

interface DiaryViewProps {
  entries: DiaryEntry[];
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  onAddEntry: (entry: Omit<DiaryEntry, 'id' | 'date' | 'pointsEarned'>) => void;
  onDeleteEntry: (id: string) => void;
}

const GRADE_LEVELS: GradeLevel[] = [6, 7, 8, 9];

const IMPACT_LEVELS: { level: number; label: string; short: string }[] = [
  { level: 1, label: 'Cấp 1 · Tốt', short: 'Cấp 1' },
  { level: 2, label: 'Cấp 2 · Tích cực', short: 'Cấp 2' },
  { level: 3, label: 'Cấp 3 · Tiêu biểu', short: 'Cấp 3' },
  { level: 4, label: 'Cấp 4 · Gương sáng', short: 'Cấp 4' },
];

export function DiaryView({
  entries,
  selectedGrade = 6,
  lockedGrade = null,
  onAddEntry,
  onDeleteEntry,
}: DiaryViewProps) {
  const [title, setTitle] = useState('');
  const [pillar, setPillar] = useState<PillarId>('ethics');
  const [gradeChoice, setGradeChoice] = useState<GradeLevel>(lockedGrade ?? selectedGrade);
  const [reflection, setReflection] = useState('');
  const [impactScore, setImpactScore] = useState(4);

  const [filterPillar, setFilterPillar] = useState<PillarId | 'all'>('all');
  const [filterGrade, setFilterGrade] = useState<'all' | GradeLevel>(lockedGrade ?? 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const effectiveGradeChoice: GradeLevel = lockedGrade ?? gradeChoice;
  const effectiveGradeFilter: 'all' | GradeLevel = lockedGrade ?? filterGrade;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reflection.trim()) return;
    onAddEntry({
      title: title.trim(),
      pillar,
      gradeLevel: effectiveGradeChoice,
      reflection: reflection.trim(),
      impactScore,
    });
    setTitle('');
    setReflection('');
    setImpactScore(4);
    setSavedNotice(`Đã lưu vào nhật ký Lớp ${effectiveGradeChoice} và cộng +1 Sao ★ +3 Kim cương!`);
    window.setTimeout(() => setSavedNotice(''), 3500);
  };

  const scopedEntries = lockedGrade
    ? entries.filter((entry) => (entry.gradeLevel ?? 6) === lockedGrade)
    : entries;

  const filteredEntries = scopedEntries.filter((entry) => {
    const entryGrade = entry.gradeLevel ?? 6;
    const matchesGrade = effectiveGradeFilter === 'all' || entryGrade === effectiveGradeFilter;
    const matchesPillar = filterPillar === 'all' || entry.pillar === filterPillar;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.reflection.toLowerCase().includes(q);
    return matchesGrade && matchesPillar && matchesSearch;
  });

  const totalDiaryPoints = scopedEntries.reduce((sum, item) => sum + item.pointsEarned, 0);

  return (
    <div className="space-y-6">
      <div className="island-card bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            NHẬT KÝ HẰNG NGÀY {lockedGrade ? `· LỚP ${lockedGrade}` : '· 4 CẤP LỚP 6, 7, 8, 9'}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
            Nhật ký Việc tốt & Ứng xử Công dân
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Phân theo 4 cấp lớp (6, 7, 8, 9) và 4 cấp mức độ rèn luyện. Mỗi ghi chép cộng +1 Sao ★ và +3 Kim cương.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-left sm:text-right tabular-nums shrink-0">
          <p className="font-mono text-base font-bold text-emerald-700">
            {scopedEntries.length} ghi chép · +{totalDiaryPoints} điểm
          </p>
          <p className="text-[11px] font-medium text-slate-500">
            {lockedGrade ? `Chỉ hiển thị Lớp ${lockedGrade}` : 'Đủ 4 khối THCS (6–9)'}
          </p>
        </div>
      </div>

      {/* 4 Grade Summary Strip (Unlocked / Teacher) or Locked Banner (Student) */}
      {lockedGrade ? (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 inline-flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>Khối lớp của em: Lớp {lockedGrade} (Chỉ xem và ghi nhật ký thuộc Lớp {lockedGrade})</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {GRADE_LEVELS.map((g) => {
            const count = entries.filter((e) => (e.gradeLevel ?? 6) === g).length;
            const active = effectiveGradeFilter === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setFilterGrade(active ? 'all' : g)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-emerald-300'
                }`}
              >
                <p className="text-xs font-extrabold text-[#0F2922]">Khối Lớp {g}</p>
                <p className="font-mono text-sm font-bold text-emerald-700 mt-0.5 tabular-nums">
                  {count} ghi chép
                </p>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Composer Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 island-card bg-white rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">
            Ghi lại việc tốt hoặc bài học mới
          </h2>

          {/* 4 Grade Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Khối lớp (4 cấp lớp 6, 7, 8, 9)
            </span>
            {lockedGrade ? (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-700" />
                <span>Lớp {lockedGrade}</span>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-1.5">
                {GRADE_LEVELS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeChoice(g)}
                    className={`game-btn py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                      effectiveGradeChoice === g
                        ? 'bg-[#0F2922] text-white'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    Lớp {g}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="diary-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Việc tốt / Tình huống đã thực hiện
            </label>
            <input
              id="diary-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Giúp bạn chép bài khi bạn nghỉ ốm..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-blue-600 text-sm text-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="diary-pillar" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Chủ đề GDCD tương ứng
            </label>
            <select
              id="diary-pillar"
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
            <label
              htmlFor="diary-reflection"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Cảm nhận & Bài học rút ra
            </label>
            <textarea
              id="diary-reflection"
              required
              rows={4}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Điều gì khiến bạn thấy ý nghĩa? Bạn rút ra kinh nghiệm gì cho lần sau?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-blue-600 text-sm text-slate-900 resize-y focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Mức độ tích cực (4 cấp)</span>
              <span className="font-mono tabular-nums text-emerald-700">
                Cấp {Math.min(4, impactScore)}/4
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {IMPACT_LEVELS.map((item) => (
                <button
                  key={item.level}
                  type="button"
                  onClick={() => setImpactScore(item.level)}
                  className={`game-btn py-2 px-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                    impactScore === item.level
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="game-btn w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Lưu nhật ký</span>
          </button>

          {savedNotice && (
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {savedNotice}
            </p>
          )}
        </form>

        {/* Right: Chronological Journal Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="island-card bg-white rounded-2xl p-4 space-y-3">
            {!lockedGrade && (
              <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 mr-1">Lọc theo khối:</span>
                <button
                  type="button"
                  onClick={() => setFilterGrade('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    effectiveGradeFilter === 'all'
                      ? 'bg-[#0F2922] text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Cả 4 khối
                </button>
                {GRADE_LEVELS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFilterGrade(g)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      effectiveGradeFilter === g
                        ? 'bg-amber-400 text-[#4B280A]'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    Lớp {g}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterPillar('all')}
                  className={`game-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    filterPillar === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  Tất cả
                </button>
                {PILLARS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setFilterPillar(p.id)}
                    className={`game-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      filterPillar === p.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-52">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm trong nhật ký..."
                  aria-label="Tìm trong nhật ký"
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-blue-600 text-xs font-medium text-slate-800 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="island-card bg-white rounded-2xl p-10 text-center">
              <BookHeart className="w-9 h-9 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-900">Không tìm thấy ghi chép phù hợp</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => {
                const entryGrade = entry.gradeLevel ?? 6;
                const cappedLevel = Math.min(4, Math.max(1, entry.impactScore));
                return (
                  <article
                    key={entry.id}
                    className="island-card bg-white rounded-2xl p-5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 tabular-nums flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-[#4B280A] font-extrabold">
                            Lớp {entryGrade}
                          </span>
                          <span>
                            {getPillarShortLabel(entry.pillar)} · {entry.date} · Cấp {cappedLevel}/4 ·{' '}
                          </span>
                          <span className="text-emerald-700">+{entry.pointsEarned} điểm</span>
                        </p>
                        <h3 className="text-base font-bold text-slate-900 mt-1">{entry.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                        aria-label={`Xóa ghi chép ${entry.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{entry.reflection}</p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
