import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Coins,
  Gamepad2,
  Gavel,
  Gem,
  Grid2x2,
  Hammer,
  Layers,
  PhoneCall,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Sparkles,
  TrafficCone,
  Trophy,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import oceanBackdropImg from '../assets/images/civora_ocean_backdrop_1794655120614.jpg';
import {
  BonusArcadeGameDef,
  EXPANDED_ARCADE_GAMES,
} from '../data/arcadeExpandedGamesData';
import {
  GradeLevel,
  LAW_MATCH_PAIRS,
  QuizQuestion,
  STUDY_LEVELS,
  StudyLevel,
  getQuestionStudyLevel,
  getStudyLevelMeta,
} from '../data/gdcdData';
import { ALL_QUIZ_QUESTIONS, matchesGradeText } from '../data/gdcdGrades789';
import { launchCelebrationConfetti } from '../utils/confettiFx';
import { ArcadeBonusGamePlayer } from './ArcadeBonusGamePlayer';
import {
  ArcadeBudgetSortGame,
  ArcadeFlipMemoryGame,
  ArcadeHotlineGame,
  ArcadeLawCourtGame,
  ArcadeObstacleRunnerGame,
  ArcadeProverbGame,
  ArcadeTrafficGame,
} from './ArcadeExtraGames';
import { GameCardArtwork } from './ArcadeGameArt';
import { MascotAvatarSvg } from './IslandIllustrations';

interface ArcadeViewProps {
  energyCount: number;
  crystals?: number;
  lockedGrade?: GradeLevel | null;
  onSpendEnergyAndEarn: (crystals: number, score: number) => void;
  onExchangeCrystals?: () => void;
  onCompleteGame?: () => void;
  onBack: () => void;
}

type ArcadeGameId = string;

type GameCategory = 'all' | 'grade-focus' | 'reflex' | 'law' | 'ethics';

interface ArcadeCatalogItem {
  id: string;
  number: string;
  title: string;
  category: 'reflex' | 'law' | 'ethics';
  grades: string;
  gradeFocusList: GradeLevel[];
  rewardText: string;
  description: string;
  accentBorder: string;
  icon: typeof Hammer;
}

const CORE_ARCADE_GAMES_CATALOG: ArcadeCatalogItem[] = [
  {
    id: 'whack',
    number: '01',
    title: 'Đập chuột Tin giả',
    category: 'reflex',
    grades: 'Khối 6–9',
    gradeFocusList: [6, 7, 8, 9],
    rewardText: '+Sao · +4–18 Kim cương',
    description: 'Phản xạ 20 giây đập nhanh tin giả, link lừa đảo và bảo vệ nguồn tin chính thống.',
    accentBorder: 'hover:border-rose-400',
    icon: Hammer,
  },
  {
    id: 'flip-memory',
    number: '02',
    title: 'Lật mảnh ghép Trí nhớ',
    category: 'ethics',
    grades: 'Khối 6–9',
    gradeFocusList: [6, 7, 8, 9],
    rewardText: '+4 Sao · +10 Kim cương',
    description: 'Lật thẻ tìm 6 cặp Khái niệm và Hành vi chuẩn mực GDCD trên bàn chơi xanh ngọc.',
    accentBorder: 'hover:border-amber-400',
    icon: Layers,
  },
  {
    id: 'obstacle',
    number: '03',
    title: 'Vượt chướng ngại vật',
    category: 'reflex',
    grades: 'Khối 6–9',
    gradeFocusList: [6, 7, 8, 9],
    rewardText: '+4 Sao · +12 Kim cương',
    description: 'Điều khiển linh vật CIVORA vượt 5 rào cản tình huống đời sống để cán đích.',
    accentBorder: 'hover:border-emerald-400',
    icon: ShieldAlert,
  },
  {
    id: 'match',
    number: '04',
    title: 'Ghép Tình huống & Luật',
    category: 'law',
    grades: 'Khối 6–9',
    gradeFocusList: [6, 7, 8, 9],
    rewardText: '+3 Sao · +8 Kim cương',
    description: 'Nối hành vi thực tế bên trái với điều luật và bài học tương ứng bên phải.',
    accentBorder: 'hover:border-sky-400',
    icon: Grid2x2,
  },
  {
    id: 'quiz',
    number: '05',
    title: `Đường đua ${ALL_QUIZ_QUESTIONS.length} câu`,
    category: 'law',
    grades: 'Khối 6–9',
    gradeFocusList: [6, 7, 8, 9],
    rewardText: '+2 Sao · +5 Kim cương / câu',
    description: 'Chinh phục chuỗi câu hỏi trắc nghiệm 5 cấp độ không lặp lại từ kho câu hỏi GDCD.',
    accentBorder: 'hover:border-violet-400',
    icon: Trophy,
  },
  {
    id: 'hotline',
    number: '06',
    title: 'Gọi đúng Số Khẩn Cấp',
    category: 'reflex',
    grades: 'Khối 6 · 7 · 8',
    gradeFocusList: [6, 7, 8],
    rewardText: '+Sao · +4–10 Kim cương',
    description: 'Tổng đài cứu hộ 111, 112, 113, 114, 115 — bấm đúng số khi tình huống nguy cấp xảy ra.',
    accentBorder: 'hover:border-rose-400',
    icon: PhoneCall,
  },
  {
    id: 'budget-sort',
    number: '07',
    title: 'Chi tiêu Thông minh',
    category: 'ethics',
    grades: 'Khối 7 · 8 · 9',
    gradeFocusList: [7, 8, 9],
    rewardText: '+Sao · +4–12 Kim cương',
    description: 'Phân loại các khoản chi vào 3 hũ: Cần thiết, Tiết kiệm dự phòng và Mong muốn.',
    accentBorder: 'hover:border-amber-400',
    icon: Coins,
  },
  {
    id: 'proverb',
    number: '08',
    title: 'Đoán Tục ngữ Đạo đức',
    category: 'ethics',
    grades: 'Khối 6–9',
    gradeFocusList: [6, 7, 8, 9],
    rewardText: '+Sao · +4–10 Kim cương',
    description: 'Hoàn thành câu tục ngữ, ca dao quen thuộc và giải mã bài học nhân cách.',
    accentBorder: 'hover:border-teal-400',
    icon: BookOpenCheck,
  },
  {
    id: 'traffic',
    number: '09',
    title: 'Thử thách Giao thông',
    category: 'reflex',
    grades: 'Khối 6 · 7',
    gradeFocusList: [6, 7],
    rewardText: '+Sao · +4–12 Kim cương',
    description: 'Nhận diện biển báo giao thông trực quan và chọn cách đi đường an toàn.',
    accentBorder: 'hover:border-cyan-400',
    icon: TrafficCone,
  },
  {
    id: 'law-court',
    number: '10',
    title: 'Tòa án Nhí 4 Vi phạm',
    category: 'law',
    grades: 'Khối 8 · 9',
    gradeFocusList: [8, 9],
    rewardText: '+Sao · +5–12 Kim cương',
    description: 'Phân loại hồ sơ vụ việc vào Vi phạm Hình sự, Hành chính, Dân sự hay Kỷ luật.',
    accentBorder: 'hover:border-indigo-400',
    icon: Gavel,
  },
];

