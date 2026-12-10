import {
  Award,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Palmtree,
  ShieldCheck,
  Sparkles,
  Stamp,
} from 'lucide-react';
import { AvatarVisual, BadgeGlyph } from './AvatarVisual';
import { CIVORA_BADGES, getIslandProsperityInfo, getLevelInfo } from './seedData';
import { LessonContent, Realm, StudentProgressState } from './types';

interface StudentPassportViewProps {
  student: StudentProgressState;
  realms: Realm[];
  lessons: LessonContent[];
  onOpenRealm: (realmId: string) => void;
  onGoToMap: () => void;
  onGoToMyIsland: () => void;
}

export function StudentPassportView({
  student,
  realms,
  lessons,
  onOpenRealm,
  onGoToMap,
  onGoToMyIsland,
}: StudentPassportViewProps) {
  const levelInfo = getLevelInfo(student.xp);
  const prosperity = getIslandProsperityInfo(student.personalIsland);
  const sortedRealms = [...realms].sort((a, b) => a.order - b.order);
  const stampedCount = student.completedGateRealmIds.length;
  const stampPercent =
    sortedRealms.length > 0 ? Math.round((stampedCount / sortedRealms.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#176B60]">
            CIVORA · Hộ Chiếu Công Dân Nhí GDCD 7
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#123F3A]">
            Hộ chiếu hành trình & Dấu ấn 7 vùng đất
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onGoToMap}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#D4E1D9] text-[#123F3A] text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-[#F2F7F4] cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#176B60]" />
            <span>Thế giới Khám phá</span>
          </button>
          <button
            type="button"
            onClick={onGoToMyIsland}
            className="px-4 py-2.5 rounded-xl bg-[#176B60] hover:bg-[#12544B] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Palmtree className="w-4 h-4 text-[#FFE082]" />
            <span>Đảo của tôi</span>
          </button>
        </div>
      </div>

      {/* Official Citizen Passport Cover Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#123F3A] via-[#176B60] to-[#1D4E7A] text-white p-6 sm:p-8 shadow-lg border-2 border-[#E9B44C]/50 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="p-1.5 rounded-3xl bg-[#F4E9D4]/15 border border-[#E9B44C]/60">
              <AvatarVisual
                avatarId={student.avatarId}
                outfitId={student.equippedOutfitId}
                accessoryId={student.equippedAccessoryId}
                size="xl"
              />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9B44C]/20 border border-[#E9B44C]/60 text-[11px] font-extrabold text-[#FFE699]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>MÃ CÔNG DÂN: CIV-7-{student.className.toUpperCase()}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
                {student.studentName}
              </h2>
              <p className="text-sm font-semibold text-[#D7F0EE]">
                Cấp {levelInfo.current.level}:{' '}
                <strong className="text-[#FFE082]">{levelInfo.current.title}</strong> · Đảo:{' '}
                <strong className="text-white">{student.personalIsland.islandName}</strong> (
                {prosperity.title})
              </p>
              <div className="max-w-md pt-1">
                <div className="flex items-center justify-between text-xs font-bold text-[#D7F0EE] mb-1.5">
                  <span>Tiến độ đóng dấu Hộ chiếu</span>
                  <span className="tabular-nums text-[#FFE082]">
                    {stampedCount}/{sortedRealms.length} vùng đất ({stampPercent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E9B44C] via-[#FFD166] to-[#6EE7B7]"
                    style={{ width: `${Math.max(8, stampPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/12 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-[#D7F0EE]">Dấu vùng đất</p>
              <p className="font-mono text-2xl font-black text-[#FFE082] tabular-nums mt-0.5">
                {stampedCount}/{sortedRealms.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-[#D7F0EE]">Huy hiệu</p>
              <p className="font-mono text-2xl font-black text-white tabular-nums mt-0.5">
                {student.earnedBadgeIds.length}
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/15 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-[#D7F0EE]">Thịnh vượng</p>
              <p className="font-mono text-2xl font-black text-[#7FFFD4] tabular-nums mt-0.5">
                {prosperity.totalProsperity}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Realm Visa Stamps Grid */}
      <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="font-display text-lg font-extrabold text-[#123F3A] inline-flex items-center gap-2">
            <Stamp className="w-5 h-5 text-[#176B60]" />
            <span>Trang đóng dấu 7 Vùng Đất GDCD Lớp 7</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Chinh phục Cổng Chinh Phục để đóng dấu mộc vàng chính thức
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedRealms.map((realm) => {
            const lesson = lessons.find((l) => l.realmId === realm.id);
            const isUnlocked = !realm.isLocked || student.unlockedRealmIds.includes(realm.id);
            const isStamped = student.completedGateRealmIds.includes(realm.id);
            const hasPractical = student.completedPracticalRealmIds.includes(realm.id);

            return (
              <div
                key={realm.id}
                className={`rounded-2xl border-2 p-5 flex flex-col justify-between gap-4 transition-all ${
                  isStamped
                    ? 'bg-[#FFFDF5] border-[#E9B44C] shadow-xs'
                    : isUnlocked
                      ? 'bg-[#F6FBF9] border-[#CBE0D6]'
                      : 'bg-slate-50/90 border-slate-200 opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#176B60]">
                      Vùng đất {realm.order} · Bài {realm.order}
                    </p>
                    <h3 className="font-display text-base font-extrabold text-[#123F3A]">
                      {realm.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 line-clamp-2">
                      {lesson?.topic || realm.subtitle}
                    </p>
                  </div>

                  {/* Circular Visa Stamp */}
                  <div
                    className={`w-14 h-14 rounded-full border-2 border-dashed flex flex-col items-center justify-center shrink-0 text-center ${
                      isStamped
                        ? 'border-[#C86F4A] bg-[#FEF3C7] text-[#9A3412] -rotate-12'
                        : isUnlocked
                          ? 'border-[#176B60]/40 bg-white text-[#176B60]'
                          : 'border-slate-300 bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isStamped ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#C86F4A]" />
                        <span className="text-[8px] font-black uppercase tracking-tighter">
                          ĐÃ ĐẠT
                        </span>
                      </>
                    ) : isUnlocked ? (
                      <>
                        <MapPin className="w-4 h-4" />
                        <span className="text-[8px] font-bold">MỞ KHÓA</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span className="text-[8px] font-bold">KHÓA</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isStamped ? 'text-[#B57B14]' : 'text-slate-500'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isStamped ? 'Cổng: Đã chinh phục' : 'Cổng: Chưa vượt'}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className={hasPractical ? 'text-emerald-700' : 'text-slate-400'}>
                      {hasPractical ? 'Thực hành ✓' : 'Chưa thực hành'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onOpenRealm(realm.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                      isUnlocked
                        ? 'bg-[#176B60] hover:bg-[#12544B] text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isStamped ? 'Ôn tập' : isUnlocked ? 'Khám phá' : 'Chưa mở'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Citizen Badges & Seal Cabinet */}
      <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-[#123F3A] inline-flex items-center gap-2">
            <Award className="w-5 h-5 text-[#E9B44C]" />
            <span>Bộ sưu tập Huy hiệu Công dân ({student.earnedBadgeIds.length}/{CIVORA_BADGES.length})</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CIVORA_BADGES.map((badge) => {
            const earned = student.earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  earned
                    ? 'bg-[#FFFDF7] border-[#E9B44C]/70'
                    : 'bg-slate-50 border-slate-200 opacity-65'
                }`}
              >
                <span
                  className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs"
                  style={{ backgroundColor: earned ? badge.accent : '#94A3B8' }}
                >
                  <BadgeGlyph iconKey={badge.iconKey} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#123F3A]">{badge.name}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
