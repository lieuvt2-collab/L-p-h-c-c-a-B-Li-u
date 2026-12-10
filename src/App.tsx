import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Bot,
  GraduationCap,
  HelpCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import civoraAiMascot from './assets/images/civora_ai_robot_mascot_1796806555218.jpg';
import { CivoraAiAssistantModal } from './civora/CivoraAiAssistantModal';
import { CivoraCityMap3D } from './civora/CivoraCityMap3D';
import { CivoraBookLeafLogo3D, SidebarIcon3D } from './civora/CivoraSidebarIcons3D';
import {
  loadLocalStudentProgress,
  loadLocalWorkspace,
  loadOrSyncStudentFromCloud,
  saveCivoraWorkspaceToCloud,
  saveLocalStudentProgress,
  saveLocalWorkspace,
  saveStudentProgressToCloud,
  subscribeCivoraWorkspace,
} from './civora/cloudStore';
import { LoginPortalScreen } from './civora/LoginPortalScreen';
import { MyPersonalIsland3D } from './civora/MyPersonalIsland3D';
import { QuizEngineModal, QuizSessionConfig } from './civora/QuizEngineModal';
import { RealmExplorerView } from './civora/RealmExplorerView';
import {
  CIVORA_BADGES,
  createInitialStudentProgress,
  getLevelInfo,
  ISLAND_BUILDINGS,
} from './civora/seedData';
import { StudentAchievementsView } from './civora/StudentAchievementsView';
import { StudentMissionsShopView } from './civora/StudentMissionsShopView';
import { StudentPassportView } from './civora/StudentPassportView';
import { StudentProfileView } from './civora/StudentProfileView';
import { TeacherPortalView } from './civora/TeacherPortalView';
import {
  Assignment,
  CivoraWorkspaceData,
  IslandBuildingId,
  PersonalIslandState,
  PortalMode,
  Question,
  QuizSubmission,
  Realm,
  ShopItem,
  StudentProgressState,
  StudentTab,
} from './civora/types';
import { auth, loginWithGoogle, logoutAccount } from './lib/firebase';
import { resumeAmbientAudioIfNeeded, setAmbientMusicEnabled } from './utils/ambientMusic';
import { launchCelebrationConfetti } from './utils/confettiFx';
import { playTone } from './utils/soundFx';

const ADMIN_EMAIL = 'lieuvo532106@gmail.com';

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const STUDENT_NAV_ITEMS: {
  id: StudentTab;
  label: string;
  twoLine?: [string, string];
}[] = [
  { id: 'map', label: 'Thế giới', twoLine: ['Thế giới', 'Khám phá'] },
  { id: 'my-island', label: 'Đảo của tôi', twoLine: ['Đảo', 'của tôi'] },
  { id: 'missions', label: 'Nhiệm vụ' },
  { id: 'shop', label: 'Cửa hàng' },
  { id: 'passport', label: 'Hộ chiếu' },
  { id: 'achievements', label: 'Thành tích' },
  { id: 'profile', label: 'Hồ sơ' },
];

