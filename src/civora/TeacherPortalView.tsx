import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  Download,
  Edit3,
  FileSpreadsheet,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  Map as MapIcon,
  Plus,
  ShoppingBag,
  Trash2,
  Trophy,
  Unlock,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { TeacherAssignmentBuilder } from './TeacherAssignmentBuilder';
import { TeacherQuestionBankPanel } from './TeacherQuestionBankPanel';
import {
  Assignment,
  CivoraClass,
  CivoraWorkspaceData,
  ClassroomStudent,
  LessonContent,
  Question,
  QuizSubmission,
  Realm,
  ShopItem,
  TeacherTab,
} from './types';

interface TeacherPortalViewProps {
  workspace: CivoraWorkspaceData;
  allSubmissions: QuizSubmission[];
  teacherName: string;
  isCloudSynced: boolean;
  canWriteCloud: boolean;
  onUpdateWorkspace: (updater: (prev: CivoraWorkspaceData) => CivoraWorkspaceData) => void;
  onSwitchToStudent: () => void;
  onLogout: () => void;
  onNotify: (message: string) => void;
}

const NAV_ITEMS: { id: TeacherTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'classes', label: 'Quản lý lớp học', icon: Users },
  { id: 'realms', label: 'Bản đồ & Vùng đất', icon: MapIcon },
  { id: 'lessons', label: 'Quản lý bài học', icon: BookOpen },
  { id: 'questions', label: 'Ngân hàng câu hỏi', icon: HelpCircle },
  { id: 'assignments', label: 'Tạo đề & Giao bài', icon: ClipboardCheck },
  { id: 'results', label: 'Theo dõi kết quả', icon: BarChart3 },
];

