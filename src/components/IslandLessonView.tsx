import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Gavel,
  Gem,
  Grid2x2,
  HeartHandshake,
  Layers,
  Link2,
  Lock,
  Map as MapIcon,
  PhoneCall,
  Play,
  Puzzle,
  RotateCw,
  Scale,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Star,
  Swords,
  Target,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import oceanBackdropImg from '../assets/images/civora_ocean_backdrop_1794655120614.jpg';
import islandCitizenAltImg from '../assets/images/island_citizen_art_1794655122943.jpg';
import islandCitizenImg from '../assets/images/island_citizen_art_1794655833041.jpg';
import islandHeritageAltImg from '../assets/images/island_heritage_art_1794655122885.jpg';
import islandHeritageImg from '../assets/images/island_heritage_art_1794655831884.jpg';
import islandPersonalityImg from '../assets/images/island_personality_art_1794655121598.jpg';
import islandSharingImg from '../assets/images/island_sharing_art_1794655121788.jpg';
import {
  GROWTH_STAGES,
  GradeLevel,
  IslandId,
  IslandZone,
  LEARNING_ISLANDS,
  LearningIsland,
  PillarId,
  STUDY_LEVELS,
  getStageForPoints,
} from '../data/gdcdData';
import {
  ALL_FLASHCARDS_GDCD,
  ALL_QUIZ_QUESTIONS,
  getIslandZonesByGrade,
  getZoneGameContent,
} from '../data/gdcdGrades789';
import {
  StageArenaCanvas,
  StageMilestoneConfig,
  StageStepKey,
} from './StageArenaCanvas';
import {
  BuildCivicSentenceGame,
  CivicCourtVerdictGame,
  DirectPairConnectGame,
  FlipPuzzleGame,
  HeritageProverbGame,
  HotlineRescueGame,
  MoralMirrorGame,
  ObstacleCourseGame,
  SharingJarSortGame,
  SpotTheRightActionGame,
  TrueFalseSprintGame,
} from './StageMiniGames';

interface IslandLessonViewProps {
  island: LearningIsland;
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  initialZoneId?: string | null;
  resetNonce?: number;
  totalScore: number;
  completedZones: string[];
  onEarnStageStar?: (zoneId: string, step: StageStepKey) => void;
  onCompleteZone: (zone: IslandZone) => void;
  onOpenIsland?: (islandId: IslandId) => void;
  onChangeGrade?: (grade: GradeLevel) => void;
  onBack: () => void;
}

type IslandViewTab = 'map' | 'trail' | 'flashcards' | 'matrix';
type MatrixScope = 'current' | 'all';

interface LessonFlashcard {
  id: string;
  tag: string;
  front: string;
  back: string;
  example?: string;
}

interface StageBlueprint {
  badgeLabel: string;
  milestones: StageMilestoneConfig[];
}

const NODE_COORDS: { left: string; top: string }[] = [
  { left: '40%', top: '11.5%' },
  { left: '34%', top: '31%' },
  { left: '64%', top: '31%' },
  { left: '48%', top: '51%' },
  { left: '38%', top: '71%' },
];

const ISLAND_ARENA_OFFSET: Record<IslandId, number> = {
  'dao-duc': 0,   // Starts in Meadow Castle S-Curve
  'se-chia': 2,   // Starts in Coral Archipelago Lagoon
  'di-san': 1,    // Starts in Sunlit Mountain Ascent
  'phap-luat': 3, // Starts in Emerald Citadel Ring
};

const ISLAND_SIGNATURE_CTA: Record<
  IslandId,
  { label: string; step: StageStepKey; icon: typeof Swords }
> = {
  'dao-duc': { label: 'Gương soi Nhân cách', step: 'moral-mirror', icon: Scale },
  'se-chia': { label: 'Tổng đài 111–115', step: 'hotline-dispatch', icon: PhoneCall },
  'di-san': { label: 'Giải mã Tục ngữ', step: 'heritage-proverb', icon: ScrollText },
  'phap-luat': { label: 'Phiên tòa Nhí', step: 'civic-court', icon: Gavel },
};

