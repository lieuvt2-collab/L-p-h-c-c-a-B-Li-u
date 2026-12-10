import { AlertTriangle, ArrowLeft, CheckCircle2, EyeOff, RotateCcw, ShieldAlert } from 'lucide-react';
import { GradeLevel } from '../data/gdcdData';

interface FocusRulesViewProps {
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  joinedClassName?: string;
  onBack: () => void;
}

export function FocusRulesView({
  selectedGrade = 6,
  lockedGrade = null,
  joinedClassName,
  onBack,
}: FocusRulesViewProps) {
  const activeGrade = lockedGrade ?? selectedGrade;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="game-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Thế giới CIVORA</span>
        </button>

        <span className="px-3.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-extrabold text-rose-800">
          {joinedClassName ? `Lớp ${joinedClassName}` : `Khối Lớp ${activeGrade}`} · Quy tắc bắt buộc
        </span>
      </div>

      {/* Warning Hero Card */}
      <section className="island-card rounded-3xl bg-gradient-to-br from-rose-50 via-white to-amber-50/70 border-[3px] border-rose-400 p-6 sm:p-8 space-y-5 shadow-md">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
              LƯU Ý KHI ĐĂNG NHẬP VÀO HỌC CIVORA · GDCD
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] leading-tight">
              Lưu ý: Không chuyển tab khác (thoát tab sẽ xóa điểm về 0)
            </h1>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-rose-200 text-sm text-slate-800 leading-relaxed">
          Ngay sau khi đăng nhập vào ứng dụng CIVORA để học bài, vượt 10 ải hoặc chơi trò chơi GDCD, hệ thống tự động
          bật chế độ <strong>chống chuyển tab</strong> để đảm bảo sự trung thực và tập trung tuyệt đối.
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-rose-50/90 border border-rose-200 space-y-2">
            <p className="text-xs font-extrabold text-rose-900 inline-flex items-center gap-1.5">
              <EyeOff className="w-4 h-4 text-rose-600" />
              <span>Điều gì xảy ra nếu chuyển tab hoặc thu nhỏ trình duyệt?</span>
            </p>
            <ul className="space-y-1.5 text-xs text-rose-950 leading-relaxed">
              <li>· Toàn bộ <strong>Điểm tuần</strong> sẽ bị xóa ngay về <strong>0</strong>.</li>
              <li>· Toàn bộ <strong>Sao ★</strong> và <strong>Kim cương 💎</strong> đang có bị đưa về <strong>0</strong>.</li>
              <li>· Toàn bộ <strong>tiến độ bài học (10 ải)</strong>, <strong>nhật ký</strong> và <strong>chứng nhận</strong> bị đặt lại từ đầu.</li>
              <li>· Màn hình tự động quay về Bản đồ chính và hiển thị cảnh báo vi phạm.</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-2">
            <p className="text-xs font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Cách học an toàn để giữ trọn điểm số:</span>
            </p>
            <ul className="space-y-1.5 text-xs text-emerald-950 leading-relaxed">
              <li>· Chỉ mở duy nhất tab <strong>CIVORA · Thế giới GDCD</strong> trong suốt buổi học.</li>
              <li>· Không mở thêm tab tìm kiếm, mạng xã hội hoặc ứng dụng khác song song.</li>
              <li>· Vượt tuần tự từng <strong>Bài</strong> từ <strong>Ải 1 đến Ải 10</strong> (lộ trình 2 tuần) để nhận +1 Sao/ải.</li>
              <li>· Đủ <strong>100 Kim cương</strong> mở Tủ đồ để đổi <strong>+100 Điểm</strong>, <strong>Giấy chứng nhận</strong> &amp; <strong>+1đ 15 phút</strong>.</li>
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs text-amber-950">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Ngoại lệ hệ thống:</strong> Thao tác bấm <em>Đăng nhập Google</em> mở cửa sổ xác
            thực của nhà trường/Google hoặc nhấn <em>Đăng xuất</em> sẽ không bị tính là vi phạm chuyển tab.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <RotateCcw className="w-4 h-4 text-rose-600" />
            <span>Thoát tab = Tính lại từ đầu (0 Sao · 0 Kim cương · 0 Điểm)</span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="game-btn px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-sm font-extrabold text-white cursor-pointer"
          >
            Đã hiểu quy tắc → Vào Bản đồ Lớp {activeGrade}
          </button>
        </div>
      </section>
    </div>
  );
}
