import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Flag,
  Gavel,
  HelpCircle,
  HeartHandshake,
  Landmark,
  Link2,
  PhoneCall,
  Puzzle,
  RotateCcw,
  Scale,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { IslandZone } from '../data/gdcdData';
import { FlipPairItem, ObstacleHurdle } from '../data/zoneGamesData';
import { MascotAvatarSvg } from './IslandIllustrations';

// =======================================================
// MINI-GAME 1: LẬT MẢNH GHÉP TRÍ NHỚ (8 THẺ / 4 CẶP GIỐNG NHAU)
// =======================================================
const STAGE_FLIP_THEMES = [
  { bg: 'bg-amber-50 border-amber-400 text-amber-950', iconBg: 'bg-amber-500 text-white', icon: Sparkles },
  { bg: 'bg-sky-50 border-sky-400 text-sky-950', iconBg: 'bg-sky-600 text-white', icon: ShieldCheck },
  { bg: 'bg-rose-50 border-rose-400 text-rose-950', iconBg: 'bg-rose-600 text-white', icon: HeartHandshake },
  { bg: 'bg-violet-50 border-violet-400 text-violet-950', iconBg: 'bg-violet-600 text-white', icon: Target },
];

interface FlipCard {
  uid: string;
  pairId: string;
  text: string;
  meaning: string;
  themeIdx: number;
}

interface FlipPuzzleGameProps {
  pairs: FlipPairItem[];
  alreadyCleared: boolean;
  onWin: () => void;
}

