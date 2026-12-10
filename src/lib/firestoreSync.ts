import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CompanionMember,
  CompanionNote,
  DiaryEntry,
  GradeLevel,
  INITIAL_COMPANIONS,
  INITIAL_COMPANION_NOTES,
  INITIAL_DIARY_ENTRIES,
} from '../data/gdcdData';
import { OperationType, db, handleFirestoreError } from './firebase';

export type PortalRole = 'student' | 'teacher';

export interface CloudProgress {
  displayName?: string;
  seeds: number;
  water: number;
  crystals: number;
  weeklyScore: number;
  energyCount: number;
  completedZones: string[];
  completedScenarioIds: string[];
  lastCheckInDate: string;
  ownedWardrobeIds: string[];
  equippedHat: boolean;
  equippedGlasses: boolean;
  equippedBoatId: string;
  equippedTitle: string;
  preferredPortal?: PortalRole;
  joinedClassId?: string;
  joinedClassName?: string;
  studentCode?: string;
}

export interface LeaderboardRow {
  uid: string;
  displayName: string;
  equippedTitle: string;
  weeklyScore: number;
}

export type ClassroomGrade =
  | 'Lớp 6'
  | 'Lớp 7'
  | 'Lớp 8'
  | 'Lớp 9'
  | 'Lớp 10'
  | 'Lớp 11'
  | 'Lớp 12';

export interface ClassroomRecord {
  classId: string;
  teacherUid: string;
  teacherName: string;
  className: string;
  grade: ClassroomGrade;
  classCode: string;
  coTeacherEmails: string[];
  teacherSignatureData?: string;
}

export interface RosterStudentRecord {
  studentId: string;
  classId: string;
  teacherUid: string;
  studentCode: string;
  fullName: string;
  email: string;
  note: string;
  teacherStatus: 'Bình thường' | 'Tích cực' | 'Cần nhắc nhở';
}

export interface ClassMemberProgress {
  uid: string;
  classId: string;
  teacherUid: string;
  displayName: string;
  studentCode: string;
  equippedTitle: string;
  weeklyScore: number;
  completedZonesCount: number;
  completedScenariosCount: number;
  diaryCount: number;
}

function clampString(value: string, maxLen: number, fallback: string): string {
  const trimmed = (value || fallback).trim();
  return trimmed.slice(0, maxLen) || fallback;
}

function clampOptionalString(value: string | undefined, maxLen: number): string {
  return (value || '').trim().slice(0, maxLen);
}

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 80);
  return cleaned || `${fallbackPrefix}_${Date.now()}`;
}

export function sanitizeSignatureDataUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.length > 65000) return '';
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return '';
  }
  return trimmed;
}

export function normalizeClassCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

