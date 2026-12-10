import {
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AvatarVisual } from './AvatarVisual';
import { CIVORA_ASSETS, CIVORA_BADGES } from './seedData';
import { LessonContent, Question, Realm, StudentProgressState } from './types';

interface WorldMap2DProps {
  realms: Realm[];
  lessons: LessonContent[];
  questions: Question[];
  student: StudentProgressState;
  justUnlockedRealmId?: string | null;
  onMoveCharacter: (realmId: string) => void;
  onEnterRealm: (realmId: string) => void;
  onClearJustUnlocked?: () => void;
}

export function WorldMap2D({
  realms,
  lessons,
  questions,
  student,
  justUnlockedRealmId,
  onMoveCharacter,
  onEnterRealm,
  onClearJustUnlocked,
}: WorldMap2DProps) {
  const sortedRealms = useMemo(
    () => [...realms].sort((a, b) => a.order - b.order),
    [realms]
  );

  const [selectedRealmId, setSelectedRealmId] = useState<string>(
    student.currentMapRealmId || sortedRealms[0]?.id || 'realm-1'
  );
  const [traveling, setTraveling] = useState(false);

  useEffect(() => {
    if (justUnlockedRealmId) {
      setSelectedRealmId(justUnlockedRealmId);
    }
  }, [justUnlockedRealmId]);

  const selectedRealm =
    sortedRealms.find((r) => r.id === selectedRealmId) ?? sortedRealms[0];

  const isRealmUnlocked = (realm: Realm) => {
    if (!realm.isLocked) return true;
    return student.unlockedRealmIds.includes(realm.id);
  };

  const getRealmProgress = (realm: Realm) => {
    const realmLessons = lessons.filter((l) => l.realmId === realm.id);
    const doneLessons = realmLessons.filter((l) =>
      student.completedLessonIds.includes(l.id)
    ).length;
    const donePractice = student.completedPracticeRealmIds.includes(realm.id) ? 1 : 0;
    const donePractical = student.completedPracticalRealmIds.includes(realm.id) ? 1 : 0;
    const doneGate = student.completedGateRealmIds.includes(realm.id) ? 1 : 0;
    const totalSteps = 4;
    const completedSteps =
      (doneLessons > 0 ? 1 : 0) + donePractice + donePractical + doneGate;
    return {
      completedSteps,
      totalSteps,
      percent: Math.round((completedSteps / totalSteps) * 100),
      completed: doneGate === 1,
      questionCount: questions.filter((q) => q.realmId === realm.id).length,
      lessonCount: realmLessons.length,
    };
  };

  // Character sits on currently focused unlocked realm
  const characterRealm =
    sortedRealms.find((r) => r.id === student.currentMapRealmId) ?? sortedRealms[0];

  const handleSelectNode = (realm: Realm) => {
    setSelectedRealmId(realm.id);
    if (isRealmUnlocked(realm) && realm.id !== student.currentMapRealmId) {
      setTraveling(true);
      onMoveCharacter(realm.id);
      window.setTimeout(() => setTraveling(false), 550);
    }
  };

  // Build smooth curved SVG path connecting realms in order
  const pathSegments = useMemo(() => {
    const segments: { id: string; d: string; unlocked: boolean }[] = [];
    for (let i = 0; i < sortedRealms.length - 1; i += 1) {
      const a = sortedRealms[i];
      const b = sortedRealms[i + 1];
      const mx = (a.mapX + b.mapX) / 2;
      const my = (a.mapY + b.mapY) / 2 + (i % 2 === 0 ? -7 : 7);
      segments.push({
        id: `${a.id}-${b.id}`,
        d: `M ${a.mapX} ${a.mapY} Q ${mx} ${my} ${b.mapX} ${b.mapY}`,
        unlocked: isRealmUnlocked(a) && isRealmUnlocked(b),
      });
    }
    return segments;
  }, [sortedRealms, student.unlockedRealmIds]);

  const unlockedCount = sortedRealms.filter((r) => isRealmUnlocked(r)).length;
  const conqueredCount = sortedRealms.filter((r) =>
    student.completedGateRealmIds.includes(r.id)
  ).length;

  const selectedUnlocked = selectedRealm ? isRealmUnlocked(selectedRealm) : false;
  const selectedProg = selectedRealm ? getRealmProgress(selectedRealm) : null;
  const selectedBadge = selectedRealm
    ? CIVORA_BADGES.find((b) => b.id === selectedRealm.badgeId)
    : null;

  return (
    <div className="space-y-6">
      {/* Map Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#0F766E]">
            Bản đồ Phiêu lưu 2D · GDCD Lớp 7
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
            Bản đồ Thế giới CIVORA
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 tabular-nums">
          <span>
            Đã mở khóa:{' '}
            <strong className="text-[#0F766E]">
              {unlockedCount}/{sortedRealms.length}
            </strong>{' '}
            vùng đất
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Đã chinh phục:{' '}
            <strong className="text-amber-700">
              {conqueredCount}/{sortedRealms.length}
            </strong>
          </span>
        </div>
      </div>

      {/* Just-Unlocked Celebration Banner */}
      {justUnlockedRealmId && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-[#FEF3C7] to-emerald-50 border-2 border-amber-400 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#4B280A] flex items-center justify-center shrink-0">
              <Unlock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#4B280A]">
                Cổng hành trình mới đã mở khóa!
              </p>
              <p className="text-xs text-[#78350F]">
                Chúc mừng em đã mở khóa vùng đất{' '}
                <strong>
                  {sortedRealms.find((r) => r.id === justUnlockedRealmId)?.name}
                </strong>
                . Nhấn vào vùng đất để bắt đầu khám phá ngay!
              </p>
            </div>
          </div>
          {onClearJustUnlocked && (
            <button
              type="button"
              onClick={onClearJustUnlocked}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-bold text-[#4B280A] cursor-pointer"
            >
              Đã rõ
            </button>
          )}
        </div>
      )}

      {/* Main Split: 2D Illustrated Adventure Map Canvas + Selected Realm Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Interactive 2D World Map Canvas */}
        <div className="xl:col-span-8 rounded-3xl overflow-hidden border-[3px] border-[#0F766E]/30 bg-[#CBEAE2] shadow-[0_20px_48px_-22px_rgba(15,41,34,0.32)]">
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] select-none overflow-hidden">
            {/* Full-bleed Illustrated 2D Fantasy Map */}
            <img
              src={CIVORA_ASSETS.worldMapBg}
              alt="Bản đồ 2D thế giới phiêu lưu CIVORA"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {/* Gentle warm vignette for node legibility */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B2B26]/30 via-transparent to-[#0B2B26]/10" />

            {/* Animated Winding Adventure Paths (SVG overlay in 0-100 viewBox) */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              {pathSegments.map((seg) => (
                <g key={seg.id}>
                  {/* Outer dark border stroke for contrast */}
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={seg.unlocked ? '#0F2922' : '#475569'}
                    strokeOpacity={seg.unlocked ? 0.35 : 0.25}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {/* Inner adventure road */}
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={seg.unlocked ? '#FDE68A' : '#CBD5E1'}
                    strokeWidth="0.9"
                    strokeDasharray={seg.unlocked ? '2.2 1.4' : '1.4 1.8'}
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </svg>

            {/* Realm Landmark Nodes */}
            {sortedRealms.map((realm) => {
              const unlocked = isRealmUnlocked(realm);
              const prog = getRealmProgress(realm);
              const isSelected = selectedRealm?.id === realm.id;
              const isJustUnlocked = justUnlockedRealmId === realm.id;

              return (
                <button
                  key={realm.id}
                  type="button"
                  onClick={() => handleSelectNode(realm)}
                  style={{ left: `${realm.mapX}%`, top: `${realm.mapY}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center cursor-pointer transition-transform duration-200 focus-visible:outline-none ${
                    isSelected ? 'scale-110 z-20' : 'hover:scale-105'
                  }`}
                  aria-label={`${realm.name} - ${unlocked ? 'Đã mở khóa' : 'Đang khóa'}`}
                >
                  {/* Circular Landmark Portrait Medallion */}
                  <div
                    className={`relative w-12 h-12 sm:w-16 sm:h-16 rounded-full border-[3px] overflow-hidden shadow-[0_8px_18px_rgba(15,41,34,0.38)] transition-all ${
                      prog.completed
                        ? 'border-amber-400 ring-4 ring-amber-300/40'
                        : isJustUnlocked
                          ? 'border-amber-400 ring-4 ring-emerald-300/60'
                          : isSelected
                            ? 'border-white ring-4 ring-[#0F766E]/60'
                            : unlocked
                              ? 'border-emerald-300'
                              : 'border-slate-400 grayscale opacity-85'
                    }`}
                  >
                    <img
                      src={realm.imageUrl}
                      alt={realm.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {!unlocked && (
                      <div className="absolute inset-0 bg-slate-900/55 flex items-center justify-center">
                        <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      </div>
                    )}
                    {prog.completed && (
                      <div className="absolute bottom-0 inset-x-0 bg-amber-400/95 text-[#4B280A] text-[9px] font-extrabold text-center py-0.5 leading-none">
                        XONG
                      </div>
                    )}
                  </div>

                  {/* Step Number Emblem */}
                  <span
                    className={`-mt-2.5 z-10 w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center border shadow-xs ${
                      prog.completed
                        ? 'bg-amber-400 border-amber-700 text-[#4B280A]'
                        : unlocked
                          ? 'bg-[#0F766E] border-white text-white'
                          : 'bg-slate-600 border-white text-slate-100'
                    }`}
                  >
                    {realm.order}
                  </span>

                  {/* Clean Wooden/Cream Map Banner Label */}
                  <span
                    className={`mt-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-extrabold whitespace-nowrap shadow-md border ${
                      isSelected
                        ? 'bg-[#0F2922] text-amber-300 border-amber-400'
                        : unlocked
                          ? 'bg-white/95 text-[#0F2922] border-[#C5DDD3]'
                          : 'bg-slate-800/85 text-slate-200 border-slate-600'
                    }`}
                  >
                    {realm.name}
                  </span>
                </button>
              );
            })}

            {/* Moving Explorer Character Sprite on Map */}
            {characterRealm && (
              <div
                style={{
                  left: `${characterRealm.mapX}%`,
                  top: `${Math.max(8, characterRealm.mapY - 12)}%`,
                }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-500 ease-out ${
                  traveling ? 'scale-115 -translate-y-2/3' : ''
                }`}
              >
                <div className="relative flex flex-col items-center">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400 bg-white overflow-hidden shadow-[0_8px_16px_rgba(15,41,34,0.45)]">
                    <AvatarVisual
                      avatarId={student.avatarId}
                      outfitId={student.equippedOutfitId}
                      size="md"
                      className="w-full h-full border-0 rounded-none"
                    />
                  </div>
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-[#4B280A] text-[9px] font-extrabold whitespace-nowrap shadow-xs">
                    Em ở đây
                  </span>
                </div>
              </div>
            )}

            {/* Compass Rose Ornament (Bottom-Left) */}
            <div className="pointer-events-none absolute bottom-3 left-3 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F2922]/80 backdrop-blur-xs text-white text-[11px] font-semibold">
              <Compass className="w-4 h-4 text-amber-300" />
              <span>Nhấn vào từng vùng đất để di chuyển & khám phá</span>
            </div>
          </div>

          {/* Quick Jump Trail Bar below Map for effortless mobile/desktop access */}
          <div className="bg-[#FFFEFA] border-t border-[#D6E6DF] px-4 py-3 flex items-center gap-2 overflow-x-auto">
            {sortedRealms.map((r) => {
              const unlocked = isRealmUnlocked(r);
              const done = student.completedGateRealmIds.includes(r.id);
              const active = selectedRealm?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectNode(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F766E] text-white'
                      : done
                        ? 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                        : unlocked
                          ? 'bg-[#F0F7F4] text-[#0F2922] hover:bg-[#E2F1EB]'
                          : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  ) : !unlocked ? (
                    <Lock className="w-3 h-3 shrink-0" />
                  ) : null}
                  <span>
                    {r.order}. {r.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Realm Inspector Card */}
        {selectedRealm && selectedProg && (
          <aside className="xl:col-span-4 rounded-3xl bg-white border border-[#DCE5DF] overflow-hidden shadow-[0_14px_30px_-18px_rgba(15,41,34,0.18)]">
            <div className="relative h-48 bg-[#0F3D35]">
              <img
                src={selectedRealm.imageUrl}
                alt={selectedRealm.name}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${selectedUnlocked ? '' : 'grayscale opacity-75'}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/85 via-[#0F2922]/25 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <p className="text-xs font-semibold text-amber-300">
                  {selectedRealm.subtitle}
                </p>
                <h2 className="font-display text-2xl font-extrabold leading-tight">
                  {selectedRealm.name}
                </h2>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#0F766E]">
                  Chủ đề GDCD 7: {selectedRealm.topic}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedRealm.description}
                </p>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F2922] tabular-nums">
                  <span>Tiến độ vùng đất</span>
                  <span className="text-[#0F766E]">
                    {selectedProg.completedSteps}/{selectedProg.totalSteps} khu vực ({selectedProg.percent}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E5EFEA] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#10B981] transition-all duration-300"
                    style={{ width: `${selectedProg.percent}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {selectedProg.lessonCount} bài kiến thức · {selectedProg.questionCount} câu hỏi trí tuệ · 1 nhiệm vụ thực tế · 1 cổng chinh phục
                </p>
              </div>

              {/* Rewards Preview */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#EAE2CE] space-y-1.5">
                <p className="text-xs font-bold text-[#78350F] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Phần thưởng chinh phục</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#0F2922] tabular-nums">
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <Coins className="w-3.5 h-3.5" />+{selectedRealm.rewardCoins} Xu
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0F766E]">+{selectedRealm.rewardXp} XP</span>
                  {selectedBadge && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-800">
                        <Award className="w-3.5 h-3.5" />
                        {selectedBadge.name}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Action Button or Lock Explanation */}
              {selectedUnlocked ? (
                <button
                  type="button"
                  onClick={() => onEnterRealm(selectedRealm.id)}
                  className="game-btn w-full py-3.5 px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 shrink-0" />
                  <span>
                    {selectedProg.completed
                      ? `Ôn tập lại ${selectedRealm.name}`
                      : `Vào khám phá ${selectedRealm.name}`}
                  </span>
                </button>
              ) : (
                <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 space-y-1.5">
                  <p className="text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-slate-600" />
                    <span>Vùng đất đang khóa</span>
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Điều kiện mở khóa: {selectedRealm.unlockConditionText}
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
