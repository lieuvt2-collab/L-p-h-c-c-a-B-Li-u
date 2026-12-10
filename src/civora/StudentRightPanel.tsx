import {
  Award,
  CheckCircle2,
  ClipboardList,
  Coins,
  Flame,
  Lock,
  MapPin,
  Play,
  Sparkles,
} from 'lucide-react';
import { AvatarVisual } from './AvatarVisual';
import { CIVORA_BADGES, getLevelInfo } from './seedData';
import { Assignment, Realm, StudentProgressState } from './types';

interface StudentRightPanelProps {
  student: StudentProgressState;
  realms: Realm[];
  assignments: Assignment[];
  selectedRealmId: string | null;
  onFocusRealmOnMap: (realmId: string) => void;
  onEnterRealm: (realmId: string) => void;
  onStartAssignment: (assignment: Assignment) => void;
  onDailyCheckIn: () => void;
  onOpenProfile: () => void;
}

export function StudentRightPanel({
  student,
  realms,
  assignments,
  selectedRealmId,
  onFocusRealmOnMap,
  onEnterRealm,
  onStartAssignment,
  onDailyCheckIn,
  onOpenProfile,
}: StudentRightPanelProps) {
  const sortedRealms = [...realms].sort((a, b) => a.order - b.order);
  const levelInfo = getLevelInfo(student.xp);
  const completedCount = student.completedGateRealmIds.length;
  const totalRealms = Math.max(1, sortedRealms.length);
  const cityPercent = Math.round((completedCount / totalRealms) * 100);
  const today = new Date().toISOString().slice(0, 10);
  const checkedInToday = student.dailyCheckInDate === today;

  const activeRealmTarget =
    sortedRealms.find(
      (r) =>
        student.unlockedRealmIds.includes(r.id) &&
        !student.completedGateRealmIds.includes(r.id)
    ) || sortedRealms[0];

  return (
    <aside className="flex flex-col gap-4">
      {/* Student Profile & Stats Card */}
      <div className="rounded-3xl border border-emerald-200/80 bg-white p-4 shadow-sm">
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex w-full items-center gap-3 text-left transition hover:opacity-90"
        >
          <AvatarVisual
            avatarId={student.avatarId}
            outfitId={student.equippedOutfitId}
            accessoryId={student.equippedAccessoryId}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-extrabold text-slate-900">
              {student.studentName}
            </p>
            <p className="text-xs font-semibold text-emerald-700">
              Lớp {student.className} · Cấp {levelInfo.current.level}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500">
              {levelInfo.current.title}
            </p>
          </div>
        </button>

        {/* Level XP Bar */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
            <span className="text-slate-600">Kinh nghiệm cấp độ</span>
            <span className="tabular-nums text-emerald-700">
              {student.xp} XP ({levelInfo.progressPercent}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#10B981] transition-all"
              style={{ width: `${Math.max(5, levelInfo.progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Metrics Grid: Coins / XP / Badges */}
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-amber-50/90 p-2.5 text-center ring-1 ring-amber-200/80">
            <Coins className="mx-auto h-4 w-4 text-amber-500" />
            <p className="mt-1 text-sm font-black tabular-nums text-amber-900">{student.coins}</p>
            <p className="text-[10px] font-bold text-amber-700">Xu</p>
          </div>
          <div className="rounded-2xl bg-emerald-50/90 p-2.5 text-center ring-1 ring-emerald-200/80">
            <Sparkles className="mx-auto h-4 w-4 text-emerald-600" />
            <p className="mt-1 text-sm font-black tabular-nums text-emerald-900">{student.xp}</p>
            <p className="text-[10px] font-bold text-emerald-700">XP</p>
          </div>
          <div className="rounded-2xl bg-teal-50/90 p-2.5 text-center ring-1 ring-teal-200/80">
            <Award className="mx-auto h-4 w-4 text-teal-600" />
            <p className="mt-1 text-sm font-black tabular-nums text-teal-900">
              {student.earnedBadgeIds.length}/{CIVORA_BADGES.length}
            </p>
            <p className="text-[10px] font-bold text-teal-700">Huy hiệu</p>
          </div>
        </div>

        {/* City Overall Progress */}
        <div className="mt-3.5 border-t border-slate-100 pt-3">
          <div className="mb-1 flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">Tiến độ Thành phố</span>
            <span className="tabular-nums text-emerald-700">
              {completedCount}/{totalRealms} khu vực ({cityPercent}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all"
              style={{ width: `${Math.max(4, cityPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive 7 Civic Districts Directory */}
      <div className="rounded-3xl border border-emerald-200/80 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            Danh sách khu vực ({sortedRealms.length})
          </h2>
        </div>
        <div className="mt-2.5 space-y-1.5">
          {sortedRealms.map((realm) => {
            const unlocked = student.unlockedRealmIds.includes(realm.id);
            const completed = student.completedGateRealmIds.includes(realm.id);
            const active = selectedRealmId === realm.id;
            return (
              <button
                key={realm.id}
                type="button"
                onClick={() => onFocusRealmOnMap(realm.id)}
                className={`flex w-full items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                    : unlocked
                      ? 'border-slate-100 bg-slate-50/70 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40'
                      : 'border-slate-100 bg-slate-50/40 text-slate-500 hover:border-slate-300'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-black tabular-nums ${
                    completed
                      ? 'bg-emerald-600 text-white'
                      : unlocked
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : unlocked ? (
                    realm.order
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold">{realm.name}</p>
                  <p className="truncate text-[10px] text-slate-500">{realm.topic}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Missions Card */}
      <div className="rounded-3xl border border-emerald-200/80 bg-white p-4 shadow-sm">
        <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-700">
          <ClipboardList className="h-3.5 w-3.5 text-amber-600" />
          Nhiệm vụ đang thực hiện
        </h2>

        <div className="mt-2.5 space-y-2">
          {/* Daily Check-in */}
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-amber-50/80 px-3 py-2.5 ring-1 ring-amber-200/70">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-xs font-extrabold text-amber-950">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Điểm danh công dân
              </p>
              <p className="text-[10px] font-semibold text-amber-800">+25 Xu · +20 XP mỗi ngày</p>
            </div>
            <button
              type="button"
              disabled={checkedInToday}
              onClick={onDailyCheckIn}
              className={`shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                checkedInToday
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-500 text-white hover:bg-amber-600'
              }`}
            >
              {checkedInToday ? 'Đã nhận' : 'Nhận ngay'}
            </button>
          </div>

          {/* Current District Objective */}
          {activeRealmTarget && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3">
              <p className="text-[10px] font-bold text-emerald-700">Mục tiêu kế tiếp</p>
              <p className="mt-0.5 text-xs font-extrabold text-slate-900">
                {activeRealmTarget.name}
              </p>
              <button
                type="button"
                onClick={() => onEnterRealm(activeRealmTarget.id)}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F766E] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#0D655E]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Khám phá ngay
              </button>
            </div>
          )}

          {/* Teacher Assigned Mission (top 2) */}
          {assignments.slice(0, 2).map((asgn) => (
            <div
              key={asgn.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
            >
              <p className="line-clamp-1 text-xs font-extrabold text-slate-900">{asgn.title}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-slate-500 tabular-nums">
                {asgn.questionIds.length} câu · {asgn.timeLimitMinutes} phút · +{asgn.rewardCoins} Xu
              </p>
              <button
                type="button"
                onClick={() => onStartAssignment(asgn)}
                className="mt-2 inline-flex w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-emerald-300 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800 hover:bg-emerald-50"
              >
                Làm bài giáo viên giao
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