const BONUS_BORDER_BY_CATEGORY: Record<BonusArcadeGameDef['category'], string> = {
  reflex: 'hover:border-cyan-400',
  law: 'hover:border-indigo-400',
  ethics: 'hover:border-amber-400',
};

const BONUS_ICON_BY_CATEGORY: Record<BonusArcadeGameDef['category'], typeof Hammer> = {
  reflex: Zap,
  law: Gavel,
  ethics: Sparkles,
};

const ARCADE_GAMES_CATALOG: ArcadeCatalogItem[] = [
  ...CORE_ARCADE_GAMES_CATALOG,
  ...EXPANDED_ARCADE_GAMES.map((g) => ({
    id: g.id,
    number: g.number,
    title: g.title,
    category: g.category,
    grades: `Lớp ${g.gradeTag}`,
    gradeFocusList: [g.gradeTag],
    rewardText: `+Sao · +${g.rewardCrystals} Kim cương`,
    description: g.description,
    accentBorder: BONUS_BORDER_BY_CATEGORY[g.category],
    icon: BONUS_ICON_BY_CATEGORY[g.category],
  })),
];

interface MoleHoleItem {
  id: number;
  text: string;
  isFakeNews: boolean;
}

const MOLE_POOL: Omit<MoleHoleItem, 'id'>[] = [
  { text: 'Link lạ trúng iPhone', isFakeNews: true },
  { text: 'Ảnh cắt ghép bôi nhọ bạn', isFakeNews: true },
  { text: 'Tin đồn nghỉ học vô căn cứ', isFakeNews: true },
  { text: 'Nhắn hỏi mã OTP của bố mẹ', isFakeNews: true },
  { text: 'Thông báo từ Cổng Sở GD', isFakeNews: false },
  { text: 'Bài học Quyền Trẻ em 2016', isFakeNews: false },
  { text: 'Hướng dẫn An toàn giao thông', isFakeNews: false },
  { text: 'Trích nguồn sách giáo khoa', isFakeNews: false },
];

function MoleCharacterSvg({ isFakeNews }: { isFakeNews: boolean }) {
  return (
    <svg
      viewBox="0 0 120 90"
      className="w-20 h-16 sm:w-24 sm:h-[72px] mx-auto drop-shadow-[0_3px_3px_rgba(0,0,0,0.22)] select-none"
      aria-hidden="true"
    >
      {/* Cute Mole Ears */}
      <circle cx="34" cy="28" r="10" fill={isFakeNews ? '#7C2D12' : '#92400E'} stroke="#451A03" strokeWidth="2.5" />
      <circle cx="34" cy="28" r="5" fill="#FDBA74" />
      <circle cx="86" cy="28" r="10" fill={isFakeNews ? '#7C2D12' : '#92400E'} stroke="#451A03" strokeWidth="2.5" />
      <circle cx="86" cy="28" r="5" fill="#FDBA74" />

      {/* Plump Mole Body & Head */}
      <path
        d="M28 84 C28 42, 36 18, 60 18 C84 18, 92 42, 92 84 Z"
        fill={isFakeNews ? '#8B4513' : '#B45309'}
        stroke="#451A03"
        strokeWidth="3"
      />
      {/* Soft Belly / Snout Patch */}
      <ellipse cx="60" cy="64" rx="22" ry="18" fill={isFakeNews ? '#FDE68A' : '#FEF3C7'} />

      {isFakeNews ? (
        <>
          {/* Mischievous Fake-News Headband & Sunglasses */}
          <path d="M35 30 Q60 22 85 30 L86 38 Q60 31 34 38 Z" fill="#E11D48" stroke="#881337" strokeWidth="2" />
          <text x="60" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
            TIN GIẢ!
          </text>
          {/* Sneaky Dark Shades */}
          <rect x="37" y="40" width="20" height="12" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <rect x="63" y="40" width="20" height="12" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <line x1="57" y1="45" x2="63" y2="45" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="41" y1="44" x2="47" y2="44" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="67" y1="44" x2="73" y2="44" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* Friendly Safety Cap for Official Source Mole */}
          <path d="M35 28 C40 10, 80 10, 85 28 Z" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
          <rect x="31" y="25" width="58" height="7" rx="3.5" fill="#059669" stroke="#065F46" strokeWidth="2" />
          <circle cx="60" cy="20" r="5" fill="#FFFFFF" />
          <path d="M57.5 20 L59.5 22 L63 18" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Bright Friendly Eyes */}
          <circle cx="47" cy="46" r="4.5" fill="#0F172A" />
          <circle cx="73" cy="46" r="4.5" fill="#0F172A" />
          <circle cx="45.5" cy="44.5" r="1.6" fill="#FFFFFF" />
          <circle cx="71.5" cy="44.5" r="1.6" fill="#FFFFFF" />
        </>
      )}

      {/* Pink Mole Nose */}
      <ellipse cx="60" cy="56" rx="7" ry="5" fill="#FB7185" stroke="#881337" strokeWidth="1.8" />
      <ellipse cx="58" cy="54.5" rx="2" ry="1.2" fill="#FFE4E6" />

      {/* Whiskers */}
      <line x1="25" y1="54" x2="41" y2="57" stroke="#451A03" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="24" y1="61" x2="40" y2="61" stroke="#451A03" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="95" y1="54" x2="79" y2="57" stroke="#451A03" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="96" y1="61" x2="80" y2="61" stroke="#451A03" strokeWidth="1.8" strokeLinecap="round" />

      {/* Smile / Buck Teeth */}
      {isFakeNews ? (
        <>
          <path d="M51 66 Q60 72 69 66" fill="none" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
          <rect x="56" y="67" width="3.5" height="4.5" rx="1" fill="#FFFFFF" stroke="#451A03" strokeWidth="1" />
          <rect x="60.5" y="67" width="3.5" height="4.5" rx="1" fill="#FFFFFF" stroke="#451A03" strokeWidth="1" />
        </>
      ) : (
        <path d="M52 65 Q60 72 68 65" fill="none" stroke="#065F46" strokeWidth="2.2" strokeLinecap="round" />
      )}

      {/* Cute Paws gripping the burrow rim */}
      <ellipse cx="33" cy="80" rx="9" ry="6" fill={isFakeNews ? '#A16207' : '#D97706'} stroke="#451A03" strokeWidth="2" />
      <ellipse cx="87" cy="80" rx="9" ry="6" fill={isFakeNews ? '#A16207' : '#D97706'} stroke="#451A03" strokeWidth="2" />
    </svg>
  );
}

