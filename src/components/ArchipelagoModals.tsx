import { Award, CheckCircle2, HelpCircle, RotateCcw, Shuffle, Trophy, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  GradeLevel,
  QuizQuestion,
  STUDY_LEVELS,
  StudyLevel,
  getPillarShortLabel,
  getQuestionStudyLevel,
  getStageForPoints,
  getStudyLevelMeta,
} from '../data/gdcdData';
import { ALL_QUIZ_QUESTIONS, matchesGradeText } from '../data/gdcdGrades789';

function pickUnseenQuestions(
  count: number,
  level: 'all' | StudyLevel,
  seenIds: Set<string>,
  lockedGrade: GradeLevel | null = null
): { picked: QuizQuestion[]; resetSeen: boolean } {
  const gradePool = lockedGrade
    ? ALL_QUIZ_QUESTIONS.filter((q) => matchesGradeText(q.grade, lockedGrade))
    : [...ALL_QUIZ_QUESTIONS];
  const levelPool =
    level === 'all' ? gradePool : gradePool.filter((q) => getQuestionStudyLevel(q) === level);
  const pool = levelPool.length > 0 ? levelPool : gradePool;

  const shuffle = (arr: QuizQuestion[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const unseen = shuffle(pool.filter((q) => !seenIds.has(q.id)));
  if (unseen.length >= Math.min(count, pool.length)) {
    const picked = unseen.slice(0, Math.min(count, unseen.length));
    picked.forEach((q) => seenIds.add(q.id));
    return { picked, resetSeen: false };
  }

  // Not enough unseen questions left in this filter: clear seen for this pool, keep any remaining unseen first
  pool.forEach((q) => seenIds.delete(q.id));
  const pickedSet = new Set(unseen.map((q) => q.id));
  const remainder = shuffle(pool.filter((q) => !pickedSet.has(q.id)));
  const combined = [...unseen, ...remainder].slice(0, Math.min(count, pool.length));
  combined.forEach((q) => seenIds.add(q.id));
  return { picked: combined, resetSeen: true };
}

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GuideModal({ isOpen, onClose }: GuideModalProps) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
    >
      <div className="civora-wood-panel rounded-3xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-[#D8B48A] pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#99531A]" />
            <h2 id="guide-title" className="font-display text-xl font-bold text-[#4B280A]">
              Hướng dẫn CIVORA · Thế giới GDCD
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-amber-100 cursor-pointer"
            aria-label="Đóng hướng dẫn"
          >
            <X className="w-5 h-5 text-[#5C3412]" />
          </button>
        </div>

        <ul className="space-y-2.5 text-sm text-[#4B280A]">
          <li className="p-3.5 rounded-xl bg-amber-50/90 border border-[#D8B48A]">
            <strong>1. Khám phá 4 Đảo cả năm học (44 bài chuẩn GDCD 6–9):</strong> Vượt tuần tự từ{' '}
            <strong>Ải 1 đến Ải 5</strong> (không vượt ải). Qua mỗi ải nhận{' '}
            <strong>+1 Sao ★</strong> và thử thách riêng của từng đảo!
          </li>
          <li className="p-3.5 rounded-xl bg-sky-50/90 border border-sky-200">
            <strong>2. Tự kiếm Kim cương & Đổi điểm:</strong> Chơi Kho 10 Trò chơi để kiếm{' '}
            <strong>Sao</strong> và <strong>Kim cương</strong>. Khi đủ{' '}
            <strong>100 Kim cương</strong>, nhấn <strong>Đổi điểm</strong> để quy đổi thành{' '}
            <strong>+100 Điểm</strong> lên hạng!
          </li>
          <li className="p-3.5 rounded-xl bg-rose-50/90 border border-rose-200">
            <strong>3. Quy tắc tập trung:</strong> Không chuyển sang tab khác khi đang học trên CIVORA.
            Nếu rời tab, toàn bộ điểm, Sao, Kim cương và tiến độ sẽ tính lại từ đầu (về 0).
          </li>
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl civora-nav-active text-sm font-extrabold text-white cursor-pointer"
        >
          Đã hiểu, lên thuyền khám phá ngay!
        </button>
      </div>
    </div>
  );
}

interface LeaderboardModalProps {
  isOpen: boolean;
  userScore: number;
  equippedTitle: string;
  userDisplayName: string | null;
  liveLeaderboard: { uid: string; displayName: string; equippedTitle: string; weeklyScore: number }[];
  onClose: () => void;
}

