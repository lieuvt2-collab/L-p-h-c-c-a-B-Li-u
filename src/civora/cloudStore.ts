import { User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  createInitialStudentProgress,
  createStarterPersonalIsland,
  INITIAL_WORKSPACE_DATA,
  ISLAND_BUILDINGS,
} from './seedData';
import {
  CivoraWorkspaceData,
  IslandBuildingId,
  IslandPlacement,
  PersonalIslandState,
  StudentProgressState,
} from './types';

const WORKSPACE_STORAGE_KEY = 'civora_gdcd7_50q_v4';
const STUDENT_STORAGE_KEY = 'civora_gdcd7_student_v1';
const WORKSPACE_DOC_PATH = 'civoraWorkspaces/main';

const VALID_ISLAND_THEMES = new Set<PersonalIslandState['theme']>(['emerald', 'sakura', 'coastal']);
const VALID_BUILDING_IDS = new Set<string>(ISLAND_BUILDINGS.map((b) => b.id));

function sanitizePersonalIsland(
  raw: unknown,
  studentName: string
): PersonalIslandState {
  const starter = createStarterPersonalIsland(studentName);
  if (!raw || typeof raw !== 'object') return starter;
  const candidate = raw as Partial<PersonalIslandState>;
  const islandName =
    typeof candidate.islandName === 'string' && candidate.islandName.trim().length > 0
      ? candidate.islandName.trim().slice(0, 60)
      : starter.islandName;
  const theme: PersonalIslandState['theme'] =
    typeof candidate.theme === 'string' &&
    VALID_ISLAND_THEMES.has(candidate.theme as PersonalIslandState['theme'])
      ? (candidate.theme as PersonalIslandState['theme'])
      : starter.theme;

  const placements: IslandPlacement[] = Array.isArray(candidate.placements)
    ? candidate.placements
        .filter(
          (p): p is IslandPlacement =>
            Boolean(p) &&
            typeof p === 'object' &&
            typeof p.plotId === 'string' &&
            typeof p.buildingId === 'string' &&
            VALID_BUILDING_IDS.has(p.buildingId)
        )
        .slice(0, 12)
        .map((p) => ({
          plotId: p.plotId.slice(0, 24),
          buildingId: p.buildingId as IslandBuildingId,
          level: p.level === 2 || p.level === 3 ? p.level : 1,
          rotationQuarter:
            typeof p.rotationQuarter === 'number' && Number.isFinite(p.rotationQuarter)
              ? ((Math.round(p.rotationQuarter) % 4) + 4) % 4
              : 0,
        }))
    : starter.placements;

  return {
    islandName,
    theme,
    placements,
  };
}

