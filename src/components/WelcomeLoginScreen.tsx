import { GraduationCap, LogIn, Sparkles, UserCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GradeLevel } from '../data/gdcdData';
import { PortalRole } from '../lib/firestoreSync';
import { MascotAvatarSvg } from './IslandIllustrations';

interface WelcomeLoginScreenProps {
  signedInUser?: {
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null;
  initialGrade?: GradeLevel;
  initialStudentName?: string;
  lockedJoinedClassName?: string;
  onContinueSignedIn?: (
    portal: PortalRole,
    gradeChoice?: GradeLevel,
    studentName?: string
  ) => void;
  onSwitchAccount?: () => Promise<void>;
  onGoogleLogin: (
    portal: PortalRole,
    classCode?: string,
    studentCode?: string,
    gradeChoice?: GradeLevel,
    studentName?: string
  ) => Promise<void>;
  onContinueAsGuest: (gradeChoice?: GradeLevel, studentName?: string) => void;
}

export function WelcomeLoginScreen({
  signedInUser,
  initialGrade = 6,
  initialStudentName = '',
  lockedJoinedClassName,
  onContinueSignedIn,
  onSwitchAccount,
  onGoogleLogin,
  onContinueAsGuest,
}: WelcomeLoginScreenProps) {
  const [portal, setPortal] = useState<PortalRole>('student');
  const [gradeChoice, setGradeChoice] = useState<GradeLevel>(initialGrade);
  const [studentName, setStudentName] = useState(
    initialStudentName || signedInUser?.displayName || ''
  );
  const [classCode, setClassCode] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setGradeChoice(initialGrade);
  }, [initialGrade]);

  useEffect(() => {
    if (initialStudentName && !studentName) {
      setStudentName(initialStudentName);
    }
  }, [initialStudentName, studentName]);

  const handleClassCodeChange = (raw: string) => {
    const upper = raw.toUpperCase();
    setClassCode(upper);
    const m = upper.match(/(6|7|8|9)/);
    if (m) setGradeChoice(Number(m[1]) as GradeLevel);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await onGoogleLogin(
        portal,
        portal === 'student' ? classCode.trim() : undefined,
        portal === 'student' ? studentCode.trim() : undefined,
        portal === 'student' ? gradeChoice : undefined,
        portal === 'student' ? studentName.trim() || undefined : undefined
      );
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
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#BCE7FA] via-[#DFF4FD] to-[#E6F7F1] text-[#4A2511] flex items-center justify-center p-4 sm:p-6">
      {/* Atmospheric Archipelago Sky & Sea Backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
      >
        <defs>
          <radialGradient id="loginSunGlow" cx="84%" cy="16%" r="36%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#loginSunGlow)" />
        {/* Soft Clouds */}
        <g fill="#FFFFFF" fillOpacity="0.72">
          <ellipse cx="190" cy="145" rx="95" ry="28" />
          <ellipse cx="235" cy="135" rx="60" ry="26" />
          <ellipse cx="1220" cy="210" rx="115" ry="30" />
          <ellipse cx="1170" cy="198" rx="68" ry="26" />
          <ellipse cx="380" cy="760" rx="140" ry="32" />
        </g>
        {/* Distant Sea Waves & Silhouetted Islands */}
        <path
          d="M0 760 Q 180 715 360 755 T 720 750 T 1080 760 T 1440 735 L1440 900 L0 900 Z"
          fill="#99DDFB"
          fillOpacity="0.45"
        />
        <path
          d="M0 810 Q 240 780 480 810 T 960 805 T 1440 815 L1440 900 L0 900 Z"
          fill="#67C8F0"
          fillOpacity="0.38"
        />
        <path
          d="M90 770 Q 175 685 270 770 Z"
          fill="#34D399"
          fillOpacity="0.32"
        />
        <path
          d="M1130 765 Q 1230 675 1345 765 Z"
          fill="#10B981"
          fillOpacity="0.28"
        />
      </svg>

      <section
        aria-labelledby="login-box-title"
        className="relative z-10 w-full max-w-[485px] rounded-[28px] bg-[#FFFDF7] border-[3px] border-[#A85F24] shadow-[0_28px_60px_-20px_rgba(74,37,17,0.36)] overflow-hidden"
      >
        {/* Top CIVORA Wooden & Gold Header Band */}
        <div className="bg-gradient-to-r from-[#6F330E] via-[#9C501B] to-[#7A3B12] text-white px-6 py-5 flex items-center gap-4 border-b-[3px] border-[#D98E45]">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF8E8] border-2 border-[#F59E0B] flex items-center justify-center shrink-0 shadow-md">
            <MascotAvatarSvg size={44} hasHat />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-wider uppercase text-[#FDE68A] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>CIVORA · Thế giới GDCD THCS</span>
            </p>
            <h1
              id="login-box-title"
              className="font-display text-2xl font-extrabold text-white tracking-tight mt-0.5"
            >
              Chào mừng đến Quần đảo Tri thức
            </h1>
            <p className="text-[11px] font-semibold text-amber-100/90 mt-0.5 leading-snug">
              Học vui theo 4 khối 6–9 · Luyện tình huống · Tích Kim cương đổi thưởng
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {/* Segmented Tab Switcher */}
          <div
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#F3EDE2] border border-[#E2D3BE]"
            role="tablist"
            aria-label="Chọn vai trò đăng nhập"
          >
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'student'}
              onClick={() => {
                setPortal('student');
                setErrorMsg('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                portal === 'student'
                  ? 'bg-white text-[#0F2922] shadow-sm border border-[#D7C3A8]'
                  : 'text-[#6D4724] hover:text-[#4A2511]'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0 text-emerald-600" />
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
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                portal === 'teacher'
                  ? 'bg-white text-[#0F2922] shadow-sm border border-[#D7C3A8]'
                  : 'text-[#6D4724] hover:text-[#4A2511]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0 text-teal-700" />
              <span>Giáo viên / Quản lý</span>
            </button>
          </div>

          {signedInUser ? (
            <div className="space-y-4">
              {portal === 'student' && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-900 leading-relaxed">
                  Lưu ý tập trung: Khi vào học ở vai trò Học sinh, không chuyển tab khác giữa chừng (thoát tab sẽ đặt lại điểm phiên về 0).
                </div>
              )}

              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-[#FFF7E6] border-2 border-[#D49757] flex items-center gap-3.5">
                {signedInUser.photoURL ? (
                  <img
                    src={signedInUser.photoURL}
                    alt={signedInUser.displayName || 'Tài khoản Google'}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-2xl object-cover border-2 border-[#A85F24] shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-amber-200 text-[#4A2511] font-extrabold text-base flex items-center justify-center shrink-0">
                    {(signedInUser.displayName || signedInUser.email || 'G')[0]}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold tracking-wider text-[#99531A] uppercase">
                    TÀI KHOẢN GOOGLE ĐÃ KẾT NỐI
                  </p>
                  <p className="text-sm font-extrabold text-[#4A2511] truncate">
                    {signedInUser.displayName || 'Thành viên CIVORA'}
                  </p>
                  {signedInUser.email && (
                    <p className="text-[11px] text-[#7A4B21] truncate">{signedInUser.email}</p>
                  )}
                </div>
              </div>

              {portal === 'student' && (
                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="signedin-student-name"
                      className="block text-xs font-bold text-[#4A2511] mb-1.5"
                    >
                      Tên học sinh hiển thị trong lớp
                    </label>
                    <div className="relative">
                      <UserCheck className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="signedin-student-name"
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="VD: Nguyễn Bảo An"
                        maxLength={80}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D6B892] bg-white focus:border-emerald-700 text-sm font-semibold text-[#0F2922] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A2511] mb-1.5">
                      {lockedJoinedClassName
                        ? `Khối lớp của em (theo lớp ${lockedJoinedClassName}):`
                        : 'Chọn Khối của em:'}
                    </label>
                    {lockedJoinedClassName ? (
                      <div className="py-2.5 px-4 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-extrabold text-emerald-900 inline-flex items-center gap-2">
                        <span>Khối {gradeChoice}</span>
                        <span className="text-emerald-700 font-semibold">· Khóa theo lớp {lockedJoinedClassName}</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-1.5">
                        {([6, 7, 8, 9] as GradeLevel[]).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setGradeChoice(g)}
                            className={`py-2 rounded-xl text-xs font-extrabold border transition-all whitespace-nowrap cursor-pointer ${
                              gradeChoice === g
                                ? 'bg-emerald-600 border-emerald-800 text-white shadow-xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            Khối {g}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  onContinueSignedIn?.(
                    portal,
                    portal === 'student' ? gradeChoice : undefined,
                    portal === 'student' ? studentName.trim() || undefined : undefined
                  )
                }
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] hover:brightness-105 border-2 border-[#78350F] text-sm font-extrabold text-white shadow-sm cursor-pointer transition-all"
              >
                {portal === 'teacher'
                  ? 'Vào CIVORA — Cổng Giáo viên →'
                  : `Vào học — ${studentName.trim() || signedInUser.displayName || 'Học sinh'} (Khối ${gradeChoice}) →`}
              </button>

              {onSwitchAccount && (
                <button
                  type="button"
                  onClick={() => void onSwitchAccount()}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-amber-50 border border-[#D49757] text-xs font-bold text-[#5C3412] cursor-pointer transition-colors"
                >
                  Đổi tài khoản Google khác
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {portal === 'student' ? (
                <div className="space-y-3.5">
                  <p className="p-2.5 rounded-2xl bg-rose-50/95 border border-rose-200 text-[11px] font-bold text-rose-900 leading-relaxed">
                    Lưu ý khi đăng nhập: Vào đúng khối lớp của em. Không chuyển sang tab khác khi đang học &amp; làm bài (rời tab sẽ đặt lại điểm về 0).
                  </p>

                  <div>
                    <label
                      htmlFor="login-student-name"
                      className="block text-xs font-bold text-[#4A2511] mb-1.5"
                    >
                      Họ và tên học sinh * (hiện trên Thẻ Học Sinh &amp; Bảng điểm)
                    </label>
                    <div className="relative">
                      <UserCheck className="w-4 h-4 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-student-name"
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="VD: Nguyễn Bảo An"
                        maxLength={80}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D6B892] bg-white focus:border-emerald-700 text-sm font-semibold text-[#0F2922] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A2511] mb-1.5">
                      Chọn Khối lớp của em *
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([6, 7, 8, 9] as GradeLevel[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGradeChoice(g)}
                          className={`py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer whitespace-nowrap ${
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
                      <label
                        htmlFor="login-class-code"
                        className="block text-xs font-bold text-[#4A2511] mb-1.5"
                      >
                        Mã lớp (nếu có)
                      </label>
                      <input
                        id="login-class-code"
                        type="text"
                        value={classCode}
                        onChange={(e) => handleClassCodeChange(e.target.value)}
                        placeholder="GDCD7A1"
                        maxLength={24}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6B892] bg-white focus:border-teal-700 text-sm font-mono uppercase focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="login-student-code"
                        className="block text-xs font-bold text-[#4A2511] mb-1.5"
                      >
                        Mã HS / SBD
                      </label>
                      <input
                        id="login-student-code"
                        type="text"
                        value={studentCode}
                        onChange={(e) => setStudentCode(e.target.value)}
                        placeholder="HS01"
                        maxLength={30}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6B892] bg-white focus:border-teal-700 text-sm font-mono focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-teal-50/85 border border-teal-200 text-xs text-slate-700 leading-relaxed space-y-1.5">
                  <p className="font-extrabold text-[#0F2922]">
                    Cổng Giáo viên &amp; Người quản lý hệ thống
                  </p>
                  <p>
                    Dành cho Giáo viên xem danh sách lớp được cấp quyền giảng dạy, hoặc Người quản lý tạo lớp mới, phân công Giáo viên phụ trách chính và di chuyển tự do giữa Cổng Quản lý &amp; Bản đồ Học sinh.
                  </p>
                </div>
              )}

              {errorMsg && (
                <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer transition-all ${
                  portal === 'teacher'
                    ? 'bg-gradient-to-b from-teal-700 to-teal-900 hover:brightness-105 border-2 border-teal-950'
                    : 'bg-gradient-to-b from-[#134E4A] to-[#0F2922] hover:brightness-110 border-2 border-[#081A15]'
                }`}
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>
                  {loading
                    ? 'Đang kết nối Google...'
                    : portal === 'teacher'
                      ? 'Giáo viên đăng nhập Google'
                      : `Đăng nhập Google · ${studentName.trim() ? studentName.trim() : `Học sinh Lớp ${gradeChoice}`}`}
                </span>
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-[#EFE3D1] text-center">
            <button
              type="button"
              onClick={() => onContinueAsGuest(gradeChoice, studentName.trim() || undefined)}
              className="py-1.5 text-xs font-bold text-[#7A4B21] hover:text-[#4A2511] cursor-pointer transition-colors"
            >
              Vào xem thử Lớp {gradeChoice} không cần đăng nhập →
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
