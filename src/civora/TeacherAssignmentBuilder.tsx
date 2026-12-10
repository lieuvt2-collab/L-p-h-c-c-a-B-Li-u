import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Coins,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Assignment,
  CivoraClass,
  CognitiveLevel,
  LessonContent,
  Question,
  QuestionType,
  Realm,
} from './types';

interface TeacherAssignmentBuilderProps {
  realms: Realm[];
  lessons: LessonContent[];
  questions: Question[];
  classes: CivoraClass[];
  assignments: Assignment[];
  onCreateAssignment: (assignment: Assignment) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  onNotify: (message: string) => void;
}

const COGNITIVE_LEVELS: CognitiveLevel[] = [
  'Nhận biết',
  'Thông hiểu',
  'Vận dụng',
  'Vận dụng cao',
];

const QUESTION_TYPE_OPTIONS: { value: QuestionType; label: string }[] = [
  { value: 'mcq', label: 'Trắc nghiệm 4 chọn 1' },
  { value: 'true-false', label: 'Đúng / Sai' },
  { value: 'multi-select', label: 'Chọn nhiều đáp án' },
  { value: 'matching', label: 'Ghép nối' },
  { value: 'fill-blank', label: 'Điền từ' },
  { value: 'scenario', label: 'Tình huống' },
];

