import {
  ArrowLeft,
  CheckCircle2,
  Gem,
  ListOrdered,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { BonusArcadeGameDef } from '../data/arcadeExpandedGamesData';
import { GradeLevel } from '../data/gdcdData';
import { launchCelebrationConfetti } from '../utils/confettiFx';
import { playTone } from '../utils/soundFx';

interface ArcadeBonusGamePlayerProps {
  game: BonusArcadeGameDef;
  lockedGrade?: GradeLevel | null;
  onReward: (crystals: number, score: number) => void;
  onCompleteGame?: () => void;
  onBackToHub: () => void;
}

export function ArcadeBonusGamePlayer({
  game,
  lockedGrade = null,
  onReward,
  onCompleteGame,
  onBackToHub,
}: ArcadeBonusGamePlayerProps) {
  const [replayKey, setReplayKey] = useState(0);

  // Common completion state
  const [finished, setFinished] = useState(false);
  const [earnedReward, setEarnedReward] = useState(false);

  // 1) TRUE / FALSE STATE
  const tfRounds = game.trueFalseRounds ?? [];
  const [tfIdx, setTfIdx] = useState(0);
  const [tfPicked, setTfPicked] = useState<boolean | null>(null);
  const [tfCorrectCount, setTfCorrectCount] = useState(0);

  // 2) BUCKET SORT STATE
  const bucketLabels = game.bucketLabels ?? [];
  const bucketItems = game.bucketItems ?? [];
  const [bucketIdx, setBucketIdx] = useState(0);
  const [bucketPicked, setBucketPicked] = useState<number | null>(null);
  const [bucketCorrectCount, setBucketCorrectCount] = useState(0);

  // 3) PAIR MATCH STATE
  const pairItems = game.pairItems ?? [];
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [pairErrorMsg, setPairErrorMsg] = useState('');

  const shuffledRightPairs = useMemo(() => {
    const copy = [...pairItems];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = (i * 13 + replayKey * 7 + game.number.charCodeAt(0)) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [pairItems, replayKey, game.number]);

  // 4) SEQUENCE ORDER STATE
  const sequenceSteps = game.sequenceSteps ?? [];
  const [pickedSequence, setPickedSequence] = useState<string[]>([]);
  const [seqError, setSeqError] = useState('');

  const shuffledSteps = useMemo(() => {
    const copy = [...sequenceSteps];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = (i * 11 + replayKey * 5 + game.number.charCodeAt(1)) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [sequenceSteps, replayKey, game.number]);

  // 5) SCENARIO SPRINT STATE
  const sprintQuestions = game.sprintQuestions ?? [];
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintPicked, setSprintPicked] = useState<number | null>(null);
  const [sprintCorrectCount, setSprintCorrectCount] = useState(0);

  const finishWithReward = (ratio: number) => {
    setFinished(true);
    onCompleteGame?.();
    if (!earnedReward && ratio >= 0.5) {
      setEarnedReward(true);
      const bonusCrystals = Math.max(4, Math.round(game.rewardCrystals * ratio));
      const bonusScore = Math.max(15, Math.round(game.rewardScore * ratio));
      onReward(bonusCrystals, bonusScore);
      playTone('stage-clear', true);
      launchCelebrationConfetti('standard');
    } else if (ratio < 0.5) {
      playTone('click', true);
    }
  };

  const resetAll = () => {
    setReplayKey((k) => k + 1);
    setFinished(false);
    setEarnedReward(false);
    setTfIdx(0);
    setTfPicked(null);
    setTfCorrectCount(0);
    setBucketIdx(0);
    setBucketPicked(null);
    setBucketCorrectCount(0);
    setSelectedLeftId(null);
    setMatchedPairIds([]);
    setPairErrorMsg('');
    setPickedSequence([]);
    setSeqError('');
    setSprintIdx(0);
    setSprintPicked(null);
    setSprintCorrectCount(0);
  };

  const headerBadge = lockedGrade ? `Lớp ${lockedGrade}` : `Lớp ${game.gradeTag}`;

  return (
    <div className="rounded-[28px] border-[3px] border-[#C58D53] bg-gradient-to-b from-[#FFFDF7] via-white to-amber-50/60 p-5 sm:p-7 space-y-5 shadow-[0_18px_40px_-20px_rgba(120,53,15,0.38)]">
      {/* Arena Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#EAD6B3] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 border border-[#9C622D] text-[11px] font-extrabold text-[#4B280A] tabular-nums">
              Trò {game.number} · {headerBadge}
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-300 text-[11px] font-extrabold text-emerald-800 inline-flex items-center gap-1">
              <Gem className="w-3 h-3 text-purple-600" /> +{game.rewardCrystals} Kim cương
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2922]">
            {game.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C3412]">{game.description}</p>
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Chơi lại</span>
        </button>
      </div>

      {/* COMPLETED BANNER */}
      {finished && (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-50 via-[#FFFDF7] to-amber-50 border-2 border-emerald-400 p-6 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-[#78350F] flex items-center justify-center mx-auto shadow-sm">
            <Trophy className="w-7 h-7 text-[#4B280A]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-extrabold text-[#0F2922]">
              {earnedReward
                ? `Hoàn thành xuất sắc Trò ${game.number}!`
                : `Đã hoàn thành Trò ${game.number}`}
            </h3>
            <p className="text-sm font-semibold text-emerald-800">
              {earnedReward
                ? `Em đã nhận thưởng +Sao ★ & +Kim cương vào hành trang công dân CIVORA.`
                : 'Em thử chơi lại để đạt độ chính xác cao hơn và nhận trọn thưởng Kim cương nhé!'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={resetAll}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#C58D53] text-xs sm:text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại bàn này</span>
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-2 border-[#78350F] text-xs sm:text-sm font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Chọn trò chơi khác (50 trò)</span>
            </button>
          </div>
        </div>
      )}

      {/* MECHANIC 1: TRUE / FALSE */}
      {!finished && game.mechanic === 'true-false' && tfRounds[tfIdx] && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#5C3412] tabular-nums">
            <span>Nhận định {tfIdx + 1} / {tfRounds.length}</span>
            <span className="text-emerald-700">Đúng: {tfCorrectCount}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#EAD6B3] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${Math.round(((tfIdx + 1) / tfRounds.length) * 100)}%` }}
            />
          </div>

          <div className="p-6 rounded-2xl bg-[#FFFBEB] border-2 border-[#DFC29D] text-center">
            <p className="font-display text-lg sm:text-xl font-extrabold text-[#0F2922] leading-snug">
              "{tfRounds[tfIdx].statement}"
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              { val: true, label: 'Nên làm / Đúng chuẩn', icon: ThumbsUp, tone: 'emerald' },
              { val: false, label: 'Không nên / Sai chuẩn', icon: ThumbsDown, tone: 'rose' },
            ].map((opt) => {
              const Icon = opt.icon;
              const picked = tfPicked === opt.val;
              const isAnswer = tfRounds[tfIdx].isTrue === opt.val;
              let btnStyle =
                opt.tone === 'emerald'
                  ? 'bg-white border-emerald-300 hover:border-emerald-500 text-emerald-950 shadow-[0_4px_0_#A7F3D0]'
                  : 'bg-white border-rose-300 hover:border-rose-500 text-rose-950 shadow-[0_4px_0_#FECDD3]';
              if (tfPicked !== null) {
                if (isAnswer) btnStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                else if (picked) btnStyle = 'bg-rose-50 border-rose-500 text-rose-900 opacity-90';
                else btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
              }
              return (
                <button
                  key={String(opt.val)}
                  type="button"
                  disabled={tfPicked !== null}
                  onClick={() => {
                    setTfPicked(opt.val);
                    const ok = opt.val === tfRounds[tfIdx].isTrue;
                    if (ok) {
                      setTfCorrectCount((c) => c + 1);
                      playTone('success', true);
                    } else {
                      playTone('click', true);
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                    tfPicked === null ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                  } ${btnStyle}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {tfPicked !== null && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-emerald-950 inline-flex items-center gap-1.5">
                  {tfPicked === tfRounds[tfIdx].isTrue ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Chính xác!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600" /> Chưa chính xác!
                    </>
                  )}
                </p>
                <p className="text-slate-700 font-medium">{tfRounds[tfIdx].explanation}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (tfIdx + 1 >= tfRounds.length) {
                    finishWithReward(tfCorrectCount / Math.max(1, tfRounds.length));
                  } else {
                    setTfPicked(null);
                    setTfIdx((i) => i + 1);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border border-[#78350F] text-xs font-extrabold text-white whitespace-nowrap cursor-pointer shrink-0"
              >
                {tfIdx + 1 >= tfRounds.length ? 'Xem kết quả →' : 'Câu tiếp theo →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* MECHANIC 2: BUCKET SORT */}
      {!finished && game.mechanic === 'bucket-sort' && bucketItems[bucketIdx] && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#5C3412] tabular-nums">
            <span>Thẻ cần phân loại {bucketIdx + 1} / {bucketItems.length}</span>
            <span className="text-emerald-700">Xếp đúng: {bucketCorrectCount}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#EAD6B3] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round(((bucketIdx + 1) / bucketItems.length) * 100)}%` }}
            />
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-sky-50 to-white border-2 border-sky-300 text-center space-y-1">
            <p className="text-[11px] font-extrabold text-sky-800 uppercase">HÀNH VI / TÌNH HUỐNG</p>
            <p className="font-display text-lg sm:text-xl font-extrabold text-[#0F2922]">
              {bucketItems[bucketIdx].label}
            </p>
          </div>

          <div className={`grid grid-cols-1 ${bucketLabels.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
            {bucketLabels.map((label, bIdx) => {
              const isPicked = bucketPicked === bIdx;
              const isCorrect = bucketItems[bucketIdx].bucketIndex === bIdx;
              let cls = 'bg-white border-[#C58D53] hover:bg-amber-50 text-[#4B280A] shadow-[0_4px_0_#D8B48A]';
              if (bucketPicked !== null) {
                if (isCorrect) cls = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                else cls = 'bg-slate-50 border-slate-200 text-slate-400';
              }
              return (
                <button
                  key={label}
                  type="button"
                  disabled={bucketPicked !== null}
                  onClick={() => {
                    setBucketPicked(bIdx);
                    if (bIdx === bucketItems[bucketIdx].bucketIndex) {
                      setBucketCorrectCount((c) => c + 1);
                      playTone('success', true);
                    } else {
                      playTone('click', true);
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 text-sm font-extrabold transition-all ${
                    bucketPicked === null ? 'cursor-pointer active:translate-y-0.5' : 'cursor-default'
                  } ${cls}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {bucketPicked !== null && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-emerald-950">
                  {bucketPicked === bucketItems[bucketIdx].bucketIndex
                    ? 'Chuẩn xác! Xếp đúng nhóm rồi.'
                    : `Đáp án đúng thuộc nhóm: "${bucketLabels[bucketItems[bucketIdx].bucketIndex]}"`}
                </p>
                <p className="text-slate-700 font-medium">{bucketItems[bucketIdx].explanation}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (bucketIdx + 1 >= bucketItems.length) {
                    finishWithReward(bucketCorrectCount / Math.max(1, bucketItems.length));
                  } else {
                    setBucketPicked(null);
                    setBucketIdx((i) => i + 1);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border border-[#78350F] text-xs font-extrabold text-white whitespace-nowrap cursor-pointer shrink-0"
              >
                {bucketIdx + 1 >= bucketItems.length ? 'Hoàn tất →' : 'Thẻ tiếp theo →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* MECHANIC 3: PAIR MATCH */}
      {!finished && game.mechanic === 'pair-match' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#5C3412] tabular-nums">
            <span>Chọn 1 thẻ bên trái rồi nối với thẻ khớp bên phải</span>
            <span className="text-emerald-700">Đã ghép: {matchedPairIds.length}/{pairItems.length}</span>
          </div>

          {pairErrorMsg && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-800">
              {pairErrorMsg}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {pairItems.map((item, idx) => {
                const matched = matchedPairIds.includes(item.id);
                const selected = selectedLeftId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched}
                    onClick={() => {
                      setSelectedLeftId(item.id);
                      setPairErrorMsg('');
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all ${
                      matched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-80 cursor-default'
                        : selected
                          ? 'bg-sky-600 border-sky-800 text-white shadow-[0_3px_0_#075985] cursor-pointer'
                          : 'bg-white border-slate-200 hover:border-sky-400 text-[#0F2922] cursor-pointer'
                    }`}
                  >
                    <span>
                      <strong className="mr-1.5 font-mono">{idx + 1}.</strong>
                      {item.left}
                    </span>
                    {matched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {shuffledRightPairs.map((item, idx) => {
                const matched = matchedPairIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched}
                    onClick={() => {
                      if (!selectedLeftId) return;
                      if (selectedLeftId === item.id) {
                        const next = [...matchedPairIds, item.id];
                        setMatchedPairIds(next);
                        setSelectedLeftId(null);
                        setPairErrorMsg('');
                        playTone('success', true);
                        if (next.length === pairItems.length) {
                          finishWithReward(1);
                        }
                      } else {
                        setPairErrorMsg('Hai thẻ này chưa khớp nhau, em đọc kỹ lại nhé!');
                        playTone('click', true);
                      }
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border-2 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all ${
                      matched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-80 cursor-default'
                        : selectedLeftId
                          ? 'bg-white border-amber-300 hover:border-amber-500 text-[#0F2922] cursor-pointer'
                          : 'bg-white/80 border-slate-200 text-[#0F2922] cursor-pointer'
                    }`}
                  >
                    <span>
                      <strong className="mr-1.5 font-mono text-amber-800">
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {item.right}
                    </span>
                    {matched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MECHANIC 4: SEQUENCE ORDER */}
      {!finished && game.mechanic === 'sequence' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50/90 border-2 border-[#DFC29D] flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{game.sequenceTitle}</span>
            </p>
            <span className="font-mono text-xs font-bold text-teal-800">
              Đã xếp: {pickedSequence.length}/{sequenceSteps.length}
            </span>
          </div>

          {pickedSequence.length > 0 && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-300 space-y-2">
              <p className="text-[11px] font-extrabold text-emerald-800 uppercase">Thứ tự em đã chọn:</p>
              <div className="space-y-1.5">
                {pickedSequence.map((step, i) => (
                  <div
                    key={step}
                    className="px-3 py-2 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-950 flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {seqError && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-800">
              {seqError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledSteps.map((step) => {
              const alreadyPicked = pickedSequence.includes(step);
              return (
                <button
                  key={step}
                  type="button"
                  disabled={alreadyPicked}
                  onClick={() => {
                    const expectedStep = sequenceSteps[pickedSequence.length];
                    if (step === expectedStep) {
                      const next = [...pickedSequence, step];
                      setPickedSequence(next);
                      setSeqError('');
                      playTone('success', true);
                      if (next.length === sequenceSteps.length) {
                        finishWithReward(1);
                      }
                    } else {
                      setSeqError(
                        `Chưa phải bước ${pickedSequence.length + 1} rồi! Hãy chọn bước cần làm ngay trước.`
                      );
                      playTone('click', true);
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all ${
                    alreadyPicked
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 opacity-60 cursor-default'
                      : 'bg-white border-[#C58D53] hover:bg-amber-50 text-[#0F2922] shadow-[0_3px_0_#D8B48A] cursor-pointer'
                  }`}
                >
                  {step}
                </button>
              );
            })}
          </div>
          {game.sequenceExplanation && (
            <p className="text-xs text-[#7A4B21] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Mẹo: Chọn theo thứ tự từ ưu tiên an toàn tức thì đến bước ổn định lâu dài.</span>
            </p>
          )}
        </div>
      )}

      {/* MECHANIC 5: SCENARIO SPRINT */}
      {!finished && game.mechanic === 'scenario-sprint' && sprintQuestions[sprintIdx] && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#5C3412] tabular-nums">
            <span>Tình huống {sprintIdx + 1} / {sprintQuestions.length}</span>
            <span className="text-emerald-700">Xử lý đúng: {sprintCorrectCount}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#EAD6B3] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
              style={{ width: `${Math.round(((sprintIdx + 1) / sprintQuestions.length) * 100)}%` }}
            />
          </div>

          <div className="p-5 rounded-2xl bg-violet-50/70 border-2 border-violet-200">
            <p className="font-display text-base sm:text-lg font-extrabold text-[#0F2922] leading-snug">
              {sprintQuestions[sprintIdx].prompt}
            </p>
          </div>

          <div className="space-y-2.5">
            {sprintQuestions[sprintIdx].options.map((opt, idx) => {
              const isPicked = sprintPicked === idx;
              const isCorrect = sprintQuestions[sprintIdx].correctIndex === idx;
              let cls = 'bg-white border-slate-200 hover:border-violet-400 text-[#0F2922] shadow-[0_3px_0_#CBD5E1]';
              if (sprintPicked !== null) {
                if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={sprintPicked !== null}
                  onClick={() => {
                    setSprintPicked(idx);
                    if (idx === sprintQuestions[sprintIdx].correctIndex) {
                      setSprintCorrectCount((c) => c + 1);
                      playTone('success', true);
                    } else {
                      playTone('click', true);
                    }
                  }}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-xs sm:text-sm font-semibold flex items-start gap-3 transition-all ${
                    sprintPicked === null ? 'cursor-pointer' : 'cursor-default'
                  } ${cls}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-violet-100 text-violet-900 font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {sprintPicked !== null && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-emerald-950">
                  {sprintPicked === sprintQuestions[sprintIdx].correctIndex
                    ? 'Lựa chọn chuẩn mực!'
                    : `Gợi ý tối ưu: Phương án ${String.fromCharCode(
                        65 + sprintQuestions[sprintIdx].correctIndex
                      )}`}
                </p>
                <p className="text-slate-700 font-medium">{sprintQuestions[sprintIdx].explanation}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (sprintIdx + 1 >= sprintQuestions.length) {
                    finishWithReward(sprintCorrectCount / Math.max(1, sprintQuestions.length));
                  } else {
                    setSprintPicked(null);
                    setSprintIdx((i) => i + 1);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border border-[#78350F] text-xs font-extrabold text-white whitespace-nowrap cursor-pointer shrink-0"
              >
                {sprintIdx + 1 >= sprintQuestions.length ? 'Xem kết quả →' : 'Tình huống tiếp →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