export async function ensureUserInitialized(
  user: User,
  localFallback: CloudProgress
): Promise<void> {
  const uid = user.uid;
  const displayName = clampString(
    localFallback.displayName || user.displayName || user.email?.split('@')[0] || 'Học sinh',
    80,
    'Học sinh'
  );
  const userDocPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userDocPath);
  }

  if (!snap.exists()) {
    const batch = writeBatch(db);
    const payload: Record<string, unknown> = {
      uid,
      displayName,
      seeds: localFallback.seeds,
      water: localFallback.water,
      crystals: localFallback.crystals,
      weeklyScore: localFallback.weeklyScore,
      energyCount: localFallback.energyCount,
      completedZones: localFallback.completedZones.slice(0, 60),
      completedScenarioIds: localFallback.completedScenarioIds.slice(0, 60),
      lastCheckInDate: clampOptionalString(localFallback.lastCheckInDate, 20),
      ownedWardrobeIds: localFallback.ownedWardrobeIds.slice(0, 30),
      equippedHat: Boolean(localFallback.equippedHat),
      equippedGlasses: Boolean(localFallback.equippedGlasses),
      equippedBoatId: clampString(localFallback.equippedBoatId, 40, 'default'),
      equippedTitle: clampString(localFallback.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
      updatedAt: serverTimestamp(),
    };

    if (localFallback.preferredPortal === 'student' || localFallback.preferredPortal === 'teacher') {
      payload.preferredPortal = localFallback.preferredPortal;
    }
    if (localFallback.joinedClassId) {
      payload.joinedClassId = clampOptionalString(localFallback.joinedClassId, 128);
    }
    if (localFallback.joinedClassName) {
      payload.joinedClassName = clampOptionalString(localFallback.joinedClassName, 60);
    }
    if (localFallback.studentCode) {
      payload.studentCode = clampOptionalString(localFallback.studentCode, 30);
    }

    batch.set(userRef, payload);

    const lbRef = doc(db, 'leaderboard', uid);
    batch.set(lbRef, {
      uid,
      displayName,
      equippedTitle: clampString(localFallback.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
      weeklyScore: localFallback.weeklyScore,
      updatedAt: serverTimestamp(),
    });

    INITIAL_DIARY_ENTRIES.forEach((d) => {
      batch.set(doc(db, 'users', uid, 'diary', d.id), {
        uid,
        title: clampString(d.title, 160, 'Việc tốt'),
        pillar: d.pillar,
        date: clampString(d.date, 20, '14/11/2026'),
        reflection: clampString(d.reflection, 1000, 'Ghi chép rèn luyện'),
        impactScore: d.impactScore,
        pointsEarned: d.pointsEarned,
        createdAt: serverTimestamp(),
      });
    });

    INITIAL_COMPANIONS.forEach((c) => {
      batch.set(doc(db, 'users', uid, 'companions', c.id), {
        uid,
        name: clampString(c.name, 80, 'Người đồng hành'),
        role: c.role,
        contact: clampString(c.contact, 120, 'lienhe@truong.edu.vn'),
        canViewDiary: c.canViewDiary,
        canSendNotes: c.canSendNotes,
        weeklyDigest: c.weeklyDigest,
        createdAt: serverTimestamp(),
      });
    });

    INITIAL_COMPANION_NOTES.forEach((n) => {
      batch.set(doc(db, 'users', uid, 'notes', n.id), {
        uid,
        author: clampString(n.author, 80, 'Thầy cô'),
        role: clampString(n.role, 50, 'Giáo viên'),
        date: clampString(n.date, 20, '14/11/2026'),
        message: clampString(n.message, 600, 'Lời động viên'),
        createdAt: serverTimestamp(),
      });
    });

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userDocPath);
    }
  }
}