function mergeUpgradedWorkspace(parsed: Partial<CivoraWorkspaceData>): CivoraWorkspaceData {
  const realms =
    Array.isArray(parsed.realms) && parsed.realms.length > 0
      ? parsed.realms
      : INITIAL_WORKSPACE_DATA.realms;

  // Auto-align legacy lesson-5..7 if a previous Firestore snapshot had older order
  let lessons =
    Array.isArray(parsed.lessons) && parsed.lessons.length > 0
      ? parsed.lessons
      : INITIAL_WORKSPACE_DATA.lessons;
  const lesson5 = lessons.find((l) => l.id === 'lesson-5');
  if (lesson5 && !lesson5.topic.toLowerCase().includes('trách nhiệm')) {
    const customLessons = lessons.filter(
      (l) => !INITIAL_WORKSPACE_DATA.lessons.some((seedL) => seedL.id === l.id)
    );
    lessons = [...INITIAL_WORKSPACE_DATA.lessons, ...customLessons];
  }

  // Upgrade legacy < 250 question snapshots to the full 350-question bank while preserving teacher custom questions
  let questions =
    Array.isArray(parsed.questions) && parsed.questions.length > 0
      ? parsed.questions
      : INITIAL_WORKSPACE_DATA.questions;
  if (questions.length < 250) {
    const seedIds = new Set(INITIAL_WORKSPACE_DATA.questions.map((q) => q.id));
    const customTeacherQuestions = questions.filter((q) => !seedIds.has(q.id));
    questions = [...INITIAL_WORKSPACE_DATA.questions, ...customTeacherQuestions];
  }

  // Merge new 3D Personal Island shop items into existing shop catalogs
  const existingShop =
    Array.isArray(parsed.shopItems) && parsed.shopItems.length > 0
      ? parsed.shopItems
      : INITIAL_WORKSPACE_DATA.shopItems;
  const existingShopIds = new Set(existingShop.map((i) => i.id));
  const missingSeedShop = INITIAL_WORKSPACE_DATA.shopItems.filter(
    (item) => !existingShopIds.has(item.id)
  );
  const shopItems = [...existingShop, ...missingSeedShop];

  return {
    realms,
    lessons,
    questions,
    assignments: Array.isArray(parsed.assignments)
      ? parsed.assignments
      : INITIAL_WORKSPACE_DATA.assignments,
    classes:
      Array.isArray(parsed.classes) && parsed.classes.length > 0
        ? parsed.classes
        : INITIAL_WORKSPACE_DATA.classes,
    shopItems,
    leaderboardEnabled:
      typeof parsed.leaderboardEnabled === 'boolean' ? parsed.leaderboardEnabled : true,
  };
}

export function loadLocalWorkspace(): CivoraWorkspaceData {
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return INITIAL_WORKSPACE_DATA;
    const parsed = JSON.parse(raw) as Partial<CivoraWorkspaceData>;
    return mergeUpgradedWorkspace(parsed);
  } catch {
    return INITIAL_WORKSPACE_DATA;
  }
}

