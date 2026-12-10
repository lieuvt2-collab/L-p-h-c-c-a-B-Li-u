import { Award, CheckCircle2, Crown, Lock, Medal, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AvatarVisual, BadgeGlyph } from './AvatarVisual';
import { CIVORA_BADGES, CIVORA_LEVELS, getLevelInfo } from './seedData';
import { CivoraClass, StudentProgressState } from './types';

interface StudentAchievementsViewProps {
  student: StudentProgressState;
  classes: CivoraClass[];
  leaderboardEnabled: boolean;
}

type LeaderboardTab = 'class' | 'weekly' | 'xp' | 'missions';

export function StudentAchievementsView({
  student,
  classes,
  leaderboardEnabled,
}: StudentAchievementsViewProps) {
  const [lbTab, setLbTab] = useState<LeaderboardTab>('class');
  const levelInfo = getLevelInfo(student.xp);

  const studentClass =
    classes.find((c) => c.id === student.classId) ?? classes[0] ?? null;

  const rankedEntries = useMemo(() => {
    const classPeers = (studentClass?.students ?? []).map((s) => ({
      id: s.id,
      name: s.fullName,
      avatarId: s.avatarId,
      xp: s.xp,
      weeklyXp: s.weeklyXp,
      missions: s.completedMissionsCount,
      isCurrent: false,
    }));

    const selfMissions =
      student.completedLessonIds.length +
      student.completedPracticeRealmIds.length +
      student.completedPracticalRealmIds.length +
      student.completedGateRealmIds.length +
      student.submissions.filter((s) => s.sourceType === 'assignment' && s.passed).length;

    const all = [
      ...classPeers.filter(
        (p) => p.name.trim().toLowerCase() !== student.studentName.trim().toLowerCase()
      ),
      {
        id: student.uid,
        name: `${student.studentName} (Em)`,
        avatarId: student.avatarId,
        xp: student.xp,
        weeklyXp: student.weeklyXp,
        missions: selfMissions,
        isCurrent: true,
      },
    ];

    all.sort((a, b) => {
      if (lbTab === 'weekly') return b.weeklyXp - a.weeklyXp;
      if (lbTab === 'missions') return b.missions - a.missions;
      return b.xp - a.xp;
    });
    return all;
  }, [studentClass, student, lbTab]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold text-[#0F766E]">
          Hệ thống Cấp độ · Huy hiệu Công dân · Bảng xếp hạng
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
          Thành tích & Vinh danh CIVORA
        </h1>
      </div>

      {/* 5-Level Roadmap */}
      <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" />
            <span>Hành trình 5 Cấp độ Công dân Nhí</span>
          </h2>
          <span className="text-xs font-bold text-[#0F766E] tabular-nums">
            Hiện tại: Cấp {levelInfo.current.level} · {student.xp} XP
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {CIVORA_LEVELS.map((lvl) => {
            const reached = student.xp >= lvl.minXp;
            const isCurrent = levelInfo.current.level === lvl.level;
            return (
              <div
                key={lvl.level}
                className={`p-4 rounded-2xl border transition-all space-y-1.5 ${
                  isCurrent
                    ? 'bg-[#F0FDF9] border-2 border-[#0F766E]'
                    : reached
                      ? 'bg-[#FAF8F2] border-[#E4DEC9]'
                      : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F766E]">
                    Cấp độ {lvl.level}
                  </span>
                  {reached ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <p className="font-display text-sm font-extrabold text-[#0F2922]">
                  {lvl.title}
                </p>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  Từ {lvl.minXp} XP
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6 Badges Grid */}
      <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
            <Award className="w-5 h-5 text-[#0F766E]" />
            <span>Bộ sưu tập 6 Huy hiệu Công dân</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            Đã đạt {student.earnedBadgeIds.length}/{CIVORA_BADGES.length} huy hiệu
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CIVORA_BADGES.map((badge) => {
            const unlocked = student.earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-5 rounded-2xl border flex items-start gap-4 ${
                  unlocked
                    ? 'bg-[#FFFEFA] border-amber-300 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 opacity-80'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    unlocked ? 'text-white shadow-sm' : 'bg-slate-200 text-slate-400'
                  }`}
                  style={unlocked ? { backgroundColor: badge.accent } : undefined}
                >
                  <BadgeGlyph iconKey={badge.iconKey} className="w-6 h-6" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="font-display text-base font-extrabold text-[#0F2922]">
                    {badge.name}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {badge.description}
                  </p>
                  <p
                    className={`text-xs font-bold pt-1 ${
                      unlocked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? 'Đã mở khóa' : 'Chưa mở khóa'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Leaderboard */}
      <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>Bảng xếp hạng lớp {student.className}</span>
          </h2>

          {leaderboardEnabled && (
            <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#EEF5F1] border border-[#D4E4DC]">
              {(
                [
                  { id: 'class', label: 'Toàn lớp' },
                  { id: 'weekly', label: 'Theo tuần' },
                  { id: 'xp', label: 'Theo XP' },
                  { id: 'missions', label: 'Số nhiệm vụ' },
                ] as { id: LeaderboardTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLbTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    lbTab === t.id
                      ? 'bg-white text-[#0F766E] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0F2922]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {!leaderboardEnabled ? (
          <div className="p-6 rounded-2xl bg-[#FAF8F2] border border-[#E7E0CC] text-center space-y-1.5">
            <p className="text-sm font-bold text-[#0F2922]">
              Bảng xếp hạng hiện đang tạm ẩn bởi Giáo viên
            </p>
            <p className="text-xs text-slate-600">
              Em vẫn có thể theo dõi tiến độ XP, cấp độ và huy hiệu cá nhân của mình nhé!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                  <th className="py-3 pr-3 w-16">Hạng</th>
                  <th className="py-3 px-3">Học sinh</th>
                  <th className="py-3 px-3">Cấp độ</th>
                  <th className="py-3 px-3 text-right">XP Tuần</th>
                  <th className="py-3 px-3 text-right">Tổng XP</th>
                  <th className="py-3 pl-3 text-right">Nhiệm vụ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rankedEntries.map((row, idx) => {
                  const rowLvl = getLevelInfo(row.xp).current;
                  return (
                    <tr
                      key={row.id}
                      className={row.isCurrent ? 'bg-[#F0FDF9]' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3.5 pr-3 font-mono font-extrabold text-[#0F2922] tabular-nums">
                        {idx < 3 ? (
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <Medal className="w-4 h-4" />#{idx + 1}
                          </span>
                        ) : (
                          `#${idx + 1}`
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <AvatarVisual avatarId={row.avatarId} size="sm" />
                          <span className="font-bold text-[#0F2922]">{row.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-semibold text-slate-600">
                        Lv.{rowLvl.level} · {rowLvl.title}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-amber-700 tabular-nums">
                        +{row.weeklyXp}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-extrabold text-[#0F766E] tabular-nums">
                        {row.xp} XP
                      </td>
                      <td className="py-3.5 pl-3 text-right font-mono font-bold text-slate-700 tabular-nums">
                        {row.missions}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