export function FlipPuzzleGame({ pairs, alreadyCleared, onWin }: FlipPuzzleGameProps) {
  const [seed, setSeed] = useState(0);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [lastMatchedId, setLastMatchedId] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const cards = useMemo<FlipCard[]>(() => {
    const raw: FlipCard[] = pairs.flatMap((p, idx) => [
      { uid: `${p.id}-A`, pairId: p.id, text: p.left, meaning: p.right, themeIdx: idx },
      { uid: `${p.id}-B`, pairId: p.id, text: p.left, meaning: p.right, themeIdx: idx },
    ]);
    for (let i = raw.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    return raw;
  }, [pairs, seed]);

  useEffect(() => {
    setFlippedUids([]);
    setMatchedPairIds([]);
    setLastMatchedId(null);
    setMoves(0);
    setLocked(false);
  }, [pairs]);

  const allMatched = matchedPairIds.length === pairs.length && pairs.length > 0;
  const lastMatchedPair = pairs.find((p) => p.id === lastMatchedId) ?? null;

  const handleFlip = (card: FlipCard) => {
    if (locked || allMatched) return;
    if (flippedUids.includes(card.uid) || matchedPairIds.includes(card.pairId)) return;

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const firstCard = cards.find((c) => c.uid === nextFlipped[0]);
      if (firstCard && firstCard.pairId === card.pairId && firstCard.uid !== card.uid) {
        const nextMatched = [...matchedPairIds, card.pairId];
        setMatchedPairIds(nextMatched);
        setLastMatchedId(card.pairId);
        setFlippedUids([]);
        if (nextMatched.length === pairs.length) {
          onWin();
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const handleReset = () => {
    setSeed((s) => s + 1);
    setFlippedUids([]);
    setMatchedPairIds([]);
    setLastMatchedId(null);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-amber-800">TRÒ CHƠI LẬT MẢNH GHÉP VƯỢT ẢI</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Lật mở <strong>2 mảnh ghép giống nhau</strong> để ghép đủ {pairs.length} cặp và mở khóa trọng tâm bài học.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-700 tabular-nums">
            Đã ghép: {matchedPairIds.length}/{pairs.length} · Lượt lật: {moves}
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xáo bài</span>
          </button>
        </div>
      </div>

      {lastMatchedPair && !allMatched && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Mở khóa: <strong>{lastMatchedPair.left}</strong> — {lastMatchedPair.right}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cards.map((card, idx) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isOpen = isMatched || flippedUids.includes(card.uid);
          const theme = STAGE_FLIP_THEMES[card.themeIdx % STAGE_FLIP_THEMES.length];
          const CardIcon = theme.icon;

          return (
            <button
              key={card.uid}
              type="button"
              disabled={isMatched || locked}
              onClick={() => handleFlip(card)}
              className={`min-h-[116px] p-3 rounded-2xl border-2 text-center transition-all duration-200 flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                isMatched
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-xs cursor-default'
                  : isOpen
                    ? `${theme.bg} shadow-sm`
                    : 'bg-gradient-to-br from-[#F59E0B] to-[#D97706] hover:brightness-105 border-[#92400E] text-white shadow-[0_4px_0_#92400E]'
              }`}
            >
              {isOpen ? (
                <>
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${theme.iconBg}`}>
                    <CardIcon className="w-4 h-4" />
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold leading-snug">{card.text}</p>
                  {isMatched && (
                    <span className="text-[10px] font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Trùng khớp
                    </span>
                  )}
                </>
              ) : (
                <div className="m-auto flex flex-col items-center justify-center text-center gap-1">
                  <HelpCircle className="w-6 h-6 text-amber-100" />
                  <span className="font-mono text-xs font-extrabold text-amber-50">
                    Mảnh #{idx + 1}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {matchedPairIds.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {pairs
            .filter((p) => matchedPairIds.includes(p.id))
            .map((p) => (
              <div
                key={p.id}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"
              >
                <strong className="text-[#0F2922]">{p.left}:</strong> {p.right}
              </div>
            ))}
        </div>
      )}

      {(allMatched || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {allMatched
              ? `Xuất sắc! Cậu đã lật ghép đúng cả ${pairs.length} cặp sau ${moves} lượt!`
              : 'Thử thách Lật mảnh ghép này đã hoàn thành!'}
          </span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 2: VƯỢT CHƯỚNG NGẠI VẬT (3 RÀO CẢN)
// =======================================================
interface ObstacleCourseGameProps {
  hurdles: ObstacleHurdle[];
  alreadyCleared: boolean;
  onWin: () => void;
}

export function ObstacleCourseGame({
  hurdles,
  alreadyCleared,
  onWin,
}: ObstacleCourseGameProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [wrongMsg, setWrongMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [justJumped, setJustJumped] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setWrongMsg('');
    setSuccessMsg('');
    setJustJumped(false);
  }, [hurdles]);

  const finished = stepIdx >= hurdles.length;
  const activeHurdle = hurdles[Math.min(stepIdx, hurdles.length - 1)];
  const progressPct = hurdles.length > 0 ? Math.round((stepIdx / hurdles.length) * 100) : 100;

  const handleChooseOption = (optIdx: number) => {
    if (finished || !activeHurdle) return;

    if (optIdx === activeHurdle.correctIndex) {
      setWrongMsg('');
      setSuccessMsg(activeHurdle.successTip);
      setJustJumped(true);
      const nextStep = stepIdx + 1;
      window.setTimeout(() => {
        setJustJumped(false);
        setStepIdx(nextStep);
        if (nextStep >= hurdles.length) {
          onWin();
        }
      }, 480);
    } else {
      setSuccessMsg('');
      setWrongMsg('Vướng chướng ngại vật rồi! Cậu đọc kỹ tình huống và chọn cách ứng xử chuẩn hơn nhé.');
    }
  };

  const handleReplay = () => {
    setStepIdx(0);
    setWrongMsg('');
    setSuccessMsg('');
    setJustJumped(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-teal-700">TRÒ CHƠI VƯỢT CHƯỚNG NGẠI VẬT GDCD</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Chọn đúng hành động công dân để giúp nhân vật nhảy vượt qua {hurdles.length} chướng ngại vật tới Cờ Về Đích!
          </p>
        </div>

        <span className="font-mono text-xs font-bold px-3 py-1 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 tabular-nums">
          Vượt ải: {Math.min(stepIdx, hurdles.length)}/{hurdles.length} ({progressPct}%)
        </span>
      </div>

      {/* Visual Scenic Hurdle Track */}
      <div className="relative rounded-2xl bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-100 border-2 border-emerald-400 p-4 overflow-hidden shadow-xs">
        <div className="flex items-center justify-between gap-2 relative z-10 min-h-[82px]">
          <div
            className="transition-all duration-500 flex flex-col items-center shrink-0"
            style={{
              transform: `translateY(${justJumped ? '-18px' : '0px'})`,
            }}
          >
            <MascotAvatarSvg size={44} hasHat />
            <span className="mt-1 px-2.5 py-0.5 rounded-full bg-white border border-emerald-300 text-[10px] font-extrabold text-[#0F2922]">
              {finished ? 'Về đích!' : 'Chiến binh'}
            </span>
          </div>

          <div className="flex-1 grid grid-cols-3 gap-2 items-center px-2">
            {hurdles.map((h, idx) => {
              const cleared = idx < stepIdx;
              const current = idx === stepIdx;
              return (
                <div key={h.id} className="flex flex-col items-center text-center">
                  <div
                    className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all ${
                      cleared
                        ? 'bg-emerald-500 border-emerald-700 text-white scale-95 shadow-2xs'
                        : current
                          ? 'bg-amber-400 border-[#92400E] text-[#4B280A] ring-4 ring-amber-300/60 shadow-sm'
                          : 'bg-white/85 border-slate-300 text-slate-400'
                    }`}
                  >
                    {cleared ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <ShieldAlert className="w-5 h-5" />
                    )}
                  </div>
                  <span className="mt-1 text-[10px] font-extrabold text-slate-700 line-clamp-1">
                    {h.obstacleName}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center shrink-0">
            <div
              className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center ${
                finished
                  ? 'bg-amber-400 border-amber-700 text-white shadow-md'
                  : 'bg-white border-amber-400 text-amber-600'
              }`}
            >
              <Flag className="w-5 h-5" />
            </div>
            <span className="mt-1 text-[10px] font-extrabold text-amber-900">Đích</span>
          </div>
        </div>

        <div className="mt-2 h-3 rounded-full bg-amber-200/80 border border-amber-400 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {!finished && activeHurdle ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-teal-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800">
            <Zap className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              CHƯỚNG NGẠI VẬT {stepIdx + 1}/{hurdles.length}: {activeHurdle.obstacleName.toUpperCase()}
            </span>
          </div>

          <p className="text-sm sm:text-base font-extrabold text-[#0F2922] leading-snug">
            {activeHurdle.situation}
          </p>

          <div className="space-y-2.5">
            {activeHurdle.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChooseOption(idx)}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50/90 hover:bg-teal-50 border-2 border-slate-200 hover:border-teal-400 shadow-[0_3px_0_#CBD5E1] hover:shadow-[0_3px_0_#5EEAD4] active:translate-y-0.5 transition-all text-sm font-semibold text-slate-800 flex items-start gap-3 cursor-pointer"
              >
                <span className="font-mono text-xs font-extrabold w-6 h-6 rounded-lg bg-white border border-slate-300 flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {wrongMsg && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {wrongMsg}
            </p>
          )}
          {successMsg && !wrongMsg && (
            <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              {successMsg}
            </p>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-extrabold text-emerald-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Chúc mừng! Cậu đã nhảy qua toàn bộ {hurdles.length} chướng ngại vật về đích!</span>
            </p>
            {successMsg && <p className="text-xs text-emerald-800">{successMsg}</p>}
          </div>
          <button
            type="button"
            onClick={handleReplay}
            className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100 text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Chạy lại đường đua</span>
          </button>
        </div>
      )}

      {alreadyCleared && !finished && (
        <p className="text-xs font-semibold text-emerald-700">
          * Cậu đã vượt qua Thử thách này trước đó — có thể chơi lại để ôn tập thêm!
        </p>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 3: ĐÚNG / SAI SIÊU TỐC (4 NHẬN ĐỊNH NHANH)
// =======================================================
interface TrueFalseSprintGameProps {
  pairs: FlipPairItem[];
  hurdles: ObstacleHurdle[];
  keyPoints: string[];
  alreadyCleared: boolean;
  onWin: () => void;
}

interface SprintStatement {
  id: string;
  statement: string;
  isTrue: boolean;
  explain: string;
}

export function TrueFalseSprintGame({
  pairs,
  hurdles,
  keyPoints,
  alreadyCleared,
  onWin,
}: TrueFalseSprintGameProps) {
  const statements = useMemo<SprintStatement[]>(() => {
    const p0 = pairs[0];
    const p1 = pairs[1];
    const h0 = hurdles[0];
    const h1 = hurdles[1];

    const h0WrongOpt = h0 ? h0.options.find((_, i) => i !== h0.correctIndex) : undefined;
    const h1RightOpt = h1 ? h1.options[h1.correctIndex] : undefined;

    const list: SprintStatement[] = [
      {
        id: 'tf-1',
        statement: p0
          ? `Trong bài học này, "${p0.left}" gắn liền với "${p0.right}".`
          : keyPoints[0] ?? 'Công dân sống có trách nhiệm và tôn trọng pháp luật.',
        isTrue: true,
        explain: p0
          ? `Chính xác! ${p0.left} luôn đi đôi với ${p0.right.toLowerCase()}.`
          : 'Hoàn toàn chuẩn xác!',
      },
      {
        id: 'tf-2',
        statement: h0 && h0WrongOpt
          ? `Khi gặp tình huống "${h0.obstacleName}": Cách ứng xử đúng nhất là "${h0WrongOpt}"`
          : 'Có thể bỏ qua quy định chung nếu không có ai quan sát thấy.',
        isTrue: false,
        explain: h0
          ? `Sai rồi! Trong "${h0.obstacleName}", ta cần chọn: ${h0.options[h0.correctIndex]}`
          : 'Sai rồi! Công dân luôn tự giác chấp hành chuẩn mực đạo đức và pháp luật.',
      },
      {
        id: 'tf-3',
        statement: h1 && h1RightOpt
          ? `Khi đối mặt với "${h1.obstacleName}", nên thực hiện: "${h1RightOpt}"`
          : keyPoints[1] ?? 'Lắng nghe và tôn trọng mọi người tạo nên tập thể gắn kết.',
        isTrue: true,
        explain: h1?.successTip || 'Chuẩn xác! Đây là cách hành xử văn minh và đúng mực.',
      },
      {
        id: 'tf-4',
        statement: p1
          ? `"${p1.left}" hoàn toàn mâu thuẫn và không liên quan gì đến "${p1.right}".`
          : 'Học sinh THCS chưa cần tìm hiểu về quyền và nghĩa vụ công dân.',
        isTrue: false,
        explain: p1
          ? `Sai! "${p1.left}" liên hệ trực tiếp với "${p1.right}".`
          : 'Sai! Học sinh THCS đã cần rèn luyện quyền, bổn phận và kỹ năng sống hằng ngày.',
      },
    ];
    return list;
  }, [pairs, hurdles, keyPoints]);

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [lastPick, setLastPick] = useState<{ chosen: boolean; ok: boolean } | null>(null);

  useEffect(() => {
    setIdx(0);
    setCorrectCount(0);
    setLastPick(null);
  }, [pairs, hurdles]);

  const finished = idx >= statements.length;
  const active = statements[Math.min(idx, statements.length - 1)];

  const handleAnswer = (answerBool: boolean) => {
    if (finished || lastPick !== null || !active) return;
    const ok = answerBool === active.isTrue;
    setLastPick({ chosen: answerBool, ok });
    const nextCorrect = ok ? correctCount + 1 : correctCount;
    if (ok) setCorrectCount(nextCorrect);

    if (idx + 1 >= statements.length && nextCorrect >= 3) {
      onWin();
    }
  };

  const handleNext = () => {
    setLastPick(null);
    setIdx((prev) => prev + 1);
  };

  const handleRestart = () => {
    setIdx(0);
    setCorrectCount(0);
    setLastPick(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-rose-700">THỬ THÁCH ĐÚNG / SAI SIÊU TỐC</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Phản xạ nhanh 4 nhận định đạo đức – pháp luật. Đạt từ 3/4 câu đúng để qua ải!
          </p>
        </div>

        <span className="font-mono text-xs font-bold px-3 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 tabular-nums">
          Đúng: {correctCount}/{statements.length}
        </span>
      </div>

      {/* Progress dots */}
      <div className="grid grid-cols-4 gap-2">
        {statements.map((st, sIdx) => (
          <div
            key={st.id}
            className={`h-2.5 rounded-full transition-colors ${
              sIdx < idx
                ? 'bg-emerald-500'
                : sIdx === idx && !finished
                  ? 'bg-amber-400'
                  : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {!finished && active ? (
        <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-50/60 via-white to-amber-50/50 border border-slate-200 space-y-4">
          <p className="text-xs font-extrabold text-slate-500">
            NHẬN ĐỊNH {idx + 1} / {statements.length}
          </p>
          <p className="text-base sm:text-lg font-bold text-[#0F2922] leading-relaxed">
            “{active.statement}”
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={lastPick !== null}
              onClick={() => handleAnswer(true)}
              className={`game-btn py-3.5 px-4 rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer ${
                lastPick?.chosen === true
                  ? lastPick.ok
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span>CHÍNH XÁC (ĐÚNG)</span>
            </button>

            <button
              type="button"
              disabled={lastPick !== null}
              onClick={() => handleAnswer(false)}
              className={`game-btn py-3.5 px-4 rounded-xl text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer ${
                lastPick?.chosen === false
                  ? lastPick.ok
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-900 border-rose-300'
              }`}
            >
              <ThumbsDown className="w-4 h-4" />
              <span>KHÔNG ĐÚNG (SAI)</span>
            </button>
          </div>

          {lastPick && (
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                lastPick.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <p className="font-bold">
                {lastPick.ok ? 'Phản xạ chính xác! +1 điểm tốc độ' : 'Chưa chính xác rồi!'}
              </p>
              <p>{active.explain}</p>
              <button
                type="button"
                onClick={handleNext}
                className="game-btn px-4 py-1.5 rounded-lg bg-[#0F2922] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{idx + 1 >= statements.length ? 'Xem kết quả' : 'Nhận định tiếp theo'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-emerald-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {correctCount >= 3 || alreadyCleared
                  ? `Tuyệt vời! Cậu đạt ${correctCount}/${statements.length} câu phản xạ nhanh!`
                  : `Cậu đạt ${correctCount}/${statements.length} câu — thử lại để đạt tối thiểu 3/4 nhé!`}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100 text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Chơi lại tốc độ</span>
          </button>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 4: NỐI CỘT TRÁI – PHẢI (GHÉP ĐÔI TRỰC TIẾP)
// =======================================================
interface DirectPairConnectGameProps {
  pairs: FlipPairItem[];
  alreadyCleared: boolean;
  onWin: () => void;
}

const PAIR_BADGE_COLORS = [
  'bg-emerald-50 border-emerald-400 text-emerald-950',
  'bg-sky-50 border-sky-400 text-sky-950',
  'bg-amber-50 border-amber-400 text-amber-950',
  'bg-purple-50 border-purple-400 text-purple-950',
];

export function DirectPairConnectGame({
  pairs,
  alreadyCleared,
  onWin,
}: DirectPairConnectGameProps) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState('');
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const rightList = useMemo(() => {
    const arr = pairs.map((p) => ({ id: p.id, text: p.right }));
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = (i * 3 + shuffleSeed + 1) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [pairs, shuffleSeed]);

  useEffect(() => {
    setSelectedLeft(null);
    setMatchedIds([]);
    setWrongMsg('');
  }, [pairs]);

  const allDone = matchedIds.length === pairs.length && pairs.length > 0;

  const handlePickRight = (rightId: string) => {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setWrongMsg('');
      if (next.length === pairs.length) {
        onWin();
      }
    } else {
      setWrongMsg('Cặp nối chưa khớp rồi! Hãy đọc lại ý nghĩa cột bên phải nhé.');
      setSelectedLeft(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-indigo-700 inline-flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            <span>GHÉP ĐÔI CỘT TRÁI – PHẢI</span>
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            Chạm 1 thẻ ở <strong>Cột Khái niệm</strong> bên trái, sau đó chạm thẻ tương ứng bên phải để nối dây tri thức.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShuffleSeed((s) => s + 1);
            setMatchedIds([]);
            setSelectedLeft(null);
            setWrongMsg('');
          }}
          className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Xáo cột phải</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
          <p className="text-[11px] font-extrabold text-slate-600 uppercase px-1">Cột A · Khái niệm</p>
          {pairs.map((p, idx) => {
            const matchedIdx = matchedIds.indexOf(p.id);
            const isMatched = matchedIdx !== -1;
            const isSelected = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={isMatched}
                onClick={() => {
                  setSelectedLeft(p.id);
                  setWrongMsg('');
                }}
                className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  isMatched
                    ? PAIR_BADGE_COLORS[matchedIdx % PAIR_BADGE_COLORS.length]
                    : isSelected
                      ? 'bg-[#0F2922] text-white border-[#0F2922] shadow-[0_3px_0_#064E3B]'
                      : 'bg-white hover:bg-slate-50 text-[#0F2922] border-slate-200 shadow-[0_2px_0_#CBD5E1]'
                }`}
              >
                <span>
                  {idx + 1}. {p.left}
                </span>
                {isMatched && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-indigo-50/50 border border-indigo-200/80 p-3 space-y-2">
          <p className="text-[11px] font-extrabold text-indigo-800 uppercase px-1">Cột B · Ý nghĩa &amp; Thực hành</p>
          {rightList.map((r) => {
            const matchedIdx = matchedIds.indexOf(r.id);
            const isMatched = matchedIdx !== -1;
            return (
              <button
                key={r.id}
                type="button"
                disabled={isMatched || !selectedLeft}
                onClick={() => handlePickRight(r.id)}
                className={`w-full text-left p-3.5 rounded-xl border-2 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all ${
                  isMatched
                    ? PAIR_BADGE_COLORS[matchedIdx % PAIR_BADGE_COLORS.length]
                    : selectedLeft
                      ? 'bg-white hover:bg-sky-50 border-sky-300 text-sky-950 shadow-[0_2px_0_#7DD3FC] cursor-pointer'
                      : 'bg-white/75 border-slate-200 text-slate-600 cursor-default'
                }`}
              >
                <span>{r.text}</span>
                {isMatched && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {wrongMsg && (
        <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          {wrongMsg}
        </p>
      )}

      {(allDone || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Tuyệt đỉnh! Cậu đã nối chính xác toàn bộ {pairs.length} cặp khái niệm!</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 5: XẾP CHỮ GHÉP CHUẨN MỰC (TÁI TẠO CÂU)
// =======================================================
interface BuildCivicSentenceGameProps {
  keyPoints: string[];
  alreadyCleared: boolean;
  onWin: () => void;
}

function splitSentenceIntoChips(sentence: string): string[] {
  const words = sentence.trim().split(/\s+/);
  const chunkSize = Math.max(2, Math.ceil(words.length / 4));
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(' '));
  }
  return chunks;
}

export function BuildCivicSentenceGame({
  keyPoints,
  alreadyCleared,
  onWin,
}: BuildCivicSentenceGameProps) {
  const targetSentence = keyPoints[0] || 'Tôn trọng sự thật, sống nhân ái và có trách nhiệm.';
  const correctChunks = useMemo(() => splitSentenceIntoChips(targetSentence), [targetSentence]);

  const shuffledPool = useMemo(() => {
    const indexed = correctChunks.map((text, idx) => ({ idx, text }));
    // Deterministic permutation avoiding identity order
    return [...indexed].sort((a, b) => ((b.idx * 7 + 3) % 11) - ((a.idx * 5 + 1) % 11));
  }, [correctChunks]);

  const [chosenIndices, setChosenIndices] = useState<number[]>([]);
  const [statusMsg, setStatusMsg] = useState<'idle' | 'ok' | 'err'>('idle');

  useEffect(() => {
    setChosenIndices([]);
    setStatusMsg('idle');
  }, [targetSentence]);

  const handleToggleChip = (chipIdx: number) => {
    if (statusMsg === 'ok') return;
    setStatusMsg('idle');
    setChosenIndices((prev) =>
      prev.includes(chipIdx) ? prev.filter((x) => x !== chipIdx) : [...prev, chipIdx]
    );
  };

  const handleCheck = () => {
    if (chosenIndices.length !== correctChunks.length) return;
    const isExact = chosenIndices.every((val, pos) => val === pos);
    if (isExact) {
      setStatusMsg('ok');
      onWin();
    } else {
      setStatusMsg('err');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-purple-700 inline-flex items-center gap-1.5">
            <Puzzle className="w-3.5 h-3.5" />
            <span>XẾP MẢNH GHÉP THÔNG ĐIỆP CÔNG DÂN</span>
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            Chạm lần lượt các mảnh cụm từ bên dưới theo đúng thứ tự để hoàn thiện nguyên tắc trọng tâm của bài.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setChosenIndices([]);
            setStatusMsg('idle');
          }}
          className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Xếp lại</span>
        </button>
      </div>

      {/* Answer tray */}
      <div className="min-h-[82px] p-4 rounded-2xl bg-purple-50/70 border-2 border-dashed border-purple-300 flex flex-wrap items-center gap-2">
        {chosenIndices.length === 0 ? (
          <span className="text-xs font-medium text-purple-600">
            Nhấn vào từng cụm từ bên dưới để ghép thành câu hoàn chỉnh tại đây...
          </span>
        ) : (
          chosenIndices.map((chipIdx, orderPos) => (
            <button
              key={chipIdx}
              type="button"
              onClick={() => handleToggleChip(chipIdx)}
              className="px-3 py-1.5 rounded-xl bg-white border-2 border-purple-400 text-xs sm:text-sm font-bold text-[#0F2922] shadow-2xs cursor-pointer"
            >
              <span className="font-mono text-[10px] text-purple-700 mr-1.5">#{orderPos + 1}</span>
              {correctChunks[chipIdx]}
            </button>
          ))
        )}
      </div>

      {/* Shuffled chips */}
      <div className="flex flex-wrap items-center gap-2">
        {shuffledPool.map((item) => {
          const used = chosenIndices.includes(item.idx);
          return (
            <button
              key={item.idx}
              type="button"
              disabled={used}
              onClick={() => handleToggleChip(item.idx)}
              className={`game-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                used
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-default'
                  : 'bg-white hover:bg-amber-50 border-slate-300 text-[#0F2922] cursor-pointer'
              }`}
            >
              {item.text}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={chosenIndices.length !== correctChunks.length || statusMsg === 'ok'}
          onClick={handleCheck}
          className="game-btn px-5 py-2.5 rounded-xl bg-[#0F2922] hover:bg-teal-800 text-xs font-bold text-white disabled:opacity-45 cursor-pointer"
        >
          Kiểm tra câu ghép
        </button>

        {statusMsg === 'err' && (
          <p className="text-xs font-bold text-rose-700">
            Thứ tự chưa thật tự nhiên, cậu nhấn vào mảnh ở khung trên để gỡ và xếp lại nhé!
          </p>
        )}
      </div>

      {(statusMsg === 'ok' || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Chuẩn xác! “{targetSentence}”</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 6: SĂN THẺ HÀNH ĐỘNG ĐÚNG (BẪY TÌNH HUỐNG)
// =======================================================
interface SpotTheRightActionGameProps {
  hurdles: ObstacleHurdle[];
  alreadyCleared: boolean;
  onWin: () => void;
}

interface ActionCard {
  id: string;
  label: string;
  isRight: boolean;
  tag: string;
}

export function SpotTheRightActionGame({
  hurdles,
  alreadyCleared,
  onWin,
}: SpotTheRightActionGameProps) {
  const cards = useMemo<ActionCard[]>(() => {
    const raw: ActionCard[] = [];
    hurdles.slice(0, 3).forEach((h, idx) => {
      const rightText = h.options[h.correctIndex] ?? h.options[0];
      const wrongText = h.options.find((_, i) => i !== h.correctIndex) ?? h.options[1] ?? rightText;
      raw.push({ id: `ok-${idx}`, label: rightText, isRight: true, tag: h.obstacleName });
      raw.push({ id: `bad-${idx}`, label: wrongText, isRight: false, tag: h.obstacleName });
    });
    // Interleave nicely
    return raw.sort((a, b) => a.label.length - b.label.length);
  }, [hurdles]);

  const totalRights = cards.filter((c) => c.isRight).length;
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [trapMsg, setTrapMsg] = useState('');

  useEffect(() => {
    setPickedIds([]);
    setTrapMsg('');
  }, [hurdles]);

  const foundRightsCount = pickedIds.filter((id) => cards.find((c) => c.id === id)?.isRight).length;
  const allFound = foundRightsCount >= totalRights && totalRights > 0;

  const handleTap = (card: ActionCard) => {
    if (pickedIds.includes(card.id) || allFound) return;
    if (card.isRight) {
      const next = [...pickedIds, card.id];
      setPickedIds(next);
      setTrapMsg('');
      const nextFound = next.filter((id) => cards.find((c) => c.id === id)?.isRight).length;
      if (nextFound >= totalRights) {
        onWin();
      }
    } else {
      setPickedIds((prev) => [...prev, card.id]);
      setTrapMsg(`Bẫy hành vi ở "${card.tag}"! Hãy chọn những việc làm thể hiện công dân chuẩn mực nhé.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" />
            <span>SĂN 3 THẺ HÀNH ĐỘNG ĐÚNG</span>
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            Giữa 6 tình huống thực tế sau, hãy tìm ra đúng <strong>{totalRights} hành động chuẩn mực</strong> và né tránh 3 hành vi sai!
          </p>
        </div>

        <span className="font-mono text-xs font-bold px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 tabular-nums">
          Đã tìm: {foundRightsCount}/{totalRights}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {cards.map((card) => {
          const picked = pickedIds.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              disabled={picked}
              onClick={() => handleTap(card)}
              className={`game-btn p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-2 ${
                picked
                  ? card.isRight
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-900 opacity-75'
                  : 'bg-white hover:bg-teal-50/70 border-slate-200 hover:border-teal-300 text-[#0F2922] cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                  {card.tag}
                </span>
                {picked && (
                  <span className="text-[11px] font-extrabold">
                    {card.isRight ? '✓ Chuẩn mực' : '✕ Hành vi sai'}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold leading-snug">{card.label}</p>
            </button>
          );
        })}
      </div>

      {trapMsg && (
        <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          {trapMsg}
        </p>
      )}

      {(allFound || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Xuất sắc! Cậu đã thu thập đủ {totalRights} hành động chuẩn công dân!</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 7 (ĐẢO NHÂN CÁCH): GƯƠNG SOI NHÂN CÁCH & ĐÁNH BẠI CÁM DỖ
// =======================================================
interface MoralMirrorGameProps {
  zone: IslandZone;
  hurdles: ObstacleHurdle[];
  alreadyCleared: boolean;
  onWin: () => void;
}

export function MoralMirrorGame({
  zone,
  hurdles,
  alreadyCleared,
  onWin,
}: MoralMirrorGameProps) {
  const rounds = useMemo(() => {
    const base = hurdles.slice(0, 3).map((h, i) => {
      const goodOpt = h.options[h.correctIndex] ?? h.options[0];
      const temptOpt = h.options.find((_, idx) => idx !== h.correctIndex) ?? 'Làm cho qua chuyện để đỡ mất công.';
      const swap = (zone.title.length + i) % 2 === 1;
      return {
        id: `mm-${i}`,
        temptationName: h.obstacleName,
        prompt: h.situation,
        cards: swap
          ? [
              { label: temptOpt, isVirtue: false },
              { label: goodOpt, isVirtue: true },
            ]
          : [
              { label: goodOpt, isVirtue: true },
              { label: temptOpt, isVirtue: false },
            ],
        tip: h.successTip,
      };
    });
    if (base.length > 0) return base;
    const rightAns = zone.checkQuestion.options[zone.checkQuestion.correctIndex] ?? zone.keyPoints[0];
    const wrongAns = zone.checkQuestion.options.find((_, idx) => idx !== zone.checkQuestion.correctIndex) ?? 'Làm theo thói quen tùy tiện.';
    return [
      {
        id: 'mm-fallback',
        temptationName: 'Thử thách Gương sáng',
        prompt: zone.checkQuestion.prompt,
        cards: [
          { label: rightAns, isVirtue: true },
          { label: wrongAns, isVirtue: false },
        ],
        tip: zone.checkQuestion.explanation,
      },
    ];
  }, [zone, hurdles]);

  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setStep(0);
    setFeedback(null);
  }, [zone.id]);

  const finished = step >= rounds.length;
  const active = rounds[Math.min(step, rounds.length - 1)];
  const meterPct = Math.round((Math.min(step, rounds.length) / Math.max(1, rounds.length)) * 100);

  const handlePick = (isVirtue: boolean) => {
    if (finished || !active) return;
    if (isVirtue) {
      const next = step + 1;
      setFeedback({ ok: true, msg: active.tip });
      window.setTimeout(() => {
        setFeedback(null);
        setStep(next);
        if (next >= rounds.length) onWin();
      }, 620);
    } else {
      setFeedback({
        ok: false,
        msg: 'Gương soi cảnh báo: Đây là cám dỗ thói quen xấu! Chọn phương án rèn luyện phẩm chất bên cạnh nhé.',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100 border-2 border-amber-300 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold text-amber-900 inline-flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-700" />
              <span>GƯƠNG SOI NHÂN CÁCH · ĐÁNH BẠI CÁM DỖ</span>
            </p>
            <p className="text-xs text-amber-900/80 mt-0.5">
              Chọn hành động sáng suốt để đẩy lùi thói xấu và nâng Chỉ số Chính trực lên 100%.
            </p>
          </div>
          <span className="font-mono text-xs font-extrabold px-3 py-1 rounded-xl bg-white border border-amber-300 text-amber-950 tabular-nums">
            Chính trực: {meterPct}%
          </span>
        </div>

        <div className="h-3 rounded-full bg-white/80 border border-amber-300 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${meterPct}%` }}
          />
        </div>
      </div>

      {!finished && active && (
        <div className="rounded-2xl bg-white border-2 border-amber-200 p-4 space-y-3">
          <p className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wide">
            Tình huống soi gương {step + 1}/{rounds.length} · {active.temptationName}
          </p>
          <p className="text-sm sm:text-base font-bold text-[#0F2922] leading-snug">{active.prompt}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {active.cards.map((card, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handlePick(card.isVirtue)}
                className="game-btn p-4 rounded-2xl bg-amber-50/50 hover:bg-amber-100/80 border-2 border-amber-300 text-left text-xs sm:text-sm font-bold text-[#0F2922] flex flex-col justify-between gap-2 cursor-pointer"
              >
                <span className="text-[10px] font-extrabold text-amber-800 uppercase">
                  Lựa chọn {i === 0 ? 'A' : 'B'}
                </span>
                <span>{card.label}</span>
              </button>
            ))}
          </div>

          {feedback && (
            <p
              className={`p-3 rounded-xl text-xs font-bold border ${
                feedback.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {feedback.msg}
            </p>
          )}
        </div>
      )}

      {(finished || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Tuyệt vời! Gương Nhân cách đã sáng rực 100% ở chặng này!</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 8 (ĐẢO SẺ CHIA): QUẦY 3 HŨ SẺ CHIA & CHI TIÊU THÔNG MINH
// =======================================================
interface SharingJarSortGameProps {
  zone: IslandZone;
  hurdles: ObstacleHurdle[];
  alreadyCleared: boolean;
  onWin: () => void;
}

type JarBucket = 'care' | 'save' | 'avoid';

export function SharingJarSortGame({
  zone,
  hurdles,
  alreadyCleared,
  onWin,
}: SharingJarSortGameProps) {
  const items = useMemo(() => {
    const h0 = hurdles[0];
    const h1 = hurdles[1] ?? hurdles[0];
    const right1 = h0?.options[h0.correctIndex] ?? zone.keyPoints[0] ?? 'Lắng nghe và sẻ chia với bạn khi gặp khó khăn.';
    const wrong1 = h0?.options.find((_, i) => i !== h0.correctIndex) ?? 'Thờ ơ, bỏ mặc hoặc tiêu xài theo cảm hứng.';
    const right2 = h1?.options[h1.correctIndex] ?? zone.keyPoints[1] ?? 'Tiết kiệm, bảo quản đồ dùng và giúp việc nhà vừa sức.';
    const wrong2 = h1?.options.find((_, i) => i !== h1.correctIndex) ?? 'Đua đòi mua đồ không cần thiết hoặc lãng phí.';

    return [
      { id: 'j1', text: right1, bucket: 'care' as JarBucket, explain: 'Đây là hành động Sẻ chia & Quan tâm chân thành!' },
      { id: 'j2', text: wrong1, bucket: 'avoid' as JarBucket, explain: 'Cần tránh thái độ vô cảm hoặc tiêu xài lãng phí!' },
      { id: 'j3', text: right2, bucket: 'save' as JarBucket, explain: 'Đây là thói quen Tiết kiệm & Tự chủ thiết yếu!' },
      { id: 'j4', text: wrong2, bucket: 'avoid' as JarBucket, explain: 'Hành vi này gây lãng phí hoặc tổn thương người khác!' },
    ];
  }, [zone, hurdles]);

  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setIdx(0);
    setMsg('');
  }, [zone.id]);

  const finished = idx >= items.length;
  const current = items[Math.min(idx, items.length - 1)];

  const handleSort = (picked: JarBucket) => {
    if (finished || !current) return;
    if (picked === current.bucket) {
      setMsg('');
      const next = idx + 1;
      setIdx(next);
      if (next >= items.length) onWin();
    } else {
      setMsg('Chưa đúng hũ rồi! Cậu đọc kỹ hành động trên thẻ để xếp vào hũ Sẻ chia, Tiết kiệm hay Giỏ Loại bỏ nhé.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50 to-emerald-50 border-2 border-amber-300 p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-rose-800 inline-flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-rose-600" />
            <span>QUẦY 3 HŨ SẺ CHIA & CHI TIÊU THÔNG MINH</span>
          </p>
          <p className="text-xs text-slate-700 mt-0.5">
            Phân loại {items.length} tình huống của <strong>{zone.grade}</strong> vào đúng chiếc hũ phù hợp.
          </p>
        </div>
        <span className="font-mono text-xs font-extrabold px-3 py-1 rounded-xl bg-white border border-amber-300 text-[#0F2922] tabular-nums">
          {Math.min(idx, items.length)}/{items.length} thẻ
        </span>
      </div>

      {!finished && current && (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-sm text-center space-y-1.5">
            <p className="text-[11px] font-extrabold text-amber-700 uppercase">
              Thẻ tình huống #{idx + 1}
            </p>
            <p className="text-sm sm:text-base font-bold text-[#0F2922] leading-snug">{current.text}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleSort('care')}
              className="game-btn p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-rose-950 text-xs font-extrabold flex flex-col items-center gap-1.5 cursor-pointer"
            >
              <HeartHandshake className="w-5 h-5 text-rose-600" />
              <span>Hũ Sẻ chia & Yêu thương</span>
            </button>
            <button
              type="button"
              onClick={() => handleSort('save')}
              className="game-btn p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-950 text-xs font-extrabold flex flex-col items-center gap-1.5 cursor-pointer"
            >
              <Coins className="w-5 h-5 text-emerald-600" />
              <span>Hũ Tiết kiệm & Thiết yếu</span>
            </button>
            <button
              type="button"
              onClick={() => handleSort('avoid')}
              className="game-btn p-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 text-xs font-extrabold flex flex-col items-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="w-5 h-5 text-slate-600" />
              <span>Giỏ Loại bỏ (Lãng phí/Sai)</span>
            </button>
          </div>

          {msg && (
            <p className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-900">
              {msg}
            </p>
          )}
        </div>
      )}

      {(finished || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Xuất sắc! Cậu đã sắp xếp gọn gàng cả 3 Hũ Sẻ chia & Tiết kiệm!</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 9 (ĐẢO SẺ CHIA): TỔNG ĐÀI BẢO VỆ & CỨU HỘ 111–115
// =======================================================
interface HotlineRescueGameProps {
  zone: IslandZone;
  alreadyCleared: boolean;
  onWin: () => void;
}

const RESCUE_CALLS_POOL = [
  {
    situation: 'Phát hiện bạn nhỏ bị bạo hành, đe dọa hoặc có nguy cơ bị xâm hại, bạo lực học đường nghiêm trọng.',
    answer: '111',
    note: '111 là Tổng đài Quốc gia Bảo vệ Trẻ em miễn phí 24/7.',
  },
  {
    situation: 'Khu vực xảy ra lũ quét, sạt lở đất hoặc thiên tai cần tìm kiếm cứu nạn khẩn cấp.',
    answer: '112',
    note: '112 là đầu số Yêu cầu Trợ giúp và Tìm kiếm Cứu nạn toàn quốc.',
  },
  {
    situation: 'Thấy kẻ gian trộm cắp, gây rối trật tự công cộng hoặc hành vi đe dọa an ninh trên phố.',
    answer: '113',
    note: '113 là Cảnh sát phản ứng nhanh bảo vệ an ninh trật tự.',
  },
  {
    situation: 'Ngửi thấy mùi khét và thấy khói bùng phát từ chập điện ở khu tập thể.',
    answer: '114',
    note: '114 là Cảnh sát Phòng cháy Chữa cháy & Cứu nạn Cứu hộ.',
  },
  {
    situation: 'Người đi đường bị ngất xỉu hoặc tai nạn giao thông cần xe cấp cứu y tế ngay.',
    answer: '115',
    note: '115 là Cấp cứu Y tế khẩn cấp.',
  },
];

const HOTLINE_KEYPAD = [
  { num: '111', label: 'Bảo vệ Trẻ em' },
  { num: '112', label: 'Cứu nạn Thiên tai' },
  { num: '113', label: 'Cảnh sát 113' },
  { num: '114', label: 'Cứu hỏa PCCC' },
  { num: '115', label: 'Cấp cứu Y tế' },
];

export function HotlineRescueGame({
  zone,
  alreadyCleared,
  onWin,
}: HotlineRescueGameProps) {
  const calls = useMemo(() => {
    const start = zone.title.length % RESCUE_CALLS_POOL.length;
    return [0, 1, 2].map((offset) => RESCUE_CALLS_POOL[(start + offset) % RESCUE_CALLS_POOL.length]);
  }, [zone.title]);

  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setStep(0);
    setFeedback(null);
  }, [zone.id]);

  const finished = step >= calls.length;
  const active = calls[Math.min(step, calls.length - 1)];

  const handleDial = (num: string) => {
    if (finished || !active) return;
    if (num === active.answer) {
      setFeedback({ ok: true, msg: `Kết nối thành công ${num}! ${active.note}` });
      const next = step + 1;
      window.setTimeout(() => {
        setFeedback(null);
        setStep(next);
        if (next >= calls.length) onWin();
      }, 680);
    } else {
      setFeedback({
        ok: false,
        msg: `Nhầm đầu số ${num} rồi! Nhớ: 111 Trẻ em · 112 Thiên tai · 113 Công an · 114 Cháy nổ · 115 Y tế.`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-900 border-2 border-rose-500 p-4 text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-rose-300 inline-flex items-center gap-1.5">
            <PhoneCall className="w-4 h-4 text-rose-400" />
            <span>TỔNG ĐÀI CỨU HỘ KHẨN CẤP (111–115)</span>
          </p>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400 text-rose-100 tabular-nums">
            Ca cứu hộ {Math.min(step + 1, calls.length)}/{calls.length}
          </span>
        </div>

        {!finished && active ? (
          <div className="p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-sm font-semibold text-slate-100 leading-snug">
            {active.situation}
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-emerald-900/60 border border-emerald-500 text-sm font-bold text-emerald-100">
            Đã kết nối chính xác cả {calls.length} cuộc gọi cứu hộ khẩn cấp!
          </div>
        )}

        {!finished && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
            {HOTLINE_KEYPAD.map((btn) => (
              <button
                key={btn.num}
                type="button"
                onClick={() => handleDial(btn.num)}
                className="p-3 rounded-xl bg-slate-800 hover:bg-rose-600 border-2 border-slate-600 hover:border-rose-300 text-center transition-all cursor-pointer"
              >
                <span className="block font-mono text-lg font-extrabold text-amber-300">{btn.num}</span>
                <span className="block text-[10px] font-bold text-slate-200 mt-0.5">{btn.label}</span>
              </button>
            ))}
          </div>
        )}

        {feedback && (
          <p
            className={`p-3 rounded-xl text-xs font-bold border ${
              feedback.ok
                ? 'bg-emerald-900/70 border-emerald-400 text-emerald-100'
                : 'bg-rose-950 border-rose-400 text-rose-200'
            }`}
          >
            {feedback.msg}
          </p>
        )}
      </div>

      {(finished || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Tuyệt vời! Cậu đã thuộc nằm lòng mạng lưới số khẩn cấp 111–115!</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 10 (ĐẢO TRUYỀN THỐNG): GIẢI MÃ TỤC NGỮ & DI SẢN VIỆT
// =======================================================
interface HeritageProverbGameProps {
  zone: IslandZone;
  alreadyCleared: boolean;
  onWin: () => void;
}

const HERITAGE_PROVERBS_POOL = [
  {
    before: 'Uống nước nhớ',
    after: '· Ăn quả nhớ kẻ trồng cây.',
    answer: 'nguồn',
    choices: ['nguồn', 'tiền', 'sông'],
    meaning: 'Biết ơn công lao của ông bà, tổ tiên và thế hệ đi trước.',
  },
  {
    before: 'Lá lành đùm',
    after: '· Nhiễu điều phủ lấy giá gương.',
    answer: 'lá rách',
    choices: ['lá rách', 'cành khô', 'mùa xuân'],
    meaning: 'Truyền thống nhân ái, đùm bọc lẫn nhau của dân tộc Việt Nam.',
  },
  {
    before: 'Không thầy đố mày',
    after: '· Tôn sư trọng đạo.',
    answer: 'làm nên',
    choices: ['làm nên', 'đi chơi', 'nghỉ ngơi'],
    meaning: 'Truyền thống hiếu học và kính trọng thầy cô giáo.',
  },
  {
    before: 'Rừng vàng',
    after: '· Giữ gìn thiên nhiên di sản quê hương.',
    answer: 'biển bạc',
    choices: ['biển bạc', 'phố thị', 'bê tông'],
    meaning: 'Tự hào và bảo vệ tài nguyên thiên nhiên đất nước.',
  },
  {
    before: 'Tốt gỗ hơn tốt',
    after: '· Trọng giá trị phẩm chất bên trong.',
    answer: 'nước sơn',
    choices: ['nước sơn', 'màu áo', 'giấy bọc'],
    meaning: 'Đề cao đạo đức và giá trị thực chất thay vì vẻ hào nhoáng.',
  },
];

export function HeritageProverbGame({
  zone,
  alreadyCleared,
  onWin,
}: HeritageProverbGameProps) {
  const rounds = useMemo(() => {
    const start = zone.title.length % HERITAGE_PROVERBS_POOL.length;
    return [0, 1, 2].map((o) => HERITAGE_PROVERBS_POOL[(start + o) % HERITAGE_PROVERBS_POOL.length]);
  }, [zone.title]);

  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setStep(0);
    setFeedback(null);
  }, [zone.id]);

  const finished = step >= rounds.length;
  const active = rounds[Math.min(step, rounds.length - 1)];

  const handleChoose = (word: string) => {
    if (finished || !active) return;
    if (word === active.answer) {
      setFeedback({ ok: true, msg: `Chính xác! Ý nghĩa: ${active.meaning}` });
      const next = step + 1;
      window.setTimeout(() => {
        setFeedback(null);
        setStep(next);
        if (next >= rounds.length) onWin();
      }, 650);
    } else {
      setFeedback({ ok: false, msg: `Từ "${word}" chưa đúng vần câu tục ngữ cổ truyền rồi, chọn lại nhé!` });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#FFFBEB] border-2 border-[#B45309] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#92400E] inline-flex items-center gap-1.5">
            <ScrollText className="w-4 h-4 text-[#B45309]" />
            <span>CUỘN GIẤY GIẢI MÃ TỤC NGỮ & DI SẢN</span>
          </p>
          <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-400 text-[#4B280A] tabular-nums">
            Cuộn {Math.min(step + 1, rounds.length)}/{rounds.length}
          </span>
        </div>

        {!finished && active ? (
          <>
            <div className="p-4 rounded-xl bg-white border-2 border-amber-300 text-center space-y-2">
              <p className="font-display text-base sm:text-lg font-extrabold text-[#4B280A]">
                “{active.before}{' '}
                <span className="inline-block px-3 py-0.5 rounded-lg bg-amber-100 border border-dashed border-amber-600 text-amber-900">
                  _____
                </span>{' '}
                {active.after}”
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {active.choices.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => handleChoose(w)}
                  className="game-btn py-2.5 px-3 rounded-xl bg-white hover:bg-amber-100 border-2 border-amber-400 text-xs sm:text-sm font-extrabold text-[#4B280A] cursor-pointer"
                >
                  {w}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm font-bold text-emerald-900 inline-flex items-center gap-2 w-full">
            <Landmark className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Đã khôi phục trọn vẹn {rounds.length} cuộn giấy di sản văn hóa!</span>
          </div>
        )}

        {feedback && (
          <p
            className={`p-3 rounded-xl text-xs font-bold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.msg}
          </p>
        )}
      </div>

      {(finished || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Tuyệt đỉnh! Cậu đã giải mã xong kho tàng Tục ngữ & Di sản!</span>
        </div>
      )}
    </div>
  );
}

// =======================================================
// MINI-GAME 11 (ĐẢO CÔNG DÂN): PHIÊN TÒA NHÍ ĐÓNG MỘC LUẬT
// =======================================================
interface CivicCourtVerdictGameProps {
  zone: IslandZone;
  hurdles: ObstacleHurdle[];
  alreadyCleared: boolean;
  onWin: () => void;
}

type VerdictStamp = 'legal' | 'violate' | 'protect';

export function CivicCourtVerdictGame({
  zone,
  hurdles,
  alreadyCleared,
  onWin,
}: CivicCourtVerdictGameProps) {
  const cases = useMemo(() => {
    const h0 = hurdles[0];
    const h1 = hurdles[1] ?? hurdles[0];
    const legalAct = h0?.options[h0.correctIndex] ?? zone.keyPoints[0] ?? 'Công dân chấp hành đúng Hiến pháp và pháp luật.';
    const violateAct = h0?.options.find((_, i) => i !== h0.correctIndex) ?? 'Đi xe máy vượt đèn đỏ và không đội mũ bảo hiểm.';
    const protectAct = h1?.options.find((_, i) => i !== h1.correctIndex) ?? 'Trẻ em bị ngăn cản đi học hoặc bị bạo lực tinh thần.';

    return [
      {
        id: 'cv1',
        dossier: `Hồ sơ 01 (${zone.grade}): "${legalAct}"`,
        expected: 'legal' as VerdictStamp,
        tip: 'Chuẩn xác! Hành vi này phù hợp pháp luật và quyền nghĩa vụ công dân.',
      },
      {
        id: 'cv2',
        dossier: `Hồ sơ 02 (${zone.grade}): "${violateAct}"`,
        expected: 'violate' as VerdictStamp,
        tip: 'Đúng rồi! Đây là hành vi vi phạm quy tắc pháp luật / kỷ luật cần chấm dứt.',
      },
      {
        id: 'cv3',
        dossier: `Hồ sơ 03 (Bảo vệ Quyền): "${protectAct}"`,
        expected: 'protect' as VerdictStamp,
        tip: 'Chính xác! Cần báo ngay người lớn, nhà trường hoặc cơ quan chức năng (111/113) để bảo vệ!',
      },
    ];
  }, [zone, hurdles]);

  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setStep(0);
    setFeedback(null);
  }, [zone.id]);

  const finished = step >= cases.length;
  const active = cases[Math.min(step, cases.length - 1)];

  const handleStamp = (stamp: VerdictStamp) => {
    if (finished || !active) return;
    if (stamp === active.expected) {
      setFeedback({ ok: true, msg: active.tip });
      const next = step + 1;
      window.setTimeout(() => {
        setFeedback(null);
        setStep(next);
        if (next >= cases.length) onWin();
      }, 650);
    } else {
      setFeedback({
        ok: false,
        msg: 'Con dấu phán quyết chưa khớp hồ sơ! Đọc lại kỹ hành vi trong hồ sơ để đóng mộc đúng luật nhé.',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#FFFDF9] border-[3px] border-[#78350F] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5">
          <p className="text-xs font-extrabold text-[#78350F] inline-flex items-center gap-1.5">
            <Gavel className="w-4 h-4 text-[#92400E]" />
            <span>PHIÊN TÒA NHÍ · ĐÓNG MỘC PHÁN QUYẾT LUẬT</span>
          </p>
          <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-100 text-[#4B280A] tabular-nums">
            Hồ sơ {Math.min(step + 1, cases.length)}/{cases.length}
          </span>
        </div>

        {!finished && active ? (
          <>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base font-bold text-[#0F2922] leading-snug">
              {active.dossier}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleStamp('legal')}
                className="game-btn p-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-500 text-emerald-950 text-xs font-extrabold flex flex-col items-center gap-1 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>MỘC: HỢP PHÁP / ĐÚNG LUẬT</span>
              </button>
              <button
                type="button"
                onClick={() => handleStamp('violate')}
                className="game-btn p-3.5 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-500 text-amber-950 text-xs font-extrabold flex flex-col items-center gap-1 cursor-pointer"
              >
                <ShieldAlert className="w-5 h-5 text-amber-600" />
                <span>MỘC: VI PHẠM QUY ĐỊNH</span>
              </button>
              <button
                type="button"
                onClick={() => handleStamp('protect')}
                className="game-btn p-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-500 text-rose-950 text-xs font-extrabold flex flex-col items-center gap-1 cursor-pointer"
              >
                <Gavel className="w-5 h-5 text-rose-600" />
                <span>MỘC: BÁO BẢO VỆ QUYỀN</span>
              </button>
            </div>
          </>
        ) : (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm font-bold text-emerald-900">
            Thẩm phán nhí đã đóng mộc chính xác toàn bộ {cases.length} hồ sơ pháp lý!
          </div>
        )}

        {feedback && (
          <p
            className={`p-3 rounded-xl text-xs font-bold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.msg}
          </p>
        )}
      </div>

      {(finished || alreadyCleared) && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Xuất sắc! Phiên tòa Nhí đã hoàn tất công minh!</span>
        </div>
      )}
    </div>
  );
}

