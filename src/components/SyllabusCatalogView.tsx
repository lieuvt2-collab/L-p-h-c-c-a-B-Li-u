import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Lightbulb,
  Scale,
  Search,
  Sparkles,
  Type,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { GradeLevel, IslandId, IslandZone } from '../data/gdcdData';
import {
  ALL_FLASHCARDS_GDCD,
  ALL_QUIZ_QUESTIONS,
  getIslandZonesByGrade,
  getZoneGameContent,
} from '../data/gdcdGrades789';
import { GRADE_BOOK_METAS, SYLLABUS_CATALOG, SyllabusLessonEntry } from '../data/syllabusCatalog';

interface SyllabusCatalogViewProps {
  selectedGrade: GradeLevel;
  lockedGrade?: GradeLevel | null;
  completedZones: string[];
  onSelectLesson: (islandId: IslandId, gradeLevel: GradeLevel, zoneId: string) => void;
  onChangeGrade?: (grade: GradeLevel) => void;
  onBack: () => void;
}

const TRAIL_STORAGE_KEY = 'civora_trail_progress_v2';

function readTrailStageCount(zoneId: string): number {
  try {
    const raw = window.localStorage.getItem(TRAIL_STORAGE_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, string[]>;
    return Array.isArray(map[zoneId]) ? map[zoneId].length : 0;
  } catch {
    return 0;
  }
}

function resolveZoneForEntry(entry: SyllabusLessonEntry): IslandZone | null {
  const inGrade = getIslandZonesByGrade(entry.islandId, entry.gradeLevel);
  const direct = inGrade.find((z) => z.id === entry.zoneId);
  if (direct) return direct;
  const allInIsland = getIslandZonesByGrade(entry.islandId, 'all');
  return allInIsland.find((z) => z.id === entry.zoneId) ?? null;
}

export function SyllabusCatalogView({
  selectedGrade,
  lockedGrade = null,
  completedZones,
  onSelectLesson,
  onChangeGrade,
  onBack,
}: SyllabusCatalogViewProps) {
  const [gradeTab, setGradeTab] = useState<'all' | GradeLevel>(lockedGrade ?? selectedGrade);
  const [query, setQuery] = useState('');
  const [readingLessonId, setReadingLessonId] = useState<string | null>(null);
  const [largeFont, setLargeFont] = useState(false);
  const [bookAnswerPicked, setBookAnswerPicked] = useState<Record<string, number>>({});
  const [revealedHurdles, setRevealedHurdles] = useState<Record<string, number>>({});

  const effectiveGradeTab: 'all' | GradeLevel = lockedGrade ?? gradeTab;

  useEffect(() => {
    setGradeTab(lockedGrade ?? selectedGrade);
    setReadingLessonId(null);
  }, [lockedGrade, selectedGrade]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYLLABUS_CATALOG.filter((item) => {
      const matchGrade = effectiveGradeTab === 'all' || item.gradeLevel === effectiveGradeTab;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.keyFocus.toLowerCase().includes(q) ||
        item.topicGroup.toLowerCase().includes(q) ||
        item.islandName.toLowerCase().includes(q);
      return matchGrade && matchQuery;
    });
  }, [effectiveGradeTab, query]);

  const groupedBooks = useMemo(() => {
    const gradesToShow =
      effectiveGradeTab === 'all'
        ? ([6, 7, 8, 9] as GradeLevel[])
        : ([effectiveGradeTab] as GradeLevel[]);
    return gradesToShow
      .map((g) => ({
        meta: GRADE_BOOK_METAS.find((m) => m.gradeLevel === g)!,
        lessons: filteredEntries.filter((e) => e.gradeLevel === g),
      }))
      .filter((group) => group.lessons.length > 0);
  }, [filteredEntries, effectiveGradeTab]);

  const scopedCatalog = lockedGrade
    ? SYLLABUS_CATALOG.filter((e) => e.gradeLevel === lockedGrade)
    : SYLLABUS_CATALOG;
  const totalUniqueLessons = scopedCatalog.length;
  const totalDoneCount = scopedCatalog.filter((e) => completedZones.includes(e.zoneId)).length;

  const readingEntry = useMemo(
    () => (readingLessonId ? SYLLABUS_CATALOG.find((e) => e.id === readingLessonId) ?? null : null),
    [readingLessonId]
  );

  const readingZone = useMemo(
    () => (readingEntry ? resolveZoneForEntry(readingEntry) : null),
    [readingEntry]
  );

  const readingGameContent = useMemo(
    () => (readingZone ? getZoneGameContent(readingZone) : null),
    [readingZone]
  );

  const sameBookLessons = useMemo(() => {
    if (!readingEntry) return [];
    return SYLLABUS_CATALOG.filter((e) => e.gradeLevel === readingEntry.gradeLevel);
  }, [readingEntry]);

  const readingExtraRefs = useMemo(() => {
    if (!readingEntry) return { flashcards: [], questions: [] };
    const lessonTag = `Bài ${readingEntry.lessonNumber}`;
    const flashcards = ALL_FLASHCARDS_GDCD.filter(
      (c) => (c.gradeLevel ?? 6) === readingEntry.gradeLevel && c.category.includes(lessonTag)
    ).slice(0, 3);
    const questions = ALL_QUIZ_QUESTIONS.filter(
      (q) => q.reference.includes(lessonTag) && (readingEntry.gradeLevel === 6 ? !q.grade.startsWith('Lớp') : q.grade === `Lớp ${readingEntry.gradeLevel}`)
    ).slice(0, 2);
    return { flashcards, questions };
  }, [readingEntry]);

  const handleOpenLesson = (entry: SyllabusLessonEntry) => {
    onChangeGrade?.(entry.gradeLevel);
    onSelectLesson(entry.islandId, entry.gradeLevel, entry.zoneId);
  };

  const handleOpenBookReader = (entry: SyllabusLessonEntry) => {
    onChangeGrade?.(entry.gradeLevel);
    setReadingLessonId(entry.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ===================== TEXTBOOK READER MODE ("ĐỌC SÁCH GIÁO KHOA") =====================
  if (readingEntry && readingZone) {
    const bookMeta = GRADE_BOOK_METAS.find((m) => m.gradeLevel === readingEntry.gradeLevel);
    const currentIdxInBook = sameBookLessons.findIndex((e) => e.id === readingEntry.id);
    const prevEntry = currentIdxInBook > 0 ? sameBookLessons[currentIdxInBook - 1] : null;
    const nextEntry =
      currentIdxInBook >= 0 && currentIdxInBook + 1 < sameBookLessons.length
        ? sameBookLessons[currentIdxInBook + 1]
        : null;
    const isDone = completedZones.includes(readingEntry.zoneId);
    const trailSteps = isDone ? 10 : readTrailStageCount(readingEntry.zoneId);
    const pickedBookOption = bookAnswerPicked[readingZone.id];
    const hasAnsweredBook = pickedBookOption !== undefined;
    const isBookRight = pickedBookOption === readingZone.checkQuestion.correctIndex;

    return (
      <div className="space-y-5">
        {/* Reader Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReadingLessonId(null)}
              className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
              <span>Quay lại Mục lục SGK</span>
            </button>

            <button
              type="button"
              onClick={() => setLargeFont((v) => !v)}
              className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                largeFont
                  ? 'bg-amber-400 border-[#78350F] text-[#4B280A]'
                  : 'bg-white border-[#C58D53] text-[#5C3412] hover:bg-amber-50'
              }`}
              title="Đổi cỡ chữ dễ đọc"
            >
              <Type className="w-4 h-4" />
              <span>{largeFont ? 'Cỡ chữ: Lớn' : 'Cỡ chữ: Vừa'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleOpenLesson(readingEntry)}
            className="game-btn px-4 py-2 rounded-xl bg-gradient-to-b from-[#0F766E] to-[#0F2922] border-[#064E3B] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Vào Vượt 10 ải bài này</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Textbook Two-Column Layout: Book Page Left + Quick Book TOC Right */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: OPEN TEXTBOOK PAGE */}
          <article className="xl:col-span-8 rounded-[28px] bg-[#FFFDF7] border-[3px] border-[#C58D53] shadow-[0_16px_40px_-18px_rgba(120,53,15,0.32)] overflow-hidden">
            {/* Book Header Banner */}
            <header className="px-6 py-5 bg-gradient-to-r from-[#FFF6E2] via-[#FFFDF7] to-emerald-50/70 border-b-2 border-[#E7CEAA] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/80 border border-[#C58D53] text-xs font-extrabold text-[#4B280A]">
                  <BookMarked className="w-3.5 h-3.5 text-[#8C5220]" />
                  {bookMeta?.bookTitle ?? `SGK GDCD Lớp ${readingEntry.gradeLevel}`} · {readingEntry.topicGroup}
                </span>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-[#DFC29D] text-[#5C3412] tabular-nums">
                  Trang {readingEntry.lessonNumber}/{sameBookLessons.length} ·{' '}
                  {isDone ? 'Đã xong 10/10 ải' : `${Math.min(10, trailSteps)}/10 ải`}
                </span>
              </div>

              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] leading-tight">
                  {readingEntry.title}
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-teal-800 mt-1.5 inline-flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Thuộc bản đồ: {readingEntry.islandName} · Trọng tâm: {readingEntry.keyFocus}</span>
                </p>
              </div>
            </header>

            {/* Book Body Sections */}
            <div className={`p-6 sm:p-8 space-y-6 ${largeFont ? 'text-base leading-relaxed' : 'text-sm leading-relaxed'}`}>
              {/* Section I: Khởi động & Dẫn nhập */}
              <section className="rounded-2xl bg-gradient-to-br from-amber-50/85 to-[#FFFDF7] border-2 border-[#DFC29D] p-5 space-y-2">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#78350F] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>I. Mục tiêu &amp; Dẫn nhập bài học</span>
                </h2>
                <p className="text-[#3F240B] font-medium">{readingZone.summary}</p>
              </section>

              {/* Section II: Khám phá Kiến thức SGK */}
              <section className="space-y-3">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2922] flex items-center gap-2 border-b border-[#EAD6B3] pb-2">
                  <BookOpen className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>II. Khám phá kiến thức trọng tâm (SGK)</span>
                </h2>

                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded-2xl bg-white border-2 border-[#EAD6B3] p-4 space-y-1 shadow-2xs">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#B45309]">
                      1. Khái niệm &amp; Biểu hiện cơ bản
                    </p>
                    <p className="text-[#2D1A08]">
                      {readingZone.keyPoints[0] ?? readingZone.summary}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border-2 border-teal-200 p-4 space-y-1 shadow-2xs">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#0F766E]">
                      2. Hành vi chuẩn mực cần rèn luyện
                    </p>
                    <p className="text-[#0F2922]">
                      {readingZone.keyPoints[1] ?? readingEntry.keyFocus}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-300 p-4 space-y-1 shadow-2xs">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5" />
                      <span>3. Ý nghĩa, Lưu ý &amp; Cơ sở pháp lý</span>
                    </p>
                    <p className="text-[#064E3B] font-medium">
                      {readingZone.keyPoints[2] ?? readingZone.checkQuestion.explanation}
                    </p>
                  </div>
                </div>
              </section>

              {/* Section III: Ghi nhớ & Đối chiếu chuẩn mực */}
              {readingGameContent && readingGameContent.flipPairs.length > 0 && (
                <section className="space-y-3">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2922] flex items-center gap-2 border-b border-[#EAD6B3] pb-2">
                    <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>III. Bảng ghi nhớ nhanh &amp; Câu nói / Quy tắc chuẩn</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {readingGameContent.flipPairs.map((pair, idx) => (
                      <div
                        key={pair.id}
                        className="rounded-2xl bg-[#FFF9ED] border border-[#DFC29D] p-3.5 space-y-1"
                      >
                        <p className="text-xs font-extrabold text-[#8C5220]">
                          {idx + 1}. {pair.left}
                        </p>
                        <p className="text-[#2D1A08] font-medium">{pair.right}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Extra Flashcards for this lesson if matched */}
              {readingExtraRefs.flashcards.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#7A4B21]">
                    Thẻ kiến thức bổ trợ bài {readingEntry.lessonNumber}
                  </h3>
                  <div className="space-y-2.5">
                    {readingExtraRefs.flashcards.map((fc) => (
                      <div
                        key={fc.id}
                        className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 space-y-1.5"
                      >
                        <p className="font-bold text-[#0F2922]">{fc.front}</p>
                        <p className="text-slate-700">{fc.back}</p>
                        <p className="text-xs text-teal-800 font-semibold">
                          Ví dụ thực tế: {fc.example}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Section IV: Tình huống thực hành & Tự kiểm tra ngay trong sách */}
              <section className="space-y-4">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2922] flex items-center gap-2 border-b border-[#EAD6B3] pb-2">
                  <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>IV. Luyện tập &amp; Vận dụng tình huống SGK</span>
                </h2>

                {/* Practical situations (hurdles) */}
                {readingGameContent && readingGameContent.hurdles.length > 0 && (
                  <div className="space-y-3">
                    {readingGameContent.hurdles.map((h, hIdx) => {
                      const key = `${readingZone.id}-${h.id}`;
                      const pickedIdx = revealedHurdles[key];
                      const answered = pickedIdx !== undefined;
                      return (
                        <div
                          key={h.id}
                          className="rounded-2xl bg-white border-2 border-[#E7CEAA] p-4 space-y-2.5"
                        >
                          <p className="text-xs font-extrabold text-teal-800">
                            Tình huống {hIdx + 1} · {h.obstacleName}
                          </p>
                          <p className="font-semibold text-[#0F2922]">{h.situation}</p>
                          <div className="space-y-1.5">
                            {h.options.map((opt, oIdx) => {
                              const isChosen = pickedIdx === oIdx;
                              const isRightOpt = oIdx === h.correctIndex;
                              let cls = 'bg-[#FFFDF7] hover:bg-amber-50 border-[#DFC29D] text-[#3F240B]';
                              if (answered) {
                                if (isRightOpt) cls = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                                else if (isChosen) cls = 'bg-rose-50 border-rose-300 text-rose-900';
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setRevealedHurdles((prev) => ({ ...prev, [key]: oIdx }))
                                  }
                                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${cls}`}
                                >
                                  <span className="font-mono font-bold mr-2">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                          {answered && (
                            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                              Lời khuyên chuẩn SGK: {h.successTip}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Self-check end-of-lesson question */}
                <div className="rounded-2xl bg-gradient-to-br from-emerald-50/80 to-teal-50/70 border-2 border-teal-300 p-5 space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-teal-900">
                    Câu hỏi tự kiểm tra cuối bài
                  </p>
                  <p className="font-bold text-[#0F2922]">{readingZone.checkQuestion.prompt}</p>
                  <div className="space-y-2">
                    {readingZone.checkQuestion.options.map((opt, idx) => {
                      const isPicked = pickedBookOption === idx;
                      const isCorrectOpt = idx === readingZone.checkQuestion.correctIndex;
                      let bgClass = 'bg-white hover:bg-amber-50 border-[#DFC29D] text-[#0F2922]';
                      if (hasAnsweredBook) {
                        if (isCorrectOpt)
                          bgClass = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold';
                        else if (isPicked) bgClass = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setBookAnswerPicked((prev) => ({ ...prev, [readingZone.id]: idx }))
                          }
                          className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm transition-all cursor-pointer flex items-start gap-2.5 ${bgClass}`}
                        >
                          <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-white border border-slate-300 shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {hasAnsweredBook && (
                    <div
                      className={`rounded-xl p-3.5 border text-xs sm:text-sm space-y-1 ${
                        isBookRight
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          : 'bg-amber-50 border-amber-300 text-amber-950'
                      }`}
                    >
                      <p className="font-extrabold">
                        {isBookRight
                          ? 'Chính xác! Cậu đã nắm vững nội dung trọng tâm bài học.'
                          : 'Chưa đúng rồi — cậu đọc lại phần giải thích bên dưới nhé:'}
                      </p>
                      <p>{readingZone.checkQuestion.explanation}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Book Chapter Prev / Next Footer */}
              <footer className="pt-4 border-t-2 border-[#EAD6B3] flex flex-wrap items-center justify-between gap-3">
                {prevEntry ? (
                  <button
                    type="button"
                    onClick={() => handleOpenBookReader(prevEntry)}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Bài {prevEntry.lessonNumber}</span>
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => handleOpenLesson(readingEntry)}
                  className="game-btn px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#FFB72B] to-[#F57C00] border-[#78350F] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Vào học 10 ải {`Bài ${readingEntry.lessonNumber}`}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {nextEntry ? (
                  <button
                    type="button"
                    onClick={() => handleOpenBookReader(nextEntry)}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Bài {nextEntry.lessonNumber}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <span />
                )}
              </footer>
            </div>
          </article>

          {/* RIGHT SIDEBAR: BOOK CHAPTER INDEX */}
          <aside className="xl:col-span-4 civora-wood-panel rounded-3xl p-4 sm:p-5 space-y-3 shadow-md xl:sticky xl:top-20">
            <div className="flex items-center justify-between gap-2 border-b border-[#D8B48A] pb-2.5">
              <div>
                <p className="text-[11px] font-extrabold text-[#8C5220] uppercase">
                  Mục lục cuốn sách
                </p>
                <h2 className="font-display text-base font-extrabold text-[#4B280A]">
                  SGK GDCD Lớp {readingEntry.gradeLevel} ({sameBookLessons.length} bài)
                </h2>
              </div>
              <BookOpen className="w-5 h-5 text-[#0F766E] shrink-0" />
            </div>

            <div className="space-y-1.5 max-h-[65vh] overflow-y-auto pr-1">
              {sameBookLessons.map((item) => {
                const isActive = item.id === readingEntry.id;
                const itemDone = completedZones.includes(item.zoneId);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenBookReader(item)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#FFB72B] to-[#F59E0B] border-[#78350F] text-white shadow-xs'
                        : itemDone
                          ? 'bg-emerald-50/90 hover:bg-emerald-100 border-emerald-300 text-emerald-950'
                          : 'bg-white hover:bg-amber-50 border-[#DFC29D] text-[#4B280A]'
                    }`}
                  >
                    <span className="text-xs font-bold line-clamp-1">{item.title}</span>
                    {itemDone && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-emerald-600'}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ===================== TABLE OF CONTENTS MODE ("MỤC LỤC SGK") =====================
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
          <span>Về Thế giới CIVORA</span>
        </button>

        <div className="civora-wood-panel px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#5C3412] tabular-nums">
          Tổng chương trình: <strong className="text-[#0F2922]">{totalUniqueLessons} bài</strong> · Đã hoàn thành{' '}
          <strong className="text-emerald-700">
            {totalDoneCount}/{totalUniqueLessons}
          </strong>
        </div>
      </div>

      {/* Header + 4-Grade Book Tabs & Search */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-[#FFF6E5] to-sky-50/70 border-2 border-[#C58D53] shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-extrabold tracking-wide text-teal-800">
              CHƯƠNG TRÌNH GDPT 2018 · SÁCH GIÁO KHOA GIÁO DỤC CÔNG DÂN THCS
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
              {lockedGrade
                ? `Sách Giáo Khoa & Mục lục GDCD Lớp ${lockedGrade}`
                : 'Sách Giáo Khoa & Mục lục GDCD Khối 6, 7, 8, 9'}
            </h1>
            <p className="text-sm text-[#5C3412] max-w-2xl">
              {lockedGrade
                ? `Đọc trọn vẹn nội dung Sách Giáo Khoa GDCD Lớp ${lockedGrade} ngay tại đây hoặc nhấn Vào học 10 ải để thực hành.`
                : 'Đọc trực tiếp nội dung từng bài Sách Giáo Khoa cả 4 khối lớp hoặc mở bản đồ Vượt 10 ải (2 tuần) để thực hành.'}
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#8C5220] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên bài, chủ đề..."
              aria-label="Tìm kiếm bài học trong sách giáo khoa GDCD"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border-2 border-[#C58D53] bg-white focus:border-teal-700 focus:outline-none text-sm font-medium text-[#0F2922]"
            />
          </div>
        </div>

        {/* Grade Book Tabs (Unlocked/Teacher) OR Locked Grade Badge (Student) */}
        {lockedGrade ? (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-xs font-extrabold text-emerald-900">
            <span>Khối lớp của em: Lớp {lockedGrade} ({totalUniqueLessons} bài chính thức · Đọc sách &amp; Thực hành 10 ải)</span>
          </div>
        ) : (
          <div
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4E6CE]/70 border-2 border-[#DFC29D]"
            role="tablist"
            aria-label="Chọn sách giáo khoa theo khối lớp"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveGradeTab === 'all'}
              onClick={() => setGradeTab('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                effectiveGradeTab === 'all'
                  ? 'bg-[#0F2922] text-white shadow-sm'
                  : 'text-[#5C3412] hover:bg-white/80'
              }`}
            >
              Cả 4 cuốn sách ({SYLLABUS_CATALOG.length} bài)
            </button>
            {GRADE_BOOK_METAS.map((meta) => (
              <button
                key={meta.gradeLevel}
                type="button"
                role="tab"
                aria-selected={effectiveGradeTab === meta.gradeLevel}
                onClick={() => {
                  setGradeTab(meta.gradeLevel);
                  onChangeGrade?.(meta.gradeLevel);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                  effectiveGradeTab === meta.gradeLevel
                    ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                    : 'text-[#5C3412] hover:bg-white/80'
                }`}
              >
                SGK Lớp {meta.gradeLevel} ({meta.totalLessons} bài)
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Book Sections */}
      {groupedBooks.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#DFC29D] p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[#8C5220] mx-auto" />
          <p className="font-display text-lg font-extrabold text-[#0F2922]">
            Không tìm thấy bài học phù hợp
          </p>
          <p className="text-sm text-[#7A4B21]">
            Cậu thử xóa từ khóa tìm kiếm hoặc chọn khối lớp khác nhé.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedBooks.map(({ meta, lessons }) => {
            const doneInBook = lessons.filter((l) => completedZones.includes(l.zoneId)).length;
            return (
              <section
                key={meta.gradeLevel}
                className="rounded-3xl bg-white border-2 border-[#DFC29D] shadow-xs overflow-hidden"
              >
                {/* Grade Book Banner */}
                <div className="px-5 py-4 bg-gradient-to-r from-[#FFF8EB] via-[#FFFDF7] to-emerald-50/50 border-b-2 border-[#EAD6B3] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#FACC15] to-[#D97706] border-2 border-[#78350F] text-white font-display font-extrabold text-base flex items-center justify-center shrink-0 tabular-nums shadow-xs">
                      L{meta.gradeLevel}
                    </div>
                    <div>
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2922]">
                        {meta.bookTitle}
                      </h2>
                      <p className="text-xs font-medium text-[#7A4B21]">{meta.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenBookReader(lessons[0])}
                      className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#8C5220]" />
                      <span>Đọc sách từ Bài 1</span>
                    </button>
                    <div className="px-3 py-1.5 rounded-xl bg-white border border-[#DFC29D] text-xs font-extrabold text-[#4B280A] tabular-nums">
                      Tiến độ:{' '}
                      <span className="text-emerald-700">
                        {doneInBook}/{lessons.length} bài
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clean Table-of-Contents Rows */}
                <div className="divide-y divide-[#F0DFC4]">
                  {lessons.map((lesson) => {
                    const isDone = completedZones.includes(lesson.zoneId);
                    const trailSteps = isDone ? 10 : readTrailStageCount(lesson.zoneId);
                    return (
                      <div
                        key={lesson.id}
                        className="px-5 py-4 hover:bg-amber-50/45 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#7A4B21]">
                            <span className="font-bold text-teal-800">{lesson.topicGroup}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#5C3412] font-semibold">
                              <Compass className="w-3.5 h-3.5 text-amber-600" />
                              {lesson.islandName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-bold tabular-nums">
                              {isDone ? 'Đã xong 10/10 ải (2 tuần)' : `${Math.min(10, trailSteps)}/10 ải`}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenBookReader(lesson)}
                            className="text-left group cursor-pointer"
                          >
                            <h3 className="font-display text-base font-extrabold text-[#0F2922] group-hover:text-teal-800 leading-snug transition-colors">
                              {lesson.title}
                            </h3>
                          </button>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {lesson.keyFocus}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {isDone && (
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 whitespace-nowrap mr-1">
                              <CheckCircle2 className="w-4 h-4" />
                              Xong
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenBookReader(lesson)}
                            className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#FFF8EB] hover:bg-amber-100 border-2 border-[#C58D53] text-[#4B280A] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#8C5220]" />
                            <span>Đọc SGK</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenLesson(lesson)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                              isDone
                                ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900'
                                : 'bg-gradient-to-b from-[#0F766E] to-[#0F2922] hover:brightness-110 border-[#064E3B] text-white shadow-xs'
                            }`}
                          >
                            <span>{isDone ? 'Ôn 10 ải' : 'Vào 10 ải'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
