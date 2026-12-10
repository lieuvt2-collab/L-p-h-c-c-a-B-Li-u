import {
  Award,
  CheckCircle2,
  Cloud,
  Coins,
  Compass,
  GraduationCap,
  History,
  LogOut,
  MapPin,
  Palmtree,
  Sparkles,
} from 'lucide-react';
import { AvatarVisual, BadgeGlyph } from './AvatarVisual';
import { CIVORA_BADGES, getIslandProsperityInfo, getLevelInfo } from './seedData';
import { Realm, ShopItem, StudentProgressState } from './types';

interface StudentProfileViewProps {
  student: StudentProgressState;
  realms: Realm[];
  shopItems: ShopItem[];
  onSwitchAvatar: (avatarId: string) => void;
  onUpdateName: (nextName: string) => void;
  onOpenMyIsland?: () => void;
  onSwitchToTeacher?: () => void;
  cloudUserEmail?: string | null;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
}

export function StudentProfileView({
  student,
  realms,
  shopItems,
  onSwitchAvatar,
  onUpdateName,
  onOpenMyIsland,
  onSwitchToTeacher,
  cloudUserEmail,
  onGoogleSignIn,
  onGoogleSignOut,
}: StudentProfileViewProps) {
  const levelInfo = getLevelInfo(student.xp);
  const islandProsperity = getIslandProsperityInfo(student.personalIsland);
  const ownedAvatars = shopItems.filter(
    (item) =>
      item.category === 'Avatar' &&
      (student.ownedItemIds.includes(item.id) || item.priceCoins === 0)
  );
  const equippedRoom = shopItems.find((i) => i.id === student.equippedRoomId);
  const equippedOutfit = shopItems.find((i) => i.id === student.equippedOutfitId);
  const equippedAccessory = shopItems.find((i) => i.id === student.equippedAccessoryId);

  const avgScore =
    student.submissions.length > 0
      ? (
          student.submissions.reduce((sum, s) => sum + s.score10, 0) /
          student.submissions.length
        ).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#0F766E]">
            Hồ sơ Nhà Thám Hiểm · GDCD Lớp 7
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
            Hồ sơ cá nhân của {student.studentName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onGoogleSignIn && !cloudUserEmail && (
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#D4E1D9] text-xs font-bold text-[#123F3A] hover:bg-[#F3F8F5] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Cloud className="w-4 h-4 text-[#176B60]" />
              <span>Đồng bộ Google Cloud</span>
            </button>
          )}
          {cloudUserEmail && onGoogleSignOut && (
            <button
              type="button"
              onClick={onGoogleSignOut}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#D4E1D9] text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span className="max-w-[160px] truncate">{cloudUserEmail}</span>
            </button>
          )}
          {onSwitchToTeacher && (
            <button
              type="button"
              onClick={onSwitchToTeacher}
              className="px-3.5 py-2 rounded-xl bg-[#123F3A] hover:bg-[#176B60] text-[#FFE082] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Cổng Giáo viên</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Identity & Decorated Space Card */}
      <section
        className="rounded-3xl border-2 border-[#DFD2B8] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm"
        style={{
          background: equippedRoom
            ? `linear-gradient(135deg, ${equippedRoom.previewColor}, #FFFDF8)`
            : '#FFFDF8',
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1">
          <AvatarVisual
            avatarId={student.avatarId}
            outfitId={student.equippedOutfitId}
            accessoryId={student.equippedAccessoryId}
            size="xl"
          />
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={student.studentName}
                onChange={(e) => onUpdateName(e.target.value)}
                aria-label="Tên hiển thị học sinh"
                maxLength={80}
                className="font-display text-2xl font-extrabold text-[#123F3A] bg-transparent border-b border-dashed border-[#176B60]/40 focus:border-[#176B60] focus:outline-none max-w-xs"
              />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Lớp {student.className} · Cấp {levelInfo.current.level}:{' '}
              <strong className="text-[#176B60]">{levelInfo.current.title}</strong>
            </p>
            <p className="text-xs text-slate-600">
              Không gian: <strong>{equippedRoom?.name || 'Lều Trại Đồng Cỏ Xanh'}</strong> · Trang phục:{' '}
              <strong>{equippedOutfit?.name || 'Mặc định'}</strong>
              {equippedAccessory ? ` · Phụ kiện: ${equippedAccessory.name}` : ''}
            </p>

            {/* Level XP & City Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 max-w-xl">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#123F3A] mb-1">
                  <span>Tiến độ thăng cấp</span>
                  <span className="tabular-nums text-[#176B60]">{levelInfo.progressPercent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0CC]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#176B60] to-[#E9B44C]"
                    style={{ width: `${Math.max(6, levelInfo.progressPercent)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#123F3A] mb-1">
                  <span>Tiến độ Thành phố CIVORA</span>
                  <span className="tabular-nums text-[#176B60]">
                    {student.completedGateRealmIds.length}/{realms.length} khu vực
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE0CC]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#176B60] via-[#2B8A76] to-[#E9B44C]"
                    style={{
                      width: `${Math.max(
                        6,
                        realms.length > 0
                          ? Math.round((student.completedGateRealmIds.length / realms.length) * 100)
                          : 0
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Avatar Switcher */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-600">Đổi Avatar đã mở:</span>
              {ownedAvatars.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => onSwitchAvatar(av.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    student.avatarId === av.id
                      ? 'bg-[#123F3A] text-[#F4E9D4]'
                      : 'bg-white/95 border border-[#DFD2B8] text-[#123F3A] hover:bg-[#F4E9D4]'
                  }`}
                >
                  {av.name.split('·')[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
          <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E5D8BF] min-w-[130px]">
            <p className="text-xs text-slate-600 font-semibold">Tổng XP</p>
            <p className="font-mono text-xl font-extrabold text-[#176B60] tabular-nums mt-0.5">
              {student.xp}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E5D8BF] min-w-[130px]">
            <p className="text-xs text-slate-600 font-semibold">Tổng Xu</p>
            <p className="font-mono text-xl font-extrabold text-[#C4891C] tabular-nums mt-0.5">
              {student.coins}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E5D8BF] min-w-[130px]">
            <p className="text-xs text-slate-600 font-semibold">Điểm TB bài làm</p>
            <p className="font-mono text-xl font-extrabold text-[#123F3A] tabular-nums mt-0.5">
              {avgScore}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E5D8BF] min-w-[130px]">
            <p className="text-xs text-slate-600 font-semibold">Huy hiệu</p>
            <p className="font-mono text-xl font-extrabold text-[#B57B14] tabular-nums mt-0.5">
              {student.earnedBadgeIds.length}/{CIVORA_BADGES.length}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Personal 3D Island, Unlocked Realms & Badges */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl bg-gradient-to-br from-[#123F3A] to-[#176B60] text-white p-5 space-y-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFE082] inline-flex items-center gap-1">
                  <Palmtree className="w-3.5 h-3.5" />
                  <span>Đảo 3D cá nhân</span>
                </p>
                <h2 className="font-display text-lg font-extrabold mt-0.5">
                  {student.personalIsland.islandName}
                </h2>
                <p className="text-xs text-[#D7F0EE] mt-0.5">
                  Cấp {islandProsperity.level}: <strong className="text-[#FFE082]">{islandProsperity.title}</strong> ·{' '}
                  {student.personalIsland.placements.length}/12 ô đất đã xây
                </p>
              </div>
              <span className="rounded-xl bg-white/15 px-3 py-1.5 text-center shrink-0">
                <span className="block text-[10px] font-semibold text-[#D7F0EE]">Thịnh vượng</span>
                <span className="font-mono text-base font-black text-[#FFE082] tabular-nums">
                  {islandProsperity.totalProsperity}
                </span>
              </span>
            </div>
            {onOpenMyIsland && (
              <button
                type="button"
                onClick={onOpenMyIsland}
                className="w-full py-2.5 rounded-xl bg-[#E9B44C] hover:bg-[#F5C761] text-[#3E2007] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Palmtree className="w-4 h-4" />
                <span>Vào Đảo 3D của em</span>
              </button>
            )}
          </section>

          <section className="rounded-2xl bg-white border border-[#DCE5DF] p-5 space-y-4">
            <h2 className="font-display text-base font-extrabold text-[#0F2922] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#0F766E]" />
              <span>Các vùng đất đã mở khóa ({student.unlockedRealmIds.length}/{realms.length})</span>
            </h2>
            <div className="space-y-2">
              {realms
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((r) => {
                  const unlocked = !r.isLocked || student.unlockedRealmIds.includes(r.id);
                  const conquered = student.completedGateRealmIds.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-0 text-xs"
                    >
                      <span className="font-bold text-[#0F2922]">
                        {r.order}. {r.name}
                      </span>
                      <span
                        className={`font-bold ${
                          conquered
                            ? 'text-amber-700'
                            : unlocked
                              ? 'text-[#0F766E]'
                              : 'text-slate-400'
                        }`}
                      >
                        {conquered ? 'Đã chinh phục' : unlocked ? 'Đang mở khóa' : 'Chưa mở'}
                      </span>
                    </div>
                  );
                })}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-[#DCE5DF] p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#0F2922] inline-flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Huy hiệu & Thành tích nổi bật</span>
            </h2>
            {student.earnedBadgeIds.length === 0 ? (
              <p className="text-xs text-slate-500">
                Chinh phục Cổng Chinh Phục ở vùng đất đầu tiên để nhận huy hiệu đầu tay nhé!
              </p>
            ) : (
              <div className="space-y-2">
                {CIVORA_BADGES.filter((b) => student.earnedBadgeIds.includes(b.id)).map((b) => (
                  <div key={b.id} className="flex items-center gap-3 text-xs">
                    <span
                      className="w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: b.accent }}
                    >
                      <BadgeGlyph iconKey={b.iconKey} className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-bold text-[#0F2922]">{b.name}</p>
                      <p className="text-slate-500">{b.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Learning Results + Coin Transaction History */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl bg-white border border-[#DCE5DF] p-5 space-y-4">
            <h2 className="font-display text-base font-extrabold text-[#0F2922] inline-flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#0F766E]" />
              <span>Lịch sử làm bài & Kết quả học tập</span>
            </h2>
            {student.submissions.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Em chưa hoàn thành lượt trắc nghiệm nào. Hãy vào Bản đồ hoặc Nhiệm vụ để bắt đầu!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-2">Bài làm</th>
                      <th className="py-2 px-2 text-right">Đúng</th>
                      <th className="py-2 px-2 text-right">Điểm</th>
                      <th className="py-2 pl-2 text-right">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {student.submissions.slice(0, 12).map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-2.5 pr-2 font-bold text-[#0F2922]">
                          {sub.sourceTitle}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                          {sub.correctCount}/{sub.totalQuestions}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-extrabold text-[#0F766E] tabular-nums">
                          {sub.score10}/10
                        </td>
                        <td className="py-2.5 pl-2 text-right text-slate-500 tabular-nums">
                          {sub.durationSeconds}s · {sub.submittedAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-white border border-[#DCE5DF] p-5 space-y-4">
            <h2 className="font-display text-base font-extrabold text-[#0F2922] inline-flex items-center gap-2">
              <History className="w-4 h-4 text-amber-600" />
              <span>Lịch sử cộng / trừ Xu</span>
            </h2>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {student.coinHistory.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0F2922] truncate">{tx.reason}</p>
                    <p className="text-slate-500">{tx.date}</p>
                  </div>
                  <span
                    className={`font-mono font-extrabold whitespace-nowrap tabular-nums inline-flex items-center gap-1 ${
                      tx.amount >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {student.practicalSubmissions.length > 0 && (
            <section className="rounded-2xl bg-white border border-[#DCE5DF] p-5 space-y-3">
              <h2 className="font-display text-base font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0F766E]" />
                <span>Nhật ký phản hồi Nhiệm vụ thực tế</span>
              </h2>
              <div className="space-y-2.5">
                {student.practicalSubmissions.map((ps) => {
                  const r = realms.find((x) => x.id === ps.realmId);
                  return (
                    <div key={ps.realmId} className="p-3 rounded-xl bg-[#FAF8F2] text-xs space-y-1">
                      <p className="font-bold text-[#0F766E] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {r?.name || ps.realmId} · {ps.completedAt}
                      </p>
                      <p className="text-slate-700 leading-relaxed">{ps.reflection}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
