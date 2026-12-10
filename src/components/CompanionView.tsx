import { Check, Copy, Lock, Send, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  CIVIC_SCENARIOS,
  CompanionMember,
  CompanionNote,
  getStageForPoints,
} from '../data/gdcdData';

interface CompanionViewProps {
  companions: CompanionMember[];
  notes: CompanionNote[];
  totalPoints: number;
  diaryCount: number;
  completedScenarioCount: number;
  joinedClassName?: string;
  joinedClassTeacherName?: string;
  roleMode?: 'Học sinh' | 'Giáo viên';
  onAddCompanion: (member: Omit<CompanionMember, 'id'>) => void;
  onTogglePermission: (
    id: string,
    field: 'canViewDiary' | 'canSendNotes' | 'weeklyDigest'
  ) => void;
  onRemoveCompanion: (id: string) => void;
  onAddNote: (author: string, role: string, message: string) => void;
}

export function CompanionView({
  companions,
  notes,
  totalPoints,
  diaryCount,
  completedScenarioCount,
  joinedClassName,
  joinedClassTeacherName,
  roleMode = 'Học sinh',
  onAddCompanion,
  onTogglePermission,
  onRemoveCompanion,
  onAddNote,
}: CompanionViewProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');

  const [noteAuthor, setNoteAuthor] = useState(joinedClassTeacherName || '');
  const [noteMessage, setNoteMessage] = useState('');

  const [copiedSummary, setCopiedSummary] = useState(false);

  const stage = getStageForPoints(totalPoints);

  // Only authorized teachers of this class (exclude any legacy parent/peer records)
  const authorizedTeachers = companions.filter((c) => c.role === 'Giáo viên');
  const hasAnyNotePermission = authorizedTeachers.some((t) => t.canSendNotes);

  // Only display teacher remarks when teacher is authorized to send notes
  const visibleTeacherNotes = hasAnyNotePermission
    ? notes.filter((n) => n.role.toLowerCase().includes('giáo viên'))
    : [];

  const handleInviteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    onAddCompanion({
      name: name.trim(),
      role: 'Giáo viên',
      contact: contact.trim(),
      canViewDiary: true,
      canSendNotes: true,
      weeklyDigest: true,
    });
    setName('');
    setContact('');
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!noteAuthor.trim() || !noteMessage.trim()) return;
    onAddNote(
      noteAuthor.trim(),
      joinedClassName ? `Giáo viên dạy lớp ${joinedClassName}` : 'Giáo viên dạy lớp',
      noteMessage.trim()
    );
    setNoteMessage('');
  };

  const handleCopyWeeklyReport = async () => {
    const summaryText = [
      `BÁO CÁO RÈN LUYỆN CIVORA · GDCD${joinedClassName ? ` (LỚP ${joinedClassName})` : ''}`,
      `- Danh hiệu / Cấp độ: ${stage.name} (${totalPoints} điểm)`,
      `- Tình huống GDCD đã hoàn thành: ${completedScenarioCount}/${CIVIC_SCENARIOS.length}`,
      `- Nhật ký việc tốt đã ghi: ${diaryCount} ghi chép`,
      `- Giáo viên dạy lớp được phân quyền: ${authorizedTeachers.length} thầy/cô`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 3000);
    } catch {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 3000);
    }
  };

  const isStudentMode = roleMode !== 'Giáo viên';

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-white to-emerald-50/70 border-2 border-[#C58D53] shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold tracking-wide text-teal-800">
            {isStudentMode
              ? `GIÁO VIÊN DẠY LỚP ${joinedClassName ? `· LỚP ${joinedClassName}` : ''}`
              : `PHÂN QUYỀN GIÁO VIÊN DẠY LỚP ${joinedClassName ? `· LỚP ${joinedClassName}` : ''}`}
          </p>
          <h1 className="font-display text-2xl font-extrabold text-[#0F2922] mt-1">
            {isStudentMode
              ? 'Nhận xét của Giáo viên dạy lớp'
              : 'Nhận xét của Giáo viên dạy lớp được phân quyền'}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C3412] mt-1">
            {isStudentMode
              ? 'Theo dõi lời nhận xét, động viên và góp ý học tập từ giáo viên dạy lớp của em.'
              : 'Chỉ hiển thị nhận xét từ giáo viên phụ trách hoặc giáo viên đồng quản lý lớp khi được phân quyền.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyWeeklyReport}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#0F766E] to-[#0F2922] hover:brightness-110 border-2 border-[#064E3B] text-xs font-extrabold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer shadow-xs"
        >
          {copiedSummary ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Đã sao chép báo cáo tuần</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Sao chép tóm tắt tuần</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#DFC29D] shadow-xs p-6 space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#EAD6B3] pb-3">
              <h2 className="font-display text-lg font-extrabold text-[#0F2922] inline-flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-700" />
                <span>{isStudentMode ? 'Giáo viên lớp của em' : 'Giáo viên dạy lớp được phân quyền'}</span>
              </h2>
              <span className="font-mono text-xs font-bold text-[#7A4B21] tabular-nums">
                {authorizedTeachers.length} thầy/cô
              </span>
            </div>

            {joinedClassName && joinedClassTeacherName && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs text-emerald-950 space-y-0.5">
                <p className="font-extrabold">
                  Giáo viên phụ trách Lớp {joinedClassName}: {joinedClassTeacherName}
                </p>
                <p className="text-emerald-800">
                  Theo dõi tiến độ học tập và gửi nhận xét động viên cho em trong lớp.
                </p>
              </div>
            )}

            {authorizedTeachers.length === 0 ? (
              <p className="text-xs text-[#7A4B21] py-4 text-center">
                {isStudentMode
                  ? 'Chưa có thông tin giáo viên phụ trách lớp.'
                  : 'Chưa có giáo viên nào được cấp quyền nhận xét cho lớp này.'}
              </p>
            ) : (
              <div className="divide-y divide-[#EAD6B3]/70">
                {authorizedTeachers.map((member) => (
                  <div key={member.id} className="py-4 first:pt-1 last:pb-1 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-extrabold text-[#0F2922]">{member.name}</p>
                        <p className="text-xs font-medium text-[#7A4B21] mt-0.5">
                          Giáo viên dạy lớp · {member.contact}
                        </p>
                      </div>
                      {!isStudentMode && (
                        <button
                          type="button"
                          onClick={() => onRemoveCompanion(member.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                          aria-label={`Gỡ quyền ${member.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {!isStudentMode && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onTogglePermission(member.id, 'canViewDiary')}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            member.canViewDiary
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : 'bg-white border-[#DFC29D] text-slate-500'
                          }`}
                        >
                          {member.canViewDiary ? '✓ Xem nhật ký lớp' : 'Chưa cấp xem nhật ký'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onTogglePermission(member.id, 'canSendNotes')}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            member.canSendNotes
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : 'bg-white border-[#DFC29D] text-slate-500'
                          }`}
                        >
                          {member.canSendNotes ? '✓ Quyền gửi nhận xét' : 'Đã tắt quyền nhận xét'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {!isStudentMode && (
            <form
              onSubmit={handleInviteSubmit}
              className="rounded-3xl bg-white border-2 border-[#DFC29D] shadow-xs p-6 space-y-4"
            >
              <h3 className="font-display text-base font-extrabold text-[#0F2922]">
                Phân quyền giáo viên dạy lớp mới
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="invite-name"
                    className="block text-xs font-bold text-[#4B280A] mb-1.5"
                  >
                    Họ tên Thầy / Cô dạy lớp
                  </label>
                  <input
                    id="invite-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Cô Nguyễn Lan Anh"
                    className="w-full px-3.5 py-2 rounded-xl border-2 border-[#DFC29D] bg-[#FFFDF7] focus:bg-white focus:border-teal-700 text-sm text-[#0F2922] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="invite-contact"
                    className="block text-xs font-bold text-[#4B280A] mb-1.5"
                  >
                    Email giáo viên / Lớp phụ trách
                  </label>
                  <input
                    id="invite-contact"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Ví dụ: lananh@truong.edu.vn"
                    className="w-full px-3.5 py-2 rounded-xl border-2 border-[#DFC29D] bg-[#FFFDF7] focus:bg-white focus:border-teal-700 text-sm text-[#0F2922] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-105 border-2 border-emerald-900 text-sm font-extrabold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <UserPlus className="w-4 h-4" />
                <span>Cấp quyền giáo viên lớp</span>
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-[#FFFDF7] border-2 border-[#DFC29D] shadow-xs p-6 space-y-5">
          <div className="border-b border-[#EAD6B3] pb-3">
            <h2 className="font-display text-lg font-extrabold text-[#0F2922]">
              Nhận xét của Giáo viên dạy lớp
            </h2>
            <p className="text-xs text-[#7A4B21] mt-0.5">
              Chỉ hiển thị nhận xét của cô/thầy đang giữ quyền dạy lớp {joinedClassName || 'của em'}.
            </p>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {!hasAnyNotePermission ? (
              <div className="p-6 rounded-2xl bg-amber-50/70 border border-[#DFC29D] text-center space-y-1.5">
                <Lock className="w-6 h-6 text-[#8C5220] mx-auto" />
                <p className="text-xs font-bold text-[#4B280A]">
                  Chưa bật quyền nhận xét cho giáo viên dạy lớp
                </p>
                <p className="text-[11px] text-[#7A4B21]">
                  Bật "Quyền gửi nhận xét" ở danh sách bên trái để hiển thị lời nhận xét của thầy/cô.
                </p>
              </div>
            ) : visibleTeacherNotes.length === 0 ? (
              <div className="p-6 rounded-2xl bg-amber-50/60 border border-[#DFC29D] text-center text-xs text-[#7A4B21]">
                Chưa có nhận xét nào từ giáo viên dạy lớp.
              </div>
            ) : (
              visibleTeacherNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 rounded-2xl bg-white border-2 border-[#EAD6B3] space-y-1.5 shadow-xs"
                >
                  <p className="text-xs font-medium text-[#7A4B21]">
                    <span className="font-extrabold text-[#0F2922]">{note.author}</span> · {note.role} ·{' '}
                    {note.date}
                  </p>
                  <p className="text-sm font-medium text-[#372210] leading-relaxed">{note.message}</p>
                </div>
              ))
            )}
          </div>

          {roleMode === 'Giáo viên' && (
            <form onSubmit={handleNoteSubmit} className="pt-4 border-t border-[#EAD6B3] space-y-3">
              <p className="text-xs font-extrabold text-teal-800">
                Gửi nhận xét mới (Giáo viên dạy lớp được phân quyền)
              </p>
              <input
                type="text"
                required
                value={noteAuthor}
                onChange={(e) => setNoteAuthor(e.target.value)}
                placeholder="Tên cô/thầy dạy lớp..."
                aria-label="Tên giáo viên gửi nhận xét"
                className="w-full px-3 py-2 rounded-xl border-2 border-[#DFC29D] bg-white focus:border-teal-700 text-xs font-medium text-[#0F2922] focus:outline-none"
              />
              <textarea
                rows={2}
                required
                value={noteMessage}
                onChange={(e) => setNoteMessage(e.target.value)}
                placeholder="Viết nhận xét về thái độ học tập và rèn luyện của học sinh lớp..."
                aria-label="Nội dung nhận xét của giáo viên"
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#DFC29D] bg-white focus:border-teal-700 text-xs font-medium text-[#0F2922] resize-none focus:outline-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#0F766E] to-[#0F2922] hover:brightness-110 border-2 border-[#064E3B] text-xs font-extrabold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Lưu nhận xét của giáo viên lớp</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
