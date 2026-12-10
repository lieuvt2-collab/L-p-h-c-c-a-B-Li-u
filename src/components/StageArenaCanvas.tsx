import { ArrowLeft, CalendarDays, CheckCircle2, Lock, Star, Swords } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IslandZone } from '../data/gdcdData';

export type StageStepKey =
  | 'learn'
  | 'flip'
  | 'obstacle'
  | 'practice'
  | 'true-false'
  | 'pair-connect'
  | 'sentence-build'
  | 'spot-actions'
  | 'moral-mirror'
  | 'budget-jar'
  | 'hotline-dispatch'
  | 'heritage-proverb'
  | 'civic-court'
  | 'boss';

export interface StageMilestoneConfig {
  key: StageStepKey;
  left: string;
  top: string;
  label: string;
  modalTitle: string;
  week?: 1 | 2;
  icon: typeof Swords;
}

interface StageArenaCanvasProps {
  variant: 0 | 1 | 2 | 3;
  islandName: string;
  zone: IslandZone;
  blueprintBadge: string;
  milestones: StageMilestoneConfig[];
  clearedSteps: StageStepKey[];
  isCompleted: boolean;
  nextStepKey: StageStepKey;
  percent: number;
  stars: number;
  onBackToMap: () => void;
  onOpenMatrix: () => void;
  onSelectStep: (stepKey: StageStepKey) => void;
}

// 10-stage coordinates (Tuần 1: Ải 1–5, Tuần 2: Ải 6–10) for each of the 4 visual layouts
const MEADOW_TEN_COORDS: { left: string; top: string }[] = [
  { left: '13%', top: '24%' }, // Ải 1 (Tuần 1)
  { left: '31%', top: '24%' }, // Ải 2
  { left: '50%', top: '24%' }, // Ải 3
  { left: '69%', top: '24%' }, // Ải 4
  { left: '87%', top: '24%' }, // Ải 5
  { left: '87%', top: '74%' }, // Ải 6 (Tuần 2)
  { left: '69%', top: '74%' }, // Ải 7
  { left: '50%', top: '74%' }, // Ải 8
  { left: '31%', top: '74%' }, // Ải 9
  { left: '13%', top: '74%' }, // Ải 10 (Boss)
];

const MOUNTAIN_ZIGZAG_TEN_COORDS: { left: string; top: string }[] = [
  { left: '87%', top: '80%' }, // Ải 1 (Tuần 1 - Chân núi phải -> trái)
  { left: '68%', top: '72%' }, // Ải 2
  { left: '50%', top: '81%' }, // Ải 3
  { left: '31%', top: '70%' }, // Ải 4
  { left: '13%', top: '62%' }, // Ải 5
  { left: '14%', top: '36%' }, // Ải 6 (Tuần 2 - Leo lên đỉnh phải)
  { left: '32%', top: '25%' }, // Ải 7
  { left: '50%', top: '34%' }, // Ải 8
  { left: '69%', top: '23%' }, // Ải 9
  { left: '87%', top: '16%' }, // Ải 10 (Đỉnh Rương)
];

const OCEAN_HOPPING_TEN_COORDS: { left: string; top: string }[] = [
  { left: '13%', top: '28%' }, // Ải 1 (Tuần 1)
  { left: '31%', top: '19%' }, // Ải 2
  { left: '50%', top: '29%' }, // Ải 3
  { left: '69%', top: '19%' }, // Ải 4
  { left: '87%', top: '28%' }, // Ải 5
  { left: '87%', top: '72%' }, // Ải 6 (Tuần 2)
  { left: '69%', top: '81%' }, // Ải 7
  { left: '50%', top: '71%' }, // Ải 8
  { left: '31%', top: '81%' }, // Ải 9
  { left: '13%', top: '72%' }, // Ải 10
];

const CITADEL_RING_TEN_COORDS: { left: string; top: string }[] = [
  { left: '15%', top: '21%' }, // Ải 1 (Tuần 1 - Vòng tường thành trên)
  { left: '38%', top: '18%' }, // Ải 2
  { left: '62%', top: '18%' }, // Ải 3
  { left: '85%', top: '21%' }, // Ải 4
  { left: '87%', top: '50%' }, // Ải 5
  { left: '84%', top: '80%' }, // Ải 6 (Tuần 2 - Vòng dưới về Trung tâm)
  { left: '61%', top: '82%' }, // Ải 7
  { left: '38%', top: '82%' }, // Ải 8
  { left: '15%', top: '78%' }, // Ải 9
  { left: '50%', top: '50%' }, // Ải 10 (Rương Hoàng gia Trung tâm)
];

