import { BookOpen, Compass, GraduationCap, HelpCircle, LogIn, Music, Send, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import civoraAiMascot from '../assets/images/civora_ai_robot_mascot_1796806555218.jpg';
import { Realm, StudentProgressState } from './types';

interface CivoraAiAssistantModalProps {
  mode: 'ai' | 'guide' | null;
  student: StudentProgressState;
  realms: Realm[];
  musicEnabled?: boolean;
  onToggleMusic?: () => void;
  onOpenGuide?: () => void;
  onOpenTeacherPortal?: () => void;
  onOpenLoginPortal?: () => void;
  onClose: () => void;
  onFocusRealm: (realmId: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

function buildSmartReply(query: string, student: StudentProgressState, realms: Realm[]): string {
  const q = query.toLowerCase();
  const nextRealm =
    realms
      .slice()
      .sort((a, b) => a.order - b.order)
      .find(
        (r) =>
          student.unlockedRealmIds.includes(r.id) &&
          !student.completedGateRealmIds.includes(r.id)
      ) || realms[0];

  if (q.includes('tôn trọng') || q.includes('khác biệt')) {
    return 'Tôn trọng sự khác biệt là biết lắng nghe, thừa nhận và trân trọng những nét riêng tích cực về tính cách, sở thích, hoàn cảnh và văn hóa của mọi người — không chê bai hay kỳ thị. Em hãy khám phá Miền Đất Tôn Trọng để thử sức nhé!';
  }
  if (q.includes('yêu thương') || q.includes('nhân ái') || q.includes('sẻ chia')) {
    return 'Yêu thương con người thể hiện qua sự quan tâm, đồng cảm và hành động giúp đỡ thiết thực với người thân, bạn bè và người gặp khó khăn. Thung Lũng Yêu Thương có rất nhiều tình huống hay đang chờ em!';
  }
  if (q.includes('trung thực') || q.includes('dối') || q.includes('nhận lỗi')) {
    return 'Trung thực là tôn trọng sự thật, dũng cảm nhận lỗi khi sai và không gian lận trong học tập. Hãy ghé Thành Trì Trung Thực để rèn bản lĩnh chính trực nha!';
  }
  if (q.includes('chữ tín') || q.includes('hứa') || q.includes('hẹn')) {
    return 'Giữ chữ tín là coi trọng lòng tin của mọi người đối với mình, luôn thực hiện đúng lời hứa và đúng hẹn. Nếu gặp việc bất khả kháng, hãy chủ động báo sớm và tìm cách khắc phục nhé!';
  }
  if (q.includes('trách nhiệm') || q.includes('bổn phận')) {
    return 'Sống có trách nhiệm nghĩa là hoàn thành tốt việc học, phụ giúp gia đình, giữ gìn kỷ luật lớp học và góp phần xây dựng cộng đồng văn minh tại Phố Trách Nhiệm.';
  }
  if (q.includes('di sản') || q.includes('văn miếu') || q.includes('văn hóa')) {
    return 'Di sản văn hóa gồm di sản vật thể (Văn Miếu, di tích, trống đồng) và phi vật thể (dân ca, lễ hội). Học sinh lớp 7 bảo tồn di sản bằng cách không viết vẽ bậy, giữ vệ sinh khi tham quan và tự hào giới thiệu văn hóa quê hương!';
  }
  if (q.includes('thiên nhiên') || q.includes('sinh thái') || q.includes('môi trường') || q.includes('rác')) {
    return 'Bảo vệ thiên nhiên bắt đầu từ việc nhỏ mỗi ngày: giảm đồ nhựa dùng một lần, phân loại rác tái chế, tiết kiệm điện nước và trồng thêm cây xanh tại Đảo Sinh Thái!';
  }
  if (q.includes('nhiệm vụ') || q.includes('làm gì') || q.includes('tiếp theo') || q.includes('xu')) {
    return `Hiện em đang có ${student.coins} Xu và ${student.xp} XP. Gợi ý tuyệt nhất lúc này là tiếp tục chinh phục "${nextRealm?.name || 'Miền Đất Tôn Trọng'}" để mở khóa vùng đất kế tiếp và nhận thêm huy hiệu nhé!`;
  }
  return `Chào ${student.studentName}! Em có thể hỏi mình về 7 chủ đề GDCD 7 (tôn trọng, yêu thương, trung thực, giữ chữ tín, trách nhiệm, di sản văn hóa, bảo vệ thiên nhiên) hoặc hỏi "Hôm nay nên làm nhiệm vụ gì?".`;
}

export function CivoraAiAssistantModal({
  mode,
  student,
  realms,
  musicEnabled = false,
  onToggleMusic,
  onOpenGuide,
  onOpenTeacherPortal,
  onOpenLoginPortal,
  onClose,
  onFocusRealm,
}: CivoraAiAssistantModalProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Chào ${student.studentName}! Mình là Trợ lý AI CIVORA. Em muốn hỏi bài GDCD 7 hay cần gợi ý nhiệm vụ khám phá trên Đảo 3D nào?`,
    },
  ]);

  if (!mode) return null;

  const nextActiveRealm =
    realms
      .slice()
      .sort((a, b) => a.order - b.order)
      .find(
        (r) =>
          student.unlockedRealmIds.includes(r.id) &&
          !student.completedGateRealmIds.includes(r.id)
      ) || realms[0];

  const sendQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = buildSmartReply(trimmed, student, realms);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: reply },
    ]);
    setInput('');
  };

  if (mode === 'guide') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border-[3px] border-[#E7C278] bg-[#FFF9EC] shadow-2xl">
          <div className="flex items-center justify-between bg-[#0E4B53] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-5 w-5 text-[#FBD26B]" />
              <h2 className="font-display text-lg font-black">Hướng dẫn Phiêu lưu CIVORA</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-white/80 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-3 p-5 text-xs leading-relaxed text-[#4E3A26]">
            <div className="rounded-2xl border border-[#EADBB8] bg-white p-3.5">
              <p className="font-black text-[#0E4B53]">1. Điều khiển Đảo 3D CIVORA</p>
              <p className="mt-1">
                Kéo chuột để di chuyển quanh đảo, cuộn chuột để phóng to/thu nhỏ, giữ chuột phải để xoay góc nhìn và nhấn nút Toàn cảnh ở góc trên bên phải để trở về góc nhìn rộng.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EADBB8] bg-white p-3.5">
              <p className="font-black text-[#A34218]">2. Mở khóa tuần tự 7 Vùng đất GDCD 7</p>
              <p className="mt-1">
                Nhấn vào các marker 3D trên đảo để mở bảng thông tin nổi và chọn <strong>Khám phá ngay</strong>. Hoàn thành bài học, tình huống thực tế và vượt qua Cổng Chinh Phục để nhận Xu, XP, Huy hiệu và mở vùng đất tiếp theo!
              </p>
            </div>
            <div className="rounded-2xl border border-[#EADBB8] bg-white p-3.5">
              <p className="font-black text-[#22A853]">3. Theo dõi Hộ chiếu & Thành tích</p>
              <p className="mt-1">
                Xem avatar, cấp độ, lịch sử Xu, huy hiệu tại mục <strong>Hộ chiếu</strong>; đổi vật phẩm tại <strong>Nhiệm vụ</strong>; và xem bảng xếp hạng lớp tại <strong>Thành tích</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-gradient-to-b from-[#FFAA33] to-[#E66A0F] py-2.5 text-sm font-black text-white shadow"
            >
              Đã hiểu, bắt đầu khám phá!
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 w-[min(370px,92vw)] overflow-hidden rounded-3xl border-[3px] border-[#E7C278] bg-[#FFF9EC] shadow-2xl lg:left-[132px]">
      <div className="flex items-center justify-between bg-[#0E4B53] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#7CE3FF] bg-[#B4EBFA] shadow-sm">
            <img
              src={civoraAiMascot}
              alt="Trợ lý AI CIVORA"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-black leading-tight">Trợ lý AI CIVORA</p>
            <p className="text-[10px] font-bold text-[#FBD26B]">Đồng hành học GDCD Lớp 7</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1.5 text-white/80 hover:bg-white/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Utility Shortcuts (Guide, Music, Teacher Portal, Cloud) */}
      <div className="grid grid-cols-4 gap-1.5 border-b border-[#EFE1C0] bg-[#FAF0D7] px-3 py-2 text-[10.5px] font-extrabold">
        {onOpenGuide && (
          <button
            type="button"
            onClick={onOpenGuide}
            className="flex items-center justify-center gap-1 rounded-xl border border-[#E4CFA6] bg-white px-2 py-1.5 text-[#0E4B53] hover:bg-[#FFF8E4]"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span>Hướng dẫn</span>
          </button>
        )}
        {onToggleMusic && (
          <button
            type="button"
            onClick={onToggleMusic}
            className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 ${
              musicEnabled
                ? 'border-[#0E4B53] bg-[#0E4B53] text-[#FBD26B]'
                : 'border-[#E4CFA6] bg-white text-[#0E4B53] hover:bg-[#FFF8E4]'
            }`}
          >
            <Music className="h-3.5 w-3.5 shrink-0" />
            <span>Nhạc</span>
          </button>
        )}
        {onOpenTeacherPortal && (
          <button
            type="button"
            onClick={onOpenTeacherPortal}
            className="flex items-center justify-center gap-1 rounded-xl border border-[#0E4B53] bg-[#0E4B53] px-2 py-1.5 text-[#FBD26B] hover:bg-[#13606A]"
          >
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            <span>Giáo viên</span>
          </button>
        )}
        {onOpenLoginPortal && (
          <button
            type="button"
            onClick={onOpenLoginPortal}
            className="flex items-center justify-center gap-1 rounded-xl border border-[#E4CFA6] bg-white px-2 py-1.5 text-[#5C3415] hover:bg-[#FFF8E4]"
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" />
            <span>Cloud</span>
          </button>
        )}
      </div>

      {/* Chat Messages */}
      <div className="max-h-64 space-y-2.5 overflow-y-auto p-3.5 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#0E4B53] font-semibold text-white'
                  : 'border border-[#EADBB8] bg-white font-medium text-[#3B2614]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Study Prompts */}
      <div className="flex flex-wrap gap-1.5 border-t border-[#EFE1C0] bg-[#FAF0D7] px-3 py-2">
        {[
          'Hôm nay nên làm nhiệm vụ gì?',
          'Tôn trọng sự khác biệt là gì?',
          'Cách bảo vệ di sản văn hóa?',
        ].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            className="rounded-full border border-[#E2C98E] bg-white px-2.5 py-1 text-[11px] font-bold text-[#0E4B53] transition hover:bg-[#FFF5DA]"
          >
            {q}
          </button>
        ))}
        {nextActiveRealm && (
          <button
            type="button"
            onClick={() => {
              onFocusRealm(nextActiveRealm.id);
              onClose();
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[#22A853] px-2.5 py-1 text-[11px] font-black text-white"
          >
            <Compass className="h-3 w-3" />
            Đến {nextActiveRealm.name}
          </button>
        )}
      </div>

      {/* Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 border-t border-[#EFE1C0] bg-white p-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi bài GDCD 7 (trung thực, chữ tín...)"
          className="min-w-0 flex-1 rounded-full border border-[#E5D4AF] bg-[#FFFDF8] px-3.5 py-2 text-xs font-medium text-[#3B2614] focus:border-[#0E4B53] focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFAA33] to-[#E66A0F] text-white shadow transition hover:brightness-105"
          aria-label="Gửi câu hỏi"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

// Reusable Brand Logo SVG: Open Book + Sprouting Green Leaves (Matching Reference Top-Left Logo!)
export function CivoraBookLeafLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex h-11 w-12 items-center justify-center">
        <BookOpen className="h-8 w-8 text-[#FBD26B] drop-shadow-sm" />
        <Sparkles className="absolute -top-0.5 right-0.5 h-3.5 w-3.5 text-[#7AE582]" />
        <span className="absolute -top-1 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full rounded-bl-none bg-gradient-to-tr from-[#22A853] to-[#86EFAC] shadow-sm" />
      </div>
      <p
        className={`font-display font-black tracking-wide text-white ${
          compact ? 'text-sm leading-none' : 'mt-0.5 text-lg leading-none'
        }`}
      >
        CIVORA
      </p>
      {!compact && (
        <p className="mt-1 text-[10px] font-bold leading-tight text-[#CBE7E5]">
          Thế giới
          <br />
          Công dân nhí
        </p>
      )}
    </div>
  );
}