export async function saveUserProgressToCloud(
  user: User,
  progress: CloudProgress,
  diaryCount = 0
): Promise<void> {
  const uid = user.uid;
  const displayName = clampString(
    progress.displayName || user.displayName || user.email?.split('@')[0] || 'Học sinh',
    80,
    'Học sinh'
  );
  const userRef = doc(db, 'users', uid);
  const lbRef = doc(db, 'leaderboard', uid);

  const batch = writeBatch(db);
  const userUpdate: Record<string, unknown> = {
    displayName,
    seeds: Math.max(0, Math.min(100000, Math.round(progress.seeds))),
    water: Math.max(0, Math.min(100000, Math.round(progress.water))),
    crystals: Math.max(0, Math.min(100000, Math.round(progress.crystals))),
    weeklyScore: Math.max(0, Math.min(1000000, Math.round(progress.weeklyScore))),
    energyCount: Math.max(0, Math.min(50, Math.round(progress.energyCount))),
    completedZones: progress.completedZones.slice(0, 60),
    completedScenarioIds: progress.completedScenarioIds.slice(0, 60),
    lastCheckInDate: clampOptionalString(progress.lastCheckInDate, 20),
    ownedWardrobeIds: progress.ownedWardrobeIds.slice(0, 30),
    equippedHat: Boolean(progress.equippedHat),
    equippedGlasses: Boolean(progress.equippedGlasses),
    equippedBoatId: clampString(progress.equippedBoatId, 40, 'default'),
    equippedTitle: clampString(progress.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
    updatedAt: serverTimestamp(),
  };

  if (progress.preferredPortal === 'student' || progress.preferredPortal === 'teacher') {
    userUpdate.preferredPortal = progress.preferredPortal;
  }
  if (progress.joinedClassId !== undefined) {
    userUpdate.joinedClassId = clampOptionalString(progress.joinedClassId, 128);
  }
  if (progress.joinedClassName !== undefined) {
    userUpdate.joinedClassName = clampOptionalString(progress.joinedClassName, 60);
  }
  if (progress.studentCode !== undefined) {
    userUpdate.studentCode = clampOptionalString(progress.studentCode, 30);
  }

  batch.update(userRef, userUpdate);

  batch.set(lbRef, {
    uid,
    displayName,
    equippedTitle: clampString(progress.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
    weeklyScore: Math.max(0, Math.min(1000000, Math.round(progress.weeklyScore))),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }

  if (progress.joinedClassId) {
    await syncJoinedClassMemberProgress(user, progress, diaryCount);
  }
}

export async function createCloudDiaryEntry(uid: string, entry: DiaryEntry): Promise<void> {
  const path = `users/${uid}/diary/${entry.id}`;
  const rawTitle = entry.title.trim();
  const hasGradeTag = /^\[Lớp (6|7|8|9)\]/i.test(rawTitle);
  const storedTitle =
    entry.gradeLevel && !hasGradeTag ? `[Lớp ${entry.gradeLevel}] ${rawTitle}` : rawTitle;
  try {
    await setDoc(doc(db, 'users', uid, 'diary', entry.id), {
      uid,
      title: clampString(storedTitle, 160, 'Việc tốt'),
      pillar: entry.pillar,
      date: clampString(entry.date, 20, '14/11/2026'),
      reflection: clampString(entry.reflection, 1000, 'Ghi chép'),
      impactScore: Math.max(1, Math.min(5, Math.round(entry.impactScore))),
      pointsEarned: Math.max(0, Math.min(100, Math.round(entry.pointsEarned))),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCloudDiaryEntry(uid: string, entryId: string): Promise<void> {
  const path = `users/${uid}/diary/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'diary', entryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createCloudCompanion(uid: string, member: CompanionMember): Promise<void> {
  const path = `users/${uid}/companions/${member.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'companions', member.id), {
      uid,
      name: clampString(member.name, 80, 'Thành viên'),
      role: member.role,
      contact: clampString(member.contact, 120, 'lienhe@truong.edu.vn'),
      canViewDiary: Boolean(member.canViewDiary),
      canSendNotes: Boolean(member.canSendNotes),
      weeklyDigest: Boolean(member.weeklyDigest),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateCloudCompanionPermissions(
  uid: string,
  member: CompanionMember
): Promise<void> {
  const path = `users/${uid}/companions/${member.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'companions', member.id), {
      canViewDiary: Boolean(member.canViewDiary),
      canSendNotes: Boolean(member.canSendNotes),
      weeklyDigest: Boolean(member.weeklyDigest),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCloudCompanion(uid: string, companionId: string): Promise<void> {
  const path = `users/${uid}/companions/${companionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'companions', companionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createCloudNote(uid: string, note: CompanionNote): Promise<void> {
  const path = `users/${uid}/notes/${note.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notes', note.id), {
      uid,
      author: clampString(note.author, 80, 'Người đồng hành'),
      role: clampString(note.role, 50, 'Gia đình'),
      date: clampString(note.date, 20, '14/11/2026'),
      message: clampString(note.message, 600, 'Cố lên nhé!'),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeUserCollections(
  uid: string,
  callbacks: {
    onProgress: (p: CloudProgress) => void;
    onDiary: (entries: DiaryEntry[]) => void;
    onCompanions: (members: CompanionMember[]) => void;
    onNotes: (notes: CompanionNote[]) => void;
    onLeaderboard: (rows: LeaderboardRow[]) => void;
  }
): () => void {
  const unsubProgress = onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      callbacks.onProgress({
        displayName: d.displayName ? String(d.displayName) : undefined,
        seeds: Number(d.seeds ?? 0),
        water: Number(d.water ?? 0),
        crystals: Number(d.crystals ?? 0),
        weeklyScore: Number(d.weeklyScore ?? 0),
        energyCount: Number(d.energyCount ?? 10),
        completedZones: Array.isArray(d.completedZones) ? (d.completedZones as string[]) : [],
        completedScenarioIds: Array.isArray(d.completedScenarioIds)
          ? (d.completedScenarioIds as string[])
          : [],
        lastCheckInDate: String(d.lastCheckInDate ?? ''),
        ownedWardrobeIds: Array.isArray(d.ownedWardrobeIds) ? (d.ownedWardrobeIds as string[]) : [],
        equippedHat: Boolean(d.equippedHat),
        equippedGlasses: Boolean(d.equippedGlasses),
        equippedBoatId: String(d.equippedBoatId ?? 'default'),
        equippedTitle: String(d.equippedTitle ?? 'Mầm Xanh Kỷ Cương'),
        preferredPortal:
          d.preferredPortal === 'teacher' || d.preferredPortal === 'student'
            ? (d.preferredPortal as PortalRole)
            : undefined,
        joinedClassId: d.joinedClassId ? String(d.joinedClassId) : undefined,
        joinedClassName: d.joinedClassName ? String(d.joinedClassName) : undefined,
        studentCode: d.studentCode ? String(d.studentCode) : undefined,
      });
    },
    (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
  );

  const diaryQuery = query(collection(db, 'users', uid, 'diary'), where('uid', '==', uid));
  const unsubDiary = onSnapshot(
    diaryQuery,
    (snap) => {
      const items: DiaryEntry[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const rawTitle = String(d.title ?? '');
        const rawReflection = String(d.reflection ?? '');
        const tagMatch = rawTitle.match(/^\[Lớp (6|7|8|9)\]\s*/i);
        let parsedGrade: GradeLevel = 6;
        if (tagMatch) {
          parsedGrade = Number(tagMatch[1]) as GradeLevel;
        } else {
          const textMatch = `${rawTitle} ${rawReflection}`.match(/Lớp\s*(6|7|8|9)/i);
          if (textMatch) parsedGrade = Number(textMatch[1]) as GradeLevel;
        }
        const cleanTitle = tagMatch ? rawTitle.slice(tagMatch[0].length) : rawTitle;
        return {
          id: docSnap.id,
          title: cleanTitle,
          pillar: d.pillar as DiaryEntry['pillar'],
          gradeLevel: parsedGrade,
          date: String(d.date ?? ''),
          reflection: rawReflection,
          impactScore: Number(d.impactScore ?? 4),
          pointsEarned: Number(d.pointsEarned ?? 20),
        };
      });
      items.sort((a, b) => b.id.localeCompare(a.id));
      callbacks.onDiary(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/diary`)
  );

  const compQuery = query(collection(db, 'users', uid, 'companions'), where('uid', '==', uid));
  const unsubCompanions = onSnapshot(
    compQuery,
    (snap) => {
      const items: CompanionMember[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          role: d.role as CompanionMember['role'],
          contact: String(d.contact ?? ''),
          canViewDiary: Boolean(d.canViewDiary),
          canSendNotes: Boolean(d.canSendNotes),
          weeklyDigest: Boolean(d.weeklyDigest),
        };
      });
      callbacks.onCompanions(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/companions`)
  );

  const notesQuery = query(collection(db, 'users', uid, 'notes'), where('uid', '==', uid));
  const unsubNotes = onSnapshot(
    notesQuery,
    (snap) => {
      const items: CompanionNote[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          author: String(d.author ?? ''),
          role: String(d.role ?? ''),
          date: String(d.date ?? ''),
          message: String(d.message ?? ''),
        };
      });
      items.sort((a, b) => b.id.localeCompare(a.id));
      callbacks.onNotes(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/notes`)
  );

  const lbQuery = query(
    collection(db, 'leaderboard'),
    orderBy('weeklyScore', 'desc'),
    limit(10)
  );
  const unsubLeaderboard = onSnapshot(
    lbQuery,
    (snap) => {
      const rows: LeaderboardRow[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: docSnap.id,
          displayName: String(d.displayName ?? 'Học sinh'),
          equippedTitle: String(d.equippedTitle ?? 'Mầm Xanh Kỷ Cương'),
          weeklyScore: Number(d.weeklyScore ?? 0),
        };
      });
      callbacks.onLeaderboard(rows);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'leaderboard')
  );

  return () => {
    unsubProgress();
    unsubDiary();
    unsubCompanions();
    unsubNotes();
    unsubLeaderboard();
  };
}

// ==========================================
// CLASSROOM & TEACHER ROSTER MANAGEMENT
// ==========================================

export async function createClassroom(
  user: User,
  input: {
    className: string;
    grade: ClassroomGrade;
    classCode: string;
    teacherName?: string;
    coTeacherEmails?: string[];
    teacherSignatureData?: string;
  }
): Promise<ClassroomRecord> {
  const teacherUid = user.uid;
  const coTeacherEmails = Array.from(
    new Set(
      (input.coTeacherEmails ?? [])
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.length >= 3 && e.includes('@'))
    )
  ).slice(0, 15);

  const teacherName = clampString(
    input.teacherName?.trim() ||
      (coTeacherEmails.length > 0
        ? `GV ${coTeacherEmails[0].split('@')[0]}`
        : user.displayName || user.email?.split('@')[0] || 'Giáo viên'),
    80,
    'Giáo viên'
  );
  const className = clampString(input.className, 60, '7A1');
  const classCode = normalizeClassCode(input.classCode);
  if (classCode.length < 3) {
    throw new Error('Mã lớp phải có ít nhất 3 ký tự chữ hoặc số (VD: GDCD7A1).');
  }
  const teacherSignatureData = sanitizeSignatureDataUrl(input.teacherSignatureData);

  const codeRef = doc(db, 'classCodes', classCode);
  let existingCodeSnap;
  try {
    existingCodeSnap = await getDoc(codeRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `classCodes/${classCode}`);
  }
  if (existingCodeSnap.exists()) {
    throw new Error(`Mã lớp "${classCode}" đã tồn tại. Vui lòng chọn mã lớp khác.`);
  }

  const classId = sanitizeId(`cls_${classCode}_${Date.now()}`, 'cls');
  const classRef = doc(db, 'classes', classId);
  const batch = writeBatch(db);

  batch.set(classRef, {
    classId,
    teacherUid,
    teacherName,
    className,
    grade: input.grade,
    classCode,
    coTeacherEmails,
    ...(teacherSignatureData ? { teacherSignatureData } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(codeRef, {
    classCode,
    classId,
    className,
    grade: input.grade,
    teacherUid,
    teacherName,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `classes/${classId}`);
  }

  return {
    classId,
    teacherUid,
    teacherName,
    className,
    grade: input.grade,
    classCode,
    coTeacherEmails,
    teacherSignatureData,
  };
}

export async function updateClassroomTeacherSignature(
  classId: string,
  signatureDataRaw: string
): Promise<string> {
  const trimmed = (signatureDataRaw || '').trim();
  if (trimmed.length > 65000) {
    throw new Error('Ảnh chữ ký quá lớn. Hãy chọn ảnh nhẹ hơn hoặc ký trực tiếp trên khung.');
  }
  const cleaned = trimmed === '' ? '' : sanitizeSignatureDataUrl(trimmed);
  if (trimmed !== '' && !cleaned) {
    throw new Error('Định dạng ảnh chữ ký chưa hợp lệ (hỗ trợ PNG, JPG hoặc WebP).');
  }

  const path = `classes/${classId}`;
  try {
    await updateDoc(doc(db, 'classes', classId), {
      teacherSignatureData: cleaned,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
  return cleaned;
}

export async function updateClassroomCoTeachers(
  classId: string,
  coTeacherEmails: string[]
): Promise<string[]> {
  const cleaned = Array.from(
    new Set(
      coTeacherEmails
        .map((e) => e.trim().toLowerCase().slice(0, 120))
        .filter((e) => e.length >= 3 && e.includes('@'))
    )
  ).slice(0, 15);

  const path = `classes/${classId}`;
  try {
    await updateDoc(doc(db, 'classes', classId), {
      coTeacherEmails: cleaned,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
  return cleaned;
}

export async function updateClassroomPrimaryTeacher(
  classroom: ClassroomRecord,
  nextTeacherNameRaw: string,
  nextTeacherEmailRaw?: string,
  removeEmailRaw?: string
): Promise<{ teacherName: string; coTeacherEmails: string[] }> {
  const teacherName = clampString(nextTeacherNameRaw, 80, classroom.teacherName || 'Giáo viên');
  const nextEmail = (nextTeacherEmailRaw || '').trim().toLowerCase().slice(0, 120);
  const removeEmail = (removeEmailRaw || '').trim().toLowerCase();

  let nextCoTeachers = classroom.coTeacherEmails.filter((em) => em.toLowerCase() !== removeEmail);
  if (nextEmail && nextEmail.includes('@') && !nextCoTeachers.includes(nextEmail)) {
    nextCoTeachers = [...nextCoTeachers, nextEmail].slice(0, 15);
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'classes', classroom.classId), {
    teacherName,
    coTeacherEmails: nextCoTeachers,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'classCodes', classroom.classCode), {
    teacherName,
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `classes/${classroom.classId}`);
  }

  return { teacherName, coTeacherEmails: nextCoTeachers };
}

export async function deleteClassroom(classroom: ClassroomRecord): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'classCodes', classroom.classCode));
  batch.delete(doc(db, 'classes', classroom.classId));
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `classes/${classroom.classId}`);
  }
}

const ADMIN_EMAIL = 'lieuvo532106@gmail.com';

function mapClassroomDoc(docSnap: { id: string; data: () => Record<string, unknown> }): ClassroomRecord {
  const d = docSnap.data();
  return {
    classId: docSnap.id,
    teacherUid: String(d.teacherUid ?? ''),
    teacherName: String(d.teacherName ?? ''),
    className: String(d.className ?? ''),
    grade: (d.grade as ClassroomGrade) || 'Lớp 6',
    classCode: String(d.classCode ?? ''),
    coTeacherEmails: Array.isArray(d.coTeacherEmails)
      ? (d.coTeacherEmails as unknown[]).map((x) => String(x).toLowerCase())
      : [],
    teacherSignatureData: sanitizeSignatureDataUrl(
      typeof d.teacherSignatureData === 'string' ? d.teacherSignatureData : ''
    ),
  };
}

export function subscribeTeacherClasses(
  teacherUid: string,
  onClasses: (rows: ClassroomRecord[]) => void,
  teacherEmail?: string | null
): () => void {
  const normalizedEmail = (teacherEmail || '').trim().toLowerCase();

  if (normalizedEmail === ADMIN_EMAIL) {
    return onSnapshot(
      collection(db, 'classes'),
      (snap) => {
        const rows = snap.docs.map((docSnap) => mapClassroomDoc(docSnap));
        rows.sort((a, b) => a.className.localeCompare(b.className));
        onClasses(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'classes')
    );
  }

  let ownedRows: ClassroomRecord[] = [];
  let coRows: ClassroomRecord[] = [];

  const emitMerged = () => {
    const mergedMap = new Map<string, ClassroomRecord>();
    ownedRows.forEach((r) => mergedMap.set(r.classId, r));
    coRows.forEach((r) => {
      if (!mergedMap.has(r.classId)) mergedMap.set(r.classId, r);
    });
    const combined = Array.from(mergedMap.values());
    combined.sort((a, b) => a.className.localeCompare(b.className));
    onClasses(combined);
  };

  const ownedQuery = query(collection(db, 'classes'), where('teacherUid', '==', teacherUid));
  const unsubOwned = onSnapshot(
    ownedQuery,
    (snap) => {
      ownedRows = snap.docs.map((docSnap) => mapClassroomDoc(docSnap));
      emitMerged();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'classes')
  );

  let unsubCo: (() => void) | null = null;
  if (normalizedEmail) {
    const coQuery = query(
      collection(db, 'classes'),
      where('coTeacherEmails', 'array-contains', normalizedEmail)
    );
    unsubCo = onSnapshot(
      coQuery,
      (snap) => {
        coRows = snap.docs.map((docSnap) => mapClassroomDoc(docSnap));
        emitMerged();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'classes')
    );
  }

  return () => {
    unsubOwned();
    if (unsubCo) unsubCo();
  };
}

export function subscribeClassRosterAndMembers(
  classId: string,
  teacherUid: string,
  callbacks: {
    onStudents: (rows: RosterStudentRecord[]) => void;
    onMembers: (rows: ClassMemberProgress[]) => void;
  }
): () => void {
  const unsubStudents = onSnapshot(
    collection(db, 'classes', classId, 'students'),
    (snap) => {
      const rows: RosterStudentRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          studentId: docSnap.id,
          classId: String(d.classId ?? classId),
          teacherUid: String(d.teacherUid ?? teacherUid),
          studentCode: String(d.studentCode ?? ''),
          fullName: String(d.fullName ?? ''),
          email: String(d.email ?? ''),
          note: String(d.note ?? ''),
          teacherStatus:
            (d.teacherStatus as RosterStudentRecord['teacherStatus']) || 'Bình thường',
        };
      });
      rows.sort((a, b) => a.studentCode.localeCompare(b.studentCode));
      callbacks.onStudents(rows);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, `classes/${classId}/students`)
  );

  const unsubMembers = onSnapshot(
    collection(db, 'classes', classId, 'members'),
    (snap) => {
      const rows: ClassMemberProgress[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: docSnap.id,
          classId: String(d.classId ?? classId),
          teacherUid: String(d.teacherUid ?? teacherUid),
          displayName: String(d.displayName ?? ''),
          studentCode: String(d.studentCode ?? ''),
          equippedTitle: String(d.equippedTitle ?? ''),
          weeklyScore: Number(d.weeklyScore ?? 0),
          completedZonesCount: Number(d.completedZonesCount ?? 0),
          completedScenariosCount: Number(d.completedScenariosCount ?? 0),
          diaryCount: Number(d.diaryCount ?? 0),
        };
      });
      rows.sort((a, b) => b.weeklyScore - a.weeklyScore);
      callbacks.onMembers(rows);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, `classes/${classId}/members`)
  );

  return () => {
    unsubStudents();
    unsubMembers();
  };
}

export async function importRosterStudentsBatch(
  classroom: ClassroomRecord,
  rows: { studentCode: string; fullName: string; email?: string; note?: string }[]
): Promise<number> {
  const validRows = rows
    .map((r, idx) => ({
      studentCode: clampString(r.studentCode || `HS${String(idx + 1).padStart(2, '0')}`, 30, `HS${idx + 1}`),
      fullName: clampString(r.fullName, 80, ''),
      email: clampOptionalString(r.email, 120),
      note: clampOptionalString(r.note, 240),
    }))
    .filter((r) => r.fullName.length > 0);

  if (validRows.length === 0) return 0;

  let totalWritten = 0;
  for (let start = 0; start < validRows.length; start += 400) {
    const chunk = validRows.slice(start, start + 400);
    const batch = writeBatch(db);
    chunk.forEach((row, idx) => {
      const studentId = sanitizeId(
        `st_${row.studentCode}_${start + idx}_${Date.now().toString(36)}`,
        'st'
      );
      const ref = doc(db, 'classes', classroom.classId, 'students', studentId);
      batch.set(ref, {
        studentId,
        classId: classroom.classId,
        teacherUid: classroom.teacherUid,
        studentCode: row.studentCode,
        fullName: row.fullName,
        email: row.email,
        note: row.note,
        teacherStatus: 'Bình thường',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    try {
      await batch.commit();
      totalWritten += chunk.length;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `classes/${classroom.classId}/students`);
    }
  }

  return totalWritten;
}

export async function updateRosterStudentStatus(
  classId: string,
  student: RosterStudentRecord,
  updates: { teacherStatus?: RosterStudentRecord['teacherStatus']; note?: string }
): Promise<void> {
  const path = `classes/${classId}/students/${student.studentId}`;
  try {
    await updateDoc(doc(db, 'classes', classId, 'students', student.studentId), {
      teacherStatus: updates.teacherStatus ?? student.teacherStatus,
      note: clampOptionalString(updates.note !== undefined ? updates.note : student.note, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteRosterStudent(classId: string, studentId: string): Promise<void> {
  const path = `classes/${classId}/students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'classes', classId, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function joinClassByCode(
  user: User,
  classCodeRaw: string,
  studentCodeRaw: string,
  progress: CloudProgress,
  diaryCount: number
): Promise<{
  classId: string;
  className: string;
  grade: string;
  teacherUid: string;
  teacherName: string;
  teacherSignatureData: string;
  studentCode: string;
}> {
  const code = normalizeClassCode(classCodeRaw);
  if (code.length < 3) {
    throw new Error('Mã lớp không hợp lệ. Vui lòng nhập mã gồm chữ/số từ 3 ký tự trở lên.');
  }

  const lookupRef = doc(db, 'classCodes', code);
  let lookupSnap;
  try {
    lookupSnap = await getDoc(lookupRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `classCodes/${code}`);
  }

  if (!lookupSnap.exists()) {
    throw new Error(`Không tìm thấy lớp nào có mã "${code}". Hãy kiểm tra lại với thầy/cô nhé.`);
  }

  const d = lookupSnap.data();
  const classId = String(d.classId);
  const className = String(d.className);
  const grade = String(d.grade);
  const teacherUid = String(d.teacherUid);
  let teacherName = String(d.teacherName);
  let teacherSignatureData = '';

  try {
    const classSnap = await getDoc(doc(db, 'classes', classId));
    if (classSnap.exists()) {
      const cd = classSnap.data();
      if (typeof cd.teacherName === 'string' && cd.teacherName.trim()) {
        teacherName = cd.teacherName.trim();
      }
      if (typeof cd.teacherSignatureData === 'string') {
        teacherSignatureData = sanitizeSignatureDataUrl(cd.teacherSignatureData);
      }
    }
  } catch {
    // Fallback gracefully to classCode metadata
  }

  const studentCode = clampOptionalString(studentCodeRaw, 30);
  const displayName = clampString(
    progress.displayName || user.displayName || user.email?.split('@')[0] || 'Học sinh',
    80,
    'Học sinh'
  );

  const memberRef = doc(db, 'classes', classId, 'members', user.uid);
  let existingMember;
  try {
    existingMember = await getDoc(memberRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `classes/${classId}/members/${user.uid}`);
  }

  const batch = writeBatch(db);
  if (!existingMember.exists()) {
    batch.set(memberRef, {
      uid: user.uid,
      classId,
      teacherUid,
      displayName,
      studentCode,
      equippedTitle: clampString(progress.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
      weeklyScore: Math.max(0, Math.min(1000000, Math.round(progress.weeklyScore))),
      completedZonesCount: Math.min(100, progress.completedZones.length),
      completedScenariosCount: Math.min(100, progress.completedScenarioIds.length),
      diaryCount: Math.min(1000, diaryCount),
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(memberRef, {
      displayName,
      studentCode,
      equippedTitle: clampString(progress.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
      weeklyScore: Math.max(0, Math.min(1000000, Math.round(progress.weeklyScore))),
      completedZonesCount: Math.min(100, progress.completedZones.length),
      completedScenariosCount: Math.min(100, progress.completedScenarioIds.length),
      diaryCount: Math.min(1000, diaryCount),
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(doc(db, 'users', user.uid), {
    joinedClassId: classId,
    joinedClassName: clampString(className, 60, className),
    studentCode,
    preferredPortal: 'student',
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `classes/${classId}/members/${user.uid}`);
  }

  return { classId, className, grade, teacherUid, teacherName, teacherSignatureData, studentCode };
}

export async function syncJoinedClassMemberProgress(
  user: User,
  progress: CloudProgress,
  diaryCount: number
): Promise<void> {
  if (!progress.joinedClassId) return;
  const classId = progress.joinedClassId;
  const memberRef = doc(db, 'classes', classId, 'members', user.uid);
  const displayName = clampString(
    progress.displayName || user.displayName || user.email?.split('@')[0] || 'Học sinh',
    80,
    'Học sinh'
  );

  try {
    const snap = await getDoc(memberRef);
    if (!snap.exists()) return;
    await updateDoc(memberRef, {
      displayName,
      studentCode: clampOptionalString(progress.studentCode, 30),
      equippedTitle: clampString(progress.equippedTitle, 60, 'Mầm Xanh Kỷ Cương'),
      weeklyScore: Math.max(0, Math.min(1000000, Math.round(progress.weeklyScore))),
      completedZonesCount: Math.min(100, progress.completedZones.length),
      completedScenariosCount: Math.min(100, progress.completedScenarioIds.length),
      diaryCount: Math.min(1000, diaryCount),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `classes/${classId}/members/${user.uid}`);
  }
}

export async function getClassroomMetaById(classId: string): Promise<{
  gradeLevel: GradeLevel | null;
  className: string;
  teacherName: string;
  teacherSignatureData: string;
} | null> {
  if (!classId) return null;
  try {
    const snap = await getDoc(doc(db, 'classes', classId));
    if (!snap.exists()) return null;
    const d = snap.data();
    const className = String(d.className ?? '');
    const teacherName = String(d.teacherName ?? '');
    const teacherSignatureData = sanitizeSignatureDataUrl(
      typeof d.teacherSignatureData === 'string' ? d.teacherSignatureData : ''
    );
    const raw = `${String(d.grade ?? '')} ${className}`;
    const m = raw.match(/(6|7|8|9)/);
    return {
      gradeLevel: m ? (Number(m[1]) as GradeLevel) : null,
      className,
      teacherName,
      teacherSignatureData,
    };
  } catch {
    return null;
  }
}
