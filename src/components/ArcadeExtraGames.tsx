import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Coins,
  Flag,
  Flame,
  Gavel,
  HeartPulse,
  PhoneCall,
  RotateCcw,
  Shield,
  ShieldAlert,
  Siren,
  Sparkles,
  TrafficCone,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GradeLevel } from '../data/gdcdData';
import { MascotAvatarSvg } from './IslandIllustrations';

export interface MiniGameCallbacks {
  onReward: (crystals: number, score: number) => void;
  onCompleteGame?: () => void;
}

// =========================================================================
// TRÒ 2: BÀN THẺ TRÍ NHỚ GDCD 3 CẤP ĐỘ (THẺ MINH HỌA 3D + CẶP GIỐNG NHAU)
// =========================================================================
type MemoryArtId =
  | 'hotline'
  | 'handshake'
  | 'scales'
  | 'wallet'
  | 'sunrise'
  | 'heart'
  | 'cyber'
  | 'globe';

interface FlipPairItem {
  id: string;
  left: string;
  right: string;
  tag: string;
  art: MemoryArtId;
  frameBg: string;
  frameBorder: string;
  badgeBg: string;
}

const ALL_ARCADE_FLIP_PAIRS: FlipPairItem[] = [
  {
    id: 'f1',
    left: 'Tổng đài 111',
    right: 'Bảo vệ trẻ em miễn phí 24/7 trên toàn quốc.',
    tag: 'Lớp 6 · Bảo vệ trẻ em',
    art: 'hotline',
    frameBg: 'from-rose-50 via-white to-rose-100 text-rose-950',
    frameBorder: 'border-rose-400 shadow-[0_5px_0_#E11D48]',
    badgeBg: 'bg-rose-600 text-white',
  },
  {
    id: 'f2',
    left: 'Tự lập mỗi ngày',
    right: 'Tự chuẩn bị sách vở, việc vừa sức, không ỷ lại.',
    tag: 'Lớp 6 · Tự lập',
    art: 'sunrise',
    frameBg: 'from-amber-50 via-white to-amber-100 text-amber-950',
    frameBorder: 'border-amber-400 shadow-[0_5px_0_#D97706]',
    badgeBg: 'bg-amber-600 text-white',
  },
  {
    id: 'f3',
    left: 'Giữ chữ tín',
    right: 'Trọng lời hứa, chủ động báo trước nếu có sự cố.',
    tag: 'Lớp 7 · Đạo đức',
    art: 'handshake',
    frameBg: 'from-sky-50 via-white to-sky-100 text-sky-950',
    frameBorder: 'border-sky-400 shadow-[0_5px_0_#0284C7]',
    badgeBg: 'bg-sky-600 text-white',
  },
  {
    id: 'f4',
    left: 'Bảo vệ lẽ phải',
    right: 'Ủng hộ điều đúng đắn, dám lên tiếng bảo vệ bạn ngay.',
    tag: 'Lớp 8 · Lẽ phải',
    art: 'scales',
    frameBg: 'from-indigo-50 via-white to-indigo-100 text-indigo-950',
    frameBorder: 'border-indigo-400 shadow-[0_5px_0_#4F46E5]',
    badgeBg: 'bg-indigo-600 text-white',
  },
  {
    id: 'f5',
    left: 'Chi tiêu thông minh',
    right: 'Ưu tiên nhu cầu thiết yếu, kiểm tra nguồn gốc hàng hóa.',
    tag: 'Lớp 9 · Kinh tế',
    art: 'wallet',
    frameBg: 'from-emerald-50 via-white to-emerald-100 text-emerald-950',
    frameBorder: 'border-emerald-400 shadow-[0_5px_0_#059669]',
    badgeBg: 'bg-emerald-600 text-white',
  },
  {
    id: 'f6',
    left: 'Khoan dung',
    right: 'Rộng lượng tha thứ khi bạn thành thật nhận lỗi, sửa sai.',
    tag: 'Lớp 9 · Ứng xử',
    art: 'heart',
    frameBg: 'from-fuchsia-50 via-white to-pink-100 text-fuchsia-950',
    frameBorder: 'border-fuchsia-400 shadow-[0_5px_0_#C026D3]',
    badgeBg: 'bg-fuchsia-600 text-white',
  },
  {
    id: 'f7',
    left: 'Khiên Công dân số',
    right: 'Không bấm link trúng thưởng lạ, giữ bí mật mã OTP.',
    tag: 'Lớp 6–9 · An toàn mạng',
    art: 'cyber',
    frameBg: 'from-violet-50 via-white to-violet-100 text-violet-950',
    frameBorder: 'border-violet-400 shadow-[0_5px_0_#7C3AED]',
    badgeBg: 'bg-violet-600 text-white',
  },
  {
    id: 'f8',
    left: 'Sống xanh bền vững',
    right: 'Phân loại rác tại nguồn, tiết kiệm điện nước mỗi ngày.',
    tag: 'Lớp 8 · Môi trường',
    art: 'globe',
    frameBg: 'from-teal-50 via-white to-teal-100 text-teal-950',
    frameBorder: 'border-teal-400 shadow-[0_5px_0_#0D9488]',
    badgeBg: 'bg-teal-600 text-white',
  },
];

interface MemoryLevelConfig {
  level: 1 | 2 | 3;
  title: string;
  subtitle: string;
  pairCount: number;
  crystals: number;
  score: number;
  gridColsClass: string;
}

const MEMORY_LEVELS: MemoryLevelConfig[] = [
  {
    level: 1,
    title: 'Cấp 1 · Khởi động',
    subtitle: '4 cặp (8 thẻ)',
    pairCount: 4,
    crystals: 8,
    score: 25,
    gridColsClass: 'grid-cols-2 sm:grid-cols-4',
  },
  {
    level: 2,
    title: 'Cấp 2 · Tăng tốc',
    subtitle: '6 cặp (12 thẻ)',
    pairCount: 6,
    crystals: 12,
    score: 40,
    gridColsClass: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  },
  {
    level: 3,
    title: 'Cấp 3 · Cao thủ',
    subtitle: '8 cặp (16 thẻ)',
    pairCount: 8,
    crystals: 18,
    score: 60,
    gridColsClass: 'grid-cols-2 sm:grid-cols-4',
  },
];

function MemoryCardArtworkSvg({ art }: { art: MemoryArtId }) {
  switch (art) {
    case 'hotline':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <path d="M32 4 L52 12 V26 C52 38 43 46 32 50 C21 46 12 38 12 26 V12 Z" fill="#FB7185" stroke="#881337" strokeWidth="2.5" />
          <path d="M23 19 C23 17 25 16 27 17 L30 21 C31 22 30 24 29 25 C31 28 34 31 37 33 C38 32 40 31 41 32 L45 35 C46 37 45 39 43 39 C34 40 22 28 23 19 Z" fill="#FFF1F2" />
          <circle cx="45" cy="14" r="7" fill="#FDE047" stroke="#854D0E" strokeWidth="1.8" />
          <text x="45" y="16.5" textAnchor="middle" fill="#854D0E" fontSize="6.5" fontWeight="900">111</text>
        </svg>
      );
    case 'sunrise':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <circle cx="32" cy="28" r="14" fill="#FBBF24" stroke="#B45309" strokeWidth="2.2" />
          <path d="M32 6 V11 M14 14 L18 18 M50 14 L46 18 M8 28 H13 M51 28 H56" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M10 42 Q32 32 54 42 L54 48 H10 Z" fill="#34D399" stroke="#065F46" strokeWidth="2" />
        </svg>
      );
    case 'handshake':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <circle cx="32" cy="26" r="20" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.2" />
          <path d="M16 27 L25 19 L34 25 L41 19 L48 26 L36 37 L27 32 L21 36 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <path d="M27 25 L35 31" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <line x1="32" y1="8" x2="32" y2="44" stroke="#312E81" strokeWidth="3" strokeLinecap="round" />
          <line x1="16" y1="15" x2="48" y2="15" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 15 L10 30 H22 Z" fill="#C7D2FE" stroke="#4338CA" strokeWidth="2" strokeLinejoin="round" />
          <path d="M48 15 L42 30 H54 Z" fill="#C7D2FE" stroke="#4338CA" strokeWidth="2" strokeLinejoin="round" />
          <rect x="22" y="42" width="20" height="5" rx="2.5" fill="#4338CA" />
        </svg>
      );
    case 'wallet':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <rect x="12" y="16" width="40" height="28" rx="7" fill="#34D399" stroke="#065F46" strokeWidth="2.5" />
          <circle cx="38" cy="30" r="5" fill="#FDE047" stroke="#854D0E" strokeWidth="2" />
          <circle cx="24" cy="12" r="7" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          <text x="24" y="14.5" textAnchor="middle" fill="#78350F" fontSize="8" fontWeight="900">₫</text>
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <path
            d="M32 45 C18 35 10 27 10 18 C10 11 16 7 22 7 C27 7 30 10 32 14 C34 10 37 7 42 7 C48 7 54 11 54 18 C54 27 46 35 32 45 Z"
            fill="#F472B6"
            stroke="#9D174D"
            strokeWidth="2.5"
          />
          <path d="M22 15 Q20 18 22 22" fill="none" stroke="#FDF2F8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'cyber':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <rect x="16" y="22" width="32" height="24" rx="6" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2.5" />
          <path d="M23 22 V16 C23 10 41 10 41 16 V22" fill="none" stroke="#4C1D95" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="33" r="4" fill="#FDE047" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 64 52" className="w-12 h-10 mx-auto" aria-hidden="true">
          <circle cx="32" cy="26" r="19" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.4" />
          <path d="M22 18 Q28 14 34 20 T42 29 Q35 38 24 34 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1.6" />
          <path d="M40 12 Q46 15 47 21" fill="none" stroke="#86EFAC" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}

interface FlipCardItem {
  uid: string;
  pairId: string;
  pairData: FlipPairItem;
}

