export type PillarId = 'ethics' | 'law' | 'economy' | 'digital';

export type IslandId = 'dao-duc' | 'se-chia' | 'di-san' | 'phap-luat';

export type AppView =
  | 'map'
  | 'island-dao-duc'
  | 'island-se-chia'
  | 'island-di-san'
  | 'island-phap-luat'
  | 'island-kinh-te-so'
  | 'scenarios'
  | 'arcade'
  | 'wardrobe'
  | 'harbor'
  | 'flashcards'
  | 'syllabus'
  | 'teacher-classes';

export type GradeLevel = 6 | 7 | 8 | 9;

export interface IslandZone {
  id: string;
  title: string;
  grade: string;
  gradeLevel?: GradeLevel;
  summary: string;
  keyPoints: string[];
  checkQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  rewards: { seeds: number; water: number; crystals: number; score: number };
}

export interface LearningIsland {
  id: IslandId;
  name: string;
  subtitle: string;
  themeBg: string;
  badgeBg: string;
  zones: IslandZone[];
}

export interface PillarMeta {
  id: PillarId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface GrowthStage {
  level: number;
  name: string;
  minPoints: number;
  maxPoints: number | null;
  summary: string;
}

export interface ScenarioChoice {
  id: string;
  label: string;
  outcome: 'optimal' | 'partial' | 'unsuitable';
  outcomeText: string;
  points: number;
  feedback: string;
  legalBasis: string;
}

export interface CivicScenario {
  id: string;
  title: string;
  grade: string;
  pillar: PillarId;
  duration: string;
  context: string;
  dilemma: string;
  choices: ScenarioChoice[];
}

export type StudyLevel = 1 | 2 | 3 | 4 | 5;

export type Gdcd6Unit =
  | 'Học kì I'
  | 'Học kì II'
  | 'Kỹ năng & Luật'
  | 'Lớp 7'
  | 'Lớp 8'
  | 'Lớp 9';

export interface QuizQuestion {
  id: string;
  grade: Gdcd6Unit;
  pillar: PillarId;
  level: StudyLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
}

export interface StudyLevelMeta {
  level: StudyLevel;
  label: string;
  shortLabel: string;
  description: string;
  badgeBg: string;
}

export const STUDY_LEVELS: StudyLevelMeta[] = [
  {
    level: 1,
    label: 'Cấp độ 1 · Khởi động',
    shortLabel: 'Cấp độ 1',
    description: 'Nhận biết khái niệm, chuẩn mực đạo đức và quyền trẻ em trong chương trình GDCD.',
    badgeBg: '#CCFBF1',
  },
  {
    level: 2,
    label: 'Cấp độ 2 · Thông hiểu',
    shortLabel: 'Cấp độ 2',
    description: 'Hiểu ý nghĩa câu tục ngữ, phân biệt hành vi đúng/sai và các cặp khái niệm.',
    badgeBg: '#E0F2FE',
  },
  {
    level: 3,
    label: 'Cấp độ 3 · Thực hành',
    shortLabel: 'Cấp độ 3',
    description: 'Xử lý tình huống giao tiếp tại gia đình, lớp học và giữ gìn truyền thống.',
    badgeBg: '#FEF3C7',
  },
  {
    level: 4,
    label: 'Cấp độ 4 · Vận dụng cao',
    shortLabel: 'Cấp độ 4',
    description: 'Ứng phó thiên tai, hỏa hoạn, an toàn giao thông và bảo mật trên mạng.',
    badgeBg: '#FCE7F3',
  },
  {
    level: 5,
    label: 'Cấp độ 5 · Tinh thông',
    shortLabel: 'Cấp độ 5',
    description: 'Tổng hợp liên bài GDCD, phân loại 4 nhóm quyền trẻ em và bản lĩnh công dân.',
    badgeBg: '#EDE9FE',
  },
];

export interface DiaryEntry {
  id: string;
  title: string;
  pillar: PillarId;
  gradeLevel?: GradeLevel;
  date: string;
  reflection: string;
  impactScore: number;
  pointsEarned: number;
}

export interface GlossaryItem {
  id: string;
  term: string;
  pillar: PillarId;
  grade: string;
  definition: string;
  example: string;
  legalBasis: string;
  commonMistake: string;
}

export interface CompanionMember {
  id: string;
  name: string;
  role: 'Phụ huynh' | 'Giáo viên' | 'Bạn đồng hành';
  contact: string;
  canViewDiary: boolean;
  canSendNotes: boolean;
  weeklyDigest: boolean;
}

export interface CompanionNote {
  id: string;
  author: string;
  role: string;
  date: string;
  message: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  category: string;
  gradeLevel?: GradeLevel;
  back: string;
  example: string;
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: 'Danh hiệu' | 'Phụ kiện Hạt Mầm' | 'Thuyền buồm';
  costCrystals: number;
  description: string;
  accentColor: string;
}

export interface LawMatchPair {
  id: string;
  concept: string;
  legalMatch: string;
}

export interface CertificateRecord {
  id: string;
  code: string;
  level: number;
  levelName: string;
  gradeLabel: string;
  studentName: string;
  className: string;
  teacherName: string;
  teacherSignatureData?: string;
  issuedDate: string;
  bonus15MinPoint: number;
}

export const LEARNING_ISLANDS: LearningIsland[] = [
  {
    id: 'dao-duc',
    name: 'Đảo Nhân cách',
    subtitle: 'Rèn luyện phẩm chất, phát triển bản thân',
    themeBg: '#FEF3C7',
    badgeBg: '#F59E0B',
    zones: [
      {
        id: 'dd-khu-2',
        title: 'Bài 3 · Siêng năng, kiên trì',
        grade: 'Lớp 6 · Bài 3',
        summary:
          'Siêng năng là làm việc tự giác, cần cù, đều đặn mỗi ngày; kiên trì là quyết tâm theo đuổi mục tiêu đến cùng dù gặp bài khó hay trở ngại.',
        keyPoints: [
          'Lập thời gian biểu học tập hằng ngày và thực hiện đều đặn, không học dồn.',
          'Không bỏ cuộc giữa chừng khi gặp bài toán khó hoặc môn học còn yếu.',
          'Kết hợp siêng năng học tập với rèn luyện thể lực và phụ giúp gia đình.',
        ],
        checkQuestion: {
          prompt:
            'Hành động nào sau đây thể hiện trọn vẹn cả đức tính siêng năng và kiên trì của học sinh lớp 6?',
          options: [
            'Chỉ học chăm trước ngày kiểm tra 15 phút rồi hôm sau bỏ bê.',
            'Duy trì đọc sách, làm bài tập đều đặn mỗi tối và kiên nhẫn sửa bài khó đến khi hiểu rõ.',
            'Gặp bài khó liền chép nhanh lời giải trên mạng để kịp nộp.',
          ],
          correctIndex: 1,
          explanation:
            'Siêng năng là duy trì đều đặn mỗi ngày, còn kiên trì là bền bỉ vượt qua bài khó để thực sự nắm vững kiến thức.',
        },
        rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
      },
      {
        id: 'dd-khu-3',
        title: 'Bài 4 · Tôn trọng sự thật',
        grade: 'Lớp 6 · Bài 4',
        summary:
          'Tôn trọng sự thật là suy nghĩ, nói và làm theo đúng sự thật khách quan, dũng cảm nhận lỗi khi sai và không lan truyền lời bịa đặt.',
        keyPoints: [
          'Dũng cảm nhận trách nhiệm khi vô ý làm hỏng đồ dùng chung của lớp.',
          'Không nói dối thầy cô, cha mẹ hay quay cóp trong giờ kiểm tra.',
          'Kiểm chứng thông tin trước khi kể lại để không làm tổn thương bạn bè.',
        ],
        checkQuestion: {
          prompt:
            'Trong giờ ra chơi, em vô tình làm vỡ chậu cây của lớp khi không có ai nhìn thấy. Cách ứng xử nào thể hiện đức tính tôn trọng sự thật?',
          options: [
            'Im lặng rời đi vì không ai biết mình làm vỡ.',
            'Chủ động báo với cô giáo chủ nhiệm và lớp trưởng, nhận lỗi và cùng các bạn dọn dẹp, trồng lại cây mới.',
            'Đổ lỗi cho nhóm bạn chạy nhảy gần hành lang.',
          ],
          correctIndex: 1,
          explanation:
            'Dũng cảm nhận trách nhiệm về lỗi của mình là biểu hiện cao đẹp của sự trung thực và tôn trọng sự thật.',
        },
        rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
      },
      {
        id: 'dd-khu-4',
        title: 'Bài 5 · Tự lập',
        grade: 'Lớp 6 · Bài 5',
        summary:
          'Tự lập giúp học sinh lớp 6 chủ động tự học, tự chuẩn bị sách vở, tự chăm sóc bản thân và không ỷ lại vào cha mẹ, anh chị.',
        keyPoints: [
          'Tự đặt báo thức, tự gấp chăn màn, chuẩn bị đồng phục và sách vở mỗi tối.',
          'Tự suy nghĩ giải bài tập trước khi nhờ thầy cô hoặc người thân gợi ý.',
          'Tự lập vẫn đi kèm với sự cầu thị, biết lắng nghe lời khuyên đúng đắn.',
        ],
        checkQuestion: {
          prompt: 'Biểu hiện nào sau đây thể hiện đúng tinh thần tự lập của học sinh lớp 6?',
          options: [
            'Sáng nào cũng đợi mẹ gọi nhiều lần mới dậy và nhờ mẹ soạn giúp cặp sách.',
            'Chủ động đặt báo thức, tự chuẩn bị đồ dùng học tập và tự tìm cách giải bài trước khi hỏi thầy cô.',
            'Không bao giờ nhờ thầy cô giảng lại dù không hiểu bài.',
          ],
          correctIndex: 1,
          explanation:
            'Người tự lập luôn chủ động trong sinh hoạt và học tập hằng ngày, biết tự lực trước khi tìm sự hỗ trợ phù hợp.',
        },
        rewards: { seeds: 3, water: 5, crystals: 10, score: 40 },
      },
      {
        id: 'kt-khu-3',
        title: 'Bài 6 · Tự nhận thức bản thân',
        grade: 'Lớp 6 · Bài 6',
        summary:
          'Tự nhận thức bản thân là hiểu đúng điểm mạnh, điểm yếu, sở thích và cảm xúc của mình để tự tin phát huy ưu điểm và từng bước cải thiện hạn chế.',
        keyPoints: [
          'Nhìn nhận khách quan cả ưu điểm (vẽ đẹp, tính nhanh...) lẫn điểm yếu (hay quên, ngại nói...).',
          'Không tự kiêu khi được điểm cao và không tự ti khi thấy bạn giỏi hơn.',
          'Lập mục tiêu rèn luyện phù hợp với năng lực của bản thân.',
        ],
        checkQuestion: {
          prompt:
            'Biết mình hát hay nhưng hay hồi hộp khi đứng trước đám đông, bạn Mai nên làm gì theo tinh thần tự nhận thức bản thân?',
          options: [
            'Từ chối mọi hoạt động văn nghệ của lớp vì sợ run.',
            'Tự tin phát huy năng khiếu hát và tập luyện trước nhóm nhỏ để rèn bản lĩnh bình tĩnh hơn.',
            'Cho rằng mình giỏi nhất lớp nên không cần tập dượt thêm.',
          ],
          correctIndex: 1,
          explanation:
            'Hiểu rõ điểm mạnh và điểm cần cải thiện giúp Mai chủ động rèn luyện để ngày càng tự tin hơn.',
        },
        rewards: { seeds: 2, water: 4, crystals: 9, score: 35 },
      },
    ],
  },
  {
    id: 'se-chia',
    name: 'Đảo Sẻ chia',
    subtitle: 'Yêu thương, tôn trọng và sống có trách nhiệm',
    themeBg: '#DCFCE7',
    badgeBg: '#22C55E',
    zones: [
      {
        id: 'sc-khu-1',
        title: 'Bài 2 · Yêu thương con người',
        grade: 'Lớp 6 · Bài 2',
        summary:
          'Yêu thương con người là quan tâm, cảm thông và sẵn sàng giúp đỡ người thân, bạn bè, nhất là những người gặp khó khăn, ốm đau, hoạn nạn.',
        keyPoints: [
          'Thăm hỏi, chép bài giúp bạn bị ốm hoặc có hoàn cảnh khó khăn.',
          'Lễ phép, hiếu thảo với ông bà cha mẹ; nhường nhịn em nhỏ.',
          'Biết phân biệt yêu thương thật lòng với việc bao che sai phạm của bạn.',
        ],
        checkQuestion: {
          prompt:
            'Khi thấy một bạn mới chuyển lớp còn rụt rè và chưa quen đường đi trong trường, hành động nào thể hiện lòng yêu thương con người?',
          options: [
            'Để bạn tự tìm hiểu vì ai mới vào lớp 6 cũng thế.',
            'Chủ động bắt chuyện thân thiện, dẫn bạn đi tham quan thư viện, căng tin và rủ bạn chơi cùng.',
            'Chờ cô giáo phân công mới nói chuyện với bạn.',
          ],
          correctIndex: 1,
          explanation:
            'Sự quan tâm chủ động và ấm áp giúp bạn mới nhanh chóng hòa nhập và cảm nhận tình bạn đẹp.',
        },
        rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
      },
      {
        id: 'kt-khu-1',
        title: 'Bài 8 · Tiết kiệm',
        grade: 'Lớp 6 · Bài 8',
        summary:
          'Tiết kiệm là sử dụng hợp lý, đúng mức của cải, điện nước, sách vở và thời gian; tránh lãng phí nhưng cũng không keo kiệt bủn xỉn.',
        keyPoints: [
          'Tắt điện, quạt, khóa vòi nước khi không sử dụng ở nhà và ở trường.',
          'Giữ gìn sách giáo khoa, tận dụng giấy nháp và sắp xếp thời gian học hợp lý.',
          'Sẵn sàng trích tiền tiết kiệm ủng hộ bạn nghèo hoặc hoạt động thiện nguyện.',
        ],
        checkQuestion: {
          prompt: 'Nhận định nào dưới đây phân biệt đúng giữa "Tiết kiệm" và "Keo kiệt"?',
          options: [
            'Tiết kiệm là hoàn toàn không dám mua bất kỳ đồ dùng học tập cần thiết nào.',
            'Tiết kiệm là sử dụng hợp lý tiền bạc, điện nước, thời gian và sẵn sàng sẻ chia khi cần; keo kiệt là bủn xỉn ngay cả với việc chính đáng.',
            'Tiết kiệm và keo kiệt đều có ý nghĩa giống hệt nhau.',
          ],
          correctIndex: 1,
          explanation:
            'Tiết kiệm mang lại giá trị tích cực cho bản thân và cộng đồng, còn keo kiệt là chi tiêu quá mức bủn xỉn kể cả khi cần giúp đỡ người khác.',
        },
        rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
      },
    ],
  },
  {
    id: 'di-san',
    name: 'Đảo Di sản',
    subtitle: 'Giữ gìn truyền thống, bảo tồn di sản văn hóa',
    themeBg: '#FFEDD5',
    badgeBg: '#F97316',
    zones: [
      {
        id: 'dd-khu-1',
        title: 'Bài 1 · Tự hào về truyền thống gia đình, dòng họ',
        grade: 'Lớp 6 · Bài 1',
        summary:
          'Mỗi gia đình, dòng họ đều có những truyền thống tốt đẹp về hiếu học, cần cù, nhân nghĩa, nghề thủ công. Tự hào và giữ gìn truyền thống giúp ta sống có gốc rễ và trách nhiệm.',
        keyPoints: [
          'Tìm hiểu lịch sử, gia phong và những tấm gương tốt trong gia đình, dòng họ.',
          'Lễ phép với ông bà cha mẹ, sống ngay thẳng để làm rạng danh gia đình.',
          'Phân biệt truyền thống tốt đẹp với những hủ tục lạc hậu cần xóa bỏ.',
        ],
        checkQuestion: {
          prompt:
            'Gia đình Minh có truyền thống nhiều thế hệ làm nghề gốm và luôn giúp đỡ hàng xóm khi khó khăn. Việc làm nào của Minh thể hiện sự giữ gìn truyền thống gia đình?',
          options: [
            'Ngại chia sẻ nghề của gia đình với các bạn vì sợ không hiện đại.',
            'Tìm hiểu quy trình làm gốm, phụ giúp bố mẹ việc vừa sức và sống thân thiện, sẻ chia với mọi người.',
            'Chỉ nhận mình thuộc dòng họ nổi tiếng khi có lợi cho bản thân.',
          ],
          correctIndex: 1,
          explanation:
            'Trân trọng, học hỏi giá trị tốt đẹp của gia đình và rèn luyện đức tính nhân ái hằng ngày là cách tiếp nối truyền thống đúng đắn nhất.',
        },
        rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
      },
    ],
  },
  {
    id: 'phap-luat',
    name: 'Đảo Công dân',
    subtitle: 'Hiểu biết pháp luật, thực hiện quyền và nghĩa vụ',
    themeBg: '#E0F2FE',
    badgeBg: '#38BDF8',
    zones: [
      {
        id: 'kt-khu-2',
        title: 'Bài 7 · Ứng phó với tình huống nguy hiểm',
        grade: 'Lớp 6 · Bài 7',
        summary:
          'Học sinh lớp 6 cần ghi nhớ 4 số khẩn cấp (111, 113, 114, 115), kỹ năng thoát hiểm khi cháy nổ, thiên tai, không mở cửa cho người lạ và đi xe đạp đúng luật giao thông.',
        keyPoints: [
          'Số khẩn cấp: 111 (Bảo vệ trẻ em), 113 (Công an), 114 (Cứu hỏa), 115 (Cấp cứu).',
          'Khi có cháy: dùng khăn ướt che mũi miệng, cúi thấp thoát hiểm theo cầu thang bộ, tuyệt đối không đi thang máy.',
          'Đi xe đạp hàng một sát lề phải, đội mũ bảo hiểm cài quai khi đi xe đạp điện hoặc ngồi sau xe máy.',
        ],
        checkQuestion: {
          prompt:
            'Đang ở nhà một mình thì có người lạ gõ cửa nói là "bạn của bố nhờ vào lấy hộ đồ", em nên xử lý như thế nào để an toàn nhất?',
          options: [
            'Mở cửa mời vào nhà ngồi đợi cho lịch sự.',
            'Không mở cửa, nói qua cửa là bố mẹ không có nhà rồi gọi điện ngay cho bố mẹ để xác nhận.',
            'Ra mở hé cửa xem mặt rồi mới quyết định.',
          ],
          correctIndex: 1,
          explanation:
            'Tuyệt đối không mở cửa cho người lạ khi ở nhà một mình; luôn kiểm chứng qua điện thoại với cha mẹ hoặc người thân tin cậy.',
        },
        rewards: { seeds: 3, water: 5, crystals: 11, score: 45 },
      },
      {
        id: 'pl-khu-1',
        title: 'Bài 9 · Công dân nước Cộng hòa xã hội chủ nghĩa Việt Nam',
        grade: 'Lớp 6 · Bài 9',
        summary:
          'Công dân nước CHXHCN Việt Nam là người có quốc tịch Việt Nam theo Luật Quốc tịch Việt Nam. Ngay từ khi sinh ra có cha mẹ là công dân Việt Nam, trẻ em đã mang quốc tịch Việt Nam.',
        keyPoints: [
          'Quốc tịch là căn cứ pháp lý xác định mối quan hệ giữa cá nhân với Nhà nước CHXHCN Việt Nam.',
          'Mọi công dân Việt Nam đều được Nhà nước bảo hộ quyền và lợi ích hợp pháp.',
          'Học sinh lớp 6 rèn luyện chăm ngoan để xứng đáng là công dân Việt Nam.',
        ],
        checkQuestion: {
          prompt:
            'Theo pháp luật Việt Nam, căn cứ nào để xác định một người là công dân nước Cộng hòa xã hội chủ nghĩa Việt Nam?',
          options: [
            'Có nơi cư trú ổn định tại thành phố lớn.',
            'Có quốc tịch Việt Nam.',
            'Đủ 18 tuổi trở lên và có thẻ căn cước.',
          ],
          correctIndex: 1,
          explanation:
            'Điều 17 Hiến pháp 2013 và Luật Quốc tịch Việt Nam quy định: Công dân nước CHXHCN Việt Nam là người có quốc tịch Việt Nam (bao gồm cả trẻ em ngay từ khi sinh ra).',
        },
        rewards: { seeds: 2, water: 4, crystals: 9, score: 35 },
      },
      {
        id: 'pl-khu-2',
        title: 'Bài 10 · Quyền và nghĩa vụ cơ bản của công dân',
        grade: 'Lớp 6 · Bài 10',
        summary:
          'Quyền công dân luôn gắn liền với nghĩa vụ công dân. Học sinh có quyền được học tập, bình đẳng, chăm sóc sức khỏe, đồng thời có nghĩa vụ tuân thủ pháp luật và bảo vệ tài sản công.',
        keyPoints: [
          'Mọi công dân đều bình đẳng trước pháp luật, không bị phân biệt đối xử.',
          'Học sinh thực hiện tốt quyền học tập đi đôi với nghĩa vụ chấp hành nội quy trường lớp.',
          'Có nghĩa vụ bảo vệ Tổ quốc, giữ gìn an toàn giao thông và tài sản công cộng.',
        ],
        checkQuestion: {
          prompt:
            'Việc làm nào của học sinh lớp 6 thể hiện đúng sự gắn kết giữa quyền và nghĩa vụ công dân?',
          options: [
            'Được đến trường học tập nhưng thường xuyên trốn tiết và làm hỏng bàn ghế của lớp.',
            'Chăm chỉ học tập, tôn trọng thầy cô bạn bè, giữ gìn bàn ghế và chấp hành luật giao thông.',
            'Chỉ đòi hỏi quyền được vui chơi mà không cần thực hiện nội quy nhà trường.',
          ],
          correctIndex: 1,
          explanation:
            'Thực hiện tốt quyền học tập luôn gắn liền với nghĩa vụ chấp hành nội quy, giữ gìn tài sản chung và tôn trọng mọi người.',
        },
        rewards: { seeds: 2, water: 4, crystals: 9, score: 35 },
      },
      {
        id: 'pl-khu-3',
        title: 'Bài 11 · Quyền cơ bản của trẻ em',
        grade: 'Lớp 6 · Bài 11',
        summary:
          'Theo Luật Trẻ em 2016, trẻ em là người dưới 16 tuổi và được pháp luật bảo đảm 4 nhóm quyền cơ bản: Quyền sống còn, Quyền được bảo vệ, Quyền phát triển và Quyền được tham gia.',
        keyPoints: [
          'Nhóm quyền Sống còn: được khai sinh, chăm sóc sức khỏe và đáp ứng nhu cầu sống cơ bản.',
          'Nhóm quyền Bảo vệ: được bảo vệ khỏi bạo lực, xâm hại, bỏ rơi và bóc lột sức lao động.',
          'Nhóm quyền Phát triển & Tham gia: được học tập, vui chơi và bày tỏ ý kiến về việc liên quan đến mình.',
        ],
        checkQuestion: {
          prompt:
            'Trong buổi sinh hoạt lớp, các bạn học sinh lớp 6 được cô giáo mời đóng góp ý kiến xây dựng "Góc đọc sách xanh" của lớp. Điều này thể hiện nhóm quyền nào của trẻ em?',
          options: [
            'Quyền được tham gia.',
            'Quyền được chăm sóc sức khỏe.',
            'Quyền có tài sản riêng.',
          ],
          correctIndex: 0,
          explanation:
            'Trẻ em được bày tỏ ý kiến, nguyện vọng về những vấn đề liên quan đến mình trong nhà trường và gia đình là biểu hiện của nhóm Quyền được tham gia.',
        },
        rewards: { seeds: 3, water: 5, crystals: 11, score: 40 },
      },
      {
        id: 'pl-khu-4',
        title: 'Bài 12 · Thực hiện quyền trẻ em',
        grade: 'Lớp 6 · Bài 12',
        summary:
          'Quyền trẻ em luôn đi đôi với 5 nhóm bổn phận đối với gia đình, nhà trường, cộng đồng, quê hương đất nước và bản thân; đồng thời biết lên tiếng bảo vệ quyền trẻ em qua Tổng đài 111.',
        keyPoints: [
          'Bổn phận với gia đình & nhà trường: hiếu thảo với ông bà cha mẹ, kính trọng thầy cô, đoàn kết với bạn bè.',
          'Bổn phận với bản thân & xã hội: chăm học, rèn luyện đạo đức, giữ gìn vệ sinh và yêu quê hương đất nước.',
          'Khi phát hiện quyền trẻ em bị xâm phạm, gọi ngay Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí 24/7).',
        ],
        checkQuestion: {
          prompt:
            'Khi biết một bạn nhỏ có nguy cơ bị bạo hành hoặc ép nghỉ học đi làm nặng nhọc trái phép, cách hành động đúng nhất để bảo vệ quyền trẻ em là gì?',
          options: [
            'Im lặng bỏ qua vì sợ liên lụy.',
            'Báo ngay cho cha mẹ, thầy cô giáo, người có trách nhiệm hoặc gọi Tổng đài Quốc gia Bảo vệ Trẻ em 111.',
            'Quay video đăng lên mạng xã hội câu tương tác.',
          ],
          correctIndex: 1,
          explanation:
            'Tổng đài Quốc gia Bảo vệ Trẻ em 111 hoạt động miễn phí 24/7 để tiếp nhận thông tin và hỗ trợ can thiệp kịp thời cho trẻ em.',
        },
        rewards: { seeds: 3, water: 5, crystals: 11, score: 40 },
      },
    ],
  },
];

export const PILLARS: PillarMeta[] = [
  {
    id: 'ethics',
    label: 'Đạo đức & Truyền thống',
    shortLabel: 'Đạo đức',
    description: 'Truyền thống gia đình, yêu thương con người, siêng năng kiên trì và tôn trọng sự thật.',
  },
  {
    id: 'law',
    label: 'Công dân & Quyền trẻ em',
    shortLabel: 'Quyền trẻ em',
    description: 'Công dân Việt Nam, quyền và nghĩa vụ cơ bản, 4 nhóm quyền và bổn phận trẻ em.',
  },
  {
    id: 'economy',
    label: 'Tự lập & Tiết kiệm',
    shortLabel: 'Tự lập',
    description: 'Tự nhận thức bản thân, rèn tính tự lập và thực hành tiết kiệm điện, nước, thời gian.',
  },
  {
    id: 'digital',
    label: 'An toàn & Kỹ năng sống',
    shortLabel: 'An toàn',
    description: 'Ứng phó tình huống nguy hiểm, an toàn giao thông và bảo mật trên mạng.',
  },
];

export const GROWTH_STAGES: GrowthStage[] = [
  {
    level: 1,
    name: 'Hạt mầm Chăm ngoan',
    minPoints: 0,
    maxPoints: 99,
    summary: 'Bắt đầu làm quen các chuẩn mực đạo đức nền tảng trong chương trình GDCD.',
  },
  {
    level: 2,
    name: 'Mầm xanh Lễ phép',
    minPoints: 100,
    maxPoints: 199,
    summary: 'Biết kính trọng ông bà, cha mẹ, thầy cô và giữ nếp sống văn minh.',
  },
  {
    level: 3,
    name: 'Chồi non Tự lập',
    minPoints: 200,
    maxPoints: 319,
    summary: 'Tự giác chuẩn bị sách vở, việc cá nhân và không ỷ lại người lớn.',
  },
  {
    level: 4,
    name: 'Lá biếc Siêng năng',
    minPoints: 320,
    maxPoints: 459,
    summary: 'Học tập đều đặn theo thời gian biểu và kiên trì trước bài khó.',
  },
  {
    level: 5,
    name: 'Nhánh nhỏ Trung thực',
    minPoints: 460,
    maxPoints: 619,
    summary: 'Nói đúng sự thật, dũng cảm nhận lỗi và không bao che sai phạm.',
  },
  {
    level: 6,
    name: 'Tán xanh Nhân ái',
    minPoints: 620,
    maxPoints: 799,
    summary: 'Quan tâm, sẻ chia và sẵn sàng giúp đỡ bạn bè gặp khó khăn.',
  },
  {
    level: 7,
    name: 'Cây non Sẻ chia',
    minPoints: 800,
    maxPoints: 999,
    summary: 'Hòa đồng, gắn kết tập thể lớp và biết lắng nghe bạn bè.',
  },
  {
    level: 8,
    name: 'Cây trẻ Giữ truyền thống',
    minPoints: 1000,
    maxPoints: 1219,
    summary: 'Tự hào nguồn cội gia đình và có ý thức giữ gìn di sản văn hóa.',
  },
  {
    level: 9,
    name: 'Búp sáng Tiết kiệm',
    minPoints: 1220,
    maxPoints: 1459,
    summary: 'Sử dụng hợp lý điện nước, tiền bạc, sách vở và thời gian.',
  },
  {
    level: 10,
    name: 'Chiến sĩ An toàn',
    minPoints: 1460,
    maxPoints: 1719,
    summary: 'Nắm vững kỹ năng thoát hiểm, số khẩn cấp và an toàn không gian mạng.',
  },
  {
    level: 11,
    name: 'Công dân Hiểu luật',
    minPoints: 1720,
    maxPoints: 1999,
    summary: 'Hiểu rõ quốc tịch, quyền và nghĩa vụ cơ bản của công dân Việt Nam.',
  },
  {
    level: 12,
    name: 'Người bạn Tích cực',
    minPoints: 2000,
    maxPoints: 2299,
    summary: 'Thực hành thành thạo 4 nhóm quyền trẻ em đi đôi với bổn phận học sinh.',
  },
  {
    level: 13,
    name: 'Sứ giả Công dân xanh',
    minPoints: 2300,
    maxPoints: 2619,
    summary: 'Tích cực bảo vệ môi trường, tiết kiệm năng lượng và lan tỏa việc tốt.',
  },
  {
    level: 14,
    name: 'Thủ lĩnh Nhân cách',
    minPoints: 2620,
    maxPoints: 2959,
    summary: 'Xử lý chuẩn xác tình huống phức tạp với thái độ nhân ái, công bằng.',
  },
  {
    level: 15,
    name: 'Công dân Nhí Tinh thông',
    minPoints: 2960,
    maxPoints: null,
    summary: 'Đạt cấp độ cao nhất môn GDCD: trung thực, tự lập, nhân ái và hiểu luật.',
  },
];

export const CIVIC_SCENARIOS: CivicScenario[] = [
  {
    id: 'sc-family-tradition',
    title: 'Giữ gìn truyền thống hiếu học và nghề thủ công của gia đình',
    grade: 'Lớp 6 · Bài 1: Tự hào về truyền thống gia đình, dòng họ',
    pillar: 'ethics',
    duration: '3 phút thực hành',
    context:
      'Trường tổ chức ngày hội "Giới thiệu nét đẹp gia đình". Lớp 6A1 phân công An kể về truyền thống của nhà mình. Nhà An có nghề đan mây tre truyền thống lâu đời và ông nội luôn dạy con cháu phải cần cù, thật thà, nhưng một bạn trêu rằng nghề thủ công không sang trọng.',
    dilemma:
      'Nếu là An, em sẽ ứng xử thế nào để thể hiện lòng tự hào về truyền thống gia đình mình?',
    choices: [
      {
        id: 'a',
        label: 'Tự tin mang sản phẩm mây tre đến giới thiệu công sức lao động tỉ mỉ và tinh thần cần cù của ông bà, cha mẹ.',
        outcome: 'optimal',
        outcomeText: 'Tự hào & Đáng khen',
        points: 35,
        feedback:
          'Mọi nghề lao động chân chính đều đáng quý. Biết trân trọng công sức của người thân và giới thiệu tự tin chính là giữ gìn truyền thống gia đình.',
        legalBasis: 'Lớp 6 — Bài 1: Tự hào về truyền thống gia đình, dòng họ.',
      },
      {
        id: 'b',
        label: 'Xin cô giáo đổi sang kể chuyện sưu tầm trên mạng thay vì kể về gia đình mình.',
        outcome: 'unsuitable',
        outcomeText: 'Chưa tự tin về cội nguồn',
        points: 5,
        feedback:
          'Né tránh vì lời trêu đùa sẽ làm mất cơ hội lan tỏa những giá trị tốt đẹp của gia đình mình tới bạn bè.',
        legalBasis: 'Chuẩn mực đạo đức: Trân trọng nguồn cội và lao động chân chính.',
      },
      {
        id: 'c',
        label: 'Tranh cãi gay gắt với bạn vừa trêu rồi bỏ không tham gia ngày hội nữa.',
        outcome: 'partial',
        outcomeText: 'Cần bình tĩnh hơn',
        points: 15,
        feedback:
          'Bảo vệ danh dự gia đình là đúng, nhưng cách tốt nhất là bình tĩnh chứng minh giá trị nghề truyền thống thay vì bỏ cuộc.',
        legalBasis: 'Kỹ năng giao tiếp học đường tích cực.',
      },
    ],
  },
  {
    id: 'sc-truth-broken',
    title: 'Lỡ làm hỏng dụng cụ thí nghiệm trong giờ thực hành',
    grade: 'Lớp 6 · Bài 4: Tôn trọng sự thật',
    pillar: 'ethics',
    duration: '3 phút thực hành',
    context:
      'Cuối tiết Khoa học Tự nhiên, trong lúc thu dọn đồ dùng cho tổ, Bình vô ý làm rơi vỡ ống nghiệm thủy tinh. Lúc đó chỉ có bạn thân ngồi cạnh nhìn thấy và khuyên: "Cậu giấu vào sọt rác đi, không ai biết đâu."',
    dilemma:
      'Là học sinh lớp 6 biết tôn trọng sự thật, Bình nên chọn hành động nào?',
    choices: [
      {
        id: 'a',
        label: 'Báo ngay với thầy/cô giáo phụ trách phòng thí nghiệm, nhận lỗi trung thực và quét dọn mảnh vỡ cẩn thận.',
        outcome: 'optimal',
        outcomeText: 'Trung thực & Trách nhiệm',
        points: 35,
        feedback:
          'Nhận lỗi ngay không chỉ thể hiện sự tôn trọng sự thật mà còn giúp thầy cô kịp thời xử lý mảnh thủy tinh nguy hiểm cho các lớp học sau.',
        legalBasis: 'Lớp 6 — Bài 4: Tôn trọng sự thật & Nội quy phòng thực hành.',
      },
      {
        id: 'b',
        label: 'Nghe lời bạn thân giấu mảnh vỡ đi để khỏi bị trừ điểm thi đua của tổ.',
        outcome: 'unsuitable',
        outcomeText: 'Thiếu trung thực & Nguy hiểm',
        points: 5,
        feedback:
          'Giấu giếm sự thật vừa làm mất uy tín bản thân vừa có thể gây thương tích cho người dọn vệ sinh hoặc bạn lớp sau.',
        legalBasis: 'Phẩm chất trung thực của học sinh THCS.',
      },
      {
        id: 'c',
        label: 'Nhờ bạn thân đi báo giúp còn mình ngồi im ở bàn.',
        outcome: 'partial',
        outcomeText: 'Chưa thật sự dũng cảm',
        points: 15,
        feedback:
          'Đã thông báo để xử lý là tốt, nhưng người trực tiếp gây ra sự việc nên dũng cảm tự nhận lỗi.',
        legalBasis: 'Lớp 6 — Rèn luyện bản lĩnh nói thật.',
      },
    ],
  },
  {
    id: 'sc-fire-escape',
    title: 'Phát hiện khói bốc ra từ phòng thiết bị tầng dưới',
    grade: 'Lớp 6 · Bài 7: Ứng phó với tình huống nguy hiểm',
    pillar: 'digital',
    duration: '3 phút thực hành',
    context:
      'Trong giờ ra chơi, em nhìn thấy khói đen và mùi khét bốc ra từ phòng kho thiết bị ở tầng 1 gần cầu thang. Một số bạn tò mò rủ nhau chạy lại gần quay clip xem có cháy thật không.',
    dilemma:
      'Để ứng phó an toàn với tình huống nguy hiểm hỏa hoạn, em cần làm gì ngay lập tức?',
    choices: [
      {
        id: 'a',
        label: 'Hô hoán lớn báo động, chạy báo ngay cho bảo vệ/thầy cô gọi 114 và nhắc các bạn di chuyển ra sân trường thoáng gió.',
        outcome: 'optimal',
        outcomeText: 'Bình tĩnh & Đúng kỹ năng',
        points: 35,
        feedback:
          'Tuyệt vời! Báo động kịp thời cho người lớn, gọi lực lượng chữa cháy 114 và đưa mọi người thoát ra khu vực an toàn là phản ứng chuẩn xác nhất.',
        legalBasis: 'Lớp 6 — Bài 7: Ứng phó tình huống nguy hiểm & Luật PCCC.',
      },
      {
        id: 'b',
        label: 'Chạy vào gần cửa phòng kho mở toang cửa ra để xem lửa cháy ở đâu.',
        outcome: 'unsuitable',
        outcomeText: 'Rất nguy hiểm',
        points: 5,
        feedback:
          'Mở cửa khi có cháy dễ làm oxy tràn vào khiến lửa bùng mạnh và hít phải khí độc.',
        legalBasis: 'Kỹ năng phòng cháy chữa cháy học đường.',
      },
      {
        id: 'c',
        label: 'Chạy lên tầng 3 đóng cửa lớp lại rồi ngồi im chờ chuông vào học.',
        outcome: 'partial',
        outcomeText: 'Chưa thoát hiểm an toàn',
        points: 10,
        feedback:
          'Khói thường bốc lên các tầng cao rất nhanh; cần báo thầy cô và di chuyển xuống mặt đất an toàn theo lối thoát hiểm.',
        legalBasis: 'Nguyên tắc thoát nạn khi có khói lửa.',
      },
    ],
  },
  {
    id: 'sc-saving-habit',
    title: 'Lớp học thường xuyên quên tắt điện và quạt khi xuống sân tập',
    grade: 'Lớp 6 · Bài 8: Tiết kiệm',
    pillar: 'economy',
    duration: '3 phút thực hành',
    context:
      'Tiết 3 cả lớp xuống sân học Thể dục. Khi mọi người ra khỏi lớp, 4 bóng đèn và 4 quạt trần vẫn chạy hết công suất suốt 45 phút vì ai cũng nghĩ "tổ trực nhật sẽ tắt".',
    dilemma:
      'Với tinh thần tiết kiệm và trách nhiệm tập thể, em sẽ đề xuất giải pháp gì?',
    choices: [
      {
        id: 'a',
        label: 'Chủ động tắt ngay thiết bị điện trước khi xuống sân và đề xuất lớp phân công "Đội xung kích tắt điện nước" sau mỗi tiết chuyển phòng.',
        outcome: 'optimal',
        outcomeText: 'Tiết kiệm & Sáng tạo',
        points: 35,
        feedback:
          'Hành động ngay lập tức kết hợp xây dựng thói quen tập thể giúp tiết kiệm điện năng và bảo vệ môi trường bền vững.',
        legalBasis: 'Lớp 6 — Bài 8: Tiết kiệm & Luật Sử dụng năng lượng tiết kiệm, hiệu quả.',
      },
      {
        id: 'b',
        label: 'Kệ vì tiền điện là của nhà trường trả, không phải tiền gia đình mình.',
        outcome: 'unsuitable',
        outcomeText: 'Lãng phí tài sản chung',
        points: 5,
        feedback:
          'Tiết kiệm tài nguyên và bảo vệ tài sản công cộng là trách nhiệm của mỗi học sinh.',
        legalBasis: 'Nghĩa vụ giữ gìn tài sản công của công dân.',
      },
      {
        id: 'c',
        label: 'Chỉ tắt chiếc quạt ngay trên đầu bàn mình ngồi còn các quạt khác để nguyên.',
        outcome: 'partial',
        outcomeText: 'Chưa trọn vẹn',
        points: 15,
        feedback:
          'Tắt điện khu vực mình ngồi là tốt, nhưng chỉ mất thêm vài giây tắt hết cầu dao/công tắc cả phòng sẽ tránh lãng phí hoàn toàn.',
        legalBasis: 'Thói quen tiết kiệm trong sinh hoạt tập thể.',
      },
    ],
  },
  {
    id: 'sc-self-reliance',
    title: 'Bài thuyết trình môn Sử và Địa lí đầu tiên ở cấp THCS',
    grade: 'Lớp 6 · Bài 5: Tự lập',
    pillar: 'economy',
    duration: '3 phút thực hành',
    context:
      'Cuối tuần này Minh có bài thuyết trình 3 phút trước lớp. Vì mới lên lớp 6 còn bỡ ngỡ, Minh định nhờ chị gái đang học lớp 9 viết sẵn toàn bộ bài nói để mình chỉ việc đọc theo.',
    dilemma:
      'Để rèn đức tính tự lập nhưng vẫn hoàn thành tốt bài học, Minh nên làm thế nào?',
    choices: [
      {
        id: 'a',
        label: 'Tự đọc sách tìm ý chính, tự viết dàn ý và tập nói trước gương, sau đó nhờ chị góp ý thêm về cách trình bày.',
        outcome: 'optimal',
        outcomeText: 'Tự lập & Tiến bộ',
        points: 35,
        feedback:
          'Tự làm phần cốt lõi và lắng nghe góp ý giúp Minh rèn tư duy độc lập, tự tin hơn qua từng bài học.',
        legalBasis: 'Lớp 6 — Bài 5: Tự lập.',
      },
      {
        id: 'b',
        label: 'Nhờ chị làm toàn bộ từ A đến Z rồi học thuộc lòng y nguyên.',
        outcome: 'unsuitable',
        outcomeText: 'Ỷ lại vào người khác',
        points: 5,
        feedback:
          'Ỷ lại khiến bản thân không phát triển được kỹ năng tự học và khó tự tin khi thầy cô hỏi thêm.',
        legalBasis: 'Khắc phục thói quen ỷ lại ở học sinh lớp 6.',
      },
      {
        id: 'c',
        label: 'Không chuẩn bị gì và xin cô miễn cho phần thuyết trình vì ngại nói trước lớp.',
        outcome: 'partial',
        outcomeText: 'Thiếu kiên trì vượt khó',
        points: 10,
        feedback:
          'Ai cũng có lần đầu bỡ ngỡ; mạnh dạn chuẩn bị và thử sức sẽ giúp em trưởng thành hơn.',
        legalBasis: 'Lớp 6 — Tự lập và Siêng năng, kiên trì.',
      },
    ],
  },
  {
    id: 'sc-child-rights-work',
    title: 'Bạn cùng lớp phải nghỉ học đi bán hàng cả ngày',
    grade: 'Lớp 6 · Bài 11: Quyền cơ bản của trẻ em',
    pillar: 'law',
    duration: '4 phút thực hành',
    context:
      'Gần đây bạn Nam (11 tuổi, lớp 6A2) thường xuyên nghỉ học vì người bác họ bắt Nam đi bán vé số từ sáng tới tối khuya để lấy tiền, dọa nếu không đi sẽ đánh mắng.',
    dilemma:
      'Nhóm quyền trẻ em nào của Nam đang bị xâm phạm và các bạn cùng lớp nên làm gì để giúp Nam?',
    choices: [
      {
        id: 'a',
        label: 'Quyền được học tập (Phát triển) và Quyền được bảo vệ đang bị xâm phạm; báo ngay cho cô giáo chủ nhiệm, nhà trường hoặc gọi Tổng đài 111.',
        outcome: 'optimal',
        outcomeText: 'Hiểu luật & Nhân ái',
        points: 35,
        feedback:
          'Chính xác! Trẻ em dưới 16 tuổi được pháp luật bảo vệ quyền học tập và nghiêm cấm bóc lột sức lao động, bạo hành. Tổng đài 111 hỗ trợ miễn phí 24/7.',
        legalBasis: 'Luật Trẻ em 2016 (Điều 16, 26, 27) & Quyền được bảo vệ, phát triển.',
      },
      {
        id: 'b',
        label: 'Cả nhóm góp tiền ăn sáng mua hộ đồ cho Nam nhưng giấu kín không nói với thầy cô.',
        outcome: 'partial',
        outcomeText: 'Có lòng tốt nhưng chưa giải quyết gốc rễ',
        points: 15,
        feedback:
          'Sự sẻ chia rất đáng quý nhưng không thể chấm dứt hành vi xâm phạm quyền trẻ em; cần sự can thiệp của nhà trường và cơ quan bảo vệ trẻ em.',
        legalBasis: 'Trách nhiệm phát hiện, thông báo hành vi xâm hại trẻ em.',
      },
      {
        id: 'c',
        label: 'Không quan tâm vì cho rằng đây là chuyện riêng trong gia đình bạn Nam.',
        outcome: 'unsuitable',
        outcomeText: 'Thờ ơ trước vi phạm quyền trẻ em',
        points: 5,
        feedback:
          'Bảo vệ trẻ em là trách nhiệm chung của gia đình, nhà trường và xã hội.',
        legalBasis: 'Luật Trẻ em 2016.',
      },
    ],
  },
  {
    id: 'sc-love-sharing',
    title: 'Bạn cùng lớp bị ốm phải nghỉ học cả tuần',
    grade: 'Lớp 6 · Bài 2: Yêu thương con người',
    pillar: 'ethics',
    duration: '3 phút thực hành',
    context:
      'Bạn Lan phải nằm viện điều trị sốt xuất huyết nên nghỉ học 5 ngày liền, sắp tới lại có bài kiểm tra giữa kì I. Nhà Lan ở gần nhà em.',
    dilemma:
      'Em và nhóm bạn có thể làm gì để thể hiện lòng yêu thương con người thiết thực nhất?',
    choices: [
      {
        id: 'a',
        label: 'Phân công nhau ghi chép bài đầy đủ, chụp/photo vở sạch đẹp nhờ người thân chuyển tới và hướng dẫn Lan ôn lại khi bạn khỏe hơn.',
        outcome: 'optimal',
        outcomeText: 'Yêu thương & Sẻ chia thiết thực',
        points: 35,
        feedback:
          'Lòng yêu thương con người thể hiện bằng hành động quan tâm đúng lúc, giúp bạn vượt qua khó khăn và không bị hổng kiến thức.',
        legalBasis: 'Lớp 6 — Bài 2: Yêu thương con người.',
      },
      {
        id: 'b',
        label: 'Chỉ gửi một tin nhắn chúc mau khỏe rồi đợi bạn tự đi học lại tự mượn vở.',
        outcome: 'partial',
        outcomeText: 'Có quan tâm nhưng chưa đủ',
        points: 15,
        feedback:
          'Hỏi thăm là tốt, nhưng chủ động hỗ trợ bài vở giúp bạn yên tâm điều trị hơn nhiều.',
        legalBasis: 'Tinh thần đoàn kết, tương thân tương ái.',
      },
      {
        id: 'c',
        label: 'Trêu đùa rằng Lan cố tình nghỉ để trốn kiểm tra.',
        outcome: 'unsuitable',
        outcomeText: 'Thiếu cảm thông',
        points: 5,
        feedback:
          'Lời nói vô tâm dễ làm tổn thương bạn khi bạn đang mệt mỏi vì bệnh tật.',
        legalBasis: 'Chuẩn mực ứng xử thân ái trong lớp học.',
      },
    ],
  },
  {
    id: 'sc-cyber-safety-6',
    title: 'Bị bạn ghép ảnh chế giễu trong nhóm chat của khối',
    grade: 'Lớp 6 · An toàn không gian mạng & Quyền được bảo vệ',
    pillar: 'digital',
    duration: '3 phút thực hành',
    context:
      'Một bạn tạo ảnh chế khuôn mặt của Hùng lúc đang phát biểu rồi đăng vào nhóm chat chung kèm lời bình luận chê cười, khiến Hùng rất buồn và không muốn đến lớp.',
    dilemma:
      'Nếu là bạn cùng lớp chứng kiến việc này, em nên hành động ra sao?',
    choices: [
      {
        id: 'a',
        label: 'Nhắn góp ý yêu cầu bạn kia gỡ ảnh ngay, động viên Hùng và báo với cô giáo chủ nhiệm để kịp thời ngăn chặn bắt nạt mạng.',
        outcome: 'optimal',
        outcomeText: 'Bảo vệ bạn & An toàn số',
        points: 35,
        feedback:
          'Chế giễu người khác trên mạng gây tổn thương tâm lý nặng nề. Lên tiếng bảo vệ bạn và báo thầy cô giúp giữ môi trường học đường an toàn.',
        legalBasis: 'Luật Trẻ em 2016 (Quyền được bảo vệ bí mật đời sống riêng tư) & Điều 32 BLDS 2015.',
      },
      {
        id: 'b',
        label: 'Thả biểu tượng cười theo cho vui vì nghĩ chỉ là trêu đùa trẻ con.',
        outcome: 'unsuitable',
        outcomeText: 'Tiếp tay cho bắt nạt trực tuyến',
        points: 5,
        feedback:
          'Tương tác hưởng ứng khiến hành vi bắt nạt lan rộng và làm nạn nhân thêm tổn thương.',
        legalBasis: 'Phòng chống bạo lực học đường & Quy tắc ứng xử trên mạng.',
      },
      {
        id: 'c',
        label: 'Lưu bức ảnh đó về máy để giữ làm kỷ niệm.',
        outcome: 'partial',
        outcomeText: 'Chưa tôn trọng hình ảnh cá nhân',
        points: 10,
        feedback:
          'Không nên lưu giữ hay phát tán hình ảnh gây tổn thương danh dự của bạn mình.',
        legalBasis: 'Quyền đối với hình ảnh cá nhân.',
      },
    ],
  },
  {
    id: 'sc-traffic-grade6',
    title: 'Đi xe đạp dàn hàng ba và không đội mũ trên xe đạp điện',
    grade: 'Lớp 6 · Bài 10: Quyền & nghĩa vụ công dân về An toàn giao thông',
    pillar: 'law',
    duration: '3 phút thực hành',
    context:
      'Tan học, nhóm 3 bạn lớp 6 đạp xe vừa đi vừa trò chuyện dàn hàng ngang chiếm hết làn đường, một bạn đi xe đạp điện còn quên cài quai mũ bảo hiểm.',
    dilemma:
      'Em nên nhắc nhở nhóm bạn như thế nào để đảm bảo an toàn giao thông?',
    choices: [
      {
        id: 'a',
        label: 'Nhắc các bạn đi sát lề phải thành hàng một, và nhắc bạn đi xe đạp điện dừng lại cài chặt quai mũ bảo hiểm.',
        outcome: 'optimal',
        outcomeText: 'Tự giác chấp hành luật',
        points: 35,
        feedback:
          'Đi đúng phần đường, hàng một và đội mũ bảo hiểm cài quai đúng quy cách bảo vệ tính mạng chính mình và người tham gia giao thông.',
        legalBasis: 'Luật Trật tự, an toàn giao thông đường bộ 2024.',
      },
      {
        id: 'b',
        label: 'Kệ vì đoạn đường trước cổng trường ngắn, đi chậm chắc không sao.',
        outcome: 'unsuitable',
        outcomeText: 'Chủ quan, dễ gây tai nạn',
        points: 5,
        feedback:
          'Cổng trường giờ tan tầm rất đông xe cộ; dàn hàng ngang và không cài quai mũ rất dễ xảy ra va chạm.',
        legalBasis: 'Quy định an toàn giao thông cho học sinh.',
      },
      {
        id: 'c',
        label: 'Đạp nhanh vượt lên tách khỏi nhóm nhưng không nhắc các bạn.',
        outcome: 'partial',
        outcomeText: 'An toàn cá nhân nhưng thiếu sẻ chia',
        points: 15,
        feedback:
          'Một lời nhắc nhẹ nhàng giúp cả nhóm bạn tránh nguy hiểm.',
        legalBasis: 'Ý thức công dân nhắc nhau tuân thủ pháp luật.',
      },
    ],
  },
  {
    id: 'sc-self-awareness',
    title: 'Lo lắng vì mình học chậm môn Tiếng Anh hơn các bạn',
    grade: 'Lớp 6 · Bài 6: Tự nhận thức bản thân',
    pillar: 'economy',
    duration: '3 phút thực hành',
    context:
      'Sau bài kiểm tra đầu tiên, Hà thấy mình rất có năng khiếu vẽ và thuyết trình tốt, nhưng phát âm Tiếng Anh còn yếu nên được 6 điểm. Hà bắt đầu tự ti và muốn bỏ không tham gia câu lạc bộ của trường.',
    dilemma:
      'Vận dụng bài học Tự nhận thức bản thân và Siêng năng kiên trì, Hà nên nhìn nhận bản thân thế nào?',
    choices: [
      {
        id: 'a',
        label: 'Ghi nhận điểm mạnh về mỹ thuật để tự tin tham gia CLB, đồng thời lập kế hoạch luyện nghe nói Tiếng Anh 15 phút mỗi ngày.',
        outcome: 'optimal',
        outcomeText: 'Tự tin & Kiên trì cải thiện',
        points: 35,
        feedback:
          'Tự nhận thức đúng giúp ta phát huy sở trường và kiên trì khắc phục điểm yếu từng ngày.',
        legalBasis: 'Lớp 6 — Bài 6: Tự nhận thức bản thân & Bài 3: Siêng năng, kiên trì.',
      },
      {
        id: 'b',
        label: 'Cho rằng mình kém cỏi mọi mặt nên thu mình lại, không tham gia hoạt động nào.',
        outcome: 'unsuitable',
        outcomeText: 'Tự ti quá mức',
        points: 5,
        feedback:
          'Mỗi người đều có điểm mạnh riêng; tự ti sẽ làm lãng phí tài năng của chính mình.',
        legalBasis: 'Lớp 6 — Giá trị bản thân.',
      },
      {
        id: 'c',
        label: 'Chỉ vẽ thật đẹp và bỏ hẳn việc ôn Tiếng Anh vì nghĩ mình không có khiếu.',
        outcome: 'partial',
        outcomeText: 'Thiếu kiên trì khắc phục hạn chế',
        points: 15,
        feedback:
          'Phát huy sở trường là tốt nhưng vẫn cần kiên trì cải thiện môn học còn yếu để phát triển toàn diện.',
        legalBasis: 'Lớp 6 — Siêng năng, kiên trì.',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ======================== CẤP ĐỘ 1 · KHỞI ĐỘNG (13 CÂU) ========================
  {
    id: 'q1',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 1,
    question: 'Những giá trị tốt đẹp về tư tưởng, đức tính, lối sống, nghề nghiệp được lưu giữ và phát huy qua nhiều thế hệ trong gia đình, dòng họ được gọi là gì?',
    options: [
      'Sở thích cá nhân',
      'Truyền thống gia đình, dòng họ',
      'Nội quy nhà trường',
      'Quy định giao thông',
    ],
    correctIndex: 1,
    explanation: 'Truyền thống gia đình, dòng họ là những giá trị tốt đẹp được truyền từ thế hệ này sang thế hệ khác.',
    reference: 'Lớp 6 — Bài 1: Tự hào về truyền thống gia đình, dòng họ',
  },
  {
    id: 'q2',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 1,
    question: 'Yêu thương con người là sự quan tâm, giúp đỡ và làm những điều tốt đẹp cho người khác, nhất là những người như thế nào?',
    options: [
      'Những người có điều kiện giàu có',
      'Những người gặp khó khăn, hoạn nạn',
      'Chỉ những người trong cùng gia đình mình',
      'Những người có thành tích thi đua cao nhất',
    ],
    correctIndex: 1,
    explanation: 'Yêu thương con người thể hiện rõ nhất khi ta cảm thông, sẻ chia với người gặp khó khăn, ốm đau, hoạn nạn.',
    reference: 'Lớp 6 — Bài 2: Yêu thương con người',
  },
  {
    id: 'q3',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 1,
    question: 'Đức tính làm việc tự giác, cần cù, chịu khó và thường xuyên trong học tập, lao động được gọi là gì?',
    options: ['Siêng năng', 'Tự mãn', 'Thụ động', 'Vội vàng'],
    correctIndex: 0,
    explanation: 'Siêng năng là cần cù, tự giác làm việc đều đặn mỗi ngày.',
    reference: 'Lớp 6 — Bài 3: Siêng năng, kiên trì',
  },
  {
    id: 'q4',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 1,
    question: 'Tôn trọng sự thật là suy nghĩ, nói và làm theo đúng điều gì?',
    options: [
      'Theo ý muốn riêng của số đông dù sai',
      'Theo đúng sự thật khách quan đã diễn ra',
      'Theo lời đồn chưa được kiểm chứng',
      'Chỉ nói điều có lợi cho riêng mình',
    ],
    correctIndex: 1,
    explanation: 'Tôn trọng sự thật là suy nghĩ, nói và làm đúng sự thật, dũng cảm bảo vệ lẽ phải.',
    reference: 'Lớp 6 — Bài 4: Tôn trọng sự thật',
  },
  {
    id: 'q5',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 1,
    question: 'Tự làm lấy công việc vừa sức của bản thân mà không trông chờ, ỷ lại vào cha mẹ hay người khác là biểu hiện của phẩm chất nào?',
    options: ['Tự lập', 'Keo kiệt', 'Bảo thủ', 'Nóng vội'],
    correctIndex: 0,
    explanation: 'Tự lập là tự giác lo liệu công việc học tập và sinh hoạt phù hợp lứa tuổi.',
    reference: 'Lớp 6 — Bài 5: Tự lập',
  },
  {
    id: 'q6',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 1,
    question: 'Khả năng hiểu rõ điểm mạnh, điểm yếu, sở thích và cảm xúc của chính mình được gọi là gì?',
    options: ['Tự kiêu', 'Tự nhận thức bản thân', 'Tự ti', 'Phán xét người khác'],
    correctIndex: 1,
    explanation: 'Tự nhận thức bản thân giúp học sinh đánh giá đúng năng lực và tính cách của mình.',
    reference: 'Lớp 6 — Bài 6: Tự nhận thức bản thân',
  },
  {
    id: 'q7',
    grade: 'Học kì II',
    pillar: 'economy',
    level: 1,
    question: 'Biết sử dụng hợp lý, đúng mức của cải vật chất, thời gian và sức lực là biểu hiện của phẩm chất nào?',
    options: ['Tiết kiệm', 'Lãng phí', 'Xa hoa', 'Keo kiệt'],
    correctIndex: 0,
    explanation: 'Tiết kiệm giúp sử dụng hiệu quả nguồn lực và tránh lãng phí.',
    reference: 'Lớp 6 — Bài 8: Tiết kiệm',
  },
  {
    id: 'q8',
    grade: 'Học kì II',
    pillar: 'law',
    level: 1,
    question: 'Theo Điều 17 Hiến pháp năm 2013, công dân nước Cộng hòa xã hội chủ nghĩa Việt Nam là người đáp ứng điều kiện nào?',
    options: [
      'Có tài sản riêng tại Việt Nam',
      'Có quốc tịch Việt Nam',
      'Đủ 18 tuổi trở lên',
      'Biết nhiều ngoại ngữ',
    ],
    correctIndex: 1,
    explanation: 'Quốc tịch Việt Nam là căn cứ duy nhất xác định công dân nước CHXHCN Việt Nam.',
    reference: 'Lớp 6 — Bài 9: Công dân nước CHXHCN Việt Nam',
  },
  {
    id: 'q9',
    grade: 'Học kì II',
    pillar: 'law',
    level: 1,
    question: 'Theo Luật Trẻ em năm 2016 tại Việt Nam, trẻ em là người ở độ tuổi nào?',
    options: ['Dưới 14 tuổi', 'Dưới 16 tuổi', 'Dưới 18 tuổi', 'Từ 6 đến 15 tuổi'],
    correctIndex: 1,
    explanation: 'Điều 1 Luật Trẻ em 2016 quy định: Trẻ em là người dưới 16 tuổi.',
    reference: 'Lớp 6 — Bài 11: Quyền cơ bản của trẻ em',
  },
  {
    id: 'q10',
    grade: 'Học kì II',
    pillar: 'law',
    level: 1,
    question: 'Bốn nhóm quyền cơ bản của trẻ em theo Luật Trẻ em 2016 gồm những nhóm nào?',
    options: [
      'Sống còn, Bảo vệ, Phát triển và Tham gia',
      'Kinh doanh, Bầu cử, Nộp thuế và Tự do đi lại',
      'Lao động, Sở hữu đất đai, Khiếu nại và Học tập',
      'Vui chơi, Nghỉ ngơi, Du lịch và Tiết kiệm',
    ],
    correctIndex: 0,
    explanation: '4 nhóm quyền trẻ em: Quyền được sống còn, Quyền được bảo vệ, Quyền được phát triển và Quyền được tham gia.',
    reference: 'Lớp 6 — Bài 11: Quyền cơ bản của trẻ em',
  },
  {
    id: 'q11',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 1,
    question: 'Khi phát hiện đám cháy khẩn cấp, em cần gọi ngay tới số điện thoại nào của lực lượng Cảnh sát Phòng cháy chữa cháy?',
    options: ['113', '114', '115', '111'],
    correctIndex: 1,
    explanation: '114 là số điện thoại khẩn cấp của lực lượng Phòng cháy chữa cháy & Cứu nạn cứu hộ.',
    reference: 'Lớp 6 — Bài 7: Ứng phó với tình huống nguy hiểm',
  },
  {
    id: 'q12',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 1,
    question: 'Tổng đài điện thoại quốc gia miễn phí tiếp nhận thông tin bảo vệ trẻ em tại Việt Nam là số nào?',
    options: ['111', '112', '114', '115'],
    correctIndex: 0,
    explanation: 'Tổng đài 111 hoạt động 24/7 hoàn toàn miễn phí để bảo vệ và hỗ trợ trẻ em.',
    reference: 'Luật Trẻ em 2016 — Tổng đài 111',
  },
  {
    id: 'q13',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 1,
    question: 'Số điện thoại khẩn cấp để gọi lực lượng Công an khi có trộm cướp, ẩu đả hoặc gây rối trật tự là số nào?',
    options: ['111', '113', '114', '115'],
    correctIndex: 1,
    explanation: '113 là số khẩn cấp gọi Công an (115 là Cấp cứu y tế, 114 là Cứu hỏa, 111 là Bảo vệ trẻ em).',
    reference: 'Lớp 6 — Bài 7: Ghi nhớ các số điện thoại khẩn cấp',
  },

  // ======================== CẤP ĐỘ 2 · THÔNG HIỂU (13 CÂU) ========================
  {
    id: 'q14',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 2,
    question: 'Hành vi nào dưới đây KHÔNG phải là biểu hiện của lòng yêu thương con người đúng đắn?',
    options: [
      'Quyên góp sách vở cũ tặng các bạn học sinh vùng lũ',
      'Chăm sóc ông bà khi ốm đau',
      'Bao che cho bạn thân quay cóp trong giờ kiểm tra',
      'Dắt người già hoặc em nhỏ qua đường an toàn',
    ],
    correctIndex: 2,
    explanation: 'Bao che khuyết điểm là làm hại sự tiến bộ và tính trung thực của bạn, không phải yêu thương đúng nghĩa.',
    reference: 'Lớp 6 — Bài 2 & Bài 4: Yêu thương & Tôn trọng sự thật',
  },
  {
    id: 'q15',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 2,
    question: 'Câu tục ngữ "Có công mài sắt, có ngày nên kim" khuyên học sinh rèn luyện đức tính nào?',
    options: [
      'Tự hào về truyền thống dòng họ',
      'Siêng năng, kiên trì vượt khó để đạt thành công',
      'Tiết kiệm điện nước hằng ngày',
      'Chấp hành luật giao thông đường bộ',
    ],
    correctIndex: 1,
    explanation: 'Câu tục ngữ ca ngợi sự kiên trì, chịu khó mài giũa mỗi ngày sẽ tạo nên thành quả lớn.',
    reference: 'Lớp 6 — Bài 3: Siêng năng, kiên trì',
  },
  {
    id: 'q16',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 2,
    question: 'Điền từ còn thiếu vào câu tục ngữ nói về phẩm chất ngay thẳng, trung thực: "Giấy rách phải giữ lấy ..."',
    options: ['mép', 'lề', 'bìa', 'chữ'],
    correctIndex: 1,
    explanation: '"Giấy rách phải giữ lấy lề" khuyên con người dù trong hoàn cảnh nào cũng phải giữ phẩm giá, sự trung thực và đạo đức.',
    reference: 'Lớp 6 — Bài 1 & Bài 4: Truyền thống & Tôn trọng sự thật',
  },
  {
    id: 'q17',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 2,
    question: 'Nhận định nào sau đây ĐÚNG khi nói về truyền thống gia đình, dòng họ?',
    options: [
      'Mọi tập tục cũ trong dòng họ đều là truyền thống tốt đẹp cần giữ nguyên vẹn',
      'Chỉ những giá trị tốt đẹp (hiếu học, cần cù, nhân nghĩa, nghề lương thiện...) mới là truyền thống cần giữ gìn và phát huy',
      'Gia đình làm nghề nông hoặc buôn bán nhỏ thì không có truyền thống đáng tự hào',
      'Học sinh lớp 6 còn nhỏ nên chưa cần quan tâm tới truyền thống gia đình',
    ],
    correctIndex: 1,
    explanation: 'Cần biết chọn lọc, tự hào về truyền thống tốt đẹp và loại bỏ những hủ tục lạc hậu.',
    reference: 'Lớp 6 — Bài 1: Tự hào về truyền thống gia đình, dòng họ',
  },
  {
    id: 'q18',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 2,
    question: 'Sự khác nhau cơ bản giữa đức tính "Tự lập" và tính "Bảo thủ, cố chấp" là gì?',
    options: [
      'Người tự lập tự làm việc vừa sức nhưng sẵn sàng lắng nghe góp ý đúng; người bảo thủ từ chối mọi lời khuyên hợp lý',
      'Người tự lập luôn làm hộ bài tập cho bạn bè',
      'Người tự lập không bao giờ hỏi thầy cô khi chưa hiểu bài',
      'Cả hai đều có biểu hiện giống hệt nhau',
    ],
    correctIndex: 0,
    explanation: 'Tự lập khác với tách biệt hay cố chấp; người tự lập luôn cầu thị tiếp thu điều hay.',
    reference: 'Lớp 6 — Bài 5: Tự lập',
  },
  {
    id: 'q19',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 2,
    question: 'Điểm khác nhau giữa người "Tự tin vào bản thân" và người "Tự kiêu" là gì?',
    options: [
      'Người tự tin đánh giá đúng năng lực mình và tôn trọng bạn bè; người tự kiêu coi thường người khác',
      'Người tự tin không bao giờ nhận mình có khuyết điểm',
      'Người tự tin luôn giấu hết khả năng của bản thân',
      'Tự tin và tự kiêu hoàn toàn đồng nghĩa',
    ],
    correctIndex: 0,
    explanation: 'Tự nhận thức đúng giúp ta tự tin vừa độ, khiêm tốn học hỏi thay vì tự kiêu.',
    reference: 'Lớp 6 — Bài 6: Tự nhận thức bản thân',
  },
  {
    id: 'q20',
    grade: 'Học kì II',
    pillar: 'economy',
    level: 2,
    question: 'Hành động nào sau đây thể hiện thói quen tiết kiệm thời gian khoa học nhất?',
    options: [
      'Lập thời gian biểu cân bằng giữa học bài, phụ giúp gia đình và nghỉ ngơi, làm việc nào dứt điểm việc đó',
      'Thức khuya chơi game rồi ngủ gật trong giờ học sáng hôm sau',
      'Làm bài tập qua loa cho thật nhanh để đi chơi',
      'Ngồi vào bàn học liên tục 6 tiếng không nghỉ giải lao',
    ],
    correctIndex: 0,
    explanation: 'Tiết kiệm thời gian là biết lập kế hoạch hợp lý và tránh trì hoãn.',
    reference: 'Lớp 6 — Bài 8: Tiết kiệm',
  },
  {
    id: 'q21',
    grade: 'Học kì II',
    pillar: 'economy',
    level: 2,
    question: 'Vì sao hành vi "Keo kiệt" không được coi là "Tiết kiệm"?',
    options: [
      'Vì keo kiệt là bủn xỉn quá mức, không chi cho cả nhu cầu chính đáng hay giúp đỡ người gặp hoạn nạn',
      'Vì người tiết kiệm tiêu nhiều tiền hơn người lãng phí',
      'Vì tiết kiệm chỉ áp dụng với điện và nước, không áp dụng với tiền bạc',
      'Vì keo kiệt giúp mọi người yêu quý hơn',
    ],
    correctIndex: 0,
    explanation: 'Tiết kiệm gắn với sự hợp lý và nhân ái; keo kiệt là tính toán hẹp hòi chỉ nghĩ đến giữ cho riêng mình.',
    reference: 'Lớp 6 — Bài 8: Phân biệt Tiết kiệm và Keo kiệt',
  },
  {
    id: 'q22',
    grade: 'Học kì II',
    pillar: 'law',
    level: 2,
    question: 'Vì sao nói quyền và nghĩa vụ của công dân không tách rời nhau?',
    options: [
      'Công dân được Nhà nước bảo đảm quyền lợi đồng thời phải thực hiện nghĩa vụ tương ứng để xã hội công bằng, trật tự',
      'Chỉ người đủ 18 tuổi mới có quyền, còn học sinh chỉ có nghĩa vụ',
      'Công dân có quyền lựa chọn hưởng quyền mà bỏ qua nghĩa vụ',
      'Nghĩa vụ chỉ áp dụng khi công dân đi du lịch nước ngoài',
    ],
    correctIndex: 0,
    explanation: 'Điều 15 Hiến pháp 2013 khẳng định quyền công dân luôn đi liền với nghĩa vụ công dân.',
    reference: 'Lớp 6 — Bài 10: Quyền và nghĩa vụ cơ bản của công dân',
  },
  {
    id: 'q23',
    grade: 'Học kì II',
    pillar: 'law',
    level: 2,
    question: 'Nhận định nào sau đây ĐÚNG về quyền công dân của trẻ em lớp 6?',
    options: [
      'Học sinh lớp 6 có quốc tịch Việt Nam đã là công dân nước CHXHCN Việt Nam ngay từ nhỏ',
      'Phải chờ đến 18 tuổi làm thẻ căn cước mới được gọi là công dân Việt Nam',
      'Trẻ em chỉ có quyền học tập, không có quyền được bày tỏ ý kiến',
      'Chỉ trẻ em sinh tại Việt Nam mới có quyền công dân',
    ],
    correctIndex: 0,
    explanation: 'Ngay từ khi sinh ra có quốc tịch Việt Nam, trẻ em đã là công dân Việt Nam và được pháp luật bảo hộ.',
    reference: 'Lớp 6 — Bài 9: Công dân nước CHXHCN Việt Nam',
  },
  {
    id: 'q24',
    grade: 'Học kì II',
    pillar: 'law',
    level: 2,
    question: 'Việc trẻ em được làm giấy khai sinh đúng hạn, được tiêm phòng vắc-xin và chăm sóc khi ốm đau thuộc nhóm quyền nào?',
    options: [
      'Nhóm quyền được sống còn',
      'Nhóm quyền được tham gia',
      'Nhóm quyền tự do kinh doanh',
      'Nhóm quyền bầu cử',
    ],
    correctIndex: 0,
    explanation: 'Được khai sinh, có quốc tịch, chăm sóc sức khỏe và đáp ứng nhu cầu sống cơ bản thuộc Quyền được sống còn.',
    reference: 'Lớp 6 — Bài 11: Quyền cơ bản của trẻ em',
  },
  {
    id: 'q25',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 2,
    question: 'Khi đang đi xe đạp ngoài đường mà trời bất ngờ nổi dông kèm sấm sét, cách làm nào an toàn hơn?',
    options: [
      'Tránh xa cột điện, cây cao; tìm nơi trú kiên cố an toàn chờ ngớt sấm sét',
      'Đứng nép sát dưới gốc cây cổ thụ cao nhất ven đường',
      'Cầm ô có cán kim loại đi tiếp thật nhanh giữa cánh đồng trống',
      'Bám sát vào sau xe tải lớn để che mưa',
    ],
    correctIndex: 0,
    explanation: 'Gốc cây cao và vật kim loại dễ hút sét; cần vào nhà kiên cố tránh trú an toàn.',
    reference: 'Lớp 6 — Bài 7: Ứng phó thiên tai, dông sét',
  },
  {
    id: 'q26',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 2,
    question: 'Vì sao không nên chụp ảnh thẻ học sinh hoặc giấy khen có số điện thoại cha mẹ đăng công khai lên mạng xã hội?',
    options: [
      'Vì kẻ xấu có thể lấy thông tin cá nhân để giả danh lừa đảo hoặc quấy rối gia đình',
      'Vì đăng ảnh giấy khen sẽ bị nhà trường thu hồi danh hiệu',
      'Vì mạng xã hội không cho phép đăng ảnh học sinh mặc đồng phục',
      'Vì ảnh chụp sẽ bị giảm độ phân giải sau 24 giờ',
    ],
    correctIndex: 0,
    explanation: 'Che hoặc không công khai dữ liệu cá nhân nhạy cảm là nguyên tắc vàng giữ an toàn trên mạng.',
    reference: 'Kỹ năng Công dân số an toàn lớp 6',
  },

  // ======================== CẤP ĐỘ 3 · THỰC HÀNH (13 CÂU) ========================
  {
    id: 'q27',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 3,
    question: 'Trong nhóm làm báo tường chào mừng ngày 20/11, một bạn chép nguyên bài thơ trên mạng rồi ghi tên mình là tác giả. Em sẽ góp ý thế nào?',
    options: [
      'Khuyên bạn trung thực ghi đúng tên tác giả hoặc cả nhóm cùng tự sáng tác để tôn trọng sự thật',
      'Đồng ý giữ nguyên tên bạn để báo tường nhìn đẹp hơn',
      'Sửa 2 từ trong bài thơ rồi ghi tên cả nhóm',
      'Im lặng không nói gì để tránh mất lòng',
    ],
    correctIndex: 0,
    explanation: 'Trung thực trong học tập là tôn trọng sản phẩm trí tuệ và không nhận công sức của người khác.',
    reference: 'Lớp 6 — Bài 4: Tôn trọng sự thật',
  },
  {
    id: 'q28',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 3,
    question: 'Bạn Hoa mới chuyển trường xuống lớp 6A1, giọng địa phương hơi khác nên hay ngồi lặng lẽ một mình. Em và nhóm bạn nên làm gì?',
    options: [
      'Chủ động ngồi cạnh làm quen, rủ Hoa chơi cùng giờ ra chơi và động viên bạn phát biểu',
      'Cười khúc khích mỗi khi bạn đọc bài',
      'Tách nhóm không rủ bạn vào tổ trực nhật',
      'Đợi đến cuối học kì xem bạn có hòa nhập được không',
    ],
    correctIndex: 0,
    explanation: 'Sự cởi mở, tôn trọng khác biệt vùng miền giúp tập thể lớp gắn kết yêu thương.',
    reference: 'Lớp 6 — Bài 2: Yêu thương con người',
  },
  {
    id: 'q29',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 3,
    question: 'Bố mẹ đi công tác 2 ngày, ở nhà có bà nội và em học lớp 6. Việc làm nào thể hiện rõ nhất tính tự lập của em?',
    options: [
      'Tự đặt báo thức đi học đúng giờ, dọn phòng gọn gàng, phụ bà việc vừa sức và làm đủ bài tập',
      'Sang nhà bạn ở nhờ cả 2 ngày để không phải tự chuẩn bị cơm',
      'Nhờ bà nội soạn giúp cặp sách và gọi dậy nhiều lần',
      'Xin nghỉ học vì không có bố mẹ đưa đón',
    ],
    correctIndex: 0,
    explanation: 'Chủ động chăm lo sinh hoạt cá nhân và đỡ đần bà là biểu hiện đẹp của học sinh tự lập.',
    reference: 'Lớp 6 — Bài 5: Tự lập',
  },
  {
    id: 'q30',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 3,
    question: 'Tùng đặt mục tiêu chạy bền 500m nhưng mới tập 2 buổi thấy mỏi chân nên định bỏ cuộc. Em sẽ khuyên Tùng thế nào?',
    options: [
      'Khuyên Tùng giữ nhịp chạy vừa sức, tập tăng dần mỗi ngày và cùng chạy với bạn để thêm quyết tâm',
      'Khuyên Tùng nghỉ luôn vì không có năng khiếu thể thao',
      'Bảo Tùng trốn tiết Thể dục vào hôm kiểm tra',
      'Khuyên Tùng nhịn ăn trước hôm thi cho nhẹ người',
    ],
    correctIndex: 0,
    explanation: 'Kiên trì đi cùng phương pháp rèn luyện từng bước giúp vượt qua thử thách bền vững.',
    reference: 'Lớp 6 — Bài 3: Siêng năng, kiên trì',
  },
  {
    id: 'q31',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 3,
    question: 'Em mượn chiếc thước kẻ của bạn cùng bàn nhưng lỡ làm gãy đôi. Em nên ứng xử như thế nào cho đúng chuẩn mực đạo đức?',
    options: [
      'Chủ động xin lỗi bạn thật lòng và dùng tiền tiết kiệm mua trả bạn chiếc thước mới tương xứng',
      'Lén đặt lại vào hộp bút của bạn rồi giả vờ không biết',
      'Nói là thước của bạn vốn đã giòn sẵn nên tự gãy',
      'Giấu đi và bảo bạn tự tìm trong cặp',
    ],
    correctIndex: 0,
    explanation: 'Dũng cảm nhận lỗi và khắc phục hậu quả giúp giữ gìn tình bạn chân thành, tin cậy.',
    reference: 'Lớp 6 — Bài 4: Tôn trọng sự thật & Trung thực',
  },
  {
    id: 'q32',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 3,
    question: 'Trong ngày giỗ tổ dòng họ, thấy các em nhỏ chạy đùa ồn ào quanh bàn thờ trang nghiêm, học sinh lớp 6 nên làm gì?',
    options: [
      'Nhẹ nhàng dắt các em ra sân chơi an toàn và giải thích cho các em giữ thái độ lễ phép khi tưởng nhớ tổ tiên',
      'Quát mắng các em thật to trước mặt khách',
      'Tham gia chạy nhảy đùa nghịch cùng các em',
      'Bỏ về phòng riêng bấm điện thoại cho yên tĩnh',
    ],
    correctIndex: 0,
    explanation: 'Giữ nét đẹp trang nghiêm ngày giỗ tổ và biết bảo ban em nhỏ thể hiện sự trân trọng truyền thống gia đình.',
    reference: 'Lớp 6 — Bài 1: Tự hào về truyền thống gia đình, dòng họ',
  },
  {
    id: 'q33',
    grade: 'Học kì II',
    pillar: 'economy',
    level: 3,
    question: 'Mỗi tuần An được cho 50.000đ tiêu vặt. Cách chi tiêu nào thể hiện sự tiết kiệm và nhân ái?',
    options: [
      'Bỏ ống 20.000đ mua sách, chi 20.000đ mua đồ dùng cần thiết và dành 10.000đ góp quỹ giúp bạn khó khăn',
      'Tiêu hết sạch vào trà sữa và đồ chơi ngay ngày đầu tuần',
      'Không dám mua bút mới dù bút cũ đã hết mực từ lâu',
      'Thấy bạn có đồ đắt tiền là đòi mẹ mua cho bằng được',
    ],
    correctIndex: 0,
    explanation: 'Quản lý chi tiêu cân đối giữa tiết kiệm, nhu cầu thiết yếu và sẻ chia cộng đồng rất đáng khen.',
    reference: 'Lớp 6 — Bài 8: Tiết kiệm',
  },
  {
    id: 'q34',
    grade: 'Học kì II',
    pillar: 'law',
    level: 3,
    question: 'Một nhóm học sinh vẽ bậy lên tường lớp học vì nghĩ "cuối năm trường cũng quét vôi lại". Việc làm này vi phạm nghĩa vụ nào?',
    options: [
      'Nghĩa vụ giữ gìn, bảo vệ tài sản công cộng và chấp hành nội quy nhà trường',
      'Quyền tự do sáng tạo nghệ thuật',
      'Quyền được vui chơi giải trí',
      'Quyền được tham gia sinh hoạt tập thể',
    ],
    correctIndex: 0,
    explanation: 'Trường lớp, bàn ghế là tài sản chung phục vụ nhiều thế hệ học sinh; mỗi em đều có trách nhiệm bảo vệ.',
    reference: 'Lớp 6 — Bài 10: Quyền và nghĩa vụ cơ bản của công dân',
  },
  {
    id: 'q35',
    grade: 'Học kì II',
    pillar: 'law',
    level: 3,
    question: 'Em muốn xin bố mẹ tham gia CLB Bóng rổ sau giờ học nhưng bố mẹ lo em chểnh mảng bài vở. Em nên làm gì?',
    options: [
      'Lễ phép trao đổi nguyện vọng, lập thời gian biểu học - tập luyện rõ ràng và giữ đúng cam kết',
      'Tự ý đi chơi bóng mà không xin phép bố mẹ',
      'Giận dỗi không ăn cơm tối để gây áp lực',
      'Nói dối là ở lại trường phụ đạo để đi chơi bóng rổ',
    ],
    correctIndex: 0,
    explanation: 'Bày tỏ ý kiến đi kèm tinh thần trách nhiệm và sự trung thực giúp bố mẹ tin tưởng ủng hộ.',
    reference: 'Lớp 6 — Bài 11 & Bài 12: Quyền tham gia & Bổn phận trẻ em',
  },
  {
    id: 'q36',
    grade: 'Học kì II',
    pillar: 'law',
    level: 3,
    question: 'Khi lớp biểu quyết chọn điểm tham quan dã ngoại mà ý kiến của em không trùng với đa số, thái độ nào là phù hợp nhất?',
    options: [
      'Tôn trọng quyết định của tập thể và vui vẻ hợp tác chuẩn bị chuyến đi chung',
      'Tẩy chay chuyến đi và nói xấu ban cán sự lớp',
      'Tìm cách bỏ phiếu lại nhiều lần cho đến khi thắng',
      'Không tham gia thảo luận rồi sau đó trách móc cả lớp',
    ],
    correctIndex: 0,
    explanation: 'Biết nêu ý kiến xây dựng và tôn trọng kết quả biểu quyết chung thể hiện văn hóa dân chủ học đường.',
    reference: 'Lớp 6 — Quyền tham gia & Trách nhiệm tập thể',
  },
  {
    id: 'q37',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 3,
    question: 'Nhìn thấy mẹ vừa đi làm về mệt mà bát đũa chưa rửa, nhà chưa quét, hành động nào vừa hiếu thảo vừa tự lập?',
    options: [
      'Chủ động quét nhà, rửa bát giúp mẹ và mời mẹ cốc nước mát nghỉ ngơi',
      'Nhắc mẹ tranh thủ nấu cơm kẻo muộn',
      'Ngồi xem hoạt hình vì coi đó là việc người lớn',
      'Chỉ thu dọn góc bàn học của riêng mình',
    ],
    correctIndex: 0,
    explanation: 'Chủ động làm việc nhà vừa sức để chia sẻ nhọc nhằn cùng cha mẹ là bổn phận đẹp của trẻ em.',
    reference: 'Lớp 6 — Bài 2, Bài 5 & Bổn phận đối với gia đình',
  },
  {
    id: 'q38',
    grade: 'Học kì II',
    pillar: 'ethics',
    level: 3,
    question: 'Trong giờ kiểm tra, bạn thân ngồi cạnh khẽ hỏi em đáp án câu trắc nghiệm khó. Để giữ sự trung thực nhưng không làm sứt mẻ tình bạn, em nên làm gì?',
    options: [
      'Ra hiệu từ chối nhẹ nhàng để cả hai tự làm bài, hết giờ sẽ cùng bạn giảng lại kiến thức phần đó',
      'Chép nhanh đáp án ra giấy nháp ném sang cho bạn',
      'Đứng lên mách cô giáo thật to trước cả lớp để lấy điểm thưởng',
      'Che bài kín mít rồi không nói chuyện với bạn nữa',
    ],
    correctIndex: 0,
    explanation: 'Từ chối gian lận trong thi cử và tận tình giúp bạn ôn bài sau giờ học mới là tình bạn chân chính.',
    reference: 'Lớp 6 — Bài 2 & Bài 4: Yêu thương đúng cách & Tôn trọng sự thật',
  },
  {
    id: 'q39',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 3,
    question: 'Sau khi tham gia tiết Sinh hoạt hướng nghiệp, Lan nhận ra mình thích trồng cây nhưng hay quên tưới nước đúng lịch. Lan nên vận dụng bài học Tự nhận thức bản thân thế nào?',
    options: [
      'Ghi nhận sở thích chăm cây và đặt bảng nhắc lịch trên bàn học để rèn tính đều đặn, khắc phục tính hay quên',
      'Bỏ luôn sở thích trồng cây vì nghĩ mình không hợp',
      'Nhờ em nhỏ tưới hộ hoàn toàn từ đầu đến cuối',
      'Chỉ tưới nước thật nhiều vào cuối tuần một lần cho tiện',
    ],
    correctIndex: 0,
    explanation: 'Hiểu hạn chế của bản thân giúp ta tìm giải pháp cụ thể để rèn luyện tốt hơn mỗi ngày.',
    reference: 'Lớp 6 — Bài 6: Tự nhận thức bản thân',
  },

  // ======================== CẤP ĐỘ 4 · VẬN DỤNG CAO (13 CÂU) ========================
  {
    id: 'q40',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Đang ở trong hành lang có khói dày đặc do hỏa hoạn, kỹ năng thoát hiểm nào giúp hạn chế ngạt khói độc?',
    options: [
      'Thấm ướt khăn vải che mũi miệng, cúi thật thấp men theo tường ra cầu thang bộ thoát hiểm',
      'Chạy thẳng vào thang máy bấm xuống tầng 1 thật nhanh',
      'Đứng thẳng người chạy thật nhanh xuyên qua làn khói dày',
      'Trốn vào tủ quần áo đóng kín cửa chờ đợi',
    ],
    correctIndex: 0,
    explanation: 'Khói độc bốc lên cao nên cần cúi thấp, che khăn ẩm và tuyệt đối không dùng thang máy khi có cháy.',
    reference: 'Lớp 6 — Bài 7: Kỹ năng thoát hiểm khi có cháy',
  },
  {
    id: 'q41',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Phát hiện một em nhỏ hàng xóm thường xuyên bị người lớn trong nhà đánh đập, bỏ đói, em cần hành động thế nào?',
    options: [
      'Báo ngay cho bố mẹ, thầy cô hoặc gọi Tổng đài 111 / công an địa phương để kịp thời hỗ trợ em nhỏ',
      'Quay video đăng mạng xã hội để câu lượt thích',
      'Làm ngơ vì cho rằng chuyện nhà người khác không liên quan mình',
      'Tự mình xông vào nhà hàng xóm tranh cãi',
    ],
    correctIndex: 0,
    explanation: 'Thông báo cho người lớn tin cậy hoặc Tổng đài 111 giúp bảo vệ trẻ em bị bạo hành kịp thời và an toàn.',
    reference: 'Luật Trẻ em 2016 — Quyền được bảo vệ',
  },
  {
    id: 'q42',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Khi đi tham quan công viên đông người bị lạc mất bố mẹ, học sinh lớp 6 nên tìm ai để nhờ hỗ trợ an toàn nhất?',
    options: [
      'Nhân viên bảo vệ mặc đồng phục, chú công an hoặc quầy vé cố định để nhờ gọi điện cho bố mẹ',
      'Đi theo một người lạ mặt hứa dẫn ra ngoài bãi xe tìm bố mẹ',
      'Chạy ra ngoài đường lớn tự đi bộ về nhà một mình',
      'Trốn vào góc tối vắng người ngồi khóc',
    ],
    correctIndex: 0,
    explanation: 'Đứng tại khu vực sáng sủa, đông người và tìm nhân viên bảo vệ, công an hoặc quầy hỗ trợ chính thức là cách an toàn nhất.',
    reference: 'Lớp 6 — Bài 7: Ứng phó khi bị lạc',
  },
  {
    id: 'q43',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Khi nhìn thấy một bạn bị trượt chân rơi xuống ao sâu, học sinh lớp 6 KHÔNG biết bơi cần xử lý thế nào để cứu bạn an toàn?',
    options: [
      'Hô hoán lớn gọi người lớn tới cứu, đồng thời ném phao, can nhựa hoặc đưa sào dài từ trên bờ cho bạn bám vào',
      'Nhảy ngay xuống nước kéo bạn lên dù mình không biết bơi',
      'Nắm tay bạn khác đứng sát mép nước trơn để kéo bạn lên trực tiếp',
      'Chạy đi tìm điện thoại chụp ảnh trước rồi mới gọi người',
    ],
    correctIndex: 0,
    explanation: 'Tuyệt đối không nhảy xuống nước khi không biết bơi hoặc chưa có kỹ năng cứu đuối; phải gọi người lớn và cứu gián tiếp bằng sào, phao.',
    reference: 'Lớp 6 — Bài 7: Phòng tránh tai nạn đuối nước',
  },
  {
    id: 'q44',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Đang ở nhà một mình thì ngửi thấy mùi khí gas rò rỉ nồng nặc từ bếp, hành động đầu tiên em KHÔNG ĐƯỢC làm là gì?',
    options: [
      'Bật công tắc đèn điện, bật quạt điện hoặc quẹt bật lửa trong phòng',
      'Mở rộng các cửa sổ cho thông thoáng không khí',
      'Khóa van bình gas nếu an toàn rồi chạy ra ngoài thoáng khí',
      'Gọi ngay cho bố mẹ hoặc hàng xóm tin cậy để xử lý',
    ],
    correctIndex: 0,
    explanation: 'Tia lửa điện từ công tắc đèn/quạt có thể gây nổ ngay lập tức khi khí gas đậm đặc trong phòng kín.',
    reference: 'Lớp 6 — Bài 7: Phòng chống cháy nổ gia đình',
  },
  {
    id: 'q45',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Một tin nhắn gửi đường link lạ nói "Chúc mừng tài khoản game của em trúng 5.000 kim cương, hãy nhập mật khẩu tài khoản và mã OTP của bố mẹ để nhận". Em xử lý ra sao?',
    options: [
      'Xóa ngay tin nhắn, tuyệt đối không bấm vào đường link hay cung cấp OTP và báo cho bố mẹ biết',
      'Nhập thử mật khẩu tài khoản phụ xem có nhận được quà thật không',
      'Gửi đường link đó cho bạn bè cùng lớp thử trước',
      'Trả lời tin nhắn hỏi thêm chi tiết khuyến mãi',
    ],
    correctIndex: 0,
    explanation: 'Đây là thủ đoạn lừa đảo đánh cắp tài khoản và tiền qua mạng; không bao giờ chia sẻ mật khẩu hay mã OTP.',
    reference: 'An toàn không gian mạng cho học sinh lớp 6',
  },
  {
    id: 'q46',
    grade: 'Kỹ năng & Luật',
    pillar: 'law',
    level: 4,
    question: 'Khi đi học bằng xe đạp điện trên đường phố có vỉa hè và đèn tín hiệu, cách đi nào tuân thủ đúng Luật Trật tự, an toàn giao thông?',
    options: [
      'Đi sát lề phải theo một hàng, đội mũ bảo hiểm cài quai chắc chắn và dừng trước vạch khi gặp đèn đỏ',
      'Đi lên vỉa hè cho nhanh vì đường dưới lòng đường đông xe',
      'Đội mũ bảo hiểm nhưng không cài quai để khỏi vướng cằm',
      'Vượt đèn vàng thật nhanh khi thấy ngã tư ít xe',
    ],
    correctIndex: 0,
    explanation: 'Học sinh đi xe đạp/xe đạp điện phải đi đúng phần đường, hàng một, chấp hành tín hiệu đèn và đội mũ bảo hiểm cài quai đúng quy cách.',
    reference: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
  },
  {
    id: 'q47',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Trong nhóm chat lớp, một số bạn chế ảnh dìm hàng khuôn mặt của bạn Minh và cười đùa bình luận ác ý. Em nên làm gì?',
    options: [
      'Khuyên các bạn gỡ ảnh ngay vì đó là bắt nạt mạng, động viên Minh và báo cô giáo chủ nhiệm nếu không dừng lại',
      'Thả biểu tượng cười theo cho hòa đồng với nhóm',
      'Lưu ảnh lại để sau này trêu lại bạn khác',
      'Thoát nhóm chat để không phải quan tâm',
    ],
    correctIndex: 0,
    explanation: 'Lên tiếng bảo vệ bạn trước hành vi bắt nạt trực tuyến thể hiện lòng nhân ái và tôn trọng danh dự, hình ảnh cá nhân.',
    reference: 'Luật Trẻ em 2016 & Bộ quy tắc ứng xử trên mạng xã hội',
  },
  {
    id: 'q48',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Một người mới quen qua game rủ em cuối tuần trốn bố mẹ ra quán cà phê gặp mặt riêng để "tặng skin game xịn". Em nên làm gì?',
    options: [
      'Từ chối dứt khoát, chặn liên hệ lạ và kể ngay cho bố mẹ hoặc thầy cô biết',
      'Rủ thêm một bạn cùng lớp đi gặp cho vui và đỡ sợ',
      'Đi gặp một lát ở gần nhà chắc không nguy hiểm',
      'Hứa hẹn hẹn gặp vào tuần sau để khỏi mất lòng',
    ],
    correctIndex: 0,
    explanation: 'Tuyệt đối không gặp mặt riêng với người quen qua mạng để phòng tránh nguy cơ bị lừa gạt, bắt cóc hoặc xâm hại.',
    reference: 'Kỹ năng tự bảo vệ trẻ em trên không gian mạng',
  },
  {
    id: 'q49',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Khi có mưa lũ lớn làm nước dâng ngập đường trước cổng khu dân cư, học sinh cần chú ý nguyên tắc an toàn nào?',
    options: [
      'Tuyệt đối không lội qua dòng nước chảy xiết, tránh xa hố ga mất nắp và cột điện có dây hở, đi theo hướng dẫn người lớn',
      'Thử lội xuống kiểm tra xem nước ngập tới đầu gối hay chưa',
      'Rủ bạn ra bờ kè chụp ảnh nước lũ dâng cao',
      'Bơi thuyền tự chế bằng xốp ra khu vực ngập sâu',
    ],
    correctIndex: 0,
    explanation: 'Nước lũ dễ cuốn trôi, có hố ga ngầm hoặc rò rỉ điện cực kỳ nguy hiểm; phải tránh xa vùng ngập xiết.',
    reference: 'Lớp 6 — Bài 7: Ứng phó thiên tai mưa lũ',
  },
  {
    id: 'q50',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 4,
    question: 'Khi bị đau bụng dữ dội hoặc có người nhà bị ngất xỉu đột ngột cần xe cấp cứu y tế khẩn cấp, em gọi số nào?',
    options: ['115', '114', '113', '111'],
    correctIndex: 0,
    explanation: '115 là số điện thoại gọi Cấp cứu Y tế khẩn cấp trên toàn quốc.',
    reference: 'Lớp 6 — Bài 7: Số điện thoại khẩn cấp',
  },
  {
    id: 'q51',
    grade: 'Học kì II',
    pillar: 'economy',
    level: 4,
    question: 'Phòng học lớp 6 bật điều hòa nhưng cửa sổ mở toang và giờ ra chơi không có ai ở trong lớp mà đèn quạt vẫn chạy. Giải pháp bền vững nhất là gì?',
    options: [
      'Đóng kín cửa khi dùng điều hòa, tắt hết đèn quạt khi cả lớp ra sân và lập lịch trực nhật kiểm tra thiết bị điện cuối buổi',
      'Chỉ tắt điều hòa ở cuối tháng để kiểm tra tiền điện',
      'Mở thêm quạt trần hết cỡ cho phòng nhanh mát hơn',
      'Để nguyên vì sợ bật tắt nhiều hỏng công tắc',
    ],
    correctIndex: 0,
    explanation: 'Sử dụng thiết bị điện đúng cách và kiểm tra tắt trước khi rời phòng giúp tiết kiệm điện năng và phòng chập cháy.',
    reference: 'Lớp 6 — Bài 8: Tiết kiệm điện năng & An toàn',
  },
  {
    id: 'q52',
    grade: 'Kỹ năng & Luật',
    pillar: 'law',
    level: 4,
    question: 'Tại ngã tư gần trường học, đèn tín hiệu giao thông bị mất điện trong giờ tan tầm, có chú Cảnh sát giao thông đang đứng điều tiết. Em phải tuân theo tín hiệu nào?',
    options: [
      'Chấp hành tuyệt đối hiệu lệnh điều khiển giao thông của chú Cảnh sát giao thông',
      'Tự quan sát rồi đi tiếp vì đèn tín hiệu đang tắt',
      'Đi theo số đông các xe phía trước dù cảnh sát ra hiệu dừng',
      'Dắt xe đi ngược chiều sát lề trái cho thoáng',
    ],
    correctIndex: 0,
    explanation: 'Theo thứ tự hiệu lực báo hiệu đường bộ, hiệu lệnh của người điều khiển giao thông có hiệu lực cao nhất.',
    reference: 'Luật Trật tự, an toàn giao thông đường bộ 2024',
  },

  // ======================== CẤP ĐỘ 5 · TINH THÔNG (13 CÂU) ========================
  {
    id: 'q53',
    grade: 'Học kì II',
    pillar: 'law',
    level: 5,
    question: 'Phân loại chính xác cặp quyền sau theo Luật Trẻ em 2016: (1) Được đi học và vui chơi lành mạnh; (2) Được giữ bí mật đời sống riêng tư, tránh bạo lực.',
    options: [
      '(1) Quyền được phát triển — (2) Quyền được bảo vệ',
      '(1) Quyền được sống còn — (2) Quyền được tham gia',
      '(1) Quyền được tham gia — (2) Quyền được sống còn',
      '(1) Quyền được bảo vệ — (2) Quyền được phát triển',
    ],
    correctIndex: 0,
    explanation: 'Học tập, vui chơi giúp trẻ hoàn thiện trí tuệ thể chất (Phát triển); chống bạo lực, bảo vệ bí mật riêng tư là (Bảo vệ).',
    reference: 'Lớp 6 — Bài 11: Phân biệt 4 nhóm quyền trẻ em',
  },
  {
    id: 'q54',
    grade: 'Học kì II',
    pillar: 'law',
    level: 5,
    question: 'Hoạt động nào dưới đây của học sinh lớp 6 thể hiện trực tiếp nhóm "Quyền được tham gia" của trẻ em?',
    options: [
      'Thảo luận và bỏ phiếu đóng góp ý kiến xây dựng Nội quy "Lớp học không rác thải nhựa"',
      'Được khám sức khỏe định kỳ đầu năm học tại phòng y tế',
      'Được bố mẹ đóng bảo hiểm y tế học sinh đầy đủ',
      'Được bảo vệ khỏi hành vi bắt nạt trên mạng xã hội',
    ],
    correctIndex: 0,
    explanation: 'Được tiếp cận thông tin, bày tỏ ý kiến, tham gia quyết định vấn đề liên quan đến trẻ em là Quyền được tham gia.',
    reference: 'Luật Trẻ em 2016 — Điều 33, 34',
  },
  {
    id: 'q55',
    grade: 'Học kì II',
    pillar: 'law',
    level: 5,
    question: 'Trường hợp nào sau đây có nguy cơ trẻ em BỊ MẤT hoặc CHƯA ĐƯỢC ĐẢM BẢO đúng quyền công dân / quyền trẻ em nhất?',
    options: [
      'Em nhỏ 11 tuổi bị người thân bắt nghỉ học đi bán hàng rong từ sáng tới đêm khuya',
      'Học sinh lớp 6 được phân công trực nhật lau bảng mỗi tuần một buổi',
      'Cha mẹ nhắc nhở con tắt điện thoại sau 21 giờ để đi ngủ đúng giờ',
      'Cô giáo yêu cầu học sinh hoàn thành bài tập về nhà trước khi đến lớp',
    ],
    correctIndex: 0,
    explanation: 'Bắt trẻ em nghỉ học lao động nặng nhọc vi phạm nghiêm trọng Quyền được phát triển (học tập) và Quyền được bảo vệ (tránh bóc lột lao động).',
    reference: 'Luật Trẻ em 2016 — Các hành vi bị nghiêm cấm',
  },
  {
    id: 'q56',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 5,
    question: 'Biện pháp nào kết hợp hài hòa giữa "Tự hào truyền thống gia đình" (Bài 1) và "Tôn trọng sự thật" (Bài 4)?',
    options: [
      'Trân trọng những nét đẹp lao động, hiếu học của gia đình, đồng thời thẳng thắn sửa bỏ những thói quen chưa tốt hoặc mê tín dị đoan',
      'Kể phóng đại thành tích của dòng họ cho các bạn nể phục',
      'Giấu nhẹm nghề lao động chân tay của bố mẹ để khỏi xấu hổ',
      'Bảo vệ mọi quan niệm lạc hậu chỉ vì đó là thói quen từ xưa',
    ],
    correctIndex: 0,
    explanation: 'Giữ gìn truyền thống chân chính phải đi đôi với thái độ trung thực, khách quan và tiếp thu cái mới tiến bộ.',
    reference: 'Lớp 6 — Tổng hợp Bài 1 & Bài 4',
  },
  {
    id: 'q57',
    grade: 'Học kì I',
    pillar: 'economy',
    level: 5,
    question: 'Một bạn học sinh cho rằng: "Tự lập nghĩa là tự quyết hết mọi việc, không cần hỏi ý kiến bố mẹ hay thầy cô kể cả khi gặp nguy hiểm". Nhận định này sai ở điểm nào?',
    options: [
      'Tự lập là tự làm việc vừa sức và chủ động học hỏi, không phải tự cô lập hay từ chối sự bảo vệ, chỉ dẫn đúng đắn của người lớn khi gặp khó khăn lớn',
      'Không sai vì người tự lập không bao giờ cần tới gia đình',
      'Sai vì học sinh lớp 6 chưa thể tự làm bất kỳ việc gì',
      'Sai vì tự lập chỉ áp dụng trong học tập, không áp dụng trong đời sống',
    ],
    correctIndex: 0,
    explanation: 'Hiểu đúng tính tự lập giúp học sinh vừa chủ động trưởng thành vừa biết tìm kiếm hỗ trợ an toàn khi cần thiết.',
    reference: 'Lớp 6 — Tổng hợp Bài 5 & Bài 7',
  },
  {
    id: 'q58',
    grade: 'Học kì II',
    pillar: 'law',
    level: 5,
    question: 'Bạn Nam (12 tuổi, bố là người Việt Nam, mẹ là người nước ngoài, gia đình chọn quốc tịch Việt Nam cho Nam khi khai sinh). Nam có phải là công dân Việt Nam không?',
    options: [
      'Có, vì Nam có quốc tịch Việt Nam hợp pháp theo Luật Quốc tịch Việt Nam',
      'Không, vì Nam phải có cả bố và mẹ là người Việt Nam mới được tính',
      'Chưa, phải đợi đủ 18 tuổi Nam mới trở thành công dân Việt Nam',
      'Chỉ là công dân nếu Nam sinh ra tại thủ đô Hà Nội',
    ],
    correctIndex: 0,
    explanation: 'Theo Luật Quốc tịch Việt Nam, trẻ em sinh ra có cha hoặc mẹ là công dân Việt Nam và có thỏa thuận chọn quốc tịch Việt Nam thì mang quốc tịch Việt Nam và là công dân Việt Nam.',
    reference: 'Lớp 6 — Bài 9 & Luật Quốc tịch Việt Nam',
  },
  {
    id: 'q59',
    grade: 'Học kì II',
    pillar: 'law',
    level: 5,
    question: 'Trong giờ ra chơi, hai bạn lớp khác tranh cãi gay gắt rồi định xô xát ngay hành lang tầng 2. Vận dụng kiến thức GDCD, em nên phối hợp xử lý thế nào?',
    options: [
      'Bình tĩnh can ngăn bằng lời nói hòa giải, rủ các bạn xung quanh tránh tụ tập cổ vũ và chạy báo ngay thầy cô giám thị',
      'Đứng vây quanh quay clip lại làm bằng chứng đăng mạng',
      'Kéo phe vào bênh bạn cùng khối mình trước',
      'Khóa cửa lớp ngồi im không báo cho ai',
    ],
    correctIndex: 0,
    explanation: 'Báo người lớn có trách nhiệm, không kích động cổ vũ và giữ an toàn khu vực hành lang giúp ngăn chặn bạo lực học đường.',
    reference: 'Lớp 6 — Bài 2, Bài 7 & Phòng chống bạo lực học đường',
  },
  {
    id: 'q60',
    grade: 'Học kì I',
    pillar: 'ethics',
    level: 5,
    question: 'Cặp phẩm chất nào bổ trợ trực tiếp cho nhau giúp học sinh lớp 6 biến mục tiêu học tập thành kết quả bền vững nhất?',
    options: [
      'Tự nhận thức bản thân (biết mình yếu gì) + Siêng năng, kiên trì (rèn luyện đều đặn mỗi ngày)',
      'Tự kiêu (nghĩ mình giỏi nhất) + Keo kiệt (giữ riêng tài liệu không chia cho ai)',
      'Thụ động (đợi người lớn nhắc) + Lãng phí thời gian',
      'Nóng vội + Bao che khuyết điểm',
    ],
    correctIndex: 0,
    explanation: 'Biết rõ năng lực bản thân định hướng đúng mục tiêu; siêng năng và kiên trì giúp hiện thực hóa mục tiêu đó.',
    reference: 'Lớp 6 — Tổng hợp Bài 3 & Bài 6',
  },
  {
    id: 'q61',
    grade: 'Học kì II',
    pillar: 'economy',
    level: 5,
    question: 'Trong phong trào "Kế hoạch nhỏ" của trường THCS, lớp 6A1 thu gom giấy vụn và chai nhựa sạch để gây quỹ tặng sách cho bạn vùng khó khăn. Hoạt động này kết hợp những giá trị GDCD nào?',
    options: [
      'Thực hành Tiết kiệm, Bảo vệ môi trường xanh và Yêu thương sẻ chia con người',
      'Chỉ mang ý nghĩa dọn dẹp vệ sinh sân trường',
      'Thể hiện tính keo kiệt tích trữ đồ cũ',
      'Chỉ rèn luyện kỹ năng thoát hiểm thiên tai',
    ],
    correctIndex: 0,
    explanation: 'Một việc làm nhỏ mang lại ba giá trị lớn: tiết kiệm tài nguyên, sống xanh và lan tỏa yêu thương.',
    reference: 'Lớp 6 — Tổng hợp Bài 2 & Bài 8',
  },
  {
    id: 'q62',
    grade: 'Kỹ năng & Luật',
    pillar: 'law',
    level: 5,
    question: 'Tình huống nào thể hiện công dân nhí vừa biết bảo vệ quyền lợi hợp pháp vừa thực hiện đúng bổn phận của trẻ em?',
    options: [
      'Được thầy cô lắng nghe ý kiến về lịch ôn tập, đồng thời tự giác làm bài tập và giữ trật tự lớp học',
      'Yêu cầu được giảm bài tập về nhà nhưng lại nói chuyện riêng suốt tiết học',
      'Tự ý bỏ tiết vì cho rằng mình có quyền tự do lựa chọn môn học',
      'Khi thấy bạn bị bắt nạt thì giữ im lặng để khỏi bị liên lụy',
    ],
    correctIndex: 0,
    explanation: 'Quyền được tham gia luôn song hành cùng bổn phận chăm học và chấp hành kỷ luật học đường.',
    reference: 'Lớp 6 — Bài 10, Bài 11 & Bài 12',
  },
  {
    id: 'q63',
    grade: 'Học kì II',
    pillar: 'ethics',
    level: 5,
    question: 'Vì sao việc trung thực nhận lỗi khi làm sai lại khó hơn so với giấu lỗi, nhưng luôn là lựa chọn khôn ngoan nhất?',
    options: [
      'Vì nhận lỗi giúp sửa sai kịp thời, giữ vững lòng tự trọng và củng cố niềm tin lâu dài từ thầy cô, bạn bè',
      'Vì nhận lỗi sẽ chắc chắn không bao giờ bị nhắc nhở',
      'Vì người lớn không thích nghe sự thật nếu có thiệt hại nhỏ',
      'Vì nói dối chỉ bị phát hiện khi học lên cấp 3',
    ],
    correctIndex: 0,
    explanation: 'Một lời nói dối thường kéo theo nhiều lời nói dối khác; trung thực giúp tâm thanh thản và trưởng thành.',
    reference: 'Lớp 6 — Bài 4: Ý nghĩa của Tôn trọng sự thật',
  },
  {
    id: 'q64',
    grade: 'Kỹ năng & Luật',
    pillar: 'digital',
    level: 5,
    question: 'Khi viết bình luận hoặc chia sẻ bài học trên nhóm lớp trực tuyến, quy tắc "3 Đúng" của công dân số lớp 6 là gì?',
    options: [
      'Đúng sự thật (kiểm chứng nguồn) — Đúng mực (lịch sự, không xúc phạm) — Đúng an toàn (không lộ thông tin riêng tư)',
      'Đúng giờ chơi game — Đúng trào lưu mạng — Đúng số lượng biểu tượng cảm xúc',
      'Chỉ chia sẻ tin nóng giật gân — Bình luận ẩn danh — Gửi link rút gọn không rõ nguồn',
      'Sao chép bài người khác — Đăng ảnh riêng tư bạn bè — Quên đăng xuất tài khoản',
    ],
    correctIndex: 0,
    explanation: 'Sự thật, tôn trọng và bảo mật thông tin là ba trụ cột ứng xử văn minh trên không gian mạng.',
    reference: 'Lớp 6 — Kỹ năng Công dân số & Bài 4',
  },
  {
    id: 'q65',
    grade: 'Học kì II',
    pillar: 'law',
    level: 5,
    question: 'Tổng kết chương trình GDCD: Đâu là mối liên hệ đúng nhất giữa 4 chủ đề "Nhân cách — Sẻ chia — Di sản — Công dân"?',
    options: [
      'Rèn phẩm chất cá nhân tốt (Nhân cách) để biết yêu thương cộng đồng (Sẻ chia), trân trọng cội nguồn (Di sản) và sống đúng pháp luật, hiểu quyền bổn phận (Công dân)',
      'Mỗi chủ đề tách rời nhau hoàn toàn và chỉ cần học thuộc định nghĩa để thi',
      'Chỉ cần hiểu pháp luật là đủ, không cần rèn đạo đức gia đình',
      'Học sinh lớp 6 chỉ cần rèn Nhân cách ở nhà, lên lớp 9 mới cần biết quyền và nghĩa vụ',
    ],
    correctIndex: 0,
    explanation: 'Bốn đảo tri thức GDCD gắn kết chặt chẽ, nuôi dưỡng một công dân nhí trách nhiệm, nhân ái và bản lĩnh.',
    reference: 'Tổng kết Chương trình GDCD THCS (GDPT 2018)',
  },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    id: 'gl-1',
    term: 'Truyền thống gia đình, dòng họ',
    pillar: 'ethics',
    grade: 'Lớp 6 · Bài 1',
    definition:
      'Những giá trị tốt đẹp mà gia đình, dòng họ đã tạo ra và được lưu giữ, phát huy từ thế hệ này sang thế hệ khác (như hiếu học, cần cù, nhân nghĩa, nghề truyền thống).',
    example:
      'Ông bà luôn dạy con cháu sống ngay thẳng, chăm đọc sách và giữ nghề làm nón truyền thống.',
    legalBasis: 'Chương trình GDCD Lớp 6 (GDPT 2018) — Bài 1.',
    commonMistake: 'Nhầm lẫn truyền thống tốt đẹp với những hủ tục lạc hậu.',
  },
  {
    id: 'gl-2',
    term: 'Yêu thương con người',
    pillar: 'ethics',
    grade: 'Lớp 6 · Bài 2',
    definition:
      'Sự quan tâm, giúp đỡ, làm những điều tốt đẹp cho người khác, nhất là những người gặp khó khăn, hoạn nạn.',
    example:
      'Ghi chép bài giúp bạn bị ốm, quyên góp sách vở gửi tặng học sinh vùng lũ.',
    legalBasis: 'Chương trình GDCD Lớp 6 — Bài 2.',
    commonMistake: 'Bao che khuyết điểm sai trái của bạn và cho rằng đó là tình thương.',
  },
  {
    id: 'gl-3',
    term: 'Siêng năng và Kiên trì',
    pillar: 'ethics',
    grade: 'Lớp 6 · Bài 3',
    definition:
      'Siêng năng là làm việc tự giác, cần cù, thường xuyên. Kiên trì là sự quyết tâm làm đến cùng dù gặp khó khăn, trở ngại.',
    example:
      'Mỗi ngày luyện đọc Tiếng Anh 15 phút và không bỏ cuộc khi gặp bài toán khó.',
    legalBasis: 'Chương trình GDCD Lớp 6 — Bài 3.',
    commonMistake: 'Chỉ học dồn trước ngày thi rồi sau đó lười biếng.',
  },
  {
    id: 'gl-4',
    term: 'Tôn trọng sự thật',
    pillar: 'ethics',
    grade: 'Lớp 6 · Bài 4',
    definition:
      'Suy nghĩ, nói và làm theo đúng sự thật, biết bảo vệ sự thật và dũng cảm nhận lỗi khi mình làm sai.',
    example:
      'Thẳng thắn nhận lỗi với thầy cô khi lỡ làm vỡ chậu cây của lớp.',
    legalBasis: 'Chương trình GDCD Lớp 6 — Bài 4.',
    commonMistake: 'Ngại bị trừ điểm thi đua nên giấu lỗi hoặc đổ thừa cho bạn.',
  },
  {
    id: 'gl-5',
    term: 'Tự lập & Tự nhận thức bản thân',
    pillar: 'economy',
    grade: 'Lớp 6 · Bài 5 & 6',
    definition:
      'Tự nhận thức là hiểu đúng điểm mạnh, điểm yếu của mình. Tự lập là tự làm lấy công việc của bản thân, không ỷ lại vào người khác.',
    example:
      'Tự đặt báo thức đi học, tự dọn góc học tập và lập kế hoạch sửa thói quen hay quên.',
    legalBasis: 'Chương trình GDCD Lớp 6 — Bài 5 & Bài 6.',
    commonMistake: 'Hiểu nhầm tự lập là từ chối mọi sự chỉ bảo của cha mẹ, thầy cô.',
  },
  {
    id: 'gl-6',
    term: 'Tiết kiệm',
    pillar: 'economy',
    grade: 'Lớp 6 · Bài 8',
    definition:
      'Biết sử dụng một cách hợp lý, đúng mức của cải vật chất, thời gian, sức lực của mình và của người khác.',
    example:
      'Tắt điện, quạt khi ra khỏi lớp, khóa chặt vòi nước và tận dụng vở cũ làm nháp.',
    legalBasis: 'Chương trình GDCD Lớp 6 — Bài 8.',
    commonMistake: 'Đánh đồng tiết kiệm với tính keo kiệt, bủn xỉn.',
  },
  {
    id: 'gl-7',
    term: 'Ứng phó với tình huống nguy hiểm',
    pillar: 'digital',
    grade: 'Lớp 6 · Bài 7',
    definition:
      'Những kỹ năng nhận biết sớm nguy cơ (cháy nổ, đuối nước, sét, người lạ, lừa đảo mạng) và bình tĩnh tìm cách tự bảo vệ hoặc gọi hỗ trợ.',
    example:
      'Nhớ các số khẩn cấp 111, 113, 114, 115; không mở cửa cho người lạ khi ở nhà một mình.',
    legalBasis: 'Chương trình GDCD Lớp 6 — Bài 7.',
    commonMistake: 'Hoảng loạn chạy vào thang máy khi có cháy hoặc tò mò đứng quay clip gần đám cháy.',
  },
  {
    id: 'gl-8',
    term: 'Công dân & Quyền, Nghĩa vụ cơ bản',
    pillar: 'law',
    grade: 'Lớp 6 · Bài 9 & 10',
    definition:
      'Công dân nước CHXHCN Việt Nam là người có quốc tịch Việt Nam. Quyền công dân luôn gắn liền với nghĩa vụ công dân.',
    example:
      'Học sinh có quyền được học tập và có nghĩa vụ chấp hành nội quy, luật giao thông, bảo vệ môi trường.',
    legalBasis: 'Điều 15, Điều 17 Hiến pháp 2013 & Luật Quốc tịch Việt Nam.',
    commonMistake: 'Nghĩ rằng học sinh lớp 6 chưa đủ 18 tuổi nên chưa phải là công dân.',
  },
  {
    id: 'gl-9',
    term: '4 Nhóm quyền & Bổn phận Trẻ em',
    pillar: 'law',
    grade: 'Lớp 6 · Bài 11 & 12',
    definition:
      'Trẻ em (người dưới 16 tuổi) có 4 nhóm quyền: Sống còn, Bảo vệ, Phát triển, Tham gia; cùng với bổn phận hiếu thảo, kính thầy, đoàn kết, yêu Tổ quốc.',
    example:
      'Được đi học, được bảo vệ khỏi bạo lực học đường và được góp ý xây dựng lớp học.',
    legalBasis: 'Luật Trẻ em năm 2016.',
    commonMistake: 'Chỉ đòi hưởng quyền trẻ em mà quên thực hiện bổn phận với gia đình và nhà trường.',
  },
];

export const FLASHCARDS_GDCD: FlashcardItem[] = [
  {
    id: 'fc-1',
    front: 'Theo Luật Trẻ em 2016, trẻ em là người ở độ tuổi nào?',
    category: 'Lớp 6 · Quyền trẻ em',
    back: 'Trẻ em là người dưới 16 tuổi.',
    example: 'Học sinh lớp 6 (11–12 tuổi) được pháp luật bảo vệ đầy đủ các quyền trẻ em.',
  },
  {
    id: 'fc-2',
    front: '4 nhóm quyền cơ bản của trẻ em gồm những nhóm nào?',
    category: 'Lớp 6 · Bài 11',
    back: 'Quyền được Sống còn · Quyền được Bảo vệ · Quyền được Phát triển · Quyền được Tham gia.',
    example: 'Được tiêm chủng (Sống còn), được đi học (Phát triển), được nêu ý kiến (Tham gia).',
  },
  {
    id: 'fc-3',
    front: 'Ai là công dân nước Cộng hòa xã hội chủ nghĩa Việt Nam?',
    category: 'Lớp 6 · Bài 9',
    back: 'Là người có quốc tịch Việt Nam theo quy định của Luật Quốc tịch Việt Nam.',
    example: 'Điều 17 Hiến pháp 2013: Trẻ em sinh ra có cha mẹ là người Việt Nam thì có quốc tịch Việt Nam.',
  },
  {
    id: 'fc-4',
    front: 'Phân biệt nhanh giữa Tiết kiệm và Keo kiệt?',
    category: 'Lớp 6 · Bài 8',
    back: 'Tiết kiệm là dùng hợp lý, đúng mức và sẵn sàng sẻ chia khi cần; Keo kiệt là bủn xỉn quá mức cả với việc chính đáng.',
    example: 'Tắt điện khi ra khỏi phòng là tiết kiệm; có tiền nhưng không mua nổi đồ dùng học tập cần thiết là keo kiệt.',
  },
  {
    id: 'fc-5',
    front: '4 số điện thoại khẩn cấp học sinh lớp 6 cần thuộc lòng?',
    category: 'Lớp 6 · Bài 7',
    back: '111: Bảo vệ trẻ em · 113: Công an · 114: Cứu hỏa · 115: Cấp cứu y tế.',
    example: 'Khi thấy trẻ em bị bạo hành hoặc xâm hại, gọi miễn phí 111.',
  },
  {
    id: 'fc-6',
    front: 'Thế nào là Tôn trọng sự thật?',
    category: 'Lớp 6 · Bài 4',
    back: 'Là suy nghĩ, nói và làm theo đúng sự thật, bảo vệ sự thật và dũng cảm nhận lỗi khi sai.',
    example: 'Không quay cóp, không bịa đặt tin đồn sai về bạn học.',
  },
  {
    id: 'fc-7',
    front: 'Siêng năng và Kiên trì khác nhau ở điểm nào?',
    category: 'Lớp 6 · Bài 3',
    back: 'Siêng năng là làm việc đều đặn, tự giác mỗi ngày; Kiên trì là quyết tâm làm đến cùng dù gặp khó khăn.',
    example: 'Ôn bài hằng ngày (siêng năng) và không bỏ cuộc trước bài toán khó (kiên trì).',
  },
  {
    id: 'fc-8',
    front: 'Vì sao học sinh lớp 6 cần Tự nhận thức bản thân?',
    category: 'Lớp 6 · Bài 6',
    back: 'Để biết rõ ưu điểm mà phát huy, nhận ra hạn chế để khắc phục và tự tin trong học tập.',
    example: 'Biết mình vẽ đẹp thì tham gia CLB Mỹ thuật, yếu Tiếng Anh thì dành 15 phút luyện thêm mỗi ngày.',
  },
  {
    id: 'fc-9',
    front: 'Biểu hiện của Tự lập ở học sinh lớp 6?',
    category: 'Lớp 6 · Bài 5',
    back: 'Tự làm lấy việc học, việc cá nhân và phụ giúp việc nhà vừa sức mà không ỷ lại.',
    example: 'Tự soạn sách vở buổi tối, tự gấp chăn màn sau khi thức dậy.',
  },
  {
    id: 'fc-10',
    front: 'Khi có cháy trong tòa nhà, tuyệt đối không dùng phương tiện nào để thoát hiểm?',
    category: 'Lớp 6 · Bài 7',
    back: 'Tuyệt đối KHÔNG dùng thang máy; hãy cúi thấp người, che khăn ướt và đi cầu thang bộ.',
    example: 'Thang máy có thể mất điện hoặc hút khói độc vào buồng thang.',
  },
  {
    id: 'fc-11',
    front: 'Mối quan hệ giữa Quyền và Nghĩa vụ công dân là gì?',
    category: 'Lớp 6 · Bài 10',
    back: 'Quyền công dân không tách rời nghĩa vụ công dân (Điều 15 Hiến pháp 2013).',
    example: 'Có quyền được học tập thì phải có nghĩa vụ chăm học và giữ kỷ luật lớp.',
  },
  {
    id: 'fc-12',
    front: 'Cách giữ gìn truyền thống tốt đẹp của gia đình, dòng họ?',
    category: 'Lớp 6 · Bài 1',
    back: 'Tự hào, trân trọng truyền thống; cố gắng học tập, rèn luyện đạo đức và tiếp nối nét đẹp của gia đình.',
    example: 'Giữ gìn nếp sống lễ phép, hiếu học mà ông bà cha mẹ truyền lại.',
  },
];

export const WARDROBE_ITEMS: WardrobeItem[] = [
  {
    id: 'w-title-1',
    name: 'Mầm Xanh Kỷ Cương',
    category: 'Danh hiệu',
    costCrystals: 15,
    description: 'Danh hiệu gắn cạnh tên trên Bảng xếp hạng tuần của lớp 6.',
    accentColor: '#99F6E4',
  },
  {
    id: 'w-title-2',
    name: 'Đại sứ Công dân Nhí',
    category: 'Danh hiệu',
    costCrystals: 30,
    description: 'Dành cho học sinh am hiểu quyền trẻ em và an toàn số.',
    accentColor: '#BAE6FD',
  },
  {
    id: 'w-hat-1',
    name: 'Mũ Thám Hiểm Sao Vàng',
    category: 'Phụ kiện Hạt Mầm',
    costCrystals: 20,
    description: 'Trang bị cho linh vật Hạt Mầm trên bản đồ quần đảo.',
    accentColor: '#FDE68A',
  },
  {
    id: 'w-hat-2',
    name: 'Kính Tri Thức GDCD',
    category: 'Phụ kiện Hạt Mầm',
    costCrystals: 25,
    description: 'Chiếc kính tri thức giúp linh vật Hạt Mầm thêm bảnh bao.',
    accentColor: '#DDD6FE',
  },
  {
    id: 'w-boat-1',
    name: 'Thuyền Buồm Lá Xanh',
    category: 'Thuyền buồm',
    costCrystals: 25,
    description: 'Nâng cấp cánh buồm trên eo biển Quần đảo Hạt Mầm.',
    accentColor: '#A7F3D0',
  },
  {
    id: 'w-boat-2',
    name: 'Thuyền Hải Đăng Ánh Dương',
    category: 'Thuyền buồm',
    costCrystals: 40,
    description: 'Cánh buồm rực rỡ cho bạn nhỏ lớp 6 đạt nhiều thành tích.',
    accentColor: '#FED7AA',
  },
];

export const LAW_MATCH_PAIRS: LawMatchPair[] = [
  {
    id: 'lm-1',
    concept: 'Lỡ làm vỡ chậu cây của lớp và chủ động nhận lỗi với cô giáo',
    legalMatch: 'Bài 4 Lớp 6 · Tôn trọng sự thật',
  },
  {
    id: 'lm-2',
    concept: 'Báo thầy cô hoặc gọi 111 khi thấy bạn bị bóc lột lao động',
    legalMatch: 'Luật Trẻ em 2016 · Quyền được bảo vệ',
  },
  {
    id: 'lm-3',
    concept: 'Tắt điện, quạt và khóa vòi nước trước khi rời phòng học',
    legalMatch: 'Bài 8 Lớp 6 · Thực hành Tiết kiệm',
  },
  {
    id: 'lm-4',
    concept: 'Trẻ em sinh ra có cha mẹ là người Việt Nam',
    legalMatch: 'Điều 17 Hiến pháp 2013 · Quốc tịch Việt Nam',
  },
  {
    id: 'lm-5',
    concept: 'Cúi thấp người, che khăn ướt di chuyển theo cầu thang bộ khi có cháy',
    legalMatch: 'Bài 7 Lớp 6 · Ứng phó tình huống nguy hiểm',
  },
  {
    id: 'lm-6',
    concept: 'Tự soạn sách vở, dọn phòng và tự làm bài tập trước khi nhờ gợi ý',
    legalMatch: 'Bài 5 Lớp 6 · Đức tính Tự lập',
  },
  {
    id: 'lm-7',
    concept: 'Góp ý xây dựng Góc đọc sách xanh trong giờ sinh hoạt lớp',
    legalMatch: 'Luật Trẻ em 2016 · Quyền được tham gia',
  },
  {
    id: 'lm-8',
    concept: 'Ghi chép bài đầy đủ giúp bạn cùng lớp bị ốm nghỉ học',
    legalMatch: 'Bài 2 Lớp 6 · Yêu thương con người',
  },
];

export const INITIAL_DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: 'd-1',
    title: 'Tự giác tắt hết quạt và đèn lớp 6A1 trước giờ ra chơi',
    pillar: 'economy',
    gradeLevel: 6,
    date: '14/11/2026',
    reflection:
      'Hôm nay tới tiết Thể dục, mình ở lại sau cùng 10 giây để tắt 4 bóng đèn và 4 quạt trần giúp lớp tiết kiệm điện.',
    impactScore: 4,
    pointsEarned: 20,
  },
  {
    id: 'd-2',
    title: 'Chép bài đầy đủ giúp bạn Minh Anh khi bạn nghỉ ốm',
    pillar: 'ethics',
    gradeLevel: 7,
    date: '13/11/2026',
    reflection:
      'Mình mang vở ghi sạch đẹp qua nhà gửi cho bạn Minh Anh và giảng lại phần bài tập GDCD Lớp 7 để bạn kịp theo lớp.',
    impactScore: 4,
    pointsEarned: 20,
  },
  {
    id: 'd-3',
    title: 'Lập bảng phân loại 3 hũ chi tiêu tiết kiệm tiền lì xì',
    pillar: 'economy',
    gradeLevel: 8,
    date: '12/11/2026',
    reflection:
      'Sau bài Lập kế hoạch chi tiêu Lớp 8, mình chia tiền tiêu vặt thành quỹ thiết yếu, quỹ tiết kiệm dài hạn và quỹ sẻ chia.',
    impactScore: 3,
    pointsEarned: 15,
  },
  {
    id: 'd-4',
    title: 'Tuyên truyền đội mũ bảo hiểm và không vượt đèn đỏ cổng trường',
    pillar: 'law',
    gradeLevel: 9,
    date: '11/11/2026',
    reflection:
      'Trong buổi sinh hoạt đội Lớp 9, mình cùng nhóm bạn làm bảng nhắc an toàn giao thông và trách nhiệm pháp lí của học sinh.',
    impactScore: 4,
    pointsEarned: 20,
  },
];

export const INITIAL_COMPANIONS: CompanionMember[] = [
  {
    id: 'c-2',
    name: 'Cô Trần Minh Ngọc (GV dạy lớp)',
    role: 'Giáo viên',
    contact: 'ngoc.tm@thcs.edu.vn',
    canViewDiary: true,
    canSendNotes: true,
    weeklyDigest: true,
  },
];

export const INITIAL_COMPANION_NOTES: CompanionNote[] = [
  {
    id: 'n-2',
    author: 'Cô Trần Minh Ngọc',
    role: 'Giáo viên dạy lớp',
    date: '14/11/2026',
    message: 'Tuần này em thực hành rất tốt các bài tập và giữ kỷ luật tích cực trong lớp. Tiếp tục phát huy nhé!',
  },
];

export function getStageForPoints(points: number): GrowthStage {
  for (let i = GROWTH_STAGES.length - 1; i >= 0; i -= 1) {
    if (points >= GROWTH_STAGES[i].minPoints) {
      return GROWTH_STAGES[i];
    }
  }
  return GROWTH_STAGES[0];
}

export function getPillarLabel(pillarId: PillarId): string {
  return PILLARS.find((p) => p.id === pillarId)?.label ?? 'Giáo dục Công dân';
}

export function getPillarShortLabel(pillarId: PillarId): string {
  return PILLARS.find((p) => p.id === pillarId)?.shortLabel ?? 'GDCD';
}

export function getQuestionStudyLevel(q: QuizQuestion): StudyLevel {
  if (q.level) return q.level;
  const num = Number.parseInt(q.id.replace(/\D/g, ''), 10);
  if (!Number.isFinite(num) || num <= 0) return 1;
  return (((num - 1) % 5) + 1) as StudyLevel;
}

export function getStudyLevelMeta(level: StudyLevel): StudyLevelMeta {
  return STUDY_LEVELS.find((item) => item.level === level) ?? STUDY_LEVELS[0];
}
