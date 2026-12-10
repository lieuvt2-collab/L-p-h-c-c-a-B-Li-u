import {
  CheckCircle2,
  Clock,
  Coins,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { launchCelebrationConfetti } from '../utils/confettiFx';
import { playTone } from '../utils/soundFx';
import { Question } from './types';

export interface QuizSessionConfig {
  sourceType: 'realm-quiz' | 'realm-gate' | 'assignment';
  sourceId: string;
  sourceTitle: string;
  realmId?: string;
  questions: Question[];
  timeLimitMinutes?: number;
  passPercent: number;
  rewardCoins: number;
  rewardXp: number;
  showInstantFeedback: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  alreadyClaimedReward: boolean;
}

interface QuizEngineModalProps {
  session: QuizSessionConfig | null;
  soundEnabled: boolean;
  onFinish: (result: {
    session: QuizSessionConfig;
    correctCount: number;
    totalQuestions: number;
    score10: number;
    durationSeconds: number;
    passed: boolean;
  }) => void;
  onClose: () => void;
}

interface PreparedQuestion {
  raw: Question;
  displayOptions: { text: string; originalIdx: number }[];
  shuffledRights: { id: string; right: string }[];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

const TYPE_LABELS: Record<Question['type'], string> = {
  mcq: 'Trắc nghiệm 4 phương án',
  'true-false': 'Đúng / Sai',
  'multi-select': 'Chọn nhiều đáp án',
  matching: 'Ghép nối',
  'fill-blank': 'Điền từ',
  scenario: 'Câu hỏi tình huống',
};

export function QuizEngineModal({
  session,
  soundEnabled,
  onFinish,
  onClose,
}: QuizEngineModalProps) {
  const [nonce, setNonce] = useState(0);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  // Per-question user answers keyed by question id
  const [singleChoiceMap, setSingleChoiceMap] = useState<Record<string, number>>({});
  const [boolMap, setBoolMap] = useState<Record<string, boolean>>({});
  const [multiChoiceMap, setMultiChoiceMap] = useState<Record<string, number[]>>({});
  const [blankMap, setBlankMap] = useState<Record<string, string>>({});
  const [matchingMap, setMatchingMap] = useState<Record<string, Record<string, string>>>({});
  const [activeMatchLeftId, setActiveMatchLeftId] = useState<string | null>(null);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  // Timer
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const finishedOnceRef = useRef(false);

  const prepared: PreparedQuestion[] = useMemo(() => {
    if (!session) return [];
    const list = session.shuffleQuestions
      ? shuffleArray(session.questions)
      : [...session.questions];
    return list.map((q) => {
      const opts = (q.options ?? []).map((text, idx) => ({ text, originalIdx: idx }));
      const displayOptions =
        session.shuffleOptions && opts.length > 1 ? shuffleArray(opts) : opts;
      const shuffledRights = q.matchingPairs
        ? shuffleArray(q.matchingPairs.map((p) => ({ id: p.id, right: p.right })))
        : [];
      return { raw: q, displayOptions, shuffledRights };
    });
  }, [session, nonce]);

  useEffect(() => {
    if (!session) return;
    setIndex(0);
    setFinished(false);
    setSingleChoiceMap({});
    setBoolMap({});
    setMultiChoiceMap({});
    setBlankMap({});
    setMatchingMap({});
    setActiveMatchLeftId(null);
    setCheckedMap({});
    startedAtRef.current = Date.now();
    finishedOnceRef.current = false;
    setSecondsLeft(
      session.timeLimitMinutes && session.timeLimitMinutes > 0
        ? session.timeLimitMinutes * 60
        : null
    );
  }, [session, nonce]);

  const evaluateQuestion = (q: Question): boolean => {
    switch (q.type) {
      case 'mcq':
      case 'scenario':
        return singleChoiceMap[q.id] === q.correctIndex;
      case 'true-false':
        return boolMap[q.id] === q.correctBool;
      case 'multi-select': {
        const picked = [...(multiChoiceMap[q.id] ?? [])].sort((a, b) => a - b);
        const expected = [...(q.correctIndices ?? [])].sort((a, b) => a - b);
        return (
          picked.length === expected.length &&
          picked.every((v, i) => v === expected[i])
        );
      }
      case 'fill-blank': {
        const val = normalizeAnswer(blankMap[q.id] ?? '');
        if (!val) return false;
        return (q.blankAnswers ?? []).some((ans) => normalizeAnswer(ans) === val);
      }
      case 'matching': {
        const pairs = q.matchingPairs ?? [];
        const chosen = matchingMap[q.id] ?? {};
        return pairs.length > 0 && pairs.every((p) => chosen[p.id] === p.id);
      }
      default:
        return false;
    }
  };

  const hasAnsweredQuestion = (q: Question): boolean => {
    switch (q.type) {
      case 'mcq':
      case 'scenario':
        return singleChoiceMap[q.id] !== undefined;
      case 'true-false':
        return boolMap[q.id] !== undefined;
      case 'multi-select':
        return (multiChoiceMap[q.id]?.length ?? 0) > 0;
      case 'fill-blank':
        return (blankMap[q.id] ?? '').trim().length > 0;
      case 'matching': {
        const pairs = q.matchingPairs ?? [];
        const chosen = matchingMap[q.id] ?? {};
        return pairs.length > 0 && Object.keys(chosen).length === pairs.length;
      }
      default:
        return false;
    }
  };

  const finalizeQuiz = () => {
    if (!session || finishedOnceRef.current) return;
    finishedOnceRef.current = true;
    const total = Math.max(1, prepared.length);
    const correctCount = prepared.filter((p) => evaluateQuestion(p.raw)).length;
    const percent = Math.round((correctCount / total) * 100);
    const score10 = Math.round((correctCount / total) * 100) / 10;
    const passed = percent >= session.passPercent;
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 1000)
    );

    setFinished(true);
    if (passed) {
      playTone('reward', soundEnabled);
      launchCelebrationConfetti(session.sourceType === 'realm-gate' ? 'grand' : 'standard');
    } else {
      playTone('click', soundEnabled);
    }

    onFinish({
      session,
      correctCount,
      totalQuestions: total,
      score10,
      durationSeconds,
      passed,
    });
  };

  // Countdown tick
  useEffect(() => {
    if (!session || finished || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      finalizeQuiz();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session, finished, secondsLeft]);

  if (!session || prepared.length === 0) return null;

  const currentItem = prepared[index];
  const q = currentItem.raw;
  const isChecked = Boolean(checkedMap[q.id]);
  const isCorrectNow = evaluateQuestion(q);
  const answeredNow = hasAnsweredQuestion(q);

  const handleCheckCurrent = () => {
    if (!answeredNow) return;
    setCheckedMap((prev) => ({ ...prev, [q.id]: true }));
    if (evaluateQuestion(q)) {
      playTone('success', soundEnabled);
    } else {
      playTone('error', soundEnabled);
    }
  };

  const handleNextOrFinish = () => {
    setActiveMatchLeftId(null);
    if (index + 1 >= prepared.length) {
      finalizeQuiz();
    } else {
      setIndex((i) => i + 1);
    }
  };

  const totalCorrectSummary = prepared.filter((p) => evaluateQuestion(p.raw)).length;
  const percentSummary = Math.round((totalCorrectSummary / prepared.length) * 100);
  const score10Summary = Math.round((totalCorrectSummary / prepared.length) * 100) / 10;
  const passedSummary = percentSummary >= session.passPercent;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-engine-title"
    >
      <div className="w-full max-w-3xl rounded-3xl bg-white border border-[#C6DFD4] shadow-2xl overflow-hidden my-auto">
        {/* Top Bar */}
        <div className="bg-[#0F3D35] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-emerald-200 truncate">
              {session.sourceType === 'realm-gate'
                ? 'Cổng Chinh Phục Vùng Đất'
                : session.sourceType === 'assignment'
                  ? 'Nhiệm vụ giáo viên giao'
                  : 'Thử thách trí tuệ GDCD 7'}
            </p>
            <h2 id="quiz-engine-title" className="font-display text-lg font-extrabold truncate">
              {session.sourceTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {secondsLeft !== null && !finished && (
              <span
                className={`px-3 py-1 rounded-lg font-mono text-xs font-extrabold inline-flex items-center gap-1.5 tabular-nums ${
                  secondsLeft <= 60 ? 'bg-rose-500 text-white' : 'bg-white/15 text-amber-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatTimer(secondsLeft)}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 text-emerald-100 cursor-pointer"
              aria-label="Đóng bài làm"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!finished ? (
          <div className="p-5 sm:p-7 space-y-6">
            {/* Progress & Metadata */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                <span className="font-bold text-[#0F2922]">
                  Câu {index + 1} / {prepared.length}
                </span>
                <span>
                  {TYPE_LABELS[q.type]} · Mức độ: <strong>{q.cognitiveLevel}</strong>
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#E5EFEA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#10B981] transition-all duration-300"
                  style={{ width: `${Math.round(((index + 1) / prepared.length) * 100)}%` }}
                />
              </div>
            </div>

            {session.alreadyClaimedReward && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 inline-flex items-center gap-2 w-full">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Em đã nhận thưởng cho thử thách này trước đó. Lượt làm lại vẫn được chấm điểm & lưu lịch sử nhưng không cộng trùng Xu/XP.
                </span>
              </div>
            )}

            {/* Question Prompt */}
            <div className="p-5 rounded-2xl bg-[#FAF8F2] border border-[#E7E0CC]">
              <p className="font-display text-base sm:text-lg font-extrabold text-[#0F2922] leading-snug">
                {q.prompt}
              </p>
            </div>

            {/* FORMAT 1 & 6: MCQ & SCENARIO */}
            {(q.type === 'mcq' || q.type === 'scenario') && (
              <div className="space-y-2.5">
                {currentItem.displayOptions.map((opt, displayIdx) => {
                  const isPicked = singleChoiceMap[q.id] === opt.originalIdx;
                  const isCorrectOpt = q.correctIndex === opt.originalIdx;
                  let cls =
                    'bg-white border-slate-200 hover:border-[#0F766E] text-[#0F2922]';
                  if (isChecked) {
                    if (isCorrectOpt)
                      cls = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                    else if (isPicked)
                      cls = 'bg-rose-50 border-rose-500 text-rose-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  } else if (isPicked) {
                    cls = 'bg-[#F0FDF9] border-[#0F766E] text-[#0F2922]';
                  }
                  return (
                    <button
                      key={opt.originalIdx}
                      type="button"
                      disabled={isChecked}
                      onClick={() =>
                        setSingleChoiceMap((prev) => ({ ...prev, [q.id]: opt.originalIdx }))
                      }
                      className={`w-full text-left p-4 rounded-xl border-2 text-sm font-semibold flex items-start gap-3 transition-all ${
                        isChecked ? 'cursor-default' : 'cursor-pointer'
                      } ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-[#E6F4EF] text-[#0F766E] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + displayIdx)}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* FORMAT 2: TRUE / FALSE */}
            {q.type === 'true-false' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { val: true, label: 'ĐÚNG', icon: CheckCircle2 },
                  { val: false, label: 'SAI', icon: XCircle },
                ].map((choice) => {
                  const Icon = choice.icon;
                  const isPicked = boolMap[q.id] === choice.val;
                  const isCorrectOpt = q.correctBool === choice.val;
                  let cls =
                    'bg-white border-slate-200 hover:border-[#0F766E] text-[#0F2922]';
                  if (isChecked) {
                    if (isCorrectOpt)
                      cls = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                    else if (isPicked)
                      cls = 'bg-rose-50 border-rose-500 text-rose-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  } else if (isPicked) {
                    cls = 'bg-[#F0FDF9] border-[#0F766E] text-[#0F766E]';
                  }
                  return (
                    <button
                      key={String(choice.val)}
                      type="button"
                      disabled={isChecked}
                      onClick={() =>
                        setBoolMap((prev) => ({ ...prev, [q.id]: choice.val }))
                      }
                      className={`p-5 rounded-2xl border-2 text-base font-extrabold flex items-center justify-center gap-2 transition-all ${
                        isChecked ? 'cursor-default' : 'cursor-pointer'
                      } ${cls}`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{choice.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* FORMAT 3: MULTI-SELECT */}
            {q.type === 'multi-select' && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500">
                  Có thể chọn nhiều phương án đúng cùng lúc:
                </p>
                {currentItem.displayOptions.map((opt) => {
                  const pickedArr = multiChoiceMap[q.id] ?? [];
                  const isPicked = pickedArr.includes(opt.originalIdx);
                  const isCorrectOpt = (q.correctIndices ?? []).includes(opt.originalIdx);
                  let cls =
                    'bg-white border-slate-200 hover:border-[#0F766E] text-[#0F2922]';
                  if (isChecked) {
                    if (isCorrectOpt)
                      cls = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                    else if (isPicked)
                      cls = 'bg-rose-50 border-rose-500 text-rose-900';
                  } else if (isPicked) {
                    cls = 'bg-[#F0FDF9] border-[#0F766E] text-[#0F2922]';
                  }
                  return (
                    <button
                      key={opt.originalIdx}
                      type="button"
                      disabled={isChecked}
                      onClick={() => {
                        setMultiChoiceMap((prev) => {
                          const curr = prev[q.id] ?? [];
                          const next = curr.includes(opt.originalIdx)
                            ? curr.filter((x) => x !== opt.originalIdx)
                            : [...curr, opt.originalIdx];
                          return { ...prev, [q.id]: next };
                        });
                      }}
                      className={`w-full text-left p-4 rounded-xl border-2 text-sm font-semibold flex items-center gap-3 transition-all ${
                        isChecked ? 'cursor-default' : 'cursor-pointer'
                      } ${cls}`}
                    >
                      <span
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                          isPicked
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isPicked && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* FORMAT 4: MATCHING */}
            {q.type === 'matching' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  Nhấn 1 thẻ ở cột trái, sau đó nhấn thẻ tương ứng ở cột phải để ghép cặp:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="space-y-2">
                    {(q.matchingPairs ?? []).map((pair, pIdx) => {
                      const chosenRightId = matchingMap[q.id]?.[pair.id];
                      const active = activeMatchLeftId === pair.id;
                      const pairedRightObj = currentItem.shuffledRights.find(
                        (r) => r.id === chosenRightId
                      );
                      const rightLetter = pairedRightObj
                        ? String.fromCharCode(
                            65 +
                              currentItem.shuffledRights.findIndex(
                                (r) => r.id === chosenRightId
                              )
                          )
                        : null;
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          disabled={isChecked}
                          onClick={() => setActiveMatchLeftId(pair.id)}
                          className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${
                            isChecked ? 'cursor-default' : 'cursor-pointer'
                          } ${
                            active
                              ? 'bg-[#0F766E] border-[#0F766E] text-white'
                              : chosenRightId
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                                : 'bg-white border-slate-200 hover:border-[#0F766E] text-[#0F2922]'
                          }`}
                        >
                          <span>
                            <strong className="mr-1.5 font-mono">{pIdx + 1}.</strong>
                            {pair.left}
                          </span>
                          {rightLetter && (
                            <span className="px-2 py-0.5 rounded bg-amber-200 text-[#4B280A] font-mono text-xs font-extrabold shrink-0">
                              → {rightLetter}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    {currentItem.shuffledRights.map((rItem, rIdx) => {
                      const alreadyMapped = Object.values(matchingMap[q.id] ?? {}).includes(
                        rItem.id
                      );
                      return (
                        <button
                          key={rItem.id}
                          type="button"
                          disabled={isChecked || !activeMatchLeftId}
                          onClick={() => {
                            if (!activeMatchLeftId) return;
                            setMatchingMap((prev) => ({
                              ...prev,
                              [q.id]: {
                                ...(prev[q.id] ?? {}),
                                [activeMatchLeftId]: rItem.id,
                              },
                            }));
                            setActiveMatchLeftId(null);
                          }}
                          className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-semibold ${
                            !isChecked && activeMatchLeftId
                              ? 'bg-amber-50/70 border-amber-400 hover:bg-amber-100 text-[#0F2922] cursor-pointer'
                              : alreadyMapped
                                ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <strong className="mr-1.5 font-mono text-amber-800">
                            {String.fromCharCode(65 + rIdx)}.
                          </strong>
                          {rItem.right}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* FORMAT 5: FILL IN THE BLANK */}
            {q.type === 'fill-blank' && (
              <div className="space-y-2">
                <label htmlFor="quiz-fill-blank" className="block text-xs font-bold text-[#0F2922]">
                  Nhập từ còn thiếu (có dấu hoặc không dấu đều được chấm chính xác):
                </label>
                <input
                  id="quiz-fill-blank"
                  type="text"
                  disabled={isChecked}
                  value={blankMap[q.id] ?? ''}
                  onChange={(e) =>
                    setBlankMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="Gõ đáp án của em..."
                  maxLength={80}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#CBD9D1] bg-white text-base font-bold text-[#0F2922] focus:border-[#0F766E] focus:outline-none disabled:bg-slate-50"
                />
              </div>
            )}

            {/* Instant Explanation Box */}
            {session.showInstantFeedback && isChecked && (
              <div
                className={`p-4 rounded-2xl border-2 space-y-1.5 text-sm ${
                  isCorrectNow
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                <p className="font-extrabold inline-flex items-center gap-1.5">
                  {isCorrectNow ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Chính xác! Làm tốt lắm!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600" /> Chưa chính xác, xem giải thích nhé:
                    </>
                  )}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed">{q.explanation}</p>
              </div>
            )}

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#0F766E]" />
                {session.showInstantFeedback
                  ? 'Chế độ xem giải thích ngay sau mỗi câu'
                  : 'Chế độ kiểm tra: chấm điểm tổng sau khi nộp bài'}
              </span>

              <div className="flex items-center gap-2.5">
                {session.showInstantFeedback && !isChecked ? (
                  <button
                    type="button"
                    disabled={!answeredNow}
                    onClick={handleCheckCurrent}
                    className="game-btn px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-extrabold disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    Kiểm tra đáp án
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!answeredNow}
                    onClick={handleNextOrFinish}
                    className="game-btn px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-white text-sm font-extrabold disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {index + 1 >= prepared.length ? 'Nộp bài & Xem điểm →' : 'Câu tiếp theo →'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Result Summary Screen */
          <div className="p-6 sm:p-8 space-y-6 text-center">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                passedSummary
                  ? 'bg-emerald-100 text-[#0F766E]'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              <Trophy className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
                {passedSummary ? 'Chúc mừng em đã hoàn thành xuất sắc!' : 'Cố gắng thêm một chút nhé!'}
              </h3>
              <p className="text-sm text-slate-600 tabular-nums">
                Trả lời đúng <strong>{totalCorrectSummary}/{prepared.length} câu</strong> ({percentSummary}%) · Điểm quy đổi:{' '}
                <strong className="text-[#0F766E] text-base">{score10Summary}/10</strong>
              </p>
            </div>

            {passedSummary && !session.alreadyClaimedReward ? (
              <div className="inline-flex flex-wrap items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-[#FEF3C7] border border-amber-300 text-sm font-extrabold text-[#78350F] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-600" />+{session.rewardCoins} Xu
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                  <Sparkles className="w-4 h-4" />+{session.rewardXp} XP
                </span>
              </div>
            ) : passedSummary && session.alreadyClaimedReward ? (
              <p className="text-xs font-semibold text-slate-500">
                Điểm lượt ôn tập đã được lưu! Phần thưởng Xu/XP đã nhận ở lần hoàn thành đầu tiên.
              </p>
            ) : (
              <p className="text-xs font-semibold text-amber-800">
                Cần đạt từ {session.passPercent}% trở lên để nhận thưởng và mở khóa chặng tiếp theo.
              </p>
            )}

            {/* Detailed Review List */}
            <div className="text-left max-h-60 overflow-y-auto space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-500">Xem nhanh giải thích các câu hỏi</p>
              {prepared.map((item, idx) => {
                const ok = evaluateQuestion(item.raw);
                return (
                  <div
                    key={item.raw.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                      ok
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-rose-50/70 border-rose-200'
                    }`}
                  >
                    <p className="font-bold text-[#0F2922]">
                      Câu {idx + 1}: {item.raw.prompt}
                    </p>
                    <p className="text-slate-700">{item.raw.explanation}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNonce((n) => n + 1)}
                className="px-4 py-2.5 rounded-xl bg-[#FAF8F2] hover:bg-amber-50 border border-[#DFD5BE] text-xs font-bold text-[#0F2922] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại bài này</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="game-btn px-6 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-extrabold cursor-pointer whitespace-nowrap"
              >
                Hoàn tất & Quay lại
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