export const TeacherPortalView: React.FC<TeacherPortalViewProps> = ({
  workspace,
  allSubmissions,
  teacherName,
  isCloudSynced,
  canWriteCloud,
  onUpdateWorkspace,
  onSwitchToStudent,
  onLogout,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<TeacherTab>('dashboard');
  const [selectedClassId, setSelectedClassId] = useState<string>(workspace.classes[0]?.id || '');

  // Class form state
  const [newClassName, setNewClassName] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState(teacherName || 'Cô Trần Minh Anh');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');

  // Realm edit state
  const [editingRealmId, setEditingRealmId] = useState<string | null>(null);
  const [realmDraft, setRealmDraft] = useState<Realm | null>(null);

  // Lesson edit state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonDraft, setLessonDraft] = useState<LessonContent | null>(null);

  // Results filter
  const [resultsClassId, setResultsClassId] = useState<string>('all');

  const sortedRealms = useMemo(
    () => [...workspace.realms].sort((a, b) => a.order - b.order),
    [workspace.realms]
  );

  const allStudents = useMemo(
    () =>
      workspace.classes.flatMap((c) =>
        c.students.map((s) => ({ ...s, classId: c.id, className: c.name }))
      ),
    [workspace.classes]
  );

  const dashboardStats = useMemo(() => {
    const totalStudents = allStudents.length;
    const totalClasses = workspace.classes.length;
    const totalAssignments = workspace.assignments.length;
    const avgScore =
      totalStudents > 0
        ? Number((allStudents.reduce((sum, s) => sum + s.avgScore, 0) / totalStudents).toFixed(1))
        : 0;
    const totalRealmSlots = Math.max(1, totalStudents * Math.max(1, workspace.realms.length));
    const completedSlots = allStudents.reduce((sum, s) => sum + s.completedRealmIds.length, 0);
    const completionRate = Math.round((completedSlots / totalRealmSlots) * 100);
    const needSupport = allStudents.filter(
      (s) => s.status === 'Cần hỗ trợ' || s.avgScore < 6.8
    );

    const realmProgress = sortedRealms.map((realm) => {
      const doneCount = allStudents.filter((s) => s.completedRealmIds.includes(realm.id)).length;
      const pct = totalStudents > 0 ? Math.round((doneCount / totalStudents) * 100) : 0;
      return { realm, doneCount, pct };
    });

    return {
      totalStudents,
      totalClasses,
      totalAssignments,
      avgScore,
      completionRate,
      needSupport,
      realmProgress,
    };
  }, [allStudents, workspace.classes.length, workspace.assignments.length, workspace.realms.length, sortedRealms]);

  const activeClass = useMemo(
    () => workspace.classes.find((c) => c.id === selectedClassId) || workspace.classes[0],
    [workspace.classes, selectedClassId]
  );

  // Class handlers
  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const cleanName = newClassName.trim().toUpperCase();
    const randomCode = `CIVORA${cleanName.replace(/[^A-Z0-9]/g, '')}${Math.floor(10 + Math.random() * 89)}`;
    const created: CivoraClass = {
      id: `class-${Date.now()}`,
      name: cleanName,
      grade: 'Lớp 7',
      classCode: randomCode,
      teacherName: newClassTeacher.trim() || teacherName,
      students: [],
    };
    onUpdateWorkspace((prev) => ({ ...prev, classes: [...prev.classes, created] }));
    setSelectedClassId(created.id);
    setNewClassName('');
    onNotify(`Đã tạo lớp ${created.name} với mã tham gia ${created.classCode}.`);
  };

  const handleRegenerateClassCode = (classId: string) => {
    const cls = workspace.classes.find((c) => c.id === classId);
    if (!cls) return;
    const nextCode = `CIVORA${cls.name.replace(/[^A-Z0-9]/gi, '').toUpperCase()}${Math.floor(100 + Math.random() * 899)}`;
    onUpdateWorkspace((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, classCode: nextCode } : c)),
    }));
    onNotify(`Đã tạo mã lớp mới: ${nextCode}`);
  };

  const handleDeleteClass = (classId: string) => {
    if (workspace.classes.length <= 1) {
      onNotify('Cần giữ lại ít nhất 1 lớp học trong hệ thống.');
      return;
    }
    onUpdateWorkspace((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== classId),
    }));
    onNotify('Đã xóa lớp học.');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass || !newStudentName.trim()) return;
    const student: ClassroomStudent = {
      id: `stu-${Date.now()}`,
      studentCode:
        newStudentCode.trim().toUpperCase() ||
        `${activeClass.name}-${String(activeClass.students.length + 1).padStart(2, '0')}`,
      fullName: newStudentName.trim(),
      email: newStudentEmail.trim() || `hs${Date.now().toString().slice(-4)}@civora.edu.vn`,
      avatarId: 'explorer-default',
      xp: 0,
      weeklyXp: 0,
      coins: 50,
      completedMissionsCount: 0,
      unlockedRealmIds: [sortedRealms[0]?.id || 'realm-1-respect'],
      completedRealmIds: [],
      avgScore: 0,
      status: 'Ổn định',
    };
    onUpdateWorkspace((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === activeClass.id ? { ...c, students: [...c.students, student] } : c
      ),
    }));
    setNewStudentName('');
    setNewStudentCode('');
    setNewStudentEmail('');
    onNotify(`Đã thêm học sinh ${student.fullName} vào lớp ${activeClass.name}.`);
  };

  const handleImportRosterCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeClass) return;
    const text = await file.text();
    const lines = text
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const startIdx =
      lines[0]?.toLowerCase().includes('họ tên') || lines[0]?.toLowerCase().includes('name')
        ? 1
        : 0;
    const added: ClassroomStudent[] = [];
    for (let i = startIdx; i < lines.length; i += 1) {
      const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
      if (!cols[0] && !cols[1]) continue;
      const code = cols[1] ? cols[0] : `${activeClass.name}-${activeClass.students.length + added.length + 1}`;
      const fullName = cols[1] || cols[0];
      const email = cols[2] || `hs.${code.toLowerCase()}@civora.edu.vn`;
      added.push({
        id: `stu-csv-${Date.now()}-${i}`,
        studentCode: code,
        fullName,
        email,
        avatarId: 'explorer-default',
        xp: 0,
        weeklyXp: 0,
        coins: 50,
        completedMissionsCount: 0,
        unlockedRealmIds: [sortedRealms[0]?.id || 'realm-1-respect'],
        completedRealmIds: [],
        avgScore: 0,
        status: 'Ổn định',
      });
    }
    if (added.length > 0) {
      onUpdateWorkspace((prev) => ({
        ...prev,
        classes: prev.classes.map((c) =>
          c.id === activeClass.id ? { ...c, students: [...c.students, ...added] } : c
        ),
      }));
      onNotify(`Đã nhập ${added.length} học sinh từ tệp Excel/CSV vào lớp ${activeClass.name}.`);
    } else {
      onNotify('Không tìm thấy dữ liệu học sinh hợp lệ trong tệp.');
    }
    e.target.value = '';
  };

  const handleDownloadRosterSample = () => {
    const csv = `MaHS,HoTen,Email\n7A1-07,Đặng Thảo Vy,vy.dt@civora.edu.vn\n7A1-08,Bùi Quốc Huy,huy.bq@civora.edu.vn`;
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mau_danh_sach_hoc_sinh_civora.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Realm handlers
  const handleMoveRealm = (realmId: string, direction: -1 | 1) => {
    const idx = sortedRealms.findIndex((r) => r.id === realmId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sortedRealms.length) return;
    const copy = [...sortedRealms];
    [copy[idx], copy[targetIdx]] = [copy[targetIdx], copy[idx]];
    const reordered = copy.map((r, i) => ({
      ...r,
      order: i + 1,
      requiredPrevRealmId: i === 0 ? undefined : copy[i - 1].id,
    }));
    onUpdateWorkspace((prev) => ({ ...prev, realms: reordered }));
    onNotify('Đã cập nhật thứ tự các vùng đất trên bản đồ CIVORA.');
  };

  const handleAddRealm = () => {
    const nextOrder = sortedRealms.length + 1;
    const prevRealm = sortedRealms[sortedRealms.length - 1];
    const created: Realm = {
      id: `realm-custom-${Date.now()}`,
      order: nextOrder,
      name: `VÙNG ĐẤT MỚI ${nextOrder}`,
      topic: 'Chủ đề GDCD 7 mở rộng',
      subtitle: 'Hành trình khám phá mới',
      description: 'Mô tả kiến thức và nhiệm vụ của vùng đất mới do giáo viên biên soạn.',
      imageUrl: sortedRealms[0]?.imageUrl || '',
      mapX: Math.min(88, 18 + ((nextOrder * 11) % 68)),
      mapY: Math.min(78, 25 + ((nextOrder * 17) % 50)),
      landmarkType: 'island',
      isLocked: true,
      unlockConditionText: prevRealm
        ? `Hoàn thành Cổng chinh phục tại ${prevRealm.name}`
        : 'Mở khóa mặc định',
      requiredPrevRealmId: prevRealm?.id,
      rewardCoins: 80,
      rewardXp: 120,
      badgeId: 'badge-responsibility',
      gatePassPercent: 70,
      practicalMission: {
        id: `pm-${Date.now()}`,
        title: 'Nhiệm vụ thực tế vùng đất mới',
        scenario: 'Hãy lựa chọn cách ứng xử phù hợp nhất với chuẩn mực công dân lớp 7.',
        realLifeTask: 'Thực hành một hành động tích cực trong tuần này và chia sẻ lại.',
        reflectionPrompt: 'Em học được điều gì sau khi thực hiện nhiệm vụ này?',
        choices: [
          {
            id: 'c1',
            label: 'Chủ động thực hiện có trách nhiệm và tôn trọng mọi người',
            isOptimal: true,
            feedback: 'Rất tốt! Em đã thể hiện đúng tinh thần công dân CIVORA.',
          },
          {
            id: 'c2',
            label: 'Đợi người khác nhắc nhở mới làm',
            isOptimal: false,
            feedback: 'Hãy rèn luyện sự chủ động và tự giác hơn nhé.',
          },
        ],
        rewardCoins: 35,
        rewardXp: 45,
      },
    };
    onUpdateWorkspace((prev) => ({ ...prev, realms: [...prev.realms, created] }));
    setEditingRealmId(created.id);
    setRealmDraft(created);
    onNotify('Đã thêm vùng đất mới trên bản đồ.');
  };

  const handleSaveRealmDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!realmDraft) return;
    onUpdateWorkspace((prev) => ({
      ...prev,
      realms: prev.realms.map((r) => (r.id === realmDraft.id ? realmDraft : r)),
    }));
    setEditingRealmId(null);
    setRealmDraft(null);
    onNotify(`Đã lưu cấu hình vùng đất "${realmDraft.name}".`);
  };

  // Lesson handlers
  const handleCreateLesson = () => {
    const firstRealm = sortedRealms[0];
    if (!firstRealm) return;
    const created: LessonContent = {
      id: `lesson-custom-${Date.now()}`,
      realmId: firstRealm.id,
      title: 'Bài học GDCD 7 mới',
      topic: firstRealm.topic,
      summary: 'Tóm tắt nội dung cốt lõi của bài học.',
      keyPoints: ['Ý trọng tâm 1', 'Ý trọng tâm 2'],
      imageUrl: firstRealm.imageUrl,
      videoUrl: '',
      videoTitle: '',
      situations: [
        {
          id: `sit-${Date.now()}`,
          title: 'Tình huống thực tế',
          story: 'Mô tả tình huống gần gũi trong học đường.',
          lessonTakeaway: 'Bài học rút ra cho học sinh lớp 7.',
        },
      ],
    };
    onUpdateWorkspace((prev) => ({ ...prev, lessons: [...prev.lessons, created] }));
    setEditingLessonId(created.id);
    setLessonDraft(created);
    onNotify('Đã tạo bài học mới. Hãy cập nhật nội dung chi tiết.');
  };

  const handleSaveLessonDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonDraft) return;
    onUpdateWorkspace((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) => (l.id === lessonDraft.id ? lessonDraft : l)),
    }));
    setEditingLessonId(null);
    setLessonDraft(null);
    onNotify(`Đã lưu bài học "${lessonDraft.title}".`);
  };

  // Export Excel/CSV Report
  const handleExportResultsCsv = () => {
    const filteredStudents =
      resultsClassId === 'all'
        ? allStudents
        : allStudents.filter((s) => s.classId === resultsClassId);

    const header = [
      'Lớp',
      'Mã HS',
      'Họ và tên',
      'XP',
      'Xu',
      'Vùng đất hoàn thành',
      'Số nhiệm vụ',
      'Điểm TB (/10)',
      'Đánh giá',
    ];
    const rows = filteredStudents.map((s) => [
      s.className,
      s.studentCode,
      `"${s.fullName.replace(/"/g, '""')}"`,
      String(s.xp),
      String(s.coins),
      `${s.completedRealmIds.length}/${workspace.realms.length}`,
      String(s.completedMissionsCount),
      s.avgScore.toFixed(1),
      s.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao_cao_ket_qua_civora_gdcd7_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Đã xuất báo cáo kết quả học tập ra tệp Excel (.CSV).');
  };

  const filteredResultStudents = useMemo(
    () =>
      resultsClassId === 'all'
        ? allStudents
        : allStudents.filter((s) => s.classId === resultsClassId),
    [allStudents, resultsClassId]
  );

  const filteredSubmissions = useMemo(
    () =>
      resultsClassId === 'all'
        ? allSubmissions
        : allSubmissions.filter((sub) => sub.classId === resultsClassId),
    [allSubmissions, resultsClassId]
  );

  return (
    <div className="min-h-screen bg-[#F5F7F5] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-emerald-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-emerald-900">CIVORA</span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                  Phân hệ Giáo viên
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {teacherName} •{' '}
                {canWriteCloud && isCloudSynced
                  ? 'Đồng bộ Firebase Cloud trực tuyến'
                  : 'Chế độ lưu cục bộ (chỉ Admin mới ghi Cloud chung)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToStudent}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-100"
            >
              <MapIcon className="h-4 w-4" />
              Xem góc nhìn Học sinh
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Thoát
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3">
          <nav className="sticky top-20 space-y-1.5 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-2xl px-3.5 py-2.5 text-left text-sm font-bold transition ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 lg:col-span-9">
          {/* 5.1 DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold text-slate-500">Tổng học sinh</p>
                  <p className="mt-1 text-2xl font-black tabular-nums text-slate-900">
                    {dashboardStats.totalStudents}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold text-slate-500">Tổng số lớp</p>
                  <p className="mt-1 text-2xl font-black tabular-nums text-emerald-700">
                    {dashboardStats.totalClasses}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold text-slate-500">Nhiệm vụ đã giao</p>
                  <p className="mt-1 text-2xl font-black tabular-nums text-teal-700">
                    {dashboardStats.totalAssignments}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold text-slate-500">Tỉ lệ hoàn thành</p>
                  <p className="mt-1 text-2xl font-black tabular-nums text-emerald-700">
                    {dashboardStats.completionRate}%
                  </p>
                </div>
                <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:col-span-1">
                  <p className="text-xs font-bold text-slate-500">Điểm trung bình</p>
                  <p className="mt-1 text-2xl font-black tabular-nums text-amber-600">
                    {dashboardStats.avgScore}
                  </p>
                </div>
              </div>

              {/* Progress Chart across 7 Realms */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Biểu đồ tiến độ chinh phục các vùng đất GDCD 7
                    </h2>
                    <p className="text-xs text-slate-500">
                      Tỉ lệ học sinh toàn khối đã vượt qua Cổng chinh phục từng vùng đất
                    </p>
                  </div>
                </div>
                <div className="mt-5 space-y-3.5">
                  {dashboardStats.realmProgress.map(({ realm, doneCount, pct }) => (
                    <div key={realm.id}>
                      <div className="mb-1 flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-800">
                          {realm.order}. {realm.name}{' '}
                          <span className="font-normal text-slate-500">— {realm.topic}</span>
                        </span>
                        <span className="tabular-nums text-emerald-700">
                          {doneCount}/{dashboardStats.totalStudents} HS ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Students needing support */}
              <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Danh sách học sinh cần hỗ trợ ({dashboardStats.needSupport.length})
                  </h2>
                </div>
                {dashboardStats.needSupport.length === 0 ? (
                  <p className="mt-3 text-sm text-emerald-700">
                    Tuyệt vời! Tất cả học sinh đều đang có tiến độ tốt.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Học sinh</th>
                          <th className="py-2 pr-3">Lớp</th>
                          <th className="py-2 pr-3">Vùng đất xong</th>
                          <th className="py-2 pr-3">Điểm TB</th>
                          <th className="py-2">Đề xuất hỗ trợ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dashboardStats.needSupport.map((s) => (
                          <tr key={s.id}>
                            <td className="py-2.5 pr-3 font-bold text-slate-900">{s.fullName}</td>
                            <td className="py-2.5 pr-3 text-slate-600">{s.className}</td>
                            <td className="py-2.5 pr-3 tabular-nums text-slate-700">
                              {s.completedRealmIds.length}/{workspace.realms.length}
                            </td>
                            <td className="py-2.5 pr-3 font-extrabold tabular-nums text-rose-600">
                              {s.avgScore.toFixed(1)}
                            </td>
                            <td className="py-2.5 text-xs text-amber-800">
                              Giao thêm bài ôn tập mức Nhận biết & nhắc hoàn thành Cổng chinh phục
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5.2 CLASSES + LEADERBOARD TOGGLE + SHOP ITEM PRICES */}
          {activeTab === 'classes' && (
            <div className="space-y-6">
              {/* Create Class & Class Switcher */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-slate-900">Quản lý lớp học & Tài khoản học sinh</h2>
                <form onSubmit={handleCreateClass} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
                  <input
                    type="text"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="Tên lớp mới (VD: 7A3)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={newClassTeacher}
                    onChange={(e) => setNewClassTeacher(e.target.value)}
                    placeholder="Giáo viên phụ trách"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm md:col-span-2"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <Plus className="h-4 w-4" />
                    Tạo lớp mới
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap gap-2">
                  {workspace.classes.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedClassId(c.id)}
                      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-bold transition ${
                        activeClass?.id === c.id
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50'
                      }`}
                    >
                      <span>Lớp {c.name}</span>
                      <span className="text-xs opacity-80">({c.students.length} HS)</span>
                    </button>
                  ))}
                </div>
              </div>

              {activeClass && (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Lớp {activeClass.name} — {activeClass.teacherName}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Mã tham gia lớp:{' '}
                        <span className="font-mono font-extrabold text-emerald-700">
                          {activeClass.classCode}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRegenerateClassCode(activeClass.id)}
                        className="whitespace-nowrap rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Đổi mã lớp
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadRosterSample}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Mẫu CSV
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100">
                        <Upload className="h-3.5 w-3.5" />
                        Nhập từ Excel/CSV
                        <input
                          type="file"
                          accept=".csv,.txt"
                          onChange={handleImportRosterCsv}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDeleteClass(activeClass.id)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa lớp
                      </button>
                    </div>
                  </div>

                  {/* Add Student Form */}
                  <form onSubmit={handleAddStudent} className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-4">
                    <input
                      type="text"
                      value={newStudentCode}
                      onChange={(e) => setNewStudentCode(e.target.value)}
                      placeholder="Mã HS (VD: 7A1-07)"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      placeholder="Họ và tên học sinh"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="email"
                      value={newStudentEmail}
                      onChange={(e) => setNewStudentEmail(e.target.value)}
                      placeholder="Email tài khoản (tùy chọn)"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700"
                    >
                      <UserPlus className="h-4 w-4" />
                      Thêm học sinh
                    </button>
                  </form>

                  {/* Student Roster Table */}
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Mã HS</th>
                          <th className="py-2 pr-3">Họ và tên</th>
                          <th className="py-2 pr-3">XP / Xu</th>
                          <th className="py-2 pr-3">Điểm TB</th>
                          <th className="py-2 pr-3">Trạng thái</th>
                          <th className="py-2 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeClass.students.map((stu) => (
                          <tr key={stu.id}>
                            <td className="py-2.5 pr-3 font-mono text-xs font-bold text-slate-600">
                              {stu.studentCode}
                            </td>
                            <td className="py-2.5 pr-3">
                              <p className="font-bold text-slate-900">{stu.fullName}</p>
                              <p className="text-xs text-slate-500">{stu.email}</p>
                            </td>
                            <td className="py-2.5 pr-3 text-xs font-bold tabular-nums text-slate-700">
                              {stu.xp} XP • {stu.coins} Xu
                            </td>
                            <td className="py-2.5 pr-3 font-extrabold tabular-nums text-emerald-700">
                              {stu.avgScore.toFixed(1)}
                            </td>
                            <td className="py-2.5 pr-3">
                              <select
                                value={stu.status}
                                onChange={(e) => {
                                  const nextStatus = e.target.value as ClassroomStudent['status'];
                                  onUpdateWorkspace((prev) => ({
                                    ...prev,
                                    classes: prev.classes.map((c) =>
                                      c.id === activeClass.id
                                        ? {
                                            ...c,
                                            students: c.students.map((s) =>
                                              s.id === stu.id ? { ...s, status: nextStatus } : s
                                            ),
                                          }
                                        : c
                                    ),
                                  }));
                                }}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold"
                              >
                                <option value="Tốt">Tốt</option>
                                <option value="Ổn định">Ổn định</option>
                                <option value="Cần hỗ trợ">Cần hỗ trợ</option>
                              </select>
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateWorkspace((prev) => ({
                                    ...prev,
                                    classes: prev.classes.map((c) =>
                                      c.id === activeClass.id
                                        ? {
                                            ...c,
                                            students: c.students.filter((s) => s.id !== stu.id),
                                          }
                                        : c
                                    ),
                                  }));
                                  onNotify(`Đã xóa tài khoản ${stu.fullName} khỏi lớp.`);
                                }}
                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Gamification Settings: Leaderboard Toggle & Shop Prices */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-amber-500" />
                      <h3 className="text-base font-extrabold text-slate-900">Bảng xếp hạng học sinh</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateWorkspace((prev) => ({
                          ...prev,
                          leaderboardEnabled: !prev.leaderboardEnabled,
                        }));
                        onNotify(
                          workspace.leaderboardEnabled
                            ? 'Đã tắt Bảng xếp hạng bên phía học sinh.'
                            : 'Đã bật Bảng xếp hạng bên phía học sinh.'
                        );
                      }}
                      className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                        workspace.leaderboardEnabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {workspace.leaderboardEnabled ? 'Đang BẬT' : 'Đang TẮT'}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    Giáo viên có thể bật hoặc ẩn Bảng xếp hạng toàn lớp / theo tuần bất cứ lúc nào để phù hợp nhịp độ lớp học.
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-5 w-5 text-emerald-600" />
                    <h3 className="text-base font-extrabold text-slate-900">Thiết lập giá vật phẩm Cửa hàng</h3>
                  </div>
                  <div className="mt-3 max-h-48 space-y-2 overflow-y-auto pr-1">
                    {workspace.shopItems.map((item: ShopItem) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-800">{item.name}</p>
                          <p className="text-[11px] text-slate-500">{item.category}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            max={5000}
                            step={10}
                            value={item.priceCoins}
                            onChange={(e) => {
                              const nextPrice = Math.max(0, Number(e.target.value) || 0);
                              onUpdateWorkspace((prev) => ({
                                ...prev,
                                shopItems: prev.shopItems.map((si) =>
                                  si.id === item.id ? { ...si, priceCoins: nextPrice } : si
                                ),
                              }));
                            }}
                            className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-right font-bold tabular-nums"
                          />
                          <span className="font-bold text-amber-700">Xu</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5.3 REALMS & MAP MANAGER */}
          {activeTab === 'realms' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Quản lý bản đồ & Các vùng đất CIVORA</h2>
                  <p className="text-xs text-slate-600">
                    Thêm vùng đất, sửa tên/hình ảnh/tọa độ, sắp xếp thứ tự hành trình hoặc khóa/mở thủ công.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddRealm}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                  Thêm vùng đất
                </button>
              </div>

              {editingRealmId && realmDraft && (
                <form
                  onSubmit={handleSaveRealmDraft}
                  className="rounded-3xl border-2 border-emerald-400 bg-[#FAF8F2] p-5 shadow-md"
                >
                  <h3 className="text-base font-extrabold text-slate-900">
                    Chỉnh sửa: {realmDraft.name}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">Tên vùng đất</label>
                      <input
                        type="text"
                        value={realmDraft.name}
                        onChange={(e) => setRealmDraft({ ...realmDraft, name: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">Chủ đề GDCD 7</label>
                      <input
                        type="text"
                        value={realmDraft.topic}
                        onChange={(e) => setRealmDraft({ ...realmDraft, topic: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-600">Mô tả hành trình</label>
                      <textarea
                        rows={2}
                        value={realmDraft.description}
                        onChange={(e) =>
                          setRealmDraft({ ...realmDraft, description: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">URL hình minh họa</label>
                      <input
                        type="text"
                        value={realmDraft.imageUrl}
                        onChange={(e) => setRealmDraft({ ...realmDraft, imageUrl: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">Điều kiện mở khóa</label>
                      <input
                        type="text"
                        value={realmDraft.unlockConditionText}
                        onChange={(e) =>
                          setRealmDraft({ ...realmDraft, unlockConditionText: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-600">Tọa độ X (%)</label>
                        <input
                          type="number"
                          min={8}
                          max={92}
                          value={realmDraft.mapX}
                          onChange={(e) =>
                            setRealmDraft({ ...realmDraft, mapX: Number(e.target.value) })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-600">Tọa độ Y (%)</label>
                        <input
                          type="number"
                          min={12}
                          max={88}
                          value={realmDraft.mapY}
                          onChange={(e) =>
                            setRealmDraft({ ...realmDraft, mapY: Number(e.target.value) })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-600">Thưởng Xu</label>
                        <input
                          type="number"
                          min={10}
                          max={500}
                          value={realmDraft.rewardCoins}
                          onChange={(e) =>
                            setRealmDraft({ ...realmDraft, rewardCoins: Number(e.target.value) })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-600">Thưởng XP</label>
                        <input
                          type="number"
                          min={10}
                          max={500}
                          value={realmDraft.rewardXp}
                          onChange={(e) =>
                            setRealmDraft({ ...realmDraft, rewardXp: Number(e.target.value) })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRealmId(null);
                        setRealmDraft(null);
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      Lưu vùng đất
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {sortedRealms.map((realm, idx) => (
                  <div
                    key={realm.id}
                    className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <img
                      src={realm.imageUrl}
                      alt={realm.name}
                      className="h-16 w-24 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black tabular-nums text-emerald-700">
                          #{realm.order}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900">{realm.name}</h3>
                        <span className="text-xs font-semibold text-teal-700">— {realm.topic}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">{realm.description}</p>
                      <p className="mt-1 text-[11px] font-semibold text-slate-500">
                        Tọa độ ({realm.mapX}%, {realm.mapY}%) • Thưởng +{realm.rewardCoins} Xu / +{realm.rewardXp} XP • Điều kiện: {realm.unlockConditionText}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveRealm(realm.id, -1)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                        title="Đưa lên trước"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedRealms.length - 1}
                        onClick={() => handleMoveRealm(realm.id, 1)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                        title="Đưa xuống sau"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateWorkspace((prev) => ({
                            ...prev,
                            realms: prev.realms.map((r) =>
                              r.id === realm.id ? { ...r, isLocked: !r.isLocked } : r
                            ),
                          }));
                          onNotify(
                            realm.isLocked
                              ? `Đã mở khóa sẵn "${realm.name}" cho toàn bộ học sinh.`
                              : `Đã khóa "${realm.name}" (học sinh cần vượt cổng trước).`
                          );
                        }}
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold ${
                          realm.isLocked
                            ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                            : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                        }`}
                      >
                        {realm.isLocked ? (
                          <>
                            <Lock className="h-3.5 w-3.5" /> Đang khóa
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5" /> Đang mở
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRealmId(realm.id);
                          setRealmDraft({ ...realm });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Sửa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5.4 LESSON MANAGER */}
          {activeTab === 'lessons' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Quản lý bài học GDCD 7</h2>
                  <p className="text-xs text-slate-600">
                    Biên tập nội dung, ý trọng tâm, hình ảnh minh họa, liên kết video và gắn bài học vào từng vùng đất.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCreateLesson}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                  Tạo bài học
                </button>
              </div>

              {editingLessonId && lessonDraft && (
                <form
                  onSubmit={handleSaveLessonDraft}
                  className="rounded-3xl border-2 border-emerald-400 bg-[#FAF8F2] p-5 shadow-md"
                >
                  <h3 className="text-base font-extrabold text-slate-900">Biên tập bài học</h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">Tên bài học</label>
                      <input
                        type="text"
                        value={lessonDraft.title}
                        onChange={(e) => setLessonDraft({ ...lessonDraft, title: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">Gắn vào vùng đất</label>
                      <select
                        value={lessonDraft.realmId}
                        onChange={(e) =>
                          setLessonDraft({ ...lessonDraft, realmId: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {sortedRealms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.order}. {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-600">Tóm tắt bài học</label>
                      <textarea
                        rows={2}
                        value={lessonDraft.summary}
                        onChange={(e) =>
                          setLessonDraft({ ...lessonDraft, summary: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-600">
                        Kiến thức trọng tâm (mỗi dòng 1 ý)
                      </label>
                      <textarea
                        rows={3}
                        value={lessonDraft.keyPoints.join('\n')}
                        onChange={(e) =>
                          setLessonDraft({
                            ...lessonDraft,
                            keyPoints: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">URL hình minh họa</label>
                      <input
                        type="text"
                        value={lessonDraft.imageUrl || ''}
                        onChange={(e) =>
                          setLessonDraft({ ...lessonDraft, imageUrl: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-600">
                        URL video bài giảng (YouTube / MP4)
                      </label>
                      <input
                        type="text"
                        value={lessonDraft.videoUrl || ''}
                        onChange={(e) =>
                          setLessonDraft({ ...lessonDraft, videoUrl: e.target.value })
                        }
                        placeholder="https://www.youtube.com/embed/..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLessonId(null);
                        setLessonDraft(null);
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      Lưu bài học
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {workspace.lessons.map((lesson) => {
                  const realm = workspace.realms.find((r) => r.id === lesson.realmId);
                  const qCount = workspace.questions.filter((q) => q.lessonId === lesson.id).length;
                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">{lesson.title}</h3>
                          <span className="text-xs font-bold text-emerald-700">
                            • {realm?.name || 'Chưa gắn vùng đất'}
                          </span>
                          <span className="text-xs text-slate-500">• {qCount} câu hỏi</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{lesson.summary}</p>
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          {lesson.keyPoints.length} ý trọng tâm • {lesson.situations.length} tình huống thực tế
                          {lesson.videoUrl ? ' • Có video minh họa' : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLessonId(lesson.id);
                            setLessonDraft({ ...lesson });
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (workspace.lessons.length <= 1) {
                              onNotify('Cần giữ lại ít nhất 1 bài học.');
                              return;
                            }
                            onUpdateWorkspace((prev) => ({
                              ...prev,
                              lessons: prev.lessons.filter((l) => l.id !== lesson.id),
                            }));
                            onNotify('Đã xóa bài học.');
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Xóa
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5.5 QUESTION BANK */}
          {activeTab === 'questions' && (
            <TeacherQuestionBankPanel
              realms={workspace.realms}
              lessons={workspace.lessons}
              questions={workspace.questions}
              onSaveQuestion={(q: Question) => {
                onUpdateWorkspace((prev) => {
                  const exists = prev.questions.some((item) => item.id === q.id);
                  return {
                    ...prev,
                    questions: exists
                      ? prev.questions.map((item) => (item.id === q.id ? q : item))
                      : [q, ...prev.questions],
                  };
                });
              }}
              onDeleteQuestion={(qId: string) => {
                onUpdateWorkspace((prev) => ({
                  ...prev,
                  questions: prev.questions.filter((q) => q.id !== qId),
                }));
              }}
              onBulkImportQuestions={(newQuestions: Question[]) => {
                onUpdateWorkspace((prev) => ({
                  ...prev,
                  questions: [...newQuestions, ...prev.questions],
                }));
              }}
              onNotify={onNotify}
            />
          )}

          {/* 5.6 CREATE ASSIGNMENT & SELECT TAUGHT LESSONS */}
          {activeTab === 'assignments' && (
            <TeacherAssignmentBuilder
              realms={workspace.realms}
              lessons={workspace.lessons}
              questions={workspace.questions}
              classes={workspace.classes}
              assignments={workspace.assignments}
              onCreateAssignment={(a: Assignment) => {
                onUpdateWorkspace((prev) => ({
                  ...prev,
                  assignments: [a, ...prev.assignments],
                }));
              }}
              onDeleteAssignment={(aId: string) => {
                onUpdateWorkspace((prev) => ({
                  ...prev,
                  assignments: prev.assignments.filter((a) => a.id !== aId),
                }));
              }}
              onNotify={onNotify}
            />
          )}

          {/* 5.7 RESULTS & EXCEL EXPORT */}
          {activeTab === 'results' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Theo dõi kết quả & Báo cáo học tập
                  </h2>
                  <p className="text-xs text-slate-600">
                    Thống kê số câu đúng/sai, thời gian làm bài, tiến độ từng vùng đất và xuất Excel.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={resultsClassId}
                    onChange={(e) => setResultsClassId(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold"
                  >
                    <option value="all">Tất cả các lớp</option>
                    {workspace.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        Lớp {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleExportResultsCsv}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Xuất báo cáo Excel (.CSV)
                  </button>
                </div>
              </div>

              {/* Per-Student Matrix */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-700">
                  Bảng tổng hợp tiến độ theo học sinh ({filteredResultStudents.length} HS)
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-2 pr-3">Học sinh</th>
                        <th className="py-2 pr-3">Lớp</th>
                        <th className="py-2 pr-3">Vùng đất hoàn thành</th>
                        <th className="py-2 pr-3">Nhiệm vụ</th>
                        <th className="py-2 pr-3">Tổng XP</th>
                        <th className="py-2 pr-3">Điểm TB</th>
                        <th className="py-2">Đánh giá</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredResultStudents.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 pr-3">
                            <p className="font-bold text-slate-900">{s.fullName}</p>
                            <p className="font-mono text-[11px] text-slate-500">{s.studentCode}</p>
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600">{s.className}</td>
                          <td className="py-2.5 pr-3 font-bold tabular-nums text-emerald-700">
                            {s.completedRealmIds.length}/{workspace.realms.length}
                          </td>
                          <td className="py-2.5 pr-3 tabular-nums text-slate-700">
                            {s.completedMissionsCount}
                          </td>
                          <td className="py-2.5 pr-3 font-bold tabular-nums text-teal-700">
                            {s.xp} XP
                          </td>
                          <td className="py-2.5 pr-3 font-extrabold tabular-nums text-slate-900">
                            {s.avgScore.toFixed(1)}
                          </td>
                          <td className="py-2.5 text-xs font-bold">
                            <span
                              className={
                                s.status === 'Tốt'
                                  ? 'text-emerald-700'
                                  : s.status === 'Cần hỗ trợ'
                                    ? 'text-rose-600'
                                    : 'text-amber-700'
                              }
                            >
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Detailed Quiz Submissions Log */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-700">
                  Lịch sử nộp bài chi tiết ({filteredSubmissions.length} lượt)
                </h3>
                {filteredSubmissions.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Chưa có lượt nộp bài trực tiếp nào trong phiên này. Học sinh làm bài ở Phân hệ Học sinh sẽ hiển thị ngay tại đây.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Học sinh</th>
                          <th className="py-2 pr-3">Bài kiểm tra / Nhiệm vụ</th>
                          <th className="py-2 pr-3">Đúng / Sai</th>
                          <th className="py-2 pr-3">Điểm (/10)</th>
                          <th className="py-2 pr-3">Thời gian</th>
                          <th className="py-2">Thời điểm nộp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSubmissions.map((sub) => {
                          const wrong = Math.max(0, sub.totalQuestions - sub.correctCount);
                          const mins = Math.floor(sub.durationSeconds / 60);
                          const secs = sub.durationSeconds % 60;
                          return (
                            <tr key={sub.id}>
                              <td className="py-2.5 pr-3 font-bold text-slate-900">
                                {sub.studentName}
                              </td>
                              <td className="py-2.5 pr-3 font-semibold text-slate-700">
                                {sub.sourceTitle}
                              </td>
                              <td className="py-2.5 pr-3 tabular-nums">
                                <span className="font-bold text-emerald-700">
                                  {sub.correctCount} đúng
                                </span>{' '}
                                /{' '}
                                <span className="font-bold text-rose-600">{wrong} sai</span>
                              </td>
                              <td className="py-2.5 pr-3 font-black tabular-nums text-slate-900">
                                {sub.score10.toFixed(1)}
                              </td>
                              <td className="py-2.5 pr-3 tabular-nums text-slate-600">
                                {mins}p {secs}s
                              </td>
                              <td className="py-2.5 text-slate-500">{sub.submittedAt}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
