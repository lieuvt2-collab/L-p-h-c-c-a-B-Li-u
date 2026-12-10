import {
  ArrowLeft,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Coins,
  Compass,
  ExternalLink,
  Flag,
  Lock,
  Play,
  Send,
  Sparkles,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { BadgeGlyph } from './AvatarVisual';
import { CIVORA_BADGES } from './seedData';
import { LessonContent, Question, Realm, StudentProgressState } from './types';

type ZoneTab = 'knowledge' | 'practice' | 'practical' | 'gate';

interface RealmExplorerViewProps {
  realm: Realm;
  nextRealm?: Realm | null;
  lessons: LessonContent[];
  questions: Question[];
  student: StudentProgressState;
  onBackToMap: () => void;
  onCompleteLesson: (lessonId: string) => void;
  onStartPracticeQuiz: (realm: Realm, realmQuestions: Question[], questionCount?: number) => void;
  onSubmitPracticalMission: (realm: Realm, choiceId: string, reflection: string) => void;
  onStartGateExam: (realm: Realm, realmQuestions: Question[]) => void;
}

export function RealmExplorerView({
  realm,
  nextRealm,
  lessons,
  questions,
  student,
  onBackToMap,
  onCompleteLesson,
  onStartPracticeQuiz,
  onSubmitPracticalMission,
  onStartGateExam,
}: RealmExplorerViewProps) {
  const [activeZone, setActiveZone] = useState<ZoneTab>('knowledge');
  const [practiceCount, setPracticeCount] = useState<10 | 20 | 50>(10);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string>(() => {
    const existing = student.practicalSubmissions.find((p) => p.realmId === realm.id);
    return existing?.choiceId ?? '';
  });
  const [reflectionText, setReflectionText] = useState<string>(() => {
    const existing = student.practicalSubmissions.find((p) => p.realmId === realm.id);
    return existing?.reflection ?? '';
  });

  const realmLessons = lessons.filter((l) => l.realmId === realm.id);
  const realmQuestions = questions.filter((q) => q.realmId === realm.id);
  const badge = CIVORA_BADGES.find((b) => b.id === realm.badgeId);

  const knowledgeDone =
    realmLessons.length > 0 &&
    realmLessons.every((l) => student.completedLessonIds.includes(l.id));
  const practiceDone = student.completedPracticeRealmIds.includes(realm.id);
  const practicalDone = student.completedPracticalRealmIds.includes(realm.id);
  const gateDone = student.completedGateRealmIds.includes(realm.id);

  const gateReady = knowledgeDone || practiceDone || practicalDone;

  const pickedChoice = realm.practicalMission.choices.find(
    (c) => c.id === selectedChoiceId
  );

  const zoneTabs: { id: ZoneTab; label: string; short: string; done: boolean; icon: typeof BookOpen }[] = [
    { id: 'knowledge', label: '1. Khám phá kiến thức', short: 'Kiến thức', done: knowledgeDone, icon: BookOpen },
    { id: 'practice', label: '2. Thử thách trí tuệ', short: 'Trí tuệ', done: practiceDone, icon: Brain },
    { id: 'practical', label: '3. Nhiệm vụ thực tế', short: 'Thực tế', done: practicalDone, icon: Compass },
    { id: 'gate', label: '4. Cổng chinh phục', short: 'Cổng chinh phục', done: gateDone, icon: Flag },
  ];

  const handlePracticalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChoiceId || reflectionText.trim().length < 8) return;
    onSubmitPracticalMission(realm, selectedChoiceId, reflectionText.trim());
  };

  return (
    <div className="space-y-6">
      {/* Realm Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C6DFD4] bg-[#0F3D35] text-white shadow-[0_16px_36px_-18px_rgba(15,41,34,0.3)]">
        <img
          src={realm.imageUrl}
          alt={realm.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2B26]/95 via-[#0F3D35]/80 to-[#0F3D35]/35" />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Bản đồ Thế giới CIVORA</span>
            </button>
            <p className="text-xs font-semibold text-amber-300">
              {realm.subtitle} · Chủ đề GDCD 7: {realm.topic}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {realm.name}
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              {realm.description}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-4 min-w-[230px] space-y-1.5 text-xs">
            <p className="font-bold text-amber-300">Phần thưởng chinh phục vùng đất</p>
            <p className="font-extrabold text-white text-sm tabular-nums">
              +{realm.rewardCoins} Xu · +{realm.rewardXp} XP
            </p>
            {badge && (
              <p className="text-emerald-100 inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Huy hiệu: {badge.name}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4-Zone Segmented Navigation */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-1.5 rounded-2xl bg-[#EEF5F1] border border-[#D4E4DC]"
        role="tablist"
        aria-label="4 khu vực khám phá vùng đất"
      >
        {zoneTabs.map((z) => {
          const Icon = z.icon;
          const active = activeZone === z.id;
          return (
            <button
              key={z.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveZone(z.id)}
              className={`py-3 px-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                active
                  ? 'bg-white text-[#0F766E] shadow-sm border border-[#C6DFD4]'
                  : 'text-slate-600 hover:text-[#0F2922]'
              }`}
            >
              {z.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Icon className="w-4 h-4 shrink-0" />
              )}
              <span className="truncate">{z.label}</span>
            </button>
          );
        })}
      </div>

      {/* ZONE 1: KHÁM PHÁ KIẾN THỨC */}
      {activeZone === 'knowledge' && (
        <div className="space-y-6">
          {realmLessons.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#DCE5DF] p-8 text-center text-sm text-slate-600">
              Vùng đất này chưa có bài học nào. Giáo viên có thể thêm bài học trong mục Quản lý bài học.
            </div>
          ) : (
            realmLessons.map((lesson) => {
              const isRead = student.completedLessonIds.includes(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="rounded-3xl bg-white border border-[#DCE5DF] overflow-hidden shadow-xs"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    <div className="lg:col-span-8 p-6 sm:p-8 space-y-5">
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold text-[#0F766E]">
                          Khu vực 1 · Khám phá kiến thức · {lesson.topic}
                        </p>
                        <h2 className="font-display text-2xl font-extrabold text-[#0F2922]">
                          {lesson.title}
                        </h2>
                      </div>

                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {lesson.summary}
                      </p>

                      {/* Key Knowledge Takeaways */}
                      <div className="space-y-2.5 pt-2">
                        <h3 className="text-sm font-extrabold text-[#0F2922]">
                          Trọng tâm ghi nhớ
                        </h3>
                        <ul className="space-y-2">
                          {lesson.keyPoints.map((kp, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                            >
                              <span className="w-5 h-5 rounded-full bg-emerald-100 text-[#0F766E] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Real-life Situations */}
                      {lesson.situations.length > 0 && (
                        <div className="space-y-3 pt-3 border-t border-slate-100">
                          <h3 className="text-sm font-extrabold text-[#0F2922]">
                            Tình huống thực tế minh họa
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {lesson.situations.map((sit) => (
                              <div
                                key={sit.id}
                                className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#E9E2CE] space-y-2"
                              >
                                <p className="text-sm font-bold text-[#0F2922]">{sit.title}</p>
                                <p className="text-xs text-slate-700 leading-relaxed">
                                  {sit.story}
                                </p>
                                <p className="text-xs font-semibold text-[#0F766E] pt-1 border-t border-[#E9E2CE]">
                                  Bài học rút ra: {sit.lessonTakeaway}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        {isRead ? (
                          <span className="text-sm font-bold text-emerald-700 inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-5 h-5" />
                            Đã hoàn thành đọc hiểu bài học (+20 Xu · +30 XP)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onCompleteLesson(lesson.id)}
                            className="game-btn px-5 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Đánh dấu đã hiểu bài (+20 Xu · +30 XP)</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setActiveZone('practice')}
                          className="px-4 py-2.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#78350F] text-xs font-extrabold cursor-pointer whitespace-nowrap"
                        >
                          Sang Khu vực 2: Thử thách trí tuệ →
                        </button>
                      </div>
                    </div>

                    {/* Side Visual & Video Panel */}
                    <div className="lg:col-span-4 bg-[#F4F9F6] border-t lg:border-t-0 lg:border-l border-[#DCE5DF] p-6 space-y-4">
                      <div className="rounded-2xl overflow-hidden border border-[#C6DFD4] bg-white">
                        <img
                          src={lesson.imageUrl || realm.imageUrl}
                          alt={lesson.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-44 object-cover"
                        />
                        <div className="p-3.5 text-xs text-slate-600">
                          Minh họa chủ đề <strong>{lesson.topic}</strong> tại {realm.name}.
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-[#DCE5DF] space-y-2.5">
                        <p className="text-xs font-extrabold text-[#0F2922] inline-flex items-center gap-1.5">
                          <Video className="w-4 h-4 text-[#0F766E]" />
                          <span>Video & Tư liệu bài giảng</span>
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {lesson.videoTitle || `Video khám phá chủ đề ${lesson.topic} lớp 7`}
                        </p>
                        {lesson.videoUrl ? (
                          <a
                            href={lesson.videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline"
                          >
                            <span>Mở video bài giảng tham khảo</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Giáo viên có thể gắn đường dẫn video YouTube cho bài học này trong Phân hệ Giáo viên.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* ZONE 2: THỬ THÁCH TRÍ TUỆ */}
      {activeZone === 'practice' && (
        <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#0F766E]">
                Khu vực 2 · Thử thách trí tuệ
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#0F2922]">
                Luyện tập 6 dạng câu hỏi GDCD 7 — {realm.name}
              </h2>
              <p className="text-sm text-slate-600">
                Gồm câu hỏi Trắc nghiệm, Đúng/Sai, Chọn nhiều đáp án, Ghép nối, Điền từ và Xử lý tình huống với giải thích chi tiết ngay sau mỗi câu.
              </p>
            </div>
            <div className="text-right shrink-0 space-y-1">
              <p className="text-xs font-semibold text-slate-500 tabular-nums">
                Kho câu hỏi vùng đất: <strong>{realmQuestions.length} câu</strong>
              </p>
              <p className="text-xs font-bold text-amber-700 inline-flex items-center gap-1 tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                +30 Xu · +50 XP (lần hoàn thành đầu tiên)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#FAF8F2] border border-[#E9E2CE] space-y-1">
              <p className="text-xs font-bold text-[#78350F]">Chế độ luyện tập</p>
              <p className="text-sm font-extrabold text-[#0F2922]">Hiển thị đáp án & giải thích ngay</p>
              <p className="text-xs text-slate-600">Giúp em hiểu sâu kiến thức trước khi bước vào Cổng Chinh Phục.</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F2FBF7] border border-[#C6DFD4] space-y-1">
              <p className="text-xs font-bold text-[#0F766E]">Trộn câu hỏi thông minh</p>
              <p className="text-sm font-extrabold text-[#0F2922]">Mỗi lượt làm đều tươi mới</p>
              <p className="text-xs text-slate-600">Tự động chấm điểm thang 10 và lưu lịch sử vào hồ sơ cá nhân.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="text-xs font-bold text-slate-600">Trạng thái hiện tại</p>
              <p className="text-sm font-extrabold text-[#0F2922]">
                {practiceDone ? 'Đã vượt qua thử thách' : 'Chưa hoàn thành'}
              </p>
              <p className="text-xs text-slate-600">
                {practiceDone
                  ? 'Em có thể làm lại để rèn luyện thêm (không cộng trùng Xu).'
                  : 'Đạt từ 60% trở lên để hoàn thành Khu vực 2.'}
              </p>
            </div>
          </div>

          {/* Segmented Selector for 10 / 20 / 50 Questions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D4E4DC] bg-[#F4FAF7] p-4">
            <div>
              <p className="text-xs font-extrabold text-[#0F2922]">
                Chọn số lượng câu hỏi cho lượt luyện tập này
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Hệ thống tự động chọn ngẫu nhiên từ kho {realmQuestions.length} câu hỏi của bài học.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-xl bg-white p-1 border border-[#D4E4DC] self-start sm:self-auto">
              {([10, 20, 50] as const).map((cnt) => {
                const effective = Math.min(cnt, Math.max(1, realmQuestions.length));
                const active = practiceCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setPracticeCount(cnt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0F766E] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#0F2922]'
                    }`}
                  >
                    {cnt === 50 ? `Trọn bộ ${effective} câu` : `${effective} câu`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={realmQuestions.length === 0}
              onClick={() => onStartPracticeQuiz(realm, realmQuestions, practiceCount)}
              className="game-btn px-6 py-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-extrabold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>
                {practiceDone
                  ? `Luyện tập lại (${Math.min(practiceCount, realmQuestions.length)} câu)`
                  : `Bắt đầu luyện tập (${Math.min(practiceCount, realmQuestions.length)} câu)`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveZone('practical')}
              className="px-4 py-3 rounded-xl bg-[#FAF8F2] hover:bg-amber-50 border border-[#DFD5BE] text-xs font-bold text-[#0F2922] cursor-pointer whitespace-nowrap"
            >
              Chuyển sang Khu vực 3: Nhiệm vụ thực tế →
            </button>
          </div>
        </section>
      )}

      {/* ZONE 3: NHIỆM VỤ THỰC TẾ */}
      {activeZone === 'practical' && (
        <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 border-b border-slate-100 pb-4">
            <p className="text-xs font-bold text-[#0F766E]">
              Khu vực 3 · Nhiệm vụ thực tế & Ứng xử cuộc sống
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#0F2922]">
              {realm.practicalMission.title}
            </h2>
            <p className="text-xs font-bold text-amber-700 tabular-nums">
              Phần thưởng: +{realm.practicalMission.rewardCoins} Xu · +{realm.practicalMission.rewardXp} XP
            </p>
          </div>

          <form onSubmit={handlePracticalSubmit} className="space-y-6">
            {/* Step A: Real-world dilemma */}
            <div className="p-5 rounded-2xl bg-[#FAF8F2] border border-[#E7E0CC] space-y-3">
              <p className="text-xs font-bold text-[#78350F]">1. Xử lý tình huống</p>
              <p className="text-sm sm:text-base font-medium text-[#0F2922] leading-relaxed">
                {realm.practicalMission.scenario}
              </p>

              <div className="space-y-2.5 pt-2">
                {realm.practicalMission.choices.map((choice) => {
                  const selected = selectedChoiceId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setSelectedChoiceId(choice.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer ${
                        selected
                          ? choice.isOptimal
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                            : 'bg-amber-50 border-amber-500 text-amber-950'
                          : 'bg-white border-slate-200 hover:border-[#0F766E] text-[#0F2922]'
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>

              {pickedChoice && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-semibold leading-relaxed ${
                    pickedChoice.isOptimal
                      ? 'bg-emerald-100/80 text-emerald-950'
                      : 'bg-amber-100/80 text-amber-950'
                  }`}
                >
                  {pickedChoice.feedback}
                </div>
              )}
            </div>

            {/* Step B: Real-life action task */}
            <div className="p-5 rounded-2xl bg-[#F2FBF7] border border-[#C6DFD4] space-y-2">
              <p className="text-xs font-bold text-[#0F766E]">
                2. Hành động thực tế ngoài đời sống
              </p>
              <p className="text-sm font-semibold text-[#0F2922] leading-relaxed">
                {realm.practicalMission.realLifeTask}
              </p>
            </div>

            {/* Step C: Short reflection */}
            <div className="space-y-2">
              <label
                htmlFor="practical-reflection"
                className="block text-sm font-bold text-[#0F2922]"
              >
                3. Phản hồi ngắn của em ({realm.practicalMission.reflectionPrompt})
              </label>
              <textarea
                id="practical-reflection"
                rows={3}
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Viết suy nghĩ hoặc cam kết hành động của em (tối thiểu 8 ký tự)..."
                maxLength={500}
                className="w-full p-3.5 rounded-xl border border-[#CBD9D1] bg-white text-sm text-[#0F2922] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {practicalDone ? (
                <span className="text-sm font-bold text-emerald-700 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-5 h-5" />
                  Đã hoàn thành Nhiệm vụ thực tế! Em vẫn có thể cập nhật phản hồi.
                </span>
              ) : (
                <span className="text-xs text-slate-500">
                  Chọn cách ứng xử và viết phản hồi ngắn để hoàn tất Khu vực 3.
                </span>
              )}

              <button
                type="submit"
                disabled={!selectedChoiceId || reflectionText.trim().length < 8}
                className="game-btn px-5 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-extrabold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>{practicalDone ? 'Cập nhật phản hồi' : 'Nộp nhiệm vụ thực tế'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ZONE 4: CỔNG CHINH PHỤC */}
      {activeZone === 'gate' && (
        <section className="rounded-3xl bg-white border border-[#DCE5DF] p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-amber-700">
                  Khu vực 4 · Cổng Chinh Phục Vùng Đất
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922]">
                  Bài kiểm tra tổng hợp — {realm.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Vượt qua bài kiểm tra tổng hợp đạt từ{' '}
                  <strong className="text-[#0F766E]">{realm.gatePassPercent}%</strong> trở lên để chinh phục hoàn toàn {realm.name}, nhận trọn bộ phần thưởng và mở cánh cổng sang vùng đất tiếp theo!
                </p>
              </div>

              {/* Checklist of conditions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E9E2CE] flex items-center gap-2.5">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      knowledgeDone ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span className="font-bold text-[#0F2922]">Khám phá kiến thức</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E9E2CE] flex items-center gap-2.5">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      practiceDone ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span className="font-bold text-[#0F2922]">Thử thách trí tuệ</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E9E2CE] flex items-center gap-2.5">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      practicalDone ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span className="font-bold text-[#0F2922]">Nhiệm vụ thực tế</span>
                </div>
              </div>

              {!gateReady ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 inline-flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    Hãy hoàn thành ít nhất 1 trong 3 khu vực trước (Kiến thức / Trí tuệ / Thực tế) để mở Cổng Chinh Phục nhé!
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={realmQuestions.length === 0}
                    onClick={() => onStartGateExam(realm, realmQuestions)}
                    className="game-btn px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#059669] hover:brightness-105 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Flag className="w-4 h-4" />
                    <span>
                      {gateDone ? 'Thử sức lại Cổng Chinh Phục' : 'Mở Cổng Chinh Phục ngay'}
                    </span>
                  </button>
                  {gateDone && nextRealm && (
                    <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Đã mở khóa vùng đất tiếp theo: {nextRealm.name}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Badge & Reward Showcase */}
            <div className="lg:col-span-4 p-6 rounded-2xl bg-gradient-to-br from-[#FEF9EC] to-[#ECFDF5] border border-[#D8E5DC] text-center space-y-3">
              {badge && (
                <div
                  className="w-16 h-16 rounded-2xl mx-auto text-white flex items-center justify-center shadow-md"
                  style={{ backgroundColor: badge.accent }}
                >
                  <BadgeGlyph iconKey={badge.iconKey} className="w-8 h-8" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-amber-800">Huy hiệu vùng đất</p>
                <p className="font-display text-xl font-extrabold text-[#0F2922] mt-0.5">
                  {badge?.name || 'Huy hiệu chinh phục'}
                </p>
              </div>
              <p className="text-xs font-extrabold text-[#0F766E] tabular-nums">
                +{realm.rewardCoins} Xu · +{realm.rewardXp} XP
              </p>
              {nextRealm && (
                <p className="text-xs text-slate-600 pt-2 border-t border-[#DCE5DF]">
                  Mở khóa tiếp theo: <strong>{nextRealm.name}</strong>
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