const VARIANT_META: Record<
  0 | 1 | 2 | 3,
  {
    frameBorder: string;
    frameBg: string;
    frameShadow: string;
    tabActiveClass: string;
    tabAccentIcon: string;
    kickerText: string;
    arenaBg: string;
    footerHint: string;
  }
> = {
  0: {
    frameBorder: 'border-[#60A5FA]',
    frameBg: 'bg-white',
    frameShadow: 'shadow-[0_18px_42px_-18px_rgba(37,99,235,0.28)]',
    tabActiveClass: 'border-[#EAB308] bg-gradient-to-b from-[#FEF08A] to-[#FACC15] text-[#4B280A]',
    tabAccentIcon: 'text-[#0284C7]',
    kickerText: 'text-[#0284C7]',
    arenaBg: 'bg-gradient-to-b from-sky-50/70 via-white to-emerald-50/60 border border-sky-200/80',
    footerHint: 'Thung lũng Lâu đài (10 ải · 2 tuần): Tuần 1 (Ải 1–5) → Tuần 2 (Ải 6–10)',
  },
  1: {
    frameBorder: 'border-[#FB923C]',
    frameBg: 'bg-[#FFFBF5]',
    frameShadow: 'shadow-[0_18px_42px_-18px_rgba(234,88,12,0.26)]',
    tabActiveClass: 'border-[#EA580C] bg-gradient-to-b from-[#FED7AA] to-[#FB923C] text-[#431407]',
    tabAccentIcon: 'text-[#9A3412]',
    kickerText: 'text-[#C2410C]',
    arenaBg: 'bg-gradient-to-t from-orange-100/75 via-amber-50/70 to-sky-100/60 border border-orange-200',
    footerHint: 'Hành trình Leo Núi (10 ải · 2 tuần): Chân núi Tuần 1 → Đỉnh Rương Tuần 2',
  },
  2: {
    frameBorder: 'border-[#06B6D4]',
    frameBg: 'bg-[#F8FEFF]',
    frameShadow: 'shadow-[0_18px_42px_-18px_rgba(8,145,178,0.26)]',
    tabActiveClass: 'border-[#0891B2] bg-gradient-to-b from-[#A5F3FC] to-[#22D3EE] text-[#083344]',
    tabAccentIcon: 'text-[#0E7490]',
    kickerText: 'text-[#0E7490]',
    arenaBg: 'bg-gradient-to-b from-cyan-100/80 via-sky-100/70 to-teal-100/80 border border-cyan-300/80',
    footerHint: 'Hải trình San Hô (10 ải · 2 tuần): 5 đảo Tuần 1 → 5 đảo Tuần 2 về đích',
  },
  3: {
    frameBorder: 'border-[#10B981]',
    frameBg: 'bg-[#F8FDFB]',
    frameShadow: 'shadow-[0_18px_42px_-18px_rgba(5,150,105,0.26)]',
    tabActiveClass: 'border-[#059669] bg-gradient-to-b from-[#A7F3D0] to-[#34D399] text-[#064E3B]',
    tabAccentIcon: 'text-[#047857]',
    kickerText: 'text-[#047857]',
    arenaBg: 'bg-gradient-to-br from-emerald-50 via-teal-50/80 to-amber-50/70 border border-emerald-200',
    footerHint: 'Đấu trường Ngọc Lục Bảo (10 ải · 2 tuần): Mở 9 Cổng để thắp sáng Rương Trung Tâm',
  },
};

