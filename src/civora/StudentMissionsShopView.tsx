import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Coins,
  Flame,
  Palmtree,
  Play,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AvatarVisual } from './AvatarVisual';
import {
  Assignment,
  LessonContent,
  Realm,
  ShopCategory,
  ShopItem,
  StudentProgressState,
} from './types';

interface StudentMissionsShopViewProps {
  mode?: 'missions' | 'shop';
  student: StudentProgressState;
  realms: Realm[];
  lessons: LessonContent[];
  assignments: Assignment[];
  shopItems: ShopItem[];
  onDailyCheckIn: () => void;
  onOpenRealm: (realmId: string) => void;
  onOpenMyIsland?: () => void;
  onStartAssignment: (assignment: Assignment) => void;
  onBuyOrEquipItem: (item: ShopItem) => void;
}

const SHOP_CATEGORIES: ('Tất cả' | ShopCategory)[] = [
  'Tất cả',
  'Công trình Đảo 3D',
  'Trang phục',
  'Phụ kiện',
  'Avatar',
  'Không gian cá nhân',
];

export function StudentMissionsShopView({
  mode = 'missions',
  student,
  realms,
  lessons,
  assignments,
  shopItems,
  onDailyCheckIn,
  onOpenRealm,
  onOpenMyIsland,
  onStartAssignment,
  onBuyOrEquipItem,
}: StudentMissionsShopViewProps) {
  const [subTab, setSubTab] = useState<'missions' | 'shop'>(mode);
  const [shopFilter, setShopFilter] = useState<'Tất cả' | ShopCategory>('Tất cả');

  useEffect(() => {
    setSubTab(mode);
  }, [mode]);

  const todayStr = new Date().toLocaleDateString('vi-VN');
  const checkedInToday = student.dailyCheckInDate === todayStr;

  const classAssignments = assignments.filter(
    (a) => a.classId === student.classId || a.classId === 'all'
  );

  const visibleShopItems = shopItems.filter(
    (item) => shopFilter === 'Tất cả' || item.category === shopFilter
  );

  const isEquipped = (item: ShopItem) => {
    if (item.category === 'Avatar') return student.avatarId === item.id;
    if (item.category === 'Trang phục') return student.equippedOutfitId === item.id;
    if (item.category === 'Phụ kiện') return student.equippedAccessoryId === item.id;
    if (item.category === 'Không gian cá nhân') return student.equippedRoomId === item.id;
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Header + Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#0F766E]">
            {subTab === 'missions'
              ? 'Hệ thống Nhiệm vụ & Đề luyện tập GDCD 7'
              : 'Cửa hàng vật phẩm & Công trình xây Đảo 3D CIVORA'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
            {subTab === 'missions' ? 'Nhiệm vụ & Đề giáo viên giao' : 'Cửa hàng CIVORA'}
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF3C7] border border-amber-300 text-sm font-extrabold text-[#78350F] tabular-nums">
            <Coins className="w-4 h-4 text-amber-600" />
            <span>{student.coins} Xu</span>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#EEF5F1] border border-[#D4E4DC]">
            <button
              type="button"
              onClick={() => setSubTab('missions')}
              className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                subTab === 'missions'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0F2922]'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Nhiệm vụ ({classAssignments.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('shop')}
              className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                subTab === 'shop'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0F2922]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cửa hàng</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'missions' ? (
        <div className="space-y-6">
          {/* Teacher Assigned Missions (from Chọn bài đã dạy) */}
          <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#0F766E]" />
                <span>Bài luyện tập & Nhiệm vụ Giáo viên giao</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                Lớp {student.className}
              </span>
            </div>

            {classAssignments.length === 0 ? (
              <p className="text-sm text-slate-600 py-4">
                Giáo viên chưa giao thêm nhiệm vụ mới cho lớp {student.className}. Em hãy tiếp tục chinh phục 7 vùng đất trên bản đồ nhé!
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {classAssignments.map((asg) => {
                  const attempts = student.submissions.filter(
                    (s) => s.sourceType === 'assignment' && s.sourceId === asg.id
                  );
                  const bestScore =
                    attempts.length > 0
                      ? Math.max(...attempts.map((a) => a.score10))
                      : null;
                  const outOfAttempts = attempts.length >= asg.maxAttempts;
                  const taughtNames = asg.taughtLessonIds
                    .map((lid) => lessons.find((l) => l.id === lid)?.topic)
                    .filter(Boolean);

                  return (
                    <div
                      key={asg.id}
                      className="p-5 rounded-2xl bg-[#F4FBF8] border border-[#C6DFD4] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <h3 className="font-display text-base font-extrabold text-[#0F2922] leading-snug">
                          {asg.title}
                        </h3>
                        <p className="text-xs text-slate-600">
                          Phạm vi bài đã dạy:{' '}
                          <strong className="text-[#0F766E]">
                            {taughtNames.join(', ') || 'GDCD Lớp 7'}
                          </strong>
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
                          <span>{asg.questionIds.length} câu hỏi</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {asg.timeLimitMinutes} phút
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Hạn: {asg.dueDate}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#D6EAE1]">
                        <div className="text-xs space-y-0.5 tabular-nums">
                          <p className="font-extrabold text-amber-700">
                            +{asg.rewardCoins} Xu · +{asg.rewardXp} XP
                          </p>
                          <p className="text-slate-500">
                            Lượt làm: {attempts.length}/{asg.maxAttempts}
                            {bestScore !== null ? ` · Cao nhất ${bestScore}/10` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={outOfAttempts}
                          onClick={() => onStartAssignment(asg)}
                          className="game-btn px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>
                            {outOfAttempts
                              ? 'Đã hết lượt'
                              : attempts.length > 0
                                ? 'Làm lại cải thiện'
                                : 'Bắt đầu làm bài'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Daily & Journey Quests */}
          <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" />
              <span>Nhiệm vụ hành trình & Hằng ngày</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#E7E0CC] flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0F2922]">Điểm danh hằng ngày</p>
                  <p className="text-xs text-slate-600 mt-0.5">+25 Xu · +20 XP mỗi ngày đăng nhập</p>
                </div>
                {checkedInToday ? (
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4" /> Hoàn thành
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onDailyCheckIn}
                    className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                  >
                    Nhận +25 Xu
                  </button>
                )}
              </div>

              {realms
                .filter((r) => student.unlockedRealmIds.includes(r.id))
                .slice(0, 3)
                .map((realm) => {
                  const done = student.completedPracticalRealmIds.includes(realm.id);
                  return (
                    <div
                      key={realm.id}
                      className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#E7E0CC] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F2922] truncate">
                          Thực hành: {realm.practicalMission.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                          {realm.name} · +{realm.practicalMission.rewardCoins} Xu · +
                          {realm.practicalMission.rewardXp} XP
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenRealm(realm.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                          done
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-white border border-[#CBD9D1] text-[#0F766E] hover:bg-emerald-50'
                        }`}
                      >
                        {done ? 'Xem lại' : 'Thực hiện'}
                      </button>
                    </div>
                  );
                })}
            </div>
          </section>
        </div>
      ) : (
        /* SHOP VIEW */
        <div className="space-y-6">
          {/* Avatar Live Dressing Preview */}
          <div className="rounded-3xl bg-gradient-to-r from-[#0F3D35] to-[#0F766E] text-white p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <AvatarVisual
                avatarId={student.avatarId}
                outfitId={student.equippedOutfitId}
                accessoryId={student.equippedAccessoryId}
                size="lg"
              />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-300">
                  Nhân vật & Không gian cá nhân của em
                </p>
                <h2 className="font-display text-xl font-extrabold">{student.studentName}</h2>
                <p className="text-xs text-emerald-100">
                  Đã sở hữu {student.ownedItemIds.length}/{shopItems.length} vật phẩm · Chọn mua bằng Xu tích lũy từ học tập!
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setShopFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    shopFilter === cat
                      ? 'bg-amber-400 text-[#4B280A]'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleShopItems.map((item) => {
              const isIslandBuilding = item.category === 'Công trình Đảo 3D';
              const owned = student.ownedItemIds.includes(item.id) || item.priceCoins === 0;
              const equipped = isEquipped(item);
              const canAfford = student.coins >= item.priceCoins;
              const placedCount = isIslandBuilding && item.islandBuildingId
                ? student.personalIsland.placements.filter((p) => p.buildingId === item.islandBuildingId).length
                : 0;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#DCE5DF] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div
                      className="h-28 rounded-xl border border-black/5 flex items-center justify-center relative overflow-hidden"
                      style={{
                        background: `linear-gradient(135deg, ${item.previewColor}, ${item.previewAccent})`,
                      }}
                    >
                      {item.category === 'Avatar' ? (
                        <AvatarVisual avatarId={item.id} size="lg" />
                      ) : isIslandBuilding ? (
                        <div className="flex flex-col items-center gap-1 text-white drop-shadow-xs">
                          <Palmtree className="w-10 h-10" />
                          <span className="text-[11px] font-black tracking-wide uppercase bg-black/20 px-2.5 py-0.5 rounded-full">
                            {placedCount > 0 ? `Đã xây (${placedCount}) trên Đảo` : 'Công trình Đảo 3D'}
                          </span>
                        </div>
                      ) : (
                        <Sparkles className="w-10 h-10 text-white drop-shadow-xs" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-500">
                        {item.category} · {item.badgeLabel}
                      </p>
                      <h3 className="font-display text-base font-extrabold text-[#0F2922]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <span className="text-sm font-extrabold text-amber-700 inline-flex items-center gap-1 tabular-nums">
                      <Coins className="w-4 h-4 text-amber-500" />
                      {item.priceCoins === 0 ? 'Miễn phí' : `${item.priceCoins} Xu`}
                    </span>

                    {isIslandBuilding && owned ? (
                      <button
                        type="button"
                        onClick={() => onOpenMyIsland?.()}
                        className="px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors bg-[#176B60] hover:bg-[#12544B] text-white inline-flex items-center gap-1.5"
                      >
                        <Palmtree className="w-3.5 h-3.5 text-[#FFE082]" />
                        <span>Xây trên Đảo 3D</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!owned && !canAfford}
                        onClick={() => onBuyOrEquipItem(item)}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                          equipped
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : owned
                              ? 'bg-[#0F766E] hover:bg-[#0D625B] text-white'
                              : canAfford
                                ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {equipped
                          ? 'Đang trang bị'
                          : owned
                            ? 'Trang bị ngay'
                            : canAfford
                              ? isIslandBuilding
                                ? 'Mở khóa bằng Xu'
                                : 'Mua bằng Xu'
                              : 'Chưa đủ Xu'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
