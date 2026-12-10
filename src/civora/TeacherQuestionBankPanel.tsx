import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Filter,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CognitiveLevel,
  LessonContent,
  MatchingPair,
  Question,
  QuestionType,
  Realm,
} from './types';

interface TeacherQuestionBankPanelProps {
  realms: Realm[];
  lessons: LessonContent[];
  questions: Question[];
  onSaveQuestion: (question: Question) => void;
  onDeleteQuestion: (questionId: string) => void;
  onBulkImportQuestions: (newQuestions: Question[]) => void;
  onNotify: (message: string) => void;
}

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Trắc nghiệm 4 phương án',
  'true-false': 'Đúng / Sai',
  'multi-select': 'Chọn nhiều đáp án',
  matching: 'Ghép nối',
  'fill-blank': 'Điền từ',
  scenario: 'Câu hỏi tình huống',
};

const COGNITIVE_LEVELS: CognitiveLevel[] = [
  'Nhận biết',
  'Thông hiểu',
  'Vận dụng',
  'Vận dụng cao',
];

const QUESTION_TYPES: QuestionType[] = [
  'mcq',
  'true-false',
  'multi-select',
  'matching',
  'fill-blank',
  'scenario',
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeCognitiveLevel(raw: string): CognitiveLevel {
  const s = raw.trim().toLowerCase();
  if (s.includes('cao')) return 'Vận dụng cao';
  if (s.includes('vận dụng') || s.includes('van dung')) return 'Vận dụng';
  if (s.includes('thông hiểu') || s.includes('thong hieu')) return 'Thông hiểu';
  return 'Nhận biết';
}

function normalizeQuestionType(raw: string): QuestionType {
  const s = raw.trim().toLowerCase();
  if (s.includes('true') || s.includes('đúng') || s.includes('dung')) return 'true-false';
  if (s.includes('multi') || s.includes('nhiều') || s.includes('nhieu')) return 'multi-select';
  if (s.includes('match') || s.includes('ghép') || s.includes('ghep')) return 'matching';
  if (s.includes('fill') || s.includes('điền') || s.includes('dien')) return 'fill-blank';
  if (s.includes('scenario') || s.includes('tình huống') || s.includes('tinh huong')) return 'scenario';
  return 'mcq';
}

async function extractTextFromDocx(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  // Check PK zip signature
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    return new TextDecoder('utf-8').decode(bytes);
  }
  // Locate local file header for "word/document.xml"
  const view = new DataView(buffer);
  let offset = 0;
  const decoder = new TextDecoder('utf-8');
  while (offset + 30 < bytes.length) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break;
    const compressionMethod = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const fileNameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameBytes = bytes.slice(offset + 30, offset + 30 + fileNameLen);
    const fileName = decoder.decode(nameBytes);
    const dataStart = offset + 30 + fileNameLen + extraLen;
    const dataEnd = dataStart + compressedSize;

    if (fileName === 'word/document.xml' && compressedSize > 0 && dataEnd <= bytes.length) {
      const slice = bytes.slice(dataStart, dataEnd);
      let xmlText = '';
      if (compressionMethod === 0) {
        xmlText = decoder.decode(slice);
      } else if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
        try {
          const stream = new Blob([slice])
            .stream()
            .pipeThrough(new DecompressionStream('deflate-raw'));
          xmlText = await new Response(stream).text();
        } catch {
          xmlText = '';
        }
      }
      if (xmlText) {
        return xmlText
          .replace(/<\/w:p>/g, '\n')
          .replace(/<[^>]+>/g, '')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .trim();
      }
    }
    if (compressedSize === 0) break;
    offset = dataEnd;
  }
  return decoder.decode(bytes);
}

