import { GraduationCap, LogIn, ShieldCheck, UserCheck, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GradeLevel } from '../data/gdcdData';
import { PortalRole } from '../lib/firestoreSync';
import { MascotAvatarSvg } from './IslandIllustrations';

interface AuthModalProps {
  isOpen: boolean;
  initialPortal?: PortalRole;
  initialGrade?: GradeLevel;
  initialStudentName?: string;
  onClose: () => void;
  onGoogleLogin: (
    portal: PortalRole,
    classCode?: string,
    studentCode?: string,
    gradeChoice?: GradeLevel,
    studentName?: string
  ) => Promise<void>;
}

export function AuthModal({
  isOpen,
  initialPortal = 'student',
  initialGrade = 6,
  initialStudentName = '',
  onClose,
  onGoogleLogin,
}: AuthModalProps) {
  const [portal, setPortal] = useState<PortalRole>(initialPortal);
  const [gradeChoice, setGradeChoice] = useState<GradeLevel>(initialGrade);
  const [studentNameInput, setStudentNameInput] = useState(initialStudentName);
  const [classCodeInput, setClassCodeInput] = useState('');
  const [studentCodeInput, setStudentCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPortal(initialPortal);
      setGradeChoice(initialGrade);
      setStudentNameInput(initialStudentName);
      setErrorMsg('');
    }
  }, [isOpen, initialPortal, initialGrade, initialStudentName]);

  if (!isOpen) return null;

  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await onGoogleLogin(
        portal,
        portal === 'student' ? classCodeInput.trim() : undefined,
        portal === 'student' ? studentCodeInput.trim() : undefined,
        portal === 'student' ? gradeChoice : undefined,
        portal === 'student' ? studentNameInput.trim() || undefined : undefined
      );
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể đăng nhập lúc này.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Cửa sổ đăng nhập đã đóng. Cậu nhấn thử lại khi sẵn sàng nhé.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('Trình duyệt đang chặn cửa sổ bật lên. Hãy cho phép popup rồi thử lại.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/50 backdrop-blur-[3px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="island-card bg-[#FFFDF7] rounded-3xl border-[3px] border-[#A85F24] w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-[#7C3D12] via-[#9E521C] to-[#7C3D12] text-white px-6 py-4 flex items-center justify-between gap-4 border-b-[3px] border-[#C67C3B]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF8E8] border-2 border-[#F59E0B] flex items-center justify-center shrink-0">
              <MascotAvatarSvg size={36} hasHat />
            </div>
            <div>
              <p className="text-[11px] font-extrabold tracking-wider text-amber-200 uppercase">
                Cổng đăng nhập · GDCD THCS
              </p>
              <h2 id="auth-modal-title" className="font-display text-xl font-extrabold text-white">
                Chọn vai trò &amp; Hồ sơ
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
            aria-label="Đóng hộp thoại đăng nhập"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div
            className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F3EDE2] border border-[#E2D3BE]"
            role="tablist"
            aria-label="Chọn cổng đăng nhập Học sinh hoặc Giáo viên"
          >
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'student'}
              onClick={() => {
                setPortal('student');
                setErrorMsg('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                portal === 'student'
                  ? 'bg-white text-[#0F2922] shadow-sm border border-[#D7C3A8]'
                  : 'text-[#6D4724] hover:text-[#4A2511]'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <span>Học sinh (Khối 6–9)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={portal === 'teacher'}
              onClick={() => {
                setPortal('teacher');
                setErrorMsg('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                portal === 'teacher'
                  ? 'bg-white text-[#0F2922] shadow-sm border border-[#D7C3A8]'
                  : 'text-[#6D4724] hover:text-[#4A2511]'
              }`}
            >
              <Users className="w-4 h-4 text-teal-700" />
              <span>Giáo viên / Quản lý</span>
            </button>
          </div>

          {portal === 'student' ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1 text-xs text-rose-900">
                <p className="font-extrabold inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Lưu ý khi đăng nhập: Không chuyển sang tab khác!</span>
                </p>
                <p className="leading-relaxed">
                  Nếu rời tab hoặc chuyển cửa sổ trong lúc đang học, điểm số và phần thưởng phiên học sẽ <strong>tự động xóa về 0</strong>.
                </p>
              </div>

              <div>
                <label htmlFor="auth-student-name" className="block text-xs font-bold text-[#4A2511] mb-1.5">
                  Họ và tên học sinh * (hiện trên Thẻ Học Sinh &amp; Bảng điểm)
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-student-name"
                    type="text"
                    value={studentNameInput}
                    onChange={(e) => setStudentNameInput(e.target.value)}
                    placeholder="VD: Nguyễn Bảo An"
                    maxLength={80}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D6B892] bg-white focus:border-emerald-700 text-sm font-semibold text-[#0F2922] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A2511] mb-1.5">
                  Chọn Khối lớp của em * (theo danh sách lớp)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {([6, 7, 8, 9] as GradeLevel[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGradeChoice(g)}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        gradeChoice === g
                          ? 'bg-emerald-600 border-emerald-800 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Khối {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="auth-class-code" className="block text-xs font-bold text-[#4A2511] mb-1.5">
                    Mã lớp (nếu thầy/cô đã cấp)
                  </label>
                  <input
                    id="auth-class-code"
                    type="text"
                    value={classCodeInput}
                    onChange={(e) => {
                      const upper = e.target.value.toUpperCase();
                      setClassCodeInput(upper);
                      const m = upper.match(/(6|7|8|9)/);
                      if (m) setGradeChoice(Number(m[1]) as GradeLevel);
                    }}
                    placeholder="VD: GDCD7A1"
                    maxLength={24}
                    className="w-full px-3 py-2 rounded-xl border border-[#D6B892] bg-white focus:border-teal-700 text-sm font-mono uppercase focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="auth-student-code" className="block text-xs font-bold text-[#4A2511] mb-1.5">
                    Mã học sinh / SBD (tùy chọn)
                  </label>
                  <input
                    id="auth-student-code"
                    type="text"
                    value={studentCodeInput}
                    onChange={(e) => setStudentCodeInput(e.target.value)}
                    placeholder="VD: HS01"
                    maxLength={30}
                    className="w-full px-3 py-2 rounded-xl border border-[#D6B892] bg-white focus:border-teal-700 text-sm font-mono focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200 space-y-2 text-xs text-slate-700">
              <p className="font-extrabold text-[#0F2922] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>Cổng Quản lý dành cho Giáo viên GDCD:</span>
              </p>
              <ul className="space-y-1 pl-1">
                <li>· Xem danh sách lớp được phân công, tải danh sách học sinh từ CSV/Excel.</li>
                <li>· Theo dõi Sao, Kim cương, % thực hiện và xuất bảng điểm toàn lớp.</li>
                <li>· Người quản lý có quyền đổi Giáo viên phụ trách chính và ra vào 2 cổng tự do.</li>
              </ul>
            </div>
          )}

          {errorMsg && (
            <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleLogin}
              className={`game-btn w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer ${
                portal === 'teacher'
                  ? 'bg-teal-700 hover:bg-teal-800'
                  : 'bg-[#0F2922] hover:bg-[#173D33]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>
                {loading
                  ? 'Đang kết nối Google...'
                  : portal === 'teacher'
                    ? 'Giáo viên đăng nhập bằng Google'
                    : `Học sinh đăng nhập Google${studentNameInput.trim() ? ` · ${studentNameInput.trim()}` : ''}`}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs font-bold text-slate-500 hover:text-[#0F2922] cursor-pointer"
            >
              Tiếp tục khám phá ở chế độ khách
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface JoinClassModalProps {
  isOpen: boolean;
  currentClassName?: string;
  currentStudentCode?: string;
  onClose: () => void;
  onJoinClass: (classCode: string, studentCode: string) => Promise<void>;
}

export function JoinClassModal({
  isOpen,
  currentClassName,
  currentStudentCode,
  onClose,
  onJoinClass,
}: JoinClassModalProps) {
  const [classCode, setClassCode] = useState('');
  const [studentCode, setStudentCode] = useState(currentStudentCode || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStudentCode(currentStudentCode || '');
      setErrorMsg('');
    }
  }, [isOpen, currentStudentCode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classCode.trim()) {
      setErrorMsg('Vui lòng nhập Mã lớp do thầy/cô cung cấp.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await onJoinClass(classCode, studentCode);
      setClassCode('');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tham gia lớp học.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-class-title"
    >
      <div className="island-card bg-white rounded-3xl border-[3px] border-[#A85F24] w-full max-w-md p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-bold text-teal-700">KẾT NỐI LỚP HỌC GDCD</p>
            <h2 id="join-class-title" className="font-display text-xl font-bold text-[#0F2922]">
              Tham gia lớp bằng Mã lớp
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5 text-slate-700" />
          </button>
        </div>

        {currentClassName && (
          <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            Lớp hiện tại: {currentClassName} {currentStudentCode ? `· Mã HS: ${currentStudentCode}` : ''}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="join-code-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mã lớp học (do Giáo viên cấp) *
            </label>
            <input
              id="join-code-input"
              type="text"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              placeholder="VD: GDCD7A1"
              maxLength={24}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/60 focus:bg-white focus:border-teal-700 text-sm font-mono uppercase focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="join-student-code" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mã học sinh / Số thứ tự trong danh sách lớp
            </label>
            <input
              id="join-student-code"
              type="text"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="VD: HS01 hoặc 01"
              maxLength={30}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50/60 focus:bg-white focus:border-teal-700 text-sm font-mono focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="game-btn px-5 py-2 rounded-xl bg-[#0F2922] hover:bg-[#173D33] text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Đang tham gia...' : 'Xác nhận vào lớp'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
