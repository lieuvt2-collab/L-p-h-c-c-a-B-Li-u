import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  Lock,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import oceanBackdropImg from '../assets/images/civora_ocean_backdrop_1794655120614.jpg';
import { GradeLevel } from '../data/gdcdData';
import { ALL_FLASHCARDS_GDCD } from '../data/gdcdGrades789';
import { launchCelebrationConfetti } from '../utils/confettiFx';
import { MascotAvatarSvg } from './IslandIllustrations';

interface FlashcardsViewProps {
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  onChangeGrade?: (grade: GradeLevel) => void;
  onBack: () => void;
}

const GRADE_LEVELS: GradeLevel[] = [6, 7, 8, 9];
const MASTERED_STORAGE_KEY = 'civora_flashcards_mastered_v1';

function loadMasteredIds(): string[] {
  try {
    const raw = window.localStorage.getItem(MASTERED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function FlashcardsView({
  selectedGrade = 6,
  lockedGrade = null,
  onChangeGrade,
  onBack,
}: FlashcardsViewProps) {
  const [gradeTab, setGradeTab] = useState<'all' | GradeLevel>(lockedGrade ?? selectedGrade);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [masteredIds, setMasteredIds] = useState<string[]>(loadMasteredIds);
  const [gridFlippedIds, setGridFlippedIds] = useState<Record<string, boolean>>({});

  const effectiveGradeTab: 'all' | GradeLevel = lockedGrade ?? gradeTab;

  useEffect(() => {
    setGradeTab(lockedGrade ?? selectedGrade);
    setIndex(0);
    setFlipped(false);
  }, [lockedGrade, selectedGrade]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(masteredIds));
    } catch {
      // Ignore storage errors
    }
  }, [masteredIds]);

  const cards = useMemo(() => {
    const base =
      effectiveGradeTab === 'all'
        ? ALL_FLASHCARDS_GDCD
        : ALL_FLASHCARDS_GDCD.filter((c) => (c.gradeLevel ?? 6) === effectiveGradeTab);
    if (shuffleSeed === 0) return base;
    const copy = [...base];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = (i * 17 + shuffleSeed * 31) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [effectiveGradeTab, shuffleSeed]);

  const safeIdx = cards.length > 0 ? index % cards.length : 0;
  const card = cards[safeIdx] ?? ALL_FLASHCARDS_GDCD[0];

  const masteredInScope = cards.filter((c) => masteredIds.includes(c.id)).length;
  const masteryPercent = cards.length > 0 ? Math.round((masteredInScope / cards.length) * 100) : 0;
  const isCurrentMastered = card ? masteredIds.includes(card.id) : false;

  const handleSelectGradeTab = (tab: 'all' | GradeLevel) => {
    if (lockedGrade) return;
    setGradeTab(tab);
    setIndex(0);
    setFlipped(false);
    if (tab !== 'all') onChangeGrade?.(tab);
  };

  const handleNext = () => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  };

  const handlePrev = () => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  };

  const handleToggleMastered = (cardId: string) => {
    setMasteredIds((prev) => {
      const exists = prev.includes(cardId);
      const next = exists ? prev.filter((id) => id !== cardId) : [...prev, cardId];
      if (!exists) {
        const nextCount = cards.filter((c) => next.includes(c.id)).length;
        if (nextCount === cards.length && cards.length > 0) {
          launchCelebrationConfetti('grand');
        }
      }
      return next;
    });
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Top Ocean Frame Container */}
      <div className="relative rounded-[30px] overflow-hidden border-[3px] border-[#0284C7] shadow-[0_18px_45px_-20px_rgba(2,132,199,0.55)] p-4 sm:p-6 space-y-5">
        <img
          src={oceanBackdropImg}
          alt="Biển tri thức Thẻ nhớ GDCD CIVORA"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-sky-500/20 via-cyan-500/15 to-teal-700/25 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          {/* Top Row: Back + View Switcher + Shuffle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all"
            >
              <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
              <span>Về Thế giới CIVORA</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <div className="civora-wood-panel p-1 rounded-xl inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('deck')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    viewMode === 'deck'
                      ? 'civora-nav-active text-white'
                      : 'text-[#5C3412] hover:bg-white/70'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Bộ thẻ lật</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    viewMode === 'grid'
                      ? 'civora-nav-active text-white'
                      : 'text-[#5C3412] hover:bg-white/70'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Xem cả bộ ({cards.length})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setIndex(0);
                  setFlipped(false);
                }}
                className="civora-wood-panel px-3.5 py-2 rounded-xl hover:brightness-95 text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
                title="Xáo trộn thứ tự thẻ"
              >
                <Shuffle className="w-3.5 h-3.5 text-teal-700" />
                <span>Xáo thẻ</span>
              </button>
            </div>
          </div>

          {/* Illustrated Wood-Trimmed Banner */}
          <section className="civora-wood-panel rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] border-2 border-[#C58D53] flex items-center justify-center shrink-0 shadow-xs">
                  <MascotAvatarSvg size={44} hasHat />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold tracking-wider text-teal-800 uppercase">
                    THẺ GHI NHỚ THÔNG MINH · CIVORA GDCD
                  </p>
                  <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#4B280A]">
                    {lockedGrade
                      ? `Bộ Thẻ nhớ GDCD Lớp ${lockedGrade}`
                      : 'Kho Thẻ nhớ GDCD Khối 6–9'}
                  </h1>
                </div>
              </div>

              {/* Grade Filter Tabs or Locked Badge */}
              {lockedGrade ? (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-xs font-extrabold text-emerald-900 whitespace-nowrap shrink-0">
                  <Lock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Khối lớp của em: Lớp {lockedGrade}</span>
                </div>
              ) : (
                <div
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#FFFDF7]/90 border-2 border-[#DFC29D]"
                  role="tablist"
                  aria-label="Chọn khối lớp thẻ nhớ GDCD"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={effectiveGradeTab === 'all'}
                    onClick={() => handleSelectGradeTab('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                      effectiveGradeTab === 'all'
                        ? 'bg-[#0F2922] text-white shadow-xs'
                        : 'text-[#5C3412] hover:bg-amber-50'
                    }`}
                  >
                    Tất cả ({ALL_FLASHCARDS_GDCD.length})
                  </button>
                  {GRADE_LEVELS.map((g) => {
                    const count = ALL_FLASHCARDS_GDCD.filter(
                      (c) => (c.gradeLevel ?? 6) === g
                    ).length;
                    return (
                      <button
                        key={g}
                        type="button"
                        role="tab"
                        aria-selected={effectiveGradeTab === g}
                        onClick={() => handleSelectGradeTab(g)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                          effectiveGradeTab === g
                            ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                            : 'text-[#5C3412] hover:bg-amber-50'
                        }`}
                      >
                        Lớp {g} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Mastery Progress Strip */}
            <div className="rounded-2xl bg-white/85 border border-[#DFC29D] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#4B280A] tabular-nums">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Đã thuộc:{' '}
                  <strong className="text-emerald-700">
                    {masteredInScope}/{cards.length} thẻ
                  </strong>{' '}
                  ({masteryPercent}%)
                </span>
              </div>
              <div className="flex-1 min-w-[140px] max-w-sm h-2.5 rounded-full bg-[#F4E6CE] border border-[#D4A66A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${masteryPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs font-extrabold text-[#7A4B21] tabular-nums">
                Thẻ {safeIdx + 1}/{cards.length}
              </span>
            </div>
          </section>

          {/* DECK VIEW */}
          {viewMode === 'deck' && card && (
            <div className="space-y-5 max-w-3xl mx-auto">
              {/* Layered Card Stack Container */}
              <div className="relative pt-1 pb-3">
                {/* Decorative stacked cards behind */}
                <div
                  className="absolute inset-x-6 bottom-0 top-5 rounded-[30px] bg-[#E8D2AE] border-2 border-[#B3783E] shadow-sm pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-x-3 bottom-1.5 top-3 rounded-[30px] bg-[#F5E6CC] border-2 border-[#C58D53] shadow-sm pointer-events-none"
                  aria-hidden="true"
                />

                {/* Active Interactive Card */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFlipped((f) => !f);
                    }
                  }}
                  aria-label="Lật thẻ nhớ GDCD"
                  className={`relative w-full min-h-[330px] rounded-[30px] border-[3px] p-6 sm:p-8 flex flex-col justify-between cursor-pointer transition-all duration-300 shadow-[0_18px_35px_-16px_rgba(120,53,15,0.45)] select-none ${
                    flipped
                      ? 'bg-gradient-to-br from-[#ECFDF5] via-[#FFFDF7] to-teal-50 border-[#10B981]'
                      : 'bg-gradient-to-br from-[#FFFBF2] via-[#FFFDF7] to-amber-50/80 border-[#B9773B] hover:border-[#8C5220]'
                  }`}
                >
                  {/* Decorative Corner Brackets */}
                  <span className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#D4A66A] rounded-tl-md pointer-events-none" />
                  <span className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#D4A66A] rounded-tr-md pointer-events-none" />
                  <span className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#D4A66A] rounded-bl-md pointer-events-none" />
                  <span className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#D4A66A] rounded-br-md pointer-events-none" />

                  {/* Card Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-gradient-to-b from-[#FACC15] to-[#EAB308] border border-[#92400E] text-xs font-extrabold text-[#4B280A] shadow-2xs">
                        Lớp {card.gradeLevel ?? 6}
                      </span>
                      <span className="px-3 py-1 rounded-xl bg-white border border-[#DFC29D] text-xs font-extrabold text-[#5C3412]">
                        {card.category}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-extrabold ${
                        flipped
                          ? 'bg-emerald-600 border-emerald-800 text-white'
                          : 'bg-white border-[#C58D53] text-[#8C5220]'
                      }`}
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>{flipped ? 'Mặt sau · Đáp án' : 'Mặt trước · Chạm để lật'}</span>
                    </span>
                  </div>

                  {/* Card Centerpiece Content */}
                  <div className="my-6 text-center px-2 sm:px-6">
                    {!flipped ? (
                      <div className="space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-[#DFC29D] flex items-center justify-center mx-auto shadow-2xs">
                          <BookOpen className="w-6 h-6 text-[#9C622D]" />
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] leading-snug">
                          {card.front}
                        </h2>
                      </div>
                    ) : (
                      <div className="space-y-4 text-left">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Kiến thức cốt lõi</span>
                        </div>
                        <p className="font-display text-xl sm:text-2xl font-extrabold text-emerald-950 leading-snug">
                          {card.back}
                        </p>
                        <div className="rounded-2xl bg-white/95 border-2 border-emerald-200 p-4 text-sm text-[#372210] shadow-2xs">
                          <span className="font-extrabold text-emerald-800">
                            Ví dụ &amp; Căn cứ thực tiễn:{' '}
                          </span>
                          <span>{card.example}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAD6B3]/80">
                    <span className="text-xs font-bold text-[#7A4B21]">
                      Bấm vào mặt thẻ để lật qua lại giữa câu hỏi và ghi nhớ
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleMastered(card.id);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                        isCurrentMastered
                          ? 'bg-emerald-500 border-emerald-800 text-white shadow-2xs'
                          : 'bg-white hover:bg-emerald-50 border-emerald-400 text-emerald-900'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isCurrentMastered ? 'Đã thuộc ✓' : 'Đánh dấu Đã thuộc'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Navigation Buttons Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="civora-wood-panel px-5 py-2.5 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer transition-all"
                >
                  <ChevronLeft className="w-4 h-4 text-[#8C5220]" />
                  <span>Thẻ trước</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#FFB72B] to-[#F57C00] hover:brightness-105 border-2 border-[#78350F] text-sm font-extrabold text-white inline-flex items-center gap-2 cursor-pointer shadow-[0_3px_0_#78350F]"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>{flipped ? 'Lật về Câu hỏi' : 'Lật xem Đáp án'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#0F766E] to-[#0F2922] hover:brightness-110 border-2 border-[#064E3B] text-sm font-extrabold text-white inline-flex items-center gap-2 cursor-pointer shadow-[0_3px_0_#064E3B]"
                >
                  <span>Thẻ tiếp theo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* GRID VIEW */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cards.map((item, idx) => {
                const isGridFlipped = Boolean(gridFlippedIds[item.id]);
                const isDone = masteredIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() =>
                      setGridFlippedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className={`rounded-3xl border-2 p-4 flex flex-col justify-between min-h-[210px] cursor-pointer transition-all shadow-sm ${
                      isGridFlipped
                        ? 'bg-gradient-to-b from-emerald-50 to-[#FFFDF7] border-emerald-500'
                        : 'bg-[#FFFDF7] hover:bg-amber-50/70 border-[#C58D53]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-amber-100 border border-[#DFC29D] text-[#4B280A]">
                        #{idx + 1} · {item.category}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleMastered(item.id);
                        }}
                        className={`p-1 rounded-lg border text-[11px] font-extrabold cursor-pointer ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-700 text-white'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-700'
                        }`}
                        title={isDone ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="my-3">
                      {!isGridFlipped ? (
                        <p className="font-display text-base font-extrabold text-[#0F2922] leading-snug">
                          {item.front}
                        </p>
                      ) : (
                        <div className="space-y-2 text-xs">
                          <p className="font-extrabold text-emerald-900 leading-relaxed">
                            {item.back}
                          </p>
                          <p className="text-[#5C3412] bg-white rounded-xl p-2 border border-emerald-200">
                            <strong>VD:</strong> {item.example}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="text-[11px] font-bold text-[#8C5220] inline-flex items-center gap-1">
                      <RotateCw className="w-3 h-3" />
                      <span>{isGridFlipped ? 'Bấm để xem câu hỏi' : 'Bấm để lật đáp án'}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Card Index */}
      {viewMode === 'deck' && (
        <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#C58D53] shadow-xs p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#4B280A]">
              Chọn nhanh trong {cards.length} thẻ nhớ{' '}
              {effectiveGradeTab === 'all' ? '(Khối 6–9)' : `Lớp ${effectiveGradeTab}`}:
            </p>
            <span className="text-[11px] font-bold text-emerald-700">
              Màu xanh lá = Thẻ đã đánh dấu thuộc
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {cards.map((item, idx) => {
              const active = idx === safeIdx;
              const isDone = masteredIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIndex(idx);
                    setFlipped(false);
                  }}
                  className={`text-left p-3 rounded-2xl border-2 text-xs transition-all cursor-pointer flex items-start gap-2.5 ${
                    active
                      ? 'bg-gradient-to-r from-amber-100 to-amber-50 border-[#B45309] text-[#4B280A] shadow-xs'
                      : isDone
                        ? 'bg-emerald-50/80 hover:bg-emerald-100/70 border-emerald-300 text-emerald-950'
                        : 'bg-white hover:bg-amber-50/50 border-[#EAD6B3] text-slate-700'
                  }`}
                >
                  <span
                    className={`font-mono font-extrabold px-2 py-0.5 rounded-lg border shrink-0 tabular-nums ${
                      active
                        ? 'bg-[#F59E0B] border-[#78350F] text-white'
                        : isDone
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : 'bg-[#FFF8EB] border-[#DFC29D] text-[#4B280A]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-extrabold text-[11px] text-teal-800">{item.category}</p>
                    <p className="font-bold text-[#0F2922] line-clamp-1 mt-0.5">{item.front}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
