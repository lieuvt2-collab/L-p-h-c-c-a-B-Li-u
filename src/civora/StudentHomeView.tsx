import {
  Award,
  CheckCircle2,
  ClipboardList,
  Coins,
  Compass,
  Flame,
  Map,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { AvatarVisual, BadgeGlyph } from './AvatarVisual';
import { CIVORA_ASSETS, CIVORA_BADGES, getLevelInfo } from './seedData';
import { Assignment, Realm, StudentProgressState, StudentTab } from './types';

interface StudentHomeViewProps {
  student: StudentProgressState;
  realms: Realm[];
  assignments: Assignment[];
  onNavigateTab: (tab: StudentTab) => void;
  onOpenRealm: (realmId: string) => void;
  onStartAssignment: (assignment: Assignment) => void;
  onDailyCheckIn: () => void;
}

export function StudentHomeView({
  student,
  realms,
  assignments,
  onNavigateTab,
  onOpenRealm,
  onStartAssignment,
  onDailyCheckIn,
}: StudentHomeViewProps) {
  const sortedRealms = [...realms].sort((a, b) => a.order - b.order);
  const levelInfo = getLevelInfo(student.xp);
  const completedCount = student.completedGateRealmIds.length;
  const totalRealms = Math.max(1, sortedRealms.length);
  const journeyPercent = Math.round((completedCount / totalRealms) * 100);

  const nextRealm =
    sortedRealms.find(
      (r) =>
        student.unlockedRealmIds.includes(r.id) &&
        !student.completedGateRealmIds.includes(r.id)
    ) ?? sortedRealms[0];

  const todayStr = new Date().toLocaleDateString('vi-VN');
  const checkedInToday = student.dailyCheckInDate === todayStr;

  const classAssignments = assignments.filter(
    (a) => a.classId === student.classId || a.classId === 'all'
  );

  const earnedBadges = CIVORA_BADGES.filter((b) => student.earnedBadgeIds.includes(b.id));

  return (
    <div className="space-y-8">
      {/* Central Adventure Hero */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C6DFD4] bg-white shadow-[0_14px_34px_-18px_rgba(15,41,34,0.18)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy & Primary Action */}
          <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6 bg-gradient-to-br from-[#FFFEFA] via-[#F2FBF7] to-[#E7F8F1]">
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#0F766E] tracking-wide">
                CIVORA · Thế Giới Công Dân Nhí · Lớp {student.className}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F2922] leading-tight">
                Chào {student.studentName}, sẵn sàng chinh phục thế giới hôm nay chưa?
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                HỌC ĐIỀU HAY – LÀM VIỆC TỐT – TRƯỞNG THÀNH MỖI NGÀY. Hiện em đang ở{' '}
                <strong className="text-[#0F766E]">
                  Cấp {levelInfo.current.level}: {levelInfo.current.title}
                </strong>{' '}
                và chặng tiếp theo đang chờ đón tại{' '}
                <strong className="text-[#0F2922]">{nextRealm?.name}</strong>.
              </p>
            </div>

            {/* Journey Progress Bar */}
            <div className="space-y-2.5 max-w-xl">
              <div className="flex items-center justify-between text-xs font-bold text-[#0F2922] tabular-nums">
                <span>Tiến trình chinh phục {totalRealms} vùng đất GDCD 7</span>
                <span className="text-[#0F766E]">
                  {completedCount}/{totalRealms} vùng đất ({journeyPercent}%)
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#D7ECE3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-[#0D9488] to-[#F59E0B] transition-all duration-500"
                  style={{ width: `${Math.max(8, journeyPercent)}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
                <span>
                  Cấp độ: <strong className="text-[#0F2922]">Lv.{levelInfo.current.level}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  XP hiện tại: <strong className="text-[#0F766E]">{student.xp} XP</strong>
                </span>
                {levelInfo.next && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Còn <strong>{levelInfo.xpToNext} XP</strong> lên {levelInfo.next.title}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Primary CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab('map')}
                className="game-btn px-6 py-3.5 rounded-2xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-extrabold inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
              >
                <Map className="w-5 h-5 shrink-0" />
                <span>KHÁM PHÁ THẾ GIỚI</span>
              </button>

              {nextRealm && (
                <button
                  type="button"
                  onClick={() => onOpenRealm(nextRealm.id)}
                  className="game-btn px-5 py-3.5 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#78350F] text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 shrink-0" />
                  <span>Tiếp tục: {nextRealm.name}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right World Art & Mascot Guide */}
          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full bg-[#0F3D35]">
            <img
              src={CIVORA_ASSETS.worldMapBg}
              alt="Bản đồ thế giới CIVORA"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B26]/85 via-[#0B2B26]/20 to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-xs rounded-2xl p-3.5 border border-white/80 flex items-center gap-3.5 shadow-lg">
              <AvatarVisual
                avatarId={student.avatarId}
                outfitId={student.equippedOutfitId}
                accessoryId={student.equippedAccessoryId}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#0F766E]">
                  Minh Khôi · Hướng dẫn viên CIVORA
                </p>
                <p className="text-xs text-slate-700 leading-snug mt-0.5">
                  {checkedInToday
                    ? `Hôm nay cậu đã điểm danh rồi! Vào ${nextRealm?.name} để kiếm thêm Xu & XP nhé.`
                    : 'Đừng quên điểm danh nhận +25 Xu thưởng đầu ngày trước khi lên đường nhé!'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 3-Column Adventure Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Nhiệm vụ hôm nay */}
        <section className="rounded-2xl bg-white border border-[#DCE5DF] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500 shrink-0" />
                <span>Nhiệm vụ hôm nay</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">3 mục tiêu</span>
            </div>

            <div className="space-y-3">
              {/* Daily Check-in */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E7E2D4] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F2922]">Điểm danh Công dân Nhí</p>
                  <p className="text-xs text-slate-600 mt-0.5">+25 Xu · +20 XP khởi động</p>
                </div>
                {checkedInToday ? (
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã nhận
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onDailyCheckIn}
                    className="px-3.5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    Nhận thưởng
                  </button>
                )}
              </div>

              {/* Study 1 lesson */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E7E2D4] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F2922]">Khám phá kiến thức vùng đất</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Đã học {student.completedLessonIds.length}/{totalRealms} bài học
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => nextRealm && onOpenRealm(nextRealm.id)}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-[#CBD9D1] text-xs font-bold text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Học ngay
                </button>
              </div>

              {/* Complete 1 practice/gate */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E7E2D4] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F2922]">Hoàn thành 1 thử thách trí tuệ</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Đã làm {student.submissions.length} lượt luyện tập
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('missions')}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-[#CBD9D1] text-xs font-bold text-[#0F766E] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Xem thêm
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('missions')}
            className="text-xs font-bold text-[#0F766E] hover:underline self-start cursor-pointer"
          >
            Mở toàn bộ danh sách nhiệm vụ & Cửa hàng →
          </button>
        </section>

        {/* 2. Thử thách đang diễn ra */}
        <section className="rounded-2xl bg-white border border-[#DCE5DF] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#0F766E] shrink-0" />
                <span>Thử thách đang diễn ra</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {classAssignments.length} đề lớp
              </span>
            </div>

            {classAssignments.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FAF8F2] text-sm text-slate-600">
                Hiện chưa có bài giao mới từ giáo viên. Em có thể vào bản đồ chinh phục các vùng đất GDCD 7!
              </div>
            ) : (
              <div className="space-y-3">
                {classAssignments.slice(0, 2).map((asg) => {
                  const attemptsUsed = student.submissions.filter(
                    (s) => s.sourceType === 'assignment' && s.sourceId === asg.id
                  ).length;
                  const done = attemptsUsed > 0;
                  return (
                    <div
                      key={asg.id}
                      className="p-4 rounded-xl bg-[#F4FBF8] border border-[#C6E6D9] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#0F2922] leading-snug">
                          {asg.title}
                        </p>
                      </div>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {asg.questionIds.length} câu hỏi · {asg.timeLimitMinutes} phút · Hạn{' '}
                        {asg.dueDate}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-xs font-bold text-amber-700 inline-flex items-center gap-1 tabular-nums">
                          <Coins className="w-3.5 h-3.5" />+{asg.rewardCoins} Xu · +{asg.rewardXp} XP
                        </span>
                        <button
                          type="button"
                          onClick={() => onStartAssignment(asg)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                        >
                          {done ? `Làm lại (${attemptsUsed}/${asg.maxAttempts})` : 'Làm bài ngay'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#0F766E]" />
              Đề bám sát đúng bài đã học
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('map')}
              className="font-bold text-[#0F766E] hover:underline cursor-pointer"
            >
              Vào bản đồ →
            </button>
          </div>
        </section>

        {/* 3. Thành tích gần đây */}
        <section className="rounded-2xl bg-white border border-[#DCE5DF] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-600 shrink-0" />
                <span>Thành tích gần đây</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {earnedBadges.length}/{CIVORA_BADGES.length} huy hiệu
              </span>
            </div>

            {earnedBadges.length > 0 ? (
              <div className="space-y-2.5">
                {earnedBadges.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 flex items-center gap-3"
                  >
                    <div
                      className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: b.accent }}
                    >
                      <BadgeGlyph iconKey={b.iconKey} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F2922] truncate">{b.name}</p>
                      <p className="text-xs text-slate-600 truncate">{b.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#FAF8F2] border border-[#E7E2D4] space-y-2">
                <p className="text-sm font-bold text-[#0F2922] inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Huy hiệu đầu tiên đang chờ mở khóa!</span>
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Hãy hoàn thành Cổng Chinh Phục tại <strong>Làng Tôn Trọng</strong> để nhận huy hiệu{' '}
                  <strong>Đại sứ tôn trọng</strong> và mở khóa chặng tiếp theo.
                </p>
              </div>
            )}

            {student.submissions.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-xs font-bold text-slate-500">Lượt làm bài mới nhất</p>
                {student.submissions.slice(0, 2).map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between text-xs gap-2"
                  >
                    <span className="font-semibold text-[#0F2922] truncate">{sub.sourceTitle}</span>
                    <span className="font-mono font-bold text-[#0F766E] whitespace-nowrap tabular-nums">
                      {sub.score10}/10 đ
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('achievements')}
            className="text-xs font-bold text-[#0F766E] hover:underline self-start inline-flex items-center gap-1 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Xem huy hiệu & Bảng xếp hạng →</span>
          </button>
        </section>
      </div>
    </div>
  );
}