export const TeacherAssignmentBuilder: React.FC<TeacherAssignmentBuilderProps> = ({
  realms,
  lessons,
  questions,
  classes,
  assignments,
  onCreateAssignment,
  onDeleteAssignment,
  onNotify,
}) => {
  const [title, setTitle] = useState('Nhiệm vụ ôn tập GDCD 7 — Các bài đã dạy');
  const [classId, setClassId] = useState<string>(classes[0]?.id || '');
  const [taughtLessonIds, setTaughtLessonIds] = useState<string[]>(
    lessons.slice(0, 2).map((l) => l.id)
  );
  const [selectionMode, setSelectionMode] = useState<'auto' | 'manual'>('auto');
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [selectedLevels, setSelectedLevels] = useState<CognitiveLevel[]>([...COGNITIVE_LEVELS]);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(
    QUESTION_TYPE_OPTIONS.map((t) => t.value)
  );
  const [manualQuestionIds, setManualQuestionIds] = useState<string[]>([]);

  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(15);
  const [maxAttempts, setMaxAttempts] = useState<number>(2);
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date(Date.now() + 7 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [rewardCoins, setRewardCoins] = useState<number>(70);
  const [rewardXp, setRewardXp] = useState<number>(100);
  const [showInstantFeedback, setShowInstantFeedback] = useState<boolean>(true);
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(true);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);

  const realmById = useMemo(() => {
    const map = new Map<string, Realm>();
    realms.forEach((r) => map.set(r.id, r));
    return map;
  }, [realms]);

  const lessonById = useMemo(() => {
    const map = new Map<string, LessonContent>();
    lessons.forEach((l) => map.set(l.id, l));
    return map;
  }, [lessons]);

  const classById = useMemo(() => {
    const map = new Map<string, CivoraClass>();
    classes.forEach((c) => map.set(c.id, c));
    return map;
  }, [classes]);

  const questionCountByLesson = useMemo(() => {
    const counts = new Map<string, number>();
    questions.forEach((q) => {
      counts.set(q.lessonId, (counts.get(q.lessonId) || 0) + 1);
    });
    return counts;
  }, [questions]);

  // STRICT FILTERING: Only questions belonging to checked taughtLessonIds enter the pool.
  const taughtPool = useMemo(() => {
    const allowedSet = new Set(taughtLessonIds);
    return questions.filter((q) => allowedSet.has(q.lessonId));
  }, [questions, taughtLessonIds]);

  const autoEligiblePool = useMemo(() => {
    return taughtPool.filter(
      (q) =>
        selectedLevels.includes(q.cognitiveLevel) &&
        selectedTypes.includes(q.type)
    );
  }, [taughtPool, selectedLevels, selectedTypes]);

  const toggleLesson = (lessonId: string) => {
    setTaughtLessonIds((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      // Prune manual selections that no longer belong to checked taught lessons
      const allowedSet = new Set(next);
      setManualQuestionIds((mPrev) =>
        mPrev.filter((qid) => {
          const found = questions.find((q) => q.id === qid);
          return found ? allowedSet.has(found.lessonId) : false;
        })
      );
      return next;
    });
  };

  const toggleLevel = (lvl: CognitiveLevel) => {
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((l) => l !== lvl) : [...prev, lvl]
    );
  };

  const toggleType = (t: QuestionType) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const handlePublishAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('Vui lòng nhập tên đề / nhiệm vụ.');
      return;
    }
    if (!classId) {
      onNotify('Vui lòng chọn lớp học được giao nhiệm vụ.');
      return;
    }
    if (taughtLessonIds.length === 0) {
      onNotify('Vui lòng tích chọn ít nhất 1 bài học đã dạy.');
      return;
    }

    let finalQuestionIds: string[] = [];
    if (selectionMode === 'auto') {
      if (autoEligiblePool.length === 0) {
        onNotify('Không có câu hỏi nào trong các bài đã dạy khớp mức độ và dạng câu hỏi đã chọn.');
        return;
      }
      const targetCount = Math.max(1, Math.min(questionCount, autoEligiblePool.length));
      // Balanced draw across selected taught lessons
      const poolCopy = [...autoEligiblePool];
      if (shuffleQuestions) {
        for (let i = poolCopy.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [poolCopy[i], poolCopy[j]] = [poolCopy[j], poolCopy[i]];
        }
      }
      finalQuestionIds = poolCopy.slice(0, targetCount).map((q) => q.id);
    } else {
      const allowedSet = new Set(taughtLessonIds);
      finalQuestionIds = manualQuestionIds.filter((qid) => {
        const q = questions.find((item) => item.id === qid);
        return q && allowedSet.has(q.lessonId);
      });
      if (finalQuestionIds.length === 0) {
        onNotify('Hãy chọn ít nhất 1 câu hỏi trong danh sách thuộc các bài đã dạy.');
        return;
      }
    }

    const newAssignment: Assignment = {
      id: `asgn-${Date.now()}`,
      title: title.trim(),
      classId,
      taughtLessonIds: [...taughtLessonIds],
      questionIds: finalQuestionIds,
      timeLimitMinutes: Math.max(3, Math.min(90, Number(timeLimitMinutes) || 15)),
      maxAttempts: Math.max(1, Math.min(10, Number(maxAttempts) || 2)),
      dueDate,
      rewardCoins: Math.max(10, Math.min(500, Number(rewardCoins) || 70)),
      rewardXp: Math.max(10, Math.min(500, Number(rewardXp) || 100)),
      showInstantFeedback,
      shuffleQuestions,
      shuffleOptions,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onCreateAssignment(newAssignment);
    onNotify(
      `Đã tạo đề "${newAssignment.title}" (${finalQuestionIds.length} câu, 100% từ ${taughtLessonIds.length} bài đã dạy) và giao cho lớp ${classById.get(classId)?.name || ''}.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Main Builder Form */}
      <form
        onSubmit={handlePublishAssignment}
        className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Tạo đề & Giao nhiệm vụ theo Bài Đã Dạy
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Hệ thống chỉ trích xuất câu hỏi từ các bài giáo viên đã tích chọn — cam kết không lẫn kiến thức chưa dạy.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-200">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Kho lọc hiện tại: <span className="tabular-nums">{taughtPool.length}</span> câu hợp lệ
          </div>
        </div>

        {/* Step 1: CHỌN BÀI ĐÃ DẠY */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-emerald-800">
              <BookOpenCheck className="h-4 w-4" />
              Bước 1: Chọn các bài GDCD 7 đã dạy
            </h3>
            <div className="flex items-center gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTaughtLessonIds(lessons.map((l) => l.id))}
                className="text-emerald-700 hover:underline"
              >
                Chọn tất cả
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => {
                  setTaughtLessonIds([]);
                  setManualQuestionIds([]);
                }}
                className="text-slate-500 hover:underline"
              >
                Bỏ chọn tất cả
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {lessons.map((lesson) => {
              const checked = taughtLessonIds.includes(lesson.id);
              const realm = realmById.get(lesson.realmId);
              const qCount = questionCountByLesson.get(lesson.id) || 0;
              return (
                <label
                  key={lesson.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                    checked
                      ? 'border-emerald-500 bg-emerald-50/70 shadow-sm'
                      : 'border-slate-200 bg-slate-50/60 hover:border-emerald-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleLesson(lesson.id)}
                    className="mt-0.5 h-4 w-4 accent-emerald-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-extrabold text-slate-900">
                        {lesson.title}
                      </span>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-emerald-700">
                        {qCount} câu
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {realm ? realm.name : lesson.topic}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Step 2: Chọn chế độ tạo đề */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-slate-800">
              <Sparkles className="h-4 w-4 text-amber-600" />
              Bước 2: Chọn câu hỏi từ {taughtLessonIds.length} bài đã dạy
            </h3>
            <div className="inline-flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
              <button
                type="button"
                onClick={() => setSelectionMode('auto')}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  selectionMode === 'auto'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tạo đề tự động
              </button>
              <button
                type="button"
                onClick={() => setSelectionMode('manual')}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  selectionMode === 'manual'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Chọn thủ công ({manualQuestionIds.length})
              </button>
            </div>
          </div>

          {selectionMode === 'auto' ? (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Số lượng câu hỏi (tối đa {autoEligiblePool.length})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, autoEligiblePool.length)}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold tabular-nums"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Mức độ nhận thức đưa vào đề
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COGNITIVE_LEVELS.map((lvl) => {
                      const active = selectedLevels.includes(lvl);
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => toggleLevel(lvl)}
                          className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Dạng câu hỏi cho phép
                </label>
                <div className="flex flex-wrap gap-2">
                  {QUESTION_TYPE_OPTIONS.map((opt) => {
                    const active = selectedTypes.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => toggleType(opt.value)}
                        className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs font-semibold text-emerald-800">
                Có <span className="font-extrabold tabular-nums">{autoEligiblePool.length}</span> câu hỏi sẵn sàng từ các bài đã chọn (đáp ứng đúng mức độ & dạng bài).
              </p>
            </div>
          ) : (
            <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
              {taughtPool.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Vui lòng chọn ít nhất 1 bài học đã dạy ở Bước 1 để xem danh sách câu hỏi.
                </p>
              ) : (
                taughtPool.map((q) => {
                  const picked = manualQuestionIds.includes(q.id);
                  return (
                    <label
                      key={q.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border bg-white p-3 text-xs transition ${
                        picked ? 'border-emerald-500 ring-1 ring-emerald-200' : 'border-slate-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={picked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setManualQuestionIds((prev) => [...prev, q.id]);
                          } else {
                            setManualQuestionIds((prev) => prev.filter((id) => id !== q.id));
                          }
                        }}
                        className="mt-0.5 h-4 w-4 accent-emerald-600"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900">{q.prompt}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {lessonById.get(q.lessonId)?.title} • {q.cognitiveLevel} • {q.type}
                        </p>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Step 3: Thông số giao nhiệm vụ */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700">Tên nhiệm vụ / đề kiểm tra</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Giao cho lớp</label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Lớp {c.name} ({c.students.length} HS)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Thời gian làm bài (phút)</label>
            <input
              type="number"
              min={3}
              max={90}
              value={timeLimitMinutes}
              onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Số lần làm tối đa</label>
            <input
              type="number"
              min={1}
              max={10}
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Hạn hoàn thành</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Thưởng Xu</label>
            <input
              type="number"
              min={10}
              max={500}
              value={rewardCoins}
              onChange={(e) => setRewardCoins(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Thưởng XP</label>
            <input
              type="number"
              min={10}
              max={500}
              value={rewardXp}
              onChange={(e) => setRewardXp(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div className="flex flex-col justify-center gap-1.5 text-xs font-semibold text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={showInstantFeedback}
                onChange={(e) => setShowInstantFeedback(e.target.checked)}
                className="accent-emerald-600"
              />
              Hiện giải thích ngay sau từng câu
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
                className="accent-emerald-600"
              />
              Trộn thứ tự câu hỏi
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={shuffleOptions}
                onChange={(e) => setShuffleOptions(e.target.checked)}
                className="accent-emerald-600"
              />
              Trộn phương án trả lời
            </label>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-slate-200 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Tạo đề & Giao nhiệm vụ cho lớp
          </button>
        </div>
      </form>

      {/* Active Assignments List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <ClipboardList className="h-5 w-5 text-emerald-700" />
            Danh sách nhiệm vụ đã giao ({assignments.length})
          </h3>
        </div>

        {assignments.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Chưa có nhiệm vụ nào được giao.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {assignments.map((a) => {
              const targetClass = classById.get(a.classId);
              const lessonNames = a.taughtLessonIds
                .map((lid) => lessonById.get(lid)?.title || lid)
                .join(' • ');
              return (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-extrabold text-slate-900">{a.title}</h4>
                      <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-800">
                        Lớp {targetClass?.name || a.classId}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-emerald-800">
                      Bài đã dạy: {lessonNames}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <ClipboardList className="h-3.5 w-3.5" />
                        {a.questionIds.length} câu hỏi
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {a.timeLimitMinutes} phút • Tối đa {a.maxAttempts} lượt
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold tabular-nums text-amber-700">
                        <Coins className="h-3.5 w-3.5" />+{a.rewardCoins} Xu • +{a.rewardXp} XP
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Shuffle className="h-3.5 w-3.5" />
                        Hạn: {a.dueDate}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAssignment(a.id);
                      onNotify('Đã xóa nhiệm vụ đã giao.');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Gỡ bài
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