export function LeaderboardModal({
  isOpen,
  userScore,
  equippedTitle,
  userDisplayName,
  liveLeaderboard,
  onClose,
}: LeaderboardModalProps) {
  if (!isOpen) return null;

  const fallbackList = [
    { name: userDisplayName || 'Bạn', title: equippedTitle, score: userScore, isUser: true },
    { name: 'Sóc (Nguyễn Bảo An)', title: 'Mầm Xanh Kỷ Cương', score: 240, isUser: false },
    { name: 'Minh Anh', title: 'Công dân Nhí Tích cực', score: 215, isUser: false },
    { name: 'Gia Hân', title: 'Lớp phó 6A1', score: 190, isUser: false },
    { name: 'Tuấn Kiệt', title: 'Sao Xanh Chăm ngoan', score: 165, isUser: false },
    { name: 'Thảo Vy', title: 'Bạn đồng hành', score: 140, isUser: false },
  ].sort((a, b) => b.score - a.score);

  const fullList =
    liveLeaderboard.length > 0
      ? liveLeaderboard.map((row) => ({
          name: row.displayName,
          title: row.equippedTitle,
          score: row.weeklyScore,
          isUser: row.displayName === userDisplayName,
        }))
      : fallbackList;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lb-title"
    >
      <div className="civora-wood-panel rounded-3xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-[#D8B48A] pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h2 id="lb-title" className="font-display text-xl font-bold text-[#4B280A]">
              Bảng xếp hạng Tuần · CIVORA GDCD
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-amber-100 cursor-pointer"
            aria-label="Đóng bảng xếp hạng"
          >
            <X className="w-5 h-5 text-[#5C3412]" />
          </button>
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {fullList.map((row, idx) => (
            <div
              key={row.name}
              className={`flex items-center justify-between p-3 rounded-xl border ${
                row.isUser
                  ? 'bg-amber-100/80 border-amber-400'
                  : 'bg-white/90 border-[#DFC29D]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    idx === 0
                      ? 'bg-amber-400 text-[#4B280A]'
                      : idx === 1
                        ? 'bg-slate-200 text-slate-800'
                        : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#4B280A] truncate">{row.name}</p>
                  <p className="text-[11px] text-[#7A4B21] truncate">{row.title}</p>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-[#4B280A] tabular-nums">
                {row.score}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl civora-nav-active text-sm font-extrabold text-white cursor-pointer"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}

interface QuickQuizModalProps {
  isOpen: boolean;
  userScore?: number;
  lockedGrade?: GradeLevel | null;
  onClose: () => void;
  onFinish: (correctCount: number) => void;
}

export function QuickQuizModal({
  isOpen,
  userScore = 0,
  lockedGrade = null,
  onClose,
  onFinish,
}: QuickQuizModalProps) {
  const seenIdsRef = useRef<Set<string>>(new Set());
  const [selectedLevel, setSelectedLevel] = useState<'all' | StudyLevel>('all');
  const [miniQuestions, setMiniQuestions] = useState<QuizQuestion[]>(() =>
    pickUnseenQuestions(6, 'all', new Set(), lockedGrade).picked
  );
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const { picked } = pickUnseenQuestions(6, selectedLevel, seenIdsRef.current, lockedGrade);
      setMiniQuestions(picked);
      setStep(0);
      setAnswers({});
      setSubmitted(false);
    }
  }, [isOpen, selectedLevel, lockedGrade]);

  if (!isOpen || miniQuestions.length === 0) return null;

  const q = miniQuestions[step] ?? miniQuestions[0];
  const qLevelMeta = getStudyLevelMeta(getQuestionStudyLevel(q));
  const picked = answers[q.id];
  const correctTotal = miniQuestions.filter((item) => answers[item.id] === item.correctIndex).length;
  const stageNow = getStageForPoints(userScore);

  const handleClose = () => {
    setStep(0);
    setAnswers({});
    setSubmitted(false);
    onClose();
  };

  const handleSelectLevel = (lvl: 'all' | StudyLevel) => {
    setSelectedLevel(lvl);
    const { picked: nextBatch } = pickUnseenQuestions(6, lvl, seenIdsRef.current, lockedGrade);
    setMiniQuestions(nextBatch);
    setStep(0);
    setAnswers({});
    setSubmitted(false);
  };

  const handleNewSet = () => {
    const { picked: nextBatch } = pickUnseenQuestions(6, selectedLevel, seenIdsRef.current, lockedGrade);
    setMiniQuestions(nextBatch);
    setStep(0);
    setAnswers({});
    setSubmitted(false);
  };

  const handleComplete = () => {
    setSubmitted(true);
    onFinish(correctTotal);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-quiz-title"
    >
      <div className="island-card bg-white rounded-2xl w-full max-w-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              {lockedGrade
                ? `BÀI KIỂM TRA NHANH · GDCD LỚP ${lockedGrade}`
                : `BÀI KIỂM TRA NHANH · KHO ${ALL_QUIZ_QUESTIONS.length} CÂU GDCD KHỐI 6–9`}
            </p>
            <h2 id="quick-quiz-title" className="font-display text-xl font-bold text-[#0F2922]">
              {lockedGrade
                ? `Bộ đề 6 câu Giáo dục Công dân Lớp ${lockedGrade}`
                : 'Bộ đề 6 câu Giáo dục Công dân THCS (Lớp 6–9)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Đóng bài kiểm tra"
          >
            <X className="w-5 h-5 text-slate-700" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => handleSelectLevel('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              selectedLevel === 'all'
                ? 'bg-white text-[#0F2922] shadow-sm'
                : 'text-slate-600 hover:text-[#0F2922]'
            }`}
          >
            Ngẫu nhiên
          </button>
          {STUDY_LEVELS.map((lv) => (
            <button
              key={lv.level}
              type="button"
              onClick={() => handleSelectLevel(lv.level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                selectedLevel === lv.level
                  ? 'bg-white text-[#0F2922] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F2922]'
              }`}
            >
              {lv.shortLabel}
            </button>
          ))}
        </div>

        {!submitted ? (
          <>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
              <span>
                Câu {step + 1}/{miniQuestions.length} · {qLevelMeta.shortLabel}
              </span>
              <div className="flex items-center gap-2">
                <span>
                  {q.grade} · {getPillarShortLabel(q.pillar)}
                </span>
                <button
                  type="button"
                  onClick={handleNewSet}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                  title="Đổi 6 câu hỏi ngẫu nhiên khác"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>Đổi đề</span>
                </button>
              </div>
            </div>

            <p className="text-base font-bold text-[#0F2922] leading-snug">{q.question}</p>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`game-btn w-full text-left p-3.5 rounded-xl text-sm font-medium flex items-start gap-3 cursor-pointer ${
                    picked === idx
                      ? 'bg-teal-50 border-teal-500 text-[#0F2922]'
                      : 'bg-slate-50/70 hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold px-2 py-0.5 rounded border shrink-0 ${
                      picked === idx
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                ← Câu trước
              </button>

              {step < miniQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="game-btn px-5 py-2 rounded-xl bg-[#0F2922] hover:bg-[#173D33] text-xs font-semibold text-white cursor-pointer"
                >
                  Câu tiếp →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleComplete}
                  className="game-btn px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-semibold text-white cursor-pointer"
                >
                  Nộp bài ngay
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4 py-2">
            <div className="text-center space-y-2">
              <Award className="w-11 h-11 text-emerald-600 mx-auto" />
              <h3 className="font-display text-2xl font-bold text-[#0F2922] tabular-nums">
                Hoàn thành: {correctTotal}/{miniQuestions.length} câu đúng!
              </h3>
              <p className="text-sm text-slate-600">
                Bạn đã được cộng <span className="font-bold text-amber-600">+{correctTotal} Sao ★</span>{' '}
                và <span className="font-bold text-purple-600">+{correctTotal * 3} Kim cương</span> vào hành trang!
              </p>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Cấp độ hiện tại: Lv.{stageNow.level} · {stageNow.name}
                </span>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-left">
              {miniQuestions.map((item, idx) => {
                const isRight = answers[item.id] === item.correctIndex;
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border text-xs ${
                      isRight
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-red-50/70 border-red-200'
                    }`}
                  >
                    <p className="font-bold text-[#0F2922]">
                      Câu {idx + 1} ({isRight ? 'Đúng' : 'Chưa đúng'}): {item.question}
                    </p>
                    <p className="text-slate-700 mt-1">
                      <strong>Đáp án đúng ({String.fromCharCode(65 + item.correctIndex)}):</strong>{' '}
                      {item.options[item.correctIndex]}
                    </p>
                    <p className="text-slate-600 mt-0.5">{item.explanation}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleNewSet}
                className="game-btn px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm bộ 6 câu mới</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="game-btn px-5 py-2.5 rounded-xl bg-[#0F2922] hover:bg-[#173D33] text-sm font-semibold text-white cursor-pointer"
              >
                Quay lại Quần đảo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