function StageHeaderEmblem({ variant }: { variant: 0 | 1 | 2 | 3 }) {
  if (variant === 0) {
    return (
      <svg viewBox="0 0 110 74" className="w-24 h-16 shrink-0" aria-hidden="true">
        <ellipse cx="55" cy="64" rx="48" ry="8" fill="#86EFAC" />
        <rect x="24" y="34" width="62" height="28" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <rect x="42" y="22" width="26" height="40" rx="3" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
        <polygon points="18,36 28,16 38,36" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
        <polygon points="72,36 82,16 92,36" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
        <polygon points="38,24 55,6 72,24" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
        <path d="M50,62 L50,48 Q55,43 60,48 L60,62 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
        <circle cx="15" cy="56" r="6" fill="#22C55E" />
        <circle cx="95" cy="56" r="6" fill="#22C55E" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg viewBox="0 0 110 74" className="w-24 h-16 shrink-0" aria-hidden="true">
        <ellipse cx="55" cy="65" rx="48" ry="7" fill="#FED7AA" />
        <polygon points="14,64 42,18 68,64" fill="#B45309" stroke="#78350F" strokeWidth="2" />
        <polygon points="40,64 70,12 98,64" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <polygon points="62,25 70,12 78,25 73,28 70,23 66,28" fill="#FEF3C7" />
        <path d="M70,12 Q74,2 80,6 Q77,11 82,12" fill="none" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="20" r="8" fill="#FACC15" />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg viewBox="0 0 110 74" className="w-24 h-16 shrink-0" aria-hidden="true">
        <ellipse cx="55" cy="63" rx="48" ry="8" fill="#67E8F9" />
        <rect x="44" y="20" width="22" height="40" rx="4" fill="#FFFBEB" stroke="#0E7490" strokeWidth="2" />
        <rect x="44" y="32" width="22" height="8" fill="#F43F5E" />
        <rect x="44" y="46" width="22" height="8" fill="#F43F5E" />
        <polygon points="40,20 55,8 70,20" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
        <circle cx="55" cy="15" r="4" fill="#FACC15" />
        <path d="M16,58 Q30,52 44,58 T72,58 T96,58" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 110 74" className="w-24 h-16 shrink-0" aria-hidden="true">
      <ellipse cx="55" cy="64" rx="46" ry="7" fill="#A7F3D0" />
      <polygon points="55,8 92,26 18,26" fill="#10B981" stroke="#047857" strokeWidth="2" />
      <rect x="26" y="26" width="58" height="34" fill="#FFFBEB" stroke="#047857" strokeWidth="2" />
      <rect x="33" y="30" width="7" height="28" fill="#D1FAE5" stroke="#059669" strokeWidth="1.5" />
      <rect x="51.5" y="30" width="7" height="28" fill="#D1FAE5" stroke="#059669" strokeWidth="1.5" />
      <rect x="70" y="30" width="7" height="28" fill="#D1FAE5" stroke="#059669" strokeWidth="1.5" />
      <circle cx="55" cy="18" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
    </svg>
  );
}

export function StageArenaCanvas({
  variant,
  islandName,
  zone,
  blueprintBadge,
  milestones,
  clearedSteps,
  isCompleted,
  nextStepKey,
  percent,
  stars,
  onBackToMap,
  onOpenMatrix,
  onSelectStep,
}: StageArenaCanvasProps) {
  const theme = VARIANT_META[variant];
  const [lockedNotice, setLockedNotice] = useState('');

  useEffect(() => {
    setLockedNotice('');
  }, [zone.id, clearedSteps.length]);

  const nextTargetIdx = milestones.findIndex((m) => m.key === nextStepKey);

  const coordsList =
    variant === 1
      ? MOUNTAIN_ZIGZAG_TEN_COORDS
      : variant === 2
        ? OCEAN_HOPPING_TEN_COORDS
        : variant === 3
          ? CITADEL_RING_TEN_COORDS
          : MEADOW_TEN_COORDS;

  const week1Milestones = milestones.slice(0, 5);
  const week2Milestones = milestones.slice(5, 10);
  const week1Done = week1Milestones.filter(
    (m) => isCompleted || clearedSteps.includes(m.key)
  ).length;
  const week2Done = week2Milestones.filter(
    (m) => isCompleted || clearedSteps.includes(m.key)
  ).length;

  return (
    <div className="flex items-start gap-0 max-w-5xl mx-auto">
      {/* Left Vertical Tabs adapted to active stage palette */}
      <div className="hidden sm:flex flex-col gap-2 pt-14 -mr-[3px] z-10 shrink-0">
        <button
          type="button"
          onClick={() => {}}
          className={`w-20 py-3 px-2 rounded-l-2xl border-[3px] border-r-0 flex flex-col items-center gap-1 shadow-sm cursor-default ${theme.tabActiveClass}`}
        >
          <Swords className={`w-6 h-6 ${theme.tabAccentIcon}`} />
          <span className="text-xs font-extrabold whitespace-nowrap">10 Ải</span>
        </button>

        <button
          type="button"
          onClick={onOpenMatrix}
          className="w-20 py-3 px-2 rounded-l-2xl border-2 border-r-0 border-slate-200 bg-white hover:bg-amber-50 text-slate-700 flex flex-col items-center gap-1 shadow-xs cursor-pointer transition-colors"
        >
          <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
          <span className="text-xs font-bold whitespace-nowrap">Kỹ năng</span>
        </button>
      </div>

      {/* Main Stage Container */}
      <div
        className={`flex-1 rounded-[28px] border-[3px] ${theme.frameBorder} ${theme.frameBg} p-4 sm:p-6 ${theme.frameShadow} space-y-4`}
      >
        {/* Top Stage Header */}
        <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-4 text-center sm:text-left border-b border-slate-200/70 pb-4">
          <StageHeaderEmblem variant={variant} />

          <div className="space-y-1 flex-1">
            <button
              type="button"
              onClick={onBackToMap}
              className={`inline-flex items-center gap-1.5 text-xs font-bold ${theme.kickerText} hover:underline cursor-pointer`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {islandName} · {zone.grade}
              </span>
            </button>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[#0F2922] leading-snug">
              {zone.title}
            </h2>
            <p className="text-xs font-bold text-slate-600">{blueprintBadge}</p>
          </div>
        </div>

        {/* 2-Week Learning Plan Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-sky-50/90 border border-sky-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarDays className="w-4 h-4 text-sky-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-sky-950 truncate">
                  Tuần 1 · Ải 1 → Ải 5 (Nền tảng)
                </p>
                <p className="text-[11px] text-sky-800 truncate">
                  Đọc trọng tâm, thử thách đảo &amp; củng cố
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-lg bg-white border border-sky-300 font-mono text-xs font-extrabold text-sky-900 shrink-0 tabular-nums">
              {week1Done}/{week1Milestones.length} ải
            </span>
          </div>

          <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarDays className="w-4 h-4 text-emerald-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-emerald-950 truncate">
                  Tuần 2 · Ải 6 → Ải 10 (Vận dụng)
                </p>
                <p className="text-[11px] text-emerald-800 truncate">
                  Luyện tình huống thực tế &amp; Mở Rương về đích
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-lg bg-white border border-emerald-300 font-mono text-xs font-extrabold text-emerald-900 shrink-0 tabular-nums">
              {week2Done}/{week2Milestones.length} ải
            </span>
          </div>
        </div>

        {/* DISTINCT ARENA MAP PER STAGE (10 Ải · 2 Tuần) */}
        <div className={`relative mx-auto max-w-[780px] rounded-3xl p-2 sm:p-3 select-none overflow-hidden ${theme.arenaBg}`}>
          <div className="relative w-full aspect-[680/520] min-h-[430px] sm:min-h-[480px]">
            {/* Week Divider Badge */}
            <div className="absolute left-3 top-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white/90 border border-sky-300 text-[10px] font-extrabold text-sky-900 shadow-2xs">
              Tuần 1 · Ải 1–5
            </div>
            <div className="absolute left-3 bottom-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white/90 border border-emerald-300 text-[10px] font-extrabold text-emerald-900 shadow-2xs">
              Tuần 2 · Ải 6–10
            </div>

            {/* VARIANT 0: LUSH MEADOW 10-STAGE S-CURVE */}
            {variant === 0 && (
              <svg viewBox="0 0 680 520" className="absolute inset-0 w-full h-full" aria-hidden="true">
                {/* Soft clouds & distant meadow horizon */}
                <path d="M0 155 Q170 115 340 155 T680 155 L680 520 L0 520 Z" fill="#ECFCCB" opacity="0.55" />
                <ellipse cx="105" cy="52" rx="34" ry="12" fill="#FFFFFF" opacity="0.75" />
                <ellipse cx="560" cy="48" rx="40" ry="13" fill="#FFFFFF" opacity="0.75" />
                <path
                  d="M 88 125 L 592 125 C 655 125, 655 385, 592 385 L 88 385"
                  fill="none"
                  stroke="#84CC16"
                  strokeWidth="62"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 88 125 L 592 125 C 655 125, 655 385, 592 385 L 88 385"
                  fill="none"
                  stroke="#FEF3C7"
                  strokeWidth="38"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 88 125 L 592 125 C 655 125, 655 385, 592 385 L 88 385"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                />
                <ellipse cx="340" cy="255" rx="42" ry="24" fill="#BAE6FD" stroke="#7DD3FC" strokeWidth="2" opacity="0.85" />
                <circle cx="180" cy="255" r="14" fill="#A78BFA" opacity="0.65" />
                <circle cx="500" cy="255" r="14" fill="#F472B6" opacity="0.65" />
                <circle cx="42" cy="255" r="16" fill="#4ADE80" opacity="0.55" />
                <circle cx="635" cy="255" r="16" fill="#4ADE80" opacity="0.55" />
              </svg>
            )}

            {/* VARIANT 1: VOLCANIC MOUNTAIN ZIGZAG 10-STAGE ASCENT */}
            {variant === 1 && (
              <svg viewBox="0 0 680 520" className="absolute inset-0 w-full h-full" aria-hidden="true">
                <circle cx="110" cy="74" r="36" fill="#FEF08A" opacity="0.6" />
                <circle cx="110" cy="74" r="24" fill="#FDE047" opacity="0.9" />
                <ellipse cx="265" cy="64" rx="42" ry="13" fill="#FFFFFF" opacity="0.7" />
                <ellipse cx="470" cy="48" rx="34" ry="11" fill="#FFFFFF" opacity="0.65" />
                <polygon points="10,520 185,172 360,520" fill="#FED7AA" opacity="0.78" />
                <polygon points="250,520 475,86 675,520" fill="#FDBA74" opacity="0.7" />
                <polygon points="420,520 565,58 680,340 680,520" fill="#FB923C" opacity="0.48" />
                {/* Snow/Sunlit Summit Caps */}
                <polygon points="444,148 475,86 506,148 487,138 475,150 463,138" fill="#FFFBEB" opacity="0.8" />
                <path
                  d="M 592 416 L 462 374 L 340 421 L 211 364 L 88 322 L 95 187 L 218 130 L 340 177 L 469 120 L 592 83"
                  fill="none"
                  stroke="#9A3412"
                  strokeWidth="32"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.2"
                />
                <path
                  d="M 592 416 L 462 374 L 340 421 L 211 364 L 88 322 L 95 187 L 218 130 L 340 177 L 469 120 L 592 83"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 592 416 L 462 374 L 340 421 L 211 364 L 88 322 L 95 187 L 218 130 L 340 177 L 469 120 L 592 83"
                  fill="none"
                  stroke="#FFFBEB"
                  strokeWidth="3"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                />
              </svg>
            )}

            {/* VARIANT 2: CORAL ARCHIPELAGO 10-ISLAND ROUTE */}
            {variant === 2 && (
              <svg viewBox="0 0 680 520" className="absolute inset-0 w-full h-full" aria-hidden="true">
                <path d="M 30 250 Q 170 230 340 250 T 650 250" fill="none" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.6" />
                <path d="M 80 465 Q 240 450 400 465 T 640 465" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.45" />
                {/* Cute Sailboat Centerpiece */}
                <g transform="translate(320, 224)">
                  <path d="M0 24 L36 24 L30 33 L6 33 Z" fill="#92400E" />
                  <polygon points="18,2 18,22 33,22" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
                  <polygon points="15,6 15,22 4,22" fill="#FDE047" />
                </g>
                {OCEAN_HOPPING_TEN_COORDS.map((pt, i) => {
                  const cx = (parseFloat(pt.left) / 100) * 680;
                  const cy = (parseFloat(pt.top) / 100) * 520 + 6;
                  return (
                    <g key={i}>
                      <ellipse cx={cx} cy={cy} rx="52" ry="25" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2.5" />
                      <ellipse cx={cx} cy={cy - 4} rx="38" ry="16" fill="#6EE7B7" />
                    </g>
                  );
                })}
                <path
                  d="M 88 145 L 211 99 L 340 150 L 469 99 L 592 145 C 655 215, 655 305, 592 374 L 469 421 L 340 369 L 211 421 L 88 374"
                  fill="none"
                  stroke="#0369A1"
                  strokeWidth="4.5"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}

            {/* VARIANT 3: ROYAL EMERALD CITADEL 10-GATE RING */}
            {variant === 3 && (
              <svg viewBox="0 0 680 520" className="absolute inset-0 w-full h-full" aria-hidden="true">
                <rect
                  x="95"
                  y="92"
                  width="495"
                  height="332"
                  rx="48"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="28"
                  opacity="0.18"
                />
                <path
                  d="M 102 109 L 258 94 L 422 94 L 578 109 L 592 260 L 571 416 L 415 426 L 258 426 L 102 406 L 340 260"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="4.5"
                  strokeDasharray="9 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="340" cy="260" r="62" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
                <circle cx="340" cy="260" r="46" fill="#FDE68A" opacity="0.65" />
                <circle cx="340" cy="260" r="32" fill="#FBBF24" opacity="0.45" />
              </svg>
            )}

            {/* INTERACTIVE MILESTONE NODES (STRICT SEQUENTIAL Ải 1 -> Ải 10) */}
            {milestones.map((node, idx) => {
              const Icon = node.icon;
              const cleared = clearedSteps.includes(node.key) || isCompleted;
              const isNextTarget = nextStepKey === node.key && !isCompleted;
              const isUnlocked =
                isCompleted || cleared || isNextTarget || (nextTargetIdx >= 0 && idx <= nextTargetIdx);
              const pos = coordsList[idx] ?? { left: node.left, top: node.top };

              const shapeClass =
                variant === 1
                  ? 'rounded-2xl rotate-3'
                  : variant === 2
                    ? 'rounded-2xl'
                    : variant === 3
                      ? idx === milestones.length - 1
                        ? 'rounded-full scale-110'
                        : 'rounded-[16px]'
                      : 'rounded-full';

              const nodeColors = cleared
                ? variant === 1
                  ? 'bg-orange-50 border-orange-500 text-orange-700'
                  : variant === 2
                    ? 'bg-cyan-50 border-cyan-600 text-cyan-800'
                    : 'bg-emerald-50 border-emerald-500 text-emerald-700'
                : isNextTarget
                  ? variant === 1
                    ? 'bg-amber-50 border-[#EA580C] text-[#C2410C]'
                    : variant === 2
                      ? 'bg-sky-50 border-[#0891B2] text-[#0E7490]'
                      : variant === 3
                        ? 'bg-emerald-50 border-[#059669] text-[#047857]'
                        : 'bg-white border-[#0EA5E9] text-[#0284C7]'
                  : 'bg-slate-100 border-slate-300 text-slate-400';

              const prevNode = idx > 0 ? milestones[idx - 1] : null;

              return (
                <button
                  key={`${node.key}-${idx}`}
                  type="button"
                  aria-disabled={!isUnlocked}
                  onClick={() => {
                    if (!isUnlocked) {
                      setLockedNotice(
                        `Không được vượt ải! Cậu cần hoàn thành "${prevNode?.label ?? 'ải trước'}" trước khi mở "${node.label}".`
                      );
                      return;
                    }
                    setLockedNotice('');
                    onSelectStep(node.key);
                  }}
                  style={{ left: pos.left, top: pos.top }}
                  className={`-translate-x-1/2 -translate-y-1/2 absolute z-10 group flex flex-col items-center focus-visible:outline-none ${
                    isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-85'
                  }`}
                >
                  {isNextTarget && (
                    <span className="mb-0.5 px-2.5 py-0.5 rounded-full bg-[#0F2922] text-white text-[9px] sm:text-[10px] font-extrabold shadow-md whitespace-nowrap">
                      Tiếp tục
                    </span>
                  )}

                  <div
                    className={`relative w-11 h-11 sm:w-13 sm:h-13 border-[3px] flex items-center justify-center shadow-[0_5px_0_rgba(15,41,34,0.16)] transition-transform ${
                      isUnlocked ? 'group-hover:scale-110' : ''
                    } ${shapeClass} ${nodeColors}`}
                  >
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    {!isUnlocked && (
                      <span className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full bg-amber-400 border border-white flex items-center justify-center">
                        <Lock className="w-2.5 h-2.5 text-[#4B280A]" />
                      </span>
                    )}
                    {cleared && (
                      <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-emerald-500 border border-white flex items-center justify-center">
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </span>
                    )}
                  </div>

                  {cleared && (
                    <div className="flex items-center gap-0.5 -mt-1 z-10">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    </div>
                  )}

                  <span className="mt-1 px-2 py-0.5 rounded-lg bg-white/95 border border-slate-200 text-[9px] sm:text-[10px] font-extrabold text-[#0F2922] shadow-2xs whitespace-nowrap max-w-[116px] truncate">
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {lockedNotice && (
          <div
            role="status"
            className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-[#78350F] flex items-center gap-2"
          >
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{lockedNotice}</span>
          </div>
        )}

        {/* Stage Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 text-xs text-slate-600">
          <span className="font-semibold">{theme.footerHint}</span>
          <span className="font-mono font-bold text-[#0F2922] tabular-nums">
            Tiến độ bài học: {percent}% · {'★'.repeat(stars)}
          </span>
        </div>
      </div>
    </div>
  );
}