const FAKE_MOLE_POOL = MOLE_POOL.filter((m) => m.isFakeNews);

function spawnHolesWave(): (MoleHoleItem | null)[] {
  const next: (MoleHoleItem | null)[] = [null, null, null, null, null, null];
  const slotOrder = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
  const waveCount = Math.random() < 0.45 ? 3 : 2;
  const baseId = Date.now();

  for (let i = 0; i < waveCount; i++) {
    const holeIdx = slotOrder[i];
    const sourcePool = i === 0 ? FAKE_MOLE_POOL : MOLE_POOL;
    const pick = sourcePool[Math.floor(Math.random() * sourcePool.length)];
    next[holeIdx] = { ...pick, id: baseId + i + 1 };
  }
  return next;
}

export function ArcadeView({
  energyCount,
  crystals = 0,
  lockedGrade = null,
  onSpendEnergyAndEarn,
  onExchangeCrystals,
  onCompleteGame,
  onBack,
}: ArcadeViewProps) {
  const [gameTab, setGameTab] = useState<ArcadeGameId>('hub');
  const [categoryFilter, setCategoryFilter] = useState<GameCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [playedGames, setPlayedGames] = useState<string[]>([]);

  // Whack-a-Fake-News game state
  const [whackPlaying, setWhackPlaying] = useState(false);
  const [whackTimeLeft, setWhackTimeLeft] = useState(20);
  const [whackScore, setWhackScore] = useState(0);
  const whackScoreRef = useRef(0);
  const [holes, setHoles] = useState<(MoleHoleItem | null)[]>([null, null, null, null, null, null]);
  const [whackNotice, setWhackNotice] = useState('');
  const [whackFeedback, setWhackFeedback] = useState<{ text: string; isPositive: boolean } | null>(null);
  const [holeSplash, setHoleSplash] = useState<{ idx: number; label: string; isPositive: boolean } | null>(null);

  // Match game state (2 rounds of 4 pairs each)
  const [matchRound, setMatchRound] = useState<0 | 1>(0);
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchError, setMatchError] = useState(false);

  // Quick Arena Quiz state
  const seenArenaIdsRef = useRef<Set<string>>(new Set());
  const [arenaLevel, setArenaLevel] = useState<'all' | StudyLevel>('all');
  const [arenaSeed, setArenaSeed] = useState(1);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [arenaStreak, setArenaStreak] = useState(0);

  const markPlayed = (id: string) => {
    setPlayedGames((prev) => (prev.includes(id) ? prev : [...prev, id]));
    onCompleteGame?.();
  };

  const rewardPlayer = (gameId: string, crystals: number, score: number) => {
    markPlayed(gameId);
    onSpendEnergyAndEarn(crystals, score);
    if (score >= 25 || crystals >= 10) {
      launchCelebrationConfetti('standard');
    }
  };

  useEffect(() => {
    whackScoreRef.current = whackScore;
  }, [whackScore]);

  // Countdown + Mole Spawner (depends ONLY on whackPlaying so intervals are never reset every second)
  useEffect(() => {
    if (!whackPlaying) return;

    const countdown = window.setInterval(() => {
      setWhackTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);

    const spawner = window.setInterval(() => {
      setHoles(spawnHolesWave());
    }, 1200);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(spawner);
    };
  }, [whackPlaying]);

  // End-of-round handler when timer reaches 0
  useEffect(() => {
    if (!whackPlaying || whackTimeLeft > 0) return;

    setWhackPlaying(false);
    setHoles([null, null, null, null, null, null]);
    setWhackFeedback(null);
    markPlayed('whack');

    const finalScore = whackScoreRef.current;
    if (finalScore > 0) {
      const crystalsEarned = Math.max(4, Math.min(18, Math.floor(finalScore / 10) * 2));
      onSpendEnergyAndEarn(crystalsEarned, finalScore);
      setWhackNotice(`Hết giờ! Bạn đạt ${finalScore} điểm bàn chơi, nhận +Sao & +${crystalsEarned} Kim cương!`);
    } else {
      setWhackNotice(`Hết giờ! Bạn đạt ${finalScore} điểm. Thử lại để kiếm thêm Kim cương nhé!`);
    }
  }, [whackPlaying, whackTimeLeft]);

  const startWhackGame = () => {
    whackScoreRef.current = 0;
    setWhackScore(0);
    setWhackTimeLeft(20);
    setWhackNotice('');
    setWhackFeedback(null);
    setHoleSplash(null);
    setHoles(spawnHolesWave());
    setWhackPlaying(true);
  };

  const handleWhackHole = (idx: number) => {
    if (!whackPlaying) return;
    const item = holes[idx];
    if (!item) return;

    setHoles((prev) => prev.map((h, i) => (i === idx ? null : h)));
    if (item.isFakeNews) {
      setWhackScore((s) => s + 15);
      setWhackFeedback({ text: `+15 điểm! Đập trúng chuột tin giả: "${item.text}"`, isPositive: true });
      setHoleSplash({ idx, label: 'BỐP! +15', isPositive: true });
    } else {
      setWhackScore((s) => Math.max(0, s - 10));
      setWhackFeedback({ text: `-10 điểm! Đập nhầm chuột chính thống: "${item.text}"`, isPositive: false });
      setHoleSplash({ idx, label: 'ÚI! -10', isPositive: false });
    }
    window.setTimeout(() => {
      setHoleSplash((cur) => (cur && cur.idx === idx ? null : cur));
    }, 520);
  };

  const activePairs = useMemo(
    () => LAW_MATCH_PAIRS.slice(matchRound * 4, matchRound * 4 + 4),
    [matchRound]
  );
  const shuffledLegal = useMemo(
    () => [...activePairs].sort((a, b) => a.legalMatch.localeCompare(b.legalMatch)),
    [activePairs]
  );
  const roundMatchedCount = activePairs.filter((p) => matchedIds.includes(p.id)).length;
  const roundCompleted = activePairs.length > 0 && roundMatchedCount === activePairs.length;

  const handlePickLegal = (legalId: string) => {
    if (!selectedConceptId || matchedIds.includes(legalId)) return;
    if (selectedConceptId === legalId) {
      const next = [...matchedIds, legalId];
      setMatchedIds(next);
      setSelectedConceptId(null);
      setMatchError(false);
      const nextRoundDone = activePairs.every((p) => next.includes(p.id));
      if (nextRoundDone) {
        rewardPlayer('match', 8, 25);
      }
    } else {
      setMatchError(true);
      window.setTimeout(() => setMatchError(false), 700);
    }
  };

  const handleResetMatch = () => {
    const roundIds = new Set(activePairs.map((p) => p.id));
    setMatchedIds((prev) => prev.filter((id) => !roundIds.has(id)));
    setSelectedConceptId(null);
    setMatchError(false);
  };

  const scopedQuizBank = useMemo(
    () =>
      lockedGrade
        ? ALL_QUIZ_QUESTIONS.filter((q) => matchesGradeText(q.grade, lockedGrade))
        : ALL_QUIZ_QUESTIONS,
    [lockedGrade]
  );

  const arenaQuestions = useMemo(() => {
    const pool =
      arenaLevel === 'all'
        ? [...scopedQuizBank]
        : scopedQuizBank.filter((q) => getQuestionStudyLevel(q) === arenaLevel);
    const basePool = pool.length > 0 ? pool : scopedQuizBank;
    const unseen = basePool.filter((q) => !seenArenaIdsRef.current.has(q.id));
    const seen = basePool.filter((q) => seenArenaIdsRef.current.has(q.id));
    const shuffleArr = (arr: QuizQuestion[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    return [...shuffleArr(unseen), ...shuffleArr(seen)];
  }, [arenaSeed, arenaLevel, scopedQuizBank]);

  const currentQuestion = arenaQuestions[qIdx % arenaQuestions.length];
  const currentQLevel = getStudyLevelMeta(getQuestionStudyLevel(currentQuestion));

  const handleAnswerArena = (optIdx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(optIdx);
    seenArenaIdsRef.current.add(currentQuestion.id);
    if (optIdx === currentQuestion.correctIndex) {
      const nextStreak = arenaStreak + 1;
      setArenaStreak(nextStreak);
      if (nextStreak >= 2) markPlayed('quiz');
      onSpendEnergyAndEarn(5, 15);
    } else {
      setArenaStreak(0);
    }
  };

  const handleNextArenaQuestion = () => {
    setPickedOpt(null);
    if (qIdx + 1 >= arenaQuestions.length) {
      seenArenaIdsRef.current.clear();
      setQIdx(0);
      setArenaSeed((s) => s + 1);
      return;
    }
    setQIdx((i) => i + 1);
  };

  const handleReshuffleArena = () => {
    setPickedOpt(null);
    setQIdx(0);
    setArenaSeed((s) => s + 1);
  };

  const visibleGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARCADE_GAMES_CATALOG.filter((g) => {
      const matchCat =
        categoryFilter === 'all'
          ? true
          : categoryFilter === 'grade-focus'
            ? lockedGrade
              ? g.gradeFocusList.includes(lockedGrade)
              : true
            : g.category === categoryFilter;
      const matchSearch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.number.includes(q);
      return matchCat && matchSearch;
    });
  }, [categoryFilter, searchQuery, lockedGrade]);

  const activeCatalogMeta = ARCADE_GAMES_CATALOG.find((g) => g.id === gameTab) ?? null;
  const activeBonusGame = useMemo(
    () => EXPANDED_ARCADE_GAMES.find((g) => g.id === gameTab) ?? null,
    [gameTab]
  );

  return (
    <div className="relative rounded-[28px] overflow-hidden border-[4px] border-[#8C5220] shadow-[0_24px_60px_-20px_rgba(15,41,34,0.45)] min-h-[760px]">
      {/* Illustrated Cyan Ocean World Backdrop matching CIVORA Islands */}
      <img
        src={oceanBackdropImg}
        alt="Đảo Trò chơi Công dân Nhí CIVORA"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-sky-900/10 via-sky-500/10 to-cyan-950/25 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 p-4 sm:p-6 space-y-5">
        {/* Top Wooden Navigation & Status Medallions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
              <span>Về Thế giới CIVORA</span>
            </button>

            {gameTab !== 'hub' && (
              <button
                type="button"
                onClick={() => setGameTab('hub')}
                className="px-4 py-2 rounded-xl civora-nav-active text-sm font-extrabold text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Kho {ARCADE_GAMES_CATALOG.length} Trò chơi</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-extrabold tabular-nums">
            <span className="civora-wood-panel px-3.5 py-1.5 rounded-full text-[#4B280A] inline-flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-600" />
              Đã thử {playedGames.length}/{ARCADE_GAMES_CATALOG.length} trò
            </span>
            <span className="civora-wood-panel px-3.5 py-1.5 rounded-full text-rose-700 inline-flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-rose-600" />
              Năng lượng {energyCount}/10
            </span>
          </div>
        </div>

        {/* Illustrated CIVORA Festival Arcade Header */}
        <section className="civora-wood-panel rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4 max-w-2xl">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-amber-50 to-amber-100 border-2 border-[#9C622D] flex items-center justify-center shrink-0 shadow-xs">
                <MascotAvatarSvg hasHat size={52} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-extrabold tracking-wide text-[#99531A]">
                  ĐẤU TRƯỜNG TRÒ CHƠI CIVORA · {lockedGrade ? `CHƯƠNG TRÌNH GDCD LỚP ${lockedGrade}` : 'CHƯƠNG TRÌNH GDCD THCS'}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#4B280A]">
                  {activeCatalogMeta
                    ? `Trò ${activeCatalogMeta.number}: ${activeCatalogMeta.title}`
                    : `Kho ${ARCADE_GAMES_CATALOG.length} Trò chơi Công dân Nhí`}
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-[#5C3412] leading-relaxed">
                  {activeCatalogMeta
                    ? activeCatalogMeta.description
                    : `Khám phá trọn bộ ${ARCADE_GAMES_CATALOG.length} trò chơi GDCD tương tác (Phản xạ, Tình huống, Phân loại, Ghép luật, Xếp bước) để tích Sao & Kim cương!`}
                </p>
              </div>
            </div>

            {gameTab === 'hub' && (
              <div className="space-y-2.5 shrink-0 w-full lg:w-auto">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#8C5220] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Tìm nhanh trong ${ARCADE_GAMES_CATALOG.length} trò chơi...`}
                    aria-label="Tìm kiếm trò chơi GDCD"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-[#C58D53] bg-white text-xs sm:text-sm font-semibold text-[#4B280A] focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4E6CE] border-2 border-[#C58D53]">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${ARCADE_GAMES_CATALOG.length})` },
                      ...(lockedGrade
                        ? [{ id: 'grade-focus' as GameCategory, label: `Trọng tâm Lớp ${lockedGrade}` }]
                        : []),
                      { id: 'reflex', label: 'Phản xạ' },
                      { id: 'law', label: 'Trí tuệ & Luật' },
                      { id: 'ethics', label: 'Đạo đức & Chi tiêu' },
                    ] as { id: GameCategory; label: string }[]
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                        categoryFilter === cat.id
                          ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                          : 'text-[#5C3412] hover:bg-white/80'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Clean Single-Row Horizontal Dock Switcher when playing a game */}
          {gameTab !== 'hub' && (
            <div className="pt-3 border-t-2 border-[#DFC29D] flex items-center gap-2 overflow-x-auto pb-1">
              {ARCADE_GAMES_CATALOG.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGameTab(g.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap shrink-0 border ${
                    gameTab === g.id
                      ? 'civora-nav-active text-white border-[#78350F]'
                      : 'bg-white/85 hover:bg-white border-[#C58D53] text-[#4B280A]'
                  }`}
                >
                  {g.number}. {g.title}
                </button>
              ))}
            </div>
          )}

          {/* Self-earned Kim cương -> 100 Exchange Bar */}
          <div className="pt-3.5 border-t-2 border-[#DFC29D] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[240px]">
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#4B280A] tabular-nums whitespace-nowrap">
                <Gem className="w-4 h-4 text-purple-600 fill-purple-400" />
                Kho Kim cương: {crystals}/100
              </span>
              <div className="flex-1 max-w-xs h-3.5 rounded-full bg-[#EAD6B3] border border-[#9C622D] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-amber-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, crystals)}%` }}
                />
              </div>
            </div>

            {onExchangeCrystals && (
              <button
                type="button"
                disabled={crystals < 100}
                onClick={onExchangeCrystals}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all border-2 ${
                  crystals >= 100
                    ? 'bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-105 border-emerald-950 text-white shadow-sm cursor-pointer'
                    : 'bg-white/75 border-[#DFC29D] text-[#8C5220] cursor-not-allowed'
                }`}
              >
                {crystals >= 100
                  ? 'Đổi 100 Kim cương → Giấy chứng nhận (+1đ 15p)'
                  : `Cần thêm ${100 - crystals} Kim cương để đổi +100 Điểm`}
              </button>
            )}
          </div>
        </section>

        {/* HUB GALLERY OF ALL 10 GAMES WITH ILLUSTRATED ISLAND CARDS & 3D PRESS BUTTONS */}
        {gameTab === 'hub' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {visibleGames.map((game) => {
              const hasPlayed = playedGames.includes(game.id);
              const Icon = game.icon;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setGameTab(game.id)}
                  className={`civora-island-card group text-left rounded-3xl p-3.5 flex flex-col justify-between gap-3 cursor-pointer border-2 ${game.accentBorder}`}
                >
                  <div className="space-y-3 w-full">
                    {/* Top Game Ribbon */}
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#4B280A] tabular-nums">
                        <Icon className="w-3.5 h-3.5 text-[#99531A]" />
                        Trò {game.number} · {lockedGrade ? `Lớp ${lockedGrade}` : game.grades}
                      </span>
                      <span
                        className={`text-[11px] font-extrabold ${
                          hasPlayed ? 'text-emerald-700' : 'text-[#99531A]'
                        }`}
                      >
                        {hasPlayed ? 'Đã thử ✓' : game.rewardText}
                      </span>
                    </div>

                    {/* Custom Illustrated Viewport */}
                    <div className="h-36 w-full rounded-2xl overflow-hidden border-2 border-[#C58D53] bg-sky-50 group-hover:scale-[1.02] transition-transform shadow-inner">
                      <GameCardArtwork gameId={game.id} />
                    </div>

                    {/* Title & Description */}
                    <div className="px-1 space-y-1">
                      <h2 className="font-display text-lg font-extrabold text-[#4B280A] leading-snug">
                        {game.title}
                      </h2>
                      <p className="text-xs font-medium text-[#5C3412] leading-relaxed line-clamp-2">
                        {game.description}
                      </p>
                    </div>
                  </div>

                  {/* 3D Tactile Play Footer */}
                  <div className="pt-2 border-t border-[#DFC29D] flex items-center justify-between gap-2 w-full">
                    <span className="text-[11px] font-bold text-[#7A4B21]">
                      {hasPlayed ? 'Chơi lại kiếm thêm' : 'Sẵn sàng chinh phục'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#FFBD33] via-[#F59E0B] to-[#D97706] border-2 border-[#78350F] shadow-[0_3px_0_#78350F] text-white text-xs font-extrabold group-hover:brightness-105 whitespace-nowrap">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Vào chơi
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

      {/* GAME 1: WHACK A FAKE NEWS (ILLUSTRATED TURF ARENA) */}
      {gameTab === 'whack' && (
        <div className="rounded-3xl border-[3px] border-rose-300 bg-gradient-to-b from-rose-50/70 via-white to-emerald-50/50 p-6 space-y-5 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-rose-200/70 pb-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <Hammer className="w-5 h-5 text-rose-600" />
                <span>Đập chuột Tin giả — Bảo vệ Công dân số</span>
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Đập nhanh ô chứa <strong>tin giả / link lừa đảo / bôi nhọ</strong> (+15 điểm). Tránh nhấn nhầm nguồn tin chính thống (-10 điểm)!
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0 tabular-nums text-sm font-extrabold">
              <span className="px-3.5 py-1.5 rounded-xl bg-white border-2 border-amber-300 text-amber-800 shadow-2xs">
                Còn {whackTimeLeft}s
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-white border-2 border-emerald-300 text-emerald-800 shadow-2xs">
                {whackScore} điểm
              </span>
            </div>
          </div>

          {whackPlaying && (
            <div className="space-y-2">
              <div className="h-3 rounded-full bg-rose-100 border border-rose-200 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-1000"
                  style={{ width: `${Math.round((whackTimeLeft / 20) * 100)}%` }}
                />
              </div>
              {whackFeedback && (
                <div
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border ${
                    whackFeedback.isPositive
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  {whackFeedback.text}
                </div>
              )}
            </div>
          )}

          {whackNotice && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-sm font-bold text-emerald-900">
              {whackNotice}
            </div>
          )}

          {!whackPlaying ? (
            <div className="py-10 rounded-3xl bg-gradient-to-b from-sky-50 to-emerald-50 border-2 border-emerald-200 text-center space-y-4">
              <div className="w-40 h-24 mx-auto">
                <GameCardArtwork gameId="whack" />
              </div>
              <p className="font-display text-xl font-extrabold text-[#0F2922]">
                Sẵn sàng lọc sạch tin giả trong 20 giây?
              </p>
              <button
                type="button"
                onClick={startWhackGame}
                className="px-7 py-3 rounded-2xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-2 border-[#78350F] shadow-[0_5px_0_#78350F] hover:brightness-105 active:translate-y-0.5 text-sm font-extrabold text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Bắt đầu đập tin giả</span>
              </button>
            </div>
          ) : (
            <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-b from-[#86EFAC] via-[#4ADE80] to-[#22C55E] border-[3px] border-[#15803D] shadow-[inset_0_4px_12px_rgba(255,255,255,0.45)] grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
              {holes.map((hole, idx) => {
                const splash = holeSplash && holeSplash.idx === idx ? holeSplash : null;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleWhackHole(idx)}
                    className={`group relative h-40 sm:h-44 rounded-3xl p-2.5 flex flex-col items-center justify-end text-center transition-all cursor-pointer select-none overflow-hidden border-2 ${
                      hole
                        ? hole.isFakeNews
                          ? 'bg-gradient-to-b from-amber-100/90 to-[#86EFAC]/70 border-rose-500 shadow-[0_6px_0_#E11D48] -translate-y-0.5'
                          : 'bg-gradient-to-b from-emerald-50/90 to-[#86EFAC]/70 border-emerald-600 shadow-[0_6px_0_#059669] -translate-y-0.5'
                        : 'bg-[#16A34A]/35 border-[#15803D]/40'
                    }`}
                  >
                    {/* Instant Hit Feedback Pop */}
                    {splash && (
                      <span
                        className={`absolute top-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full text-xs font-black shadow-md transition-transform scale-105 ${
                          splash.isPositive
                            ? 'bg-amber-400 text-[#4B280A] border border-amber-700'
                            : 'bg-rose-600 text-white border border-rose-900'
                        }`}
                      >
                        {splash.label}
                      </span>
                    )}

                    {/* Dark Burrow Pit in Background */}
                    <div
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[82%] h-10 rounded-[100%] bg-gradient-to-b from-[#3E2723] to-[#1F120E] border-2 border-[#5D4037] shadow-inner"
                      aria-hidden="true"
                    />

                    {hole ? (
                      <div className="relative z-10 flex flex-col items-center justify-end w-full pb-1">
                        {/* Real Cartoon Mole SVG popping out of burrow */}
                        <div className="transition-transform duration-150 group-hover:scale-105 group-active:scale-95 -mb-2">
                          <MoleCharacterSvg isFakeNews={hole.isFakeNews} />
                        </div>

                        {/* Mole Held Signboard */}
                        <div
                          className={`w-full px-2.5 py-1.5 rounded-xl border-2 shadow-sm text-center ${
                            hole.isFakeNews
                              ? 'bg-rose-600 border-rose-900 text-white'
                              : 'bg-white border-emerald-600 text-emerald-950'
                          }`}
                        >
                          <span className="block font-display text-xs sm:text-[13px] font-extrabold leading-tight line-clamp-2">
                            {hole.text}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="relative z-10 pb-3 text-[11px] font-bold text-[#14532D]/70">
                        Hang #{idx + 1}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GAME 4 (MATCH: DUAL LAW BOARD) */}
      {gameTab === 'match' && (
        <div className="rounded-[28px] border-[3px] border-[#0284C7] bg-gradient-to-b from-[#F0F9FF] via-white to-[#EEF2FF]/60 p-5 sm:p-6 space-y-5 shadow-[0_14px_34px_-16px_rgba(2,132,199,0.28)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-200/80 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
                  <line x1="20" y1="7" x2="20" y2="33" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                  <line x1="9" y1="13" x2="31" y2="13" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M9 13 L6 23 Q9 26 12 23 Z" fill="#FDE047" />
                  <path d="M31 13 L28 23 Q31 26 34 23 Z" fill="#FDE047" />
                  <rect x="13" y="32" width="14" height="3.5" rx="1.5" fill="currentColor" />
                </svg>
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2922]">
                  Nối Tình huống thực tế &amp; Căn cứ Pháp luật
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                  Hiệp {matchRound + 1}/2 · Đã ghép {roundMatchedCount}/{activePairs.length} cặp · Thưởng +3 Sao &amp; +8 Kim cương
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMatchRound(0);
                  setSelectedConceptId(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border whitespace-nowrap ${
                  matchRound === 0
                    ? 'bg-[#0F2922] border-[#0F2922] text-white'
                    : 'bg-white border-slate-300 hover:bg-slate-50 text-slate-700'
                }`}
              >
                Hiệp 1 (4 cặp)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatchRound(1);
                  setSelectedConceptId(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border whitespace-nowrap ${
                  matchRound === 1
                    ? 'bg-[#0F2922] border-[#0F2922] text-white'
                    : 'bg-white border-slate-300 hover:bg-slate-50 text-slate-700'
                }`}
              >
                Hiệp 2 (4 cặp)
              </button>
              <button
                type="button"
                onClick={handleResetMatch}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Chơi lại</span>
              </button>
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-sky-100 border border-sky-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${activePairs.length ? Math.round((roundMatchedCount / activePairs.length) * 100) : 0}%` }}
            />
          </div>

          {matchError && (
            <p className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-xs font-bold text-rose-800">
              Cặp này chưa khớp rồi! Hãy đối chiếu kỹ hành vi và điều luật tương ứng.
            </p>
          )}

          {roundCompleted && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-emerald-900 inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Xuất sắc! Hoàn thành Hiệp {matchRound + 1} (+3 Sao ★ · +8 Kim cương).
              </p>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                  <Gem className="w-4 h-4" /> +8 Kim cương
                </span>
                {matchRound === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMatchRound(1);
                      setSelectedConceptId(null);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    Sang Hiệp 2 →
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold text-sky-900 px-1">1. CHỌN TÌNH HUỐNG THỰC TẾ</p>
              {activePairs.map((item, idx) => {
                const isMatched = matchedIds.includes(item.id);
                const isSelected = selectedConceptId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => setSelectedConceptId(item.id)}
                    className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-semibold flex items-center justify-between gap-3 transition-all ${
                      isMatched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-85 cursor-default'
                        : isSelected
                          ? 'bg-sky-600 border-sky-800 text-white shadow-[0_4px_0_#075985] cursor-pointer -translate-y-0.5'
                          : 'bg-white border-slate-200 hover:border-sky-400 text-[#0F2922] shadow-[0_3px_0_#CBD5E1] cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-xs font-extrabold w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{item.concept}</span>
                    </span>
                    {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold text-indigo-900 px-1">2. CHỌN CĂN CỨ PHÁP LUẬT</p>
              {shuffledLegal.map((item, idx) => {
                const isMatched = matchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handlePickLegal(item.id)}
                    className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-semibold flex items-center justify-between gap-3 transition-all ${
                      isMatched
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-85 cursor-default'
                        : selectedConceptId
                          ? 'bg-white border-indigo-300 hover:border-indigo-600 text-[#0F2922] shadow-[0_3px_0_#A5B4FC] cursor-pointer'
                          : 'bg-white/85 border-indigo-200 text-[#0F2922] shadow-[0_3px_0_#C7D2FE] cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-extrabold w-7 h-7 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{item.legalMatch}</span>
                    </span>
                    {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME 5 (QUIZ RACE ARENA) */}
      {gameTab === 'quiz' && (
        <div className="rounded-[28px] border-[3px] border-[#7C3AED] bg-gradient-to-b from-[#F5F3FF] via-white to-[#F0F9FF]/50 p-5 sm:p-6 space-y-5 max-w-4xl shadow-[0_14px_34px_-16px_rgba(124,58,237,0.28)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-violet-200/80">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-violet-950 mr-1">Cấp độ ôn:</span>
              <button
                type="button"
                onClick={() => {
                  setArenaLevel('all');
                  setQIdx(0);
                  setPickedOpt(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border whitespace-nowrap ${
                  arenaLevel === 'all'
                    ? 'bg-[#0F2922] border-[#0F2922] text-white'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                Tất cả ({scopedQuizBank.length})
              </button>
              {STUDY_LEVELS.map((lv) => (
                <button
                  key={lv.level}
                  type="button"
                  onClick={() => {
                    setArenaLevel(lv.level);
                    setQIdx(0);
                    setPickedOpt(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border whitespace-nowrap ${
                    arenaLevel === lv.level
                      ? 'bg-violet-700 border-violet-900 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReshuffleArena}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Xáo đề</span>
              </button>
              <span className="font-mono text-xs font-extrabold px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-300 text-amber-950 tabular-nums whitespace-nowrap">
                Chuỗi đúng: {arenaStreak} ★
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-violet-900 tabular-nums">
              <span>
                Câu {(qIdx % arenaQuestions.length) + 1} / {arenaQuestions.length} · {currentQLevel.shortLabel}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-violet-100 text-violet-900 font-extrabold">
                {currentQuestion.grade}
              </span>
            </div>
            <div className="h-2 rounded-full bg-violet-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((((qIdx % arenaQuestions.length) + 1) / arenaQuestions.length) * 100))}%`,
                }}
              />
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white border-2 border-violet-200 shadow-xs">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2922] leading-snug">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = pickedOpt === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              let bg = 'bg-white border-slate-200 hover:border-violet-400 text-[#0F2922] shadow-[0_4px_0_#CBD5E1]';
              if (pickedOpt !== null) {
                if (isCorrect) bg = 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-[0_4px_0_#10B981]';
                else if (isPicked) bg = 'bg-rose-50 border-rose-400 text-rose-900';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={pickedOpt !== null}
                  onClick={() => handleAnswerArena(idx)}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-semibold flex items-start gap-3 transition-all ${
                    pickedOpt !== null ? 'cursor-default' : 'cursor-pointer active:translate-y-0.5'
                  } ${bg}`}
                >
                  <span className="font-mono text-xs font-extrabold w-7 h-7 rounded-lg bg-violet-100 text-violet-900 flex items-center justify-center shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {pickedOpt !== null && (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[#0F2922] space-y-1">
                <p className="font-extrabold">
                  {pickedOpt === currentQuestion.correctIndex
                    ? 'Chính xác! +2 Sao ★ & +5 Kim cương'
                    : `Chưa đúng. Đáp án đúng là ${String.fromCharCode(
                        65 + currentQuestion.correctIndex
                      )}.`}
                </p>
                <p className="text-slate-700">{currentQuestion.explanation}</p>
              </div>
              <button
                type="button"
                onClick={handleNextArenaQuestion}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border border-[#78350F] text-xs font-extrabold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Câu tiếp theo →
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAMES 2, 3, 6, 7, 8, 9, 10 */}
      {gameTab === 'flip-memory' && (
        <ArcadeFlipMemoryGame
          onReward={(c, s) => rewardPlayer('flip-memory', c, s)}
          onCompleteGame={() => markPlayed('flip-memory')}
        />
      )}
      {gameTab === 'obstacle' && (
        <ArcadeObstacleRunnerGame
          lockedGrade={lockedGrade}
          onReward={(c, s) => rewardPlayer('obstacle', c, s)}
          onCompleteGame={() => markPlayed('obstacle')}
        />
      )}
      {gameTab === 'hotline' && (
        <ArcadeHotlineGame
          onReward={(c, s) => rewardPlayer('hotline', c, s)}
          onCompleteGame={() => markPlayed('hotline')}
        />
      )}
      {gameTab === 'budget-sort' && (
        <ArcadeBudgetSortGame
          onReward={(c, s) => rewardPlayer('budget-sort', c, s)}
          onCompleteGame={() => markPlayed('budget-sort')}
        />
      )}
      {gameTab === 'proverb' && (
        <ArcadeProverbGame
          onReward={(c, s) => rewardPlayer('proverb', c, s)}
          onCompleteGame={() => markPlayed('proverb')}
        />
      )}
      {gameTab === 'traffic' && (
        <ArcadeTrafficGame
          onReward={(c, s) => rewardPlayer('traffic', c, s)}
          onCompleteGame={() => markPlayed('traffic')}
        />
      )}
      {gameTab === 'law-court' && (
        <ArcadeLawCourtGame
          onReward={(c, s) => rewardPlayer('law-court', c, s)}
          onCompleteGame={() => markPlayed('law-court')}
        />
      )}
      {activeBonusGame && (
        <ArcadeBonusGamePlayer
          key={activeBonusGame.id}
          game={activeBonusGame}
          lockedGrade={lockedGrade}
          onReward={(c, s) => rewardPlayer(activeBonusGame.id, c, s)}
          onCompleteGame={() => markPlayed(activeBonusGame.id)}
          onBackToHub={() => setGameTab('hub')}
        />
      )}
      </div>
    </div>
  );
}
