import {
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Check,
  Compass,
  Crown,
  Eye,
  Gamepad2,
  Gem,
  Gift,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Layers,
  Leaf,
  ListChecks,
  Lock,
  LogIn,
  LogOut,
  Music,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import oceanBackdropImg from '../assets/images/civora_ocean_backdrop_1794655120614.jpg';
import islandCitizenImg from '../assets/images/island_citizen_art_1794655833041.jpg';
import islandHeritageImg from '../assets/images/island_heritage_art_1794655831884.jpg';
import islandPersonalityImg from '../assets/images/island_personality_art_1794655121598.jpg';
import islandSharingImg from '../assets/images/island_sharing_art_1794655121788.jpg';
import {
  AppView,
  CompanionNote,
  GROWTH_STAGES,
  GradeLevel,
  IslandId,
  LEARNING_ISLANDS,
  getStageForPoints,
} from '../data/gdcdData';
import {
  ALL_CIVIC_SCENARIOS,
  ALL_QUIZ_QUESTIONS,
  getIslandZonesByGrade,
  matchesGradeText,
} from '../data/gdcdGrades789';
import { MascotAvatarSvg, SailboatSvg } from './IslandIllustrations';

export type MapThemeId = 'teal' | 'sunset' | 'classic';

interface ArchipelagoMapViewProps {
  totalScore: number;
  starsCount: number;
  crystals: number;
  completedZones: string[];
  completedScenarioIds: string[];
  checkedInToday: boolean;
  completedGameToday: boolean;
  completedLessonToday: boolean;
  equippedBoatId: string;
  equippedHat?: boolean;
  equippedGlasses?: boolean;
  energyCount: number;
  diaryCount: number;
  notes: CompanionNote[];
  isSignedIn: boolean;
  userDisplayName: string | null;
  userPhotoUrl?: string | null;
  joinedClassName?: string;
  roleMode: 'Học sinh' | 'Giáo viên';
  soundEnabled: boolean;
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  bonus15MinPoints?: number;
  certificatesCount?: number;
  onChangeGrade?: (grade: GradeLevel) => void;
  onToggleSound: () => void;
  onOpenGuideModal: () => void;
  onOpenView: (view: AppView) => void;
  onDailyCheckIn: () => void;
  onExchangeCrystals: () => void;
  onOpenLeaderboardModal: () => void;
  onOpenQuickQuizModal: () => void;
  onOpenAuthModal: () => void;
  onPreviewSampleCertificate?: () => void;
  onSignOut?: () => void;
  canSwitchToTeacherPortal?: boolean;
  onSwitchToTeacherPortal?: () => void;
  onUpdateDisplayName?: (nextName: string) => void;
  ambientMusicEnabled?: boolean;
  onToggleAmbientMusic?: () => void;
  tabGuardEnabled?: boolean;
  onToggleTabGuard?: () => void;
}

const ISLAND_ARTWORK: Record<IslandId, string> = {
  'dao-duc': islandPersonalityImg,
  'se-chia': islandSharingImg,
  'di-san': islandHeritageImg,
  'phap-luat': islandCitizenImg,
};

const ISLAND_VIEW_TARGET: Record<IslandId, AppView> = {
  'dao-duc': 'island-dao-duc',
  'se-chia': 'island-se-chia',
  'di-san': 'island-di-san',
  'phap-luat': 'island-phap-luat',
};

const ISLAND_SIGNATURE_TAGLINE: Record<IslandId, string> = {
  'dao-duc': 'Thử thách riêng: Gương soi Nhân cách & Vượt rào',
  'se-chia': 'Thử thách riêng: 3 Hũ Sẻ chia & Tổng đài 111–115',
  'di-san': 'Thử thách riêng: Giải mã Tục ngữ & Sử xanh',
  'phap-luat': 'Thử thách riêng: Phiên tòa Nhí & Điều luật',
};

export function ArchipelagoMapView({
  totalScore,
  starsCount,
  crystals,
  completedZones,
  completedScenarioIds,
  checkedInToday,
  completedGameToday,
  completedLessonToday,
  equippedBoatId,
  equippedHat = false,
  equippedGlasses = false,
  diaryCount,
  notes,
  isSignedIn,
  userDisplayName,
  userPhotoUrl,
  joinedClassName,
  roleMode,
  soundEnabled,
  selectedGrade = 6,
  lockedGrade = null,
  bonus15MinPoints = 0,
  certificatesCount = 0,
  onChangeGrade,
  onToggleSound,
  onOpenGuideModal,
  onOpenView,
  onDailyCheckIn,
  onExchangeCrystals,
  onOpenLeaderboardModal,
  onOpenQuickQuizModal,
  onOpenAuthModal,
  onPreviewSampleCertificate,
  onSignOut,
  canSwitchToTeacherPortal = false,
  onSwitchToTeacherPortal,
  onUpdateDisplayName,
  ambientMusicEnabled = false,
  onToggleAmbientMusic,
  tabGuardEnabled = true,
  onToggleTabGuard,
}: ArchipelagoMapViewProps) {
  const [bellOpen, setBellOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingStudentName, setEditingStudentName] = useState(false);
  const [studentNameDraft, setStudentNameDraft] = useState(userDisplayName || '');

  const handleSaveStudentName = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = studentNameDraft.trim();
    if (!cleaned || !onUpdateDisplayName) {
      setEditingStudentName(false);
      return;
    }
    onUpdateDisplayName(cleaned);
    setEditingStudentName(false);
  };

  const isGradeLocked = Boolean(lockedGrade);
  const activeGrade: GradeLevel = lockedGrade ?? selectedGrade;

  const visibleScopeZones = LEARNING_ISLANDS.flatMap((isl) =>
    getIslandZonesByGrade(isl.id, activeGrade)
  );
  const totalZonesCount = visibleScopeZones.length;
  const completedGradeZonesCount = visibleScopeZones.filter((z) =>
    completedZones.includes(z.id)
  ).length;
  const scopedScenarios = ALL_CIVIC_SCENARIOS.filter((s) =>
    matchesGradeText(s.grade, activeGrade)
  );
  const scopedScenarioIdSet = new Set(scopedScenarios.map((s) => s.id));
  const completedScopedScenariosCount = completedScenarioIds.filter((id) =>
    scopedScenarioIdSet.has(id)
  ).length;
  const scopedQuizQuestionsCount = ALL_QUIZ_QUESTIONS.filter((q) =>
    matchesGradeText(q.grade, activeGrade)
  ).length;
  const completedAllCount = completedGradeZonesCount + completedScopedScenariosCount;
  const totalTasksCount = totalZonesCount + scopedScenarios.length;
  const overallPercent = Math.min(
    100,
    Math.round((completedAllCount / Math.max(1, totalTasksCount)) * 100)
  );

  const stage = getStageForPoints(totalScore);
  const nextStage = GROWTH_STAGES.find((s) => s.level === stage.level + 1) ?? null;
  const stageSpan = nextStage ? Math.max(1, nextStage.minPoints - stage.minPoints) : 1;
  const stagePercent = nextStage
    ? Math.min(100, Math.round(((totalScore - stage.minPoints) / stageSpan) * 100))
    : 100;

  const boatAccent =
    equippedBoatId === 'w-boat-1'
      ? '#4ADE80'
      : equippedBoatId === 'w-boat-2'
        ? '#FB923C'
        : '#FACC15';

  // Achievement unlock checks
  const achActiveLearner = completedZones.length >= 3 || totalScore >= 100;
  const achGoodFriend = diaryCount >= 1 || completedScenarioIds.length >= 1;
  const achGreenCitizen =
    completedZones.some((id) => ['dd-khu-1', 'g7-b5', 'g7-b11', 'g8-b5', 'g9-b5'].includes(id)) ||
    totalScore >= 200;

  const sidebarItems: {
    id: string;
    label: string;
    icon: typeof Home;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Trang chủ',
      icon: Home,
      active: true,
      onClick: () => onOpenView('map'),
    },
    {
      id: 'games',
      label: 'Kho Trò chơi (10)',
      icon: Gamepad2,
      onClick: () => onOpenView('arcade'),
    },
    {
      id: 'lessons',
      label: 'Bài học & 10 Ải',
      icon: BookOpen,
      onClick: () => onOpenView('island-dao-duc'),
    },
    {
      id: 'missions',
      label: 'Tình huống GDCD',
      icon: ListChecks,
      onClick: () => onOpenView('scenarios'),
    },
    {
      id: 'ranking',
      label: 'Bảng xếp hạng',
      icon: Trophy,
      onClick: onOpenLeaderboardModal,
    },
  ];

  return (
    <div className="relative rounded-[28px] overflow-hidden border-[4px] border-[#8C5220] shadow-[0_24px_60px_-20px_rgba(15,41,34,0.45)] min-h-[760px]">
      {/* Illustrated Ocean World Backdrop */}
      <img
        src={oceanBackdropImg}
        alt="Thế giới đại dương CIVORA môn GDCD Khối 6–9"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-sky-900/10 via-sky-500/10 to-cyan-950/20 pointer-events-none"
        aria-hidden="true"
      />

      {/* World HUD Content Layer */}
      <div className="relative z-10 p-3 sm:p-5 lg:p-6 space-y-5">
        {/* TOP HUD BAR: Left Player Card | Center Emblem | Right Vertical HUD Column */}
        <header className="grid grid-cols-1 md:grid-cols-12 items-start gap-3 sm:gap-4">
          {/* Top-Left Player Card */}
          <div className="md:col-span-4 justify-self-center md:justify-self-start civora-wood-panel rounded-2xl px-3.5 py-2.5 flex items-center gap-3 w-full max-w-sm shadow-md">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-amber-50 to-amber-100 border-2 border-[#9C622D] overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
              {userPhotoUrl ? (
                <img
                  src={userPhotoUrl}
                  alt={userDisplayName || 'Ảnh đại diện'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <MascotAvatarSvg hasHat={equippedHat} hasGlasses={equippedGlasses} size={42} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              {editingStudentName && onUpdateDisplayName ? (
                <form onSubmit={handleSaveStudentName} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={studentNameDraft}
                    onChange={(e) => setStudentNameDraft(e.target.value)}
                    maxLength={60}
                    autoFocus
                    placeholder="Nhập họ tên học sinh..."
                    aria-label="Họ tên học sinh hiển thị"
                    className="min-w-0 flex-1 px-2 py-0.5 rounded-lg border-2 border-[#C58D53] bg-white text-xs font-bold text-[#4B280A] focus:outline-none focus:border-teal-700"
                  />
                  <button
                    type="submit"
                    className="p-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
                    aria-label="Lưu tên học sinh"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingStudentName(false)}
                    className="p-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-[#4B280A] shrink-0 cursor-pointer"
                    aria-label="Hủy sửa tên"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-extrabold text-sm sm:text-base text-[#4B280A] truncate">
                    {userDisplayName || 'Bạn nhỏ CIVORA'}
                  </span>
                  <Crown className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                  {onUpdateDisplayName && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudentNameDraft(userDisplayName || '');
                        setEditingStudentName(true);
                      }}
                      title="Đổi tên học sinh hiển thị"
                      aria-label="Đổi tên học sinh hiển thị"
                      className="p-1 rounded-lg hover:bg-amber-100 text-[#8C5220] transition-colors shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
              <p className="text-[11px] font-bold text-[#7A4B21] truncate mt-0.5">
                {joinedClassName ? `Lớp ${joinedClassName}` : `Lớp ${selectedGrade}`} · {stage.name}
              </p>

              <div className="mt-1 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 border border-[#9C622D] text-[11px] font-extrabold text-[#4B280A] tabular-nums shrink-0">
                  <Trophy className="w-3 h-3 text-[#78350F]" />
                  Lv.{stage.level}
                </span>
                <div className="flex-1 h-4 rounded-full bg-[#6E441E]/85 border border-[#4B280A] relative overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#84CC16] to-[#22C55E] transition-all duration-300"
                    style={{ width: `${stagePercent}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow tabular-nums">
                    {totalScore} / {nextStage ? nextStage.minPoints : 'MAX'}đ
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Top-Center CIVORA Emblem Banner */}
          <div className="md:col-span-4 flex flex-col items-center text-center select-none justify-self-center">
            <div className="relative inline-flex flex-col items-center">
              <div className="flex items-center gap-1.5 px-5 py-1.5 rounded-2xl bg-gradient-to-b from-[#FFE566] via-[#FFB72B] to-[#F57C00] border-[3px] border-[#78350F] shadow-[0_5px_0_#78350F]">
                <Compass className="w-6 h-6 text-[#FFFBEB] fill-[#0EA5E9] stroke-[#78350F] shrink-0" />
                <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-wider text-[#FFFDF5] drop-shadow-[0_2px_0_#78350F]">
                  CIVORA
                </span>
              </div>

              <div className="-mt-1.5 px-5 py-0.5 rounded-full bg-gradient-to-b from-[#F97316] to-[#DC2626] border-2 border-[#7C2D12] shadow-sm">
                <span className="font-display text-xs sm:text-sm font-bold text-white tracking-wide">
                  Thế giới GDCD
                </span>
              </div>
            </div>

            <div className="mt-1.5 px-4 py-1 rounded-xl bg-[#FFFDF7]/95 border-2 border-[#B5773C] shadow-sm max-w-md">
              <p className="text-[11px] sm:text-xs font-bold text-[#5C3412] leading-snug">
                Hành trình trở thành công dân trách nhiệm, nhân ái và bản lĩnh
              </p>
            </div>
          </div>

          {/* Top-Right Vertical HUD Column (Hàng dọc bên phải) */}
          <div className="md:col-span-4 relative flex flex-col items-end gap-2 justify-self-end shrink-0">
            {/* Row 1: Sao (Stars) + Quick Quiz */}
            <div className="civora-wood-panel rounded-full pl-3 pr-1.5 py-1 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
              <span className="font-mono text-xs sm:text-sm font-extrabold text-[#4B280A] tabular-nums whitespace-nowrap">
                {starsCount.toLocaleString('vi-VN')} Sao
              </span>
              <button
                type="button"
                onClick={onOpenQuickQuizModal}
                title="Làm đề nhanh GDCD để kiếm Sao"
                aria-label="Làm bài nhanh cộng Sao"
                className="w-6 h-6 rounded-full bg-gradient-to-b from-amber-400 to-orange-500 hover:brightness-105 border border-[#78350F] text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            </div>

            {/* Row 2: Kim cương (Diamonds self-earned -> 100 to exchange for Score) */}
            <div className="civora-wood-panel rounded-full pl-3 pr-1.5 py-1 flex items-center gap-2">
              <Gem className="w-4 h-4 text-purple-600 fill-purple-400 shrink-0" />
              <span className="font-mono text-xs sm:text-sm font-extrabold text-[#4B280A] tabular-nums whitespace-nowrap">
                {crystals}/100 Kim cương
              </span>
              {crystals >= 100 ? (
                <button
                  type="button"
                  onClick={onExchangeCrystals}
                  title="Đổi 100 Kim cương lấy +100 Điểm"
                  className="px-2.5 py-0.5 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-105 border border-emerald-950 text-[11px] font-extrabold text-white cursor-pointer whitespace-nowrap"
                >
                  Đổi điểm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenView('arcade')}
                  title="Tự kiếm Kim cương trong Kho 10 Trò chơi"
                  aria-label="Kiếm thêm Kim cương ở Kho Trò chơi"
                  className="w-6 h-6 rounded-full bg-gradient-to-b from-purple-500 to-indigo-600 hover:brightness-105 border border-indigo-950 text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                </button>
              )}
            </div>

            {/* Row 3: Quick Toggles (Nhạc nhẹ & Chuyển tab) + Admin Portal Switch + Bell + Settings + Sign out */}
            <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
              {onToggleAmbientMusic && (
                <button
                  type="button"
                  onClick={onToggleAmbientMusic}
                  title={ambientMusicEnabled ? 'Đang bật nhạc nhẹ · Bấm để tắt' : 'Bật nhạc nhẹ thư giãn khi học'}
                  aria-pressed={ambientMusicEnabled}
                  className={`h-9 px-2.5 sm:px-3 rounded-full border-2 shadow-sm inline-flex items-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    ambientMusicEnabled
                      ? 'bg-gradient-to-b from-emerald-500 to-teal-700 border-emerald-900 text-white'
                      : 'civora-wood-panel text-[#5C3412] hover:brightness-95'
                  }`}
                >
                  <Music className="w-3.5 h-3.5 shrink-0" />
                  <span>{ambientMusicEnabled ? 'Nhạc: Bật' : 'Nhạc nhẹ'}</span>
                </button>
              )}

              {onToggleTabGuard && (
                <button
                  type="button"
                  onClick={onToggleTabGuard}
                  title={
                    tabGuardEnabled
                      ? 'Cảnh báo khi chuyển tab đang BẬT · Bấm để tắt'
                      : 'Cảnh báo chuyển tab đang TẮT (chuyển tab tự do) · Bấm để bật'
                  }
                  aria-pressed={tabGuardEnabled}
                  className={`h-9 px-2.5 sm:px-3 rounded-full border-2 shadow-sm inline-flex items-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    tabGuardEnabled
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 border-[#78350F] text-white'
                      : 'civora-wood-panel text-[#5C3412] hover:brightness-95'
                  }`}
                >
                  {tabGuardEnabled ? (
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ShieldOff className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                  )}
                  <span>{tabGuardEnabled ? 'Chuyển tab: Chặn' : 'Chuyển tab: Tắt'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setBellOpen((o) => !o);
                }}
                aria-label="Nhận xét từ giáo viên dạy lớp"
                className="relative w-9 h-9 rounded-full civora-wood-panel flex items-center justify-center text-[#5C3412] hover:scale-105 transition-transform cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notes.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 border-2 border-white text-[9px] font-extrabold text-white flex items-center justify-center tabular-nums">
                    {notes.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  setSettingsOpen((o) => !o);
                }}
                aria-label="Cài đặt tài khoản và âm thanh"
                className="w-9 h-9 rounded-full civora-wood-panel flex items-center justify-center text-[#5C3412] hover:scale-105 transition-transform cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>

              {isSignedIn && onSignOut ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Đăng xuất / Đổi tài khoản"
                  className="h-9 px-3 rounded-full civora-wood-panel inline-flex items-center gap-1.5 text-xs font-bold text-[#7C2D12] hover:brightness-95 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Đăng xuất</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  title="Đăng nhập Google"
                  className="h-9 px-3.5 rounded-full bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-2 border-[#78350F] shadow-sm inline-flex items-center gap-1.5 text-xs font-extrabold text-white hover:brightness-105 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>Đăng nhập</span>
                </button>
              )}
            </div>

            {/* Notification Popover */}
            {bellOpen && (
              <div className="absolute top-12 right-0 z-40 w-80 civora-wood-panel rounded-2xl p-4 space-y-3 text-left">
                <div className="flex items-center justify-between border-b border-[#D8B48A] pb-2">
                  <p className="font-display text-sm font-bold text-[#4B280A]">
                    Nhận xét của Giáo viên lớp
                  </p>
                  <button
                    type="button"
                    onClick={() => setBellOpen(false)}
                    className="p-1 rounded-lg hover:bg-amber-100 cursor-pointer"
                    aria-label="Đóng thông báo"
                  >
                    <X className="w-4 h-4 text-[#5C3412]" />
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {notes.length === 0 ? (
                    <p className="p-3 rounded-xl bg-white/85 border border-[#DFC29D] text-xs text-[#7A4B21] text-center">
                      Chưa có nhận xét từ giáo viên dạy lớp được phân quyền.
                    </p>
                  ) : (
                    notes.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-xl bg-white/90 border border-[#DFC29D] text-xs"
                      >
                        <p className="font-bold text-[#4B280A]">
                          {n.author} <span className="font-normal text-[#8C5220]">· {n.date}</span>
                        </p>
                        <p className="text-[#5C3412] mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBellOpen(false);
                    onOpenView('harbor');
                  }}
                  className="w-full py-2 rounded-xl civora-nav-active text-xs font-bold text-[#4B280A] cursor-pointer"
                >
                  Xem Nhận xét & Nhật ký Việc tốt →
                </button>
              </div>
            )}

            {/* Settings Popover */}
            {settingsOpen && (
              <div className="absolute top-12 right-0 z-40 w-72 civora-wood-panel rounded-2xl p-4 space-y-2.5 text-left">
                <div className="flex items-center justify-between border-b border-[#D8B48A] pb-2">
                  <p className="font-display text-sm font-bold text-[#4B280A]">Cài đặt CIVORA</p>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="p-1 rounded-lg hover:bg-amber-100 cursor-pointer"
                    aria-label="Đóng cài đặt"
                  >
                    <X className="w-4 h-4 text-[#5C3412]" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleSound}
                  className="w-full px-3 py-2 rounded-xl civora-nav-pill text-xs font-bold text-[#4B280A] flex items-center justify-between cursor-pointer"
                >
                  <span>Âm thanh hiệu ứng</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    {soundEnabled ? 'Đang bật' : 'Đã tắt'}
                  </span>
                </button>

                {onToggleAmbientMusic && (
                  <button
                    type="button"
                    onClick={onToggleAmbientMusic}
                    className="w-full px-3 py-2 rounded-xl civora-nav-pill text-xs font-bold text-[#4B280A] flex items-center justify-between cursor-pointer"
                  >
                    <span>Nhạc nhẹ thư giãn</span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        ambientMusicEnabled ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      <Music className="w-4 h-4" />
                      {ambientMusicEnabled ? 'Đang bật' : 'Đang tắt'}
                    </span>
                  </button>
                )}

                {onToggleTabGuard && (
                  <button
                    type="button"
                    onClick={onToggleTabGuard}
                    className="w-full px-3 py-2 rounded-xl civora-nav-pill text-xs font-bold text-[#4B280A] flex items-center justify-between cursor-pointer"
                  >
                    <span>Cảnh báo chuyển tab</span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        tabGuardEnabled ? 'text-amber-700' : 'text-slate-500'
                      }`}
                    >
                      {tabGuardEnabled ? (
                        <ShieldCheck className="w-4 h-4" />
                      ) : (
                        <ShieldOff className="w-4 h-4" />
                      )}
                      {tabGuardEnabled ? 'Đang bật' : 'Đã tắt'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenGuideModal();
                  }}
                  className="w-full px-3 py-2 rounded-xl civora-nav-pill text-xs font-bold text-[#4B280A] flex items-center justify-between cursor-pointer"
                >
                  <span>Hướng dẫn chơi & học</span>
                  <HelpCircle className="w-4 h-4 text-amber-700" />
                </button>

                <div className="px-3 py-2 rounded-xl civora-nav-pill text-xs font-bold text-[#4B280A] flex items-center justify-between">
                  <span>Lớp học của em</span>
                  <span className="inline-flex items-center gap-1 text-teal-800">
                    <GraduationCap className="w-4 h-4" />
                    {joinedClassName ? `Lớp ${joinedClassName}` : `Lớp ${selectedGrade}`}
                  </span>
                </div>

                {canSwitchToTeacherPortal && onSwitchToTeacherPortal && (
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onSwitchToTeacherPortal();
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-xs font-bold text-[#0F2922] flex items-center justify-between cursor-pointer"
                  >
                    <span>Về Cổng Giáo viên (Admin)</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  </button>
                )}

                {isSignedIn && onSignOut ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onSignOut();
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-xs font-bold text-rose-800 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Đăng xuất</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onOpenAuthModal();
                    }}
                    className="w-full px-3 py-2 rounded-xl civora-nav-active text-xs font-bold text-[#4B280A] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Đăng nhập Google</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* MAIN 3-COLUMN ADVENTURE STAGE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          {/* LEFT WOODEN NAV RAIL */}
          <aside className="lg:col-span-2 civora-wood-rail rounded-3xl p-2.5 sm:p-3 space-y-2">
            <nav
              aria-label="Menu điều hướng CIVORA"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2"
            >
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      item.active
                        ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                        : 'civora-nav-pill text-[#5C3412]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.active ? 'text-white' : 'text-[#A05A1C]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Sub-shortcuts for Syllabus, Flashcards & Diary */}
            <div className="pt-2 border-t-2 border-[#D2A978] grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => onOpenView('syllabus')}
                className="px-2.5 py-2 rounded-xl bg-amber-50 hover:bg-white border border-[#C58D53] text-xs font-bold text-[#5C3412] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookMarked className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>{isGradeLocked ? `Mục lục Lớp ${activeGrade}` : 'Mục lục 4 khối'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenView('flashcards')}
                className="px-2.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-[#C58D53] text-xs font-bold text-[#5C3412] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Thẻ nhớ GDCD</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenView('harbor')}
                className="px-2.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-[#C58D53] text-xs font-bold text-[#5C3412] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <HeartHandshake className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>Nhật ký ({diaryCount})</span>
              </button>
            </div>
          </aside>

          {/* CENTER 4 ILLUSTRATED FLOATING ISLANDS + CENTER COMPASS ROSE + SAILBOAT */}
          <section
            aria-label="4 Đảo Tri thức GDCD"
            className="lg:col-span-7 relative flex flex-col items-center justify-between space-y-4"
          >
            {/* Single-Grade Selector Bar ("Khối nào chọn khối đó") */}
            <div className="civora-wood-panel rounded-2xl px-3 py-2 w-full flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 whitespace-nowrap">
                <GraduationCap className="w-4 h-4 text-[#99531A]" />
                {`Lộ trình GDCD Lớp ${activeGrade}:`}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {isGradeLocked ? (
                  <span className="px-3 py-1 rounded-xl civora-nav-active text-xs font-extrabold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <Lock className="w-3 h-3" />
                    <span>Khối Lớp {activeGrade} ({totalZonesCount} bài)</span>
                  </span>
                ) : (
                  <>
                    {onChangeGrade &&
                      ([6, 7, 8, 9] as GradeLevel[]).map((g) => {
                        const active = activeGrade === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => onChangeGrade(g)}
                            className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                              active
                                ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                                : 'bg-white/85 hover:bg-white border border-[#C58D53] text-[#5C3412]'
                            }`}
                          >
                            Lớp {g}
                          </button>
                        );
                      })}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onOpenView('syllabus')}
                  className="px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 border border-[#B5773C] text-[11px] font-extrabold text-[#4B280A] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookMarked className="w-3 h-3" />
                  <span>Mục lục Lớp {activeGrade} →</span>
                </button>
              </div>
            </div>

            {/* Sea Route Dashed SVG + Center Compass Overlay (desktop visual anchor) */}
            <div className="relative w-full">
              <svg
                viewBox="0 0 600 420"
                className="hidden md:block absolute inset-0 w-full h-full pointer-events-none opacity-85"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M160 140 Q300 185 440 140"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                />
                <path
                  d="M160 285 Q300 235 440 285"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                />
                <path
                  d="M210 155 Q300 210 390 270"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                />
                <path
                  d="M390 155 Q300 210 210 270"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                />
              </svg>

              {/* Golden Center Compass Rose */}
              <div
                className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                aria-hidden="true"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#FBBF24] to-[#D97706] border-[3px] border-[#78350F] shadow-[0_6px_16px_rgba(10,35,66,0.45)] flex items-center justify-center">
                  <Compass className="w-9 h-9 text-[#FFFBEB] stroke-[#78350F]" />
                </div>
              </div>

              {/* 4 Islands Grid */}
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {LEARNING_ISLANDS.map((island) => {
                  const gradeZones = getIslandZonesByGrade(
                    island.id,
                    activeGrade
                  );
                  const doneInIsland = gradeZones.filter((z) =>
                    completedZones.includes(z.id)
                  ).length;
                  const targetView = ISLAND_VIEW_TARGET[island.id];
                  const artUrl = ISLAND_ARTWORK[island.id];

                  return (
                    <button
                      key={island.id}
                      type="button"
                      onClick={() => onOpenView(targetView)}
                      className="civora-island-card group rounded-3xl p-3 text-center flex flex-col items-center cursor-pointer"
                    >
                      {/* Island Artwork Viewport */}
                      <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border-2 border-[#C58D53] bg-sky-100">
                        <img
                          src={artUrl}
                          alt={island.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
                        />
                        <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#FFFDF7]/95 border border-[#8C5220] text-[11px] font-extrabold text-[#5C3412] shadow-sm tabular-nums">
                          {doneInIsland}/{gradeZones.length} bài
                        </span>
                      </div>

                      {/* Parchment Nameplate */}
                      <div className="mt-2.5 px-2 space-y-1 w-full">
                        <h2 className="font-display text-lg font-extrabold text-[#4B280A] leading-tight">
                          {island.name}
                        </h2>
                        <p className="text-[11px] font-bold text-[#99531A] leading-snug">
                          {ISLAND_SIGNATURE_TAGLINE[island.id]}
                        </p>

                        {/* Bài Badges */}
                        <div className="pt-1.5 flex items-center justify-center gap-1 flex-wrap">
                          {gradeZones.map((zone, idx) => {
                            const done = completedZones.includes(zone.id);
                            return (
                              <span
                                key={zone.id}
                                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-bold border tabular-nums ${
                                  done
                                    ? 'bg-emerald-500 text-white border-emerald-700'
                                    : 'bg-amber-50 text-[#7A4B21] border-[#D6A876]'
                                }`}
                              >
                                {zone.title.match(/^Bài \d+/)?.[0] ?? `Bài ${idx + 1}`}
                                {done ? ' ✓' : ''}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Explorer Sailboat + Quick Level Practice Strip */}
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenView('wardrobe')}
                className="group inline-flex items-center gap-2.5 px-4 py-1.5 rounded-2xl civora-wood-panel hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <SailboatSvg boatAccent={boatAccent} />
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <p className="font-display text-xs font-extrabold text-[#4B280A]">
                      Thuyền Thám Hiểm GDCD
                    </p>
                    {bonus15MinPoints > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 border border-emerald-400 text-[10px] font-extrabold text-emerald-900 tabular-nums">
                        +{bonus15MinPoints}đ 15p · {certificatesCount} CN
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold text-[#7A4B21]">
                    Mở Tủ đồ &amp; Đổi Kim cương lấy Giấy chứng nhận (+1đ 15p) →
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenQuickQuizModal}
                className="px-4 py-2.5 rounded-2xl civora-nav-active text-xs sm:text-sm font-extrabold text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Star className="w-4 h-4 fill-white text-white" />
                <span>Luyện nhanh 5 cấp độ ({scopedQuizQuestionsCount} câu)</span>
              </button>
            </div>
          </section>

          {/* RIGHT PARCHMENT HUD PANELS */}
          <aside className="lg:col-span-3 space-y-4">
            {/* 0. Đổi 100 Kim cương -> Điểm */}
            <div className="civora-wood-panel rounded-3xl p-3.5 space-y-2.5">
              <div className="civora-wood-header rounded-2xl px-3 py-2 flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <Gem className="w-4 h-4 text-purple-200 shrink-0" />
                  <h2 className="font-display text-sm font-extrabold">Kho Kim cương</h2>
                </div>
                <span className="font-mono text-xs font-extrabold text-amber-200 tabular-nums">
                  {crystals}/100
                </span>
              </div>

              <div className="h-3.5 w-full rounded-full bg-[#EAD6B3] border border-[#9C622D] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, crystals)}%` }}
                />
              </div>

              <p className="text-[11px] font-semibold text-[#5C3412] leading-snug">
                Vượt mỗi ải được +1 Sao. Kim cương tự kiếm qua 10 Trò chơi — đủ <strong>100</strong> sẽ đổi <strong>+100 Điểm</strong>, xuất <strong>Giấy chứng nhận theo cấp</strong> &amp; <strong>+1đ 15 phút</strong>!
              </p>

              {crystals >= 100 ? (
                <button
                  type="button"
                  onClick={onExchangeCrystals}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-105 border-2 border-emerald-950 text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Đổi 100 💎 → Giấy chứng nhận (+1đ 15p)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenView('arcade')}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-amber-50 border border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-purple-600" />
                  <span>Cần thêm {100 - crystals} Kim cương (Chơi game)</span>
                </button>
              )}

              {onPreviewSampleCertificate && (
                <button
                  type="button"
                  onClick={onPreviewSampleCertificate}
                  className="w-full py-1.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-[#C58D53] text-[11px] font-extrabold text-[#5C3412] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-700" />
                  <span>Xem mẫu Giấy chứng nhận (+1đ 15p)</span>
                </button>
              )}
            </div>

            {/* 1. Nhiệm vụ hôm nay */}
            <div className="civora-wood-panel rounded-3xl p-3.5 space-y-2.5">
              <div className="civora-wood-header rounded-2xl px-3 py-2 flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-amber-200 shrink-0" />
                  <h2 className="font-display text-sm font-extrabold">Nhiệm vụ hôm nay</h2>
                </div>
                <Gift className="w-4 h-4 text-amber-200 shrink-0" />
              </div>

              <div className="space-y-2">
                {/* Task 1: Check-in */}
                <button
                  type="button"
                  onClick={onDailyCheckIn}
                  disabled={checkedInToday}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-colors ${
                    checkedInToday
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950 cursor-default'
                      : 'bg-white hover:bg-amber-50 border-[#D8B48A] text-[#4B280A] cursor-pointer'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        checkedInToday
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : 'bg-white border-[#9C622D]'
                      }`}
                    >
                      {checkedInToday && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">
                      {checkedInToday ? 'Điểm danh CIVORA' : 'Điểm danh hôm nay'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-amber-600 shrink-0 tabular-nums">
                    +1 <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  </span>
                </button>

                {/* Task 2: Complete 1 game */}
                <button
                  type="button"
                  onClick={() => onOpenView('arcade')}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer ${
                    completedGameToday
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-white hover:bg-amber-50 border-[#D8B48A] text-[#4B280A]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        completedGameToday
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : 'bg-white border-[#9C622D]'
                      }`}
                    >
                      {completedGameToday && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">Hoàn thành 1 trò chơi</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-purple-700 shrink-0 tabular-nums">
                    +💎 &amp; ★
                  </span>
                </button>

                {/* Task 3: Study 1 lesson */}
                <button
                  type="button"
                  onClick={onOpenQuickQuizModal}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer ${
                    completedLessonToday
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-white hover:bg-amber-50 border-[#D8B48A] text-[#4B280A]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        completedLessonToday
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : 'bg-white border-[#9C622D]'
                      }`}
                    >
                      {completedLessonToday && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">Học 1 bài / vượt ải</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-amber-600 shrink-0 tabular-nums">
                    +1 <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  </span>
                </button>
              </div>
            </div>

            {/* 2. Thành tích */}
            <div className="civora-wood-panel rounded-3xl p-3.5 space-y-3">
              <div className="civora-wood-header rounded-2xl px-3 py-2 flex items-center gap-2 text-white">
                <Trophy className="w-4 h-4 text-amber-200 shrink-0" />
                <h2 className="font-display text-sm font-extrabold">Thành tích</h2>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <button
                  type="button"
                  onClick={() => onOpenView('scenarios')}
                  className="p-2 rounded-2xl bg-white/85 hover:bg-white border border-[#DFC29D] flex flex-col items-center gap-1.5 cursor-pointer"
                  title={
                    achActiveLearner
                      ? 'Đã mở khóa: Người học tích cực'
                      : 'Hoàn thành 3 bài hoặc đạt 100 điểm để mở khóa'
                  }
                >
                  <span
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center ${
                      achActiveLearner
                        ? 'bg-amber-300 border-amber-600 text-amber-900'
                        : 'bg-slate-100 border-slate-300 text-slate-400'
                    }`}
                  >
                    <Award className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[#4B280A] leading-tight">
                    Người học tích cực
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenView('harbor')}
                  className="p-2 rounded-2xl bg-white/85 hover:bg-white border border-[#DFC29D] flex flex-col items-center gap-1.5 cursor-pointer"
                  title={
                    achGoodFriend
                      ? 'Đã mở khóa: Bạn tốt của lớp'
                      : 'Ghi ít nhất 1 việc tốt hoặc giải 1 tình huống'
                  }
                >
                  <span
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center ${
                      achGoodFriend
                        ? 'bg-rose-200 border-rose-500 text-rose-700'
                        : 'bg-slate-100 border-slate-300 text-slate-400'
                    }`}
                  >
                    <HeartHandshake className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[#4B280A] leading-tight">
                    Bạn tốt của lớp
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenView('island-di-san')}
                  className="p-2 rounded-2xl bg-white/85 hover:bg-white border border-[#DFC29D] flex flex-col items-center gap-1.5 cursor-pointer"
                  title={
                    achGreenCitizen
                      ? 'Đã mở khóa: Công dân xanh'
                      : 'Hoàn thành 1 bài ở Đảo Di sản hoặc đạt 200 điểm'
                  }
                >
                  <span
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center ${
                      achGreenCitizen
                        ? 'bg-emerald-300 border-emerald-600 text-emerald-900'
                        : 'bg-slate-100 border-slate-300 text-slate-400'
                    }`}
                  >
                    <Leaf className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[#4B280A] leading-tight">
                    Công dân xanh
                  </span>
                </button>
              </div>
            </div>

            {/* 3. Tiến trình khám phá */}
            <div className="civora-wood-panel rounded-3xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#99531A] shrink-0" />
                  <h2 className="font-display text-sm font-extrabold text-[#4B280A]">
                    Tiến trình khám phá
                  </h2>
                </div>
                <span className="font-mono text-sm font-extrabold text-[#4B280A] tabular-nums">
                  {overallPercent}%
                </span>
              </div>

              <div className="h-4 w-full rounded-full bg-[#EAD6B3] border-2 border-[#9C622D] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#84CC16] to-[#16A34A] transition-all duration-300"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>

              <p className="text-[11px] font-semibold text-[#7A4B21] tabular-nums">
                Đã chinh phục {completedAllCount}/{totalTasksCount} bài &amp; tình huống (Lớp {activeGrade})
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