export function App() {
  const [workspace, setWorkspace] = useState<CivoraWorkspaceData>(() => loadLocalWorkspace());
  const [student, setStudent] = useState<StudentProgressState>(() =>
    loadLocalStudentProgress('demo-student')
  );

  const [authUser, setAuthUser] = useState<User | null>(null);
  // Launch directly into the 3D Fantasy Adventure Island Student Portal!
  const [enteredPortal, setEnteredPortal] = useState<PortalMode | 'login'>('student');
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  // Student UI state — defaults to full-screen 'map' (CIVORA 3D Fantasy Island)
  const [studentTab, setStudentTab] = useState<StudentTab>('map');
  const [selectedMapRealmId, setSelectedMapRealmId] = useState<string | null>(null);
  const [activeRealmId, setActiveRealmId] = useState<string | null>(null);
  const [justUnlockedRealmId, setJustUnlockedRealmId] = useState<string | null>(null);
  const [activeQuizSession, setActiveQuizSession] = useState<QuizSessionConfig | null>(null);
  const [assistantModalMode, setAssistantModalMode] = useState<'ai' | 'guide' | null>(null);

  // Audio preferences
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  }, []);

  const canWriteCloudWorkspace = Boolean(
    authUser && authUser.emailVerified && authUser.email?.toLowerCase() === ADMIN_EMAIL
  );

  // Sync Firebase Auth & Workspace subscription
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authUser || !authUser.emailVerified) {
      setIsCloudSynced(false);
      return;
    }
    const unsub = subscribeCivoraWorkspace(
      (data) => setWorkspace(data),
      (synced) => setIsCloudSynced(synced)
    );
    return () => unsub();
  }, [authUser]);

  // Ambient music sync
  useEffect(() => {
    setAmbientMusicEnabled(musicEnabled);
    return () => setAmbientMusicEnabled(false);
  }, [musicEnabled]);

  useEffect(() => {
    const resume = () => resumeAmbientAudioIfNeeded();
    window.addEventListener('pointerdown', resume, { passive: true });
    return () => window.removeEventListener('pointerdown', resume);
  }, []);

  const persistWorkspace = useCallback(
    (updater: (prev: CivoraWorkspaceData) => CivoraWorkspaceData) => {
      setWorkspace((prev) => {
        const next = updater(prev);
        saveLocalWorkspace(next);
        if (authUser && authUser.emailVerified && authUser.email?.toLowerCase() === ADMIN_EMAIL) {
          saveCivoraWorkspaceToCloud(authUser, next).catch(() => {
            // Handled via local fallback
          });
        }
        return next;
      });
    },
    [authUser]
  );

  const persistStudent = useCallback(
    (updater: (prev: StudentProgressState) => StudentProgressState) => {
      setStudent((prev) => {
        const next = updater(prev);
        saveLocalStudentProgress(next);
        if (authUser && authUser.emailVerified && next.uid === authUser.uid) {
          saveStudentProgressToCloud(authUser, next).catch(() => {
            // Keep local progress safe
          });
        }
        return next;
      });
    },
    [authUser]
  );

  const syncStudentIntoClassRow = useCallback(
    (nextStudent: StudentProgressState) => {
      const avgScore =
        nextStudent.submissions.length > 0
          ? Number(
              (
                nextStudent.submissions.reduce((sum, s) => sum + s.score10, 0) /
                nextStudent.submissions.length
              ).toFixed(1)
            )
          : 8.5;
      const missionsCount =
        nextStudent.completedLessonIds.length +
        nextStudent.completedPracticeRealmIds.length +
        nextStudent.completedPracticalRealmIds.length +
        nextStudent.completedGateRealmIds.length +
        nextStudent.submissions.filter((s) => s.sourceType === 'assignment' && s.passed).length;

      const nextStatus: 'Tốt' | 'Ổn định' | 'Cần hỗ trợ' =
        avgScore >= 8 ? 'Tốt' : avgScore >= 6.5 ? 'Ổn định' : 'Cần hỗ trợ';

      setWorkspace((prev) => {
        const updatedClasses = prev.classes.map((cls) => {
          if (cls.id !== nextStudent.classId) return cls;
          const idx = cls.students.findIndex(
            (s) =>
              s.id === nextStudent.uid ||
              s.fullName.trim().toLowerCase() === nextStudent.studentName.trim().toLowerCase()
          );
          if (idx >= 0) {
            const copy = [...cls.students];
            copy[idx] = {
              ...copy[idx],
              fullName: nextStudent.studentName,
              avatarId: nextStudent.avatarId,
              xp: nextStudent.xp,
              weeklyXp: nextStudent.weeklyXp,
              coins: nextStudent.coins,
              completedMissionsCount: Math.max(copy[idx].completedMissionsCount, missionsCount),
              unlockedRealmIds: nextStudent.unlockedRealmIds,
              completedRealmIds: nextStudent.completedGateRealmIds,
              avgScore,
              status: nextStatus,
            };
            return { ...cls, students: copy };
          }
          return {
            ...cls,
            students: [
              ...cls.students,
              {
                id: nextStudent.uid,
                studentCode: `${cls.name}-${String(cls.students.length + 1).padStart(2, '0')}`,
                fullName: nextStudent.studentName,
                email: authUser?.email || 'hocsinh@civora.edu.vn',
                avatarId: nextStudent.avatarId,
                xp: nextStudent.xp,
                weeklyXp: nextStudent.weeklyXp,
                coins: nextStudent.coins,
                completedMissionsCount: missionsCount,
                unlockedRealmIds: nextStudent.unlockedRealmIds,
                completedRealmIds: nextStudent.completedGateRealmIds,
                avgScore,
                status: nextStatus,
              },
            ],
          };
        });
        const nextWs = { ...prev, classes: updatedClasses };
        saveLocalWorkspace(nextWs);
        return nextWs;
      });
    },
    [authUser]
  );

  const effectiveUnlockedRealmIds = useMemo(() => {
    const teacherOpened = workspace.realms.filter((r) => !r.isLocked).map((r) => r.id);
    return Array.from(new Set([...student.unlockedRealmIds, ...teacherOpened]));
  }, [workspace.realms, student.unlockedRealmIds]);

  const effectiveStudent = useMemo<StudentProgressState>(
    () => ({
      ...student,
      unlockedRealmIds: effectiveUnlockedRealmIds,
    }),
    [student, effectiveUnlockedRealmIds]
  );

  const sortedRealms = useMemo(
    () => [...workspace.realms].sort((a, b) => a.order - b.order),
    [workspace.realms]
  );

  const prepareStudentSession = (
    uidKey: string,
    studentNameInput: string,
    classCodeInput: string
  ): StudentProgressState => {
    const matchedClass =
      workspace.classes.find(
        (c) => c.classCode.toUpperCase() === classCodeInput.trim().toUpperCase()
      ) || workspace.classes[0];
    const localLoaded = loadLocalStudentProgress(uidKey);
    const prepared: StudentProgressState = {
      ...localLoaded,
      uid: uidKey,
      studentName: studentNameInput.trim() || localLoaded.studentName,
      classId: matchedClass?.id || localLoaded.classId,
      className: matchedClass?.name || localLoaded.className,
    };
    saveLocalStudentProgress(prepared);
    return prepared;
  };

  const handleGoogleEnter = async (
    mode: PortalMode,
    studentNameInput: string,
    classCodeInput: string
  ) => {
    const user: User = authUser || (await loginWithGoogle()).user;
    setAuthUser(user);
    if (mode === 'student') {
      const localBase = prepareStudentSession(
        user.uid,
        studentNameInput || user.displayName || 'Học sinh CIVORA',
        classCodeInput
      );
      try {
        const synced = await loadOrSyncStudentFromCloud(user, localBase);
        setStudent(synced);
      } catch {
        setStudent(localBase);
      }
      setStudentTab('map');
      setActiveRealmId(null);
      setEnteredPortal('student');
      showToast(
        `Chào mừng ${studentNameInput || user.displayName || 'công dân nhí'} đến với Thành phố CIVORA!`
      );
    } else {
      setEnteredPortal('teacher');
      showToast('Đã vào Phân hệ Giáo viên CIVORA.');
    }
  };

  const handleDemoEnter = (
    mode: PortalMode,
    studentNameInput: string,
    classCodeInput: string
  ) => {
    if (mode === 'student') {
      const prepared = prepareStudentSession('demo-student', studentNameInput, classCodeInput);
      setStudent(prepared);
      setStudentTab('map');
      setActiveRealmId(null);
      setEnteredPortal('student');
      playTone('click', soundEnabled);
      showToast(`Chào mừng ${prepared.studentName} đến với Thành phố Công dân CIVORA!`);
    } else {
      setEnteredPortal('teacher');
      playTone('click', soundEnabled);
      showToast('Đang trải nghiệm Phân hệ Giáo viên CIVORA.');
    }
  };

  const handleLogout = async () => {
    setEnteredPortal('login');
    setActiveRealmId(null);
    setActiveQuizSession(null);
    if (authUser) {
      try {
        await logoutAccount();
      } catch {
        // Ignore
      }
    }
  };

  // Student Gamification Actions
  const handleDailyCheckIn = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (student.dailyCheckInDate === today) {
      showToast('Hôm nay em đã điểm danh nhận thưởng rồi nhé!');
      return;
    }
    const prevLevel = getLevelInfo(student.xp).current.level;
    let nextSnapshot: StudentProgressState | null = null;
    persistStudent((prev) => {
      const updated: StudentProgressState = {
        ...prev,
        dailyCheckInDate: today,
        coins: prev.coins + 25,
        xp: prev.xp + 20,
        weeklyXp: prev.weeklyXp + 20,
        coinHistory: [
          {
            id: `tx-checkin-${Date.now()}`,
            date: today,
            amount: 25,
            reason: 'Điểm danh công dân hằng ngày',
          },
          ...prev.coinHistory,
        ],
      };
      nextSnapshot = updated;
      return updated;
    });
    if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
    playTone('reward', soundEnabled);
    const newLevel = getLevelInfo(student.xp + 20).current.level;
    if (newLevel > prevLevel) {
      launchCelebrationConfetti();
      showToast(`Điểm danh thành công (+25 Xu, +20 XP) & Thăng Cấp ${newLevel}!`);
    } else {
      showToast('Điểm danh thành công! Em nhận được +25 Xu và +20 XP.');
    }
  };

  const handleCompleteLesson = (lessonId: string) => {
    const rewardKey = `lesson:${lessonId}`;
    const alreadyClaimed = student.claimedRewardKeys.includes(rewardKey);
    const today = new Date().toISOString().slice(0, 10);
    const lessonTitle =
      workspace.lessons.find((l) => l.id === lessonId)?.title || 'Bài học GDCD 7';
    let nextSnapshot: StudentProgressState | null = null;

    persistStudent((prev) => {
      const completedLessonIds = Array.from(new Set([...prev.completedLessonIds, lessonId]));
      if (alreadyClaimed) {
        nextSnapshot = { ...prev, completedLessonIds };
        return nextSnapshot;
      }
      const updated: StudentProgressState = {
        ...prev,
        completedLessonIds,
        claimedRewardKeys: [...prev.claimedRewardKeys, rewardKey],
        coins: prev.coins + 20,
        xp: prev.xp + 30,
        weeklyXp: prev.weeklyXp + 30,
        coinHistory: [
          {
            id: `tx-lesson-${Date.now()}`,
            date: today,
            amount: 20,
            reason: `Hoàn thành Khám phá kiến thức: ${lessonTitle}`,
          },
          ...prev.coinHistory,
        ],
      };
      nextSnapshot = updated;
      return updated;
    });

    if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
    playTone('success', soundEnabled);
    showToast(
      alreadyClaimed
        ? 'Đã ghi nhận ôn lại bài học (phần thưởng chỉ cộng 1 lần đầu).'
        : 'Hoàn thành Khám phá kiến thức! +20 Xu & +30 XP.'
    );
  };

  const handleSubmitPracticalMission = (
    realm: Realm,
    choiceId: string,
    reflection: string
  ) => {
    const rewardKey = `practical:${realm.id}`;
    const alreadyClaimed = student.claimedRewardKeys.includes(rewardKey);
    const today = new Date().toISOString().slice(0, 10);
    let nextSnapshot: StudentProgressState | null = null;

    persistStudent((prev) => {
      const completedPracticalRealmIds = Array.from(
        new Set([...prev.completedPracticalRealmIds, realm.id])
      );
      const practicalSubmissions = [
        {
          realmId: realm.id,
          choiceId,
          reflection: reflection.trim(),
          completedAt: new Date().toLocaleString('vi-VN'),
        },
        ...prev.practicalSubmissions.filter((p) => p.realmId !== realm.id),
      ];

      if (alreadyClaimed) {
        nextSnapshot = { ...prev, completedPracticalRealmIds, practicalSubmissions };
        return nextSnapshot;
      }

      const updated: StudentProgressState = {
        ...prev,
        completedPracticalRealmIds,
        practicalSubmissions,
        claimedRewardKeys: [...prev.claimedRewardKeys, rewardKey],
        coins: prev.coins + realm.practicalMission.rewardCoins,
        xp: prev.xp + realm.practicalMission.rewardXp,
        weeklyXp: prev.weeklyXp + realm.practicalMission.rewardXp,
        coinHistory: [
          {
            id: `tx-prac-${Date.now()}`,
            date: today,
            amount: realm.practicalMission.rewardCoins,
            reason: `Hoàn thành Nhiệm vụ thực tế tại ${realm.name}`,
          },
          ...prev.coinHistory,
        ],
      };
      nextSnapshot = updated;
      return updated;
    });

    if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
    playTone('reward', soundEnabled);
    showToast(
      alreadyClaimed
        ? 'Đã cập nhật phản hồi nhiệm vụ thực tế!'
        : `Tuyệt vời! Hoàn thành Nhiệm vụ thực tế (+${realm.practicalMission.rewardCoins} Xu, +${realm.practicalMission.rewardXp} XP).`
    );
  };

  const handleStartPracticeQuiz = (
    realm: Realm,
    realmQuestions: Question[],
    questionCount = 10
  ) => {
    if (realmQuestions.length === 0) {
      showToast('Khu vực này chưa có câu hỏi luyện tập. Giáo viên có thể thêm trong Ngân hàng câu hỏi.');
      return;
    }
    const rewardKey = `practice:${realm.id}`;
    const count = Math.min(Math.max(1, questionCount), realmQuestions.length);
    const picked = shuffleList(realmQuestions).slice(0, count);
    const timeLimitMinutes = count <= 10 ? 10 : count <= 20 ? 18 : 35;
    const rewardCoins = count >= 50 ? 90 : count >= 20 ? 55 : 35;
    const rewardXp = count >= 50 ? 120 : count >= 20 ? 75 : 45;

    setActiveQuizSession({
      sourceType: 'realm-quiz',
      sourceId: realm.id,
      sourceTitle: `Thử thách trí tuệ (${count} câu) — ${realm.name}`,
      realmId: realm.id,
      questions: picked,
      timeLimitMinutes,
      passPercent: 60,
      rewardCoins,
      rewardXp,
      showInstantFeedback: true,
      shuffleQuestions: true,
      shuffleOptions: true,
      alreadyClaimedReward: student.claimedRewardKeys.includes(rewardKey),
    });
  };

  const handleStartGateExam = (realm: Realm, realmQuestions: Question[]) => {
    if (realmQuestions.length === 0) {
      showToast('Chưa có câu hỏi tổng hợp cho Cổng chinh phục khu vực này.');
      return;
    }
    const rewardKey = `gate:${realm.id}`;
    const gateQuestions = shuffleList(realmQuestions).slice(0, Math.min(15, realmQuestions.length));
    setActiveQuizSession({
      sourceType: 'realm-gate',
      sourceId: realm.id,
      sourceTitle: `Cổng chinh phục (${gateQuestions.length} câu) — ${realm.name}`,
      realmId: realm.id,
      questions: gateQuestions,
      timeLimitMinutes: 15,
      passPercent: realm.gatePassPercent || 70,
      rewardCoins: realm.rewardCoins,
      rewardXp: realm.rewardXp,
      showInstantFeedback: false,
      shuffleQuestions: true,
      shuffleOptions: true,
      alreadyClaimedReward: student.claimedRewardKeys.includes(rewardKey),
    });
  };

  const handleStartAssignment = (assignment: Assignment) => {
    const attemptsUsed = student.submissions.filter(
      (s) => s.sourceType === 'assignment' && s.sourceId === assignment.id
    ).length;
    if (attemptsUsed >= assignment.maxAttempts) {
      showToast(`Em đã dùng hết ${assignment.maxAttempts} lượt làm cho nhiệm vụ này.`);
      return;
    }
    const allowedLessons = new Set(assignment.taughtLessonIds);
    const quizQuestions = assignment.questionIds
      .map((qid) => workspace.questions.find((q) => q.id === qid))
      .filter((q): q is Question => Boolean(q && allowedLessons.has(q.lessonId)));

    if (quizQuestions.length === 0) {
      showToast('Đề kiểm tra này chưa có câu hỏi hợp lệ.');
      return;
    }

    const rewardKey = `assignment:${assignment.id}`;
    setActiveQuizSession({
      sourceType: 'assignment',
      sourceId: assignment.id,
      sourceTitle: assignment.title,
      questions: quizQuestions,
      timeLimitMinutes: assignment.timeLimitMinutes,
      passPercent: 60,
      rewardCoins: assignment.rewardCoins,
      rewardXp: assignment.rewardXp,
      showInstantFeedback: assignment.showInstantFeedback,
      shuffleQuestions: assignment.shuffleQuestions,
      shuffleOptions: assignment.shuffleOptions,
      alreadyClaimedReward: student.claimedRewardKeys.includes(rewardKey),
    });
  };

  const handleFinishQuiz = (result: {
    session: QuizSessionConfig;
    correctCount: number;
    totalQuestions: number;
    score10: number;
    durationSeconds: number;
    passed: boolean;
  }) => {
    const { session, correctCount, totalQuestions, score10, durationSeconds, passed } = result;
    const rewardKey =
      session.sourceType === 'realm-quiz'
        ? `practice:${session.sourceId}`
        : session.sourceType === 'realm-gate'
          ? `gate:${session.sourceId}`
          : `assignment:${session.sourceId}`;

    const today = new Date().toISOString().slice(0, 10);
    const shouldAward = passed && !student.claimedRewardKeys.includes(rewardKey);
    const prevLevel = getLevelInfo(student.xp).current.level;
    let unlockedNextRealm: Realm | null = null;
    let earnedNewBadgeName: string | null = null;
    let nextSnapshot: StudentProgressState | null = null;

    persistStudent((prev) => {
      const submission: QuizSubmission = {
        id: `sub-${Date.now()}`,
        studentId: prev.uid,
        studentName: prev.studentName,
        classId: prev.classId,
        sourceType: session.sourceType,
        sourceId: session.sourceId,
        sourceTitle: session.sourceTitle,
        realmId: session.realmId,
        correctCount,
        totalQuestions,
        score10,
        durationSeconds,
        submittedAt: new Date().toLocaleString('vi-VN'),
        passed,
        rewardClaimed: shouldAward,
      };

      let unlockedRealmIds = [...prev.unlockedRealmIds];
      let completedPracticeRealmIds = [...prev.completedPracticeRealmIds];
      let completedGateRealmIds = [...prev.completedGateRealmIds];
      let earnedBadgeIds = [...prev.earnedBadgeIds];
      let currentMapRealmId = prev.currentMapRealmId;

      if (passed && session.sourceType === 'realm-quiz' && session.realmId) {
        completedPracticeRealmIds = Array.from(
          new Set([...completedPracticeRealmIds, session.realmId])
        );
      }

      if (passed && session.sourceType === 'realm-gate' && session.realmId) {
        completedGateRealmIds = Array.from(new Set([...completedGateRealmIds, session.realmId]));
        const currentRealm = sortedRealms.find((r) => r.id === session.realmId);
        if (currentRealm) {
          if (currentRealm.badgeId && !earnedBadgeIds.includes(currentRealm.badgeId)) {
            earnedBadgeIds.push(currentRealm.badgeId);
            earnedNewBadgeName =
              CIVORA_BADGES.find((b) => b.id === currentRealm.badgeId)?.name || null;
          }
          const idx = sortedRealms.findIndex((r) => r.id === currentRealm.id);
          const nextRealm = idx >= 0 ? sortedRealms[idx + 1] : null;
          if (nextRealm && !unlockedRealmIds.includes(nextRealm.id)) {
            unlockedRealmIds.push(nextRealm.id);
            unlockedNextRealm = nextRealm;
            currentMapRealmId = nextRealm.id;
          }
        }
      }

      const claimedRewardKeys = shouldAward
        ? Array.from(new Set([...prev.claimedRewardKeys, rewardKey]))
        : prev.claimedRewardKeys;

      const coins = shouldAward ? prev.coins + session.rewardCoins : prev.coins;
      const xp = shouldAward ? prev.xp + session.rewardXp : prev.xp;
      const weeklyXp = shouldAward ? prev.weeklyXp + session.rewardXp : prev.weeklyXp;

      const coinHistory = shouldAward
        ? [
            {
              id: `tx-quiz-${Date.now()}`,
              date: today,
              amount: session.rewardCoins,
              reason: `Hoàn thành ${session.sourceTitle}`,
            },
            ...prev.coinHistory,
          ]
        : prev.coinHistory;

      const updated: StudentProgressState = {
        ...prev,
        coins,
        xp,
        weeklyXp,
        unlockedRealmIds,
        completedPracticeRealmIds,
        completedGateRealmIds,
        claimedRewardKeys,
        earnedBadgeIds,
        coinHistory,
        currentMapRealmId,
        submissions: [submission, ...prev.submissions],
      };
      nextSnapshot = updated;
      return updated;
    });

    if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);

    if (unlockedNextRealm) {
      const unlocked: Realm = unlockedNextRealm;
      setJustUnlockedRealmId(unlocked.id);
      setSelectedMapRealmId(unlocked.id);
      launchCelebrationConfetti();
      playTone('stage-clear', soundEnabled);
      showToast(
        `Chinh phục thành công! Đã mở khu vực "${unlocked.name}"${
          earnedNewBadgeName ? ` & nhận huy hiệu "${earnedNewBadgeName}"` : ''
        }!`
      );
    } else if (shouldAward) {
      const newLevel = getLevelInfo(student.xp + session.rewardXp).current.level;
      if (newLevel > prevLevel) {
        launchCelebrationConfetti();
        showToast(
          `Xuất sắc! +${session.rewardCoins} Xu, +${session.rewardXp} XP và Thăng Cấp ${newLevel}!`
        );
      } else {
        showToast(
          `Hoàn thành xuất sắc! Nhận +${session.rewardCoins} Xu và +${session.rewardXp} XP.`
        );
      }
    }
  };

  const handleBuyOrEquipItem = (item: ShopItem) => {
    const owned = student.ownedItemIds.includes(item.id) || item.priceCoins === 0;
    const today = new Date().toISOString().slice(0, 10);

    if (!owned) {
      if (student.coins < item.priceCoins) {
        playTone('error', soundEnabled);
        showToast(`Em cần thêm ${item.priceCoins - student.coins} Xu để sở hữu "${item.name}".`);
        return;
      }
      let nextSnapshot: StudentProgressState | null = null;
      persistStudent((prev) => {
        const updated: StudentProgressState = {
          ...prev,
          coins: prev.coins - item.priceCoins,
          ownedItemIds: Array.from(new Set([...prev.ownedItemIds, item.id])),
          equippedOutfitId: item.category === 'Trang phục' ? item.id : prev.equippedOutfitId,
          equippedAccessoryId: item.category === 'Phụ kiện' ? item.id : prev.equippedAccessoryId,
          avatarId: item.category === 'Avatar' ? item.id : prev.avatarId,
          equippedRoomId:
            item.category === 'Không gian cá nhân' ? item.id : prev.equippedRoomId,
          coinHistory: [
            {
              id: `tx-shop-${Date.now()}`,
              date: today,
              amount: -item.priceCoins,
              reason: `Đổi vật phẩm Cửa hàng: ${item.name}`,
            },
            ...prev.coinHistory,
          ],
        };
        nextSnapshot = updated;
        return updated;
      });
      if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
      playTone('reward', soundEnabled);
      launchCelebrationConfetti();
      showToast(
        item.category === 'Công trình Đảo 3D'
          ? `Đã mở khóa "${item.name}"! Vào mục Đảo của tôi để xây công trình 3D nhé!`
          : `Đã đổi và trang bị "${item.name}" thành công!`
      );
      return;
    }

    if (item.category === 'Công trình Đảo 3D') {
      playTone('click', soundEnabled);
      setActiveRealmId(null);
      setStudentTab('my-island');
      showToast(`Hãy chọn một ô đất trống trên Đảo 3D để xây "${item.name}"!`);
      return;
    }

    persistStudent((prev) => ({
      ...prev,
      equippedOutfitId: item.category === 'Trang phục' ? item.id : prev.equippedOutfitId,
      equippedAccessoryId: item.category === 'Phụ kiện' ? item.id : prev.equippedAccessoryId,
      avatarId: item.category === 'Avatar' ? item.id : prev.avatarId,
      equippedRoomId: item.category === 'Không gian cá nhân' ? item.id : prev.equippedRoomId,
    }));
    playTone('click', soundEnabled);
    showToast(`Đã trang bị "${item.name}".`);
  };

  // WORLD 2: Personal 3D Island Builder Actions (Đảo của tôi)
  const handlePlaceOrBuyIslandBuilding = (plotId: string, buildingId: IslandBuildingId) => {
    const def = ISLAND_BUILDINGS.find((b) => b.id === buildingId);
    if (!def) return;

    const alreadyOwned = student.ownedItemIds.includes(buildingId) || def.priceCoins === 0;
    const cost = alreadyOwned ? 0 : def.priceCoins;
    if (student.coins < cost) {
      playTone('error', soundEnabled);
      showToast(`Em cần thêm ${cost - student.coins} Xu để xây "${def.name}" trên Đảo 3D!`);
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    let nextSnapshot: StudentProgressState | null = null;

    persistStudent((prev) => {
      const existingPlacements = prev.personalIsland.placements.filter((p) => p.plotId !== plotId);
      const nextPlacements = [
        ...existingPlacements,
        {
          plotId,
          buildingId,
          level: 1,
          rotationQuarter: 0,
        },
      ];
      const nextOwned = Array.from(new Set([...prev.ownedItemIds, buildingId]));
      const nextHistory =
        cost > 0
          ? [
              {
                id: `tx-island-${Date.now()}`,
                date: today,
                amount: -cost,
                reason: `Xây công trình Đảo 3D: ${def.name}`,
              },
              ...prev.coinHistory,
            ]
          : prev.coinHistory;

      const updated: StudentProgressState = {
        ...prev,
        coins: prev.coins - cost,
        xp: prev.xp + 15,
        weeklyXp: prev.weeklyXp + 15,
        ownedItemIds: nextOwned,
        coinHistory: nextHistory,
        personalIsland: {
          ...prev.personalIsland,
          placements: nextPlacements,
        },
      };
      nextSnapshot = updated;
      return updated;
    });

    if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
    playTone('reward', soundEnabled);
    launchCelebrationConfetti();
    showToast(
      cost > 0
        ? `Đã xây dựng "${def.name}" (-${cost} Xu, +15 XP) trên Đảo của em!`
        : `Đã đặt "${def.name}" (+15 XP) lên Đảo 3D của em!`
    );
  };

  const handleUpgradeIslandBuilding = (plotId: string) => {
    const placement = student.personalIsland.placements.find((p) => p.plotId === plotId);
    if (!placement || placement.level >= 3) return;
    const def = ISLAND_BUILDINGS.find((b) => b.id === placement.buildingId);
    if (!def) return;

    const upgradeCost = placement.level * 50;
    if (student.coins < upgradeCost) {
      playTone('error', soundEnabled);
      showToast(`Em cần thêm ${upgradeCost - student.coins} Xu để nâng cấp "${def.name}"!`);
      return;
    }

    const nextLevel = placement.level + 1;
    const today = new Date().toISOString().slice(0, 10);
    let nextSnapshot: StudentProgressState | null = null;

    persistStudent((prev) => {
      const updated: StudentProgressState = {
        ...prev,
        coins: prev.coins - upgradeCost,
        xp: prev.xp + 25,
        weeklyXp: prev.weeklyXp + 25,
        coinHistory: [
          {
            id: `tx-up-${Date.now()}`,
            date: today,
            amount: -upgradeCost,
            reason: `Nâng cấp ${def.name} lên Cấp ${nextLevel}`,
          },
          ...prev.coinHistory,
        ],
        personalIsland: {
          ...prev.personalIsland,
          placements: prev.personalIsland.placements.map((p) =>
            p.plotId === plotId ? { ...p, level: nextLevel } : p
          ),
        },
      };
      nextSnapshot = updated;
      return updated;
    });

    if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
    playTone('stage-clear', soundEnabled);
    launchCelebrationConfetti();
    showToast(`Tuyệt vời! "${def.name}" đã nâng lên Cấp ${nextLevel} (+25 XP)!`);
  };

  const handleRotateIslandBuilding = (plotId: string) => {
    persistStudent((prev) => ({
      ...prev,
      personalIsland: {
        ...prev.personalIsland,
        placements: prev.personalIsland.placements.map((p) =>
          p.plotId === plotId ? { ...p, rotationQuarter: (p.rotationQuarter + 1) % 4 } : p
        ),
      },
    }));
    playTone('click', soundEnabled);
  };

  const handleRemoveIslandBuilding = (plotId: string) => {
    const placement = student.personalIsland.placements.find((p) => p.plotId === plotId);
    if (!placement) return;
    const def = ISLAND_BUILDINGS.find((b) => b.id === placement.buildingId);
    persistStudent((prev) => ({
      ...prev,
      personalIsland: {
        ...prev.personalIsland,
        placements: prev.personalIsland.placements.filter((p) => p.plotId !== plotId),
      },
    }));
    playTone('click', soundEnabled);
    showToast(`Đã thu hồi "${def?.name || 'công trình'}" về kho Đảo 3D.`);
  };

  const handleRenameIsland = (nextName: string) => {
    const trimmed = nextName.trim().slice(0, 60);
    if (!trimmed) return;
    persistStudent((prev) => ({
      ...prev,
      personalIsland: {
        ...prev.personalIsland,
        islandName: trimmed,
      },
    }));
    playTone('click', soundEnabled);
    showToast(`Đã đổi tên Đảo thành "${trimmed}"!`);
  };

  const handleChangeIslandTheme = (theme: PersonalIslandState['theme']) => {
    persistStudent((prev) => ({
      ...prev,
      personalIsland: {
        ...prev.personalIsland,
        theme,
      },
    }));
    playTone('click', soundEnabled);
    const label =
      theme === 'emerald' ? 'Ngọc Bích' : theme === 'sakura' ? 'Hoa Anh Đào' : 'Biển Xanh';
    showToast(`Đã chuyển phong cách Đảo 3D sang chủ đề ${label}!`);
  };

  if (enteredPortal === 'login') {
    return (
      <LoginPortalScreen
        classes={workspace.classes}
        signedInUser={
          authUser
            ? {
                displayName: authUser.displayName,
                email: authUser.email,
                photoURL: authUser.photoURL,
              }
            : null
        }
        onGoogleEnter={handleGoogleEnter}
        onDemoEnter={handleDemoEnter}
        onSignOut={authUser ? handleLogout : undefined}
      />
    );
  }

  if (enteredPortal === 'teacher') {
    return (
      <>
        <TeacherPortalView
          workspace={workspace}
          allSubmissions={student.submissions}
          teacherName={authUser?.displayName || 'Cô Trần Minh Anh'}
          isCloudSynced={isCloudSynced}
          canWriteCloud={canWriteCloudWorkspace}
          onUpdateWorkspace={persistWorkspace}
          onSwitchToStudent={() => {
            setStudent((prev) =>
              prev.uid
                ? prev
                : createInitialStudentProgress(
                    'Nguyễn Bảo An',
                    workspace.classes[0]?.id || 'class-7a1',
                    workspace.classes[0]?.name || '7A1',
                    'demo-student'
                  )
            );
            setActiveRealmId(null);
            setStudentTab('map');
            setEnteredPortal('student');
          }}
          onLogout={handleLogout}
          onNotify={showToast}
        />
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-2xl border border-emerald-300 bg-emerald-900 px-4 py-3 text-sm font-bold text-white shadow-xl">
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  // 2-COLUMN FULL-VIEWPORT CIVORA STUDENT PORTAL (Reference-Matched Compact Dark-Teal Rail + Full-Bleed 3D Fantasy Adventure Map)
  const activeRealm = activeRealmId
    ? sortedRealms.find((r) => r.id === activeRealmId) || null
    : null;
  const activeRealmIndex = activeRealm
    ? sortedRealms.findIndex((r) => r.id === activeRealm.id)
    : -1;
  const nextRealmAfterActive =
    activeRealmIndex >= 0 ? sortedRealms[activeRealmIndex + 1] || null : null;

  const studentClassAssignments = workspace.assignments.filter(
    (a) => a.classId === effectiveStudent.classId || workspace.classes.length === 1
  );

  const is3DWorldFullscreen = !activeRealm && (studentTab === 'map' || studentTab === 'my-island');

  return (
    <div
      className={`min-h-screen text-[#123F3A] ${
        is3DWorldFullscreen
          ? 'bg-[#73C7E3] lg:h-screen lg:overflow-hidden'
          : 'bg-[#F8F2E4] pb-20 lg:pb-0'
      }`}
    >
      {/* Compact Mobile Header (shown only below lg) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[#19656E] bg-[#0E4B53] px-3 text-white lg:hidden">
        <button
          type="button"
          onClick={() => {
            setActiveRealmId(null);
            setStudentTab('map');
          }}
          className="flex items-center gap-2"
        >
          <CivoraBookLeafLogo3D compact />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`rounded-xl border p-2 ${
              soundEnabled
                ? 'border-[#FBD26B] bg-[#16626B] text-[#FBD26B]'
                : 'border-[#1E6872] text-white/75'
            }`}
            aria-label="Bật tắt âm thanh"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setAssistantModalMode('guide')}
            className="rounded-xl border border-[#1E6872] bg-[#16626B] p-2 text-[#FBD26B]"
            aria-label="Hướng dẫn"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAssistantModalMode('ai')}
            className="rounded-xl border border-[#7CE3FF] bg-[#145B65] p-2 text-[#7CE3FF]"
            aria-label="Trợ lý AI CIVORA"
          >
            <Bot className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveRealmId(null);
              setEnteredPortal('teacher');
            }}
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-[#FBD26B] px-2.5 py-1.5 text-xs font-black text-[#4A250B]"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            GV
          </button>
        </div>
      </header>

      {/* Main Full-Bleed Desktop Shell: Compact Dark-Teal 7-Item Left Menu (~9% width) + Full-Width 3D World */}
      <div className="flex w-full flex-col lg:flex-row">
        {/* LEFT VERTICAL MENU (Sleek compact 96px deep emerald-slate rail maximizing 3D viewport) */}
        <aside className="hidden w-[96px] shrink-0 border-r border-[#124B53] bg-gradient-to-b from-[#0A3A40] via-[#082E34] to-[#062227] py-2.5 text-white shadow-2xl lg:sticky lg:top-0 lg:z-20 lg:flex lg:h-screen lg:flex-col lg:items-center lg:justify-between">
          {/* Top Brand Logo + 7 Synchronized Navigation Items */}
          <div className="flex w-full flex-col items-center">
            <button
              type="button"
              onClick={() => {
                playTone('click', soundEnabled);
                setActiveRealmId(null);
                setStudentTab('map');
              }}
              className="group mb-2 flex flex-col items-center rounded-xl px-1.5 py-1 transition hover:bg-white/8 cursor-pointer"
              title="CIVORA – Thế giới Công dân nhí"
            >
              <CivoraBookLeafLogo3D />
            </button>

            <nav aria-label="Điều hướng chính CIVORA" className="flex w-full flex-col gap-1 px-1.5">
              {STUDENT_NAV_ITEMS.map((item) => {
                const isActive = !activeRealm && studentTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playTone('click', soundEnabled);
                      setActiveRealmId(null);
                      setStudentTab(item.id);
                    }}
                    className={`group relative flex w-full flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-b from-[#FFE694] via-[#F9C952] to-[#E9A92C] text-[#351B05] shadow-[0_5px_14px_rgba(0,0,0,0.3)]'
                        : 'text-[#DCEFEF] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-1.5 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#FFE99E]"
                      />
                    )}
                    <SidebarIcon3D
                      id={item.id}
                      className={`h-7 w-7 transition-transform duration-150 ${
                        isActive ? 'scale-105' : 'group-hover:scale-105'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-extrabold leading-tight ${
                        isActive ? 'text-[#351B05]' : 'text-[#E3F5F4]'
                      }`}
                    >
                      {item.twoLine ? (
                        <>
                          <span className="block">{item.twoLine[0]}</span>
                          <span className="block">{item.twoLine[1]}</span>
                        </>
                      ) : (
                        item.label
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Compact 3D AI Assistant Mascot */}
          <div className="flex w-full flex-col items-center pb-0.5 pt-1.5">
            <button
              type="button"
              onClick={() => {
                playTone('click', soundEnabled);
                setAssistantModalMode('ai');
              }}
              className="group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5B857] bg-[#B4EBFA] shadow-[0_6px_16px_rgba(0,0,0,0.38)] transition hover:scale-105 hover:brightness-105 cursor-pointer"
              title="Trợ lý AI CIVORA · Hướng dẫn & Tiện ích"
              aria-label="Mở Trợ lý AI CIVORA"
            >
              <img
                src={civoraAiMascot}
                alt="Trợ lý AI CIVORA"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
          </div>
        </aside>

        {/* MAIN STAGE: Full-Bleed Living 3D Worlds (World 1: Thế giới Khám phá & World 2: Đảo của tôi) OR Content Views */}
        <main
          className={
            is3DWorldFullscreen
              ? 'h-[calc(100vh-7.5rem)] w-full min-w-0 flex-1 overflow-hidden lg:h-screen'
              : 'min-h-[calc(100vh-3.5rem)] w-full min-w-0 flex-1 px-4 py-5 lg:min-h-screen lg:px-8 lg:py-7'
          }
        >
          {is3DWorldFullscreen ? (
            studentTab === 'my-island' ? (
              <MyPersonalIsland3D
                student={effectiveStudent}
                onPlaceOrBuyBuilding={handlePlaceOrBuyIslandBuilding}
                onUpgradeBuilding={handleUpgradeIslandBuilding}
                onRotateBuilding={handleRotateIslandBuilding}
                onRemoveBuilding={handleRemoveIslandBuilding}
                onRenameIsland={handleRenameIsland}
                onChangeIslandTheme={handleChangeIslandTheme}
                onOpenShop={() => {
                  playTone('click', soundEnabled);
                  setStudentTab('shop');
                }}
              />
            ) : (
              <CivoraCityMap3D
                realms={sortedRealms}
                lessons={workspace.lessons}
                questions={workspace.questions}
                student={effectiveStudent}
                selectedRealmId={selectedMapRealmId}
                justUnlockedRealmId={justUnlockedRealmId}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onOpenTeacherPortal={() => {
                  setActiveRealmId(null);
                  setEnteredPortal('teacher');
                }}
                onOpenLoginPortal={() => setEnteredPortal('login')}
                onSelectRealm={(id) => {
                  if (id) playTone('click', soundEnabled);
                  setSelectedMapRealmId(id);
                }}
                onMoveCharacter={(realmId) => {
                  persistStudent((prev) => ({ ...prev, currentMapRealmId: realmId }));
                }}
                onEnterRealm={(realmId) => {
                  playTone('click', soundEnabled);
                  setActiveRealmId(realmId);
                }}
                onClearJustUnlocked={() => setJustUnlockedRealmId(null)}
              />
            )
          ) : (
            <div className="mx-auto max-w-[1320px]">
              {activeRealm ? (
                <RealmExplorerView
                  realm={activeRealm}
                  nextRealm={nextRealmAfterActive}
                  lessons={workspace.lessons.filter((l) => l.realmId === activeRealm.id)}
                  questions={workspace.questions.filter((q) => q.realmId === activeRealm.id)}
                  student={effectiveStudent}
                  onBackToMap={() => {
                    setActiveRealmId(null);
                    setStudentTab('map');
                  }}
                  onCompleteLesson={handleCompleteLesson}
                  onStartPracticeQuiz={handleStartPracticeQuiz}
                  onSubmitPracticalMission={handleSubmitPracticalMission}
                  onStartGateExam={handleStartGateExam}
                />
              ) : (
                <>
                  {(studentTab === 'missions' || studentTab === 'shop') && (
                    <StudentMissionsShopView
                      mode={studentTab === 'shop' ? 'shop' : 'missions'}
                      student={effectiveStudent}
                      realms={sortedRealms}
                      lessons={workspace.lessons}
                      assignments={studentClassAssignments}
                      shopItems={workspace.shopItems}
                      onDailyCheckIn={handleDailyCheckIn}
                      onOpenRealm={(realmId) => {
                        playTone('click', soundEnabled);
                        setActiveRealmId(realmId);
                      }}
                      onOpenMyIsland={() => {
                        playTone('click', soundEnabled);
                        setActiveRealmId(null);
                        setStudentTab('my-island');
                      }}
                      onStartAssignment={handleStartAssignment}
                      onBuyOrEquipItem={handleBuyOrEquipItem}
                    />
                  )}

                  {studentTab === 'passport' && (
                    <StudentPassportView
                      student={effectiveStudent}
                      realms={sortedRealms}
                      lessons={workspace.lessons}
                      onOpenRealm={(realmId) => {
                        playTone('click', soundEnabled);
                        persistStudent((prev) => ({ ...prev, currentMapRealmId: realmId }));
                        setActiveRealmId(realmId);
                      }}
                      onGoToMap={() => {
                        playTone('click', soundEnabled);
                        setActiveRealmId(null);
                        setStudentTab('map');
                      }}
                      onGoToMyIsland={() => {
                        playTone('click', soundEnabled);
                        setActiveRealmId(null);
                        setStudentTab('my-island');
                      }}
                    />
                  )}

                  {studentTab === 'achievements' && (
                    <StudentAchievementsView
                      student={effectiveStudent}
                      classes={workspace.classes}
                      leaderboardEnabled={workspace.leaderboardEnabled}
                    />
                  )}

                  {studentTab === 'profile' && (
                    <StudentProfileView
                      student={effectiveStudent}
                      realms={sortedRealms}
                      shopItems={workspace.shopItems}
                      onSwitchAvatar={(avatarId) => {
                        persistStudent((prev) => ({ ...prev, avatarId }));
                        playTone('click', soundEnabled);
                        showToast('Đã đổi avatar công dân nhí!');
                      }}
                      onUpdateName={(nextName) => {
                        const trimmed = nextName.trim();
                        if (!trimmed) return;
                        let nextSnapshot: StudentProgressState | null = null;
                        persistStudent((prev) => {
                          nextSnapshot = { ...prev, studentName: trimmed };
                          return nextSnapshot;
                        });
                        if (nextSnapshot) syncStudentIntoClassRow(nextSnapshot);
                        showToast('Đã cập nhật tên hiển thị học sinh.');
                      }}
                      onOpenMyIsland={() => {
                        playTone('click', soundEnabled);
                        setActiveRealmId(null);
                        setStudentTab('my-island');
                      }}
                      onSwitchToTeacher={() => {
                        playTone('click', soundEnabled);
                        setActiveRealmId(null);
                        setEnteredPortal('teacher');
                      }}
                      cloudUserEmail={authUser?.email || null}
                      onGoogleSignIn={() => setEnteredPortal('login')}
                      onGoogleSignOut={handleLogout}
                    />
                  )}
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Fixed 7-item Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#19656E] bg-[#0E4B53] px-1 py-1.5 lg:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-7 gap-0.5">
          {STUDENT_NAV_ITEMS.map((item) => {
            const isActive = !activeRealm && studentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playTone('click', soundEnabled);
                  setActiveRealmId(null);
                  setStudentTab(item.id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[9.5px] font-extrabold transition ${
                  isActive ? 'bg-[#FBD26B] text-[#4A250B]' : 'text-[#E9F6F5]/90'
                }`}
              >
                <SidebarIcon3D id={item.id} className="h-5 w-5 shrink-0" />
                <span className="max-w-full truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 6-Format Quiz Engine Modal */}
      <QuizEngineModal
        session={activeQuizSession}
        soundEnabled={soundEnabled}
        onFinish={handleFinishQuiz}
        onClose={() => setActiveQuizSession(null)}
      />

      {/* Trợ lý AI CIVORA & Hướng dẫn Phiêu lưu Modal */}
      <CivoraAiAssistantModal
        mode={assistantModalMode}
        student={effectiveStudent}
        realms={sortedRealms}
        musicEnabled={musicEnabled}
        onToggleMusic={() => setMusicEnabled((m) => !m)}
        onOpenGuide={() => setAssistantModalMode('guide')}
        onOpenTeacherPortal={() => {
          setAssistantModalMode(null);
          setActiveRealmId(null);
          setEnteredPortal('teacher');
        }}
        onOpenLoginPortal={() => {
          setAssistantModalMode(null);
          setEnteredPortal('login');
        }}
        onClose={() => setAssistantModalMode(null)}
        onFocusRealm={(realmId) => {
          setAssistantModalMode(null);
          setActiveRealmId(null);
          setStudentTab('map');
          setSelectedMapRealmId(realmId);
        }}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-4 z-50 max-w-md rounded-2xl border-2 border-[#FBD26B] bg-[#0E4B53] px-4 py-3 text-sm font-bold text-[#FFF9EC] shadow-2xl lg:bottom-5">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
