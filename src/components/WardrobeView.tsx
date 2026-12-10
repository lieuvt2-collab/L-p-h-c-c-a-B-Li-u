import { ArrowLeft, Award, Check, Eye, Gem, ShieldCheck } from 'lucide-react';
import { CertificateRecord, WARDROBE_ITEMS, WardrobeItem } from '../data/gdcdData';
import { MascotAvatarSvg, SailboatSvg } from './IslandIllustrations';

interface WardrobeViewProps {
  crystals: number;
  ownedIds: string[];
  equippedHat: boolean;
  equippedGlasses: boolean;
  equippedBoatId: string;
  equippedTitle: string;
  certificates?: CertificateRecord[];
  bonus15MinPoints?: number;
  currentLevel?: number;
  onBuyOrEquip: (item: WardrobeItem) => void;
  onExchangeCrystals?: () => void;
  onOpenCertificate?: (cert: CertificateRecord) => void;
  onPreviewSampleCertificate?: () => void;
  onBack: () => void;
}

export function WardrobeView({
  crystals,
  ownedIds,
  equippedHat,
  equippedGlasses,
  equippedBoatId,
  equippedTitle,
  certificates = [],
  bonus15MinPoints = 0,
  currentLevel = 1,
  onBuyOrEquip,
  onExchangeCrystals,
  onOpenCertificate,
  onPreviewSampleCertificate,
  onBack,
}: WardrobeViewProps) {
  const boatAccent =
    equippedBoatId === 'w-boat-2'
      ? '#FB923C'
      : equippedBoatId === 'w-boat-1'
        ? '#2DD4BF'
        : '#FACC15';

  const isItemEquipped = (item: WardrobeItem): boolean => {
    if (item.id === 'w-hat-1') return equippedHat;
    if (item.id === 'w-hat-2') return equippedGlasses;
    if (item.id === 'w-boat-1' || item.id === 'w-boat-2') return equippedBoatId === item.id;
    return equippedTitle === item.name;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
          <span>Về Thế giới CIVORA</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-xs sm:text-sm font-extrabold text-emerald-900 tabular-nums shadow-xs">
            <Award className="w-4 h-4 text-emerald-600" />
            Điểm 15 phút: +{bonus15MinPoints}đ ({certificates.length} chứng nhận)
          </span>
          <span className="civora-wood-panel inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-sm font-extrabold text-[#4B280A] tabular-nums shadow-xs">
            <Gem className="w-4 h-4 text-purple-600" />
            Kim cương hiện có: {crystals}
          </span>
        </div>
      </div>

      {/* Preview Showcase */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-[#FFF6E5] to-emerald-50/70 border-2 border-[#C58D53] shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="p-3.5 rounded-2xl bg-white border-2 border-[#D4A66A] shadow-sm">
            <MascotAvatarSvg hasHat={equippedHat} hasGlasses={equippedGlasses} size={68} />
          </div>
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#99531A]">
              TỦ ĐỒ THÁM HIỂM CÔNG DÂN
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2922] mt-0.5">
              Trang bị Linh vật &amp; Thuyền buồm
            </h1>
            <p className="text-sm text-[#5C3412] mt-1">
              Danh hiệu hiện tại:{' '}
              <span className="font-extrabold text-[#0F2922]">{equippedTitle}</span> ·{' '}
              <span className="font-extrabold text-emerald-700">Cấp độ {currentLevel}</span>
            </p>
          </div>
        </div>

        <div className="px-5 py-3 rounded-2xl bg-gradient-to-b from-sky-100 to-cyan-100 border-2 border-[#8C5220]/40 shadow-inner">
          <SailboatSvg boatAccent={boatAccent} />
        </div>
      </div>

      {/* Exchange 100 Kim cương -> +100 Điểm + 1 Giấy chứng nhận theo cấp + 1 điểm 15 phút */}
      {onExchangeCrystals && (
        <div className="rounded-2xl bg-gradient-to-r from-[#FDF8FF] via-white to-[#FFF8EB] border-2 border-purple-300 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-sm font-extrabold text-purple-950 inline-flex items-center gap-1.5">
              <Gem className="w-4 h-4 text-purple-600 shrink-0" />
              Đổi Kim cương ({crystals}/100) → Giấy chứng nhận Cấp {currentLevel} &amp; +1đ 15 phút
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Khi đủ 100 Kim cương, bấm đổi sẽ nhận ngay <strong>+100 Điểm</strong>, xuất{' '}
              <strong>1 Giấy chứng nhận theo cấp</strong> và cộng <strong>+1 điểm vào Điểm 15 phút</strong>!
            </p>
          </div>
          <button
            type="button"
            disabled={crystals < 100}
            onClick={onExchangeCrystals}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all ${
              crystals >= 100
                ? 'bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-105 border-2 border-emerald-900 text-white shadow-sm cursor-pointer'
                : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {crystals >= 100
              ? 'Đổi 100 Kim cương → Nhận Giấy chứng nhận (+1đ 15p)'
              : `Còn thiếu ${100 - crystals} Kim cương`}
          </button>
        </div>
      )}

      {/* Certificate Collection */}
      <div className="rounded-3xl bg-[#FFFDF7] border-2 border-[#D4A66A] shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAD6B3] pb-3.5">
          <div>
            <p className="text-xs font-extrabold text-[#99531A] uppercase tracking-wide inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-600" />
              Bộ sưu tập Giấy chứng nhận theo cấp &amp; Điểm cộng 15 phút
            </p>
            <p className="text-xs text-[#5C3412] mt-0.5">
              Mỗi lần đổi đủ 100 Kim cương sẽ cấp 1 giấy chứng nhận theo cấp hiện tại và cộng +1 điểm vào điểm 15 phút môn GDCD.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onPreviewSampleCertificate && (
              <button
                type="button"
                onClick={onPreviewSampleCertificate}
                className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Xem mẫu Giấy chứng nhận</span>
              </button>
            )}
            <span className="px-3.5 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold tabular-nums">
              Tổng cộng thêm: +{bonus15MinPoints} điểm 15 phút
            </span>
          </div>
        </div>

        {certificates.length === 0 ? (
          <div className="rounded-2xl bg-amber-50/70 border border-[#DFC29D] px-4 py-3.5 text-xs text-[#5C3412] font-medium">
            Chưa có giấy chứng nhận nào. Cậu hãy tích lũy đủ <strong>100 Kim cương</strong> ở Kho Trò chơi rồi nhấn nút đổi ở trên để nhận Giấy chứng nhận đầu tiên nhé!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="rounded-2xl border-2 border-[#D4A66A] bg-gradient-to-b from-[#FFFBF2] to-white p-4 space-y-2.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-200/80 text-[#4B280A]">
                    Cấp độ {cert.level}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800">
                    +{cert.bonus15MinPoint}đ 15 phút
                  </span>
                </div>
                <p className="font-display text-sm font-extrabold text-[#0F2922]">
                  {cert.levelName}
                </p>
                <p className="text-[11px] text-[#7A4B21]">
                  Mã: <span className="font-mono font-bold text-[#4B280A]">{cert.code}</span> ·{' '}
                  {cert.issuedDate}
                </p>
                {onOpenCertificate && (
                  <button
                    type="button"
                    onClick={() => onOpenCertificate(cert)}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-amber-50 border-2 border-[#C58D53] text-xs font-extrabold text-[#4B280A] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    <span>Mở xem &amp; In chứng nhận</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {WARDROBE_ITEMS.map((item) => {
          const owned = ownedIds.includes(item.id);
          const equipped = isItemEquipped(item);
          const canAfford = crystals >= item.costCrystals;

          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-white border-2 p-5 flex flex-col justify-between space-y-4 transition-colors shadow-xs ${
                equipped
                  ? 'border-emerald-400 bg-emerald-50/20'
                  : 'border-[#DFC29D] hover:border-[#B5773C]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: item.accentColor }}
                    className="px-2.5 py-0.5 rounded-lg border border-black/10 text-[11px] font-extrabold text-[#4B280A]"
                  >
                    {item.category}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1 tabular-nums">
                    <Gem className="w-3.5 h-3.5 text-purple-600" />
                    {item.costCrystals}
                  </span>
                </div>
                <h2 className="font-display text-lg font-extrabold text-[#0F2922] mt-3">
                  {item.name}
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.description}</p>
              </div>

              <button
                type="button"
                disabled={!owned && !canAfford}
                onClick={() => onBuyOrEquip(item)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold border-2 inline-flex items-center justify-center gap-1.5 transition-all ${
                  equipped
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900 cursor-pointer'
                    : owned
                      ? 'bg-amber-50 hover:bg-amber-100 border-[#C58D53] text-[#4B280A] cursor-pointer'
                      : canAfford
                        ? 'bg-gradient-to-b from-[#0F766E] to-[#0F2922] hover:brightness-110 border-[#064E3B] text-white cursor-pointer'
                        : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {equipped ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Đang trang bị (Nhấn để tháo)</span>
                  </>
                ) : owned ? (
                  <span>Trang bị ngay</span>
                ) : canAfford ? (
                  <span>Mở khóa ({item.costCrystals} Kim cương)</span>
                ) : (
                  <span>Cần thêm {item.costCrystals - crystals} Kim cương</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
