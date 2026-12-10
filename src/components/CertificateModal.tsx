import { Award, Eye, Printer, Sparkles, X } from 'lucide-react';
import { CertificateRecord, GROWTH_STAGES } from '../data/gdcdData';

interface CertificateModalProps {
  certificate: CertificateRecord | null;
  totalBonus15Min: number;
  fallbackTeacherSignature?: string;
  onSelectSampleLevel?: (level: number) => void;
  onClose: () => void;
}

function CertificateMedalSvg() {
  return (
    <svg viewBox="0 0 64 74" className="w-12 h-14 mx-auto" aria-hidden="true">
      {/* Left & Right Ribbons */}
      <polygon points="22,42 13,70 25,63 31,71 32,45" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
      <polygon points="42,42 51,70 39,63 33,71 32,45" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
      {/* Gold Coin */}
      <circle cx="32" cy="27" r="20" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
      <circle cx="32" cy="27" r="15.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
      {/* Star */}
      <polygon
        points="32,15 35.6,22.4 43.8,23.6 37.9,29.3 39.3,37.4 32,33.6 24.7,37.4 26.1,29.3 20.2,23.6 28.4,22.4"
        fill="#FFFBEB"
      />
    </svg>
  );
}

export function CertificateModal({
  certificate,
  totalBonus15Min,
  fallbackTeacherSignature = '',
  onSelectSampleLevel,
  onClose,
}: CertificateModalProps) {
  if (!certificate) return null;

  const isSample = certificate.id === 'sample';
  const gradeMatch = `${certificate.gradeLabel} ${certificate.className}`.match(/(6|7|8|9)/);
  const gradeNum = gradeMatch ? gradeMatch[1] : '6';
  const classDisplay = certificate.className
    ? `Lớp ${certificate.className.replace(/^Lớp\s*/i, '')}`
    : certificate.gradeLabel;
  const resolvedSignature = certificate.teacherSignatureData || fallbackTeacherSignature || '';
  const signatureScriptName =
    certificate.teacherName
      .replace(/^(Cô|Thầy|GV)\s+/i, '')
      .replace(/\s*\([^)]*\)\s*/g, '')
      .trim() || certificate.teacherName;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2922]/65 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
    >
      <div className="w-full max-w-3xl rounded-[28px] bg-[#FFFBF2] border-[3px] border-[#EAB308] shadow-2xl overflow-hidden print:shadow-none my-auto">
        {/* Top Modal Action Bar (hidden when printing) */}
        <div className="bg-gradient-to-r from-[#78350F] via-[#9A4712] to-[#78350F] px-5 py-3 text-white flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              {isSample
                ? `Bản xem mẫu Giấy Chứng Nhận · Cấp ${certificate.level}`
                : `Giấy Chứng Nhận Thành Tích · Mã ${certificate.code}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold text-amber-200 tabular-nums">
              Tổng cộng 15p: +{totalBonus15Min}đ
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/15 text-amber-100 cursor-pointer"
              aria-label="Đóng giấy chứng nhận"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sample Level Switcher */}
        {isSample && onSelectSampleLevel && (
          <div className="px-6 pt-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
            <span className="text-[11px] font-extrabold text-[#92400E] inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              <span>Xem thử mẫu theo cấp độ:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {GROWTH_STAGES.map((st) => (
                <button
                  key={st.level}
                  type="button"
                  onClick={() => onSelectSampleLevel(st.level)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                    certificate.level === st.level
                      ? 'bg-[#78350F] border-[#78350F] text-white'
                      : 'bg-white hover:bg-amber-50 border-[#DFC29D] text-[#4B280A]'
                  }`}
                >
                  Cấp {st.level}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Parchment Certificate Sheet */}
        <div className="p-4 sm:p-6">
          <div className="relative rounded-2xl border-2 border-[#D4A76A] bg-gradient-to-b from-[#FFFDF8] via-[#FFFBF2] to-[#FEF8EA] px-5 sm:px-9 py-6 sm:py-7 text-center">
            {/* 4 Delicate Gold Corner L-Brackets */}
            <span aria-hidden="true" className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#C58D53]" />
            <span aria-hidden="true" className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#C58D53]" />
            <span aria-hidden="true" className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#C58D53]" />
            <span aria-hidden="true" className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#C58D53]" />

            {/* Top Ribbon Medal */}
            <CertificateMedalSvg />

            {/* Kicker & Title */}
            <div className="mt-2 space-y-2">
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#8C5220]">
                CHƯƠNG TRÌNH GIÁO DỤC CÔNG DÂN THCS · CIVORA
              </p>
              <h2
                id="certificate-modal-title"
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide text-[#78240C]"
              >
                GIẤY CHỨNG NHẬN
              </h2>

              <div className="pt-0.5 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#0F766E] text-white text-[11px] sm:text-xs font-extrabold uppercase tracking-wider shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {isSample ? 'BẢN XEM MẪU THÀNH TÍCH HỌC TẬP' : 'THÀNH TÍCH HỌC TẬP XUẤT SẮC'}
                  </span>
                </span>
              </div>
            </div>

            {/* Inner Warm Parchment Recipient Box */}
            <div className="mt-5 rounded-2xl border border-[#DFC29D] bg-gradient-to-b from-[#FFFDF9] to-[#FDF6E4] px-5 sm:px-8 py-5 sm:py-6 space-y-3 shadow-2xs">
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] text-[#7A4B21]">
                TRÂN TRỌNG TRAO TẶNG HỌC SINH
              </p>

              <div className="space-y-1.5">
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F766E] leading-tight">
                  {certificate.studentName}
                </p>
                <div className="w-16 h-1 rounded-full bg-[#D97706] mx-auto" aria-hidden="true" />
              </div>

              <p className="text-xs sm:text-sm font-extrabold text-[#4B280A]">
                {classDisplay} · Chương trình Giáo dục Công dân Khối {gradeNum}
                <span className="text-[#8C5220] font-bold">
                  {' '}· Cấp {certificate.level} ({certificate.levelName})
                </span>
              </p>

              <p className="text-xs sm:text-sm text-[#5C3412] leading-relaxed max-w-xl mx-auto pt-1">
                Đã hoàn thành xuất sắc chuỗi thử thách rèn luyện phẩm chất công dân, thu thập đủ tinh thể thành tích và được quy đổi{' '}
                <span className="inline-block px-2.5 py-0.5 mx-0.5 rounded-lg bg-[#FEF08A] border border-[#D97706] text-[11px] sm:text-xs font-extrabold text-[#78350F] whitespace-nowrap">
                  +{certificate.bonus15MinPoint} ĐIỂM KIỂM TRA 15 PHÚT
                </span>{' '}
                môn Giáo dục Công dân.
              </p>
            </div>

            {/* Bottom 3-Column Date, Seal & Teacher Signature */}
            <div className="mt-6 pt-2 grid grid-cols-3 items-center gap-3 text-xs">
              <div className="space-y-1 text-center">
                <p className="text-[11px] font-semibold text-[#7A4B21]">Ngày cấp chứng nhận</p>
                <p className="font-mono text-sm font-extrabold text-[#4B280A] tabular-nums">
                  {certificate.issuedDate}
                </p>
                <p className="font-mono text-[10px] text-[#9C622D]">{certificate.code}</p>
              </div>

              {/* Circular Dashed Official Seal */}
              <div className="flex justify-center">
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#D97706] bg-amber-50/40 flex flex-col items-center justify-center text-[#B45309] p-1">
                  <Award className="w-4 h-4 mb-0.5" />
                  <span className="text-[9px] font-extrabold uppercase leading-tight">
                    {isSample ? 'BẢN MẪU' : 'CHỨNG NHẬN'}
                  </span>
                  <span className="text-[8px] font-bold tracking-wider">GDCD · K{gradeNum}</span>
                </div>
              </div>

              <div className="space-y-1 text-center">
                <p className="text-[11px] font-semibold text-[#7A4B21]">Giáo viên bộ môn GDCD</p>
                <div className="h-12 flex items-end justify-center pt-1">
                  {resolvedSignature ? (
                    <img
                      src={resolvedSignature}
                      alt={`Chữ ký của ${certificate.teacherName}`}
                      className="max-h-12 max-w-[164px] object-contain mx-auto select-none"
                    />
                  ) : (
                    <span className="font-signature text-2xl sm:text-[26px] text-[#1E3A8A] leading-none select-none px-2">
                      {signatureScriptName}
                    </span>
                  )}
                </div>
                <div className="border-b border-dotted border-[#C58D53] w-36 mx-auto" />
                <p className="font-extrabold text-[#4B280A] text-xs sm:text-sm pt-0.5">
                  {certificate.teacherName}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 print:hidden">
            {!isSample && (
              <button
                type="button"
                onClick={() => window.print()}
                className="game-btn px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>In / Lưu PDF chứng nhận</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="game-btn px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5D57] text-xs font-extrabold text-white cursor-pointer"
            >
              {isSample ? 'Đóng bản xem mẫu' : 'Nhận chứng nhận (+1đ 15 phút)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