function parseWordStructuredText(
  rawText: string,
  lessonId: string,
  realmId: string,
  defaultLevel: CognitiveLevel
): Question[] {
  const blocks = rawText
    .replace(/\r\n/g, '\n')
    .split(/(?=^(?:Câu|Cau)\s*\d+\s*[:.])/gim)
    .map((b) => b.trim())
    .filter(Boolean);

  const imported: Question[] = [];
  blocks.forEach((block, idx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const firstLine = lines[0].replace(/^(?:Câu|Cau)\s*\d+\s*[:.]\s*/i, '').trim();
    const options: string[] = [];
    let answerRaw = '';
    let explanation = 'Xem lại kiến thức trọng tâm của bài học GDCD 7.';
    let level: CognitiveLevel = defaultLevel;

    for (let i = 1; i < lines.length; i += 1) {
      const line = lines[i];
      const optMatch = line.match(/^([A-D])[.)]\s*(.+)$/i);
      if (optMatch) {
        options.push(optMatch[2].trim());
        continue;
      }
      const ansMatch = line.match(/^(?:Đáp án|Dap an|ĐA|Answer)\s*[:.]\s*(.+)$/i);
      if (ansMatch) {
        answerRaw = ansMatch[1].trim();
        continue;
      }
      const expMatch = line.match(/^(?:Giải thích|Giai thich|HD)\s*[:.]\s*(.+)$/i);
      if (expMatch) {
        explanation = expMatch[1].trim();
        continue;
      }
      const lvlMatch = line.match(/^(?:Mức độ|Muc do)\s*[:.]\s*(.+)$/i);
      if (lvlMatch) {
        level = normalizeCognitiveLevel(lvlMatch[1]);
      }
    }

    if (!firstLine) return;

    const nowId = `q-word-${Date.now()}-${idx}`;
    if (options.length >= 2) {
      const upper = answerRaw.toUpperCase();
      const letters = ['A', 'B', 'C', 'D'];
      const multiLetters = upper
        .split(/[,;\s]+/)
        .map((c) => letters.indexOf(c))
        .filter((i) => i >= 0 && i < options.length);

      if (multiLetters.length > 1) {
        imported.push({
          id: nowId,
          realmId,
          lessonId,
          type: 'multi-select',
          cognitiveLevel: level,
          prompt: firstLine,
          options,
          correctIndices: Array.from(new Set(multiLetters)),
          explanation,
          points: 10,
        });
      } else {
        const idxAns = multiLetters.length === 1 ? multiLetters[0] : 0;
        imported.push({
          id: nowId,
          realmId,
          lessonId,
          type: 'mcq',
          cognitiveLevel: level,
          prompt: firstLine,
          options,
          correctIndex: idxAns,
          explanation,
          points: 10,
        });
      }
    } else if (/^(đúng|dung|true|sai|false)$/i.test(answerRaw)) {
      imported.push({
        id: nowId,
        realmId,
        lessonId,
        type: 'true-false',
        cognitiveLevel: level,
        prompt: firstLine,
        correctBool: /^(đúng|dung|true)$/i.test(answerRaw),
        explanation,
        points: 10,
      });
    } else if (answerRaw) {
      imported.push({
        id: nowId,
        realmId,
        lessonId,
        type: 'fill-blank',
        cognitiveLevel: level,
        prompt: firstLine,
        blankAnswers: answerRaw
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean),
        explanation,
        points: 10,
      });
    }
  });

  return imported;
}

const SAMPLE_WORD_TEXT = `Câu 1: Biểu hiện nào sau đây thể hiện sự tôn trọng sự khác biệt của bạn bè trong lớp?
A. Chế giễu giọng nói vùng miền của bạn mới chuyển đến
B. Lắng nghe ý kiến và tôn trọng sở thích riêng lành mạnh của bạn
C. Ép buộc bạn phải có cùng quan điểm với mình
D. Tách nhóm, không chơi với các bạn khác sở thích
Đáp án: B
Mức độ: Nhận biết
Giải thích: Tôn trọng sự khác biệt là lắng nghe, thấu hiểu và công nhận nét riêng tích cực của mỗi người.

Câu 2: Giữ chữ tín giúp học sinh xây dựng được lòng tin với thầy cô, gia đình và bạn bè.
Đáp án: Đúng
Mức độ: Thông hiểu
Giải thích: Khi thực hiện đúng lời hứa và trách nhiệm, em sẽ nhận được sự tin cậy từ mọi người.`;