const ISLAND_STAGE_BLUEPRINTS: Record<IslandId, StageBlueprint[]> = {
  'dao-duc': [
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Gương soi Nhân cách & Bản lĩnh Đạo đức',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Đọc bài', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Phẩm chất trọng tâm', icon: BookOpen },
        { key: 'moral-mirror', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Gương soi', modalTitle: 'Tuần 1 · Ải 2 · Gương soi Nhân cách · Đánh bại Cám dỗ', icon: Scale },
        { key: 'flip', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Lật thẻ', modalTitle: 'Tuần 1 · Ải 3 · Lật mảnh ghép Gương sáng', icon: Layers },
        { key: 'true-false', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Đúng/Sai', modalTitle: 'Tuần 1 · Ải 4 · Phản xạ Đúng / Sai Đạo đức', icon: ThumbsUp },
        { key: 'sentence-build', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Xếp mảnh ghép Thông điệp Sống đẹp', icon: Puzzle },
        { key: 'obstacle', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Vượt rào', modalTitle: 'Tuần 2 · Ải 6 · Vượt chướng ngại vật Thói quen xấu', icon: Swords },
        { key: 'pair-connect', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Nối cột', modalTitle: 'Tuần 2 · Ải 7 · Ghép đôi Phẩm chất – Hành vi', icon: Link2 },
        { key: 'spot-actions', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Săn việc tốt', modalTitle: 'Tuần 2 · Ải 8 · Săn 3 Hành động Sống đẹp', icon: Target },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Vận dụng', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Vận dụng GDCD', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Thông điệp Sống đẹp & Gương sáng',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Điểm tựa', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Kiến thức trọng tâm', icon: BookOpen },
        { key: 'sentence-build', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Xếp chữ', modalTitle: 'Tuần 1 · Ải 2 · Xếp mảnh ghép Thông điệp Sống đẹp', icon: Puzzle },
        { key: 'moral-mirror', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Gương soi', modalTitle: 'Tuần 1 · Ải 3 · Gương soi Nhân cách · Đánh bại Cám dỗ', icon: Scale },
        { key: 'flip', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Lật thẻ', modalTitle: 'Tuần 1 · Ải 4 · Lật mảnh ghép Gương sáng', icon: Layers },
        { key: 'pair-connect', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Ghép đôi Đức tính – Biểu hiện', icon: Link2 },
        { key: 'true-false', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Đúng/Sai', modalTitle: 'Tuần 2 · Ải 6 · Phản xạ Đúng / Sai Siêu tốc', icon: ThumbsUp },
        { key: 'spot-actions', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Săn việc tốt', modalTitle: 'Tuần 2 · Ải 7 · Săn 3 Hành động Chuẩn mực', icon: Target },
        { key: 'obstacle', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Vượt rào', modalTitle: 'Tuần 2 · Ải 8 · Vượt chướng ngại vật Cám dỗ', icon: Swords },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Tình huống', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Xử lý Tình huống', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
  ],
  'se-chia': [
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · 3 Hũ Sẻ chia & Tổng đài Cứu hộ 111–115',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Khai mở', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Kỹ năng Sẻ chia & Tự chủ', icon: BookOpen },
        { key: 'budget-jar', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · 3 Hũ Sẻ chia', modalTitle: 'Tuần 1 · Ải 2 · Quầy 3 Hũ Sẻ chia & Chi tiêu Thông minh', icon: Coins },
        { key: 'hotline-dispatch', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Tổng đài 111', modalTitle: 'Tuần 1 · Ải 3 · Tổng đài Cứu hộ Khẩn cấp 111–115', icon: PhoneCall },
        { key: 'true-false', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Đúng/Sai', modalTitle: 'Tuần 1 · Ải 4 · Phản xạ Kỹ năng Sống & Tài chính', icon: ThumbsUp },
        { key: 'sentence-build', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Xếp Thông điệp Yêu thương', icon: Puzzle },
        { key: 'spot-actions', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Săn việc tốt', modalTitle: 'Tuần 2 · Ải 6 · Săn 3 Hành động Yêu thương', icon: Target },
        { key: 'pair-connect', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Nối cột', modalTitle: 'Tuần 2 · Ải 7 · Ghép đôi Cảm thông – Hành động', icon: Link2 },
        { key: 'flip', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Lật thẻ', modalTitle: 'Tuần 2 · Ải 8 · Lật thẻ Kỹ năng An toàn & Sẻ chia', icon: Layers },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Tình huống', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Ứng phó Tình huống', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Cầu nối Yêu thương & Nối đôi Cảm thông',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Đọc bài', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Kiến thức trọng tâm', icon: BookOpen },
        { key: 'hotline-dispatch', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Tổng đài 111', modalTitle: 'Tuần 1 · Ải 2 · Tổng đài Cứu hộ Khẩn cấp 111–115', icon: PhoneCall },
        { key: 'pair-connect', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Nối cột', modalTitle: 'Tuần 1 · Ải 3 · Ghép đôi Cảm thông – Hành động', icon: Link2 },
        { key: 'budget-jar', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · 3 Hũ Sẻ chia', modalTitle: 'Tuần 1 · Ải 4 · Phân loại 3 Hũ Sẻ chia & Tiết kiệm', icon: HeartHandshake },
        { key: 'flip', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Lật mảnh ghép Sẻ chia', icon: Layers },
        { key: 'obstacle', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Vượt rào', modalTitle: 'Tuần 2 · Ải 6 · Vượt rào Tâm lý & Thói quen tiêu hoang', icon: Swords },
        { key: 'spot-actions', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Săn việc tốt', modalTitle: 'Tuần 2 · Ải 7 · Săn 3 Hành động Cộng đồng', icon: Target },
        { key: 'sentence-build', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Xếp chữ', modalTitle: 'Tuần 2 · Ải 8 · Xếp Thông điệp Tự chủ', icon: Puzzle },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Trắc nghiệm', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Vận dụng Sẻ chia', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
  ],
  'di-san': [
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Cuộn giấy Tục ngữ & Săn Nét đẹp Di sản',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Đọc bài', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Giá trị Truyền thống', icon: BookOpen },
        { key: 'heritage-proverb', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Giải mã Tục ngữ', modalTitle: 'Tuần 1 · Ải 2 · Cuộn giấy Giải mã Tục ngữ & Di sản', icon: ScrollText },
        { key: 'flip', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Lật Cổ vật', modalTitle: 'Tuần 1 · Ải 3 · Lật mảnh ghép Văn hóa – Di sản', icon: Layers },
        { key: 'spot-actions', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Săn Di sản', modalTitle: 'Tuần 1 · Ải 4 · Săn 3 Hành động Giữ gìn Truyền thống', icon: Target },
        { key: 'sentence-build', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Xếp Thông điệp Tự hào Dân tộc', icon: Puzzle },
        { key: 'pair-connect', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Nối Di sản', modalTitle: 'Tuần 2 · Ải 6 · Ghép đôi Di sản – Hành động Bảo tồn', icon: Link2 },
        { key: 'true-false', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Đúng/Sai', modalTitle: 'Tuần 2 · Ải 7 · Phản xạ Đúng / Sai về Truyền thống', icon: ThumbsUp },
        { key: 'obstacle', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Vượt dốc Xanh', modalTitle: 'Tuần 2 · Ải 8 · Vượt chướng ngại vật Bảo vệ Di sản', icon: Swords },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Trắc nghiệm', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Vận dụng Văn hóa', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Sử xanh Đất Việt & Vượt dốc Xanh',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Khai mở', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Kiến thức trọng tâm', icon: BookOpen },
        { key: 'sentence-build', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Xếp dòng Sử', modalTitle: 'Tuần 1 · Ải 2 · Xếp Thông điệp Quê hương Đất nước', icon: Puzzle },
        { key: 'heritage-proverb', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Giải mã Tục ngữ', modalTitle: 'Tuần 1 · Ải 3 · Cuộn giấy Giải mã Tục ngữ & Di sản', icon: ScrollText },
        { key: 'obstacle', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Vượt dốc Xanh', modalTitle: 'Tuần 1 · Ải 4 · Vượt chướng ngại vật Bảo vệ Di sản', icon: Swords },
        { key: 'true-false', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Phản xạ Đúng / Sai Truyền thống', icon: ThumbsUp },
        { key: 'flip', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Lật Cổ vật', modalTitle: 'Tuần 2 · Ải 6 · Lật mảnh ghép Giá trị Di sản', icon: Layers },
        { key: 'pair-connect', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Nối cột', modalTitle: 'Tuần 2 · Ải 7 · Ghép đôi Truyền thống – Việc làm', icon: Link2 },
        { key: 'spot-actions', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Săn Di sản', modalTitle: 'Tuần 2 · Ải 8 · Săn 3 Hành động Sống Xanh', icon: Target },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Tình huống', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Vận dụng Bảo tồn', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
  ],
  'phap-luat': [
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Phiên tòa Nhí & Nối đôi Điều luật',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Đọc luật', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Quyền & Nghĩa vụ Công dân', icon: BookOpen },
        { key: 'civic-court', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Phiên tòa Nhí', modalTitle: 'Tuần 1 · Ải 2 · Phiên tòa Nhí · Đóng mộc Phán quyết', icon: Gavel },
        { key: 'pair-connect', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Nối Điều luật', modalTitle: 'Tuần 1 · Ải 3 · Ghép đôi Hành vi – Quy định Pháp luật', icon: Link2 },
        { key: 'true-false', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Phản xạ Luật', modalTitle: 'Tuần 1 · Ải 4 · Thử thách Đúng / Sai Pháp luật', icon: ThumbsUp },
        { key: 'sentence-build', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Xếp Quy chuẩn Sống theo Hiến pháp', icon: Puzzle },
        { key: 'obstacle', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Vượt rào Luật', modalTitle: 'Tuần 2 · Ải 6 · Nhận diện & Tránh Vi phạm Pháp luật', icon: Swords },
        { key: 'flip', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Lật Điều luật', modalTitle: 'Tuần 2 · Ải 7 · Lật mảnh ghép Quyền & Nghĩa vụ', icon: Layers },
        { key: 'spot-actions', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Săn Hành vi', modalTitle: 'Tuần 2 · Ải 8 · Săn 3 Hành động Tuân thủ Pháp luật', icon: Target },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Tình huống', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Tình huống Pháp lý', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
    {
      badgeLabel: 'Lộ trình 2 tuần (10 ải) · Xử án Công minh & Trắc nghiệm Pháp lý',
      milestones: [
        { key: 'learn', ...NODE_COORDS[0], week: 1, label: 'Ải 1 · Nền tảng luật', modalTitle: 'Tuần 1 · Ải 1 · Khám phá Kiến thức Pháp luật', icon: BookOpen },
        { key: 'true-false', ...NODE_COORDS[1], week: 1, label: 'Ải 2 · Đúng / Sai Luật', modalTitle: 'Tuần 1 · Ải 2 · Phản xạ Đúng / Sai Siêu Tốc', icon: ThumbsUp },
        { key: 'civic-court', ...NODE_COORDS[2], week: 1, label: 'Ải 3 · Phiên tòa Nhí', modalTitle: 'Tuần 1 · Ải 3 · Phiên tòa Nhí · Đóng mộc Phán quyết', icon: Gavel },
        { key: 'flip', ...NODE_COORDS[3], week: 1, label: 'Ải 4 · Lật Điều luật', modalTitle: 'Tuần 1 · Ải 4 · Lật thẻ Ghi nhớ Quyền Công dân', icon: Layers },
        { key: 'pair-connect', ...NODE_COORDS[4], week: 1, label: 'Ải 5 · Chốt Tuần 1', modalTitle: 'Tuần 1 · Ải 5 · Ghép đôi Quyền lợi – Nghĩa vụ', icon: Link2 },
        { key: 'spot-actions', ...NODE_COORDS[0], week: 2, label: 'Ải 6 · Săn Hành vi', modalTitle: 'Tuần 2 · Ải 6 · Săn 3 Hành động Văn minh', icon: Target },
        { key: 'obstacle', ...NODE_COORDS[1], week: 2, label: 'Ải 7 · Vượt rào Luật', modalTitle: 'Tuần 2 · Ải 7 · Loại bỏ Hành vi Thiếu ý thức', icon: Swords },
        { key: 'sentence-build', ...NODE_COORDS[2], week: 2, label: 'Ải 8 · Xếp Điều luật', modalTitle: 'Tuần 2 · Ải 8 · Xếp Thông điệp Thượng tôn Pháp luật', icon: Puzzle },
        { key: 'practice', ...NODE_COORDS[3], week: 2, label: 'Ải 9 · Tình huống luật', modalTitle: 'Tuần 2 · Ải 9 · Trắc nghiệm Tình huống Pháp lý', icon: ShieldAlert },
        { key: 'boss', ...NODE_COORDS[4], week: 2, label: 'Ải 10 · Mở Rương', modalTitle: 'Tuần 2 · Ải 10 · Mở Rương Kho báu về đích', icon: Award },
      ],
    },
  ],
};

function getIslandBlueprint(islandId: IslandId, zoneIdx: number): StageBlueprint {
  const list = ISLAND_STAGE_BLUEPRINTS[islandId] ?? ISLAND_STAGE_BLUEPRINTS['dao-duc'];
  return list[zoneIdx % list.length];
}

const TRAIL_STORAGE_KEY = 'civora_trail_progress_v2';

const COGNITIVE_LABELS = [
  'Mức 1 · Nhận biết',
  'Mức 2 · Thông hiểu',
  'Mức 3 · Vận dụng',
  'Mức 4 · Vận dụng cao',
] as const;

const ISLAND_PILLAR_MAP: Record<IslandId, PillarId[]> = {
  'dao-duc': ['ethics'],
  'se-chia': ['ethics', 'digital', 'economy'],
  'di-san': ['ethics', 'economy'],
  'phap-luat': ['law', 'digital'],
};

const ISLAND_CARD_GALLERY: Record<IslandId, string[]> = {
  'dao-duc': [islandPersonalityImg, islandCitizenImg, islandHeritageImg, islandSharingImg],
  'se-chia': [islandSharingImg, islandPersonalityImg, islandCitizenAltImg, islandHeritageAltImg],
  'di-san': [islandHeritageImg, islandHeritageAltImg, islandPersonalityImg, islandCitizenImg],
  'phap-luat': [islandCitizenImg, islandCitizenAltImg, islandHeritageImg, islandSharingImg],
};

function loadTrailProgress(): Record<string, StageStepKey[]> {
  try {
    const raw = window.localStorage.getItem(TRAIL_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, StageStepKey[]>;
  } catch {
    return {};
  }
}

export function IslandLessonView({
  island,
  selectedGrade = 6,
  lockedGrade = null,
  initialZoneId = null,
  resetNonce = 0,
  totalScore,
  completedZones,
  onEarnStageStar,
  onCompleteZone,
  onOpenIsland,
  onChangeGrade,
  onBack,
}: IslandLessonViewProps) {
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>(selectedGrade);
  const [viewTab, setViewTab] = useState<IslandViewTab>(initialZoneId ? 'trail' : 'map');
  const [matrixScope, setMatrixScope] = useState<MatrixScope>('current');
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [openModalStep, setOpenModalStep] = useState<StageStepKey | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [practicePicked, setPracticePicked] = useState<number | null>(null);
  const [trailSteps, setTrailSteps] = useState<Record<string, StageStepKey[]>>(loadTrailProgress);
  const [justClearedInfo, setJustClearedInfo] = useState<{ zoneId: string; step: StageStepKey; label: string } | null>(null);
  const [lessonFlashcardIdx, setLessonFlashcardIdx] = useState(0);
  const [lessonFlashcardFlipped, setLessonFlashcardFlipped] = useState(false);

  useEffect(() => {
    setGradeFilter(selectedGrade);
  }, [selectedGrade]);

  const effectiveGradeFilter: 'all' | GradeLevel = lockedGrade ?? gradeFilter;

  useEffect(() => {
    if (resetNonce > 0) {
      setTrailSteps({});
      setSelectedAnswers({});
      setPracticePicked(null);
      setOpenModalStep(null);
      setActiveZoneIdx(0);
    }
  }, [resetNonce]);

  const zones = useMemo(
    () => getIslandZonesByGrade(island.id, effectiveGradeFilter),
    [island.id, effectiveGradeFilter]
  );

  useEffect(() => {
    if (initialZoneId) {
      const idx = zones.findIndex((z) => z.id === initialZoneId);
      if (idx !== -1) {
        setActiveZoneIdx(idx);
        setViewTab('trail');
        setOpenModalStep(null);
        setPracticePicked(null);
        return;
      }
    }
    setActiveZoneIdx(0);
    setOpenModalStep(null);
    setPracticePicked(null);
    setMatrixScope('current');
  }, [island.id, effectiveGradeFilter, initialZoneId, zones]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TRAIL_STORAGE_KEY, JSON.stringify(trailSteps));
    } catch {
      // ignore storage errors
    }
  }, [trailSteps]);

  const activeZone = zones[activeZoneIdx] ?? zones[0];
  const activeBlueprint = getIslandBlueprint(island.id, activeZoneIdx);
  const activeLevelMeta =
    STUDY_LEVELS[Math.min(activeZoneIdx, STUDY_LEVELS.length - 1)] ?? STUDY_LEVELS[0];

  const getZoneClearedSteps = (zoneId: string, blueprintIdx = activeZoneIdx): StageStepKey[] => {
    const saved = trailSteps[zoneId] ?? [];
    const bp = getIslandBlueprint(island.id, blueprintIdx);
    if (completedZones.includes(zoneId) && !saved.includes('boss')) {
      return [...new Set<StageStepKey>([...saved, ...bp.milestones.map((m) => m.key)])];
    }
    return saved;
  };

  const getZonePercent = (zoneId: string, blueprintIdx = activeZoneIdx): number => {
    if (completedZones.includes(zoneId)) return 100;
    const bp = getIslandBlueprint(island.id, blueprintIdx);
    const allowedKeys = new Set(bp.milestones.map((m) => m.key));
    const cleared = getZoneClearedSteps(zoneId, blueprintIdx).filter((k) => allowedKeys.has(k));
    return Math.min(100, Math.round((cleared.length / Math.max(1, bp.milestones.length)) * 100));
  };

  const getZoneStars = (zoneId: string): number => {
    const pct = getZonePercent(zoneId);
    if (pct >= 100) return 3;
    if (pct >= 60) return 2;
    if (pct >= 20) return 1;
    return 0;
  };

  const markStepDone = (zoneId: string, step: StageStepKey) => {
    const existing = trailSteps[zoneId] ?? [];
    if (existing.includes(step)) return;
    const msLabel =
      activeBlueprint.milestones.find((m) => m.key === step)?.label ?? 'Ải thử thách';
    setTrailSteps((prev) => {
      const curr = prev[zoneId] ?? [];
      if (curr.includes(step)) return prev;
      return { ...prev, [zoneId]: [...curr, step] };
    });
    setJustClearedInfo({ zoneId, step, label: msLabel });
    onEarnStageStar?.(zoneId, step);
  };

  const currentStage = getStageForPoints(totalScore);
  const nextStage = GROWTH_STAGES.find((s) => s.level === currentStage.level + 1) ?? null;
  const stageSpan = nextStage ? Math.max(1, nextStage.minPoints - currentStage.minPoints) : 1;
  const stagePercent = nextStage
    ? Math.min(100, Math.round(((totalScore - currentStage.minPoints) / stageSpan) * 100))
    : 100;

  const islandDoneCount = zones.filter((z) => completedZones.includes(z.id)).length;
  const islandAccuracyPct =
    zones.length > 0
      ? Math.round(zones.reduce((sum, z) => sum + getZonePercent(z.id), 0) / zones.length)
      : 0;
  const islandTotalScore = zones.reduce((sum, z) => sum + z.rewards.score, 0);
  const islandEarnedScore = zones
    .filter((z) => completedZones.includes(z.id))
    .reduce((sum, z) => sum + z.rewards.score, 0);

  const nextUnfinishedIdx = Math.max(
    0,
    zones.findIndex((z) => !completedZones.includes(z.id))
  );

  const handleOpenTrail = (idx: number, initialStep: StageStepKey | null = null) => {
    setActiveZoneIdx(idx);
    setOpenModalStep(initialStep);
    setPracticePicked(null);
    setViewTab('trail');
  };

  const activeGameContent = useMemo(
    () => (activeZone ? getZoneGameContent(activeZone) : null),
    [activeZone]
  );

  // Pick a matching GDCD quiz question for Ải 4 (Luyện kỹ năng nhanh)
  const activePracticeQuestion = useMemo(() => {
    if (!activeZone) return ALL_QUIZ_QUESTIONS[0];
    const allowedPillars = ISLAND_PILLAR_MAP[island.id] ?? ['ethics'];
    const gradeMatch = ALL_QUIZ_QUESTIONS.filter((q) => {
      if (activeZone.gradeLevel === 7) return q.grade === 'Lớp 7';
      if (activeZone.gradeLevel === 8) return q.grade === 'Lớp 8';
      if (activeZone.gradeLevel === 9) return q.grade === 'Lớp 9';
      return allowedPillars.includes(q.pillar) && q.grade !== 'Lớp 7' && q.grade !== 'Lớp 8' && q.grade !== 'Lớp 9';
    });
    const pool = gradeMatch.length > 0 ? gradeMatch : ALL_QUIZ_QUESTIONS;
    return pool[activeZoneIdx % pool.length] ?? ALL_QUIZ_QUESTIONS[0];
  }, [activeZone, activeZoneIdx, island.id]);

  const activeClearedSteps = activeZone ? getZoneClearedSteps(activeZone.id, activeZoneIdx) : [];
  const isCompleted = activeZone ? completedZones.includes(activeZone.id) : false;
  const pickedOption = activeZone ? selectedAnswers[activeZone.id] : undefined;
  const hasAnswered = pickedOption !== undefined;
  const isRight = activeZone ? pickedOption === activeZone.checkQuestion.correctIndex : false;
  const hasNextZone = activeZoneIdx < zones.length - 1;

  const handleSelectAnswer = (optionIdx: number) => {
    if (!activeZone) return;
    setSelectedAnswers((prev) => ({ ...prev, [activeZone.id]: optionIdx }));
    if (optionIdx === activeZone.checkQuestion.correctIndex) {
      markStepDone(activeZone.id, 'boss');
      if (!isCompleted) {
        onCompleteZone(activeZone);
      }
    }
  };

  // Determine which milestone on the path is the current "Tiếp tục" target
  const nextStepKey: StageStepKey =
    activeBlueprint.milestones.find((m) => !activeClearedSteps.includes(m.key))?.key ?? 'boss';

  const activeLessonNumberMatch = activeZone?.title.match(/Bài\s*(\d+)/);
  const activeLessonHeading = activeLessonNumberMatch
    ? `Kiến thức Bài ${activeLessonNumberMatch[1]}`
    : `Kiến thức Bài ${activeZoneIdx + 1}`;

  const activeLessonFlashcards = useMemo<LessonFlashcard[]>(() => {
    if (!activeZone || !activeGameContent) return [];
    const cards: LessonFlashcard[] = [];
    const gLevel = activeZone.gradeLevel ?? 6;
    const lessonTag = activeLessonNumberMatch ? `Bài ${activeLessonNumberMatch[1]}` : '';

    // 1. Official flashcards matching this grade & lesson number
    const matchedOfficial = ALL_FLASHCARDS_GDCD.filter(
      (fc) => (fc.gradeLevel ?? 6) === gLevel && lessonTag && fc.category.includes(lessonTag)
    );
    matchedOfficial.forEach((fc) => {
      cards.push({
        id: fc.id,
        tag: fc.category,
        front: fc.front,
        back: fc.back,
        example: fc.example,
      });
    });

    // 2. Lesson pair-memory flashcards derived from activeGameContent.flipPairs
    activeGameContent.flipPairs.forEach((pair, pIdx) => {
      cards.push({
        id: `${activeZone.id}-fp-${pair.id}`,
        tag: `${activeZone.grade} · Thẻ ${pIdx + 1}`,
        front: pair.left,
        back: pair.right,
      });
    });

    // 3. Core takeaway card if less than 4
    if (cards.length < 4 && activeZone.keyPoints.length > 0) {
      cards.push({
        id: `${activeZone.id}-kp-summary`,
        tag: `${activeZone.grade} · Trọng tâm`,
        front: `Ý nghĩa & điều cần nhớ nhất ở ${activeZone.title}?`,
        back: activeZone.keyPoints[2] ?? activeZone.summary,
      });
    }
    return cards;
  }, [activeGameContent, activeLessonNumberMatch, activeZone]);

  useEffect(() => {
    setLessonFlashcardIdx(0);
    setLessonFlashcardFlipped(false);
  }, [activeZone?.id]);

  const safeLessonCardIdx =
    activeLessonFlashcards.length > 0 ? lessonFlashcardIdx % activeLessonFlashcards.length : 0;
  const currentLessonCard = activeLessonFlashcards[safeLessonCardIdx] ?? null;

  const renderMatrixRows = (targetIsland: LearningIsland, targetZones: IslandZone[], isCurrent: boolean) => {
    const allowedPillars = ISLAND_PILLAR_MAP[targetIsland.id] ?? ['ethics'];
    const islandQuestionCount = ALL_QUIZ_QUESTIONS.filter((q) =>
      allowedPillars.includes(q.pillar)
    ).length;

    return targetZones.map((zone, idx) => {
      const done = completedZones.includes(zone.id);
      const pct = getZonePercent(zone.id);
      const levelMeta = STUDY_LEVELS[Math.min(idx, STUDY_LEVELS.length - 1)] ?? STUDY_LEVELS[0];
      const cogLabel = COGNITIVE_LABELS[idx % COGNITIVE_LABELS.length];

      return (
        <tr
          key={zone.id}
          className={`border-t border-slate-200 align-top transition-colors ${
            done ? 'bg-emerald-50/45' : 'bg-white hover:bg-slate-50/70'
          }`}
        >
          <td className="px-3.5 py-3 min-w-[205px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-[#0F2922] text-white font-mono text-[11px] font-bold">
                {zone.title.match(/^Bài \d+/)?.[0] ?? `Bài ${idx + 1}`}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-[11px] font-bold text-teal-800">
                {cogLabel}
              </span>
            </div>
            <p className="font-display font-bold text-sm text-[#0F2922] mt-1.5">
              {zone.title.replace(/^Chặng \d+\s*·\s*|^Bài \d+\s*·\s*/, '')}
            </p>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              {zone.grade} · {levelMeta.shortLabel}
            </p>
          </td>

          <td className="px-3.5 py-3 text-xs text-slate-700 leading-relaxed min-w-[170px]">
            <span className="inline-block font-bold text-[10px] text-sky-700 mb-0.5">
              NHẬN BIẾT
            </span>
            <p>{zone.keyPoints[0] ?? zone.summary}</p>
          </td>

          <td className="px-3.5 py-3 text-xs text-slate-700 leading-relaxed min-w-[170px]">
            <span className="inline-block font-bold text-[10px] text-amber-700 mb-0.5">
              THÔNG HIỂU
            </span>
            <p>{zone.keyPoints[1] ?? zone.summary}</p>
          </td>

          <td className="px-3.5 py-3 text-xs text-slate-700 leading-relaxed min-w-[170px]">
            <span className="inline-block font-bold text-[10px] text-emerald-700 mb-0.5">
              VẬN DỤNG &amp; 10 ẢI (2 TUẦN)
            </span>
            <p>{zone.keyPoints[2] ?? zone.checkQuestion.prompt}</p>
            <p className="text-[11px] font-bold text-amber-700 mt-1">
              {getIslandBlueprint(targetIsland.id, idx).badgeLabel}
            </p>
          </td>

          <td className="px-3.5 py-3 text-xs text-slate-700 whitespace-nowrap tabular-nums">
            <p className="font-bold text-[#0F2922]">+1 Sao / ải (tối đa +10 Sao / bài)</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Kim cương tự kiếm ở Kho Trò chơi
            </p>
            <p className="text-[11px] font-semibold text-teal-700 mt-1">
              Tiến độ bài: {pct}% ({Math.max(3, Math.round(islandQuestionCount / 4))} câu ôn)
            </p>
          </td>

          <td className="px-3.5 py-3 whitespace-nowrap">
            <div className="flex flex-col items-start gap-2">
              {done ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Đã hoàn thành
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold">
                  <Target className="w-3.5 h-3.5" />
                  Đạt {pct}%
                </span>
              )}

              {isCurrent ? (
                <button
                  type="button"
                  onClick={() => handleOpenTrail(idx, null)}
                  className="game-btn px-3 py-1.5 rounded-xl bg-[#0F2922] hover:bg-teal-800 text-[11px] font-semibold text-white cursor-pointer"
                >
                  {done ? 'Chơi lại ải →' : 'Vượt ải ngay →'}
                </button>
              ) : (
                onOpenIsland && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenIsland(targetIsland.id);
                      setViewTab('trail');
                    }}
                    className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-[11px] font-semibold text-[#0F2922] cursor-pointer"
                  >
                    Mở {targetIsland.name} →
                  </button>
                )
              )}
            </div>
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Back + Grade Selector (Lớp 6, 7, 8, 9) + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Thế giới CIVORA</span>
        </button>

        {/* Full-year Bài + Grade Filter Selector (Locked for Students) */}
        {lockedGrade ? (
          <span className="px-3.5 py-1.5 rounded-xl bg-[#0F2922] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-2xs">
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span>Khối Lớp {lockedGrade} ({zones.length} bài · 10 ải / 2 tuần)</span>
          </span>
        ) : (
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 shadow-2xs"
            role="tablist"
            aria-label="Chọn lộ trình bài học GDCD"
          >
            {([6, 7, 8, 9] as GradeLevel[]).map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={effectiveGradeFilter === g}
                onClick={() => {
                  setGradeFilter(g);
                  onChangeGrade?.(g);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all whitespace-nowrap ${
                  effectiveGradeFilter === g
                    ? 'bg-amber-400 text-[#4B280A] shadow-2xs'
                    : 'text-slate-600 hover:text-[#0F2922]'
                }`}
              >
                Lớp {g}
              </button>
            ))}
          </div>
        )}

        {/* Mode Switcher */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewTab('map')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
              viewTab === 'map' ? 'bg-amber-400 text-[#4B280A]' : 'text-slate-600 hover:text-[#0F2922]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Bản đồ Đảo ({zones.length} bài)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('trail')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
              viewTab === 'trail' ? 'bg-[#0F2922] text-white' : 'text-slate-600 hover:text-[#0F2922]'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Vượt 10 ải (2 tuần)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('flashcards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
              viewTab === 'flashcards' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:text-[#0F2922]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Thẻ ghi nhớ ({activeLessonFlashcards.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('matrix')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
              viewTab === 'matrix' ? 'bg-[#0F2922] text-white' : 'text-slate-600 hover:text-[#0F2922]'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
            <span>Kỹ năng &amp; Ma trận</span>
          </button>
        </div>
      </div>

      {/* Citizen Level Progression Strip */}
      <div className="rounded-[22px] border-[2.5px] border-[#C58D53] bg-gradient-to-r from-[#FFFDF7] via-white to-[#F0FDF4] px-4 py-3.5 shadow-[0_8px_20px_-14px_rgba(120,53,15,0.3)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span
            style={{ backgroundColor: island.badgeBg }}
            className="px-3.5 py-1.5 rounded-xl border border-[#C58D53]/40 font-display font-extrabold text-xs sm:text-sm text-[#0F2922] shrink-0 shadow-2xs"
          >
            {island.name} · {effectiveGradeFilter === 'all' ? 'Khối 6–9' : `Lớp ${effectiveGradeFilter}`}
          </span>
          <div className="text-xs sm:text-sm">
            <span className="font-extrabold text-[#0F2922]">
              Lv.{currentStage.level} · {currentStage.name}
            </span>
            <span className="text-slate-500 tabular-nums"> · {totalScore} điểm</span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:w-64">
          <div className="flex-1 h-2.5 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${stagePercent}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-emerald-900 whitespace-nowrap tabular-nums">
            {nextStage ? `Lv.${nextStage.level} (${stagePercent}%)` : 'Tối đa'}
          </span>
        </div>
      </div>

      {/* ===================== VIEW 1: STAGE S-CURVE + KIẾN THỨC BÀI + CHUYỂN NHANH BÀI KHÁC ===================== */}
      {viewTab === 'trail' && activeZone && activeGameContent && (
        <div className="relative rounded-[28px] overflow-hidden border-[3px] border-[#0284C7] p-3.5 sm:p-5 shadow-md space-y-4">
          <img
            src={oceanBackdropImg}
            alt="Đại dương học tập CIVORA"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div
            className="absolute inset-0 bg-sky-500/15 pointer-events-none"
            aria-hidden="true"
          />

          {/* Floating Stage Clear Celebration Banner on Trail */}
          {justClearedInfo && justClearedInfo.zoneId === activeZone.id && (
            <div className="relative z-20 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-200 border-2 border-[#78350F] px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-b from-amber-500 to-orange-600 border border-[#78350F] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </span>
                <p className="text-xs sm:text-sm font-extrabold text-[#4B280A]">
                  Chúc mừng! Cậu vừa hoàn thành <span className="text-emerald-900">{justClearedInfo.label}</span> (+1 Sao ★) và mở khóa chặng tiếp theo!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJustClearedInfo(null)}
                className="px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white text-[11px] font-bold text-[#4B280A] cursor-pointer"
              >
                Ẩn
              </button>
            </div>
          )}

          {/* Main 12-col Adventure Layout: Left 10-Stage Arena | Right Knowledge + Quick Lesson Switcher */}
          <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-8">
              <StageArenaCanvas
                variant={(((ISLAND_ARENA_OFFSET[island.id] ?? 0) + activeZoneIdx) % 4) as 0 | 1 | 2 | 3}
                islandName={island.name}
                zone={activeZone}
                blueprintBadge={activeBlueprint.badgeLabel}
                milestones={activeBlueprint.milestones}
                clearedSteps={activeClearedSteps}
                isCompleted={isCompleted}
                nextStepKey={nextStepKey}
                percent={getZonePercent(activeZone.id, activeZoneIdx)}
                stars={getZoneStars(activeZone.id)}
                onBackToMap={() => setViewTab('map')}
                onOpenMatrix={() => setViewTab('matrix')}
                onSelectStep={(stepKey) => {
                  const stepIdx = activeBlueprint.milestones.findIndex((m) => m.key === stepKey);
                  const firstUnclearedIdx = activeBlueprint.milestones.findIndex(
                    (m) => !isCompleted && !activeClearedSteps.includes(m.key)
                  );
                  const unlocked =
                    isCompleted ||
                    activeClearedSteps.includes(stepKey) ||
                    (firstUnclearedIdx !== -1 && stepIdx <= firstUnclearedIdx);
                  if (!unlocked) return;
                  setOpenModalStep(stepKey);
                }}
              />
            </div>

            {/* RIGHT SIDEBAR: Kiến thức từng bài + Chuyển nhanh bài học */}
            <aside className="xl:col-span-4 space-y-4">
              {/* Card 1: Kiến thức Bài X */}
              <div className="civora-wood-panel rounded-3xl p-4 sm:p-5 space-y-3 shadow-md">
                <div className="flex items-center justify-between gap-2 border-b border-[#D8B48A] pb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <h2 className="font-display text-base sm:text-lg font-extrabold text-[#4B280A] truncate">
                      {activeLessonHeading}
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-100 border border-[#C58D53] text-[11px] font-extrabold text-[#4B280A] whitespace-nowrap shrink-0">
                    {activeZone.grade}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-2xl bg-white border border-[#DFC29D] p-3.5 space-y-1 shadow-2xs">
                    <p className="text-[11px] font-extrabold text-[#B45309] uppercase tracking-wide">
                      1. Khái niệm cốt lõi
                    </p>
                    <p className="text-xs sm:text-sm text-[#3F240B] leading-relaxed">
                      {activeZone.keyPoints[0] ?? activeZone.summary}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#DFC29D] p-3.5 space-y-1 shadow-2xs">
                    <p className="text-[11px] font-extrabold text-[#0F766E] uppercase tracking-wide">
                      2. Hành vi chuẩn mực
                    </p>
                    <p className="text-xs sm:text-sm text-[#3F240B] leading-relaxed">
                      {activeZone.keyPoints[1] ?? activeZone.summary}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50/90 border border-emerald-300 p-3.5 space-y-1 shadow-2xs">
                    <p className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wide">
                      3. Lưu ý &amp; Pháp lý
                    </p>
                    <p className="text-xs sm:text-sm text-[#064E3B] leading-relaxed font-medium">
                      {activeZone.keyPoints[2] ?? activeZone.checkQuestion.explanation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Thẻ ghi nhớ của Bài X */}
              {currentLessonCard && (
                <div className="civora-wood-panel rounded-3xl p-4 sm:p-5 space-y-3 shadow-md">
                  <div className="flex items-center justify-between gap-2 border-b border-[#D8B48A] pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Layers className="w-4 h-4 text-[#B45309] shrink-0" />
                      <h2 className="font-display text-sm sm:text-base font-extrabold text-[#4B280A] truncate">
                        Thẻ ghi nhớ {activeLessonNumberMatch ? `Bài ${activeLessonNumberMatch[1]}` : 'bài học'}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewTab('flashcards')}
                      className="text-[11px] font-extrabold text-teal-800 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Mở full ({activeLessonFlashcards.length})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLessonFlashcardFlipped((f) => !f)}
                    className={`w-full min-h-[138px] rounded-2xl border-2 p-4 text-left flex flex-col justify-between cursor-pointer transition-all shadow-xs ${
                      lessonFlashcardFlipped
                        ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-500'
                        : 'bg-gradient-to-br from-[#FFFDF7] to-amber-50/70 border-[#C58D53] hover:border-[#8C5220]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-[#8C5220]">
                        {lessonFlashcardFlipped ? 'Mặt sau · Ghi nhớ' : 'Mặt trước · Chạm lật'}
                      </span>
                      <RotateCw className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    </div>

                    <div className="my-2">
                      {!lessonFlashcardFlipped ? (
                        <p className="font-display text-sm sm:text-base font-extrabold text-[#0F2922] leading-snug">
                          {currentLessonCard.front}
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="text-xs sm:text-sm font-bold text-emerald-950 leading-relaxed">
                            {currentLessonCard.back}
                          </p>
                          {currentLessonCard.example && (
                            <p className="text-[11px] text-[#5C3412] bg-white/90 rounded-lg p-2 border border-emerald-200">
                              <strong>VD:</strong> {currentLessonCard.example}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="text-[10px] font-bold text-[#7A4B21]">
                      Thẻ {safeLessonCardIdx + 1}/{activeLessonFlashcards.length}
                    </p>
                  </button>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLessonFlashcardFlipped(false);
                        setLessonFlashcardIdx(
                          (i) =>
                            (i - 1 + activeLessonFlashcards.length) %
                            Math.max(1, activeLessonFlashcards.length)
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Trước</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {activeLessonFlashcards.map((fc, fIdx) => (
                        <button
                          key={fc.id}
                          type="button"
                          onClick={() => {
                            setLessonFlashcardIdx(fIdx);
                            setLessonFlashcardFlipped(false);
                          }}
                          aria-label={`Chọn thẻ ${fIdx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            fIdx === safeLessonCardIdx ? 'w-5 bg-[#B45309]' : 'w-2 bg-[#D6B084]'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setLessonFlashcardFlipped(false);
                        setLessonFlashcardIdx(
                          (i) => (i + 1) % Math.max(1, activeLessonFlashcards.length)
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#0F2922] text-xs font-extrabold text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Sau</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Card 3: Chuyển nhanh Bài học */}
              <div className="civora-wood-panel rounded-3xl p-4 sm:p-5 space-y-3 shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm sm:text-base font-extrabold text-[#4B280A]">
                    Chuyển nhanh Bài học{' '}
                    {effectiveGradeFilter === 'all' ? 'Khối 6–9' : `Lớp ${effectiveGradeFilter}`}
                  </h2>
                  <span className="font-mono text-[11px] font-bold text-[#7A4B21] tabular-nums">
                    {zones.length} bài
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {zones.map((z, idx) => {
                    const isActive = idx === activeZoneIdx;
                    const zDone = completedZones.includes(z.id);
                    const bp = getIslandBlueprint(island.id, idx);
                    const clearedCount = zDone
                      ? bp.milestones.length
                      : getZoneClearedSteps(z.id, idx).filter((k) =>
                          bp.milestones.some((m) => m.key === k)
                        ).length;
                    const numMatch = z.title.match(/Bài\s*(\d+)/);
                    const code = numMatch
                      ? `B${numMatch[1].padStart(2, '0')}`
                      : `B${String(idx + 1).padStart(2, '0')}`;

                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => handleOpenTrail(idx, null)}
                        title={z.title}
                        className={`px-2 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                          isActive
                            ? 'bg-gradient-to-b from-[#FFB72B] to-[#F57C00] border-2 border-[#78350F] text-white shadow-[0_3px_0_#78350F]'
                            : zDone
                              ? 'bg-emerald-50 hover:bg-emerald-100 border border-emerald-400 text-emerald-900'
                              : 'bg-white hover:bg-amber-50 border border-[#D2A978] text-[#4B280A]'
                        }`}
                      >
                        {code} ({clearedCount}/{bp.milestones.length})
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>

          {/* Interactive Stage Play Modal when user clicks any unlocked milestone node along the S-curve */}
          {openModalStep && (() => {
            const currentMilestoneIdx = activeBlueprint.milestones.findIndex(
              (m) => m.key === openModalStep
            );
            const currentMilestone =
              activeBlueprint.milestones[Math.max(0, currentMilestoneIdx)] ??
              activeBlueprint.milestones[0];
            const nextMilestone =
              currentMilestoneIdx >= 0 && currentMilestoneIdx + 1 < activeBlueprint.milestones.length
                ? activeBlueprint.milestones[currentMilestoneIdx + 1]
                : null;
            const currentStepCleared = isCompleted || activeClearedSteps.includes(openModalStep);

            const renderNextStepButton = (accent: 'teal' | 'amber') => {
              if (!nextMilestone) return null;
              if (!currentStepCleared) {
                return (
                  <span className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-300 text-xs font-bold text-slate-500 inline-flex items-center gap-1.5 cursor-not-allowed">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Hoàn thành ải này để mở {nextMilestone.label}</span>
                  </span>
                );
              }
              return (
                <button
                  type="button"
                  onClick={() => setOpenModalStep(nextMilestone.key)}
                  className={`game-btn px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                    accent === 'amber'
                      ? 'bg-amber-400 hover:bg-amber-500 border-amber-700 text-[#4B280A]'
                      : 'bg-[#0F2922] hover:bg-teal-800 text-white'
                  }`}
                >
                  <span>Sang {nextMilestone.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              );
            };

            return (
              <div
                className="fixed inset-0 z-50 bg-[#0F2922]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
              >
                <div className="island-card bg-white rounded-3xl w-full max-w-2xl p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
                    <div>
                      <p className="text-xs font-extrabold text-teal-700">
                        {activeZone.grade} · {activeZone.title}
                      </p>
                      <h3 className="font-display text-xl font-extrabold text-[#0F2922] mt-0.5">
                        {currentMilestone.modalTitle}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpenModalStep(null)}
                      className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
                      aria-label="Đóng ải chơi"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {currentStepCleared && openModalStep !== 'learn' && (
                    <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-amber-50 to-emerald-50 border-2 border-emerald-400 px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-gradient-to-b from-amber-400 to-orange-500 border border-[#78350F] text-white flex items-center justify-center shrink-0">
                          <Star className="w-4 h-4 fill-white" />
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
                            Hoàn thành {currentMilestone.label} · +1 Sao ★
                          </p>
                          <p className="text-[11px] font-semibold text-emerald-800">
                            {nextMilestone
                              ? `Đã mở khóa ${nextMilestone.label}! Nhấn nút bên dưới để đi tiếp.`
                              : 'Cậu đã chinh phục trọn vẹn bài học này!'}
                          </p>
                        </div>
                      </div>
                      <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                    </div>
                  )}

                  {openModalStep === 'learn' && (
                    <div className="space-y-4">
                      <div
                        style={{ backgroundColor: island.themeBg }}
                        className="rounded-2xl p-4 border border-slate-200/80"
                      >
                        <p className="text-sm text-slate-800 leading-relaxed">{activeZone.summary}</p>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5">
                        <h4 className="text-xs font-extrabold text-slate-900">
                          3 TRỌNG TÂM CẦN GHI NHỚ
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-700">
                          {activeZone.keyPoints.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-800 shrink-0">
                                {i + 1}
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 tabular-nums">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            +1 Sao mỗi ải hoàn thành
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-200 text-purple-900">
                            <Gem className="w-3.5 h-3.5 text-purple-600" />
                            Kim cương tự kiếm ở Trò chơi
                          </span>
                        </div>

                        {nextMilestone && (
                          <button
                            type="button"
                            onClick={() => {
                              markStepDone(activeZone.id, 'learn');
                              setOpenModalStep(nextMilestone.key);
                            }}
                            className="game-btn px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 border-amber-700 text-xs sm:text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Xong Ải 1 → {nextMilestone.label}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'flip' && (
                    <div className="space-y-4">
                      <FlipPuzzleGame
                        pairs={activeGameContent.flipPairs}
                        alreadyCleared={activeClearedSteps.includes('flip')}
                        onWin={() => markStepDone(activeZone.id, 'flip')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('teal')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'obstacle' && (
                    <div className="space-y-4">
                      <ObstacleCourseGame
                        hurdles={activeGameContent.hurdles}
                        alreadyCleared={activeClearedSteps.includes('obstacle')}
                        onWin={() => markStepDone(activeZone.id, 'obstacle')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('amber')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'true-false' && (
                    <div className="space-y-4">
                      <TrueFalseSprintGame
                        pairs={activeGameContent.flipPairs}
                        hurdles={activeGameContent.hurdles}
                        keyPoints={activeZone.keyPoints}
                        alreadyCleared={activeClearedSteps.includes('true-false')}
                        onWin={() => markStepDone(activeZone.id, 'true-false')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('teal')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'pair-connect' && (
                    <div className="space-y-4">
                      <DirectPairConnectGame
                        pairs={activeGameContent.flipPairs}
                        alreadyCleared={activeClearedSteps.includes('pair-connect')}
                        onWin={() => markStepDone(activeZone.id, 'pair-connect')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('amber')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'sentence-build' && (
                    <div className="space-y-4">
                      <BuildCivicSentenceGame
                        keyPoints={activeZone.keyPoints}
                        alreadyCleared={activeClearedSteps.includes('sentence-build')}
                        onWin={() => markStepDone(activeZone.id, 'sentence-build')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('teal')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'spot-actions' && (
                    <div className="space-y-4">
                      <SpotTheRightActionGame
                        hurdles={activeGameContent.hurdles}
                        alreadyCleared={activeClearedSteps.includes('spot-actions')}
                        onWin={() => markStepDone(activeZone.id, 'spot-actions')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('amber')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'moral-mirror' && (
                    <div className="space-y-4">
                      <MoralMirrorGame
                        zone={activeZone}
                        hurdles={activeGameContent.hurdles}
                        alreadyCleared={activeClearedSteps.includes('moral-mirror')}
                        onWin={() => markStepDone(activeZone.id, 'moral-mirror')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('teal')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'budget-jar' && (
                    <div className="space-y-4">
                      <SharingJarSortGame
                        zone={activeZone}
                        hurdles={activeGameContent.hurdles}
                        alreadyCleared={activeClearedSteps.includes('budget-jar')}
                        onWin={() => markStepDone(activeZone.id, 'budget-jar')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('amber')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'hotline-dispatch' && (
                    <div className="space-y-4">
                      <HotlineRescueGame
                        zone={activeZone}
                        alreadyCleared={activeClearedSteps.includes('hotline-dispatch')}
                        onWin={() => markStepDone(activeZone.id, 'hotline-dispatch')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('teal')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'heritage-proverb' && (
                    <div className="space-y-4">
                      <HeritageProverbGame
                        zone={activeZone}
                        alreadyCleared={activeClearedSteps.includes('heritage-proverb')}
                        onWin={() => markStepDone(activeZone.id, 'heritage-proverb')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('amber')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'civic-court' && (
                    <div className="space-y-4">
                      <CivicCourtVerdictGame
                        zone={activeZone}
                        hurdles={activeGameContent.hurdles}
                        alreadyCleared={activeClearedSteps.includes('civic-court')}
                        onWin={() => markStepDone(activeZone.id, 'civic-court')}
                      />
                      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setOpenModalStep(null)}
                          className="game-btn px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          ← Về đường đua
                        </button>
                        {renderNextStepButton('teal')}
                      </div>
                    </div>
                  )}

                  {openModalStep === 'practice' && (
                    <div className="space-y-4">
                      <p className="text-xs font-bold text-teal-700">
                        {activePracticeQuestion.grade} · {activePracticeQuestion.reference}
                      </p>
                    <h4 className="text-base font-bold text-[#0F2922] leading-snug">
                      {activePracticeQuestion.question}
                    </h4>

                    <div className="space-y-2.5">
                      {activePracticeQuestion.options.map((opt, idx) => {
                        const isPicked = practicePicked === idx;
                        const isCorrectOpt = idx === activePracticeQuestion.correctIndex;
                        let bg = 'bg-slate-50/80 hover:bg-slate-100 text-slate-800';
                        if (practicePicked !== null) {
                          if (isCorrectOpt) bg = 'bg-emerald-50 border-emerald-300 text-emerald-950';
                          else if (isPicked) bg = 'bg-red-50 border-red-300 text-red-900';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setPracticePicked(idx);
                              if (idx === activePracticeQuestion.correctIndex) {
                                markStepDone(activeZone.id, 'practice');
                              }
                            }}
                            className={`game-btn w-full text-left p-3.5 rounded-xl text-sm font-medium flex items-start gap-3 cursor-pointer ${bg}`}
                          >
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-300 shrink-0">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {practicePicked !== null && (
                      <div
                        className={`p-4 rounded-xl border text-xs space-y-2 ${
                          practicePicked === activePracticeQuestion.correctIndex
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-amber-50 border-amber-200 text-amber-900'
                        }`}
                      >
                        <p className="font-bold">
                          {practicePicked === activePracticeQuestion.correctIndex
                            ? 'Chính xác! Cậu đã vượt qua ải này!'
                            : 'Chưa đúng rồi, thử chọn đáp án khác nhé!'}
                        </p>
                        <p>{activePracticeQuestion.explanation}</p>
                        {(practicePicked === activePracticeQuestion.correctIndex ||
                          currentStepCleared) && (
                          <button
                            type="button"
                            onClick={() => setOpenModalStep(nextMilestone?.key ?? 'boss')}
                            className="game-btn px-4 py-2 rounded-xl bg-[#0F2922] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Tới {nextMilestone?.label ?? 'Ải 10: Mở Rương Kho báu'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {openModalStep === 'boss' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-amber-800">
                        THỬ THÁCH VỀ ĐÍCH ({activeLevelMeta.shortLabel.toUpperCase()})
                      </span>
                      {isCompleted && (
                        <span className="text-xs font-bold text-emerald-700">Đã mở rương ✓</span>
                      )}
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-[#0F2922] leading-snug">
                      {activeZone.checkQuestion.prompt}
                    </h4>

                    <div className="space-y-2.5">
                      {activeZone.checkQuestion.options.map((opt, idx) => {
                        const isPicked = pickedOption === idx;
                        const isCorrectOption = idx === activeZone.checkQuestion.correctIndex;
                        let bgClass = 'bg-slate-50/70 hover:bg-slate-100 text-slate-800';
                        if (hasAnswered) {
                          if (isCorrectOption)
                            bgClass = 'bg-emerald-50 border-emerald-300 text-emerald-950';
                          else if (isPicked) bgClass = 'bg-red-50 border-red-300 text-red-900';
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectAnswer(idx)}
                            className={`game-btn w-full text-left p-3.5 rounded-xl text-sm font-medium flex items-start gap-3 cursor-pointer ${bgClass}`}
                          >
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-300 shrink-0">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {hasAnswered && (
                      <div
                        className={`p-4 rounded-xl border text-sm space-y-2 ${
                          isRight
                            ? 'bg-emerald-50/80 border-emerald-200'
                            : 'bg-amber-50/80 border-amber-200'
                        }`}
                      >
                        <p className="font-bold text-[#0F2922] inline-flex items-center gap-1.5">
                          {isRight && <Award className="w-4 h-4 text-emerald-600 shrink-0" />}
                          <span>
                            {isRight
                              ? 'Mở Rương thành công! +1 Sao ★ & hoàn thành Bài 3 sao!'
                              : 'Chưa chính xác rồi, cậu chọn lại phương án khác để mở rương nhé!'}
                          </span>
                        </p>
                        {isRight && (
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {activeZone.checkQuestion.explanation}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setOpenModalStep(null)}
                            className="game-btn px-3.5 py-2 rounded-xl bg-white text-xs font-bold text-slate-700 cursor-pointer"
                          >
                            Xem đường đua 3 sao
                          </button>
                          {isRight && hasNextZone && (
                            <button
                              type="button"
                              onClick={() => handleOpenTrail(activeZoneIdx + 1, null)}
                              className="game-btn px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Sang Bài {activeZoneIdx + 2}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ===================== VIEW 2: ILLUSTRATED FLOATING LESSON ISLANDS GRID ("CHO VỀ NHƯ RI") ===================== */}
      {viewTab === 'map' && (
        <div className="relative rounded-[28px] overflow-hidden border-[3px] border-[#0284C7] p-4 sm:p-6 shadow-lg space-y-5">
          <img
            src={oceanBackdropImg}
            alt="Đại dương đảo học tập CIVORA"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div
            className="absolute inset-0 bg-sky-500/15 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            {/* Ocean Top Progress Strip */}
            <div className="civora-wood-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-amber-300 border border-[#9C622D] text-xs font-extrabold text-[#4B280A] tabular-nums">
                  {islandDoneCount}/{zones.length} bài hoàn thành ({islandAccuracyPct}%)
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-[#4B280A]">
                  Chọn một hòn đảo bài học để bắt đầu hành trình 10 ải (2 tuần)!
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenTrail(nextUnfinishedIdx, null)}
                  className="game-btn px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#FFB72B] to-[#F57C00] border-2 border-[#78350F] text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Vào bài tiếp theo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewTab('matrix')}
                  className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-[#C58D53] text-xs font-bold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Grid2x2 className="w-3.5 h-3.5 text-teal-700" />
                  <span>Ma trận bài học</span>
                </button>
              </div>
            </div>

            {/* 2-Column Illustrated Lesson Island Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {zones.map((z, idx) => {
                const bp = getIslandBlueprint(island.id, idx);
                const gallery = ISLAND_CARD_GALLERY[island.id] ?? [islandPersonalityImg];
                const artUrl = gallery[idx % gallery.length];
                const zoneDone = completedZones.includes(z.id);
                const cleared = getZoneClearedSteps(z.id, idx);
                const clearedCount = zoneDone
                  ? bp.milestones.length
                  : cleared.filter((k) => bp.milestones.some((m) => m.key === k)).length;

                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => handleOpenTrail(idx, null)}
                    className="civora-island-card group rounded-3xl p-3.5 text-center flex flex-col items-center cursor-pointer"
                  >
                    {/* Illustrated Floating Island Viewport */}
                    <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border-2 border-[#C58D53] bg-sky-100">
                      <img
                        src={artUrl}
                        alt={z.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 px-3 py-0.5 rounded-full border text-xs font-extrabold shadow-sm tabular-nums ${
                          zoneDone
                            ? 'bg-emerald-500 border-emerald-800 text-white'
                            : 'bg-[#FFFDF7]/95 border-[#8C5220] text-[#5C3412]'
                        }`}
                      >
                        {clearedCount}/{bp.milestones.length} ải
                      </span>
                    </div>

                    {/* Parchment Lesson Title + Subtitle + Stage Number Tiles */}
                    <div className="mt-3 px-2 space-y-1.5 w-full">
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#4B280A] leading-tight">
                        {z.title}
                      </h2>
                      <p className="text-xs font-bold text-[#99531A]">
                        Bản đồ {bp.milestones.length} ải đa dạng · {z.grade}
                      </p>

                      <div className="pt-1.5 flex items-center justify-center gap-1.5 flex-wrap">
                        {bp.milestones.map((ms, mIdx) => {
                          const stepCleared = zoneDone || cleared.includes(ms.key);
                          return (
                            <span
                              key={ms.key}
                              className={`w-7 h-7 rounded-lg border text-xs font-extrabold inline-flex items-center justify-center tabular-nums transition-colors ${
                                stepCleared
                                  ? 'bg-emerald-500 border-emerald-700 text-white'
                                  : 'bg-[#FFFDF7] border-[#D6A876] text-[#7A4B21]'
                              }`}
                            >
                              {mIdx + 1}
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
        </div>
      )}

      {/* ===================== VIEW 3: MA TRẬN TỪNG CHẶNG TRONG ĐẢO ===================== */}
      {viewTab === 'matrix' && (
        <div className="space-y-5">
          <div className="island-card rounded-2xl bg-white p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-teal-700">
                  MA TRẬN KIẾN THỨC & MỨC ĐỘ NHẬN THỨC GDCD THCS (LỚP 6–9)
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2922] mt-1">
                  {matrixScope === 'current'
                    ? `Ma trận các bài học · ${island.name} (${effectiveGradeFilter === 'all' ? 'Lớp 6–9' : `Lớp ${effectiveGradeFilter}`})`
                    : `Ma trận tổng hợp 4 Đảo (${effectiveGradeFilter === 'all' ? 'Toàn bộ 43 bài Lớp 6–9' : `Lớp ${effectiveGradeFilter}`})`}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
                <button
                  type="button"
                  onClick={() => setMatrixScope('current')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    matrixScope === 'current'
                      ? 'bg-white text-[#0F2922] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0F2922]'
                  }`}
                >
                  {island.name} ({zones.length} bài)
                </button>
                <button
                  type="button"
                  onClick={() => setMatrixScope('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    matrixScope === 'all'
                      ? 'bg-white text-[#0F2922] shadow-2xs'
                      : 'text-slate-600 hover:text-[#0F2922]'
                  }`}
                >
                  Toàn bộ 4 Đảo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-bold text-slate-500">BÀI HỌC HOÀN THÀNH</p>
                <p className="font-display text-xl font-bold text-[#0F2922] mt-0.5 tabular-nums">
                  {islandDoneCount}/{zones.length} bài
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <p className="text-[11px] font-bold text-emerald-700">ĐIỂM ĐẢO ĐÃ ĐẠT</p>
                <p className="font-display text-xl font-bold text-emerald-950 mt-0.5 tabular-nums">
                  {islandEarnedScore}/{islandTotalScore} điểm
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                <p className="text-[11px] font-bold text-amber-800">CHUẨN NHẬN THỨC</p>
                <p className="font-display text-base font-bold text-amber-950 mt-1">
                  Nhận biết → Vận dụng cao
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
                <p className="text-[11px] font-bold text-sky-800">THỬ THÁCH ĐẶC TRƯNG ĐẢO</p>
                <p className="font-display text-sm sm:text-base font-bold text-sky-950 mt-1">
                  {ISLAND_SIGNATURE_CTA[island.id].label}
                </p>
              </div>
            </div>
          </div>

          {matrixScope === 'current' ? (
            <div className="island-card rounded-2xl bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/90 text-[11px] font-extrabold text-slate-700 uppercase tracking-wide">
                      <th className="px-3.5 py-3">Bài học & Cấp độ</th>
                      <th className="px-3.5 py-3">Mức 1 · Nhận biết</th>
                      <th className="px-3.5 py-3">Mức 2 · Thông hiểu</th>
                      <th className="px-3.5 py-3">Mức 3 · Vận dụng & Game</th>
                      <th className="px-3.5 py-3">Thưởng & Ôn</th>
                      <th className="px-3.5 py-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>{renderMatrixRows(island, zones, true)}</tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {LEARNING_ISLANDS.map((isl) => {
                const islZones = getIslandZonesByGrade(isl.id, effectiveGradeFilter);
                const doneInIsl = islZones.filter((z) => completedZones.includes(z.id)).length;
                const isCurrentIsl = isl.id === island.id;
                return (
                  <div key={isl.id} className="island-card rounded-2xl bg-white overflow-hidden">
                    <div
                      style={{ backgroundColor: isl.themeBg }}
                      className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-display text-base font-bold text-[#0F2922]">
                          {isl.name} {isCurrentIsl ? '(Đang mở)' : ''}
                        </h3>
                        <p className="text-xs text-slate-600">{isl.subtitle}</p>
                      </div>
                      <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-white border border-slate-200 text-[#0F2922] tabular-nums">
                        {doneInIsl}/{islZones.length} bài xong
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-[11px] font-extrabold text-slate-600 uppercase tracking-wide">
                            <th className="px-3.5 py-2.5">Bài học & Cấp độ</th>
                            <th className="px-3.5 py-2.5">Nhận biết</th>
                            <th className="px-3.5 py-2.5">Thông hiểu</th>
                            <th className="px-3.5 py-2.5">Vận dụng & Game</th>
                            <th className="px-3.5 py-2.5">Thưởng</th>
                            <th className="px-3.5 py-2.5">Trạng thái</th>
                          </tr>
                        </thead>
                        <tbody>{renderMatrixRows(isl, islZones, isCurrentIsl)}</tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================== VIEW 4: THẺ GHI NHỚ TỪNG BÀI HỌC TRONG ĐẢO ===================== */}
      {viewTab === 'flashcards' && activeZone && (
        <div className="relative rounded-[28px] overflow-hidden border-[3px] border-[#0284C7] p-4 sm:p-6 shadow-lg space-y-5">
          <img
            src={oceanBackdropImg}
            alt="Thẻ ghi nhớ trong đảo học tập CIVORA"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-sky-500/20 via-cyan-500/15 to-teal-700/25 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5 max-w-4xl mx-auto">
            {/* Lesson Switcher Pills inside Island */}
            <div className="civora-wood-panel rounded-3xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold text-teal-800 uppercase tracking-wide">
                    THẺ GHI NHỚ RIÊNG TỪNG BÀI · {island.name}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#4B280A]">
                    {activeZone.title} ({activeLessonFlashcards.length} thẻ)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setViewTab('trail')}
                  className="game-btn px-4 py-2 rounded-xl bg-gradient-to-b from-[#FFB72B] to-[#F57C00] border-[#78350F] text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Vào Vượt 10 ải bài này</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {zones.map((z, idx) => {
                  const isCurrent = idx === activeZoneIdx;
                  const numMatch = z.title.match(/Bài\s*(\d+)/);
                  const shortCode = numMatch ? `Bài ${numMatch[1]}` : `Bài ${idx + 1}`;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        setActiveZoneIdx(idx);
                        setLessonFlashcardIdx(0);
                        setLessonFlashcardFlipped(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                        isCurrent
                          ? 'civora-nav-active text-white'
                          : 'bg-white hover:bg-amber-50 border border-[#C58D53] text-[#4B280A]'
                      }`}
                    >
                      {shortCode}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Featured Flip Card */}
            {currentLessonCard && (
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="relative pt-1 pb-2">
                  <div
                    className="absolute inset-x-4 bottom-0 top-3 rounded-[28px] bg-[#F5E6CC] border-2 border-[#C58D53] pointer-events-none"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => setLessonFlashcardFlipped((f) => !f)}
                    className={`relative w-full min-h-[260px] rounded-[28px] border-[3px] p-6 sm:p-8 text-left flex flex-col justify-between cursor-pointer transition-all shadow-lg ${
                      lessonFlashcardFlipped
                        ? 'bg-gradient-to-br from-[#ECFDF5] via-[#FFFDF7] to-teal-50 border-emerald-500'
                        : 'bg-gradient-to-br from-[#FFFBF2] via-[#FFFDF7] to-amber-50 border-[#B9773B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                      <span className="px-3 py-1 rounded-xl bg-amber-100 border border-[#DFC29D] text-xs font-extrabold text-[#4B280A]">
                        {currentLessonCard.tag}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                          lessonFlashcardFlipped
                            ? 'bg-emerald-600 border-emerald-800 text-white'
                            : 'bg-white border-[#C58D53] text-[#8C5220]'
                        }`}
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>
                          {lessonFlashcardFlipped ? 'Mặt sau · Ghi nhớ' : 'Mặt trước · Chạm để lật'}
                        </span>
                      </span>
                    </div>

                    <div className="my-5 text-center px-2">
                      {!lessonFlashcardFlipped ? (
                        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] leading-snug">
                          {currentLessonCard.front}
                        </h3>
                      ) : (
                        <div className="space-y-3 text-left">
                          <p className="font-display text-xl sm:text-2xl font-extrabold text-emerald-950 leading-snug">
                            {currentLessonCard.back}
                          </p>
                          {currentLessonCard.example && (
                            <p className="text-xs sm:text-sm text-[#3F240B] bg-white border border-emerald-200 rounded-xl p-3">
                              <strong className="text-emerald-800">Ví dụ: </strong>
                              {currentLessonCard.example}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="text-xs font-bold text-[#7A4B21] tabular-nums">
                      Thẻ {safeLessonCardIdx + 1}/{activeLessonFlashcards.length} · Nhấp để lật mặt thẻ
                    </p>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setLessonFlashcardFlipped(false);
                      setLessonFlashcardIdx(
                        (i) =>
                          (i - 1 + activeLessonFlashcards.length) %
                          Math.max(1, activeLessonFlashcards.length)
                      );
                    }}
                    className="civora-wood-panel px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Thẻ trước</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLessonFlashcardFlipped((f) => !f)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#FFB72B] to-[#F57C00] border-2 border-[#78350F] text-xs sm:text-sm font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer shadow-[0_3px_0_#78350F]"
                  >
                    <RotateCw className="w-4 h-4" />
                    <span>{lessonFlashcardFlipped ? 'Xem mặt trước' : 'Lật xem đáp án'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLessonFlashcardFlipped(false);
                      setLessonFlashcardIdx(
                        (i) => (i + 1) % Math.max(1, activeLessonFlashcards.length)
                      );
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#0F766E] to-[#0F2922] border-2 border-[#064E3B] text-xs sm:text-sm font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer shadow-[0_3px_0_#064E3B]"
                  >
                    <span>Thẻ tiếp theo</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Quick All-Cards Deck List for This Lesson */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeLessonFlashcards.map((fc, fIdx) => {
                const isSelected = fIdx === safeLessonCardIdx;
                return (
                  <button
                    key={fc.id}
                    type="button"
                    onClick={() => {
                      setLessonFlashcardIdx(fIdx);
                      setLessonFlashcardFlipped(true);
                    }}
                    className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFFBF2] border-[#78350F] shadow-md'
                        : 'bg-white/95 hover:bg-amber-50 border-[#C58D53]'
                    }`}
                  >
                    <p className="text-[11px] font-extrabold text-teal-800">{fc.tag}</p>
                    <p className="font-display text-sm font-extrabold text-[#0F2922] mt-1">
                      {fc.front}
                    </p>
                    <p className="text-xs text-[#5C3412] mt-1.5">{fc.back}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