export function saveLocalWorkspace(data: CivoraWorkspaceData): void {
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalStudentProgress(uidKey = 'demo-student'): StudentProgressState {
  try {
    const raw = window.localStorage.getItem(`${STUDENT_STORAGE_KEY}_${uidKey}`);
    if (!raw) return createInitialStudentProgress('Nguyễn Bảo An', 'class-7a1', '7A1', uidKey);
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    const base = createInitialStudentProgress(
      parsed.studentName || 'Nguyễn Bảo An',
      parsed.classId || 'class-7a1',
      parsed.className || '7A1',
      uidKey
    );
    const mergedName = parsed.studentName || base.studentName;
    return {
      ...base,
      ...parsed,
      uid: uidKey,
      ownedItemIds: Array.from(new Set([...base.ownedItemIds, ...(parsed.ownedItemIds || [])])),
      personalIsland: sanitizePersonalIsland(parsed.personalIsland, mergedName),
    };
  } catch {
    return createInitialStudentProgress('Nguyễn Bảo An', 'class-7a1', '7A1', uidKey);
  }
}

export function saveLocalStudentProgress(state: StudentProgressState): void {
  try {
    window.localStorage.setItem(`${STUDENT_STORAGE_KEY}_${state.uid}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeCivoraWorkspace(
  onData: (data: CivoraWorkspaceData) => void,
  onSyncState?: (synced: boolean) => void
): () => void {
  const ref = doc(db, 'civoraWorkspaces', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data() as Partial<CivoraWorkspaceData>;
        const merged = mergeUpgradedWorkspace(d);
        saveLocalWorkspace(merged);
        onData(merged);
        onSyncState?.(true);
      } else {
        onSyncState?.(true);
      }
    },
    (error) => {
      onSyncState?.(false);
      console.warn('Firestore workspace read fallback to local mode:', error.message);
    }
  );
}

export async function saveCivoraWorkspaceToCloud(
  user: User,
  data: CivoraWorkspaceData
): Promise<boolean> {
  saveLocalWorkspace(data);
  if (!user.emailVerified) return false;
  const ref = doc(db, 'civoraWorkspaces', 'main');
  try {
    await setDoc(
      ref,
      {
        realms: data.realms.slice(0, 40),
        lessons: data.lessons.slice(0, 80),
        questions: data.questions.slice(0, 600),
        assignments: data.assignments.slice(0, 100),
        classes: data.classes.slice(0, 40),
        shopItems: data.shopItems.slice(0, 80),
        leaderboardEnabled: data.leaderboardEnabled,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, WORKSPACE_DOC_PATH);
  }
}

export async function loadOrSyncStudentFromCloud(
  user: User,
  fallbackLocal: StudentProgressState
): Promise<StudentProgressState> {
  const path = `civoraStudents/${user.uid}`;
  const ref = doc(db, 'civoraStudents', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data() as Partial<StudentProgressState>;
      const mergedName = d.studentName || fallbackLocal.studentName;
      const merged: StudentProgressState = {
        ...fallbackLocal,
        ...d,
        uid: user.uid,
        ownedItemIds: Array.from(
          new Set([...fallbackLocal.ownedItemIds, ...(d.ownedItemIds || [])])
        ),
        personalIsland: sanitizePersonalIsland(
          d.personalIsland ?? fallbackLocal.personalIsland,
          mergedName
        ),
      };
      saveLocalStudentProgress(merged);
      return merged;
    }
    const initial: StudentProgressState = {
      ...fallbackLocal,
      uid: user.uid,
      studentName: fallbackLocal.studentName || user.displayName || 'Học sinh CIVORA',
      personalIsland: sanitizePersonalIsland(
        fallbackLocal.personalIsland,
        fallbackLocal.studentName || user.displayName || 'Học sinh CIVORA'
      ),
    };
    await saveStudentProgressToCloud(user, initial);
    return initial;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveStudentProgressToCloud(
  user: User,
  progress: StudentProgressState
): Promise<void> {
  saveLocalStudentProgress(progress);
  if (!user.emailVerified) return;
  const path = `civoraStudents/${user.uid}`;
  const safeIsland = sanitizePersonalIsland(progress.personalIsland, progress.studentName);
  try {
    await setDoc(
      doc(db, 'civoraStudents', user.uid),
      {
        uid: user.uid,
        studentName: progress.studentName.slice(0, 80),
        classId: progress.classId.slice(0, 64),
        className: progress.className.slice(0, 40),
        avatarId: progress.avatarId.slice(0, 60),
        coins: Math.max(0, Math.min(500000, Math.round(progress.coins))),
        xp: Math.max(0, Math.min(500000, Math.round(progress.xp))),
        weeklyXp: Math.max(0, Math.min(500000, Math.round(progress.weeklyXp))),
        unlockedRealmIds: progress.unlockedRealmIds.slice(0, 40),
        completedLessonIds: progress.completedLessonIds.slice(0, 80),
        completedPracticeRealmIds: progress.completedPracticeRealmIds.slice(0, 40),
        completedPracticalRealmIds: progress.completedPracticalRealmIds.slice(0, 40),
        completedGateRealmIds: progress.completedGateRealmIds.slice(0, 40),
        claimedRewardKeys: progress.claimedRewardKeys.slice(0, 200),
        earnedBadgeIds: progress.earnedBadgeIds.slice(0, 30),
        ownedItemIds: progress.ownedItemIds.slice(0, 80),
        equippedOutfitId: progress.equippedOutfitId.slice(0, 60),
        equippedAccessoryId: progress.equippedAccessoryId.slice(0, 60),
        equippedRoomId: progress.equippedRoomId.slice(0, 60),
        coinHistory: progress.coinHistory.slice(0, 60),
        submissions: progress.submissions.slice(0, 80),
        practicalSubmissions: progress.practicalSubmissions.slice(0, 40),
        dailyCheckInDate: progress.dailyCheckInDate.slice(0, 20),
        currentMapRealmId: progress.currentMapRealmId.slice(0, 60),
        personalIsland: safeIsland,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
