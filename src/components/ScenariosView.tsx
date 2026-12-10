import { AlertTriangle, ArrowLeft, CheckCircle2, Info, RotateCcw, Scale, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import scenarioImg from '../assets/images/scenario_digital_citizen_1794650447390.jpg';
import {
  GROWTH_STAGES,
  GradeLevel,
  PILLARS,
  PillarId,
  STUDY_LEVELS,
  ScenarioChoice,
  StudyLevel,
  getPillarLabel,
  getPillarShortLabel,
  getQuestionStudyLevel,
  getStageForPoints,
  getStudyLevelMeta,
} from '../data/gdcdData';
import { ALL_CIVIC_SCENARIOS, ALL_QUIZ_QUESTIONS } from '../data/gdcdGrades789';

interface ScenariosViewProps {
  totalScore: number;
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  completedScenarioIds: string[];
  onSolveScenario: (scenarioId: string, choice: ScenarioChoice, pillar: PillarId) => void;
  onSaveQuizScore: (correct: number, total: number) => void;
  onBack?: () => void;
}

type PracticeMode = 'cases' | 'quiz';
type GradeFilter = 'Tất cả' | 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
type PillarFilter = 'Tất cả' | PillarId;
type LevelFilter = 'Tất cả' | StudyLevel;

function matchesGradeText(text: string, grade: GradeLevel): boolean {
  if (grade === 6) {
    return (
      text.includes('6') ||
      text === 'Học kì I' ||
      text === 'Học kì II' ||
      text === 'Kỹ năng & Luật'
    );
  }
  return text.includes(String(grade));
}

export function ScenariosView({
  totalScore,
  selectedGrade = 6,
  lockedGrade = null,
  selectedScenarioId,
  onSelectScenario,
  completedScenarioIds,
  onSolveScenario,
  onSaveQuizScore,
  onBack,
}: ScenariosViewProps) {
  const [mode, setMode] = useState<PracticeMode>('cases');
  const [selectedChoiceMap, setSelectedChoiceMap] = useState<Record<string, string>>({});
  const [imgFailed, setImgFailed] = useState(false);

  const [gradeFilter, setGradeFilter] = useState<GradeFilter>(
    lockedGrade ? (`Lớp ${lockedGrade}` as GradeFilter) : (`Lớp ${selectedGrade}` as GradeFilter)
  );
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>('Tất cả');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('Tất cả');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setGradeFilter(
      lockedGrade ? (`Lớp ${lockedGrade}` as GradeFilter) : (`Lớp ${selectedGrade}` as GradeFilter)
    );
  }, [lockedGrade, selectedGrade]);

  const effectiveGradeFilter: GradeFilter = lockedGrade
    ? (`Lớp ${lockedGrade}` as GradeFilter)
    : gradeFilter;

  const currentStage = getStageForPoints(totalScore);
  const nextStage = GROWTH_STAGES.find((s) => s.level === currentStage.level + 1) ?? null;
  const stageSpan = nextStage ? Math.max(1, nextStage.minPoints - currentStage.minPoints) : 1;
  const stagePercent = nextStage
    ? Math.min(100, Math.round(((totalScore - currentStage.minPoints) / stageSpan) * 100))
    : 100;

  const visibleScenarios = useMemo(() => {
    if (!lockedGrade) return ALL_CIVIC_SCENARIOS;
    const filtered = ALL_CIVIC_SCENARIOS.filter((s) => matchesGradeText(s.grade, lockedGrade));
    return filtered.length > 0 ? filtered : ALL_CIVIC_SCENARIOS;
  }, [lockedGrade]);

  const activeScenario =
    visibleScenarios.find((s) => s.id === selectedScenarioId) ?? visibleScenarios[0];
  const chosenChoiceId = selectedChoiceMap[activeScenario.id];
  const chosenChoice = activeScenario.choices.find((c) => c.id === chosenChoiceId) ?? null;

  const orderedQuestions = useMemo(() => {
    const base = lockedGrade
      ? ALL_QUIZ_QUESTIONS.filter((q) => matchesGradeText(q.grade, lockedGrade))
      : [...ALL_QUIZ_QUESTIONS];
    if (shuffleSeed === 0) return base;
    for (let i = base.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    return base;
  }, [shuffleSeed, lockedGrade]);

  const filteredQuestions = orderedQuestions.filter((q) => {
    const matchGrade =
      effectiveGradeFilter === 'Tất cả' ||
      (effectiveGradeFilter === 'Lớp 6'
        ? matchesGradeText(q.grade, 6)
        : q.grade === effectiveGradeFilter);
    const matchPillar = pillarFilter === 'Tất cả' || q.pillar === pillarFilter;
    const matchLevel = levelFilter === 'Tất cả' || getQuestionStudyLevel(q) === levelFilter;
    return matchGrade && matchPillar && matchLevel;
  });

  const answeredCount = filteredQuestions.filter((q) => quizAnswers[q.id] !== undefined).length;
  const correctCount = filteredQuestions.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;

  const handleChooseScenarioOption = (choice: ScenarioChoice) => {
    setSelectedChoiceMap((prev) => ({ ...prev, [activeScenario.id]: choice.id }));
    onSolveScenario(activeScenario.id, choice, activeScenario.pillar);
  };

  const handleAnswerQuiz = (questionId: string, optionIndex: number) => {
    if (quizAnswers[questionId] !== undefined) return;
    const nextAnswers = { ...quizAnswers, [questionId]: optionIndex };
    setQuizAnswers(nextAnswers);

    const question = ALL_QUIZ_QUESTIONS.find((q) => q.id === questionId);
    if (question && optionIndex === question.correctIndex) {
      onSaveQuizScore(1, filteredQuestions.length);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
  };

  return (
    <div className="space-y-6">
      {onBack && (
        <div>
          <button
            type="button"
            onClick={onBack}
            className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
            <span>Về Thế giới CIVORA</span>
          </button>
        </div>
      )}

      {/* Header Banner + Live Study Level */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-[#FFF6E5] to-emerald-50/70 border-2 border-[#C58D53] shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-teal-800">
              {lockedGrade
                ? `THỰC HÀNH GDCD LỚP ${lockedGrade} · TÌNH HUỐNG & TRẮC NGHIỆM`
                : 'THỰC HÀNH GDCD THCS (6–9) · TÌNH HUỐNG & TRẮC NGHIỆM'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] mt-1">
              {lockedGrade
                ? `Phòng xử lý Tình huống & Ôn tập GDCD Lớp ${lockedGrade}`
                : 'Phòng xử lý Tình huống & Ôn tập GDCD Lớp 6–9'}
            </h1>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4E6CE]/75 border-2 border-[#DFC29D] shrink-0">
            <button
              type="button"
              onClick={() => setMode('cases')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                mode === 'cases'
                  ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                  : 'text-[#5C3412] hover:bg-white/80'
              }`}
            >
              Tình huống ứng xử ({visibleScenarios.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('quiz')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                mode === 'quiz'
                  ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                  : 'text-[#5C3412] hover:bg-white/80'
              }`}
            >
              {lockedGrade
                ? `Trắc nghiệm Lớp ${lockedGrade} (${orderedQuestions.length} câu)`
                : `Trắc nghiệm GDCD Khối 6–9 (${ALL_QUIZ_QUESTIONS.length} câu)`}
            </button>
          </div>
        </div>

        <div className="bg-white border-2 border-[#EAD6B3] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#FACC15] to-[#D97706] border border-[#78350F] text-white font-mono text-xs font-extrabold tabular-nums">
              Lv.{currentStage.level}
            </span>
            <p className="text-xs sm:text-sm font-extrabold text-[#0F2922]">
              {currentStage.name} · <span className="font-mono text-[#7A4B21]">{totalScore} điểm</span>
            </p>
          </div>
          <div className="flex items-center gap-3 sm:w-64">
            <div className="flex-1 h-2.5 rounded-full bg-[#EAD6B3] border border-[#C58D53]/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#84CC16] to-[#16A34A] transition-all duration-300"
                style={{ width: `${stagePercent}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-[#5C3412] whitespace-nowrap tabular-nums">
              {nextStage ? `Lên Lv.${nextStage.level} (${stagePercent}%)` : 'Tối đa'}
            </span>
          </div>
        </div>
      </div>

      {mode === 'cases' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage */}
          <div className="lg:col-span-8 island-card bg-white rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-teal-700">
                    {activeScenario.grade} · {getPillarLabel(activeScenario.pillar)}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#0F2922] mt-1.5">
                    {activeScenario.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mt-3">
                    {activeScenario.context}
                  </p>
                </div>
              </div>
              <div className="md:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-teal-50 min-h-[160px]">
                {!imgFailed ? (
                  <img
                    src={scenarioImg}
                    alt="Học sinh THCS thảo luận giải quyết tình huống Giáo dục Công dân"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[160px] flex flex-col items-center justify-center p-4 text-center">
                    <Scale className="w-8 h-8 text-teal-700 mb-1.5" />
                    <span className="text-xs font-bold text-slate-800">Tình huống GDCD</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <p className="text-xs font-bold text-amber-800">CÂU HỎI ĐẶT RA</p>
              <p className="text-sm font-semibold text-slate-900 mt-1 leading-relaxed">
                {activeScenario.dilemma}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-500">CHỌN PHƯƠNG ÁN XỬ LÝ:</p>
              {activeScenario.choices.map((choice, idx) => {
                const isSelected = chosenChoiceId === choice.id;
                const letter = String.fromCharCode(65 + idx);
                let bg = 'bg-slate-50/70 hover:bg-slate-100';
                if (isSelected) {
                  bg =
                    choice.outcome === 'optimal'
                      ? 'bg-emerald-50 border-emerald-300'
                      : choice.outcome === 'partial'
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-red-50 border-red-300';
                }
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleChooseScenarioOption(choice)}
                    className={`game-btn w-full text-left p-4 rounded-xl flex items-start gap-3.5 cursor-pointer ${bg}`}
                  >
                    <span className="font-mono text-xs font-bold w-6 h-6 rounded-md bg-white border border-slate-300 text-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      {letter}
                    </span>
                    <span className="text-sm font-medium text-slate-800 leading-relaxed">
                      {choice.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {chosenChoice && (
              <div
                className={`p-5 rounded-xl border space-y-2.5 ${
                  chosenChoice.outcome === 'optimal'
                    ? 'bg-emerald-50/80 border-emerald-200'
                    : chosenChoice.outcome === 'partial'
                      ? 'bg-amber-50/80 border-amber-200'
                      : 'bg-red-50/80 border-red-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-bold text-sm text-slate-900">
                    {chosenChoice.outcome === 'optimal' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                    {chosenChoice.outcome === 'partial' && (
                      <Info className="w-4 h-4 text-amber-600" />
                    )}
                    {chosenChoice.outcome === 'unsuitable' && (
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    )}
                    <span>Đánh giá: {chosenChoice.outcomeText}</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                    +1 Sao ★ · +Kim cương
                  </span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{chosenChoice.feedback}</p>
                <p className="text-xs text-slate-600 pt-2 border-t border-slate-900/10">
                  <span className="font-bold text-slate-900">Căn cứ pháp luật:</span>{' '}
                  {chosenChoice.legalBasis}
                </p>
              </div>
            )}
          </div>

          {/* Right List */}
          <aside className="lg:col-span-4 island-card bg-white rounded-2xl p-5 space-y-3">
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5">
              <h3 className="font-display text-base font-bold text-slate-900">
                Danh sách tình huống
              </h3>
              <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                {visibleScenarios.filter((s) => completedScenarioIds.includes(s.id)).length}/
                {visibleScenarios.length} đã giải
              </span>
            </div>

            <div className="space-y-2.5">
              {visibleScenarios.map((sc, sIdx) => {
                const isActive = sc.id === activeScenario.id;
                const isDone = completedScenarioIds.includes(sc.id);
                const scLevel = (((sIdx % 5) + 1) as StudyLevel);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectScenario(sc.id)}
                    className={`game-btn w-full text-left p-3.5 rounded-xl cursor-pointer ${
                      isActive
                        ? 'bg-[#0F2922] text-white'
                        : isDone
                          ? 'bg-emerald-50/70 text-[#0F2922] border-emerald-200'
                          : 'bg-slate-50/70 hover:bg-slate-100 text-[#0F2922]'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-2 text-xs font-semibold ${
                        isActive ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      <span>
                        Cấp độ {scLevel} · {getPillarShortLabel(sc.pillar)}
                      </span>
                      <span className={isDone && !isActive ? 'text-emerald-700' : ''}>
                        {isDone ? 'Đã giải ✓' : 'Chưa làm'}
                      </span>
                    </div>
                    <p className={`text-sm font-bold mt-1 ${isActive ? 'text-white' : 'text-[#0F2922]'}`}>
                      {sc.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="island-card bg-white rounded-2xl p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {lockedGrade ? (
                  <span className="px-3.5 py-1.5 rounded-xl bg-[#0F2922] text-white text-xs font-bold">
                    Khối lớp của em: Lớp {lockedGrade}
                  </span>
                ) : (
                  (['Tất cả', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'] as GradeFilter[]).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setGradeFilter(unit)}
                      className={`game-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        gradeFilter === unit
                          ? 'bg-[#0F2922] text-white'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      {unit}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="text-sm font-semibold text-slate-700 tabular-nums mr-1">
                  Đã làm: {answeredCount}/{filteredQuestions.length} · Đúng:{' '}
                  <span className="text-emerald-700 font-bold">{correctCount}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShuffleSeed((s) => s + 1)}
                  className="game-btn px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-xs font-semibold text-teal-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Xáo trộn</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm lại</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
              <span className="text-xs font-bold text-slate-500 mr-1">Cấp độ:</span>
              <button
                type="button"
                onClick={() => setLevelFilter('Tất cả')}
                className={`game-btn px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                  levelFilter === 'Tất cả'
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                Tất cả cấp độ
              </button>
              {STUDY_LEVELS.map((lv) => (
                <button
                  key={lv.level}
                  type="button"
                  onClick={() => setLevelFilter(lv.level)}
                  className={`game-btn px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                    levelFilter === lv.level
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
              <span className="text-xs font-bold text-slate-500 mr-1">Chủ đề:</span>
              <button
                type="button"
                onClick={() => setPillarFilter('Tất cả')}
                className={`game-btn px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                  pillarFilter === 'Tất cả'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                Tất cả trụ cột
              </button>
              {PILLARS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPillarFilter(p.id)}
                  className={`game-btn px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                    pillarFilter === p.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredQuestions.map((q, qIdx) => {
              const userChoice = quizAnswers[q.id];
              const hasAnswered = userChoice !== undefined;
              const isCorrect = userChoice === q.correctIndex;
              const qLevel = getStudyLevelMeta(getQuestionStudyLevel(q));

              return (
                <div
                  key={q.id}
                  className="island-card bg-white rounded-2xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-teal-700">
                      Câu {qIdx + 1} · {qLevel.shortLabel} · {q.grade} · {getPillarShortLabel(q.pillar)}
                    </p>
                    <h3 className="text-base font-bold text-[#0F2922] mt-1.5 leading-snug">
                      {q.question}
                    </h3>

                    <div className="mt-4 space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = userChoice === oIdx;
                        const isRightOption = q.correctIndex === oIdx;
                        let btnStyle = 'bg-slate-50/70 hover:bg-slate-100 text-slate-800';
                        if (hasAnswered) {
                          if (isRightOption)
                            btnStyle = 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold';
                          else if (isPicked)
                            btnStyle = 'bg-red-50 border-red-300 text-red-900';
                          else btnStyle = 'bg-slate-50 text-slate-400';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={hasAnswered}
                            onClick={() => handleAnswerQuiz(q.id, oIdx)}
                            className={`game-btn w-full text-left px-3.5 py-2.5 rounded-xl text-sm flex items-start gap-2.5 ${
                              hasAnswered ? 'cursor-default' : 'cursor-pointer'
                            } ${btnStyle}`}
                          >
                            <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {hasAnswered && (
                    <div
                      className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                        isCorrect
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                          : 'bg-red-50/80 border-red-200 text-red-900'
                      }`}
                    >
                      <p className="font-bold">
                        {isCorrect ? 'Chính xác' : 'Chưa đúng'} · {q.reference}
                      </p>
                      <p className="mt-1">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
