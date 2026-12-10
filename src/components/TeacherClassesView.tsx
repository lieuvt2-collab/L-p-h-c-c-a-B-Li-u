import {
  ArrowLeft,
  Award,
  Building2,
  Check,
  Compass,
  Copy,
  Download,
  FileSpreadsheet,
  FolderPlus,
  GraduationCap,
  LogIn,
  MailPlus,
  Pencil,
  PenTool,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { GradeLevel } from '../data/gdcdData';
import { ALL_CIVIC_SCENARIOS, matchesGradeText } from '../data/gdcdGrades789';
import { GRADE_BOOK_METAS, SYLLABUS_CATALOG } from '../data/syllabusCatalog';
import {
  ClassMemberProgress,
  ClassroomGrade,
  ClassroomRecord,
  RosterStudentRecord,
  createClassroom,
  deleteClassroom,
  deleteRosterStudent,
  importRosterStudentsBatch,
  subscribeClassRosterAndMembers,
  subscribeTeacherClasses,
  updateClassroomCoTeachers,
  updateClassroomPrimaryTeacher,
  updateClassroomTeacherSignature,
  updateRosterStudentStatus,
} from '../lib/firestoreSync';
import { TeacherSignatureEditor } from './TeacherSignatureEditor';

interface TeacherClassesViewProps {
  authUser: User | null;
  onOpenTeacherLogin: () => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

interface ParsedStudentRow {
  studentCode: string;
  fullName: string;
  email: string;
  note: string;
}

type RosterFilter = 'all' | 'joined' | 'pending' | 'attention';
type TeacherScopeTab = 'all' | 'owned' | 'co-teaching';

const ADMIN_EMAIL = 'lieuvo532106@gmail.com';
const TOTAL_SYLLABUS_LESSONS = SYLLABUS_CATALOG.length;
const TOTAL_SCENARIOS = ALL_CIVIC_SCENARIOS.length;

function normalizeKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function parseRosterText(rawText: string): ParsedStudentRow[] {
  const cleanText = rawText.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const result: ParsedStudentRow[] = [];
  lines.forEach((line, idx) => {
    const delimiter = line.includes('\t')
      ? '\t'
      : line.includes(';')
        ? ';'
        : ',';
    const cols = line
      .split(delimiter)
      .map((c) => c.replace(/^["']|["']$/g, '').trim());

    if (cols.length === 0) return;

    const firstNorm = normalizeKey(cols[0]);
    const secondNorm = normalizeKey(cols[1] || '');
    if (
      idx === 0 &&
      (firstNorm.includes('ma') ||
        firstNorm === 'stt' ||
        firstNorm === 'id' ||
        secondNorm.includes('ho ten') ||
        secondNorm.includes('ho va ten'))
    ) {
      return;
    }

    if (cols.length === 1) {
      if (cols[0]) {
        result.push({
          studentCode: `HS${String(result.length + 1).padStart(2, '0')}`,
          fullName: cols[0],
          email: '',
          note: '',
        });
      }
      return;
    }

    const code = cols[0] || `HS${String(result.length + 1).padStart(2, '0')}`;
    const fullName = cols[1] || '';
    if (!fullName) return;
    const email = cols[2] || '';
    const note = cols[3] || '';
    result.push({ studentCode: code, fullName, email, note });
  });

  return result;
}

export function TeacherClassesView({
  authUser,
  onOpenTeacherLogin,
  onBack,
  onNotify,
}: TeacherClassesViewProps) {
  const [classes, setClasses] = useState<ClassroomRecord[]>([]);
  const [activeClassId, setActiveClassId] = useState<string>('');
  const [roster, setRoster] = useState<RosterStudentRecord[]>([]);
  const [members, setMembers] = useState<ClassMemberProgress[]>([]);

  // Multi-teacher filters
  const [scopeTab, setScopeTab] = useState<TeacherScopeTab>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | ClassroomGrade>('all');
  const [teacherFilterUid, setTeacherFilterUid] = useState<string>('all');

  // Create class state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newGrade, setNewGrade] = useState<ClassroomGrade>('Lớp 6');
  const [newClassCode, setNewClassCode] = useState('');
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newCoTeacherInput, setNewCoTeacherInput] = useState('');
  const [creatingClass, setCreatingClass] = useState(false);
  const [classError, setClassError] = useState('');

  // Primary teacher reassignment state (Admin only)
  const [editingPrimaryTeacher, setEditingPrimaryTeacher] = useState(false);
  const [primaryTeacherNameDraft, setPrimaryTeacherNameDraft] = useState('');
  const [primaryTeacherEmailDraft, setPrimaryTeacherEmailDraft] = useState('');
  const [savingPrimaryTeacher, setSavingPrimaryTeacher] = useState(false);
  const [confirmDeleteClassId, setConfirmDeleteClassId] = useState<string | null>(null);

  // Co-teacher invite state inside active class
  const [coEmailDraft, setCoEmailDraft] = useState('');
  const [removeSelfOnInvite, setRemoveSelfOnInvite] = useState(true);
  const [savingCoTeacher, setSavingCoTeacher] = useState(false);

  // Upload / import roster state
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Add single student state
  const [singleCode, setSingleCode] = useState('');
  const [singleName, setSingleName] = useState('');
  const [singleEmail, setSingleEmail] = useState('');

  // Roster filter / search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RosterFilter>('all');
  const [copiedCode, setCopiedCode] = useState(false);
  const [editingSignature, setEditingSignature] = useState(false);
  const [savingSignature, setSavingSignature] = useState(false);

  const userEmailLower = (authUser?.email || '').trim().toLowerCase();
  const isOrganizationAdmin = userEmailLower === ADMIN_EMAIL;

  // Subscribe teacher's own + co-managed (+ all if admin) classrooms
  useEffect(() => {
    if (!authUser || !authUser.emailVerified) {
      setClasses([]);
      return;
    }
    const unsub = subscribeTeacherClasses(
      authUser.uid,
      (rows) => {
        setClasses(rows);
        if (rows.length > 0) {
          setActiveClassId((prev) =>
            rows.some((r) => r.classId === prev) ? prev : rows[0].classId
          );
        } else {
          setActiveClassId('');
        }
      },
      authUser.email
    );
    return unsub;
  }, [authUser]);

  // Distinct teachers across all loaded classes
  const teacherDirectory = useMemo(() => {
    const map = new Map<string, { uid: string; name: string; classCount: number }>();
    classes.forEach((cls) => {
      const existing = map.get(cls.teacherUid);
      if (existing) {
        existing.classCount += 1;
      } else {
        map.set(cls.teacherUid, {
          uid: cls.teacherUid,
          name: cls.teacherName || 'Giáo viên',
          classCount: 1,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [classes]);

  const totalCollaboratorsCount = useMemo(() => {
    const identities = new Set<string>();
    const adminDisplayName = (authUser?.displayName || '').trim().toLowerCase();
    classes.forEach((cls) => {
      const clsTeacherLower = (cls.teacherName || '').trim().toLowerCase();
      const isPlaceholderOrAdminSelf =
        !clsTeacherLower ||
        clsTeacherLower === adminDisplayName ||
        clsTeacherLower === 'admin' ||
        clsTeacherLower === 'chưa gán gv chính';
      if (!isPlaceholderOrAdminSelf) {
        identities.add(`name:${clsTeacherLower}`);
      }
      cls.coTeacherEmails
        .filter((em) => em.toLowerCase() !== ADMIN_EMAIL)
        .forEach((em) => identities.add(`em:${em.toLowerCase()}`));
    });
    return identities.size;
  }, [classes, authUser?.displayName]);

  const ownedClassesCount = useMemo(
    () => (authUser ? classes.filter((c) => c.teacherUid === authUser.uid).length : 0),
    [classes, authUser]
  );

  const coTeachingClassesCount = useMemo(
    () =>
      userEmailLower
        ? classes.filter(
            (c) =>
              c.teacherUid !== authUser?.uid &&
              c.coTeacherEmails.includes(userEmailLower)
          ).length
        : 0,
    [classes, authUser, userEmailLower]
  );

  const visibleClasses = useMemo(() => {
    return classes.filter((cls) => {
      if (scopeTab === 'owned' && cls.teacherUid !== authUser?.uid) return false;
      if (
        scopeTab === 'co-teaching' &&
        (cls.teacherUid === authUser?.uid || !cls.coTeacherEmails.includes(userEmailLower))
      ) {
        return false;
      }
      if (gradeFilter !== 'all' && cls.grade !== gradeFilter) return false;
      if (teacherFilterUid !== 'all' && cls.teacherUid !== teacherFilterUid) return false;
      return true;
    });
  }, [classes, scopeTab, gradeFilter, teacherFilterUid, authUser?.uid, userEmailLower]);

  const activeClass = useMemo(
    () => visibleClasses.find((c) => c.classId === activeClassId) ?? visibleClasses[0] ?? null,
    [visibleClasses, activeClassId]
  );

  const canManageClassTeachers = isOrganizationAdmin;

  // Reset inline edit panels when switching active class
  useEffect(() => {
    setEditingPrimaryTeacher(false);
    setEditingSignature(false);
    setConfirmDeleteClassId(null);
    if (activeClass) {
      setPrimaryTeacherNameDraft(activeClass.teacherName || '');
      setPrimaryTeacherEmailDraft('');
    }
  }, [activeClass?.classId, activeClass?.teacherName]);

  // Subscribe active class roster + live joined members
  useEffect(() => {
    if (!authUser || !authUser.emailVerified || !activeClass) {
      setRoster([]);
      setMembers([]);
      return;
    }
    const unsub = subscribeClassRosterAndMembers(activeClass.classId, activeClass.teacherUid, {
      onStudents: setRoster,
      onMembers: setMembers,
    });
    return unsub;
  }, [authUser, activeClass]);

  const parsedPreview = useMemo(() => parseRosterText(pasteText), [pasteText]);

  const { mergedRows, unmatchedMembers } = useMemo(() => {
    const usedMemberUids = new Set<string>();

    const rows = roster.map((student) => {
      const codeKey = normalizeKey(student.studentCode);
      const nameKey = normalizeKey(student.fullName);

      const matched =
        members.find(
          (m) =>
            (codeKey && normalizeKey(m.studentCode) === codeKey) ||
            (nameKey && normalizeKey(m.displayName) === nameKey)
        ) ?? null;

      if (matched) {
        usedMemberUids.add(matched.uid);
      }
      return { student, member: matched };
    });

    const extra = members.filter((m) => !usedMemberUids.has(m.uid));
    return { mergedRows: rows, unmatchedMembers: extra };
  }, [roster, members]);

  const filteredRows = useMemo(() => {
    const q = normalizeKey(searchQuery);
    return mergedRows.filter(({ student, member }) => {
      const matchQuery =
        !q ||
        normalizeKey(student.fullName).includes(q) ||
        normalizeKey(student.studentCode).includes(q) ||
        normalizeKey(student.email).includes(q);
      if (!matchQuery) return false;

      if (statusFilter === 'joined') return Boolean(member);
      if (statusFilter === 'pending') return !member;
      if (statusFilter === 'attention') return student.teacherStatus === 'Cần nhắc nhở';
      return true;
    });
  }, [mergedRows, searchQuery, statusFilter]);

  const classGradeLevel: GradeLevel | null = useMemo(() => {
    if (!activeClass) return null;
    const m = `${activeClass.grade} ${activeClass.className}`.match(/(6|7|8|9)/);
    return m ? (Number(m[1]) as GradeLevel) : null;
  }, [activeClass]);

  const classTotalLessons = useMemo(() => {
    if (classGradeLevel) {
      return (
        GRADE_BOOK_METAS.find((g) => g.gradeLevel === classGradeLevel)?.totalLessons ??
        TOTAL_SYLLABUS_LESSONS
      );
    }
    return TOTAL_SYLLABUS_LESSONS;
  }, [classGradeLevel]);

  const classTotalScenarios = useMemo(() => {
    if (classGradeLevel) {
      const count = ALL_CIVIC_SCENARIOS.filter((s) =>
        matchesGradeText(s.grade, classGradeLevel)
      ).length;
      return count > 0 ? count : TOTAL_SCENARIOS;
    }
    return TOTAL_SCENARIOS;
  }, [classGradeLevel]);

  const getMemberCompletion = (member: ClassMemberProgress | null) => {
    if (!member) {
      return {
        doneLessons: 0,
        doneScenarios: 0,
        lessonPercent: 0,
        scenarioPercent: 0,
        overallPercent: 0,
      };
    }
    const doneLessons = Math.min(classTotalLessons, member.completedZonesCount);
    const doneScenarios = Math.min(classTotalScenarios, member.completedScenariosCount);
    const lessonPercent = Math.min(
      100,
      Math.round((doneLessons / Math.max(1, classTotalLessons)) * 100)
    );
    const scenarioPercent = Math.min(
      100,
      Math.round((doneScenarios / Math.max(1, classTotalScenarios)) * 100)
    );
    const overallPercent = Math.min(
      100,
      Math.round(
        ((doneLessons + doneScenarios) /
          Math.max(1, classTotalLessons + classTotalScenarios)) *
          100
      )
    );
    return {
      doneLessons,
      doneScenarios,
      lessonPercent,
      scenarioPercent,
      overallPercent,
    };
  };

  const joinedCount = mergedRows.filter((r) => Boolean(r.member)).length;
  const pendingCount = mergedRows.length - joinedCount;
  const avgScore =
    members.length > 0
      ? Math.round(members.reduce((sum, m) => sum + m.weeklyScore, 0) / members.length)
      : 0;
  const avgCompletionPercent =
    members.length > 0
      ? Math.round(
          members.reduce((sum, m) => sum + getMemberCompletion(m).overallPercent, 0) /
            members.length
        )
      : 0;

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) return;
    if (!newClassName.trim()) {
      setClassError('Vui lòng nhập tên lớp (VD: 6A1 hoặc 7A2).');
      return;
    }
    const suggestedCode =
      newClassCode.trim() || `GDCD${newClassName.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`;
    const initialCoTeachers = newCoTeacherInput
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.includes('@'));

    setCreatingClass(true);
    setClassError('');
    try {
      const created = await createClassroom(authUser, {
        className: newClassName.trim(),
        grade: newGrade,
        classCode: suggestedCode,
        teacherName: newTeacherName.trim() || undefined,
        coTeacherEmails: initialCoTeachers,
      });
      setScopeTab('all');
      setGradeFilter('all');
      setTeacherFilterUid('all');
      setActiveClassId(created.classId);
      setNewClassName('');
      setNewClassCode('');
      setNewTeacherName('');
      setNewCoTeacherInput('');
      setShowCreateForm(false);
      onNotify(`Đã tạo lớp ${created.className} · Phụ trách: ${created.teacherName} (Mã: ${created.classCode})`);
    } catch (err) {
      setClassError(err instanceof Error ? err.message : 'Không thể tạo lớp mới.');
    } finally {
      setCreatingClass(false);
    }
  };

  const handleSavePrimaryTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass || !canManageClassTeachers) return;
    const trimmedName = primaryTeacherNameDraft.trim();
    if (!trimmedName) {
      onNotify('Vui lòng nhập họ tên giáo viên phụ trách chính.');
      return;
    }
    setSavingPrimaryTeacher(true);
    try {
      const updated = await updateClassroomPrimaryTeacher(
        activeClass,
        trimmedName,
        primaryTeacherEmailDraft.trim() || undefined,
        ADMIN_EMAIL
      );
      setEditingPrimaryTeacher(false);
      setPrimaryTeacherEmailDraft('');
      onNotify(
        `Đã chuyển quyền phụ trách chính lớp ${activeClass.className} cho ${updated.teacherName} (đã gỡ tài khoản quản trị khỏi lớp).`
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Không thể cập nhật người phụ trách chính.'
      );
    } finally {
      setSavingPrimaryTeacher(false);
    }
  };

  const handleSaveClassSignature = async (nextSignatureData: string) => {
    if (!activeClass) return;
    setSavingSignature(true);
    try {
      await updateClassroomTeacherSignature(activeClass.classId, nextSignatureData);
      setEditingSignature(false);
      onNotify(
        nextSignatureData
          ? `Đã lưu chữ ký GV bộ môn cho lớp ${activeClass.className}. Học sinh lớp sẽ thấy chữ ký này trên Giấy chứng nhận!`
          : `Đã gỡ ảnh chữ ký của lớp ${activeClass.className} (dùng chữ ký thư pháp mặc định).`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể lưu chữ ký giáo viên.');
    } finally {
      setSavingSignature(false);
    }
  };

  const handleAddCoTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass) return;
    const email = coEmailDraft.trim().toLowerCase();
    if (!email.includes('@') || email.length < 5) {
      onNotify('Vui lòng nhập đúng email Google của giáo viên cần mời.');
      return;
    }
    if (email === ADMIN_EMAIL) {
      onNotify('Email người giữ app đã có quyền quản trị hệ thống, không cần tự cấp vào lớp.');
      return;
    }
    if (activeClass.coTeacherEmails.includes(email)) {
      onNotify('Giáo viên này đã có quyền đồng quản lý lớp rồi.');
      return;
    }
    setSavingCoTeacher(true);
    try {
      const ownerNameLower = (authUser?.displayName || '').trim().toLowerCase();
      const currentNameLower = (activeClass.teacherName || '').trim().toLowerCase();
      const isCurrentAdminSelf =
        isOrganizationAdmin &&
        (!currentNameLower ||
          currentNameLower === ownerNameLower ||
          currentNameLower === ADMIN_EMAIL.split('@')[0] ||
          currentNameLower === 'chưa gán gv chính');

      if (isOrganizationAdmin && removeSelfOnInvite && isCurrentAdminSelf) {
        const nextName = `GV ${email.split('@')[0]}`;
        await updateClassroomPrimaryTeacher(activeClass, nextName, email, ADMIN_EMAIL);
        setCoEmailDraft('');
        onNotify(`Đã cấp quyền lớp ${activeClass.className} cho ${email} và xóa tên bạn khỏi danh sách GV lớp.`);
      } else {
        const cleanedList = [
          ...activeClass.coTeacherEmails.filter(
            (em) => !(isOrganizationAdmin && removeSelfOnInvite && em.toLowerCase() === ADMIN_EMAIL)
          ),
          email,
        ];
        await updateClassroomCoTeachers(activeClass.classId, cleanedList);
        setCoEmailDraft('');
        onNotify(`Đã cấp quyền quản lý lớp ${activeClass.className} cho ${email}.`);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể thêm giáo viên đồng quản lý.');
    } finally {
      setSavingCoTeacher(false);
    }
  };

  const handleRemoveSelfFromActiveClass = async () => {
    if (!activeClass || !canManageClassTeachers) return;
    const nonAdminCoTeachers = activeClass.coTeacherEmails.filter(
      (em) => em.toLowerCase() !== ADMIN_EMAIL
    );
    const fallbackName =
      nonAdminCoTeachers.length > 0
        ? `GV ${nonAdminCoTeachers[0].split('@')[0]}`
        : 'Chưa gán GV chính';
    setSavingCoTeacher(true);
    try {
      await updateClassroomPrimaryTeacher(activeClass, fallbackName, undefined, ADMIN_EMAIL);
      onNotify(
        nonAdminCoTeachers.length > 0
          ? `Đã xóa tên bạn khỏi lớp ${activeClass.className} và chuyển phụ trách cho ${fallbackName}.`
          : `Đã gỡ tên bạn khỏi lớp ${activeClass.className}.`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể gỡ khỏi danh sách giáo viên.');
    } finally {
      setSavingCoTeacher(false);
    }
  };

  const handleRemoveCoTeacher = async (emailToRemove: string) => {
    if (!activeClass) return;
    setSavingCoTeacher(true);
    try {
      await updateClassroomCoTeachers(
        activeClass.classId,
        activeClass.coTeacherEmails.filter((em) => em !== emailToRemove)
      );
      onNotify(`Đã gỡ quyền đồng quản lý của ${emailToRemove}`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể cập nhật quyền giáo viên.');
    } finally {
      setSavingCoTeacher(false);
    }
  };

  const handleCopyCode = async () => {
    if (!activeClass) return;
    try {
      await navigator.clipboard.writeText(activeClass.classCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      onNotify(`Mã lớp của bạn là: ${activeClass.classCode}`);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPasteText(text);
    setShowImportPanel(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImportConfirm = async () => {
    if (!activeClass || parsedPreview.length === 0) return;
    setImporting(true);
    try {
      const count = await importRosterStudentsBatch(activeClass, parsedPreview);
      setPasteText('');
      setShowImportPanel(false);
      onNotify(`Đã tải lên ${count} học sinh vào lớp ${activeClass.className}!`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi khi tải danh sách lên.');
    } finally {
      setImporting(false);
    }
  };

  const handleAddSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass || !singleName.trim()) return;
    setImporting(true);
    try {
      await importRosterStudentsBatch(activeClass, [
        {
          studentCode: singleCode.trim() || `HS${String(roster.length + 1).padStart(2, '0')}`,
          fullName: singleName.trim(),
          email: singleEmail.trim(),
          note: '',
        },
      ]);
      setSingleCode('');
      setSingleName('');
      setSingleEmail('');
      onNotify('Đã thêm học sinh vào danh sách lớp.');
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sample =
      '\uFEFFMa HS,Ho va ten,Email,Ghi chu\nHS01,Nguyễn Bảo An,an.nb@thcs.edu.vn,Tổ trưởng tổ 1\nHS02,Trần Minh Anh,anh.tm@thcs.edu.vn,\nHS03,Lê Gia Hân,han.lg@thcs.edu.vn,Lớp phó học tập\nHS04,Phạm Tuấn Kiệt,kiet.pt@thcs.edu.vn,\n';
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mau_danh_sach_hoc_sinh_gdcd.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportClassReport = () => {
    if (!activeClass) return;
    const csvEscape = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const header =
      'STT,Ma HS,Ho va ten,Lop,Trang thai,Bai hoan thanh,% Hoan thanh bai,Tinh huong,Nhat ky viec tot,% Thuc hien chung,Diem so,Danh hieu,Danh gia GV\n';

    const combinedExportRows: {
      studentCode: string;
      fullName: string;
      member: ClassMemberProgress | null;
      teacherStatus: string;
    }[] = [
      ...mergedRows.map(({ student, member }) => ({
        studentCode: student.studentCode,
        fullName: student.fullName,
        member,
        teacherStatus: student.teacherStatus,
      })),
      ...unmatchedMembers.map((m, i) => ({
        studentCode: m.studentCode || `TD${String(i + 1).padStart(2, '0')}`,
        fullName: m.displayName,
        member: m,
        teacherStatus: 'Tu tham gia bang ma lop',
      })),
    ];

    const lines = combinedExportRows.map((row, idx) => {
      const comp = getMemberCompletion(row.member);
      const statusText = row.member ? 'Da tham gia' : 'Chua dang nhap';
      const zones = `${comp.doneLessons}/${classTotalLessons}`;
      const scenarios = `${comp.doneScenarios}/${classTotalScenarios}`;
      const diary = row.member ? row.member.diaryCount : 0;
      const score = row.member ? row.member.weeklyScore : 0;
      const title = row.member ? row.member.equippedTitle : '';
      return [
        idx + 1,
        csvEscape(row.studentCode),
        csvEscape(row.fullName),
        csvEscape(activeClass.className),
        csvEscape(statusText),
        csvEscape(zones),
        `${comp.lessonPercent}%`,
        csvEscape(scenarios),
        diary,
        `${comp.overallPercent}%`,
        score,
        csvEscape(title),
        csvEscape(row.teacherStatus),
      ].join(',');
    });

    const totalExported = combinedExportRows.length;
    const classAvgPct =
      totalExported > 0
        ? Math.round(
            combinedExportRows.reduce(
              (sum, r) => sum + getMemberCompletion(r.member).overallPercent,
              0
            ) / totalExported
          )
        : 0;
    const classAvgScore =
      totalExported > 0
        ? Math.round(
            combinedExportRows.reduce(
              (sum, r) => sum + (r.member ? r.member.weeklyScore : 0),
              0
            ) / totalExported
          )
        : 0;

    const summaryLine = [
      '',
      csvEscape('TONG KET'),
      csvEscape(`Si so: ${totalExported} HS (Da tham gia: ${joinedCount + unmatchedMembers.length})`),
      csvEscape(activeClass.className),
      '',
      '',
      '',
      '',
      '',
      `${classAvgPct}%`,
      classAvgScore,
      csvEscape('Trung binh toan lop'),
      '',
    ].join(',');

    const blob = new Blob(['\uFEFF' + header + [...lines, summaryLine].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bang_diem_va_phan_tram_lop_${activeClass.classCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(
      `Đã tải xuống file điểm & % thực hiện của lớp ${activeClass.className} (${totalExported} học sinh)!`
    );
  };

  if (!authUser) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Bản đồ Học tập</span>
        </button>

        <div className="island-card rounded-2xl bg-white p-8 space-y-5 text-center border-t-4 border-t-teal-700">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto">
            <Users className="w-7 h-7 text-teal-700" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-teal-700">
              CỔNG QUẢN LÝ TỔ GIÁO VIÊN · MÔN GDCD KHỐI 6–9
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2922]">
              Đăng nhập Giáo viên để Quản lý & Cộng tác nhiều lớp
            </h1>
            <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Nhiều thầy cô có thể cùng đăng nhập bằng Google để tạo lớp theo 4 khối 6, 7, 8, 9, mời
              giáo viên bộ môn/chủ nhiệm đồng quản lý trên cùng lớp học, tải lên danh sách CSV/Excel
              và theo dõi tiến độ từng học sinh theo thời gian thực.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTeacherLogin}
            className="game-btn px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Giáo viên đăng nhập bằng Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="game-btn px-4 py-2 rounded-xl bg-[#FFFDF7] hover:bg-amber-50 border-2 border-[#C58D53] text-sm font-bold text-[#4B280A] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="w-4 h-4 text-[#B45309]" />
          <span>
            {isOrganizationAdmin
              ? 'Vào Thế giới Học sinh (Tự do)'
              : 'Xem thử Bản đồ Học sinh'}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-[#FFFDF7] border-2 border-[#D6B183] text-xs font-bold text-[#4B280A] inline-flex items-center gap-1.5 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>
              {isOrganizationAdmin
                ? 'Admin Quản trị App · Ra/vào Học sinh & Đổi GV chính'
                : `GV được cấp quyền · ${authUser.displayName || authUser.email}`}
            </span>
          </span>

          {isOrganizationAdmin && (
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="game-btn px-4 py-2 rounded-xl bg-gradient-to-b from-[#0F766E] to-[#0F2922] hover:brightness-110 border-2 border-[#064E3B] text-xs font-extrabold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <FolderPlus className="w-4 h-4 text-amber-300" />
              <span>+ Tạo lớp học mới</span>
            </button>
          )}
        </div>
      </div>

      {/* Multi-Teacher Organization Header Card */}
      <section className="relative overflow-hidden rounded-[26px] border-[3px] border-[#8C5220] bg-gradient-to-br from-[#0B221C] via-[#11423A] to-[#0D6960] text-white p-5 sm:p-6 space-y-5 shadow-[0_18px_40px_-15px_rgba(15,41,34,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-amber-400/10 blur-2xl"
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            {/* Inline CIVORA Education Crest Emblem */}
            <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-gradient-to-b from-[#FFE566] via-[#FFB72B] to-[#D97706] border-2 border-[#78350F] shadow-[0_4px_0_#78350F] items-center justify-center shrink-0">
              <Building2 className="w-7 h-7 text-[#4B280A]" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-extrabold tracking-wider text-amber-300 uppercase inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isOrganizationAdmin
                    ? 'Bảng điều khiển Quản trị · Phân công Phụ trách & Lớp GDCD'
                    : 'Không gian Giáo viên · Các lớp được cấp quyền giảng dạy'}
                </span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {isOrganizationAdmin
                  ? 'Quản lý Lớp học & Người phụ trách chính'
                  : 'Lớp học tôi giảng dạy'}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
                {isOrganizationAdmin
                  ? 'Khởi tạo lớp khối 6–9, thay đổi người phụ trách chính bất kỳ lúc nào, mời đồng quản lý và chuyển tự do qua lại với bản đồ học sinh.'
                  : 'Thầy/cô xem danh sách học sinh, cập nhật đánh giá rèn luyện và theo dõi điểm của các lớp được phân quyền.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20">
              <p className="text-[11px] font-semibold text-emerald-200">Giáo viên</p>
              <p className="font-mono text-xl font-extrabold text-white mt-0.5 tabular-nums">
                {Math.max(1, totalCollaboratorsCount)}
              </p>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20">
              <p className="text-[11px] font-semibold text-emerald-200">Tổng số lớp</p>
              <p className="font-mono text-xl font-extrabold text-white mt-0.5 tabular-nums">
                {classes.length}
              </p>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-amber-400/15 backdrop-blur-xs border border-amber-300/35">
              <p className="text-[11px] font-semibold text-amber-200">Đồng quản lý</p>
              <p className="font-mono text-xl font-extrabold text-amber-300 mt-0.5 tabular-nums">
                {coTeachingClassesCount}
              </p>
            </div>
          </div>
        </div>

        {/* Multi-Teacher Scope Tabs + Grade & Teacher Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-white/15">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'all',
                  label: isOrganizationAdmin
                    ? `Toàn hệ thống (${classes.length})`
                    : `Lớp được cấp quyền (${classes.length})`,
                },
                { id: 'owned', label: `Phụ trách chính (${ownedClassesCount})` },
                { id: 'co-teaching', label: `Được cấp quyền dạy (${coTeachingClassesCount})` },
              ] as { id: TeacherScopeTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScopeTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  scopeTab === tab.id
                    ? 'bg-amber-400 text-[#4B280A]'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Grade filter */}
            <div className="inline-flex items-center gap-1 bg-white/10 rounded-xl p-1">
              {(['all', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    gradeFilter === g
                      ? 'bg-white text-[#0F2922]'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                >
                  {g === 'all' ? 'Cả 4 khối' : g}
                </button>
              ))}
            </div>

            {/* Filter by teacher */}
            {teacherDirectory.length > 1 && (
              <select
                value={teacherFilterUid}
                onChange={(e) => setTeacherFilterUid(e.target.value)}
                aria-label="Lọc theo giáo viên phụ trách"
                className="px-3 py-1.5 rounded-xl bg-white text-[#0F2922] text-xs font-bold focus:outline-none cursor-pointer"
              >
                <option value="all">Tất cả giáo viên ({teacherDirectory.length})</option>
                {teacherDirectory.map((t) => (
                  <option key={t.uid} value={t.uid}>
                    GV: {t.name} ({t.classCount} lớp)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      {/* Create Class Panel (Strictly for App Owner) */}
      {isOrganizationAdmin && showCreateForm && (
        <form
          onSubmit={handleCreateClass}
          className="civora-wood-panel rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#D8B48A] pb-3">
            <h2 className="font-display text-lg font-extrabold text-[#4B280A] inline-flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-amber-700" />
              <span>Tạo lớp học GDCD mới (Khối 6–9 &amp; THPT)</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="p-1.5 rounded-lg hover:bg-amber-100 text-[#5C3412] cursor-pointer"
              aria-label="Đóng khung tạo lớp"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label htmlFor="cls-name" className="block text-xs font-bold text-[#5C3412] mb-1.5">
                Tên lớp *
              </label>
              <input
                id="cls-name"
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="VD: 7A1"
                maxLength={60}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#D2A978] bg-white text-sm text-[#4B280A] focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cls-grade" className="block text-xs font-bold text-[#5C3412] mb-1.5">
                Khối lớp *
              </label>
              <select
                id="cls-grade"
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value as ClassroomGrade)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#D2A978] bg-white text-sm text-[#4B280A] focus:border-teal-700 focus:outline-none"
              >
                <option value="Lớp 6">Lớp 6</option>
                <option value="Lớp 7">Lớp 7</option>
                <option value="Lớp 8">Lớp 8</option>
                <option value="Lớp 9">Lớp 9</option>
                <option value="Lớp 10">Lớp 10</option>
                <option value="Lớp 11">Lớp 11</option>
                <option value="Lớp 12">Lớp 12</option>
              </select>
            </div>

            <div>
              <label htmlFor="cls-code" className="block text-xs font-bold text-[#5C3412] mb-1.5">
                Mã lớp (tự tạo nếu trống)
              </label>
              <input
                id="cls-code"
                type="text"
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
                placeholder="VD: GDCD7A1"
                maxLength={24}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#D2A978] bg-white text-sm font-mono uppercase text-[#4B280A] focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cls-teacher-name" className="block text-xs font-bold text-[#5C3412] mb-1.5">
                Người phụ trách chính (Họ tên GV)
              </label>
              <input
                id="cls-teacher-name"
                type="text"
                value={newTeacherName}
                onChange={(e) => setNewTeacherName(e.target.value)}
                placeholder="VD: Cô Nguyễn Lan Anh"
                maxLength={80}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#D2A978] bg-white text-sm text-[#4B280A] focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cls-coteachers"
                className="block text-xs font-bold text-[#5C3412] mb-1.5"
              >
                Email GV đồng quản lý (tùy chọn)
              </label>
              <input
                id="cls-coteachers"
                type="text"
                value={newCoTeacherInput}
                onChange={(e) => setNewCoTeacherInput(e.target.value)}
                placeholder="gv.bomon@gmail.com"
                maxLength={200}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#D2A978] bg-white text-sm text-[#4B280A] focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          {classError && (
            <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {classError}
            </p>
          )}

          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-amber-50 border border-[#C58D53] text-xs font-bold text-[#5C3412] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={creatingClass}
              className="game-btn px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-extrabold text-white cursor-pointer"
            >
              {creatingClass ? 'Đang tạo...' : 'Lưu lớp học'}
            </button>
          </div>
        </form>
      )}

      {/* Class Selector Grid */}
      {classes.length === 0 ? (
        isOrganizationAdmin ? (
          <div className="island-card rounded-2xl bg-white p-8 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#0F2922]">
              Hệ thống chưa có lớp học nào
            </p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Với vai trò Người giữ app, hãy tạo lớp học đầu tiên thuộc khối 6, 7, 8 hoặc 9 và nhập
              email giáo viên để cấp quyền giảng dạy cho lớp đó.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="game-btn px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Tạo lớp học đầu tiên</span>
            </button>
          </div>
        ) : (
          <div className="island-card rounded-2xl bg-white p-8 text-center space-y-4 border-t-4 border-t-amber-500">
            <p className="font-display text-xl font-bold text-[#0F2922]">
              Chờ Người giữ app cấp quyền lớp dạy
            </p>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              Chỉ Người giữ app mới có quyền tạo lớp và phân công giáo viên phụ trách. Thầy/cô hãy
              gửi email Google dưới đây cho Người giữ app để được cấp quyền vào lớp mình dạy:
            </p>
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300">
              <span className="font-mono text-xs sm:text-sm font-bold text-[#4B280A]">
                {authUser.email || 'Chưa có email'}
              </span>
              {authUser.email && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard
                      .writeText(authUser.email || '')
                      .then(() => onNotify('Đã sao chép email Google của thầy/cô!'));
                  }}
                  className="game-btn px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100 text-xs font-bold text-[#0F2922] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép Email</span>
                </button>
              )}
            </div>
          </div>
        )
      ) : visibleClasses.length === 0 ? (
        <div className="island-card rounded-2xl bg-white p-8 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#0F2922]">
            Không có lớp nào khớp bộ lọc đang chọn
          </p>
          <button
            type="button"
            onClick={() => {
              setScopeTab('all');
              setGradeFilter('all');
              setTeacherFilterUid('all');
            }}
            className="game-btn px-4 py-2 rounded-xl bg-teal-700 text-xs font-semibold text-white cursor-pointer"
          >
            Hiện tất cả {classes.length} lớp
          </button>
        </div>
      ) : (
        <>
          {/* Multi-teacher Class Cards Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {visibleClasses.map((cls) => {
              const isActive = activeClass?.classId === cls.classId;
              const isMine = cls.teacherUid === authUser.uid;
              const isCo = !isMine && cls.coTeacherEmails.includes(userEmailLower);

              return (
                <button
                  key={cls.classId}
                  type="button"
                  onClick={() => setActiveClassId(cls.classId)}
                  className={`rounded-2xl p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 border-2 ${
                    isActive
                      ? 'bg-gradient-to-br from-[#0F2922] to-[#134E4A] text-white border-[#F59E0B] shadow-[0_10px_24px_-8px_rgba(15,41,34,0.45)] -translate-y-0.5'
                      : 'bg-[#FFFDF7] hover:bg-amber-50/70 text-[#4B280A] border-[#D6B183] shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-lg border ${
                          isActive
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                            : 'bg-teal-50 border-teal-200 text-teal-800'
                        }`}
                      >
                        {cls.grade}
                      </span>
                      <p className="font-display text-lg font-extrabold mt-1.5">
                        Lớp {cls.className}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                        isMine
                          ? isActive
                            ? 'bg-amber-400 text-[#4B280A]'
                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                          : isCo
                            ? isActive
                              ? 'bg-sky-400 text-sky-950'
                              : 'bg-sky-100 text-sky-800 border border-sky-200'
                            : isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isMine ? 'Quản trị tạo' : isCo ? 'Đồng quản lý' : 'Tổ GDCD'}
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between gap-2 text-[11px] pt-2 border-t ${
                      isActive
                        ? 'border-white/15 text-emerald-100'
                        : 'border-[#E6C9A2] text-[#7A4B21]'
                    }`}
                  >
                    <span className="truncate font-semibold">Phụ trách: {cls.teacherName}</span>
                    <span className="font-mono font-extrabold shrink-0 tabular-nums">
                      +{cls.coTeacherEmails.length} ĐQL
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {activeClass && (
            <>
              {/* Active Class Header + Join Code + Actions */}
              <div className="island-card rounded-3xl bg-[#FFFDF7] border-2 border-[#C58D53] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-teal-700 text-white text-[11px] font-extrabold">
                        {activeClass.grade}
                      </span>
                      <span className="text-xs font-bold text-[#7A4B21]">
                        Người phụ trách chính:{' '}
                        <strong className="text-[#0F2922]">{activeClass.teacherName}</strong>
                      </span>
                      {canManageClassTeachers && (
                        <button
                          type="button"
                          onClick={() => {
                            setPrimaryTeacherNameDraft(activeClass.teacherName || '');
                            setPrimaryTeacherEmailDraft('');
                            setEditingPrimaryTeacher((v) => !v);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[11px] font-extrabold text-[#4B280A] cursor-pointer whitespace-nowrap"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Đổi người phụ trách chính</span>
                        </button>
                      )}
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] mt-1">
                      Lớp {activeClass.className}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="game-btn px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-xs font-bold text-teal-900 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="font-mono">Mã lớp: {activeClass.classCode}</span>
                      {copiedCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowImportPanel((v) => !v)}
                      className="game-btn px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-bold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải danh sách HS lên</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingSignature((v) => !v)}
                      className={`game-btn px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                        activeClass.teacherSignatureData
                          ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900'
                          : 'bg-white hover:bg-amber-50 border-[#C58D53] text-[#4B280A]'
                      }`}
                    >
                      <PenTool className="w-3.5 h-3.5 text-teal-700" />
                      <span>
                        {activeClass.teacherSignatureData
                          ? 'Chữ ký GV (Đã ký)'
                          : 'Ký tên Giấy chứng nhận'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportClassReport}
                      className="game-btn px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-[#4B280A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-700" />
                      <span>Tải điểm &amp; % thực hiện (.CSV)</span>
                    </button>

                    {canManageClassTeachers && (
                      confirmDeleteClassId === activeClass.classId ? (
                        <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl px-2.5 py-1">
                          <span className="text-[11px] font-bold text-red-800">Xác nhận xóa?</span>
                          <button
                            type="button"
                            onClick={() => {
                              void deleteClassroom(activeClass).then(() => {
                                setConfirmDeleteClassId(null);
                                onNotify(`Đã xóa lớp ${activeClass.className}`);
                              });
                            }}
                            className="px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-700 text-[11px] font-extrabold text-white cursor-pointer"
                          >
                            Xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteClassId(null)}
                            className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteClassId(activeClass.classId)}
                          className="game-btn p-2 rounded-xl bg-white hover:bg-red-50 border border-slate-200 text-red-600 cursor-pointer"
                          title="Xóa lớp học này"
                          aria-label="Xóa lớp học này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Inline Reassign Primary Teacher Form (Admin Only) */}
                {canManageClassTeachers && editingPrimaryTeacher && (
                  <form
                    onSubmit={handleSavePrimaryTeacher}
                    className="p-4 rounded-2xl bg-amber-50/90 border-2 border-[#C58D53] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-amber-700" />
                        <span>Thay đổi Người phụ trách chính lớp {activeClass.className}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingPrimaryTeacher(false)}
                        className="p-1 rounded-lg hover:bg-amber-200/70 text-[#5C3412] cursor-pointer"
                        aria-label="Đóng chỉnh sửa người phụ trách"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="primary-teacher-name"
                          className="block text-[11px] font-bold text-[#5C3412] mb-1"
                        >
                          Họ tên Giáo viên phụ trách chính *
                        </label>
                        <input
                          id="primary-teacher-name"
                          type="text"
                          required
                          value={primaryTeacherNameDraft}
                          onChange={(e) => setPrimaryTeacherNameDraft(e.target.value)}
                          placeholder="VD: Thầy Trần Quốc Bảo"
                          maxLength={80}
                          className="w-full px-3 py-2 rounded-xl border border-[#C58D53] bg-white text-xs font-semibold text-[#0F2922] focus:border-teal-700 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="primary-teacher-email"
                          className="block text-[11px] font-bold text-[#5C3412] mb-1"
                        >
                          Email Google GV (tùy chọn — cấp quyền vào lớp)
                        </label>
                        <input
                          id="primary-teacher-email"
                          type="email"
                          value={primaryTeacherEmailDraft}
                          onChange={(e) => setPrimaryTeacherEmailDraft(e.target.value)}
                          placeholder="VD: baotq@truong.edu.vn"
                          maxLength={120}
                          className="w-full px-3 py-2 rounded-xl border border-[#C58D53] bg-white text-xs text-[#0F2922] focus:border-teal-700 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2 flex items-end">
                        <button
                          type="submit"
                          disabled={savingPrimaryTeacher || !primaryTeacherNameDraft.trim()}
                          className="game-btn w-full py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-xs font-extrabold text-white disabled:opacity-50 cursor-pointer whitespace-nowrap"
                        >
                          {savingPrimaryTeacher ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {/* Per-Class Subject Teacher Signature Editor */}
                {editingSignature && (
                  <TeacherSignatureEditor
                    classNameLabel={activeClass.className}
                    teacherName={activeClass.teacherName}
                    currentSignatureData={activeClass.teacherSignatureData}
                    saving={savingSignature}
                    onSave={handleSaveClassSignature}
                    onClose={() => setEditingSignature(false)}
                  />
                )}

                {/* Multi-Teacher Co-Management Bar */}
                <div className="pt-4 border-t border-[#E6C9A2] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#5C3412] inline-flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-teal-700" />
                      <span>
                        Đội ngũ Giáo viên quản lý lớp ({activeClass.teacherName === 'Chưa gán GV chính' ? activeClass.coTeacherEmails.length : 1 + activeClass.coTeacherEmails.filter((em) => em.toLowerCase() !== ADMIN_EMAIL).length} thầy cô):
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeClass.teacherName !== 'Chưa gán GV chính' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-extrabold text-emerald-900">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{activeClass.teacherName} (Phụ trách chính)</span>
                          {canManageClassTeachers && (
                            <button
                              type="button"
                              disabled={savingCoTeacher}
                              onClick={() => void handleRemoveSelfFromActiveClass()}
                              title="Xóa tên người phụ trách hiện tại / gỡ tôi khỏi lớp"
                              aria-label="Gỡ người phụ trách chính hiện tại"
                              className="ml-0.5 p-0.5 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </span>
                      )}

                      {activeClass.coTeacherEmails
                        .filter((em) => em.toLowerCase() !== ADMIN_EMAIL)
                        .map((em) => (
                          <span
                            key={em}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-900"
                          >
                            <span>{em}</span>
                            {canManageClassTeachers && (
                              <button
                                type="button"
                                disabled={savingCoTeacher}
                                onClick={() => void handleRemoveCoTeacher(em)}
                                aria-label={`Gỡ quyền giáo viên ${em}`}
                                className="p-0.5 rounded hover:bg-sky-200 text-sky-700 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </span>
                        ))}

                      {activeClass.coTeacherEmails.filter((em) => em.toLowerCase() !== ADMIN_EMAIL)
                        .length === 0 && (
                        <span className="text-xs text-[#7A4B21]">
                          Chưa mời thêm giáo viên đồng quản lý
                        </span>
                      )}
                    </div>
                  </div>

                  {canManageClassTeachers && (
                    <form
                      onSubmit={handleAddCoTeacher}
                      className="flex flex-col sm:items-end gap-1.5 shrink-0"
                    >
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full">
                        <input
                          type="email"
                          value={coEmailDraft}
                          onChange={(e) => setCoEmailDraft(e.target.value)}
                          placeholder="Email Google GV được cấp quyền..."
                          maxLength={120}
                          className="w-full sm:w-60 px-3 py-2 rounded-xl border border-[#D2A978] bg-white focus:border-teal-700 text-xs focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={savingCoTeacher || !coEmailDraft.trim()}
                          className="game-btn px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-bold text-white inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 cursor-pointer"
                        >
                          <MailPlus className="w-3.5 h-3.5" />
                          <span>+ Cấp quyền GV</span>
                        </button>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5C3412] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={removeSelfOnInvite}
                          onChange={(e) => setRemoveSelfOnInvite(e.target.checked)}
                          className="rounded border-[#C58D53] text-teal-700 focus:ring-0"
                        />
                        <span>Xóa tôi khỏi danh sách giáo viên lớp này khi cấp quyền</span>
                      </label>
                    </form>
                  )}
                </div>
              </div>

              {/* KPI Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="island-card rounded-2xl bg-white border-2 border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-500">Sĩ số danh sách</p>
                    <p className="font-mono text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                      {roster.length} HS
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="island-card rounded-2xl bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-emerald-800">Đã đăng nhập lớp</p>
                    <p className="font-mono text-2xl font-extrabold text-emerald-900 mt-1 tabular-nums">
                      {joinedCount} HS
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                </div>
                <div className="island-card rounded-2xl bg-gradient-to-br from-amber-50 to-white border-2 border-amber-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-amber-800">Chưa đăng nhập</p>
                    <p className="font-mono text-2xl font-extrabold text-amber-900 mt-1 tabular-nums">
                      {pendingCount} HS
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </div>
                </div>
                <div className="island-card rounded-2xl bg-gradient-to-br from-sky-50 to-white border-2 border-sky-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-sky-800">Điểm TB thành viên</p>
                    <p className="font-mono text-2xl font-extrabold text-sky-900 mt-1 tabular-nums">
                      {avgScore} đ
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
                <div className="island-card rounded-2xl bg-gradient-to-br from-violet-50 to-white border-2 border-violet-200 p-4 col-span-2 lg:col-span-1 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-violet-800">% Thực hiện TB</p>
                    <p className="font-mono text-2xl font-extrabold text-violet-900 mt-1 tabular-nums">
                      {avgCompletionPercent}%
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Import / Upload Student Roster Panel */}
              {showImportPanel && (
                <div className="island-card rounded-2xl bg-slate-50/80 border-slate-200 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0F2922] inline-flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-teal-700" />
                        <span>Tải danh sách học sinh lên lớp {activeClass.className}</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Định dạng cột: <strong>Mã HS, Họ và tên, Email (tùy chọn), Ghi chú</strong> — chấp nhận file CSV/TXT hoặc dán trực tiếp từ Excel / Google Sheets.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadSampleCsv}
                        className="game-btn px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải file CSV mẫu</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.txt"
                        onChange={handleFileSelected}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="game-btn px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-xs font-semibold text-teal-800 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Chọn tệp .CSV / .TXT</span>
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={5}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder={`Dán danh sách từ Excel hoặc nhập mỗi dòng 1 học sinh, ví dụ:\nHS01, Nguyễn Bảo An, an.nb@thcs.edu.vn, Tổ trưởng\nHS02, Trần Minh Anh, anh.tm@thcs.edu.vn,`}
                    className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-xs font-mono leading-relaxed focus:border-teal-700 focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-700 tabular-nums">
                      Đã nhận diện: <span className="text-emerald-700 font-bold">{parsedPreview.length} học sinh</span> hợp lệ
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPasteText('');
                          setShowImportPanel(false);
                        }}
                        className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Đóng
                      </button>
                      <button
                        type="button"
                        disabled={importing || parsedPreview.length === 0}
                        onClick={handleImportConfirm}
                        className="game-btn px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                      >
                        {importing
                          ? 'Đang tải lên...'
                          : `Nhập ${parsedPreview.length} học sinh vào lớp`}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Single Student Add + Filter Bar */}
              <div className="island-card rounded-2xl bg-white p-5 space-y-4">
                <form
                  onSubmit={handleAddSingleStudent}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pb-4 border-b border-slate-200"
                >
                  <input
                    type="text"
                    value={singleCode}
                    onChange={(e) => setSingleCode(e.target.value)}
                    placeholder="Mã HS (VD: HS05)"
                    maxLength={30}
                    className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-teal-700 text-xs font-mono focus:outline-none"
                  />
                  <input
                    type="text"
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    placeholder="Họ và tên học sinh *"
                    maxLength={80}
                    className="md:col-span-4 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-teal-700 text-xs focus:outline-none"
                  />
                  <input
                    type="email"
                    value={singleEmail}
                    onChange={(e) => setSingleEmail(e.target.value)}
                    placeholder="Email (tùy chọn)"
                    maxLength={120}
                    className="md:col-span-4 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-teal-700 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={importing || !singleName.trim()}
                    className="md:col-span-2 game-btn py-2 px-3 rounded-xl bg-[#0F2922] hover:bg-[#13382E] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm HS</span>
                  </button>
                </form>

                {/* Search & Status Filters */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo mã HS hoặc họ tên..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:border-teal-700 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Tất cả (${roster.length})` },
                        { id: 'joined', label: `Đã vào lớp (${joinedCount})` },
                        { id: 'pending', label: `Chưa vào (${pendingCount})` },
                        { id: 'attention', label: 'Cần nhắc nhở' },
                      ] as { id: RosterFilter; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`game-btn px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          statusFilter === f.id
                            ? 'bg-[#0F2922] text-white'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Roster Control Table */}
                {filteredRows.length === 0 ? (
                  <div className="py-10 text-center space-y-2 text-sm text-slate-500">
                    <p className="font-bold text-slate-900">
                      {roster.length === 0
                        ? 'Danh sách lớp đang trống'
                        : 'Không tìm thấy học sinh phù hợp bộ lọc'}
                    </p>
                    <p className="text-xs">
                      Nhấn <strong>Tải danh sách HS lên</strong> để nhập file CSV/Excel hoặc thêm
                      từng học sinh ở ô phía trên.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500">
                          <th className="py-2.5 pr-3">MÃ HS</th>
                          <th className="py-2.5 pr-3">HỌ VÀ TÊN</th>
                          <th className="py-2.5 pr-3">TRẠNG THÁI</th>
                          <th className="py-2.5 pr-3">TIẾN ĐỘ &amp; % THỰC HIỆN</th>
                          <th className="py-2.5 pr-3">ĐIỂM SỐ</th>
                          <th className="py-2.5 pr-3">ĐÁNH GIÁ GV</th>
                          <th className="py-2.5 text-right">XÓA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredRows.map(({ student, member }) => {
                          const comp = getMemberCompletion(member);
                          return (
                            <tr key={student.studentId} className="hover:bg-slate-50/70">
                              <td className="py-3 pr-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                                {student.studentCode}
                              </td>
                              <td className="py-3 pr-3">
                                <p className="font-semibold text-slate-900">{student.fullName}</p>
                                {(student.email || student.note) && (
                                  <p className="text-[11px] text-slate-500">
                                    {[student.email, student.note].filter(Boolean).join(' · ')}
                                  </p>
                                )}
                              </td>
                              <td className="py-3 pr-3 whitespace-nowrap">
                                {member ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                    <UserCheck className="w-3.5 h-3.5" />
                                    Đã tham gia
                                  </span>
                                ) : (
                                  <span className="font-medium text-amber-700">Chưa đăng nhập</span>
                                )}
                              </td>
                              <td className="py-3 pr-3 whitespace-nowrap">
                                {member ? (
                                  <div className="space-y-1 min-w-[170px]">
                                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                                      <span className="text-slate-600">
                                        Bài {comp.doneLessons}/{classTotalLessons} · TH {comp.doneScenarios}/{classTotalScenarios} · NK {member.diaryCount}
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 font-bold text-emerald-800">
                                        {comp.overallPercent}%
                                      </span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                                      <div
                                        className="h-full rounded-full bg-emerald-500 transition-all"
                                        style={{ width: `${comp.overallPercent}%` }}
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <span className="font-mono text-slate-400">0%</span>
                                )}
                              </td>
                              <td className="py-3 pr-3 whitespace-nowrap tabular-nums">
                                <p className="font-mono font-bold text-slate-900">
                                  {member ? `${member.weeklyScore} điểm` : '0 điểm'}
                                </p>
                                {member?.equippedTitle && (
                                  <p className="text-[11px] text-slate-500">{member.equippedTitle}</p>
                                )}
                              </td>
                            <td className="py-3 pr-3">
                              <select
                                value={student.teacherStatus}
                                onChange={(e) => {
                                  const nextStatus = e.target
                                    .value as RosterStudentRecord['teacherStatus'];
                                  void updateRosterStudentStatus(activeClass.classId, student, {
                                    teacherStatus: nextStatus,
                                  });
                                }}
                                aria-label={`Đánh giá của ${student.fullName}`}
                                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                                  student.teacherStatus === 'Tích cực'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : student.teacherStatus === 'Cần nhắc nhở'
                                      ? 'bg-red-50 border-red-200 text-red-800'
                                      : 'bg-white border-slate-200 text-slate-700'
                                }`}
                              >
                                <option value="Bình thường">Bình thường</option>
                                <option value="Tích cực">Tích cực</option>
                                <option value="Cần nhắc nhở">Cần nhắc nhở</option>
                              </select>
                            </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    void deleteRosterStudent(activeClass.classId, student.studentId);
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                                  aria-label={`Xóa ${student.fullName}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Extra Students who joined via code but are not yet in uploaded roster */}
                {unmatchedMembers.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 space-y-2.5">
                    <p className="text-xs font-semibold text-teal-700">
                      HỌC SINH TỰ THAM GIA BẰNG MÃ LỚP CHƯA CÓ TRONG DANH SÁCH (
                      {unmatchedMembers.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {unmatchedMembers.map((m) => (
                        <div
                          key={m.uid}
                          className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {m.displayName} {m.studentCode ? `(${m.studentCode})` : ''}
                            </p>
                            <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                              {m.weeklyScore} điểm · Thực hiện {getMemberCompletion(m).overallPercent}% · Bài{' '}
                              {getMemberCompletion(m).doneLessons}/{classTotalLessons}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void importRosterStudentsBatch(activeClass, [
                                {
                                  studentCode:
                                    m.studentCode ||
                                    `HS${String(roster.length + 1).padStart(2, '0')}`,
                                  fullName: m.displayName,
                                  email: '',
                                  note: 'Tự tham gia bằng mã lớp',
                                },
                              ]).then(() =>
                                onNotify(`Đã lưu ${m.displayName} vào danh sách lớp!`)
                              );
                            }}
                            className="game-btn px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[11px] font-semibold text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Lưu vào sổ lớp</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