export function ArcadeFlipMemoryGame({ onReward, onCompleteGame }: MiniGameCallbacks) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [shuffleTick, setShuffleTick] = useState(0);

  const levelCfg = MEMORY_LEVELS.find((l) => l.level === level) ?? MEMORY_LEVELS[0];
  const levelPairs = useMemo(
    () => ALL_ARCADE_FLIP_PAIRS.slice(0, levelCfg.pairCount),
    [levelCfg.pairCount]
  );

  const cards = useMemo<FlipCardItem[]>(() => {
    const raw: FlipCardItem[] = levelPairs.flatMap((p) => [
      { uid: `${p.id}-A`, pairId: p.id, pairData: p },
      { uid: `${p.id}-B`, pairId: p.id, pairData: p },
    ]);
    for (let i = raw.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    return raw;
  }, [levelPairs, shuffleTick]);

  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [lastUnlockedId, setLastUnlockedId] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const isWon = matchedPairs.length === levelPairs.length && levelPairs.length > 0;
  const lastUnlockedPair = levelPairs.find((p) => p.id === lastUnlockedId) ?? null;

  const switchLevel = (nextLv: 1 | 2 | 3) => {
    setLevel(nextLv);
    setFlippedUids([]);
    setMatchedPairs([]);
    setLastUnlockedId(null);
    setMoves(0);
    setLocked(false);
    setShuffleTick((t) => t + 1);
  };

  const handleCardClick = (card: FlipCardItem) => {
    if (locked || isWon || matchedPairs.includes(card.pairId) || flippedUids.includes(card.uid)) {
      return;
    }
    const next = [...flippedUids, card.uid];
    setFlippedUids(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const c1 = cards.find((c) => c.uid === next[0]);
      const c2 = cards.find((c) => c.uid === next[1]);
      if (c1 && c2 && c1.pairId === c2.pairId && c1.uid !== c2.uid) {
        const nextMatched = [...matchedPairs, c1.pairId];
        setMatchedPairs(nextMatched);
        setLastUnlockedId(c1.pairId);
        setFlippedUids([]);
        if (nextMatched.length === levelPairs.length) {
          setCompletedLevels((prev) => (prev.includes(level) ? prev : [...prev, level]));
          onCompleteGame?.();
          onReward(levelCfg.crystals, levelCfg.score);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const reset = () => {
    setFlippedUids([]);
    setMatchedPairs([]);
    setLastUnlockedId(null);
    setMoves(0);
    setLocked(false);
    setShuffleTick((t) => t + 1);
  };

  return (
    <div className="rounded-3xl border-[4px] border-[#92400E] bg-gradient-to-b from-[#0F5132] via-[#115E3B] to-[#0B3B24] text-white p-5 sm:p-6 space-y-5 shadow-[0_16px_38px_-14px_rgba(15,81,50,0.6)]">
      {/* Header + Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-400/25 pb-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-amber-200">
            Bàn Thẻ Trí Nhớ Công Dân · {levelCfg.title}
          </h2>
          <p className="text-xs text-emerald-100/90 mt-0.5">
            Tìm <strong>2 thẻ hình giống hệt nhau</strong> để mở khóa thông điệp GDCD. Hoàn thành {levelCfg.subtitle} nhận +{levelCfg.crystals} Kim cương & +{levelCfg.score} điểm!
          </p>
        </div>
        <div className="flex items-center gap-2.5 tabular-nums">
          <span className="px-3 py-1.5 rounded-xl bg-black/25 border border-amber-300/40 text-xs font-extrabold text-amber-200">
            Đã ghép: {matchedPairs.length}/{levelPairs.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-black/25 border border-white/20 text-xs font-bold text-white">
            Lượt: {moves}
          </span>
          <button
            type="button"
            onClick={reset}
            className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Xáo bài
          </button>
        </div>
      </div>

      {/* 3-Level Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {MEMORY_LEVELS.map((lv) => {
          const isActive = lv.level === level;
          const isCleared = completedLevels.includes(lv.level);
          return (
            <button
              key={lv.level}
              type="button"
              onClick={() => switchLevel(lv.level)}
              className={`px-3.5 py-2.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                isActive
                  ? 'bg-amber-400 border-[#78350F] text-[#4B280A] shadow-[0_4px_0_#78350F]'
                  : 'bg-black/25 border-emerald-300/25 hover:bg-black/35 text-emerald-50'
              }`}
            >
              <div>
                <p className="text-xs font-extrabold">{lv.title}</p>
                <p className={`text-[11px] font-semibold ${isActive ? 'text-[#78350F]' : 'text-emerald-200/80'}`}>
                  {lv.subtitle} · +{lv.crystals} KC
                </p>
              </div>
              {isCleared && (
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 ${isActive ? 'text-emerald-800' : 'text-emerald-400'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {lastUnlockedPair && !isWon && (
        <div className="p-3.5 rounded-2xl bg-emerald-950/65 border border-amber-300/45 text-xs sm:text-sm text-emerald-100 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            Ghép cặp chuẩn! <strong className="text-amber-200">{lastUnlockedPair.left}:</strong> {lastUnlockedPair.right}
          </span>
        </div>
      )}

      {isWon && (
        <div className="p-4 rounded-2xl bg-amber-300 text-[#4B280A] border-2 border-[#78350F] flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-extrabold inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Xuất sắc! Hoàn thành {levelCfg.title} sau {moves} lượt (+{levelCfg.crystals} Kim cương, +{levelCfg.score} điểm).
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-[#78350F] text-xs font-bold text-[#4B280A] cursor-pointer"
            >
              Chơi lại cấp này
            </button>
            {level < 3 && (
              <button
                type="button"
                onClick={() => switchLevel((level + 1) as 1 | 2 | 3)}
                className="px-4 py-1.5 rounded-xl bg-[#0F2922] hover:bg-[#173D33] text-xs font-extrabold text-white cursor-pointer"
              >
                Lên Cấp {level + 1} →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Ornate Illustrated Card Grid */}
      <div className={`grid ${levelCfg.gridColsClass} gap-3.5`}>
        {cards.map((card, idx) => {
          const isMatched = matchedPairs.includes(card.pairId);
          const isOpen = isMatched || flippedUids.includes(card.uid);
          const p = card.pairData;

          return (
            <button
              key={card.uid}
              type="button"
              disabled={isMatched || locked}
              onClick={() => handleCardClick(card)}
              className={`group relative min-h-[132px] p-2.5 rounded-2xl border-[2.5px] text-center transition-all flex flex-col items-center justify-between ${
                isMatched
                  ? 'bg-gradient-to-b from-emerald-50 to-emerald-100 border-emerald-400 text-emerald-950 shadow-[0_4px_0_#059669] cursor-default'
                  : isOpen
                    ? `bg-gradient-to-b ${p.frameBg} ${p.frameBorder} cursor-pointer`
                    : 'bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#B45309] border-[#78350F] text-white shadow-[0_6px_0_#78350F] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 cursor-pointer'
              }`}
            >
              {isOpen ? (
                <>
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold tracking-tight ${p.badgeBg}`}>
                      {p.tag}
                    </span>
                    {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>

                  <div className="my-1">
                    <MemoryCardArtworkSvg art={p.art} />
                  </div>

                  <span className="font-display text-xs sm:text-sm font-extrabold leading-tight pb-0.5">
                    {p.left}
                  </span>
                </>
              ) : (
                <div className="w-full h-full rounded-xl border border-dashed border-amber-100/70 bg-black/10 p-2 flex flex-col items-center justify-center gap-1.5">
                  <div className="w-10 h-10 rounded-xl rotate-45 bg-gradient-to-br from-amber-200/40 to-white/15 border border-amber-100/70 flex items-center justify-center shadow-inner">
                    <Sparkles className="w-4 h-4 -rotate-45 text-amber-50" />
                  </div>
                  <span className="font-mono text-[11px] font-extrabold text-amber-50 drop-shadow-2xs">
                    Thẻ #{idx + 1}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {matchedPairs.length > 0 && (
        <div className="pt-2 border-t border-emerald-400/25 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {levelPairs
            .filter((p) => matchedPairs.includes(p.id))
            .map((p) => (
              <div
                key={p.id}
                className="px-3 py-2 rounded-xl bg-black/25 border border-emerald-300/30 text-xs text-emerald-50"
              >
                <strong className="text-amber-200">{p.left}:</strong> {p.right}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// TRÒ 3: VƯỢT CHƯỚNG NGẠI VẬT CÔNG DÂN (PHÂN TÁCH RIÊNG 4 KHỐI 6 · 7 · 8 · 9)
// =========================================================================
type HurdleKind = 'cyber' | 'barrier' | 'river' | 'rock' | 'gate';

interface GradeObstacleStage {
  id: string;
  lesson: string;
  obstacle: string;
  kind: HurdleKind;
  question: string;
  options: string[];
  correct: number;
  tip: string;
}

const OBSTACLE_COURSES_BY_GRADE: Record<GradeLevel, GradeObstacleStage[]> = {
  6: [
    {
      id: 'g6-o1',
      lesson: 'Lớp 6 · Bài 1 · Tự hào truyền thống quê hương',
      obstacle: 'Cổng Di sản Quê hương',
      kind: 'gate',
      question: 'Trường tổ chức ngày hội tìm hiểu di tích lịch sử và làng nghề truyền thống địa phương, học sinh Lớp 6 nên chọn hành động nào?',
      options: [
        'Không tham gia vì cho rằng chuyện xưa không còn phù hợp.',
        'Chủ động sưu tầm tư liệu, giữ gìn vệ sinh khu di tích và giới thiệu tới bạn bè.',
        'Khắc tên mình lên tường cổ tích để làm kỷ niệm.',
      ],
      correct: 1,
      tip: 'Tự hào truyền thống thể hiện qua việc trân trọng, tìm hiểu và bảo vệ giá trị văn hóa quê hương.',
    },
    {
      id: 'g6-o2',
      lesson: 'Lớp 6 · Bài 2 · Yêu thương con người',
      obstacle: 'Nhịp cầu Sẻ chia',
      kind: 'river',
      question: 'Trong lớp có bạn gặp khó khăn sau trận bão làm ướt hết sách vở, cả tổ nên xử lý thế nào để vượt cầu?',
      options: [
        'Cười đùa trêu bạn vì sách bị nhăn.',
        'Làm ngơ coi như không biết.',
        'Quyên góp vở trắng, chia sẻ đồ dùng học tập và động viên bạn vượt khó.',
      ],
      correct: 2,
      tip: 'Yêu thương con người là sẵn lòng sẻ chia, giúp đỡ khi bạn bè gặp hoạn nạn.',
    },
    {
      id: 'g6-o3',
      lesson: 'Lớp 6 · Bài 3 · Siêng năng, kiên trì',
      obstacle: 'Tảng đá Trì hoãn',
      kind: 'rock',
      question: 'Gặp một bài tập hình học khó khiến em nghĩ mãi chưa ra sau 10 phút, cách vượt qua tảng đá đúng đắn là gì?',
      options: [
        'Đọc lại lý thuyết, vẽ hình nháp và kiên nhẫn thử hướng giải khác hoặc hỏi thầy cô.',
        'Đóng vở lại đi chơi game luôn.',
        'Chép đáp án của bạn mà không hiểu gì.',
      ],
      correct: 0,
      tip: 'Siêng năng và kiên trì giúp em rèn luyện tư duy vượt mọi thử thách học tập.',
    },
    {
      id: 'g6-o4',
      lesson: 'Lớp 6 · Bài 7 · Ứng phó tình huống nguy hiểm',
      obstacle: 'Hàng rào Hỏa hoạn',
      kind: 'barrier',
      question: 'Đang ở tầng 3 khu nhà tập thể mà nghe chuông báo cháy và thấy khói từ tầng dưới, em phải làm gì?',
      options: [
        'Chạy vào thang máy bấm xuống tầng 1.',
        'Dùng khăn ướt che mũi miệng, cúi thấp người thoát hiểm theo cầu thang bộ.',
        'Trốn vào tủ quần áo đóng kín cửa.',
      ],
      correct: 1,
      tip: 'Không dùng thang máy khi có cháy; khăn ướt + cúi thấp + cầu thang bộ giúp tránh ngạt khói.',
    },
    {
      id: 'g6-o5',
      lesson: 'Lớp 6 · Bài 12 · Thực hiện quyền trẻ em',
      obstacle: 'Cổng Laser Link Lạ',
      kind: 'cyber',
      question: 'Nhận được tin nhắn lạ gửi đường link "Nhận ngay 500k miễn phí nếu nhập mật khẩu tài khoản", em cần làm gì để cán đích?',
      options: [
        'Nhấn thử xem có trúng thật không.',
        'Tuyệt đối không bấm link, không nhập mật khẩu và báo cho bố mẹ/thầy cô.',
        'Gửi cho bạn cùng lớp bấm thử hộ.',
      ],
      correct: 1,
      tip: 'Bảo vệ thông tin cá nhân và cảnh giác trước link lừa đảo là kỹ năng công dân số Lớp 6.',
    },
  ],
  7: [
    {
      id: 'g7-o1',
      lesson: 'Lớp 7 · Bài 1 · Tự hào truyền thống quê hương',
      obstacle: 'Cổng Hiếu học Quê hương',
      kind: 'gate',
      question: 'Tìm hiểu về tấm gương hiếu học và vượt khó của quê hương, học sinh Lớp 7 nên rèn luyện thế nào?',
      options: [
        'Chỉ đọc cho vui rồi quên ngay.',
        'Lập kế hoạch tự học nghiêm túc và tham gia giữ gìn nét đẹp văn hóa địa phương.',
        'Nghĩ rằng học giỏi chỉ do may mắn.',
      ],
      correct: 1,
      tip: 'Tiếp nối truyền thống hiếu học bằng hành động học tập tự giác mỗi ngày.',
    },
    {
      id: 'g7-o2',
      lesson: 'Lớp 7 · Bài 2 · Quan tâm, cảm thông và chia sẻ',
      obstacle: 'Nhịp cầu Cảm thông',
      kind: 'river',
      question: 'Một bạn mới chuyển trường còn rụt rè, chưa quen nếp sinh hoạt lớp, em nên làm gì?',
      options: [
        'Chủ động bắt chuyện, giới thiệu bạn với tổ và hỗ trợ bạn làm quen bài vở.',
        'Tách nhóm không chơi cùng người mới.',
        'Đặt biệt danh trêu bạn.',
      ],
      correct: 0,
      tip: 'Chủ động lắng nghe, đồng cảm giúp tập thể lớp gắn kết và ấm áp.',
    },
    {
      id: 'g7-o3',
      lesson: 'Lớp 7 · Bài 4 · Giữ chữ tín',
      obstacle: 'Tảng đá Lời hứa',
      kind: 'rock',
      question: 'Đã hứa sáng thứ Bảy mang tài liệu nhóm tới họp đúng 8h nhưng tối thứ Sáu em bị ốm sốt bất ngờ, em xử lý ra sao?',
      options: [
        'Im lặng không tới cũng không báo ai.',
        'Nhắn tin/gọi điện báo sớm cho trưởng nhóm và gửi file tài liệu nhờ bạn hỗ trợ.',
        'Sáng hôm sau tắt máy đi ngủ.',
      ],
      correct: 1,
      tip: 'Giữ chữ tín là biết tôn trọng cam kết và chủ động thông báo kịp thời khi gặp sự cố bất khả kháng.',
    },
    {
      id: 'g7-o4',
      lesson: 'Lớp 7 · Bài 7 · Quản lý tiền hiệu quả',
      obstacle: 'Bẫy Chi tiêu Ngẫu hứng',
      kind: 'cyber',
      question: 'Em đang tiết kiệm tiền mua bộ dụng cụ vẽ cho môn Mỹ thuật thì thấy một món đồ chơi theo trend đắt tiền, em chọn gì?',
      options: [
        'Tiêu hết tiền tiết kiệm mua ngay món đồ chơi.',
        'Kiên trì giữ khoản tiết kiệm đúng mục tiêu học tập, chỉ mua đồ chơi nếu còn dư hợp lý.',
        'Vay tiền bạn để mua cả hai.',
      ],
      correct: 1,
      tip: 'Phân biệt Cần thiết và Mong muốn giúp em quản lý tài chính cá nhân hiệu quả.',
    },
    {
      id: 'g7-o5',
      lesson: 'Lớp 7 · Bài 9 · Phòng, chống bạo lực học đường',
      obstacle: 'Hàng rào Bạo lực Học đường',
      kind: 'barrier',
      question: 'Phát hiện một nhóm học sinh hẹn bạn mình ra cổng trường để dọa nạt và quay clip tung lên mạng, em cần làm gì?',
      options: [
        'Đứng xem và quay thêm clip đăng mạng.',
        'Can ngăn an toàn, báo ngay cho thầy cô chủ nhiệm, bảo vệ trường hoặc gọi 111.',
        'Giữ bí mật vì sợ bị liên lụy.',
      ],
      correct: 1,
      tip: 'Tuyệt đối không tiếp tay cho bạo lực; kịp thời báo người lớn và cơ quan chức năng để bảo vệ bạn.',
    },
  ],
  8: [
    {
      id: 'g8-o1',
      lesson: 'Lớp 8 · Bài 1 · Tự hào dân tộc Việt Nam',
      obstacle: 'Cổng Hội nhập Văn hóa',
      kind: 'gate',
      question: 'Khi giao lưu với bạn bè quốc tế qua dự án trực tuyến của trường, thái độ nào thể hiện đúng lòng tự hào dân tộc?',
      options: [
        'Tự ti chê bai phong tục nước mình.',
        'Giới thiệu tự tin bản sắc văn hóa Việt Nam và tôn trọng tinh hoa văn hóa các nước bạn.',
        'Coi thường nền văn hóa của các nước khác.',
      ],
      correct: 1,
      tip: 'Tự hào dân tộc đi đôi với giữ gìn bản sắc và tiếp thu có chọn lọc tinh hoa nhân loại.',
    },
    {
      id: 'g8-o2',
      lesson: 'Lớp 8 · Bài 3 · Lao động cần cù, sáng tạo',
      obstacle: 'Tảng đá Lối mòn',
      kind: 'rock',
      question: 'Trong giờ thực hành làm mô hình STEM, phương án cũ của nhóm tốn nhiều vật liệu mà chưa chắc chắn, em đề xuất gì?',
      options: [
        'Cứ làm đại cho xong đúng mẫu cũ.',
        'Thảo luận cải tiến kết cấu bằng bìa tái chế để mô hình vừa bền vừa tiết kiệm.',
        'Đùn đẩy hết cho nhóm trưởng tự nghĩ.',
      ],
      correct: 1,
      tip: 'Lao động cần cù kết hợp tư duy sáng tạo giúp nâng cao chất lượng và hiệu quả công việc.',
    },
    {
      id: 'g8-o3',
      lesson: 'Lớp 8 · Bài 4 · Bảo vệ lẽ phải',
      obstacle: 'Ngã ba Bảo vệ Lẽ phải',
      kind: 'barrier',
      question: 'Phát hiện bài dự thi của nhóm mình vô tình chép nguyên đoạn của tác giả khác mà chưa xin phép hay trích nguồn, em làm gì?',
      options: [
        'Im lặng vì nghĩ ban giám khảo sẽ không để ý.',
        'Đề nghị cả nhóm viết lại bằng ý tưởng tự sáng tạo và ghi trích dẫn nguồn minh bạch.',
        'Xóa tên tác giả gốc đi.',
      ],
      correct: 1,
      tip: 'Trung thực và bảo vệ lẽ phải tạo nên uy tín bền vững trong học tập và cuộc sống.',
    },
    {
      id: 'g8-o4',
      lesson: 'Lớp 8 · Bài 5 · Bảo vệ môi trường & tài nguyên',
      obstacle: 'Con suối Rác thải Nhựa',
      kind: 'river',
      question: 'Cả lớp đi dã ngoại xong còn nhiều chai nhựa và vỏ hộp xốp, đội của em chọn cách xử lý nào để băng qua suối?',
      options: [
        'Giấu vào bụi cây cho khuất mắt.',
        'Thu gom, phân loại rác tái chế bỏ đúng thùng quy định trước khi ra về.',
        'Để lại bãi cỏ vì đã có nhân viên dọn.',
      ],
      correct: 1,
      tip: 'Phân loại rác tại nguồn và hạn chế rác nhựa dùng một lần bảo vệ hệ sinh thái bền vững.',
    },
    {
      id: 'g8-o5',
      lesson: 'Lớp 8 · Bài 7 · Phòng ngừa tai nạn vũ khí, cháy nổ',
      obstacle: 'Cổng An toàn Hóa chất',
      kind: 'cyber',
      question: 'Thấy một nhóm bạn tò mò mua nguyên liệu trên mạng về tự chế pháo nổ tại nhà, em cần xử lý thế nào?',
      options: [
        'Đứng cổ vũ xem thử tiếng nổ có to không.',
        'Kiên quyết khuyên ngăn, giải thích nguy cơ vi phạm pháp luật và báo ngay cho thầy cô/gia đình.',
        'Xin mang một quả về nhà cất.',
      ],
      correct: 1,
      tip: 'Tự chế, tàng trữ pháo nổ cực kỳ nguy hiểm và bị pháp luật nghiêm cấm.',
    },
  ],
  9: [
    {
      id: 'g9-o1',
      lesson: 'Lớp 9 · Bài 1 · Sống có lý tưởng',
      obstacle: 'Đỉnh dốc Lý tưởng Sống',
      kind: 'rock',
      question: 'Trước kỳ thi chuyển cấp lớp 10, thái độ nào thể hiện người học sinh Lớp 9 sống có lý tưởng?',
      options: [
        'Học tập cầm chừng, phó mặc kết quả.',
        'Xác định mục tiêu học tập gắn với cống hiến cho cộng đồng và bền bỉ rèn luyện mỗi ngày.',
        'Chỉ mơ mộng mà không chịu lập kế hoạch hành động.',
      ],
      correct: 1,
      tip: 'Lý tưởng sống cao đẹp bắt đầu từ khát vọng vươn lên và nỗ lực từng ngày hôm nay.',
    },
    {
      id: 'g9-o2',
      lesson: 'Lớp 9 · Bài 2 · Khoan dung',
      obstacle: 'Hàng rào Định kiến',
      kind: 'barrier',
      question: 'Một bạn từng lỡ làm hỏng mô hình chung của tổ nhưng đã thành thật xin lỗi và làm bù lại rất cẩn thận, em nên ứng xử thế nào?',
      options: [
        'Tiếp tục trách móc và nhắc lại lỗi cũ mãi.',
        'Bao dung tha thứ, ghi nhận thiện chí sửa sai và tiếp tục hợp tác cùng bạn.',
        'Cô lập bạn ra khỏi các hoạt động sau.',
      ],
      correct: 1,
      tip: 'Khoan dung không phải là bao che sai trái mà là mở rộng cơ hội cho người biết sửa lỗi.',
    },
    {
      id: 'g9-o3',
      lesson: 'Lớp 9 · Bài 5 · Bảo vệ hòa bình',
      obstacle: 'Nhịp cầu Đối thoại Hòa bình',
      kind: 'river',
      question: 'Khi xảy ra bất đồng quan điểm gay gắt giữa hai nhóm trong lớp, giải pháp mang tinh thần yêu chuộng hòa bình là gì?',
      options: [
        'Chia phe công kích nhau trên mạng xã hội.',
        'Bình tĩnh đối thoại tôn trọng, lắng nghe lý lẽ hai bên để tìm điểm chung hợp lý.',
        'Dùng lời lẽ xúc phạm để ép bên kia phục.',
      ],
      correct: 1,
      tip: 'Giải quyết mâu thuẫn bằng đối thoại hòa bình, tôn trọng luật pháp và lẽ phải.',
    },
    {
      id: 'g9-o4',
      lesson: 'Lớp 9 · Bài 8 · Tiêu dùng thông minh',
      obstacle: 'Bẫy Quảng cáo Thổi phồng',
      kind: 'cyber',
      question: 'Xem livestream bán thực phẩm chức năng giá rẻ bất thường kèm lời hứa "chữa bách bệnh trong 3 ngày", công dân Lớp 9 xử lý ra sao?',
      options: [
        'Đặt mua ngay kẻo hết khuyến mãi.',
        'Kiểm tra nguồn gốc, chứng nhận y tế, đánh giá tin cậy và không tin quảng cáo sai sự thật.',
        'Chia sẻ link kêu gọi người thân mua theo.',
      ],
      correct: 1,
      tip: 'Người tiêu dùng thông minh luôn kiểm chứng chất lượng, giá trị thực và quyền lợi bảo hành.',
    },
    {
      id: 'g9-o5',
      lesson: 'Lớp 9 · Bài 9 · Quyền tự do kinh doanh & nghĩa vụ nộp thuế',
      obstacle: 'Cổng Thuế Minh bạch',
      kind: 'gate',
      question: 'Khi mua đồ dùng học tập ở cửa hàng, nhân viên hỏi "Không lấy hóa đơn để giảm 5% nhé", công dân thông minh chọn gì để cán đích?',
      options: [
        'Yêu cầu xuất đầy đủ hóa đơn hợp lệ để bảo đảm bảo hành và góp phần chống trốn thuế.',
        'Đồng ý bỏ hóa đơn ngay.',
        'Không quan tâm hóa đơn là gì.',
      ],
      correct: 0,
      tip: 'Lấy hóa đơn bảo vệ quyền lợi người mua và thực hiện đúng nghĩa vụ thuế xây dựng đất nước.',
    },
  ],
};

function HurdleObstacleSvg({
  kind,
  cleared,
  active,
}: {
  kind: HurdleKind;
  cleared: boolean;
  active: boolean;
}) {
  if (cleared) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 mx-auto" aria-hidden="true">
        <circle cx="24" cy="26" r="15" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
        <path d="M17 26 L22 31 L32 20" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  switch (kind) {
    case 'cyber':
      return (
        <svg viewBox="0 0 48 48" className={`w-11 h-11 mx-auto transition-transform ${active ? 'scale-110' : ''}`} aria-hidden="true">
          <rect x="8" y="14" width="32" height="24" rx="5" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <path d="M24 19 V28" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="24" cy="33" r="2" fill="#FFFFFF" />
          <line x1="12" y1="42" x2="36" y2="42" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'barrier':
      return (
        <svg viewBox="0 0 48 48" className={`w-11 h-11 mx-auto transition-transform ${active ? 'scale-110' : ''}`} aria-hidden="true">
          <rect x="6" y="18" width="36" height="11" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
          <path d="M14 18 L18 29 M24 18 L28 29 M34 18 L38 29" stroke="#78350F" strokeWidth="3" />
          <line x1="13" y1="29" x2="13" y2="43" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="35" y1="29" x2="35" y2="43" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'river':
      return (
        <svg viewBox="0 0 48 48" className={`w-11 h-11 mx-auto transition-transform ${active ? 'scale-110' : ''}`} aria-hidden="true">
          <path d="M4 32 Q12 24 20 32 T36 32 T44 32 V42 H4 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          <rect x="17" y="19" width="12" height="14" rx="3" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
          <path d="M20 22 H26" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'rock':
      return (
        <svg viewBox="0 0 48 48" className={`w-11 h-11 mx-auto transition-transform ${active ? 'scale-110' : ''}`} aria-hidden="true">
          <path d="M8 40 L14 18 L27 12 L39 22 L42 40 Z" fill="#64748B" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 22 L25 18 L31 24" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'gate':
      return (
        <svg viewBox="0 0 48 48" className={`w-11 h-11 mx-auto transition-transform ${active ? 'scale-110' : ''}`} aria-hidden="true">
          <path d="M10 42 V14 H38 V42" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
          <rect x="13" y="14" width="22" height="10" rx="2" fill="#FDE047" stroke="#92400E" strokeWidth="2" />
          <text x="24" y="21.5" textAnchor="middle" fill="#78350F" fontSize="6.5" fontWeight="900">ĐÍCH</text>
        </svg>
      );
  }
}

export function ArcadeObstacleRunnerGame({
  lockedGrade = null,
  onReward,
  onCompleteGame,
}: MiniGameCallbacks & { lockedGrade?: GradeLevel | null }) {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(lockedGrade ?? 6);
  const [clearedGrades, setClearedGrades] = useState<GradeLevel[]>([]);
  const [step, setStep] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [stumbled, setStumbled] = useState(false);
  const [wrongMsg, setWrongMsg] = useState('');
  const [jumpTip, setJumpTip] = useState('');
  const [finished, setFinished] = useState(false);

  const stages = OBSTACLE_COURSES_BY_GRADE[selectedGrade];
  const cur = stages[step] ?? stages[0];
  const progressPct = finished ? 100 : Math.round((step / stages.length) * 100);

  const switchGrade = (g: GradeLevel) => {
    setSelectedGrade(g);
    setStep(0);
    setHearts(3);
    setCombo(0);
    setJumping(false);
    setStumbled(false);
    setWrongMsg('');
    setJumpTip('');
    setFinished(false);
  };

  const handlePick = (idx: number) => {
    if (finished || jumping) return;
    if (idx === cur.correct) {
      setWrongMsg('');
      setStumbled(false);
      setCombo((c) => c + 1);
      setJumpTip(cur.tip);
      setJumping(true);

      window.setTimeout(() => {
        setJumping(false);
        if (step + 1 >= stages.length) {
          setFinished(true);
          setClearedGrades((prev) => (prev.includes(selectedGrade) ? prev : [...prev, selectedGrade]));
          onCompleteGame?.();
          onReward(12, 40);
        } else {
          setStep((s) => s + 1);
        }
      }, 550);
    } else {
      setCombo(0);
      setStumbled(true);
      setHearts((h) => (h > 1 ? h - 1 : 3));
      setWrongMsg(
        hearts <= 1
          ? 'Hết 3 tim bảo vệ — đã hồi đầy lại 3 tim để cậu thử sức tiếp! Hãy đọc kỹ tình huống nhé.'
          : 'Bị vướng rào rồi (-1 Tim)! Hãy đọc kỹ phương án an toàn hơn để bật nhảy nhé.'
      );
      window.setTimeout(() => setStumbled(false), 450);
    }
  };

  const reset = () => {
    switchGrade(selectedGrade);
  };

  return (
    <div className="rounded-3xl border-[3px] border-emerald-500 bg-gradient-to-b from-sky-100/70 via-white to-emerald-50/80 p-5 sm:p-6 space-y-5 shadow-lg">
      {/* Header + Live Hearts & Combo */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 pb-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#0F2922]">
            Đường Đua Vượt Chướng Ngại Vật · Khối Lớp {selectedGrade}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Chọn đúng hành động công dân Lớp {selectedGrade} để linh vật bật nhảy vượt 5 rào cản về đích (+12 Kim cương & +40 điểm).
          </p>
        </div>

        <div className="flex items-center gap-2.5 tabular-nums">
          <span className="px-3 py-1.5 rounded-xl bg-rose-50 border-2 border-rose-300 text-xs font-extrabold text-rose-700">
            {'♥ '.repeat(hearts).trim()} ({hearts}/3)
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-300 text-xs font-extrabold text-amber-800">
            Chuỗi nhảy: x{combo}
          </span>
          <button
            type="button"
            onClick={reset}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Chơi lại
          </button>
        </div>
      </div>

      {/* Distinct Grade-by-Grade Track Selector (Khối 6, 7, 8, 9) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {([6, 7, 8, 9] as GradeLevel[]).map((g) => {
          const isActive = selectedGrade === g;
          const isCleared = clearedGrades.includes(g);
          const isOwnGrade = lockedGrade === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => switchGrade(g)}
              className={`px-3.5 py-2.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                isActive
                  ? 'bg-[#0F2922] border-[#0F2922] text-white shadow-[0_4px_0_#064E3B]'
                  : 'bg-white border-emerald-200 hover:border-emerald-400 text-[#0F2922]'
              }`}
            >
              <div>
                <p className="text-xs font-extrabold">
                  Lớp {g} {isOwnGrade ? '· Khối của cậu' : ''}
                </p>
                <p className={`text-[11px] font-semibold ${isActive ? 'text-emerald-200' : 'text-slate-500'}`}>
                  5 chướng ngại vật
                </p>
              </div>
              {isCleared && (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-emerald-600'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Scenic Animated Raceway Arena */}
      <div className="relative rounded-3xl border-[3px] border-[#065F46] bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#DCFCE7] overflow-hidden shadow-inner">
        <div className="absolute top-3 right-6 w-11 h-11 rounded-full bg-amber-300 border-2 border-amber-500 shadow-[0_0_20px_rgba(251,191,36,0.7)]" aria-hidden="true" />
        <div className="absolute top-4 left-10 w-16 h-5 rounded-full bg-white/85" aria-hidden="true" />
        <div className="absolute top-6 left-1/3 w-20 h-5 rounded-full bg-white/75" aria-hidden="true" />

        <svg viewBox="0 0 600 60" className="w-full h-12 mt-4 block" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 Q90 10 210 38 T440 28 T600 45 L600 60 Z" fill="#4ADE80" />
          <path d="M0 60 Q140 24 290 48 T600 32 L600 60 Z" fill="#22C55E" opacity="0.7" />
        </svg>

        <div className="relative z-10 px-4 pt-1 pb-2 flex items-center justify-between text-xs font-extrabold text-[#0F2922] tabular-nums">
          <span className="px-2.5 py-1 rounded-lg bg-white/85 border border-emerald-300 shadow-2xs">
            {finished
              ? `HOÀN THÀNH ĐƯỜNG ĐUA LỚP ${selectedGrade}!`
              : `Ải ${step + 1}/${stages.length} · ${cur.obstacle}`}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-300 border border-amber-600 text-[#4B280A] shadow-2xs">
            {progressPct}% Đường đua
          </span>
        </div>

        <div className="relative px-4 sm:px-6 pt-8 pb-5 bg-gradient-to-b from-[#34D399]/35 via-[#334155] to-[#1E293B] border-t-4 border-[#15803D]">
          <div
            className="absolute inset-x-4 bottom-8 h-1 border-b-2 border-dashed border-amber-300/75"
            aria-hidden="true"
          />

          <div
            className={`absolute bottom-7 z-20 transition-all duration-500 ${
              jumping
                ? '-translate-y-10 -rotate-6 scale-110'
                : stumbled
                  ? 'translate-x-2 rotate-6'
                  : ''
            }`}
            style={{ left: `calc(${Math.min(84, Math.max(3, progressPct))}%)` }}
          >
            {jumping && (
              <span className="block -mt-5 mb-0.5 px-2 py-0.5 rounded-full bg-amber-300 border border-amber-700 text-[10px] font-black text-[#4B280A] whitespace-nowrap shadow-sm">
                NHẢY QUA!
              </span>
            )}
            <MascotAvatarSvg size={48} hasHat />
          </div>

          <div className="relative z-10 grid grid-cols-6 gap-2 items-end pt-3">
            {stages.map((st, idx) => {
              const cleared = idx < step || finished;
              const active = idx === step && !finished;
              return (
                <div key={st.id} className="flex flex-col items-center text-center">
                  <HurdleObstacleSvg kind={st.kind} cleared={cleared} active={active} />
                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold line-clamp-1 ${
                      active
                        ? 'bg-amber-400 text-[#4B280A]'
                        : cleared
                          ? 'bg-emerald-500/30 text-emerald-200'
                          : 'bg-black/30 text-slate-200'
                    }`}
                  >
                    Ải {idx + 1}
                  </span>
                </div>
              );
            })}
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-11 h-11 rounded-2xl border-2 flex items-center justify-center transition-transform ${
                  finished
                    ? 'bg-amber-400 border-amber-700 text-[#4B280A] scale-110 shadow-md'
                    : 'bg-white/90 border-rose-500 text-rose-600'
                }`}
              >
                <Flag className="w-5 h-5" />
              </div>
              <span className="mt-1 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">
                Về đích
              </span>
            </div>
          </div>
        </div>
      </div>

      {jumpTip && !finished && (
        <div className="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs font-bold text-emerald-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{jumpTip}</span>
        </div>
      )}

      {finished ? (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-100 via-amber-50 to-emerald-100 border-2 border-emerald-400 text-center space-y-3 shadow-sm">
          <p className="font-display text-xl font-extrabold text-emerald-950">
            Cán đích Đường đua Lớp {selectedGrade} Thành Công! +12 Kim cương & +40 điểm
          </p>
          <p className="text-xs font-semibold text-emerald-800">
            Còn {hearts}/3 Tim bảo vệ · Chuỗi nhảy chuẩn xác: {combo} liên tiếp!
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={reset}
              className="px-5 py-2.5 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-emerald-600 text-xs font-extrabold text-emerald-900 cursor-pointer"
            >
              Chạy lại Lớp {selectedGrade}
            </button>
            {selectedGrade < 9 && (
              <button
                type="button"
                onClick={() => switchGrade((selectedGrade + 1) as GradeLevel)}
                className="px-6 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-700 border-2 border-emerald-900 shadow-[0_4px_0_#064E3B] text-xs font-extrabold text-white cursor-pointer"
              >
                Thử sức Lớp {selectedGrade + 1} →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-3xl bg-white border-2 border-emerald-200 shadow-xs space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-xs font-extrabold text-teal-800">
              {cur.lesson}
            </span>
            <span className="text-xs font-extrabold text-rose-700">
              Rào cản: {cur.obstacle}
            </span>
          </div>

          <p className="font-display text-base sm:text-lg font-extrabold text-[#0F2922] leading-snug">
            {cur.question}
          </p>

          {wrongMsg && (
            <p className="p-3 rounded-xl bg-rose-50 border-2 border-rose-300 text-xs font-bold text-rose-800">
              {wrongMsg}
            </p>
          )}

          <div className="space-y-2.5">
            {cur.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={jumping}
                onClick={() => handlePick(idx)}
                className="w-full text-left p-4 rounded-2xl bg-slate-50/70 hover:bg-emerald-50 border-2 border-slate-200 hover:border-emerald-500 shadow-[0_4px_0_#CBD5E1] hover:shadow-[0_4px_0_#10B981] active:translate-y-0.5 text-sm font-semibold text-[#0F2922] flex items-start gap-3 cursor-pointer transition-all"
              >
                <span className="font-mono text-xs font-extrabold w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// TRÒ 6: TRUNG TÂM ĐIỀU PHỐI KHẨN CẤP 111–115 (BÀN TỔNG ĐÀI TRỰC QUAN 3D)
// =========================================================================
const HOTLINE_CASES = [
  {
    id: 'h1',
    title: 'Bảo vệ Trẻ em khẩn cấp',
    scenario: 'Phát hiện một bạn nhỏ hàng xóm bị người thân đánh đập, bạo hành thường xuyên.',
    answer: '111',
    explain: '111 là Tổng đài Quốc gia Bảo vệ Trẻ em, hoạt động miễn phí 24/7.',
  },
  {
    id: 'h2',
    title: 'Cảnh báo Cháy nổ chung cư',
    scenario: 'Ngửi thấy mùi khét và thấy khói đen bốc lên từ tầng hầm chung cư.',
    answer: '114',
    explain: '114 là số Cảnh sát Phòng cháy chữa cháy và Cứu nạn, cứu hộ.',
  },
  {
    id: 'h3',
    title: 'Cấp cứu Y tế trên đường',
    scenario: 'Phát hiện người đi đường bị ngã xe bất tỉnh, cần xe cứu thương gấp.',
    answer: '115',
    explain: '115 là số Trung tâm Cấp cứu Y tế khẩn cấp.',
  },
  {
    id: 'h4',
    title: 'Báo tin An ninh trật tự',
    scenario: 'Thấy kẻ gian mang hung khí đe dọa cướp tài sản hoặc gây rối trật tự công cộng.',
    answer: '113',
    explain: '113 là số Cảnh sát Phản ứng nhanh giữ gìn an ninh trật tự.',
  },
  {
    id: 'h5',
    title: 'Tìm kiếm Cứu nạn bão lũ',
    scenario: 'Bão lũ làm sạt lở cô lập khu dân cư, cần lực lượng tìm kiếm cứu nạn khẩn cấp.',
    answer: '112',
    explain: '112 là đầu số Yêu cầu trợ giúp và Tìm kiếm cứu nạn trên toàn quốc.',
  },
];

const HOTLINE_BTNS = [
  {
    code: '111',
    label: 'Bảo vệ Trẻ em',
    icon: Shield,
    idleBg: 'from-rose-500 to-rose-700 border-rose-900 shadow-[0_6px_0_#881337]',
    badgeBg: 'bg-rose-400/30',
  },
  {
    code: '112',
    label: 'Tìm kiếm Cứu nạn',
    icon: Siren,
    idleBg: 'from-amber-500 to-amber-700 border-amber-900 shadow-[0_6px_0_#78350F]',
    badgeBg: 'bg-amber-400/30',
  },
  {
    code: '113',
    label: 'Công an / An ninh',
    icon: ShieldAlert,
    idleBg: 'from-indigo-500 to-indigo-700 border-indigo-900 shadow-[0_6px_0_#312E81]',
    badgeBg: 'bg-indigo-400/30',
  },
  {
    code: '114',
    label: 'Cứu hỏa / Cháy nổ',
    icon: Flame,
    idleBg: 'from-orange-500 to-red-700 border-red-900 shadow-[0_6px_0_#7F1D1D]',
    badgeBg: 'bg-orange-400/30',
  },
  {
    code: '115',
    label: 'Cấp cứu Y tế',
    icon: HeartPulse,
    idleBg: 'from-emerald-500 to-teal-700 border-teal-900 shadow-[0_6px_0_#134E4A]',
    badgeBg: 'bg-emerald-400/30',
  },
];

function HotlineDispatchArtSvg({ code }: { code: string }) {
  return (
    <svg viewBox="0 0 88 76" className="w-20 h-[72px] shrink-0" aria-hidden="true">
      <rect x="6" y="10" width="76" height="58" rx="14" fill="#1E293B" stroke="#F43F5E" strokeWidth="2.5" />
      <circle cx="44" cy="24" r="10" fill={code === '114' ? '#F97316' : code === '115' ? '#10B981' : '#FB7185'} />
      <path d="M44 8 V12 M28 14 L32 17 M60 14 L56 17" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="20" y="42" width="48" height="16" rx="5" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
      <path d="M27 50 Q33 45 39 50 T51 50 T61 50" fill="none" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ArcadeHotlineGame({ onReward, onCompleteGame }: MiniGameCallbacks) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const cur = HOTLINE_CASES[idx];

  const handleDial = (code: string) => {
    if (picked || done) return;
    setPicked(code);
    if (code === cur.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= HOTLINE_CASES.length) {
      setDone(true);
      onCompleteGame?.();
      onReward(Math.max(4, score * 2), score * 10);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setIdx(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  };

  return (
    <div className="rounded-3xl border-[4px] border-[#E11D48] bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white p-5 sm:p-6 space-y-5 shadow-[0_20px_44px_-14px_rgba(225,29,72,0.55)]">
      {/* Console Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-400/25 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 border-2 border-rose-300 flex items-center justify-center shadow-md">
            <Siren className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">
              Tổng Đài Cứu Hộ Khẩn Cấp (111 – 115)
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Tiếp nhận cuộc gọi báo tin và bấm đúng phím đường dây nóng quốc gia!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 tabular-nums">
          <span className="font-mono text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200">
            Tín hiệu {idx + 1}/{HOTLINE_CASES.length} · Chuẩn {score}
          </span>
          <button
            type="button"
            onClick={reset}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm mới
          </button>
        </div>
      </div>

      {/* Signal Progress Dots */}
      <div className="grid grid-cols-5 gap-2">
        {HOTLINE_CASES.map((hc, i) => (
          <div
            key={hc.id}
            className={`h-2.5 rounded-full transition-all ${
              i < idx
                ? 'bg-emerald-400'
                : i === idx && !done
                  ? 'bg-amber-400'
                  : 'bg-slate-700'
            }`}
          />
        ))}
      </div>

      {done ? (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-900/90 to-teal-950 border-2 border-emerald-400 text-center space-y-3 shadow-md">
          <p className="font-display text-2xl font-extrabold text-emerald-200 tabular-nums">
            Điều phối hoàn tất: {score}/{HOTLINE_CASES.length} ca khẩn cấp chính xác!
          </p>
          <p className="text-sm text-emerald-100">
            Cậu đã nhận +{Math.max(4, score * 2)} Kim cương & +{score * 10} điểm công dân.
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 border-2 border-[#78350F] shadow-[0_4px_0_#78350F] text-xs font-extrabold text-[#4B280A] cursor-pointer"
          >
            Trực tổng đài lượt mới
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Illuminated Radar Call Screen */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-[#3F0D1B] via-[#281224] to-[#1E1B2E] border-2 border-rose-500/70 shadow-inner flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <HotlineDispatchArtSvg code={cur.answer} />
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-rose-600 text-[10px] font-black tracking-wide text-white inline-flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> TÍN HIỆU KHẨN CẤP #{idx + 1}
                </span>
                <span className="text-xs font-bold text-amber-300">{cur.title}</span>
              </div>
              <p className="font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                “{cur.scenario}”
              </p>
            </div>
          </div>

          {/* Color-Coded 3D Telephone Dispatch Keypad */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-300">CHỌN PHÍM SỐ TỔNG ĐÀI PHÙ HỢP:</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {HOTLINE_BTNS.map((b) => {
                const Icon = b.icon;
                const isSelected = picked === b.code;
                const isAnswer = b.code === cur.answer;
                let style = `bg-gradient-to-b ${b.idleBg} text-white hover:brightness-110`;
                if (picked) {
                  if (isAnswer) {
                    style =
                      'bg-gradient-to-b from-emerald-500 to-emerald-700 border-emerald-200 text-white shadow-[0_6px_0_#065F46] ring-4 ring-emerald-400/50 scale-[1.03]';
                  } else if (isSelected) {
                    style =
                      'bg-gradient-to-b from-rose-700 to-rose-900 border-rose-300 text-white opacity-95';
                  } else {
                    style = 'bg-slate-800/70 border-slate-700 text-slate-400 opacity-55';
                  }
                }
                return (
                  <button
                    key={b.code}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handleDial(b.code)}
                    className={`p-3.5 rounded-2xl border-2 text-center transition-all cursor-pointer disabled:cursor-default active:translate-y-1 flex flex-col items-center justify-center gap-1.5 ${style}`}
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${b.badgeBg}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <p className="font-mono text-2xl sm:text-3xl font-black tracking-wider leading-none">
                      {b.code}
                    </p>
                    <p className="text-[11px] font-extrabold leading-tight opacity-95">{b.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {picked && (
            <div
              className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                picked === cur.answer
                  ? 'bg-emerald-950/90 border-emerald-400'
                  : 'bg-rose-950/90 border-rose-400'
              }`}
            >
              <div className="text-xs sm:text-sm space-y-0.5">
                <p
                  className={`font-extrabold ${
                    picked === cur.answer ? 'text-emerald-300' : 'text-rose-200'
                  }`}
                >
                  {picked === cur.answer
                    ? `Kết nối chuẩn xác! Tổng đài ${cur.answer}`
                    : `Sai số rồi — Cần gọi ngay số ${cur.answer}`}
                </p>
                <p className="text-slate-100 text-xs">{cur.explain}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-[#78350F] shadow-[0_3px_0_#78350F] text-xs font-extrabold text-[#4B280A] shrink-0 cursor-pointer"
              >
                {idx + 1 >= HOTLINE_CASES.length ? 'Tổng kết ca trực →' : 'Tiếp nhận ca sau →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// TRÒ 7: BẢNG CHIA 3 HŨ CHI TIÊU THÔNG MINH
// =========================================================================
type BudgetBucket = 'need' | 'save' | 'want';

const BUDGET_ITEMS: { id: string; label: string; cost: string; bucket: BudgetBucket; reason: string }[] = [
  { id: 'b1', label: 'Mua sách giáo khoa & vở ghi đầu học kỳ', cost: '120.000đ', bucket: 'need', reason: 'Phục vụ trực tiếp cho việc học tập là nhu cầu Cần thiết.' },
  { id: 'b2', label: 'Trích 20% tiền lì xì bỏ ống heo dự phòng', cost: '100.000đ', bucket: 'save', reason: 'Tích lũy dự phòng giúp chủ động tài chính khi cần thiết.' },
  { id: 'b3', label: 'Mua móc khóa theo trend dù đã có 4 chiếc ở nhà', cost: '65.000đ', bucket: 'want', reason: 'Đây là khoản Mong muốn theo cảm hứng, nên cân nhắc cắt giảm.' },
  { id: 'b4', label: 'Sửa phanh xe đạp để đi học an toàn', cost: '45.000đ', bucket: 'need', reason: 'An toàn đi lại là nhu cầu thiết yếu ưu tiên hàng đầu.' },
  { id: 'b5', label: 'Mua gói nạp skin game online 200.000đ', cost: '200.000đ', bucket: 'want', reason: 'Khoản giải trí tốn kém không thiết yếu nên hạn chế.' },
  { id: 'b6', label: 'Gửi tiền vào sổ ghi chép tiết kiệm mua máy tính học tập', cost: '150.000đ', bucket: 'save', reason: 'Tiết kiệm có mục tiêu dài hạn rất đáng khích lệ.' },
];

function BudgetJarSvg({ kind }: { kind: BudgetBucket }) {
  const palette =
    kind === 'need'
      ? { body: '#BAE6FD', stroke: '#0284C7', lid: '#0369A1', coin: '#FACC15' }
      : kind === 'save'
        ? { body: '#A7F3D0', stroke: '#059669', lid: '#047857', coin: '#FDE047' }
        : { body: '#FDE68A', stroke: '#D97706', lid: '#B45309', coin: '#FB923C' };
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
      <rect x="18" y="8" width="28" height="8" rx="3" fill={palette.lid} />
      <rect x="14" y="16" width="36" height="40" rx="10" fill={palette.body} stroke={palette.stroke} strokeWidth="3" />
      <circle cx="28" cy="36" r="6" fill={palette.coin} stroke={palette.stroke} strokeWidth="2" />
      <circle cx="38" cy="43" r="5" fill={palette.coin} stroke={palette.stroke} strokeWidth="2" />
      <path d="M22 25 H42" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function ArcadeBudgetSortGame({ onReward, onCompleteGame }: MiniGameCallbacks) {
  const [step, setStep] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [picked, setPicked] = useState<BudgetBucket | null>(null);
  const [finished, setFinished] = useState(false);

  const cur = BUDGET_ITEMS[step];

  const handleChoose = (bucket: BudgetBucket) => {
    if (picked || finished) return;
    setPicked(bucket);
    if (bucket === cur.bucket) setCorrectCount((c) => c + 1);
  };

  const handleNext = () => {
    if (step + 1 >= BUDGET_ITEMS.length) {
      setFinished(true);
      onCompleteGame?.();
      onReward(Math.max(4, correctCount * 2), correctCount * 8);
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setStep(0);
    setCorrectCount(0);
    setPicked(null);
    setFinished(false);
  };

  return (
    <div className="rounded-[28px] border-[3px] border-amber-500 bg-gradient-to-b from-[#FFFBEB] via-[#FFFDF7] to-emerald-50/50 p-5 sm:p-6 space-y-5 shadow-[0_14px_34px_-16px_rgba(217,119,6,0.28)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200 pb-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
            <Coins className="w-6 h-6" />
          </span>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#4B280A]">
              Quản lý Tiền &amp; Chia 3 Hũ Chi tiêu (Lớp 7 · 8 · 9)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Phân loại từng khoản chi vào đúng chiếc hũ: Cần thiết, Tiết kiệm dự phòng, hay Mong muốn.
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 tabular-nums whitespace-nowrap">
          Khoản {step + 1}/{BUDGET_ITEMS.length} · Đúng {correctCount}
        </span>
      </div>

      <div className="h-2.5 rounded-full bg-amber-100 border border-amber-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${Math.round(((finished ? BUDGET_ITEMS.length : step + 1) / BUDGET_ITEMS.length) * 100)}%` }}
        />
      </div>

      {finished ? (
        <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-3">
          <p className="font-display text-xl font-extrabold text-emerald-900">
            Cậu đã phân loại đúng {correctCount}/{BUDGET_ITEMS.length} khoản chi tiêu!
          </p>
          <p className="text-sm text-emerald-800">
            Nhận +{Math.max(4, correctCount * 2)} Kim cương &amp; +{correctCount * 8} điểm.
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white cursor-pointer"
          >
            Chơi lại
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-dashed border-amber-400 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold text-amber-700 tracking-wide">PHIẾU CHI TIÊU #{step + 1}</p>
              <p className="text-base sm:text-lg font-extrabold text-[#0F2922] mt-0.5">{cur.label}</p>
            </div>
            <span className="font-mono text-base font-extrabold px-4 py-2 rounded-xl bg-gradient-to-b from-amber-100 to-amber-200 border border-amber-300 text-[#4B280A] tabular-nums whitespace-nowrap">
              {cur.cost}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {[
              { id: 'need' as BudgetBucket, title: 'Hũ Cần thiết', desc: 'Học tập, sức khỏe, an toàn', accent: 'bg-sky-50 border-sky-300 hover:border-sky-500 shadow-[0_5px_0_#7DD3FC]' },
              { id: 'save' as BudgetBucket, title: 'Hũ Tiết kiệm', desc: 'Tích lũy cho tương lai', accent: 'bg-emerald-50 border-emerald-300 hover:border-emerald-500 shadow-[0_5px_0_#6EE7B7]' },
              { id: 'want' as BudgetBucket, title: 'Hũ Mong muốn', desc: 'Sở thích chưa cấp bách', accent: 'bg-amber-50 border-amber-300 hover:border-amber-500 shadow-[0_5px_0_#FCD34D]' },
            ].map((b) => {
              const isSelected = picked === b.id;
              const isAns = cur.bucket === b.id;
              let cls = b.accent;
              if (picked) {
                if (isAns) cls = 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_5px_0_#059669]';
                else if (isSelected) cls = 'bg-rose-100 border-rose-500 text-rose-950';
              }
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleChoose(b.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:cursor-default active:translate-y-0.5 flex items-center gap-3 ${cls}`}
                >
                  <BudgetJarSvg kind={b.id} />
                  <div>
                    <p className="font-display text-base font-extrabold text-[#0F2922]">{b.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{b.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {picked && (
            <div className="p-4 rounded-2xl bg-white border-2 border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-700">
                <strong>Giải thích:</strong> {cur.reason}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-[#0F2922] hover:bg-teal-900 text-xs font-bold text-white shrink-0 cursor-pointer whitespace-nowrap"
              >
                {step + 1 >= BUDGET_ITEMS.length ? 'Hoàn thành' : 'Khoản tiếp theo →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// TRÒ 8: CUỘN GIẤY TỤC NGỮ & DANH NGÔN ĐẠO ĐỨC (KHỐI 6–9)
// =========================================================================
const PROVERB_ITEMS = [
  {
    id: 'pv1',
    prompt: '"Một lần bất tín, vạn lần ..." — Câu tục ngữ nhắc nhở đức tính gì ở Lớp 7?',
    options: ['bất tin (Giữ chữ tín)', 'tự hào (Truyền thống)', 'kiên trì (Siêng năng)', 'tiết kiệm (Chi tiêu)'],
    correct: 0,
    meaning: 'Giữ chữ tín giúp xây dựng niềm tin bền vững với mọi người.',
  },
  {
    id: 'pv2',
    prompt: '"Đói cho sạch, rách cho ..." — Thể hiện phẩm chất giữ gìn danh dự nào?',
    options: ['thơm (Trung thực, liêm khiết)', 'nhanh (Năng động)', 'vui (Hòa đồng)', 'mới (Sáng tạo)'],
    correct: 0,
    meaning: 'Dù hoàn cảnh khó khăn vẫn sống ngay thẳng, trung thực và giữ phẩm giá.',
  },
  {
    id: 'pv3',
    prompt: '"Lửa thử vàng, gian nan thử ..." — Khuyên chúng ta rèn luyện phẩm chất gì?',
    options: ['sức (Kiên trì, bản lĩnh vượt khó)', 'lời (Giao tiếp)', 'mắt (Quan sát)', 'tiền (Tiết kiệm)'],
    correct: 0,
    meaning: 'Thử thách là cơ hội rèn ý chí kiên trì và khả năng thích ứng.',
  },
  {
    id: 'pv4',
    prompt: '"Nhiễu điều phủ lấy giá gương / Người trong một nước phải ..."',
    options: ['thương nhau cùng (Yêu thương, đoàn kết)', 'giàu có hơn', 'tranh cãi nhiều', 'sống riêng lẻ'],
    correct: 0,
    meaning: 'Truyền thống nhân ái, đùm bọc sẻ chia của dân tộc Việt Nam.',
  },
  {
    id: 'pv5',
    prompt: '"Đánh kẻ chạy đi, không ai đánh người ..." — Khuyên răn đức tính nào ở Lớp 9?',
    options: ['chạy lại (Khoan dung)', 'đi nhanh (Quản lý thời gian)', 'làm giàu (Kinh doanh)', 'giữ của (Tiết kiệm)'],
    correct: 0,
    meaning: 'Khoan dung là biết mở lòng tha thứ cho người biết hối cải và sửa lỗi.',
  },
];

export function ArcadeProverbGame({ onReward, onCompleteGame }: MiniGameCallbacks) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const cur = PROVERB_ITEMS[step];

  const handlePick = (i: number) => {
    if (picked !== null || done) return;
    setPicked(i);
    if (i === cur.correct) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (step + 1 >= PROVERB_ITEMS.length) {
      setDone(true);
      onCompleteGame?.();
      onReward(Math.max(4, score * 2), score * 10);
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="rounded-[28px] border-[4px] border-[#B45309] bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7]/60 to-[#FFFDF7] p-5 sm:p-6 space-y-5 shadow-[0_14px_34px_-16px_rgba(180,83,9,0.3)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/70 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] border-2 border-[#D97706] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 44 44" className="w-8 h-8" aria-hidden="true">
              <rect x="8" y="8" width="28" height="28" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="2.4" />
              <rect x="6" y="7" width="32" height="5" rx="2.5" fill="#B45309" />
              <rect x="6" y="32" width="32" height="5" rx="2.5" fill="#B45309" />
              <line x1="14" y1="18" x2="30" y2="18" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="14" y1="24" x2="26" y2="24" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#4B280A]">
              Cuộn Giấy Tục ngữ &amp; Ca dao Đạo đức (Khối 6–9)
            </h2>
            <p className="text-xs text-[#7A4B21] mt-0.5">
              Điền tiếp vế tục ngữ đúng và khám phá bài học nhân cách truyền thống.
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-white border border-amber-400 text-[#4B280A] tabular-nums whitespace-nowrap">
          Câu {step + 1}/{PROVERB_ITEMS.length} · Đúng {score}
        </span>
      </div>

      {done ? (
        <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-3">
          <p className="font-display text-xl font-extrabold text-emerald-900">
            Xuất sắc! Cậu giải đúng {score}/{PROVERB_ITEMS.length} câu tục ngữ (+{Math.max(4, score * 2)} Kim cương).
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white cursor-pointer"
          >
            Chơi vòng mới
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#FEF9E7] border-2 border-amber-400 shadow-xs text-center">
            <div className="h-1.5 w-24 mx-auto rounded-full bg-amber-300/80 mb-3" />
            <p className="font-display text-lg sm:text-xl font-extrabold text-[#4B280A] leading-snug">
              {cur.prompt}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {cur.options.map((opt, i) => {
              let cls = 'bg-white border-amber-200 hover:border-amber-500 text-[#4B280A] shadow-[0_4px_0_#FDE68A]';
              if (picked !== null) {
                if (i === cur.correct) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-[0_4px_0_#10B981]';
                else if (i === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
              }
              return (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(i)}
                  className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold cursor-pointer transition-all active:translate-y-0.5 flex items-center gap-3 ${cls}`}
                >
                  <span className="font-mono text-xs font-extrabold w-7 h-7 rounded-lg bg-amber-100 text-[#78350F] flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="p-4 rounded-2xl bg-white border-2 border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#4B280A]">
                <strong>Ý nghĩa:</strong> {cur.meaning}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-[#78350F] hover:bg-[#5B270A] text-xs font-bold text-white shrink-0 cursor-pointer whitespace-nowrap"
              >
                {step + 1 >= PROVERB_ITEMS.length ? 'Tổng kết' : 'Câu tiếp →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// TRÒ 9: GIAO LỘ AN TOÀN GIAO THÔNG & BIỂN BÁO
// =========================================================================
const TRAFFIC_ITEMS = [
  {
    id: 'tr1',
    signType: 'ban' as const,
    signText: 'Đường cấm đi ngược chiều',
    question: 'Thấy biển tròn đỏ có gạch ngang trắng trước ngõ một chiều, em đi xe đạp có được phép đi vào không?',
    options: [
      'Không được phép đi vào (Cấm mọi phương tiện đi ngược chiều).',
      'Xe đạp nhỏ nên vẫn đi sát lề được.',
      'Được đi nếu đường vắng.',
    ],
    correct: 0,
    explain: 'Biển P.102 cấm tất cả các loại xe (kể cả xe đạp) đi vào theo chiều đặt biển.',
  },
  {
    id: 'tr2',
    signType: 'warn' as const,
    signText: 'Giao nhau với đường sắt không có rào chắn',
    question: 'Khi tới đoạn đường có biển tam giác vàng vẽ đầu tàu hỏa, hành động an toàn là gì?',
    options: [
      'Tăng tốc vượt thật nhanh qua đường ray.',
      'Giảm tốc độ, dừng quan sát hai phía và chỉ qua khi bảo đảm an toàn.',
      'Đeo tai nghe vừa nghe nhạc vừa đi.',
    ],
    correct: 1,
    explain: 'Luôn giảm tốc, chú ý còi tàu và quan sát kỹ hai bên trước khi băng qua đường sắt.',
  },
  {
    id: 'tr3',
    signType: 'cmd' as const,
    signText: 'Đội mũ bảo hiểm & Đi hàng một',
    question: 'Khi đi xe đạp điện tới trường, quy định nào bảo vệ an toàn tính mạng bắt buộc cho học sinh?',
    options: [
      'Đội mũ bảo hiểm đạt chuẩn, cài quai đúng quy cách và đi đúng phần đường bên phải.',
      'Chỉ cần cầm mũ trên giỏ xe.',
      'Đi dàn hàng ngang ba xe trò chuyện cùng bạn.',
    ],
    correct: 0,
    explain: 'Người đi xe đạp điện, xe gắn máy bắt buộc đội mũ bảo hiểm cài quai và đi hàng một.',
  },
  {
    id: 'tr4',
    signType: 'cmd' as const,
    signText: 'Phần đường dành cho người đi bộ',
    question: 'Khi qua đường tại ngã tư có vạch kẻ trắng dành cho người đi bộ và đèn tín hiệu, em làm gì?',
    options: [
      'Băng ngang giữa đường cho gần.',
      'Đợi đèn xanh cho người đi bộ và bước trên vạch kẻ trắng đúng quy định.',
      'Chạy ù qua ngay khi đèn đỏ vừa bật.',
    ],
    correct: 1,
    explain: 'Qua đường đúng vạch kẻ và tuân thủ đèn tín hiệu giúp phòng tránh tai nạn giao thông.',
  },
];

export function ArcadeTrafficGame({ onReward, onCompleteGame }: MiniGameCallbacks) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const cur = TRAFFIC_ITEMS[step];

  const handlePick = (i: number) => {
    if (picked !== null || done) return;
    setPicked(i);
    if (i === cur.correct) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (step + 1 >= TRAFFIC_ITEMS.length) {
      setDone(true);
      onCompleteGame?.();
      onReward(Math.max(4, score * 3), score * 10);
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="rounded-[28px] border-[4px] border-slate-700 bg-gradient-to-b from-sky-100/70 via-white to-slate-100 p-5 sm:p-6 space-y-5 shadow-[0_14px_34px_-16px_rgba(30,41,59,0.3)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-800 text-amber-300 flex items-center justify-center shrink-0">
            <TrafficCone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2922]">
              Giao lộ An toàn Giao thông &amp; Biển báo
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Quan sát biển báo và xử lý tình huống giao thông an toàn trên đường tới trường.
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-slate-800 text-amber-300 tabular-nums whitespace-nowrap">
          Chặng {step + 1}/{TRAFFIC_ITEMS.length} · Đúng {score}
        </span>
      </div>

      {done ? (
        <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-3">
          <p className="font-display text-xl font-extrabold text-emerald-900">
            Cậu đã vượt {score}/{TRAFFIC_ITEMS.length} chặng Giao thông an toàn! (+{Math.max(4, score * 3)} Kim cương)
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white cursor-pointer"
          >
            Chơi lại
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-5 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border-2 border-slate-600 relative overflow-hidden">
            <div className="w-24 h-24 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              {cur.signType === 'ban' && (
                <svg viewBox="0 0 80 80" className="w-18 h-18">
                  <circle cx="40" cy="40" r="34" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
                  <rect x="16" y="34" width="48" height="12" rx="3" fill="#FFFFFF" />
                </svg>
              )}
              {cur.signType === 'warn' && (
                <svg viewBox="0 0 80 80" className="w-18 h-18">
                  <polygon points="40,8 74,68 6,68" fill="#FDE047" stroke="#DC2626" strokeWidth="6" strokeLinejoin="round" />
                  <text x="40" y="56" textAnchor="middle" fontSize="26" fontWeight="bold" fill="#1E293B">!</text>
                </svg>
              )}
              {cur.signType === 'cmd' && (
                <svg viewBox="0 0 80 80" className="w-18 h-18">
                  <circle cx="40" cy="40" r="34" fill="#0284C7" stroke="#FFFFFF" strokeWidth="3" />
                  <path d="M26 40 L37 51 L56 29" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-xs font-extrabold text-amber-300 tracking-wide">{cur.signText}</p>
              <p className="text-base sm:text-lg font-bold text-white mt-1 leading-snug">{cur.question}</p>
            </div>
            {/* Decorative Traffic Signal Lamp */}
            <div className="hidden md:flex flex-col gap-1.5 p-2 rounded-xl bg-black/50 border border-slate-600 shrink-0" aria-hidden="true">
              <span className={`w-3.5 h-3.5 rounded-full ${cur.signType === 'ban' ? 'bg-rose-500 shadow-[0_0_8px_#F43F5E]' : 'bg-rose-950'}`} />
              <span className={`w-3.5 h-3.5 rounded-full ${cur.signType === 'warn' ? 'bg-amber-400 shadow-[0_0_8px_#FBBF24]' : 'bg-amber-950'}`} />
              <span className={`w-3.5 h-3.5 rounded-full ${cur.signType === 'cmd' ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]' : 'bg-emerald-950'}`} />
            </div>
          </div>

          <div className="space-y-2.5">
            {cur.options.map((opt, i) => {
              let cls = 'bg-white border-slate-300 hover:border-sky-500 text-[#0F2922] shadow-[0_4px_0_#CBD5E1]';
              if (picked !== null) {
                if (i === cur.correct) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-[0_4px_0_#10B981]';
                else if (i === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
              }
              return (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(i)}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-semibold cursor-pointer transition-all active:translate-y-0.5 flex items-center gap-3 ${cls}`}
                >
                  <span className="font-mono text-xs font-extrabold w-7 h-7 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="p-4 rounded-2xl bg-white border-2 border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-700">
                <strong>Quy tắc ATGT:</strong> {cur.explain}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white shrink-0 cursor-pointer whitespace-nowrap"
              >
                {step + 1 >= TRAFFIC_ITEMS.length ? 'Hoàn thành' : 'Biển báo tiếp →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// TRÒ 10: TÒA ÁN NHÍ — BÀN XÉT XỬ 4 LOẠI VI PHẠM PHÁP LUẬT (GDCD 9)
// =========================================================================
type ViolationType = 'hinh-su' | 'hanh-chinh' | 'dan-su' | 'ky-luat';

const COURT_CASES: { id: string; text: string; type: ViolationType; note: string }[] = [
  {
    id: 'cc1',
    text: 'Vượt đèn đỏ và không đội mũ bảo hiểm khi tham gia giao thông đường bộ.',
    type: 'hanh-chinh',
    note: 'Xâm phạm quy tắc quản lý nhà nước về an toàn giao thông là Vi phạm Hành chính.',
  },
  {
    id: 'cc2',
    text: 'Học sinh tự ý bỏ tiết nhiều lần, gian lận quay cóp trong giờ kiểm tra tại trường.',
    type: 'ky-luat',
    note: 'Vi phạm nội quy, quy chế của nhà trường/cơ quan là Vi phạm Kỷ luật.',
  },
  {
    id: 'cc3',
    text: 'Thuê nhà hoặc vay tiền theo hợp đồng nhưng quá hạn không thanh toán đúng cam kết.',
    type: 'dan-su',
    note: 'Xâm hại quan hệ tài sản, hợp đồng giữa các bên là Vi phạm Dân sự.',
  },
  {
    id: 'cc4',
    text: 'Tổ chức buôn bán ma túy hoặc trộm cắp tài sản có giá trị lớn gây nguy hiểm cao cho xã hội.',
    type: 'hinh-su',
    note: 'Hành vi nguy hiểm cho xã hội được quy định trong Bộ luật Hình sự là Vi phạm Hình sự.',
  },
  {
    id: 'cc5',
    text: 'Xả rác thải bừa bãi ra nơi công cộng trái quy định vệ sinh đô thị.',
    type: 'hanh-chinh',
    note: 'Vi phạm quy định quản lý trật tự môi trường công cộng chịu xử phạt Hành chính.',
  },
  {
    id: 'cc6',
    text: 'Làm hư hỏng máy tính phòng tin học của bạn mượn mà không bồi thường.',
    type: 'dan-su',
    note: 'Thiệt hại tài sản cá nhân phát sinh trách nhiệm bồi thường Dân sự.',
  },
];

export function ArcadeLawCourtGame({ onReward, onCompleteGame }: MiniGameCallbacks) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<ViolationType | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const cur = COURT_CASES[step];

  const handleJudge = (t: ViolationType) => {
    if (picked || done) return;
    setPicked(t);
    if (t === cur.type) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (step + 1 >= COURT_CASES.length) {
      setDone(true);
      onCompleteGame?.();
      onReward(Math.max(5, score * 2), score * 10);
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="rounded-[28px] border-[4px] border-[#78350F] bg-gradient-to-b from-[#FFFDF7] via-indigo-50/40 to-amber-50/60 p-5 sm:p-6 space-y-5 shadow-[0_14px_34px_-16px_rgba(120,53,15,0.3)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] border-2 border-[#92400E] flex items-center justify-center shrink-0">
            <Gavel className="w-6 h-6 text-[#78350F]" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#4B280A]">
              Tòa án Nhí — Phân loại 4 loại Vi phạm Pháp luật (Lớp 9)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Đóng vai Thẩm phán nhí, chọn đúng con dấu phân loại cho mỗi hồ sơ vụ việc!
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-amber-100 border border-amber-400 text-[#4B280A] tabular-nums whitespace-nowrap">
          Hồ sơ {step + 1}/{COURT_CASES.length} · Chuẩn {score}
        </span>
      </div>

      {done ? (
        <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-3">
          <p className="font-display text-xl font-extrabold text-emerald-900">
            Thẩm phán nhí phân loại chính xác {score}/{COURT_CASES.length} hồ sơ! (+{Math.max(5, score * 2)} Kim cương)
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white cursor-pointer"
          >
            Xét xử phiên mới
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white border-2 border-[#C58D53] shadow-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#99531A] tracking-wide">
                HỒ SƠ VỤ VIỆC #{step + 1}
              </p>
              <span className="text-[11px] font-bold text-slate-500">Chọn 1 con dấu phán quyết</span>
            </div>
            <p className="text-base sm:text-lg font-extrabold text-[#0F2922] leading-snug">{cur.text}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { id: 'hinh-su' as ViolationType, badge: 'HÌNH SỰ', label: 'Vi phạm Hình sự', desc: 'Tội phạm nguy hiểm cao', style: 'bg-rose-50 border-rose-300 hover:border-rose-500 shadow-[0_5px_0_#FDA4AF]' },
              { id: 'hanh-chinh' as ViolationType, badge: 'HÀNH CHÍNH', label: 'Vi phạm Hành chính', desc: 'Quy tắc quản lý nhà nước', style: 'bg-amber-50 border-amber-300 hover:border-amber-500 shadow-[0_5px_0_#FCD34D]' },
              { id: 'dan-su' as ViolationType, badge: 'DÂN SỰ', label: 'Vi phạm Dân sự', desc: 'Tài sản, hợp đồng', style: 'bg-sky-50 border-sky-300 hover:border-sky-500 shadow-[0_5px_0_#7DD3FC]' },
              { id: 'ky-luat' as ViolationType, badge: 'KỶ LUẬT', label: 'Vi phạm Kỷ luật', desc: 'Nội quy trường, cơ quan', style: 'bg-indigo-50 border-indigo-300 hover:border-indigo-500 shadow-[0_5px_0_#A5B4FC]' },
            ].map((b) => {
              let cls = b.style;
              if (picked) {
                if (b.id === cur.type) cls = 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_5px_0_#059669]';
                else if (b.id === picked) cls = 'bg-rose-100 border-rose-500 text-rose-950';
              }
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleJudge(b.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:cursor-default active:translate-y-0.5 space-y-1.5 ${cls}`}
                >
                  <span className="inline-block px-2 py-0.5 rounded border border-current/25 font-mono text-[10px] font-black tracking-wider opacity-80">
                    {b.badge}
                  </span>
                  <p className="font-display text-sm font-extrabold text-[#0F2922]">{b.label}</p>
                  <p className="text-xs text-slate-600">{b.desc}</p>
                </button>
              );
            })}
          </div>

          {picked && (
            <div className="p-4 rounded-2xl bg-white border-2 border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-700">
                <strong>Căn cứ pháp lí:</strong> {cur.note}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-[#78350F] hover:bg-[#5B270A] text-xs font-bold text-white shrink-0 cursor-pointer whitespace-nowrap"
              >
                {step + 1 >= COURT_CASES.length ? 'Tổng kết phiên tòa' : 'Hồ sơ tiếp theo →'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
