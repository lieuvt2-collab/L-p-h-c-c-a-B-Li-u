import {
  Award,
  CheckCircle2,
  ClipboardList,
  Coins,
  Compass,
  Flame,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { AvatarVisual } from './AvatarVisual';
import { CIVORA_BADGES, getLevelInfo } from './seedData';
import { Assignment, LessonContent, Realm, StudentProgressState } from './types';

interface AdventureRightPanelProps {
  student: StudentProgressState;
  realms: Realm[];
  lessons: LessonContent[];
  assignments: Assignment[];
  selectedRealmId: string;
  onSelectRealm: (realmId: string) => void;
  onEnterRealm: (realmId: string) => void;
  onStartAssignment: (assignment: Assignment) => void;
  onDailyCheckIn: () => void;
  onOpenMissionsTab: () => void;
}

const REALM_NUMBER_THEMES = [
  'bg-rose-100 text-rose-700 border-rose-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-sky-100 text-sky-700 border-sky-200',
  'bg-orange-100 text-orange-700 border-orange-200',
  'bg-teal-100 text-teal-700 border-teal-200',
  'bg-indigo-100 text-indigo-700 border-indigo-200',
];

export const AdventureRightPanel: React.FC<AdventureRightPanelProps> = ({
  student,
  realms,
  lessons,
  assignments,
  selectedRealmId,
  onSelectRealm,
  onEnterRealm,
  onStartAssignment,
  onDailyCheckIn,
  onOpenMissionsTab,
}) => {
  const sortedRealms = useMemo(
    () => [...realms].sort((a, b) => a.order - b.order),
    [realms]
  );

  const levelInfo = getLevelInfo(student.xp);
  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = student.dailyCheckInDate === today;

  // Derive streak & key learning stats
  const streakDays = useMemo(() => {
    const uniqueDays = new Set<string>();
    if (student.dailyCheckInDate) uniqueDays.add(student.dailyCheckInDate);
    student.coinHistory.forEach((tx) => {
      if (tx.date) uniqueDays.add(tx.date);
    });
    return Math.max(checkedInToday ? 1 : 0, Math.min(7, uniqueDays.size));
  }, [student.dailyCheckInDate, student.coinHistory, checkedInToday]);

  const stats = useMemo(() => {
    const completedMissions =
      student.completedLessonIds.length +
      student.completedPracticeRealmIds.length +
      student.completedPracticalRealmIds.length +
      student.completedGateRealmIds.length +
      student.submissions.filter((s) => s.sourceType === 'assignment' && s.passed).length;

    const exploredRealms = student.completedGateRealmIds.length;
    const totalCorrect = student.submissions.reduce((sum, s) => sum + s.correctCount, 0);

    return {
      completedMissions,
      exploredRealms,
      badgesCount: student.earnedBadgeIds.length,
      totalCorrect,
    };
  }, [student]);

  const isRealmUnlocked = (realm: Realm) =>
    !realm.isLocked || student.unlockedRealmIds.includes(realm.id);

  const getRealmStepsDone = (realm: Realm) => {
    const realmLessons = lessons.filter((l) => l.realmId === realm.id);
    const doneLesson = realmLessons.some((l) => student.completedLessonIds.includes(l.id)) ? 1 : 0;
    const donePractice = student.completedPracticeRealmIds.includes(realm.id) ? 1 : 0;
    const donePractical = student.completedPracticalRealmIds.includes(realm.id) ? 1 : 0;
    const doneGate = student.completedGateRealmIds.includes(realm.id) ? 1 : 0;
    return {
      done: doneLesson + donePractice + donePractical + doneGate,
      total: 4,
      conquered: doneGate === 1,
    };
  };

  return (
    <aside className="w-full lg:w-[375px] xl:w-[410px] shrink-0 lg:h-screen lg:overflow-y-auto bg-white border-t lg:border-t-0 lg:border-l border-emerald-100 shadow-[-8px_0_30px_rgba(15,41,34,0.07)] z-20 flex flex-col">
      <div className="p-4 sm:p-5 space-y-4 pb-24 lg:pb-20">
        {/* 1. Brand Title & Slogan */}
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(15,118,110,0.3)] shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-black tracking-tight text-[#0F2922] leading-tight">
                CIVORA · THẾ GIỚI CÔNG DÂN NHÍ
              </h1>
              <p className="text-xs font-semibold text-slate-500">
                Hành trình khám phá Giáo dục công dân lớp 7
              </p>
            </div>
          </div>
          <p className="text-xs font-extrabold text-amber-700 pt-0.5">
            Học điều hay – Làm việc tốt – Trưởng thành mỗi ngày.
          </p>
        </div>

        {/* 2. Student Hero Card (Avatar, Name, Level, Coins, XP, Badges, Streak) */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#0E7490] p-4 text-white shadow-[0_12px_26px_-10px_rgba(15,118,110,0.5)]">
          {/* Subtle decorative highlight arc */}
          <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10" />

          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0 rounded-2xl p-0.5 bg-gradient-to-b from-amber-300 to-amber-500 shadow-md">
                <AvatarVisual
                  avatarId={student.avatarId}
                  outfitId={student.equippedOutfitId}
                  accessoryId={student.equippedAccessoryId}
                  size="md"
                  className="rounded-[14px]"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-teal-100 leading-none">
                  Chào nhà thám hiểm
                </p>
                <h2 className="font-display text-base font-extrabold truncate mt-0.5">
                  {student.studentName}
                </h2>
                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/40 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-200">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>
                    Cấp {levelInfo.current.level} · {levelInfo.current.title}
                  </span>
                </div>
              </div>
            </div>

            {/* Streak & Daily Check-in */}
            <button
              type="button"
              onClick={onDailyCheckIn}
              className="shrink-0 flex flex-col items-end text-right rounded-xl bg-white/12 hover:bg-white/20 px-2.5 py-2 transition cursor-pointer"
              title="Nhấn để điểm danh nhận thưởng hôm nay"
            >
              <div className="flex items-center gap-1">
                <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span className="text-lg font-black leading-none tabular-nums">
                  {streakDays}
                </span>
              </div>
              <span className="text-[10px] font-bold text-teal-100 mt-0.5 whitespace-nowrap">
                {checkedInToday ? 'Đã giữ chuỗi' : 'Điểm danh +25'}
              </span>
              {/* 7-day mini progress dots */}
              <div className="flex items-center gap-1 mt-1.5" aria-hidden="true">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full ${
                      i < streakDays ? 'bg-amber-300' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>
            </button>
          </div>

          {/* Coins · XP · Badges compact strip inside Hero Card */}
          <div className="relative mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-200">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              {student.coins} Xu
            </span>
            <span className="text-white/35">·</span>
            <span className="text-teal-50">{student.xp} XP</span>
            <span className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1 text-emerald-100">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              {stats.badgesCount}/{CIVORA_BADGES.length} Huy hiệu
            </span>
          </div>

          {/* XP Level Bar */}
          <div className="relative mt-2 h-1.5 w-full rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-400 transition-all duration-300"
              style={{ width: `${Math.max(6, levelInfo.progressPercent)}%` }}
            />
          </div>
        </div>

        {/* 3. 4 Compact Stat Cards (Missions, Realms, Badges, Correct Answers) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#F7FAF8] border border-emerald-100 p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-base font-black text-slate-900 leading-none tabular-nums">
                {stats.completedMissions}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                Nhiệm vụ xong
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7FAF8] border border-emerald-100 p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <Compass className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-base font-black text-slate-900 leading-none tabular-nums">
                {stats.exploredRealms}/{sortedRealms.length}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                Vùng đất mở
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFDF7] border border-amber-100 p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Award className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-base font-black text-slate-900 leading-none tabular-nums">
                {stats.badgesCount}/{CIVORA_BADGES.length}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                Huy hiệu đạt
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7FAFC] border border-sky-100 p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-base font-black text-slate-900 leading-none tabular-nums">
                {stats.totalCorrect}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                Câu trả lời đúng
              </p>
            </div>
          </div>
        </div>

        {/* Optional Teacher Active Assignment Strip */}
        {assignments.length > 0 && (
          <div className="rounded-2xl bg-amber-50/90 border border-amber-200/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ClipboardList className="w-4 h-4 text-amber-700 shrink-0" />
                <p className="text-xs font-extrabold text-amber-950 truncate">
                  Nhiệm vụ giáo viên giao ({assignments.length})
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenMissionsTab}
                className="text-[11px] font-bold text-amber-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 bg-white rounded-xl p-2.5 border border-amber-200/70">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {assignments[0].title}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {assignments[0].questionIds.length} câu · +{assignments[0].rewardCoins} Xu
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartAssignment(assignments[0])}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold whitespace-nowrap shrink-0 transition cursor-pointer"
              >
                Làm bài
              </button>
            </div>
          </div>
        )}

        {/* 4. Journey List — 7 GDCD 7 Realms */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Hành trình GDCD Lớp 7 ({sortedRealms.length} vùng đất)
            </h3>
            <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
              {Math.round((stats.exploredRealms / Math.max(1, sortedRealms.length)) * 100)}%
            </span>
          </div>

          <div className="space-y-2.5">
            {sortedRealms.map((realm, idx) => {
              const unlocked = isRealmUnlocked(realm);
              const prog = getRealmStepsDone(realm);
              const isSelected = selectedRealmId === realm.id;
              const pct = Math.round((prog.done / prog.total) * 100);
              const numStyle = REALM_NUMBER_THEMES[idx % REALM_NUMBER_THEMES.length];

              return (
                <div
                  key={realm.id}
                  onClick={() => onSelectRealm(realm.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRealm(realm.id);
                    }
                  }}
                  className={`group rounded-2xl border p-3 transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/50 shadow-[0_6px_18px_-8px_rgba(15,118,110,0.3)]'
                      : unlocked
                        ? 'border-slate-200/90 bg-white hover:border-emerald-300 hover:bg-[#FAFDFB]'
                        : 'border-slate-200/70 bg-slate-50/70 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Number & Mini Landmark Thumbnail */}
                    <div className="relative shrink-0">
                      <img
                        src={realm.imageUrl}
                        alt={realm.name}
                        referrerPolicy="no-referrer"
                        className={`w-12 h-12 rounded-xl object-cover border border-slate-200 ${
                          unlocked ? '' : 'grayscale opacity-75'
                        }`}
                      />
                      <span
                        className={`absolute -top-1.5 -left-1.5 w-5 h-5 rounded-lg border text-[10px] font-black flex items-center justify-center shadow-xs ${numStyle}`}
                      >
                        {realm.order}
                      </span>
                    </div>

                    {/* Title, Topic & Progress Bar */}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-slate-900 truncate leading-tight">
                        {realm.name}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                        {realm.topic}
                      </p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            prog.conquered
                              ? 'bg-amber-400'
                              : 'bg-gradient-to-r from-[#0F766E] to-[#10B981]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Action CTA */}
                    <div className="shrink-0">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEnterRealm(realm.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
                            prog.conquered
                              ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              : isSelected
                                ? 'bg-[#0F766E] text-white hover:bg-[#0D625B] shadow-xs'
                                : 'bg-slate-100 text-slate-800 hover:bg-emerald-600 hover:text-white'
                          }`}
                        >
                          {prog.conquered ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                              <span>4/4</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3" />
                              <span className="tabular-nums">Bắt đầu · {prog.done}/4</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="px-2.5 py-1.5 rounded-xl bg-slate-200/70 text-slate-500 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
                          <Lock className="w-3 h-3" />
                          Khóa
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