const SAMPLE_CSV_CONTENT = `type,cognitiveLevel,prompt,optA,optB,optC,optD,answer,explanation
mcq,Nhận biết,"Hành động nào thể hiện lòng yêu thương con người?","Thờ ơ khi bạn gặp khó khăn","Chia sẻ sách vở cho bạn vùng lũ","Cười nhạo khi bạn vấp ngã","Che giấu lỗi sai của mình",B,"Yêu thương con người thể hiện qua sự quan tâm và sẻ chia chân thành."
true-false,Thông hiểu,"Di sản văn hóa phi vật thể bao gồm dân ca, lễ hội truyền thống và nghề thủ công.",,,,,Đúng,"Di sản văn hóa phi vật thể là các sản phẩm tinh thần có giá trị lịch sử, văn hóa, khoa học."
fill-blank,Nhận biết,"Giữ chữ tín là coi trọng lòng tin của mọi người đối với mình, biết trọng lời hứa và biết ___ với công việc.",,,,,tin tưởng|trách nhiệm|tin cậy,"Người giữ chữ tín luôn coi trọng lời hứa và có trách nhiệm với việc đã nhận."`;

export const TeacherQuestionBankPanel: React.FC<TeacherQuestionBankPanelProps> = ({
  realms,
  lessons,
  questions,
  onSaveQuestion,
  onDeleteQuestion,
  onBulkImportQuestions,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLessonId, setFilterLessonId] = useState<string>('all');
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [importMode, setImportMode] = useState<'none' | 'excel' | 'word'>('none');
  const [importLessonId, setImportLessonId] = useState<string>(lessons[0]?.id || '');
  const [importDefaultLevel, setImportDefaultLevel] = useState<CognitiveLevel>('Thông hiểu');
  const [importText, setImportText] = useState('');

  // Editor form state
  const [formLessonId, setFormLessonId] = useState<string>(lessons[0]?.id || '');
  const [formType, setFormType] = useState<QuestionType>('mcq');
  const [formLevel, setFormLevel] = useState<CognitiveLevel>('Nhận biết');
  const [formPrompt, setFormPrompt] = useState('');
  const [formOptions, setFormOptions] = useState<string[]>(['', '', '', '']);
  const [formCorrectIndex, setFormCorrectIndex] = useState(0);
  const [formCorrectIndices, setFormCorrectIndices] = useState<number[]>([0, 1]);
  const [formCorrectBool, setFormCorrectBool] = useState(true);
  const [formBlankAnswers, setFormBlankAnswers] = useState('');
  const [formPairs, setFormPairs] = useState<MatchingPair[]>([
    { id: 'p1', left: '', right: '' },
    { id: 'p2', left: '', right: '' },
    { id: 'p3', left: '', right: '' },
  ]);
  const [formExplanation, setFormExplanation] = useState('');
  const [formPoints, setFormPoints] = useState(10);

  const lessonById = useMemo(() => {
    const map = new Map<string, LessonContent>();
    lessons.forEach((l) => map.set(l.id, l));
    return map;
  }, [lessons]);

  const realmById = useMemo(() => {
    const map = new Map<string, Realm>();
    realms.forEach((r) => map.set(r.id, r));
    return map;
  }, [realms]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (filterLessonId !== 'all' && q.lessonId !== filterLessonId) return false;
      if (filterLevel !== 'all' && q.cognitiveLevel !== filterLevel) return false;
      if (filterType !== 'all' && q.type !== filterType) return false;
      if (qLower) {
        const inPrompt = q.prompt.toLowerCase().includes(qLower);
        const inExp = q.explanation.toLowerCase().includes(qLower);
        const lessonTitle = lessonById.get(q.lessonId)?.title.toLowerCase() || '';
        if (!inPrompt && !inExp && !lessonTitle.includes(qLower)) return false;
      }
      return true;
    });
  }, [questions, searchQuery, filterLessonId, filterLevel, filterType, lessonById]);

  const openCreateForm = () => {
    setEditingQuestion(null);
    setFormLessonId(lessons[0]?.id || '');
    setFormType('mcq');
    setFormLevel('Nhận biết');
    setFormPrompt('');
    setFormOptions(['', '', '', '']);
    setFormCorrectIndex(0);
    setFormCorrectIndices([0, 1]);
    setFormCorrectBool(true);
    setFormBlankAnswers('');
    setFormPairs([
      { id: 'p1', left: '', right: '' },
      { id: 'p2', left: '', right: '' },
      { id: 'p3', left: '', right: '' },
    ]);
    setFormExplanation('');
    setFormPoints(10);
    setShowEditor(true);
  };

  const openEditForm = (q: Question) => {
    setEditingQuestion(q);
    setFormLessonId(q.lessonId);
    setFormType(q.type);
    setFormLevel(q.cognitiveLevel);
    setFormPrompt(q.prompt);
    setFormOptions(
      q.options && q.options.length > 0
        ? [...q.options, '', '', '', ''].slice(0, Math.max(4, q.options.length))
        : ['', '', '', '']
    );
    setFormCorrectIndex(q.correctIndex ?? 0);
    setFormCorrectIndices(q.correctIndices ?? [0, 1]);
    setFormCorrectBool(q.correctBool ?? true);
    setFormBlankAnswers((q.blankAnswers || []).join(', '));
    setFormPairs(
      q.matchingPairs && q.matchingPairs.length > 0
        ? q.matchingPairs
        : [
            { id: 'p1', left: '', right: '' },
            { id: 'p2', left: '', right: '' },
            { id: 'p3', left: '', right: '' },
          ]
    );
    setFormExplanation(q.explanation);
    setFormPoints(q.points || 10);
    setShowEditor(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPrompt.trim()) {
      onNotify('Vui lòng nhập nội dung câu hỏi.');
      return;
    }
    const lesson = lessonById.get(formLessonId) || lessons[0];
    if (!lesson) {
      onNotify('Chưa có bài học để gắn câu hỏi.');
      return;
    }

    const base: Question = {
      id: editingQuestion?.id || `q-custom-${Date.now()}`,
      realmId: lesson.realmId,
      lessonId: lesson.id,
      type: formType,
      cognitiveLevel: formLevel,
      prompt: formPrompt.trim(),
      explanation: formExplanation.trim() || 'Ghi nhớ kiến thức trọng tâm của bài học GDCD 7.',
      points: Math.max(5, Math.min(50, Number(formPoints) || 10)),
    };

    if (formType === 'mcq' || formType === 'scenario') {
      const cleaned = formOptions.map((o) => o.trim()).filter(Boolean);
      if (cleaned.length < 2) {
        onNotify('Cần nhập ít nhất 2 phương án trả lời.');
        return;
      }
      base.options = cleaned;
      base.correctIndex = Math.min(formCorrectIndex, cleaned.length - 1);
    } else if (formType === 'multi-select') {
      const cleaned = formOptions.map((o) => o.trim()).filter(Boolean);
      if (cleaned.length < 2) {
        onNotify('Cần nhập ít nhất 2 phương án trả lời.');
        return;
      }
      const validIndices = formCorrectIndices.filter((i) => i < cleaned.length);
      if (validIndices.length === 0) {
        onNotify('Hãy chọn ít nhất 1 đáp án đúng.');
        return;
      }
      base.options = cleaned;
      base.correctIndices = validIndices;
    } else if (formType === 'true-false') {
      base.correctBool = formCorrectBool;
    } else if (formType === 'fill-blank') {
      const answers = formBlankAnswers
        .split(/[,|]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (answers.length === 0) {
        onNotify('Nhập ít nhất 1 từ khóa đáp án (ngăn cách bởi dấu phẩy).');
        return;
      }
      base.blankAnswers = answers;
    } else if (formType === 'matching') {
      const validPairs = formPairs
        .map((p, idx) => ({ id: p.id || `p${idx + 1}`, left: p.left.trim(), right: p.right.trim() }))
        .filter((p) => p.left && p.right);
      if (validPairs.length < 2) {
        onNotify('Cần ít nhất 2 cặp ghép nối đầy đủ cả 2 vế.');
        return;
      }
      base.matchingPairs = validPairs;
    }

    onSaveQuestion(base);
    setShowEditor(false);
    onNotify(editingQuestion ? 'Đã cập nhật câu hỏi thành công.' : 'Đã thêm câu hỏi vào ngân hàng.');
  };

  const handleDownloadCsvSample = () => {
    const blob = new Blob(['\uFEFF' + SAMPLE_CSV_CONTENT], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mau_ngan_hang_cau_hoi_gdcd7.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUploadImport = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'excel' | 'word'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text =
        mode === 'word' && file.name.toLowerCase().endsWith('.docx')
          ? await extractTextFromDocx(file)
          : await file.text();
      setImportText(text);
      onNotify(`Đã đọc nội dung từ tệp "${file.name}". Kiểm tra và bấm Xác nhận nhập.`);
    } catch {
      onNotify('Không đọc được tệp này. Hãy thử lưu sang .CSV hoặc dán nội dung trực tiếp.');
    }
    e.target.value = '';
  };

  const handleConfirmImport = () => {
    const lesson = lessonById.get(importLessonId) || lessons[0];
    if (!lesson) {
      onNotify('Vui lòng chọn bài học đích trước khi nhập.');
      return;
    }
    if (!importText.trim()) {
      onNotify('Chưa có nội dung để nhập.');
      return;
    }

    if (importMode === 'word') {
      const parsed = parseWordStructuredText(
        importText,
        lesson.id,
        lesson.realmId,
        importDefaultLevel
      );
      if (parsed.length === 0) {
        onNotify('Không nhận diện được câu hỏi. Hãy dùng định dạng "Câu 1: ...", "A.", "Đáp án:".');
        return;
      }
      onBulkImportQuestions(parsed);
      setImportMode('none');
      setImportText('');
      onNotify(`Đã nhập thành công ${parsed.length} câu hỏi từ Word vào "${lesson.title}".`);
      return;
    }

    // CSV / Excel import
    const lines = importText
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;
    const startIdx = lines[0].toLowerCase().includes('prompt') || lines[0].toLowerCase().includes('câu hỏi') ? 1 : 0;
    const imported: Question[] = [];

    for (let i = startIdx; i < lines.length; i += 1) {
      const cols = parseCsvLine(lines[i]);
      if (cols.length < 3) continue;
      const type = normalizeQuestionType(cols[0] || 'mcq');
      const level = normalizeCognitiveLevel(cols[1] || importDefaultLevel);
      const prompt = cols[2];
      if (!prompt) continue;

      const optA = cols[3] || '';
      const optB = cols[4] || '';
      const optC = cols[5] || '';
      const optD = cols[6] || '';
      const answerRaw = cols[7] || '';
      const explanation = cols[8] || 'Xem lại kiến thức trọng tâm của bài học GDCD 7.';
      const id = `q-csv-${Date.now()}-${i}`;

      if (type === 'true-false') {
        imported.push({
          id,
          realmId: lesson.realmId,
          lessonId: lesson.id,
          type: 'true-false',
          cognitiveLevel: level,
          prompt,
          correctBool: /^(đúng|dung|true|1|yes)$/i.test(answerRaw.trim()),
          explanation,
          points: 10,
        });
      } else if (type === 'fill-blank') {
        const answers = answerRaw
          .split(/[|;]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (answers.length === 0) continue;
        imported.push({
          id,
          realmId: lesson.realmId,
          lessonId: lesson.id,
          type: 'fill-blank',
          cognitiveLevel: level,
          prompt,
          blankAnswers: answers,
          explanation,
          points: 10,
        });
      } else {
        const opts = [optA, optB, optC, optD].map((s) => s.trim()).filter(Boolean);
        if (opts.length < 2) continue;
        const letters = ['A', 'B', 'C', 'D'];
        if (type === 'multi-select') {
          const indices = answerRaw
            .toUpperCase()
            .split(/[,;\s|]+/)
            .map((c) => letters.indexOf(c))
            .filter((idx) => idx >= 0 && idx < opts.length);
          imported.push({
            id,
            realmId: lesson.realmId,
            lessonId: lesson.id,
            type: 'multi-select',
            cognitiveLevel: level,
            prompt,
            options: opts,
            correctIndices: indices.length > 0 ? indices : [0],
            explanation,
            points: 10,
          });
        } else {
          const idx = letters.indexOf(answerRaw.trim().toUpperCase());
          imported.push({
            id,
            realmId: lesson.realmId,
            lessonId: lesson.id,
            type: type === 'scenario' ? 'scenario' : 'mcq',
            cognitiveLevel: level,
            prompt,
            options: opts,
            correctIndex: idx >= 0 && idx < opts.length ? idx : 0,
            explanation,
            points: 10,
          });
        }
      }
    }

    if (imported.length === 0) {
      onNotify('Chưa trích xuất được câu hỏi hợp lệ từ CSV/Excel.');
      return;
    }
    onBulkImportQuestions(imported);
    setImportMode('none');
    setImportText('');
    onNotify(`Đã nhập thành công ${imported.length} câu hỏi từ Excel/CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Ngân hàng câu hỏi GDCD 7</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Tổng cộng <span className="font-bold tabular-nums text-emerald-700">{questions.length}</span> câu hỏi thuộc 6 dạng bài & 4 mức độ nhận thức.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setImportMode('excel');
              setImportText('');
              setImportLessonId(lessons[0]?.id || '');
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Nhập Excel / CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setImportMode('word');
              setImportText('');
              setImportLessonId(lessons[0]?.id || '');
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-sm font-bold text-teal-800 transition hover:bg-teal-100"
          >
            <FileText className="h-4 w-4" />
            Nhập từ Word
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Thêm câu hỏi
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nội dung, giải thích..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-slate-400" />
          <select
            value={filterLessonId}
            onChange={(e) => setFilterLessonId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
          >
            <option value="all">Tất cả bài học ({lessons.length})</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </div>
        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
        >
          <option value="all">Tất cả mức độ nhận thức</option>
          {COGNITIVE_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
        >
          <option value="all">Tất cả 6 dạng câu hỏi</option>
          {QUESTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {QUESTION_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {/* Import Drawer / Card */}
      {importMode !== 'none' && (
        <div className="rounded-2xl border-2 border-emerald-300 bg-[#FAF8F2] p-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-3">
            <div className="flex items-center gap-2">
              {importMode === 'excel' ? (
                <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
              ) : (
                <FileText className="h-5 w-5 text-teal-700" />
              )}
              <h3 className="text-base font-extrabold text-slate-900">
                {importMode === 'excel'
                  ? 'Nhập câu hỏi từ Excel / CSV'
                  : 'Nhập câu hỏi từ Word (.docx / văn bản chuẩn)'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setImportMode('none')}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Gắn vào bài học
              </label>
              <select
                value={importLessonId}
                onChange={(e) => setImportLessonId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({realmById.get(l.realmId)?.name || 'Vùng đất'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Mức độ mặc định (nếu tệp không ghi rõ)
              </label>
              <select
                value={importDefaultLevel}
                onChange={(e) => setImportDefaultLevel(e.target.value as CognitiveLevel)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
              >
                {COGNITIVE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-300 hover:bg-emerald-50">
              <Upload className="h-4 w-4" />
              {importMode === 'excel' ? 'Chọn tệp .CSV' : 'Chọn tệp .DOCX / .TXT'}
              <input
                type="file"
                accept={importMode === 'excel' ? '.csv,.txt' : '.docx,.txt'}
                onChange={(e) => handleFileUploadImport(e, importMode)}
                className="hidden"
              />
            </label>

            {importMode === 'excel' ? (
              <>
                <button
                  type="button"
                  onClick={handleDownloadCsvSample}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Tải tệp mẫu Excel (.CSV)
                </button>
                <button
                  type="button"
                  onClick={() => setImportText(SAMPLE_CSV_CONTENT)}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                >
                  Điền dữ liệu mẫu thử ngay
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setImportText(SAMPLE_WORD_TEXT)}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
              >
                Dán văn bản Word mẫu thử ngay
              </button>
            )}
          </div>

          <textarea
            rows={7}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={
              importMode === 'excel'
                ? 'type,cognitiveLevel,prompt,optA,optB,optC,optD,answer,explanation'
                : 'Câu 1: Nội dung câu hỏi...\nA. Phương án 1\nB. Phương án 2\nC. Phương án 3\nD. Phương án 4\nĐáp án: B\nGiải thích: ...'
            }
            className="mt-3 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800 outline-none focus:border-emerald-500"
          />

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setImportMode('none')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Xác nhận nhập vào ngân hàng
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Question Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveForm}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-emerald-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingQuestion ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Bài học</label>
                <select
                  value={formLessonId}
                  onChange={(e) => setFormLessonId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Dạng câu hỏi</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as QuestionType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {QUESTION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {QUESTION_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Mức độ nhận thức</label>
                <select
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value as CognitiveLevel)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {COGNITIVE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-bold text-slate-600">Nội dung câu hỏi</label>
              <textarea
                rows={3}
                value={formPrompt}
                onChange={(e) => setFormPrompt(e.target.value)}
                placeholder="Nhập câu hỏi rõ ràng, sát thực tế học sinh lớp 7..."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            {/* Dynamic answer inputs per question type */}
            {(formType === 'mcq' || formType === 'scenario' || formType === 'multi-select') && (
              <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-700">
                  {formType === 'multi-select'
                    ? 'Các phương án (tích chọn TẤT CẢ đáp án đúng):'
                    : 'Các phương án (chọn 1 đáp án đúng):'}
                </p>
                {formOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    {formType === 'multi-select' ? (
                      <input
                        type="checkbox"
                        checked={formCorrectIndices.includes(idx)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormCorrectIndices((prev) => Array.from(new Set([...prev, idx])));
                          } else {
                            setFormCorrectIndices((prev) => prev.filter((i) => i !== idx));
                          }
                        }}
                        className="h-4 w-4 accent-emerald-600"
                      />
                    ) : (
                      <input
                        type="radio"
                        name="correct-option"
                        checked={formCorrectIndex === idx}
                        onChange={() => setFormCorrectIndex(idx)}
                        className="h-4 w-4 accent-emerald-600"
                      />
                    )}
                    <span className="w-5 text-xs font-extrabold text-slate-500">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...formOptions];
                        next[idx] = e.target.value;
                        setFormOptions(next);
                      }}
                      placeholder={`Phương án ${String.fromCharCode(65 + idx)}`}
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            {formType === 'true-false' && (
              <div className="mt-3 flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="text-xs font-bold text-slate-700">Đáp án đúng:</span>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
                  <input
                    type="radio"
                    checked={formCorrectBool}
                    onChange={() => setFormCorrectBool(true)}
                    className="accent-emerald-600"
                  />
                  Đúng
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-rose-700">
                  <input
                    type="radio"
                    checked={!formCorrectBool}
                    onChange={() => setFormCorrectBool(false)}
                    className="accent-rose-600"
                  />
                  Sai
                </label>
              </div>
            )}

            {formType === 'fill-blank' && (
              <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Các từ khóa chấp nhận (ngăn cách bởi dấu phẩy)
                </label>
                <input
                  type="text"
                  value={formBlankAnswers}
                  onChange={(e) => setFormBlankAnswers(e.target.value)}
                  placeholder="Ví dụ: giữ chữ tín, trọng lời hứa"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}

            {formType === 'matching' && (
              <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-700">Các cặp ghép nối đúng (Vế trái — Vế phải):</p>
                {formPairs.map((pair, idx) => (
                  <div key={pair.id} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={pair.left}
                      onChange={(e) => {
                        const next = [...formPairs];
                        next[idx] = { ...next[idx], left: e.target.value };
                        setFormPairs(next);
                      }}
                      placeholder={`Cột A - Mục ${idx + 1}`}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={pair.right}
                      onChange={(e) => {
                        const next = [...formPairs];
                        next[idx] = { ...next[idx], right: e.target.value };
                        setFormPairs(next);
                      }}
                      placeholder={`Cột B - Ghép tương ứng ${idx + 1}`}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-bold text-slate-600">Giải thích đáp án</label>
                <input
                  type="text"
                  value={formExplanation}
                  onChange={(e) => setFormExplanation(e.target.value)}
                  placeholder="Giải thích ngắn gọn giúp học sinh hiểu bản chất..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Điểm</label>
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={formPoints}
                  onChange={(e) => setFormPoints(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Đóng
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                {editingQuestion ? 'Lưu thay đổi' : 'Lưu câu hỏi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Không tìm thấy câu hỏi nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          filteredQuestions.map((q, index) => {
            const lesson = lessonById.get(q.lessonId);
            const realm = realmById.get(q.realmId);
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                      <span className="font-extrabold tabular-nums text-emerald-700">#{index + 1}</span>
                      <span>•</span>
                      <span className="text-slate-700">{lesson?.title || q.lessonId}</span>
                      {realm && (
                        <>
                          <span>•</span>
                          <span>{realm.name}</span>
                        </>
                      )}
                      <span>•</span>
                      <span className="font-bold text-teal-700">{QUESTION_TYPE_LABELS[q.type]}</span>
                      <span>•</span>
                      <span className="font-bold text-amber-700">{q.cognitiveLevel}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-slate-900">{q.prompt}</p>

                    {q.options && q.options.length > 0 && (
                      <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect =
                            q.type === 'multi-select'
                              ? (q.correctIndices || []).includes(oIdx)
                              : q.correctIndex === oIdx;
                          return (
                            <div
                              key={oIdx}
                              className={`rounded-lg px-2.5 py-1.5 ${
                                isCorrect
                                  ? 'bg-emerald-50 font-bold text-emerald-800 ring-1 ring-emerald-200'
                                  : 'bg-slate-50 text-slate-600'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {q.type === 'true-false' && (
                      <p className="mt-2 text-xs font-bold text-emerald-700">
                        Đáp án: {q.correctBool ? 'Đúng' : 'Sai'}
                      </p>
                    )}

                    {q.type === 'fill-blank' && (
                      <p className="mt-2 text-xs font-bold text-emerald-700">
                        Từ khóa chấp nhận: {(q.blankAnswers || []).join(' / ')}
                      </p>
                    )}

                    {q.type === 'matching' && q.matchingPairs && (
                      <div className="mt-2 space-y-1 text-xs text-slate-700">
                        {q.matchingPairs.map((p) => (
                          <div key={p.id} className="rounded-lg bg-slate-50 px-2.5 py-1">
                            <span className="font-semibold">{p.left}</span> →{' '}
                            <span className="font-bold text-emerald-700">{p.right}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="mt-2 text-xs text-slate-500">
                      <span className="font-bold text-slate-700">Giải thích:</span> {q.explanation}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(q)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteQuestion(q.id);
                        onNotify('Đã xóa câu hỏi khỏi ngân hàng.');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
