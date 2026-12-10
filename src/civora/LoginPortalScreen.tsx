import { Compass, GraduationCap, LogIn, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { CIVORA_ASSETS } from './seedData';
import { CivoraClass, PortalMode } from './types';

interface LoginPortalScreenProps {
  classes: CivoraClass[];
  signedInUser: {
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null;
  onGoogleEnter: (mode: PortalMode, studentName: string, classCode: string) => Promise<void>;
  onDemoEnter: (mode: PortalMode, studentName: string, classCode: string) => void;
  onSignOut?: () => Promise<void>;
}

export function LoginPortalScreen({
  classes,
  signedInUser,
  onGoogleEnter,
  onDemoEnter,
  onSignOut,
}: LoginPortalScreenProps) {
  const [portalMode, setPortalMode] = useState<PortalMode>('student');
  const [studentName, setStudentName] = useState(
    signedInUser?.displayName || 'Nguyễn Bảo An'
  );
  const [classCode, setClassCode] = useState(classes[0]?.classCode || 'CIVORA7A1');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const matchedClass = classes.find(
    (c) => c.classCode.toUpperCase() === classCode.trim().toUpperCase()
  );

  const handleGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await onGoogleEnter(portalMode, studentName.trim() || 'Nguyễn Bảo An', classCode.trim());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kết nối Google lúc này.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Cửa sổ đăng nhập đã đóng. Bạn hãy thử lại hoặc vào chế độ trải nghiệm nhanh.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F2] text-[#0F2922] relative overflow-hidden flex items-center justify-center p-4 sm:p-8">
      {/* Subtle Illustrated World Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={CIVORA_ASSETS.worldMapBg}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#FAF8F2]/92 via-[#ECFDF5]/80 to-[#FAF8F2]/95" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#D4E4DC] shadow-[0_24px_60px_-24px_rgba(15,41,34,0.22)] overflow-hidden">
        {/* Left Adventure Showcase */}
        <section className="lg:col-span-6 relative bg-[#0F3D35] text-white p-7 sm:p-10 flex flex-col justify-between gap-6">
          <img
            src={CIVORA_ASSETS.worldMapBg}
            alt="Thế giới phiêu lưu CIVORA"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B26] via-[#0F3D35]/75 to-[#0F3D35]/40" />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0F2922] flex items-center justify-center shadow-sm">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight leading-none">
                  CIVORA
                </p>
                <p className="text-xs font-medium text-emerald-200 mt-0.5">
                  Thế Giới Công Dân Nhí · GDCD Lớp 7
                </p>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight text-white">
                Khám phá 7 vùng đất kỳ thú cùng môn GDCD 7
              </h1>
              <p className="text-sm font-semibold text-amber-300 tracking-wide">
                HỌC ĐIỀU HAY – LÀM VIỆC TỐT – TRƯỞNG THÀNH MỖI NGÀY
              </p>
              <p className="text-sm text-emerald-100/90 leading-relaxed max-w-md">
                Bước vào bản đồ phiêu lưu 2D từ Làng Tôn Trọng đến Thành Phố Trách Nhiệm, vượt thử thách 6 dạng câu hỏi, thu thập Xu, tăng cấp độ và mở khóa huy hiệu công dân.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-4 pt-4 border-t border-white/15">
            <img
              src={CIVORA_ASSETS.mascotExplorerImg}
              alt="Nhà thám hiểm nhí CIVORA"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-300 shrink-0 shadow-md"
            />
            <div className="text-xs text-emerald-100 space-y-1">
              <p className="font-bold text-white text-sm">Xin chào Nhà Thám Hiểm!</p>
              <p className="leading-relaxed">
                Tớ là Minh Khôi — người dẫn đường của cậu qua 7 vùng đất tri thức, tình huống thực tế và cổng chinh phục lớp 7.
              </p>
            </div>
          </div>
        </section>

        {/* Right Login Form */}
        <section className="lg:col-span-6 p-7 sm:p-10 bg-[#FFFEFA] flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-extrabold text-[#0F2922]">
              Chọn phân hệ để bắt đầu
            </h2>
            <p className="text-sm text-slate-600">
              Hai phân hệ Học sinh và Giáo viên hoạt động độc lập trên cùng một hệ thống dữ liệu.
            </p>
          </div>

          {/* Role Segmented Switch */}
          <div
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#F1F5F2] rounded-xl border border-[#DCE5DF]"
            role="tablist"
            aria-label="Chọn vai trò đăng nhập"
          >
            <button
              type="button"
              role="tab"
              aria-selected={portalMode === 'student'}
              onClick={() => {
                setPortalMode('student');
                setErrorMsg('');
              }}
              className={`py-2.5 px-4 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                portalMode === 'student'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F2922]'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Học sinh Lớp 7</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={portalMode === 'teacher'}
              onClick={() => {
                setPortalMode('teacher');
                setErrorMsg('');
              }}
              className={`py-2.5 px-4 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                portalMode === 'teacher'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F2922]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Giáo viên</span>
            </button>
          </div>

          <form onSubmit={handleGoogleSubmit} className="space-y-4">
            {portalMode === 'student' ? (
              <div className="space-y-3.5">
                <div>
                  <label htmlFor="civora-student-name" className="block text-xs font-bold text-[#0F2922] mb-1.5">
                    Họ và tên học sinh
                  </label>
                  <input
                    id="civora-student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="VD: Nguyễn Bảo An"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD9D1] bg-white text-sm font-medium text-[#0F2922] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="civora-class-code" className="block text-xs font-bold text-[#0F2922] mb-1.5">
                    Mã lớp học GDCD 7
                  </label>
                  <input
                    id="civora-class-code"
                    type="text"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                    placeholder="CIVORA7A1"
                    maxLength={24}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD9D1] bg-white text-sm font-mono uppercase text-[#0F2922] focus:border-[#0F766E] focus:outline-none"
                  />
                  <p className="text-xs text-slate-500 mt-1.5">
                    {matchedClass
                      ? `Đã nhận diện: Lớp ${matchedClass.name} · GV ${matchedClass.teacherName}`
                      : `Mã lớp mẫu sẵn có: ${classes.map((c) => c.classCode).join(', ')}`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-1.5 text-sm text-[#14532D]">
                <p className="font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Không gian quản trị nội dung & lớp học GDCD 7</span>
                </p>
                <p className="text-xs leading-relaxed text-emerald-900">
                  Quản lý lớp học, chỉnh sửa 7 vùng đất trên bản đồ, biên soạn bài học, ngân hàng câu hỏi (nhập Excel/Word), tạo đề theo <strong>Bài đã dạy</strong> và xuất báo cáo kết quả.
                </p>
              </div>
            )}

            {signedInUser && (
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-[#0F2922] truncate">
                    Đã kết nối Google: {signedInUser.displayName || signedInUser.email}
                  </p>
                  <p className="text-slate-600 truncate">{signedInUser.email}</p>
                </div>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="text-xs font-bold text-amber-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Đổi tài khoản
                  </button>
                )}
              </div>
            )}

            {errorMsg && (
              <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {errorMsg}
              </p>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>
                  {loading
                    ? 'Đang kết nối Firebase...'
                    : signedInUser
                      ? portalMode === 'teacher'
                        ? 'Vào Phân hệ Giáo viên (Đồng bộ Cloud)'
                        : 'Vào CIVORA ngay (Đồng bộ Cloud)'
                      : portalMode === 'teacher'
                        ? 'Đăng nhập Google · Giáo viên'
                        : 'Đăng nhập Google · Học sinh'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onDemoEnter(portalMode, studentName.trim() || 'Nguyễn Bảo An', classCode.trim())
                }
                className="w-full py-2.5 px-5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/40 text-[#78350F] text-sm font-bold cursor-pointer transition-colors whitespace-nowrap"
              >
                {portalMode === 'teacher'
                  ? 'Trải nghiệm nhanh Phân hệ Giáo viên (Chế độ Demo)'
                  : 'Vào khám phá ngay không cần đăng nhập (Chế độ Demo)'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
