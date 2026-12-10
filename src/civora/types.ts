export type PortalMode = 'student' | 'teacher';

export type StudentTab =
  | 'map'
  | 'my-island'
  | 'missions'
  | 'shop'
  | 'passport'
  | 'achievements'
  | 'profile';

export type GuideMood = 'greeting' | 'mission' | 'hint' | 'celebrate' | 'encourage';

export type TeacherTab =
  | 'dashboard'
  | 'classes'
  | 'realms'
  | 'lessons'
  | 'questions'
  | 'assignments'
  | 'results';

export type CognitiveLevel = 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';

export type QuestionType =
  | 'mcq'
  | 'true-false'
  | 'multi-select'
  | 'matching'
  | 'fill-blank'
  | 'scenario';

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Question {
  id: string;
  realmId: string;
  lessonId: string;
  type: QuestionType;
  cognitiveLevel: CognitiveLevel;
  prompt: string;
  /** Used for mcq, multi-select, scenario */
  options?: string[];
  /** Index for mcq / scenario */
  correctIndex?: number;
  /** Indices for multi-select */
  correctIndices?: number[];
  /** Boolean answer for true-false */
  correctBool?: boolean;
  /** Pairs for matching */
  matchingPairs?: MatchingPair[];
  /** Acceptable answers (case-insensitive) for fill-blank */
  blankAnswers?: string[];
  explanation: string;
  points: number;
}

export interface LessonSituation {
  id: string;
  title: string;
  story: string;
  lessonTakeaway: string;
}

export interface LessonContent {
  id: string;
  realmId: string;
  title: string;
  topic: string;
  summary: string;
  keyPoints: string[];
  imageUrl?: string;
  videoUrl?: string;
  videoTitle?: string;
  situations: LessonSituation[];
}

export interface PracticalMissionChoice {
  id: string;
  label: string;
  isOptimal: boolean;
  feedback: string;
}

export interface PracticalMission {
  id: string;
  title: string;
  scenario: string;
  realLifeTask: string;
  reflectionPrompt: string;
  choices: PracticalMissionChoice[];
  rewardCoins: number;
  rewardXp: number;
}

export interface Realm {
  id: string;
  order: number;
  name: string;
  topic: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  /** Percentage positions on 2D fantasy map (0-100) */
  mapX: number;
  mapY: number;
  landmarkType: 'village' | 'forest' | 'citadel' | 'valley' | 'kingdom' | 'island' | 'city';
  isLocked: boolean;
  unlockConditionText: string;
  requiredPrevRealmId?: string;
  rewardCoins: number;
  rewardXp: number;
  badgeId: string;
  gatePassPercent: number;
  practicalMission: PracticalMission;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  realmId?: string;
  accent: string;
  iconKey: 'heart' | 'shield' | 'handshake' | 'scroll' | 'landmark' | 'compass';
}

export interface LevelDef {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
}

export type ShopCategory =
  | 'Công trình Đảo 3D'
  | 'Trang phục'
  | 'Phụ kiện'
  | 'Avatar'
  | 'Không gian cá nhân';

export type IslandBuildingId =
  | 'island-cottage'
  | 'island-library'
  | 'island-garden'
  | 'island-fountain'
  | 'island-pavilion'
  | 'island-turbine'
  | 'island-lighthouse'
  | 'island-treehouse'
  | 'island-sakura'
  | 'island-pine-grove'
  | 'island-clocktower'
  | 'island-dock-boat';

export interface IslandBuildingDef {
  id: IslandBuildingId;
  name: string;
  category: 'Công trình' | 'Cảnh quan' | 'Biểu tượng';
  priceCoins: number;
  prosperity: number;
  description: string;
  accentColor: string;
  secondaryColor: string;
  unlockHint?: string;
}

export interface IslandPlacement {
  plotId: string;
  buildingId: IslandBuildingId;
  level: number;
  rotationQuarter: number;
}

export interface PersonalIslandState {
  islandName: string;
  theme: 'emerald' | 'sakura' | 'coastal';
  placements: IslandPlacement[];
}

export interface ShopItem {
  id: string;
  name: string;
  category: ShopCategory;
  priceCoins: number;
  description: string;
  previewColor: string;
  previewAccent: string;
  badgeLabel: string;
  islandBuildingId?: IslandBuildingId;
}

export interface CoinTransaction {
  id: string;
  date: string;
  amount: number;
  reason: string;
}

export interface QuizSubmission {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  sourceType: 'realm-quiz' | 'realm-gate' | 'assignment';
  sourceId: string;
  sourceTitle: string;
  realmId?: string;
  correctCount: number;
  totalQuestions: number;
  score10: number;
  durationSeconds: number;
  submittedAt: string;
  passed: boolean;
  rewardClaimed: boolean;
}

export interface Assignment {
  id: string;
  title: string;
  classId: string;
  taughtLessonIds: string[];
  questionIds: string[];
  timeLimitMinutes: number;
  maxAttempts: number;
  dueDate: string;
  rewardCoins: number;
  rewardXp: number;
  showInstantFeedback: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  createdAt: string;
}

export interface ClassroomStudent {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  avatarId: string;
  xp: number;
  weeklyXp: number;
  coins: number;
  completedMissionsCount: number;
  unlockedRealmIds: string[];
  completedRealmIds: string[];
  avgScore: number;
  status: 'Tốt' | 'Ổn định' | 'Cần hỗ trợ';
}

export interface CivoraClass {
  id: string;
  name: string;
  grade: string;
  classCode: string;
  teacherName: string;
  students: ClassroomStudent[];
}

export interface PracticalSubmission {
  realmId: string;
  choiceId: string;
  reflection: string;
  completedAt: string;
}

export interface StudentProgressState {
  uid: string;
  studentName: string;
  classId: string;
  className: string;
  avatarId: string;
  coins: number;
  xp: number;
  weeklyXp: number;
  unlockedRealmIds: string[];
  completedLessonIds: string[];
  completedPracticeRealmIds: string[];
  completedPracticalRealmIds: string[];
  completedGateRealmIds: string[];
  claimedRewardKeys: string[];
  earnedBadgeIds: string[];
  ownedItemIds: string[];
  equippedOutfitId: string;
  equippedAccessoryId: string;
  equippedRoomId: string;
  coinHistory: CoinTransaction[];
  submissions: QuizSubmission[];
  practicalSubmissions: PracticalSubmission[];
  dailyCheckInDate: string;
  currentMapRealmId: string;
  personalIsland: PersonalIslandState;
}

export interface CivoraWorkspaceData {
  realms: Realm[];
  lessons: LessonContent[];
  questions: Question[];
  assignments: Assignment[];
  classes: CivoraClass[];
  shopItems: ShopItem[];
  leaderboardEnabled: boolean;
}
