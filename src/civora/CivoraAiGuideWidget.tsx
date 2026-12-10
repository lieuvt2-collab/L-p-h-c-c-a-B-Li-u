import { BookOpen, ClipboardList, Compass, Sparkles, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CIVORA_ASSETS } from './seedData';
import { Assignment, GuideMood, LessonContent, Realm, StudentProgressState } from './types';

interface CivoraAiGuideWidgetProps {
  student: StudentProgressState;
  realms: Realm[];
  lessons: LessonContent[];
  assignments: Assignment[];
  selectedRealmId: string;
  mood: GuideMood;
  customMessage: string | null;
  onEnterRealm: (realmId: string) => void;
  onStartAssignment: (assignment: Assignment) => void;
  onClearCustomMessage: () => void;
}

export const CivoraAiGuideWidget: React.FC<CivoraAiGuideWidgetProps> = ({
  student,
  realms,
  lessons,
  assignments,
  selectedRealmId,
  mood,
  customMessage,
  onEnterRealm,
  onStartAssignment,
  onClearCustomMessage,
}) => {
  const [open, setOpen] = useState(false);
  const [panelView, setPanelView] = useState<'guide' | 'hint' | 'mission'>('guide');

  const sortedRealms = useMemo(
    () => [...realms].sort((a, b) => a.order - b.order),
    [realms]
  );

  const focusedRealm =
    sortedRealms.find((r) => r.id === selectedRealmId) ||
    sortedRealms.find(
      (r) =>
        (!r.isLocked || student.unlockedRealmIds.includes(r.id)) &&
        !student.completedGateRealmIds.includes(r.id)
    ) ||
    sortedRealms[0];

  const focusedLesson = lessons.find((l) => l.realmId === focusedRealm?.id) || lessons[0];

  const bubblePreview = useMemo(() => {
    if (customMessage) return customMessage;
    if (mood === 'celebrate') {
      return `Hoan hô ${student.studentName}! Em vừa ghi thêm chiến tích mới tại CIVORA!`;
    }
    if (mood === 'encourage') {
      return `Đừng nản nhé ${student.studentName}! Xem lại gợi ý kiến thức cùng mình rồi thử lại nha!`;
    }
    if (focusedRealm) {
      return `Chào ${student.studentName}! Hôm nay cùng khám phá ${focusedRealm.name} nhé!`;
    }
    return `Chào ${student.studentName}! Sẵn sàng phiêu lưu GDCD 7 chưa nào?`;
  }, [customMessage, mood, student.studentName, focusedRealm]);

  return (
    <div className="fixed bottom-16 right-4 lg:bottom-5 lg:right-5 z-40 flex flex-col items-end gap-2.5">
      {/* Expanded Interactive Dialogue Card */}
      {open && (
        <div className="animate-civora-fade w-[320px] sm:w-[355px] rounded-3xl bg-white border-2 border-amber-300 shadow-[0_20px_50px_-12px_rgba(15,41,34,0.35)] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0F766E] to-[#10B981] px-4 py-3 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={CIVORA_ASSETS.mascotExplorerImg}
                alt="Minh Khôi - Hướng dẫn viên CIVORA"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border-2 border-amber-300 bg-amber-50 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-extrabold leading-tight truncate">
                  Minh Khôi · Trợ lý CIVORA
                </p>
                <p className="text-[11px] text-teal-100">
                  Đồng hành & gợi ý GDCD lớp 7
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onClearCustomMessage();
              }}
              className="p-1.5 rounded-xl hover:bg-white/15 text-white cursor-pointer"
              aria-label="Đóng hộp thoại hướng dẫn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Speech Bubble Body */}
          <div className="p-4 space-y-3 bg-[#FAF8F2]">
            <div
              className={`rounded-2xl p-3.5 text-xs leading-relaxed border ${
                mood === 'celebrate'
                  ? 'bg-amber-50 border-amber-300 text-amber-950 font-semibold'
                  : mood === 'encourage'
                    ? 'bg-sky-50 border-sky-200 text-sky-950 font-semibold'
                    : 'bg-white border-emerald-200 text-slate-700 font-medium'
              }`}
            >
              {bubblePreview}
            </div>

            {/* 3 Quick Action Tabs inside Guide */}
            <div className="grid grid-cols-3 gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setPanelView('guide')}
                className={`py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                  panelView === 'guide'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Lộ trình
              </button>
              <button
                type="button"
                onClick={() => setPanelView('hint')}
                className={`py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                  panelView === 'hint'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Gợi ý bài
              </button>
              <button
                type="button"
                onClick={() => setPanelView('mission')}
                className={`py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                  panelView === 'mission'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Nhiệm vụ
              </button>
            </div>

            {/* Dynamic Panel Content */}
            {panelView === 'guide' && focusedRealm && (
              <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F766E]">
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>Gợi ý chặng tiếp theo: {focusedRealm.name}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Hoàn thành đủ 4 khu vực (Khám phá kiến thức → Thử thách trí tuệ → Nhiệm vụ thực tế → Cổng chinh phục) để nhận <strong>+{focusedRealm.rewardCoins} Xu</strong> và mở khóa vùng đất kế tiếp!
                </p>
                {(!focusedRealm.isLocked ||
                  student.unlockedRealmIds.includes(focusedRealm.id)) && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onEnterRealm(focusedRealm.id);
                    }}
                    className="w-full py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-extrabold transition cursor-pointer"
                  >
                    Vào khám phá {focusedRealm.name}
                  </button>
                )}
              </div>
            )}

            {panelView === 'hint' && focusedLesson && (
              <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2 max-h-48 overflow-y-auto">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Mẹo nhớ nhanh · {focusedLesson.title}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {focusedLesson.keyPoints.slice(0, 3).map((pt, i) => (
                    <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {panelView === 'mission' && (
              <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2 max-h-48 overflow-y-auto">
                <div className="flex items-center gap-2 text-xs font-extrabold text-teal-800">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  <span>Bài tập giáo viên giao ({assignments.length})</span>
                </div>
                {assignments.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Chưa có bài tập lớp mới. Em hãy chinh phục các vùng đất trên bản đồ nhé!
                  </p>
                ) : (
                  assignments.slice(0, 2).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/70 border border-amber-200 p-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{a.title}</p>
                        <p className="text-[10.5px] text-slate-500 tabular-nums">
                          {a.questionIds.length} câu · +{a.rewardCoins} Xu
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onStartAssignment(a);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-extrabold whitespace-nowrap cursor-pointer"
                      >
                        Làm ngay
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Proactive Compact Speech Bubble when Closed (on celebrate / encourage / custom event) */}
      {!open && customMessage && (
        <div
          onClick={() => setOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setOpen(true);
          }}
          className="animate-civora-fade max-w-[270px] rounded-2xl rounded-br-sm bg-white border-2 border-amber-300 px-3.5 py-2.5 text-xs font-bold text-slate-800 shadow-lg cursor-pointer hover:border-emerald-400"
        >
          {customMessage}
        </div>
      )}

      {/* Floating Mascot Trigger Pill (Bottom-Right — matching reference screenshot!) */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="group inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-gradient-to-r from-[#92400E] via-[#B45309] to-[#D97706] text-white border-2 border-amber-200/90 shadow-[0_12px_26px_rgba(146,64,14,0.42)] hover:brightness-105 transition cursor-pointer"
      >
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-200 bg-amber-50 shrink-0 animate-civora-bob">
          <img
            src={CIVORA_ASSETS.mascotExplorerImg}
            alt="Minh Khôi CIVORA"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-left">
          <p className="text-xs font-extrabold leading-none whitespace-nowrap">
            Trợ lý CIVORA
          </p>
          <p className="text-[10px] font-semibold text-amber-100 mt-0.5 whitespace-nowrap">
            Gợi ý & Hướng dẫn
          </p>
        </div>
      </button>
    </div>
  );
};
