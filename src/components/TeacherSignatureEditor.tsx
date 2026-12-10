import { Check, Eraser, ImagePlus, PenTool, RotateCcw, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface TeacherSignatureEditorProps {
  classNameLabel: string;
  teacherName: string;
  currentSignatureData?: string;
  saving?: boolean;
  onSave: (nextSignatureData: string) => Promise<void>;
  onClose: () => void;
}

const INK_COLORS = [
  { id: 'navy', label: 'Xanh mực', color: '#1E3A8A' },
  { id: 'black', label: 'Đen mực', color: '#0F172A' },
  { id: 'brown', label: 'Nâu trầm', color: '#4B280A' },
];

export function TeacherSignatureEditor({
  classNameLabel,
  teacherName,
  currentSignatureData = '',
  saving = false,
  onSave,
  onClose,
}: TeacherSignatureEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [inkColor, setInkColor] = useState('#1E3A8A');
  const [hasDrawnStroke, setHasDrawnStroke] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string>('');
  const [localError, setLocalError] = useState('');

  // Render existing signature onto canvas on mount if no upload override
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnStroke(false);
    setUploadedPreview('');
    setLocalError('');

    if (currentSignatureData) {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height, 1);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      };
      img.src = currentSignatureData;
    }
  }, [currentSignatureData, classNameLabel]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (uploadedPreview) {
      setUploadedPreview('');
    }
    if (!hasDrawnStroke && currentSignatureData) {
      // Clear previous saved bitmap when teacher starts drawing a fresh stroke
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    drawingRef.current = true;
    lastPointRef.current = pt;
    setHasDrawnStroke(true);
    setLocalError('');

    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawnStroke(false);
    setUploadedPreview('');
    setLocalError('');
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLocalError('Vui lòng chọn tệp ảnh PNG, JPG hoặc WebP.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = 360;
        off.height = 120;
        const ctx = off.getContext('2d');
        if (!ctx) return;

        const pad = 8;
        const maxW = off.width - pad * 2;
        const maxH = off.height - pad * 2;
        const scale = Math.min(maxW / img.width, maxH / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.clearRect(0, 0, off.width, off.height);
        ctx.drawImage(img, (off.width - w) / 2, (off.height - h) / 2, w, h);

        let dataUrl = off.toDataURL('image/png');
        if (dataUrl.length > 60000) {
          dataUrl = off.toDataURL('image/webp', 0.82);
        }
        if (dataUrl.length > 62000) {
          setLocalError('Ảnh chữ ký vẫn hơi nặng. Thầy/cô hãy chọn ảnh nhỏ hơn hoặc ký trực tiếp trên khung.');
          return;
        }

        // Mirror onto visible canvas too
        const vis = canvasRef.current;
        if (vis) {
          const vCtx = vis.getContext('2d');
          if (vCtx) {
            vCtx.clearRect(0, 0, vis.width, vis.height);
            vCtx.drawImage(off, 0, 0);
          }
        }
        setUploadedPreview(dataUrl);
        setHasDrawnStroke(true);
        setLocalError('');
      };
      img.onerror = () => {
        setLocalError('Không đọc được ảnh chữ ký này. Thầy/cô thử ảnh khác nhé.');
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSignature = async () => {
    setLocalError('');
    if (uploadedPreview) {
      await onSave(uploadedPreview);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!hasDrawnStroke) {
      setLocalError('Thầy/cô hãy ký tên vào khung hoặc tải ảnh chữ ký trước khi lưu.');
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    if (dataUrl.length > 62000) {
      const compact = canvas.toDataURL('image/webp', 0.85);
      await onSave(compact);
      return;
    }
    await onSave(dataUrl);
  };

  const handleClearSaved = async () => {
    setLocalError('');
    handleClearCanvas();
    await onSave('');
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#FFFDF7] to-[#FEF7E6] border-2 border-[#C58D53] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6C9A2] pb-3">
        <div>
          <p className="text-xs font-extrabold text-[#4B280A] inline-flex items-center gap-1.5">
            <PenTool className="w-4 h-4 text-amber-700" />
            <span>Chữ ký Giáo viên bộ môn GDCD · Lớp {classNameLabel}</span>
          </p>
          <p className="text-[11px] text-[#7A4B21] mt-0.5">
            Chữ ký này sẽ tự động hiển thị trên mọi Giấy chứng nhận mà học sinh lớp {classNameLabel} nhận được.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-amber-100 text-[#5C3412] cursor-pointer"
          aria-label="Đóng khung chữ ký giáo viên"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Canvas / Upload */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#5C3412]">Màu mực ký:</span>
              {INK_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setInkColor(c.color)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                    inkColor === c.color
                      ? 'bg-white border-amber-500 text-[#0F2922] shadow-2xs'
                      : 'bg-amber-50/60 border-amber-200 text-[#7A4B21]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: c.color }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUploadImage}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-[#C58D53] text-[11px] font-bold text-[#4B280A] inline-flex items-center gap-1 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-teal-700" />
                <span>Tải ảnh chữ ký</span>
              </button>
              <button
                type="button"
                onClick={handleClearCanvas}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ký lại</span>
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl border-2 border-dashed border-[#C58D53] bg-white overflow-hidden">
            <canvas
              ref={canvasRef}
              width={360}
              height={120}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full h-32 sm:h-36 touch-none cursor-crosshair block"
            />
            {!hasDrawnStroke && !currentSignatureData && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-400">
                Kéo chuột hoặc dùng ngón tay ký trực tiếp vào khung này...
              </div>
            )}
          </div>

          {localError && (
            <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {localError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {currentSignatureData ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleClearSaved()}
                className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-300 text-xs font-bold text-rose-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Gỡ ảnh chữ ký (dùng chữ ký mặc định)</span>
              </button>
            ) : (
              <span className="text-[11px] text-[#7A4B21] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Nếu chưa ký tay, hệ thống tự tạo chữ ký thư pháp theo tên GV.</span>
              </span>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveSignature()}
              className="game-btn px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Đang lưu...' : `Lưu chữ ký lớp ${classNameLabel}`}</span>
            </button>
          </div>
        </div>

        {/* Right: Certificate Live Preview */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DFC29D] bg-white p-4 text-center space-y-2">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
            Xem trước trên Giấy chứng nhận
          </p>
          <div className="rounded-xl border border-[#DFC29D] bg-gradient-to-b from-[#FFFDF8] to-[#FEF8EA] py-4 px-3 space-y-1">
            <p className="text-[11px] font-semibold text-[#7A4B21]">Giáo viên bộ môn GDCD</p>
            <div className="h-12 flex items-end justify-center">
              {uploadedPreview || (!hasDrawnStroke && currentSignatureData) ? (
                <img
                  src={uploadedPreview || currentSignatureData}
                  alt="Xem trước chữ ký giáo viên"
                  className="max-h-12 max-w-[160px] object-contain mx-auto"
                />
              ) : hasDrawnStroke ? (
                <span className="text-[11px] font-bold text-teal-800 italic">
                  (Đã vẽ chữ ký mới — bấm Lưu để áp dụng)
                </span>
              ) : (
                <span className="font-signature text-2xl text-[#1E3A8A] leading-none px-2">
                  {teacherName.replace(/^(Cô|Thầy|GV)\s+/i, '').replace(/\s*\([^)]*\)\s*/g, '').trim() || teacherName}
                </span>
              )}
            </div>
            <div className="border-b border-dotted border-[#C58D53] w-36 mx-auto" />
            <p className="font-extrabold text-[#4B280A] text-xs pt-0.5">{teacherName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
