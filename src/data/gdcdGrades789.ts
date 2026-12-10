import {
  CIVIC_SCENARIOS,
  CivicScenario,
  FLASHCARDS_GDCD,
  FlashcardItem,
  GradeLevel,
  IslandId,
  IslandZone,
  LEARNING_ISLANDS,
  QUIZ_QUESTIONS,
  QuizQuestion,
} from './gdcdData';
import { ZONE_GAMES_DATA, ZoneGameContent } from './zoneGamesData';

export interface GradeIslandZone extends IslandZone {
  islandId: IslandId;
  gradeLevel: GradeLevel;
}

export const GRADES_789_ZONES: GradeIslandZone[] = [
  // ================= GDCD LỚP 7 (11 BÀI CHUẨN) =================
  {
    id: 'g7-b1',
    islandId: 'di-san',
    gradeLevel: 7,
    title: 'Bài 1 · Tự hào về truyền thống quê hương',
    grade: 'GDCD 7 · Bài 1',
    summary:
      'Truyền thống quê hương là những giá trị tốt đẹp về văn hóa, lịch sử, nghề truyền thống, tinh thần yêu nước được hình thành và lưu truyền qua nhiều thế hệ tại địa phương.',
    keyPoints: [
      'Tìm hiểu lịch sử, danh nhân, lễ hội và làng nghề đặc trưng của quê hương.',
      'Giữ gìn cảnh quan, ứng xử văn minh và giới thiệu nét đẹp quê hương đến bạn bè.',
      'Phê phán thái độ quay lưng, xem nhẹ giá trị truyền thống hoặc chạy theo hủ tục.',
    ],
    checkQuestion: {
      prompt: 'Hành động nào của học sinh lớp 7 thể hiện lòng tự hào về truyền thống quê hương?',
      options: [
        'Ngại kể về nghề truyền thống của quê mình vì nghĩ không hiện đại.',
        'Tham gia tìm hiểu di tích địa phương, giữ vệ sinh khu di tích và giới thiệu nét đẹp quê hương.',
        'Chỉ quan tâm đến các xu hướng giải trí trên mạng.',
      ],
      correctIndex: 1,
      explanation:
        'Chủ động tìm hiểu, bảo vệ và quảng bá giá trị tốt đẹp của quê hương là biểu hiện thiết thực của niềm tự hào truyền thống.',
    },
    rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
  },
  {
    id: 'g7-b2',
    islandId: 'se-chia',
    gradeLevel: 7,
    title: 'Bài 2 · Quan tâm, cảm thông và chia sẻ',
    grade: 'GDCD 7 · Bài 2',
    summary:
      'Quan tâm, cảm thông và chia sẻ là đặt mình vào vị trí người khác để thấu hiểu cảm xúc, sẵn sàng lắng nghe và giúp đỡ khi họ gặp khó khăn, hoạn nạn.',
    keyPoints: [
      'Lắng nghe chân thành khi bạn bè hoặc người thân gặp chuyện buồn, áp lực.',
      'Sẵn sàng san sẻ sách vở, thời gian, sức lực giúp đỡ người có hoàn cảnh khó khăn.',
      'Tránh thái độ thờ ơ, vô cảm hoặc giễu cợt nỗi đau của người khác.',
    ],
    checkQuestion: {
      prompt: 'Khi bạn cùng lớp buồn bã vì gia đình vừa có biến cố, cách ứng xử nào thể hiện sự cảm thông và chia sẻ?',
      options: [
        'Tò mò hỏi dồn dập rồi kể cho cả lớp nghe.',
        'Ân cần hỏi thăm nhẹ nhàng, lắng nghe bạn và hỗ trợ bạn chép bài, ôn tập.',
        'Tránh xa bạn để không bị ảnh hưởng tâm trạng.',
      ],
      correctIndex: 1,
      explanation:
        'Sự tinh tế, lắng nghe và đồng hành đúng mực giúp bạn vượt qua giai đoạn khó khăn.',
    },
    rewards: { seeds: 2, water: 4, crystals: 8, score: 35 },
  },
  {
    id: 'g7-b3',
    islandId: 'dao-duc',
    gradeLevel: 7,
    title: 'Bài 3 · Học tập tự giác, tích cực',
    grade: 'GDCD 7 · Bài 3',
    summary:
      'Học tập tự giác, tích cực là chủ động thực hiện nhiệm vụ học tập không cần ai nhắc nhở, biết đặt câu hỏi, tìm tòi và vận dụng kiến thức vào đời sống.',
    keyPoints: [
      'Chủ động chuẩn bị bài mới, hoàn thành bài tập đúng hạn không đợi bố mẹ giục.',
      'Tích cực phát biểu xây dựng bài, trao đổi nhóm và tự mở rộng kiến thức.',
      'Khắc phục thói quen học đối phó, học vẹt hoặc sao chép bài giải sẵn.',
    ],
    checkQuestion: {
      prompt: 'Biểu hiện nào chứng tỏ học sinh lớp 7 có tinh thần học tập tự giác, tích cực?',
      options: [
        'Chỉ làm bài tập khi bố mẹ ngồi kèm sát bên.',
        'Lập kế hoạch tự học mỗi ngày, chủ động tìm tòi thêm ví dụ thực tế và mạnh dạn hỏi khi chưa hiểu.',
        'Học thuộc lòng máy móc trước giờ kiểm tra 10 phút.',
      ],
      correctIndex: 1,
      explanation:
        'Tự giác và tích cực giúp người học chủ động chiếm lĩnh tri thức bền vững.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 35 },
  },
  {
    id: 'g7-b4',
    islandId: 'dao-duc',
    gradeLevel: 7,
    title: 'Bài 4 · Giữ chữ tín',
    grade: 'GDCD 7 · Bài 4',
    summary:
      'Giữ chữ tín là coi trọng lòng tin của mọi người đối với mình, biết trọng lời hứa và tin tưởng nhau trong học tập, công việc và đời sống.',
    keyPoints: [
      'Đã hứa việc gì thì cố gắng thực hiện đúng hẹn, đúng chất lượng.',
      'Nếu có sự cố bất khả kháng không giữ được hẹn, phải báo trước và xin lỗi chân thành.',
      'Không hứa bừa, hứa suông để lấy lòng hoặc trốn tránh trách nhiệm.',
    ],
    checkQuestion: {
      prompt: 'Em hẹn 15h chiều trả sách cho bạn để bạn ôn thi, nhưng đến 14h30 trời mưa bão to không đi được. Cách xử lý giữ chữ tín nhất là gì?',
      options: [
        'Tắt máy không nhắn gì, hôm sau trả sau.',
        'Chủ động gọi điện hoặc nhắn tin xin lỗi bạn sớm, giải thích lý do và hẹn lại giờ trả chắc chắn.',
        'Đổ lỗi tại bạn không tự sang lấy.',
      ],
      correctIndex: 1,
      explanation:
        'Chủ động thông báo khi gặp sự cố khách quan và thực hiện ngay khi có thể thể hiện trách nhiệm giữ chữ tín.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g7-b5',
    islandId: 'di-san',
    gradeLevel: 7,
    title: 'Bài 5 · Bảo tồn di sản văn hóa',
    grade: 'GDCD 7 · Bài 5',
    summary:
      'Di sản văn hóa bao gồm di sản văn hóa phi vật thể (dân ca, lễ hội, nghề thủ công...) và di sản văn hóa vật thể (di tích lịch sử, danh lam thắng cảnh, bảo vật...).',
    keyPoints: [
      'Phân biệt di sản văn hóa vật thể và di sản văn hóa phi vật thể của Việt Nam.',
      'Không viết vẽ bậy, xả rác hay xâm hại di tích lịch sử, danh lam thắng cảnh.',
      'Ngăn chặn hoặc báo cơ quan chức năng khi phát hiện hành vi buôn bán cổ vật trái phép.',
    ],
    checkQuestion: {
      prompt: 'Cặp nào sau đây đều thuộc nhóm Di sản văn hóa phi vật thể?',
      options: [
        'Nhã nhạc cung đình Huế và Dân ca Quan họ Bắc Ninh.',
        'Hoàng thành Thăng Long và Phố cổ Hội An.',
        'Vịnh Hạ Long và Trống đồng Đông Sơn.',
      ],
      correctIndex: 0,
      explanation:
        'Nhã nhạc cung đình Huế và Dân ca Quan họ Bắc Ninh là các giá trị tinh thần, nghệ thuật trình diễn truyền thống thuộc di sản phi vật thể.',
    },
    rewards: { seeds: 2, water: 5, crystals: 9, score: 40 },
  },
  {
    id: 'g7-b6',
    islandId: 'dao-duc',
    gradeLevel: 7,
    title: 'Bài 6 · Ứng phó với tâm lý căng thẳng',
    grade: 'GDCD 7 · Bài 6',
    summary:
      'Tâm lý căng thẳng xảy ra khi gặp áp lực thi cử, mâu thuẫn bạn bè hoặc thay đổi môi trường. Học sinh cần nhận diện sớm dấu hiệu và có cách giải tỏa lành mạnh.',
    keyPoints: [
      'Nhận biết dấu hiệu căng thẳng: mất ngủ, tim đập nhanh, lo âu kéo dài, cáu gắt.',
      'Giải tỏa tích cực: hít thở sâu, chia nhỏ việc học, tập thể dục, chia sẻ với cha mẹ/thầy cô.',
      'Tránh cách đối phó tiêu cực như thu mình hoàn toàn, bỏ ăn hoặc sử dụng chất kích thích.',
    ],
    checkQuestion: {
      prompt: 'Trước kỳ thi cuối kỳ, Lan thấy hồi hộp, mất ngủ và rất lo lắng. Cách ứng phó nào là lành mạnh và hiệu quả nhất?',
      options: [
        'Thức trắng đêm uống cà phê đặc để nhồi nhét bài.',
        'Lập thời gian biểu ôn tập vừa sức, hít thở sâu thư giãn, ngủ đủ giấc và tâm sự với bố mẹ.',
        'Nghỉ học luôn vì sợ điểm kém.',
      ],
      correctIndex: 1,
      explanation:
        'Điều chỉnh nhịp sinh hoạt khoa học kết hợp chia sẻ cảm xúc giúp cân bằng tâm lý và làm bài tốt hơn.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g7-b7',
    islandId: 'se-chia',
    gradeLevel: 7,
    title: 'Bài 7 · Phòng, chống bạo lực học đường',
    grade: 'GDCD 7 · Bài 7',
    summary:
      'Bạo lực học đường gồm hành vi hành hạ, ngược đãi, đánh đập, lăng mạ, cô lập hoặc bắt nạt trên mạng gây tổn hại thể chất và tinh thần học sinh.',
    keyPoints: [
      'Nhận diện đủ 4 dạng: bạo lực thể chất, tinh thần/lời nói, kinh tế và bạo lực mạng.',
      'Tuyệt đối không tham gia, không cổ vũ, không quay clip tung lên mạng để câu view.',
      'Khi gặp hoặc chứng kiến: giữ bình tĩnh tìm nơi an toàn và báo ngay thầy cô, cha mẹ hoặc tổng đài 111.',
    ],
    checkQuestion: {
      prompt: 'Chứng kiến hai bạn lớp bên xô xát ngoài cổng trường, một số bạn lấy điện thoại quay clip đăng mạng. Em nên làm gì?',
      options: [
        'Quay clip đăng lên nhóm để nhiều người bình luận.',
        'Không hùa theo, tìm người lớn/bảo vệ trường can ngăn kịp thời và báo thầy cô chủ nhiệm.',
        'Đứng xem cổ vũ cho hai bạn đánh nhau.',
      ],
      correctIndex: 1,
      explanation:
        'Báo người lớn/nhà trường can thiệp kịp thời giúp ngăn chặn thương tích và bảo vệ danh dự cho các bạn.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 40 },
  },
  {
    id: 'g7-b8',
    islandId: 'se-chia',
    gradeLevel: 7,
    title: 'Bài 8 · Quản lý tiền',
    grade: 'GDCD 7 · Bài 8',
    summary:
      'Quản lý tiền hiệu quả là biết chi tiêu hợp lý theo thứ tự ưu tiên nhu cầu thiết yếu, biết tiết kiệm dự phòng và ghi chép thu chi rõ ràng.',
    keyPoints: [
      'Phân biệt giữa "Cần" (sách vở, đồ dùng học tập thiết yếu) và "Muốn" (đồ chơi, quà vặt theo trào lưu).',
      'Thực hiện nguyên tắc: dành một phần tiền mừng tuổi/tiền thưởng vào tiết kiệm trước khi chi.',
      'Biết cách sử dụng tiền tiết kiệm vào việc có ích như mua sách, học kỹ năng hoặc giúp đỡ bạn nghèo.',
    ],
    checkQuestion: {
      prompt: 'Nguyên tắc thông minh khi nhận được một khoản tiền lì xì hoặc thưởng học tập là gì?',
      options: [
        'Mua hết đồ ăn vặt và đồ chơi ngay trong một ngày.',
        'Chia ra phần tiết kiệm dự phòng, phần phục vụ học tập và phần nhỏ chia sẻ/giải trí hợp lý.',
        'Cất giấu không ghi chép và tiêu theo cảm hứng.',
      ],
      correctIndex: 1,
      explanation:
        'Phân bổ tiền khoa học giúp hình thành thói quen tài chính lành mạnh từ sớm.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g7-b9',
    islandId: 'phap-luat',
    gradeLevel: 7,
    title: 'Bài 9 · Phòng, chống tệ nạn xã hội',
    grade: 'GDCD 7 · Bài 9',
    summary:
      'Tệ nạn xã hội (ma túy, cờ bạc, mê tín dị đoan, thuốc lá điện tử...) gây hậu quả nghiêm trọng cho sức khỏe, gia đình và an ninh trật tự xã hội.',
    keyPoints: [
      'Tuyệt đối nói KHÔNG với thuốc lá điện tử, chất gây nghiện, cá độ ăn tiền dù chỉ "thử một lần".',
      'Cảnh giác trước lời rủ rê vận chuyển hộ gói hàng lạ hoặc dùng bánh kẹo không rõ nguồn gốc.',
      'Sống lành mạnh, tham gia thể thao và báo cơ quan chức năng/thầy cô khi phát hiện hành vi lôi kéo.',
    ],
    checkQuestion: {
      prompt: 'Nếu có người rủ em dùng thử thuốc lá điện tử vị trái cây vì "không hại đâu", em phải ứng xử thế nào?',
      options: [
        'Thử một hơi cho biết rồi thôi.',
        'Kiên quyết từ chối, rời khỏi chỗ đó và báo cho cha mẹ/thầy cô biết để phòng ngừa cho các bạn khác.',
        'Giữ hộ bạn trong cặp sách.',
      ],
      correctIndex: 1,
      explanation:
        'Thuốc lá điện tử chứa nicotine và hóa chất độc hại gây nghiện; kiên quyết từ chối ngay từ lần đầu là lá chắn an toàn nhất.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g7-b10',
    islandId: 'phap-luat',
    gradeLevel: 7,
    title: 'Bài 10 · Quyền và nghĩa vụ của công dân trong gia đình',
    grade: 'GDCD 7 · Bài 10',
    summary:
      'Luật Hôn nhân và Gia đình quy định quyền và nghĩa vụ giữa cha mẹ và con cái: cha mẹ thương yêu, nuôi dưỡng, giáo dục con; con cái kính trọng, hiếu thảo và phụng dưỡng cha mẹ.',
    keyPoints: [
      'Cha mẹ có quyền và nghĩa vụ yêu thương, chăm lo học tập, không phân biệt đối xử giữa các con.',
      'Con cháu có bổn phận kính trọng, lễ phép, vâng lời điều hay lẽ phải và giúp đỡ gia đình vừa sức.',
      'Giữa anh chị em trong nhà phải hòa thuận, yêu thương, đùm bọc lẫn nhau.',
    ],
    checkQuestion: {
      prompt: 'Hành vi nào phù hợp với quyền và nghĩa vụ của con cái trong gia đình theo pháp luật Việt Nam?',
      options: [
        'Đòi cha mẹ mua đồ đắt tiền vượt quá khả năng gia đình.',
        'Lễ phép với ông bà cha mẹ, tự giác học tập, chia sẻ việc nhà và quan tâm chăm sóc khi người thân ốm.',
        'Chỉ nghe lời khi được thưởng tiền.',
      ],
      correctIndex: 1,
      explanation:
        'Hiếu thảo, tôn trọng và sẻ chia việc nhà là nghĩa vụ đạo đức và pháp lý cao đẹp của con cháu.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g7-b11',
    islandId: 'di-san',
    gradeLevel: 7,
    title: 'Bài 11 · Sống hòa hợp thiên nhiên & An toàn giao thông',
    grade: 'GDCD 7 · Tổng hợp',
    summary:
      'Bảo vệ nguồn nước, không khí, cây xanh và chấp hành nghiêm quy tắc giao thông đường bộ là trách nhiệm thường trực của học sinh lớp 7.',
    keyPoints: [
      'Đi xe đạp, xe đạp điện đúng làn đường, đội mũ bảo hiểm đạt chuẩn có cài quai đúng quy cách.',
      'Không lạng lách đánh võng, không chở quá số người quy định hoặc dùng ô khi đi xe đạp.',
      'Tiết kiệm điện nước, hạn chế rác thải nhựa và tham gia giữ sạch trường lớp, khu dân cư.',
    ],
    checkQuestion: {
      prompt: 'Quy định an toàn nào bắt buộc khi học sinh lớp 7 ngồi sau xe máy hoặc đi xe đạp điện?',
      options: [
        'Đội mũ bảo hiểm cài quai đúng quy cách.',
        'Chỉ cần đội mũ khi thấy cảnh sát giao thông.',
        'Có thể nghe tai nghe hai bên tai khi qua ngã tư.',
      ],
      correctIndex: 0,
      explanation:
        'Đội mũ bảo hiểm cài quai đúng quy cách giúp bảo vệ vùng đầu và tuân thủ Luật Trật tự, an toàn giao thông đường bộ.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 40 },
  },

  // ================= GDCD LỚP 8 (10 BÀI CHUẨN) =================
  {
    id: 'g8-b1',
    islandId: 'di-san',
    gradeLevel: 8,
    title: 'Bài 1 · Tự hào về truyền thống dân tộc Việt Nam',
    grade: 'GDCD 8 · Bài 1',
    summary:
      'Dân tộc Việt Nam có truyền thống yêu nước, chống giặc ngoại xâm, đoàn kết, nhân nghĩa, cần cù sáng tạo, hiếu học và nghệ thuật văn hóa đậm đà bản sắc.',
    keyPoints: [
      'Hiểu rõ giá trị truyền thống dân tộc là nền tảng tạo nên sức mạnh vượt qua mọi thử thách.',
      'Giữ gìn tiếng Việt trong sáng, trân trọng lịch sử dựng nước và giữ nước.',
      'Tiếp nối truyền thống bằng hành động thiết thực: học giỏi, rèn đức và hội nhập văn minh.',
    ],
    checkQuestion: {
      prompt: 'Trong thời đại hội nhập quốc tế hiện nay, học sinh lớp 8 nên thể hiện lòng tự hào truyền thống dân tộc như thế nào?',
      options: [
        'Bài xích hoàn toàn mọi văn hóa nước ngoài.',
        'Tích cực học hỏi tri thức nhân loại đồng thời giữ gìn bản sắc tiếng Việt, lễ nghĩa và lịch sử dân tộc.',
        'Cho rằng truyền thống xưa không còn giá trị trong thời đại AI.',
      ],
      correctIndex: 1,
      explanation:
        'Hòa nhập nhưng không hòa tan: tiếp thu tinh hoa thế giới trên nền tảng giữ gìn bản sắc dân tộc.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g8-b2',
    islandId: 'di-san',
    gradeLevel: 8,
    title: 'Bài 2 · Tôn trọng sự đa dạng của các dân tộc',
    grade: 'GDCD 8 · Bài 2',
    summary:
      'Tôn trọng sự đa dạng của các dân tộc là tôn trọng tiếng nói, chữ viết, trang phục, phong tục, tín ngưỡng tốt đẹp của 54 dân tộc anh em và các quốc gia trên thế giới.',
    keyPoints: [
      'Không kỳ thị, chế giễu giọng nói vùng miền, màu da hay phong tục văn hóa khác biệt.',
      'Cởi mở giao lưu, tìm hiểu nét đẹp văn hóa của các dân tộc anh em trong đại gia đình Việt Nam.',
      'Phê phán tư tưởng dân tộc hẹp hòi hoặc phân biệt đối xử.',
    ],
    checkQuestion: {
      prompt: 'Trong lớp có bạn người dân tộc thiểu số mặc trang phục truyền thống trong ngày hội trường. Thái độ nào thể hiện tôn trọng sự đa dạng văn hóa?',
      options: [
        'Chỉ trỏ cười đùa vì thấy lạ mắt.',
        'Khen ngợi vẻ đẹp trang phục và hào hứng hỏi thăm về ý nghĩa hoa văn truyền thống của bạn.',
        'Yêu cầu bạn chỉ được mặc giống mọi người.',
      ],
      correctIndex: 1,
      explanation:
        'Sự tôn trọng và trân quý bản sắc các dân tộc giúp củng cố khối đại đoàn kết toàn dân tộc.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g8-b3',
    islandId: 'dao-duc',
    gradeLevel: 8,
    title: 'Bài 3 · Lao động cần cù, sáng tạo',
    grade: 'GDCD 8 · Bài 3',
    summary:
      'Cần cù là chăm chỉ, làm việc thường xuyên, bền bỉ; sáng tạo là say mê tìm tòi cách làm mới hay hơn, tiết kiệm sức lực và đạt hiệu quả cao hơn.',
    keyPoints: [
      'Cần cù là nền tảng tích lũy kinh nghiệm, sáng tạo giúp nâng cao năng suất và chất lượng.',
      'Trong học tập: tự nghĩ phương pháp ghi nhớ bằng sơ đồ tư duy, làm sản phẩm STEM sáng tạo.',
      'Tránh làm việc cẩu thả, rập khuôn máy móc hoặc ngại đổi mới.',
    ],
    checkQuestion: {
      prompt: 'Việc làm nào thể hiện rõ sự kết hợp giữa cần cù và sáng tạo của học sinh lớp 8?',
      options: [
        'Chép y nguyên bài mẫu từ sách tham khảo nhiều lần.',
        'Chăm chỉ luyện tập hằng ngày kết hợp tự thiết kế sơ đồ tư duy và mô hình thí nghiệm dễ hiểu.',
        'Chỉ đợi người khác nghĩ ý tưởng rồi làm theo.',
      ],
      correctIndex: 1,
      explanation:
        'Sự kết hợp giữa chăm chỉ bền bỉ và cải tiến phương pháp học tập chính là lao động cần cù, sáng tạo.',
    },
    rewards: { seeds: 2, water: 5, crystals: 10, score: 40 },
  },
  {
    id: 'g8-b4',
    islandId: 'dao-duc',
    gradeLevel: 8,
    title: 'Bài 4 · Bảo vệ lẽ phải',
    grade: 'GDCD 8 · Bài 4',
    summary:
      'Lẽ phải là những điều đúng đắn, phù hợp với đạo lý và lợi ích chung của xã hội. Bảo vệ lẽ phải là công nhận, ủng hộ, tuân theo và bảo vệ điều đúng đắn.',
    keyPoints: [
      'Dám lên tiếng ủng hộ điều đúng, góp ý thẳng thắn hành vi sai trái dù là người thân quen.',
      'Không bênh vực mù quáng, không "dĩ hòa vi quý" bỏ qua sai phạm gây hại tập thể.',
      'Bảo vệ lẽ phải bằng thái độ bình tĩnh, có lý có tình và chứng cứ rõ ràng.',
    ],
    checkQuestion: {
      prompt: 'Biết rõ một bạn trong nhóm chơi thân lấy nhầm tiền quỹ lớp nhưng lại đổ cho bạn khác. Em nên làm gì để bảo vệ lẽ phải?',
      options: [
        'Im lặng vì sợ mất tình bạn.',
        'Nói chuyện riêng khuyên bạn trả lại quỹ và nhận lỗi; nếu bạn không hợp tác thì báo cô giáo để minh oan cho bạn bị vu oan.',
        'Hùa theo đổ lỗi cho bạn kia.',
      ],
      correctIndex: 1,
      explanation:
        'Bảo vệ sự thật và minh oan cho người bị oan sai với cách ứng xử khéo léo, kiên quyết là tinh thần bảo vệ lẽ phải.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g8-b5',
    islandId: 'di-san',
    gradeLevel: 8,
    title: 'Bài 5 · Bảo vệ môi trường và tài nguyên thiên nhiên',
    grade: 'GDCD 8 · Bài 5',
    summary:
      'Môi trường và tài nguyên thiên nhiên là cơ sở vật chất để phát triển kinh tế, nâng cao chất lượng cuộc sống. Mọi tổ chức, cá nhân có nghĩa vụ bảo vệ và sử dụng hợp lý.',
    keyPoints: [
      'Khai thác, sử dụng tiết kiệm tài nguyên nước, đất, rừng, khoáng sản, năng lượng.',
      'Phân loại rác tại nguồn, trồng cây xanh và từ chối sản phẩm gây hại môi trường.',
      'Phát hiện, tố giác hành vi xả thải độc hại hoặc săn bắt động vật hoang dã trái phép.',
    ],
    checkQuestion: {
      prompt: 'Hành vi nào bị nghiêm cấm theo Luật Bảo vệ môi trường?',
      options: [
        'Phân loại rác tái chế tại hộ gia đình.',
        'Xả nước thải chưa qua xử lý trực tiếp ra sông ngòi, kênh rạch.',
        'Sử dụng năng lượng mặt trời và túi vải tái sử dụng.',
      ],
      correctIndex: 1,
      explanation:
        'Xả thải chưa qua xử lý gây ô nhiễm nghiêm trọng nguồn nước và bị pháp luật xử lý nghiêm.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g8-b6',
    islandId: 'dao-duc',
    gradeLevel: 8,
    title: 'Bài 6 · Xác định mục tiêu cá nhân',
    grade: 'GDCD 8 · Bài 6',
    summary:
      'Mục tiêu cá nhân là kết quả cụ thể mà mỗi người mong muốn đạt được trong khoảng thời gian nhất định, giúp định hướng hành động và tạo động lực phấn đấu.',
    keyPoints: [
      'Đặt mục tiêu rõ ràng, thực tế, có thời hạn cụ thể (ngắn hạn và dài hạn).',
      'Xây dựng kế hoạch hành động từng bước, theo dõi tiến độ và kiên trì thực hiện.',
      'Điều chỉnh linh hoạt phương pháp khi gặp trở ngại nhưng không dễ dàng từ bỏ mục tiêu đúng.',
    ],
    checkQuestion: {
      prompt: 'Mục tiêu nào dưới đây được đặt ra rõ ràng và khả thi nhất cho học sinh lớp 8?',
      options: [
        '"Mình muốn học giỏi tất cả mọi thứ thật nhanh."',
        '"Trong học kỳ I, mình sẽ nâng điểm trung bình môn Tiếng Anh từ 7,0 lên 8,2 bằng cách học 15 từ mới và luyện nghe 20 phút mỗi ngày."',
        '"Ước gì cuối năm đạt học sinh giỏi mà không cần lập kế hoạch."',
      ],
      correctIndex: 1,
      explanation:
        'Mục tiêu có con số cụ thể, thời hạn rõ ràng và giải pháp hành động hằng ngày sẽ dễ đạt thành công nhất.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g8-b7',
    islandId: 'se-chia',
    gradeLevel: 8,
    title: 'Bài 7 · Phòng, chống bạo lực gia đình',
    grade: 'GDCD 8 · Bài 7',
    summary:
      'Bạo lực gia đình là hành vi cố ý của thành viên gia đình gây tổn hại về thể chất, tinh thần, tình dục hoặc kinh tế đối với thành viên khác.',
    keyPoints: [
      'Nhận diện 4 hình thức bạo lực gia đình: thể chất, tinh thần (lăng mạ, cô lập), kinh tế, tình dục.',
      'Học cách kiểm soát cơn giận, giao tiếp tôn trọng để giữ gia đình hòa thuận.',
      'Khi xảy ra bạo lực: tìm nơi an toàn, chia sẻ với người tin cậy hoặc gọi 111 / 113 / chính quyền địa phương.',
    ],
    checkQuestion: {
      prompt: 'Hành vi nào sau đây thuộc dạng bạo lực tinh thần trong gia đình?',
      options: [
        'Cha mẹ nhắc nhở con sắp xếp bàn học gọn gàng.',
        'Thường xuyên chửi mắng, sỉ nhục, đe dọa hoặc cô lập không cho con em tiếp xúc với bên ngoài.',
        'Cả nhà cùng phân công làm việc nhà cuối tuần.',
      ],
      correctIndex: 1,
      explanation:
        'Lăng mạ, sỉ nhục, đe dọa hoặc cô lập kéo dài gây tổn thương tâm lý nặng nề là hành vi bạo lực tinh thần bị pháp luật nghiêm cấm.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g8-b8',
    islandId: 'se-chia',
    gradeLevel: 8,
    title: 'Bài 8 · Lập kế hoạch chi tiêu',
    grade: 'GDCD 8 · Bài 8',
    summary:
      'Lập kế hoạch chi tiêu là xác định trước các khoản thu và phân bổ các khoản chi hợp lý theo mức độ ưu tiên nhằm cân đối tài chính và tích lũy dự phòng.',
    keyPoints: [
      'Thực hiện đủ các bước: Xác định mục tiêu tài chính → Tính tổng thu → Liệt kê khoản chi cần thiết → Cân đối & điều chỉnh.',
      'Tuân thủ kỷ luật chi tiêu, ghi chép lại thực tế để tránh thâm hụt vào cuối tháng.',
      'Tránh mua sắm bốc đồng theo quảng cáo hoặc vay mượn thiếu kiểm soát.',
    ],
    checkQuestion: {
      prompt: 'Khi khoản chi dự kiến vượt quá số tiền hiện có, bước điều chỉnh đúng trong lập kế hoạch chi tiêu là gì?',
      options: [
        'Vay nóng bạn bè để mua cho đủ mọi món thích.',
        'Cắt giảm hoặc trì hoãn các khoản chi "mong muốn" chưa thiết yếu để ưu tiên khoản "cần thiết" và tiết kiệm.',
        'Bỏ luôn việc lập kế hoạch.',
      ],
      correctIndex: 1,
      explanation:
        'Ưu tiên nhu cầu thiết yếu và cắt giảm khoản chi chưa cấp bách giúp kế hoạch tài chính luôn cân bằng.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g8-b9',
    islandId: 'phap-luat',
    gradeLevel: 8,
    title: 'Bài 9 · Phòng ngừa tai nạn vũ khí, cháy, nổ và chất độc hại',
    grade: 'GDCD 8 · Bài 9',
    summary:
      'Vũ khí, vật liệu nổ (pháo nổ, bom mìn còn sót lại...), cháy và các chất độc hại tiềm ẩn nguy cơ gây thương tích, tử vong và thiệt hại tài sản lớn.',
    keyPoints: [
      'Tuyệt đối không chế tạo, tàng trữ, mua bán hay đốt pháo nổ tự chế theo hướng dẫn trên mạng.',
      'Không tự ý nhặt, cưa đục vật lạ nghi là bom mìn, đầu đạn; báo ngay công an hoặc người lớn.',
      'Bảo quản hóa chất tẩy rửa, thuốc diệt côn trùng xa tầm tay trẻ nhỏ và tắt bếp gas/điện an toàn.',
    ],
    checkQuestion: {
      prompt: 'Trên mạng có video hướng dẫn tự trộn hóa chất làm pháo nổ chơi Tết. Học sinh lớp 8 cần ứng xử thế nào?',
      options: [
        'Mua nguyên liệu về làm thử cùng nhóm bạn.',
        'Tuyệt đối không làm theo vì vừa vi phạm pháp luật vừa dễ gây cháy nổ, thương tích suốt đời.',
        'Chỉ làm quả nhỏ ở bãi đất trống.',
      ],
      correctIndex: 1,
      explanation:
        'Chế tạo, tàng trữ, sử dụng pháo nổ trái phép là hành vi bị pháp luật nghiêm cấm và đặc biệt nguy hiểm tính mạng.',
    },
    rewards: { seeds: 3, water: 5, crystals: 11, score: 45 },
  },
  {
    id: 'g8-b10',
    islandId: 'phap-luat',
    gradeLevel: 8,
    title: 'Bài 10 · Quyền và nghĩa vụ lao động của công dân',
    grade: 'GDCD 8 · Bài 10',
    summary:
      'Công dân có quyền tự do lựa chọn việc làm, nghề nghiệp phù hợp; đồng thời có nghĩa vụ lao động nuôi sống bản thân, gia đình và đóng góp cho xã hội.',
    keyPoints: [
      'Pháp luật nghiêm cấm cưỡng bức lao động và cấm sử dụng lao động trẻ em làm công việc nặng nhọc, độc hại.',
      'Người chưa đủ 15 tuổi chỉ được làm các công việc nhẹ phù hợp sức khỏe và không ảnh hưởng việc học theo Bộ luật Lao động.',
      'Học sinh rèn thái độ yêu lao động, tôn trọng hợp đồng lao động và nâng cao tay nghề, tri thức.',
    ],
    checkQuestion: {
      prompt: 'Theo Bộ luật Lao động Việt Nam, quy định nào bảo vệ quyền lợi cho người lao động chưa thành niên (dưới 18 tuổi)?',
      options: [
        'Có thể làm ca đêm 12 tiếng ở hầm mỏ nếu được trả lương cao.',
        'Nghiêm cấm sử dụng làm việc nặng nhọc, độc hại, nguy hiểm và phải bảo đảm quyền được học tập.',
        'Không cần ký hợp đồng hay bảo hộ lao động.',
      ],
      correctIndex: 1,
      explanation:
        'Pháp luật bảo vệ đặc biệt trẻ em và người chưa thành niên khỏi lao động nặng nhọc, độc hại và bảo đảm cơ hội học tập.',
    },
    rewards: { seeds: 3, water: 5, crystals: 11, score: 45 },
  },

  // ================= GDCD LỚP 9 (10 BÀI CHUẨN) =================
  {
    id: 'g9-b1',
    islandId: 'dao-duc',
    gradeLevel: 9,
    title: 'Bài 1 · Sống có lí tưởng',
    grade: 'GDCD 9 · Bài 1',
    summary:
      'Lí tưởng sống là cái đích cao đẹp mà con người hướng tới để cống hiến cho bản thân, gia đình, quê hương và đất nước. Lí tưởng đúng giúp tuổi trẻ sống có ý nghĩa.',
    keyPoints: [
      'Lí tưởng sống cao đẹp gắn lợi ích cá nhân với sự phát triển của cộng đồng và Tổ quốc.',
      'Thanh thiếu niên ngày nay sống có lí tưởng là chăm học, làm chủ khoa học công nghệ, sống nhân ái.',
      'Phê phán lối sống thực dụng, buông thả, thiếu mục đích hoặc ích kỷ cá nhân.',
    ],
    checkQuestion: {
      prompt: 'Biểu hiện nào thể hiện lối sống có lí tưởng cao đẹp của học sinh lớp 9 hiện nay?',
      options: [
        'Chỉ mơ ước giàu nhanh mà không chịu rèn luyện kiến thức.',
        'Xác định hoài bão nghề nghiệp có ích, nỗ lực học tập, rèn luyện và tích cực tham gia hoạt động cộng đồng.',
        'Sống buông xuôi theo số phận, không cần định hướng tương lai.',
      ],
      correctIndex: 1,
      explanation:
        'Hoài bão gắn với nỗ lực học tập và cống hiến cho xã hội là biểu hiện của người trẻ sống có lí tưởng.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g9-b2',
    islandId: 'se-chia',
    gradeLevel: 9,
    title: 'Bài 2 · Khoan dung',
    grade: 'GDCD 9 · Bài 2',
    summary:
      'Khoan dung là rộng lòng tha thứ cho người khác khi họ biết hối hận và sửa chữa lỗi lầm; đồng thời tôn trọng sự khác biệt và lắng nghe người xung quanh.',
    keyPoints: [
      'Tha thứ chân thành khi bạn nhận sai và quyết tâm sửa chữa, không thù dai hay định kiến.',
      'Khoan dung không phải là dễ dãi, bao che cho thói hư tật xấu hay việc làm vi phạm pháp luật.',
      'Biết bao dung với cả chính những vấp ngã của bản thân để đứng dậy tiến bộ.',
    ],
    checkQuestion: {
      prompt: 'Nhận định nào phân biệt đúng giữa "Khoan dung" và "Bao che khuyết điểm"?',
      options: [
        'Khoan dung là tha thứ khi người khác đã nhận lỗi và sửa sai, kèm góp ý xây dựng; bao che là che giấu giúp cái sai tiếp diễn.',
        'Khoan dung và bao che đều giống nhau ở chỗ không bao giờ nhắc nhở bạn.',
        'Khoan dung là không tha thứ cho bất kỳ lỗi nhỏ nào.',
      ],
      correctIndex: 0,
      explanation:
        'Khoan dung luôn gắn với sự thiện chí giúp người mắc lỗi tiến bộ, hoàn toàn khác với dung túng cái sai.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g9-b3',
    islandId: 'se-chia',
    gradeLevel: 9,
    title: 'Bài 3 · Tích cực tham gia các hoạt động cộng đồng',
    grade: 'GDCD 9 · Bài 3',
    summary:
      'Hoạt động cộng đồng (hiến máu nhân đạo, tình nguyện xanh, giúp đỡ người yếu thế, xây dựng khu phố văn hóa...) giúp gắn kết xã hội và hoàn thiện nhân cách.',
    keyPoints: [
      'Chủ động tham gia các phong trào thiện nguyện, bảo vệ môi trường, đền ơn đáp nghĩa phù hợp lứa tuổi.',
      'Tham gia với tinh thần tự nguyện, trách nhiệm, không làm hình thức đối phó.',
      'Vận động bạn bè, người thân cùng lan tỏa hành động đẹp trong cộng đồng.',
    ],
    checkQuestion: {
      prompt: 'Lợi ích lớn nhất khi học sinh lớp 9 tích cực tham gia hoạt động cộng đồng là gì?',
      options: [
        'Chỉ để chụp ảnh đăng mạng lấy thành tích.',
        'Góp phần giải quyết vấn đề chung, rèn kỹ năng sống, lòng nhân ái và tinh thần trách nhiệm xã hội.',
        'Không cần học bài ở lớp nữa.',
      ],
      correctIndex: 1,
      explanation:
        'Hoạt động cộng đồng vừa mang lại giá trị cho xã hội vừa giúp học sinh trưởng thành toàn diện.',
    },
    rewards: { seeds: 2, water: 4, crystals: 9, score: 40 },
  },
  {
    id: 'g9-b4',
    islandId: 'dao-duc',
    gradeLevel: 9,
    title: 'Bài 4 · Khách quan và công bằng',
    grade: 'GDCD 9 · Bài 4',
    summary:
      'Khách quan là nhìn nhận, đánh giá sự việc đúng như bản chất vốn có, không thiên vị; công bằng là đối xử bình đẳng, đúng mực dựa trên công sức và quy tắc chung.',
    keyPoints: [
      'Đánh giá bạn bè dựa trên kết quả và chứng cứ thực tế, không để tình cảm riêng tư chi phối.',
      'Phân công nhiệm vụ và chấm điểm thi đua minh bạch, không thiên vị bạn thân hay định kiến.',
      'Đấu tranh chống thói quen "kéo bè kéo cánh", trù dập hoặc gian lận.',
    ],
    checkQuestion: {
      prompt: 'Làm lớp trưởng chấm điểm thi đua các tổ cuối tuần, bạn thân của em mắc lỗi nói chuyện riêng. Để khách quan và công bằng, em cần làm gì?',
      options: [
        'Bỏ qua cho bạn thân, chỉ ghi tên các bạn tổ khác.',
        'Ghi nhận khách quan đúng quy định chung cho mọi bạn như nhau và nhắc nhở bạn thân rút kinh nghiệm.',
        'Trừ gấp đôi điểm tổ khác để bù lại.',
      ],
      correctIndex: 1,
      explanation:
        'Công tâm áp dụng cùng một thước đo cho tất cả mọi người giữ vững uy tín và sự đoàn kết trong tập thể.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g9-b5',
    islandId: 'di-san',
    gradeLevel: 9,
    title: 'Bài 5 · Bảo vệ hòa bình',
    grade: 'GDCD 9 · Bài 5',
    summary:
      'Hòa bình là khát vọng chung của nhân loại — tình trạng không có chiến tranh hay xung đột vũ trang, con người được sống an toàn, hợp tác và phát triển.',
    keyPoints: [
      'Giải quyết mâu thuẫn bằng đối thoại hòa bình, thương lượng trên cơ sở tôn trọng công lý.',
      'Phản đối chiến tranh phi nghĩa, khủng bố, kỳ thị sắc tộc và bạo lực.',
      'Học sinh bảo vệ hòa bình từ những việc nhỏ: giải quyết xung đột học đường bằng đối thoại, kết bạn quốc tế thân thiện.',
    ],
    checkQuestion: {
      prompt: 'Học sinh lớp 9 có thể góp phần bảo vệ hòa bình ngay trong môi trường sống hằng ngày bằng cách nào?',
      options: [
        'Dùng nắm đấm để giải quyết mọi bất đồng ý kiến.',
        'Tôn trọng sự khác biệt, giải quyết mâu thuẫn bằng lắng nghe đối thoại và lan tỏa tình hữu nghị.',
        'Thờ ơ với nỗi đau do chiến tranh gây ra ở nơi khác.',
      ],
      correctIndex: 1,
      explanation:
        'Xây dựng văn hóa đối thoại, không bạo lực từ trường lớp và gia đình là nền tảng của xã hội hòa bình.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g9-b6',
    islandId: 'dao-duc',
    gradeLevel: 9,
    title: 'Bài 6 · Quản lí thời gian hiệu quả',
    grade: 'GDCD 9 · Bài 6',
    summary:
      'Quản lí thời gian hiệu quả là biết sắp xếp công việc theo mức độ quan trọng và khẩn cấp để hoàn thành mục tiêu đúng hạn mà vẫn có thời gian nghỉ ngơi.',
    keyPoints: [
      'Áp dụng ma trận ưu tiên: Làm ngay việc quan trọng & khẩn cấp; lên lịch việc quan trọng nhưng chưa gấp.',
      'Loại bỏ các "kẻ trộm thời gian" như lướt video ngắn vô bổ, trì hoãn kéo dài.',
      'Cân đối giữa ôn thi cuối cấp, sinh hoạt gia đình, thể thao và giấc ngủ.',
    ],
    checkQuestion: {
      prompt: 'Theo ma trận quản lý thời gian, việc nào học sinh lớp 9 cần ưu tiên làm trước tiên?',
      options: [
        'Việc vừa quan trọng vừa khẩn cấp (ví dụ: ôn tập cho bài kiểm tra ngày mai).',
        'Việc không quan trọng nhưng vui mắt (xem video giải trí liên tục 3 tiếng).',
        'Làm mọi việc ngẫu hứng không cần lịch trình.',
      ],
      correctIndex: 0,
      explanation:
        'Giải quyết việc quan trọng và khẩn cấp trước giúp giảm áp lực trễ hạn và đạt hiệu suất cao.',
    },
    rewards: { seeds: 2, water: 4, crystals: 10, score: 40 },
  },
  {
    id: 'g9-b7',
    islandId: 'dao-duc',
    gradeLevel: 9,
    title: 'Bài 7 · Thích ứng với thay đổi',
    grade: 'GDCD 9 · Bài 7',
    summary:
      'Cuộc sống luôn biến động (chuyển cấp học, thay đổi công nghệ, biến cố gia đình...). Thích ứng tốt là bình tĩnh chấp nhận, tìm cơ hội trong thách thức và điều chỉnh phù hợp.',
    keyPoints: [
      'Giữ tâm thế bình tĩnh, lạc quan và chủ động học hỏi kỹ năng mới khi hoàn cảnh thay đổi.',
      'Không hoảng loạn hay bảo thủ khăng khăng giữ cách làm cũ đã lỗi thời.',
      'Tìm kiếm sự tư vấn từ gia đình, thầy cô khi đứng trước bước ngoặt chuyển cấp/hướng nghiệp.',
    ],
    checkQuestion: {
      prompt: 'Chuẩn bị chuyển từ cấp THCS lên THPT với môi trường, bạn bè và cách học mới mẻ, em nên chuẩn bị tâm thế nào?',
      options: [
        'Lo sợ thu mình lại vì nghĩ không thể làm quen được.',
        'Chủ động tìm hiểu phương pháp tự học ở bậc THPT, cởi mở giao lưu và rèn kỹ năng thích nghi.',
        'Phó mặc hoàn toàn cho gia đình sắp đặt.',
      ],
      correctIndex: 1,
      explanation:
        'Chủ động chuẩn bị kiến thức, tâm lý cởi mở giúp em tự tin bước vào chặng đường mới.',
    },
    rewards: { seeds: 2, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g9-b8',
    islandId: 'se-chia',
    gradeLevel: 9,
    title: 'Bài 8 · Tiêu dùng thông minh',
    grade: 'GDCD 9 · Bài 8',
    summary:
      'Tiêu dùng thông minh là biết lựa chọn hàng hóa, dịch vụ có chất lượng, an toàn, rõ nguồn gốc, phù hợp nhu cầu và khả năng tài chính; đồng thời thân thiện môi trường.',
    keyPoints: [
      'Kiểm tra hạn sử dụng, nguồn gốc xuất xứ, tem nhãn, giá cả và đánh giá uy tín trước khi mua (kể cả mua online).',
      'Không chạy theo hiệu ứng đám đông hay khuyến mãi ảo để mua đồ không dùng tới.',
      'Biết bảo vệ quyền lợi người tiêu dùng khi mua phải hàng giả, hàng kém chất lượng.',
    ],
    checkQuestion: {
      prompt: 'Thấy một shop online rao bán giày thể thao hàng hiệu giảm giá 90% nhưng không cho kiểm hàng, đánh giá tài khoản toàn nick ảo. Người tiêu dùng thông minh sẽ làm gì?',
      options: [
        'Đặt mua ngay vì quá rẻ.',
        'Nghi ngờ dấu hiệu hàng giả/lừa đảo, không đặt mua và chọn cửa hàng uy tín, minh bạch.',
        'Chuyển khoản đặt cọc trước 100%.',
      ],
      correctIndex: 1,
      explanation:
        'Kiểm chứng uy tín người bán và cảnh giác với giá rẻ bất thường giúp tránh rủi ro lừa đảo và hàng kém chất lượng.',
    },
    rewards: { seeds: 3, water: 5, crystals: 10, score: 45 },
  },
  {
    id: 'g9-b9',
    islandId: 'phap-luat',
    gradeLevel: 9,
    title: 'Bài 9 · Vi phạm pháp luật và trách nhiệm pháp lí',
    grade: 'GDCD 9 · Bài 9',
    summary:
      'Vi phạm pháp luật là hành vi trái pháp luật, có lỗi, do người có năng lực trách nhiệm pháp lí thực hiện, xâm hại các quan hệ xã hội được pháp luật bảo vệ.',
    keyPoints: [
      '4 loại vi phạm pháp luật: Hình sự, Hành chính, Dân sự và Kỷ luật.',
      'Tương ứng với 4 loại trách nhiệm pháp lí nhằm răn đe, giáo dục và khắc phục hậu quả.',
      'Học sinh lớp 9 tìm hiểu và tuân thủ luật giao thông, an ninh mạng, phòng tránh sai phạm đáng tiếc.',
    ],
    checkQuestion: {
      prompt: 'Hành vi điều khiển xe máy trên 50 phân khối khi chưa đủ tuổi và không có giấy phép lái xe thuộc loại vi phạm pháp luật nào?',
      options: [
        'Vi phạm hành chính (về trật tự an toàn giao thông).',
        'Vi phạm dân sự về hợp đồng mua bán.',
        'Không phải vi phạm pháp luật.',
      ],
      correctIndex: 0,
      explanation:
        'Chưa đủ tuổi điều khiển xe máy trên 50cc vi phạm quy tắc quản lý nhà nước về giao thông đường bộ, chịu trách nhiệm hành chính.',
    },
    rewards: { seeds: 3, water: 5, crystals: 11, score: 50 },
  },
  {
    id: 'g9-b10',
    islandId: 'phap-luat',
    gradeLevel: 9,
    title: 'Bài 10 · Quyền tự do kinh doanh và nghĩa vụ nộp thuế',
    grade: 'GDCD 9 · Bài 10',
    summary:
      'Công dân có quyền tự do kinh doanh những ngành nghề pháp luật không cấm và có nghĩa vụ kê khai, nộp thuế đầy đủ, trung thực để xây dựng đất nước.',
    keyPoints: [
      'Kinh doanh đúng pháp luật: đăng ký kinh doanh, không buôn bán hàng cấm, hàng giả, trốn thuế.',
      'Thuế là nguồn thu chủ yếu của ngân sách nhà nước để xây trường học, bệnh viện, đường sá, quốc phòng.',
      'Nộp thuế đầy đủ và lấy hóa đơn khi mua bán góp phần xây dựng nền kinh tế minh bạch.',
    ],
    checkQuestion: {
      prompt: 'Ý nghĩa quan trọng nhất của nghĩa vụ nộp thuế đối với Nhà nước và xã hội là gì?',
      options: [
        'Là khoản phạt đối với mọi người kinh doanh.',
        'Tạo nguồn ngân sách nhà nước đầu tư giáo dục, y tế, hạ tầng công cộng và an sinh xã hội.',
        'Chỉ áp dụng cho các công ty nước ngoài.',
      ],
      correctIndex: 1,
      explanation:
        'Thuế đóng góp vào ngân sách chung để đầu tư các công trình phúc lợi phục vụ chính đời sống người dân.',
    },
    rewards: { seeds: 3, water: 5, crystals: 12, score: 50 },
  },
];

// Default flip/hurdle generator fallback + custom games for 7-9
export function getZoneGameContent(zone: IslandZone): ZoneGameContent {
  if (ZONE_GAMES_DATA[zone.id]) return ZONE_GAMES_DATA[zone.id];

  const cleanTitle = zone.title.replace(/^Bài \d+\s*·\s*|^Chặng \d+\s*·\s*/, '');
  const kp0 = zone.keyPoints[0] || zone.summary;
  const kp1 = zone.keyPoints[1] || zone.summary;
  const kp2 = zone.keyPoints[2] || zone.checkQuestion.explanation;
  const rightOpt = zone.checkQuestion.options[zone.checkQuestion.correctIndex] ?? kp0;
  const wrongOpt1 = zone.checkQuestion.options.find((_, i) => i !== zone.checkQuestion.correctIndex) ?? 'Thờ ơ, bỏ qua không thực hiện';

  return {
    flipPairs: [
      { id: 'p1', left: cleanTitle, right: kp0.slice(0, 72) },
      { id: 'p2', left: 'Hành động nên làm', right: kp1.slice(0, 72) },
      { id: 'p3', left: 'Lưu ý cần tránh', right: kp2.slice(0, 72) },
      { id: 'p4', left: zone.grade, right: rightOpt.slice(0, 72) },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: `Ải Nhận biết · ${cleanTitle}`,
        situation: `Khi ôn tập ${zone.grade} (${cleanTitle}), nhận định nào sau đây phản ánh đúng trọng tâm bài học?`,
        options: [wrongOpt1, kp0, 'Không liên quan đến đời sống học sinh.'],
        correctIndex: 1,
        successTip: `Tuyệt vời! Em đã nắm vững trọng tâm đầu tiên của ${cleanTitle}.`,
      },
      {
        id: 'h2',
        obstacleName: 'Ải Phân biệt đúng sai',
        situation: `Trong đời sống hằng ngày, đâu là việc làm phù hợp tinh thần "${cleanTitle}"?`,
        options: [kp1, wrongOpt1, 'Làm theo cảm tính tùy hứng.'],
        correctIndex: 0,
        successTip: 'Chính xác! Em đã vượt chướng ngại vật thứ hai rất gọn gàng!',
      },
      {
        id: 'h3',
        obstacleName: 'Ải Thực hành về đích',
        situation: zone.checkQuestion.prompt,
        options: zone.checkQuestion.options,
        correctIndex: zone.checkQuestion.correctIndex,
        successTip: zone.checkQuestion.explanation,
      },
    ],
  };
}

export function getIslandZonesByGrade(
  islandId: IslandId,
  gradeFilter: 'all' | GradeLevel
): IslandZone[] {
  const baseIsland = LEARNING_ISLANDS.find((isl) => isl.id === islandId);
  const g6Zones: IslandZone[] = (baseIsland?.zones ?? []).map((z) => ({
    ...z,
    gradeLevel: 6 as GradeLevel,
  }));
  const extraZones = GRADES_789_ZONES.filter((z) => z.islandId === islandId);
  const combined = [...g6Zones, ...extraZones];
  if (gradeFilter === 'all') return combined;
  return combined.filter((z) => (z.gradeLevel ?? 6) === gradeFilter);
}

export function getAllTHCSZones(): GradeIslandZone[] {
  const g6: GradeIslandZone[] = LEARNING_ISLANDS.flatMap((isl) =>
    isl.zones.map((z) => ({
      ...z,
      islandId: isl.id,
      gradeLevel: 6 as GradeLevel,
    }))
  );
  return [...g6, ...GRADES_789_ZONES];
}

// 24 câu hỏi trắc nghiệm chuẩn GDCD Lớp 7, 8, 9 (bổ sung cho 65 câu Lớp 6 -> tổng 89 câu)
export const QUIZ_QUESTIONS_789: QuizQuestion[] = [
  // --- LỚP 7 (8 câu) ---
  {
    id: 'q66',
    grade: 'Lớp 7',
    pillar: 'ethics',
    level: 1,
    question: '[GDCD 7] Coi trọng lòng tin của mọi người đối với mình, biết trọng lời hứa và tin tưởng nhau là nội dung của phẩm chất nào?',
    options: ['Giữ chữ tín.', 'Tự lập.', 'Tiết kiệm.', 'Khoan dung.'],
    correctIndex: 0,
    explanation: 'Giữ chữ tín là coi trọng lòng tin, thực hiện đúng cam kết và lời hứa.',
    reference: 'GDCD 7 · Bài 4',
  },
  {
    id: 'q67',
    grade: 'Lớp 7',
    pillar: 'economy',
    level: 2,
    question: '[GDCD 7] Di sản nào sau đây thuộc loại Di sản văn hóa phi vật thể?',
    options: [
      'Cố đô Huế.',
      'Không gian văn hóa Cồng chiêng Tây Nguyên.',
      'Thánh địa Mỹ Sơn.',
      'Thành nhà Hồ.',
    ],
    correctIndex: 1,
    explanation: 'Không gian văn hóa Cồng chiêng Tây Nguyên là nghệ thuật trình diễn, tập quán thuộc di sản phi vật thể.',
    reference: 'GDCD 7 · Bài 5',
  },
  {
    id: 'q68',
    grade: 'Lớp 7',
    pillar: 'ethics',
    level: 3,
    question: '[GDCD 7] Trước kỳ thi, thấy tim đập nhanh, lo âu và mất ngủ, học sinh nên ứng phó với căng thẳng như thế nào?',
    options: [
      'Thức thâu đêm uống nhiều nước tăng lực.',
      'Chia nhỏ nội dung ôn tập, hít thở sâu, ngủ đủ giấc và chia sẻ với bố mẹ.',
      'Trốn thi để khỏi áp lực.',
      'Cáu gắt với mọi người xung quanh.',
    ],
    correctIndex: 1,
    explanation: 'Điều chỉnh kế hoạch ôn tập hợp lý và chia sẻ tâm sự giúp giảm căng thẳng an toàn.',
    reference: 'GDCD 7 · Bài 6',
  },
  {
    id: 'q69',
    grade: 'Lớp 7',
    pillar: 'digital',
    level: 3,
    question: '[GDCD 7] Hành vi quay clip bạn bị đánh rồi đăng lên mạng xã hội câu tương tác thuộc hành vi nào?',
    options: [
      'Giúp đỡ bạn bè.',
      'Tiếp tay cho bạo lực học đường và xâm phạm nhân phẩm người khác.',
      'Quyền tự do ngôn luận hợp pháp.',
      'Hoạt động ngoại khóa.',
    ],
    correctIndex: 1,
    explanation: 'Phát tán clip bạo lực làm tổn thương nạn nhân nghiêm trọng và tiếp tay cho bạo lực học đường.',
    reference: 'GDCD 7 · Bài 7',
  },
  {
    id: 'q70',
    grade: 'Lớp 7',
    pillar: 'economy',
    level: 2,
    question: '[GDCD 7] Trong quản lý tiền, nguyên tắc ưu tiên chi tiêu hợp lý của học sinh là gì?',
    options: [
      'Ưu tiên mua đồ chơi theo mốt trước rồi mới mua vở.',
      'Ưu tiên khoản "Cần" thiết yếu cho học tập, trích tiết kiệm trước khi chi cho khoản "Muốn".',
      'Tiêu hết trong ngày đầu tuần.',
      'Vay nợ bạn bè để mua quà vặt.',
    ],
    correctIndex: 1,
    explanation: 'Phân biệt "Cần" và "Muốn" cùng thói quen tiết kiệm giúp quản lý tiền hiệu quả.',
    reference: 'GDCD 7 · Bài 8',
  },
  {
    id: 'q71',
    grade: 'Lớp 7',
    pillar: 'law',
    level: 4,
    question: '[GDCD 7] Trước lời rủ rê dùng thử thuốc lá điện tử có hương vị trái cây, thái độ đúng đắn nhất là:',
    options: [
      'Thử một lần vì mùi thơm chắc không độc hại.',
      'Kiên quyết từ chối vì thuốc lá điện tử gây nghiện và hại sức khỏe; báo người lớn khi bị ép buộc.',
      'Cầm giấu hộ bạn trong cặp.',
      'Không hút nhưng đứng cổ vũ bạn hút.',
    ],
    correctIndex: 1,
    explanation: 'Thuốc lá điện tử chứa chất gây nghiện nicotine và nhiều hóa chất độc hại, bị cấm đối với học sinh.',
    reference: 'GDCD 7 · Bài 9',
  },
  {
    id: 'q72',
    grade: 'Lớp 7',
    pillar: 'law',
    level: 1,
    question: '[GDCD 7] Theo Luật Hôn nhân và Gia đình, con cháu có nghĩa vụ nào đối với cha mẹ, ông bà?',
    options: [
      'Yêu quý, kính trọng, biết ơn, hiếu thảo và phụng dưỡng cha mẹ.',
      'Chỉ nghe lời khi được cho tiền tiêu vặt.',
      'Không cần quan tâm khi ông bà ốm đau.',
      'Phó mặc mọi việc gia đình cho cha mẹ.',
    ],
    correctIndex: 0,
    explanation: 'Hiếu thảo, kính trọng và chăm sóc, phụng dưỡng cha mẹ là nghĩa vụ thiêng liêng được pháp luật quy định.',
    reference: 'GDCD 7 · Bài 10',
  },
  {
    id: 'q73',
    grade: 'Lớp 7',
    pillar: 'ethics',
    level: 5,
    question: '[GDCD 7] Nhận định nào phản ánh ĐÚNG sự khác nhau giữa "Quan tâm, cảm thông" và "Thương hại, ban ơn"?',
    options: [
      'Cảm thông xuất phát từ sự tôn trọng bình đẳng và thấu hiểu; ban ơn đặt người khác ở thế yếu và coi thường.',
      'Cả hai đều có thái độ khoe khoang giống nhau.',
      'Quan tâm là phải cho thật nhiều tiền.',
      'Cảm thông chỉ dành cho người thân ruột thịt.',
    ],
    correctIndex: 0,
    explanation: 'Sự sẻ chia chân thành luôn đi cùng thái độ tôn trọng nhân phẩm của người được giúp đỡ.',
    reference: 'GDCD 7 · Bài 2',
  },

  // --- LỚP 8 (8 câu) ---
  {
    id: 'q74',
    grade: 'Lớp 8',
    pillar: 'ethics',
    level: 1,
    question: '[GDCD 8] Không chỉ làm việc chăm chỉ, đều đặn mà còn luôn tìm tòi cải tiến cách làm để đạt hiệu quả cao hơn gọi là gì?',
    options: ['Lao động cần cù, sáng tạo.', 'Tự lập.', 'Giữ chữ tín.', 'Tiết kiệm.'],
    correctIndex: 0,
    explanation: 'Cần cù là chăm chỉ bền bỉ; sáng tạo là tìm ra cách làm mới hiệu quả hơn.',
    reference: 'GDCD 8 · Bài 3',
  },
  {
    id: 'q75',
    grade: 'Lớp 8',
    pillar: 'ethics',
    level: 2,
    question: '[GDCD 8] Thái độ tôn trọng sự đa dạng của các dân tộc và các nền văn hóa thể hiện ở hành động nào?',
    options: [
      'Chế giễu giọng nói và trang phục truyền thống vùng cao.',
      'Tôn trọng tiếng nói, chữ viết, phong tục tốt đẹp và giao lưu học hỏi với thái độ bình đẳng.',
      'Chỉ kết bạn với người cùng quê.',
      'Bắt buộc mọi dân tộc phải dùng chung một trang phục.',
    ],
    correctIndex: 1,
    explanation: 'Tôn trọng bản sắc các dân tộc củng cố đoàn kết và làm phong phú văn hóa nhân loại.',
    reference: 'GDCD 8 · Bài 2',
  },
  {
    id: 'q76',
    grade: 'Lớp 8',
    pillar: 'law',
    level: 3,
    question: '[GDCD 8] Biết bạn thân gian lận lấy đề kiểm tra trước giờ thi nhưng im lặng vì sợ mất lòng bạn là trái với phẩm chất nào?',
    options: ['Bảo vệ lẽ phải.', 'Tiết kiệm.', 'Tự nhận thức.', 'Tự lập.'],
    correctIndex: 0,
    explanation: 'Bảo vệ lẽ phải đòi hỏi ủng hộ điều đúng và dũng cảm góp ý, ngăn chặn cái sai.',
    reference: 'GDCD 8 · Bài 4',
  },
  {
    id: 'q77',
    grade: 'Lớp 8',
    pillar: 'economy',
    level: 3,
    question: '[GDCD 8] Khi lập kế hoạch chi tiêu cá nhân, bước nào cần làm ngay sau khi xác định tổng số tiền thu nhập?',
    options: [
      'Mua sắm hết những thứ đang giảm giá.',
      'Liệt kê các khoản chi thiết yếu, khoản tiết kiệm và cân đối trong phạm vi số tiền có.',
      'Vay thêm bạn bè để chi cho rộng rãi.',
      'Không cần ghi chép lại.',
    ],
    correctIndex: 1,
    explanation: 'Liệt kê ưu tiên thiết yếu + tiết kiệm và cân đối thu-chi là lõi của lập kế hoạch chi tiêu.',
    reference: 'GDCD 8 · Bài 8',
  },
  {
    id: 'q78',
    grade: 'Lớp 8',
    pillar: 'law',
    level: 4,
    question: '[GDCD 8] Việc làm nào vi phạm quy định về phòng ngừa tai nạn vũ khí, cháy, nổ và các chất độc hại?',
    options: [
      'Tắt van bình gas sau khi nấu ăn.',
      'Đặt mua nguyên liệu trên mạng về tự chế tạo pháo nổ.',
      'Báo công an khi phát hiện vật liệu nghi bom mìn còn sót lại.',
      'Để thuốc diệt côn trùng xa tầm tay trẻ em.',
    ],
    correctIndex: 1,
    explanation: 'Tự chế tạo pháo nổ bị pháp luật nghiêm cấm và gây nguy hiểm trực tiếp đến tính mạng.',
    reference: 'GDCD 8 · Bài 9',
  },
  {
    id: 'q79',
    grade: 'Lớp 8',
    pillar: 'law',
    level: 4,
    question: '[GDCD 8] Theo Bộ luật Lao động, người sử dụng lao động KHÔNG được phép làm điều nào sau đây với lao động dưới 15 tuổi?',
    options: [
      'Tạo điều kiện để các em hoàn thành chương trình học tập.',
      'Thuê các em làm việc nặng nhọc, độc hại, nguy hiểm hoặc quá giờ quy định.',
      'Giao việc nhẹ phù hợp thể lực và có sự đồng ý của cha mẹ.',
      'Trả công đúng thỏa thuận minh bạch.',
    ],
    correctIndex: 1,
    explanation: 'Pháp luật cấm tuyệt đối việc sử dụng trẻ em làm công việc nặng nhọc, độc hại, nguy hiểm.',
    reference: 'GDCD 8 · Bài 10',
  },
  {
    id: 'q80',
    grade: 'Lớp 8',
    pillar: 'law',
    level: 2,
    question: '[GDCD 8] Hành vi ngăn cản thành viên trong gia đình không cho giao tiếp với bạn bè, lăng mạ xúc phạm danh dự thuộc dạng bạo lực gia đình nào?',
    options: [
      'Bạo lực tinh thần.',
      'Bạo lực kinh tế.',
      'Biện pháp giáo dục bình thường.',
      'Quyền quản lý gia đình hợp pháp.',
    ],
    correctIndex: 0,
    explanation: 'Lăng mạ, cô lập, kiểm soát gây tổn thương tâm lý là bạo lực tinh thần trong gia đình.',
    reference: 'GDCD 8 · Bài 7',
  },
  {
    id: 'q81',
    grade: 'Lớp 8',
    pillar: 'ethics',
    level: 5,
    question: '[GDCD 8] Mục tiêu cá nhân chỉ thực sự phát huy tác dụng khi gắn liền với yếu tố nào sau đây?',
    options: [
      'Chỉ cần viết thật hay rồi để đó.',
      'Kế hoạch hành động cụ thể theo từng mốc thời gian và sự kiên trì thực hiện.',
      'Đặt mục tiêu thật viển vông không cần khả thi.',
      'Phụ thuộc hoàn toàn vào may mắn.',
    ],
    correctIndex: 1,
    explanation: 'Mục tiêu rõ ràng kết hợp kế hoạch từng bước và tính kỷ luật giúp biến ước mơ thành hiện thực.',
    reference: 'GDCD 8 · Bài 6',
  },

  // --- LỚP 9 (8 câu) ---
  {
    id: 'q82',
    grade: 'Lớp 9',
    pillar: 'ethics',
    level: 1,
    question: '[GDCD 9] Cái đích cao đẹp mà con người hướng tới để cống hiến cho bản thân, gia đình và xã hội được gọi là gì?',
    options: ['Lí tưởng sống.', 'Sở thích nhất thời.', 'Thói quen sinh hoạt.', 'Kế hoạch chi tiêu.'],
    correctIndex: 0,
    explanation: 'Lí tưởng sống là mục đích sống cao đẹp định hướng hành động và cống hiến của con người.',
    reference: 'GDCD 9 · Bài 1',
  },
  {
    id: 'q83',
    grade: 'Lớp 9',
    pillar: 'ethics',
    level: 2,
    question: '[GDCD 9] Nhận định nào đúng nhất về đức tính "Khoan dung"?',
    options: [
      'Khoan dung là bỏ qua mọi lỗi lầm kể cả khi bạn cố tình tái phạm nhiều lần.',
      'Khoan dung là rộng lòng tha thứ khi người khác hối hận sửa sai, giúp họ tiến bộ.',
      'Khoan dung là không bao giờ góp ý cho ai.',
      'Khoan dung đồng nghĩa với yếu đuối.',
    ],
    correctIndex: 1,
    explanation: 'Khoan dung vừa tha thứ đúng mực vừa khuyến khích người mắc lỗi sửa chữa tiến bộ.',
    reference: 'GDCD 9 · Bài 2',
  },
  {
    id: 'q84',
    grade: 'Lớp 9',
    pillar: 'ethics',
    level: 3,
    question: '[GDCD 9] Khi chấm điểm thi đua lớp, việc đánh giá đúng thực tế công sức từng tổ mà không thiên vị bạn thân thể hiện phẩm chất nào?',
    options: ['Khách quan và công bằng.', 'Tiết kiệm.', 'Thích ứng thay đổi.', 'Tiêu dùng thông minh.'],
    correctIndex: 0,
    explanation: 'Khách quan nhìn đúng sự thật và công bằng trong đối xử tạo niềm tin cho tập thể.',
    reference: 'GDCD 9 · Bài 4',
  },
  {
    id: 'q85',
    grade: 'Lớp 9',
    pillar: 'economy',
    level: 3,
    question: '[GDCD 9] Thói quen nào chứng tỏ bạn là người "Tiêu dùng thông minh" khi mua hàng trực tuyến?',
    options: [
      'Mua ngay bất kỳ sản phẩm nào có quảng cáo giảm 90%.',
      'So sánh chất lượng, kiểm tra nguồn gốc, đánh giá thực tế và cân nhắc đúng nhu cầu tài chính.',
      'Đặt hàng rồi từ chối nhận không lý do.',
      'Chia sẻ mã OTP cho nhân viên giao hàng.',
    ],
    correctIndex: 1,
    explanation: 'Kiểm chứng chất lượng, nguồn gốc và mua đúng nhu cầu là cốt lõi của tiêu dùng thông minh.',
    reference: 'GDCD 9 · Bài 8',
  },
  {
    id: 'q86',
    grade: 'Lớp 9',
    pillar: 'law',
    level: 4,
    question: '[GDCD 9] Hành vi làm mất tài sản công hoặc không trả nợ đúng hạn hợp đồng vay mượn thuộc loại vi phạm pháp luật nào?',
    options: [
      'Vi phạm dân sự.',
      'Vi phạm hình sự đặc biệt nghiêm trọng.',
      'Vi phạm kỷ luật nhà trường.',
      'Không vi phạm gì.',
    ],
    correctIndex: 0,
    explanation: 'Xâm hại quan hệ tài sản và hợp đồng dân sự thuộc nhóm vi phạm pháp luật dân sự.',
    reference: 'GDCD 9 · Bài 9',
  },
  {
    id: 'q87',
    grade: 'Lớp 9',
    pillar: 'law',
    level: 4,
    question: '[GDCD 9] Công dân thực hiện quyền tự do kinh doanh đúng pháp luật khi nào?',
    options: [
      'Kinh doanh mặt hàng gì cũng được miễn có lãi cao.',
      'Đăng ký kinh doanh hợp pháp, không buôn bán hàng giả/hàng cấm và nộp thuế đầy đủ.',
      'Trốn kê khai doanh thu để giảm tiền thuế.',
      'Bán thực phẩm quá hạn sử dụng.',
    ],
    correctIndex: 1,
    explanation: 'Tự do kinh doanh phải đi đôi với tuân thủ đăng ký pháp lý, chất lượng hàng hóa và nghĩa vụ nộp thuế.',
    reference: 'GDCD 9 · Bài 10',
  },
  {
    id: 'q88',
    grade: 'Lớp 9',
    pillar: 'ethics',
    level: 5,
    question: '[GDCD 9] Theo ma trận quản lí thời gian hiệu quả, em nên dành sự tập trung cao nhất cho nhóm việc nào để không bị "nước đến chân mới nhảy"?',
    options: [
      'Nhóm việc quan trọng và lên kế hoạch làm sớm (tránh để thành khẩn cấp).',
      'Nhóm việc không quan trọng nhưng dễ làm.',
      'Lướt mạng xã hội chờ cảm hứng.',
      'Chỉ làm việc khẩn cấp do người khác nhắc.',
    ],
    correctIndex: 0,
    explanation: 'Chủ động giải quyết việc quan trọng theo kế hoạch trước khi gấp gáp giúp làm chủ thời gian hiệu quả nhất.',
    reference: 'GDCD 9 · Bài 6',
  },
  {
    id: 'q89',
    grade: 'Lớp 9',
    pillar: 'law',
    level: 5,
    question: '[GDCD 9] Khi đối diện sự thay đổi bất ngờ (chuyển trường, thay đổi phương pháp thi cử), người có kỹ năng thích ứng tốt sẽ làm gì?',
    options: [
      'Hoảng loạn trách móc hoàn cảnh.',
      'Bình tĩnh đánh giá tình hình, học hỏi kỹ năng mới và tìm giải pháp phù hợp.',
      'Giữ nguyên cách làm cũ bất chấp kết quả.',
      'Bỏ cuộc ngay khi gặp khó khăn đầu tiên.',
    ],
    correctIndex: 1,
    explanation: 'Bình tĩnh, linh hoạt điều chỉnh bản thân giúp biến thách thức thành cơ hội phát triển.',
    reference: 'GDCD 9 · Bài 7',
  },
];

export const ALL_QUIZ_QUESTIONS: QuizQuestion[] = [...QUIZ_QUESTIONS, ...QUIZ_QUESTIONS_789];

export const CIVIC_SCENARIOS_789: CivicScenario[] = [
  {
    id: 'sc-g7-cyber-bully',
    title: 'Nhóm chat chế ảnh bạn cùng lớp',
    grade: 'GDCD 7 · Bài 7',
    pillar: 'digital',
    duration: '3 phút',
    context:
      'Một nhóm bạn lập kênh chat riêng cắt ghép ảnh trêu chọc ngoại hình bạn Hải khiến bạn Hải buồn bã và xin nghỉ học mấy hôm.',
    dilemma: 'Là thành viên vô tình được mời vào nhóm chat này, em chọn cách xử lý nào?',
    choices: [
      {
        id: 'c1',
        label: 'Lưu lại ảnh chụp màn hình làm bằng chứng, khuyên các bạn dừng ngay việc xúc phạm bạn Hải và báo cô giáo chủ nhiệm hỗ trợ.',
        outcome: 'optimal',
        outcomeText: 'Chuẩn mực & Nhân ái',
        points: 30,
        feedback: 'Em đã ngăn chặn kịp thời bạo lực học đường trên mạng và bảo vệ danh dự cho bạn Hải.',
        legalBasis: 'GDCD 7 · Phòng, chống bạo lực học đường & Luật An ninh mạng',
      },
      {
        id: 'c2',
        label: 'Âm thầm thoát nhóm không nói gì với ai.',
        outcome: 'partial',
        outcomeText: 'Chưa trọn vẹn trách nhiệm',
        points: 12,
        feedback: 'Không tham gia là tốt, nhưng báo với thầy cô mới giúp chấm dứt tình trạng bạn Hải bị bắt nạt.',
        legalBasis: 'Trách nhiệm bảo vệ bạn bè trước bạo lực học đường',
      },
      {
        id: 'c3',
        label: 'Gửi thêm bình luận trêu cho vui.',
        outcome: 'unsuitable',
        outcomeText: 'Vi phạm đạo đức & pháp luật',
        points: 0,
        feedback: 'Hùa theo trêu chọc xúc phạm nhân phẩm người khác là hành vi bạo lực mạng bị nghiêm cấm.',
        legalBasis: 'Luật Trẻ em 2016 & Quy tắc ứng xử trên không gian mạng',
      },
    ],
  },
  {
    id: 'sc-g8-justice',
    title: 'Bảo vệ lẽ phải trong cuộc thi nhóm',
    grade: 'GDCD 8 · Bài 4',
    pillar: 'ethics',
    duration: '3 phút',
    context:
      'Đội của em giành giải Nhất cuộc thi Sáng tạo Xanh, nhưng em phát hiện mô hình chính của đội lại sao chép ý tưởng nguyên bản của nhóm bạn lớp khác chưa xin phép.',
    dilemma: 'Em sẽ hành xử thế nào để bảo vệ lẽ phải và giữ lòng tự trọng?',
    choices: [
      {
        id: 'c1',
        label: 'Trao đổi thẳng thắn với cả nhóm và ban tổ chức để minh bạch nguồn ý tưởng hoặc nhường lại giải thưởng xứng đáng.',
        outcome: 'optimal',
        outcomeText: 'Chính trực & Bảo vệ lẽ phải',
        points: 35,
        feedback: 'Trung thực và dũng cảm bảo vệ công bằng giúp giữ gìn giá trị thực chất của cuộc thi.',
        legalBasis: 'GDCD 8 · Bảo vệ lẽ phải & Quyền sở hữu trí tuệ',
      },
      {
        id: 'c2',
        label: 'Im lặng nhận giải rồi sau đó tự xin lỗi riêng nhóm kia.',
        outcome: 'partial',
        outcomeText: 'Thiếu công bằng',
        points: 10,
        feedback: 'Xin lỗi riêng không khắc phục được sự thiếu công bằng của kết quả cuộc thi.',
        legalBasis: 'Nguyên tắc công khai, trung thực trong thi đua',
      },
      {
        id: 'c3',
        label: 'Chối bỏ hết và nói do trùng hợp ngẫu nhiên.',
        outcome: 'unsuitable',
        outcomeText: 'Chưa trung thực',
        points: 0,
        feedback: 'Gian lận và bao biện làm mất uy tín bản thân và tập thể.',
        legalBasis: 'Chuẩn mực trung thực & Bảo vệ lẽ phải',
      },
    ],
  },
  {
    id: 'sc-g9-smart-tax',
    title: 'Lấy hóa đơn & Tiêu dùng thông minh',
    grade: 'GDCD 9 · Bài 8 & 10',
    pillar: 'law',
    duration: '3 phút',
    context:
      'Khi cùng bố đi mua máy tính học tập ở cửa hàng, nhân viên gợi ý: "Nếu không lấy hóa đơn đỏ thì giảm ngay 300.000đ tiền thuế".',
    dilemma: 'Em sẽ góp ý với bố như thế nào cho đúng pháp luật và bảo vệ quyền lợi người tiêu dùng?',
    choices: [
      {
        id: 'c1',
        label: 'Đề nghị bố lấy đầy đủ hóa đơn hợp lệ để đảm bảo nguồn gốc bảo hành chính hãng và góp phần giúp cửa hàng thực hiện đúng nghĩa vụ thuế.',
        outcome: 'optimal',
        outcomeText: 'Công dân hiểu luật & thông minh',
        points: 35,
        feedback: 'Lấy hóa đơn vừa bảo vệ quyền lợi bảo hành/đổi trả vừa ngăn chặn hành vi trốn thuế.',
        legalBasis: 'GDCD 9 · Tiêu dùng thông minh & Nghĩa vụ nộp thuế',
      },
      {
        id: 'c2',
        label: 'Đồng ý không lấy hóa đơn để tiết kiệm 300.000đ.',
        outcome: 'unsuitable',
        outcomeText: 'Tiếp tay trốn thuế & rủi ro bảo hành',
        points: 0,
        feedback: 'Không có hóa đơn sẽ mất chứng cứ pháp lý khi máy lỗi và vô tình tiếp tay thất thu thuế nhà nước.',
        legalBasis: 'Luật Quản lý thuế & Luật Bảo vệ quyền lợi người tiêu dùng',
      },
    ],
  },
];

export const ALL_CIVIC_SCENARIOS: CivicScenario[] = [
  ...CIVIC_SCENARIOS,
  ...CIVIC_SCENARIOS_789,
];

export const FLASHCARDS_GRADES_789: FlashcardItem[] = [
  // LỚP 7
  {
    id: 'fc-7-1',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 1',
    front: 'Truyền thống quê hương là gì và học sinh lớp 7 cần làm gì để giữ gìn?',
    back: 'Là những giá trị tốt đẹp về văn hóa, lịch sử, nghề truyền thống, tinh thần yêu nước của địa phương qua nhiều thế hệ.',
    example: 'Tìm hiểu di tích lịch sử địa phương, giữ vệ sinh khu di tích và giới thiệu nét đẹp quê mình.',
  },
  {
    id: 'fc-7-2',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 2',
    front: 'Phân biệt nhanh giữa Quan tâm, cảm thông và Chia sẻ?',
    back: 'Cảm thông là đặt mình vào vị trí người khác để thấu hiểu; chia sẻ là hành động cụ thể san sẻ giúp họ vượt khó.',
    example: 'Lắng nghe khi bạn buồn (cảm thông) và chép bài, ôn bài giúp bạn khi bạn nghỉ ốm (chia sẻ).',
  },
  {
    id: 'fc-7-3',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 3',
    front: 'Biểu hiện cốt lõi của Học tập tự giác, tích cực?',
    back: 'Chủ động học tập không cần nhắc nhở, tự tìm tòi mở rộng kiến thức và khắc phục thói quen học đối phó.',
    example: 'Lập kế hoạch tự học mỗi tối và mạnh dạn hỏi thầy cô khi chưa hiểu bài.',
  },
  {
    id: 'fc-7-4',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 4',
    front: 'Vì sao phải Giữ chữ tín trong học tập và cuộc sống?',
    back: 'Giữ chữ tín giúp tạo dựng niềm tin, sự tôn trọng từ bạn bè, thầy cô và giúp hợp tác bền vững.',
    example: 'Đã hẹn nộp phần bài nhóm đúng hạn thì quyết tâm hoàn thành chuẩn xác đúng giờ.',
  },
  {
    id: 'fc-7-5',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 5',
    front: '3 việc nên làm để Bảo tồn di sản văn hóa của địa phương?',
    back: 'Tuân thủ nội quy tham quan, không viết vẽ bậy hay làm hư hại hiện vật, và tuyên truyền bảo vệ di sản.',
    example: 'Không chạm tay vào hiện vật bảo tàng và bỏ rác đúng nơi quy định tại khu di tích.',
  },
  {
    id: 'fc-7-6',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 6 & 7',
    front: 'Nhận diện và ứng phó với Bạo lực học đường?',
    back: 'Bao gồm bạo lực thể chất, tinh thần và trên không gian mạng; cần giữ bình tĩnh, tìm người lớn giúp và không cổ vũ quay clip.',
    example: 'Báo ngay cho giáo viên chủ nhiệm, cha mẹ hoặc gọi Tổng đài 111 khi thấy bạn bị bắt nạt.',
  },
  {
    id: 'fc-7-7',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 8',
    front: 'Nguyên tắc Quản lí tiền hiệu quả đối với học sinh lớp 7?',
    back: 'Phân biệt rõ nhu cầu thiết yếu với mong muốn nhất thời, ghi chép thu chi và lập quỹ tiết kiệm dự phòng.',
    example: 'Để dành một phần tiền lì xì hoặc tiền tiêu vặt cho mục tiêu mua sách và giúp đỡ bạn khó khăn.',
  },
  {
    id: 'fc-7-8',
    gradeLevel: 7,
    category: 'Lớp 7 · Bài 9 & 10',
    front: 'Trách nhiệm công dân trong phòng, chống tệ nạn xã hội ở tuổi vị thành niên?',
    back: 'Nói không với thuốc lá điện tử, chất gây nghiện, cờ bạc; sống lành mạnh và báo tin cho người lớn khi phát hiện hành vi lôi kéo.',
    example: 'Từ chối dứt khoát khi bị rủ thử thuốc lá điện tử trước cổng trường.',
  },
  // LỚP 8
  {
    id: 'fc-8-1',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 1',
    front: 'Tự hào về truyền thống dân tộc Việt Nam thể hiện qua điều gì?',
    back: 'Yêu nước, đoàn kết, hiếu học, tôn sư trọng đạo, cần cù sáng tạo và giữ gìn bản sắc văn hóa dân tộc.',
    example: 'Tích cực tìm hiểu lịch sử dựng nước, giữ nước và phấn đấu học tốt góp sức xây dựng quê hương.',
  },
  {
    id: 'fc-8-2',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 2',
    front: 'Tôn trọng sự đa dạng của các dân tộc có ý nghĩa gì?',
    back: 'Thúc đẩy bình đẳng, đoàn kết, học hỏi nét đẹp văn hóa vùng miền và bài trừ thái độ kì thị, phân biệt đối xử.',
    example: 'Trân trọng trang phục, tiếng nói và phong tục tốt đẹp của các bạn dân tộc thiểu số trong trường.',
  },
  {
    id: 'fc-8-3',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 3',
    front: 'Thế nào là Lao động cần cù, sáng tạo?',
    back: 'Cần cù là chăm chỉ đều đặn; sáng tạo là tìm ra cách làm mới hiệu quả, tiết kiệm thời gian và nâng cao chất lượng.',
    example: 'Tự chế tạo mô hình tái chế hữu ích và cải tiến cách ghi nhớ bài học bằng sơ đồ tư duy.',
  },
  {
    id: 'fc-8-4',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 4',
    front: 'Bảo vệ lẽ phải đòi hỏi phẩm chất nào ở học sinh lớp 8?',
    back: 'Khách quan, công bằng, dũng cảm bảo vệ cái đúng và phê phán cái sai dựa trên sự thật và chuẩn mực đạo đức, pháp luật.',
    example: 'Dũng cảm xác nhận sự thật khi thấy bạn bị đổ lỗi oan hoặc phát hiện gian lận trong thi đua.',
  },
  {
    id: 'fc-8-5',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 5',
    front: '4 bước Bảo vệ môi trường và tài nguyên thiên nhiên thiết thực?',
    back: 'Giảm rác nhựa (Reduce), Tái sử dụng (Reuse), Tái chế (Recycle) và sử dụng tiết kiệm điện, nước sạch.',
    example: 'Thu gom pin cũ đúng điểm xử lý và mang bình nước cá nhân thay chai nhựa dùng một lần.',
  },
  {
    id: 'fc-8-6',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 6 & 7',
    front: 'Quy tắc phòng ngừa tai nạn vũ khí, cháy nổ và chất độc hại?',
    back: 'Tuyệt đối không tàng trữ, tự chế pháo nổ hay hóa chất nguy hiểm; tuân thủ biển báo và báo ngay cơ quan chức năng (114) khi có sự cố.',
    example: 'Không học theo video tự chế pháo trên mạng và nhắc người xung quanh phòng cháy an toàn.',
  },
  {
    id: 'fc-8-7',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 8',
    front: 'Lập kế hoạch chi tiêu gồm những nguyên tắc cơ bản nào?',
    back: 'Xác định mục tiêu tài chính, liệt kê nguồn thu – khoản chi, ưu tiên chi thiết yếu và luôn có khoản dự phòng.',
    example: 'Không vay nợ bạn bè hoặc chi tiêu bốc đồng vượt quá số tiền cho phép trong tuần.',
  },
  {
    id: 'fc-8-8',
    gradeLevel: 8,
    category: 'Lớp 8 · Bài 9 & 10',
    front: 'Phòng, chống bạo lực gia đình và Quyền lao động của người chưa thành niên?',
    back: 'Mọi thành viên gia đình có quyền được tôn trọng, bảo vệ; nghiêm cấm sử dụng lao động trẻ em làm công việc nặng nhọc, độc hại.',
    example: 'Khi biết trường hợp bạo lực gia đình hoặc ép trẻ em bỏ học lao động nặng, cần báo cho 111 hoặc UBND xã/phường.',
  },
  // LỚP 9
  {
    id: 'fc-9-1',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 1',
    front: 'Sống có lí tưởng giúp thanh thiếu niên lớp 9 đạt điều gì?',
    back: 'Có mục tiêu sống cao đẹp, biết gắn ước mơ cá nhân với cống hiến cho gia đình, cộng đồng và Tổ quốc.',
    example: 'Chủ động học tập, rèn luyện kỹ năng số và tham gia hoạt động tình nguyện vì cộng đồng.',
  },
  {
    id: 'fc-9-2',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 2',
    front: 'Thế nào là Khoan dung trong ứng xử học đường và xã hội?',
    back: 'Rộng lòng tha thứ cho người khác khi họ biết hối cải, biết tôn trọng sự khác biệt và không cố chấp định kiến.',
    example: 'Góp ý chân thành giúp bạn nhận ra lỗi sai và tạo cơ hội để bạn sửa chữa, hòa nhập.',
  },
  {
    id: 'fc-9-3',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 3',
    front: 'Tích cực tham gia hoạt động cộng đồng mang lại giá trị gì?',
    back: 'Gắn kết con người, phát triển kỹ năng hợp tác và lan tỏa lối sống nhân ái, trách nhiệm xã hội.',
    example: 'Tham gia Chiến dịch Hoa Phượng Đỏ, dọn vệ sinh tuyến đường xanh hoặc quyên góp sách cho vùng khó khăn.',
  },
  {
    id: 'fc-9-4',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 4 & 5',
    front: 'Khách quan, công bằng và Bảo vệ hòa bình trong thời đại hội nhập?',
    back: 'Đánh giá sự việc đúng bản chất không thiên vị; giải quyết bất đồng bằng đối thoại hòa bình, tôn trọng độc lập chủ quyền.',
    example: 'Chấm điểm thi đua lớp công tâm theo tiêu chí chung và giao lưu văn minh với bạn bè quốc tế.',
  },
  {
    id: 'fc-9-5',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 6 & 7',
    front: 'Quản lí thời gian hiệu quả và Thích ứng với thay đổi?',
    back: 'Phân loại việc theo mức độ khẩn cấp – quan trọng; giữ bình tĩnh, học kỹ năng mới để chủ động vượt qua biến động.',
    example: 'Lập thời gian biểu ôn thi vào lớp 10 khoa học, cân bằng giữa học tập và nghỉ ngơi.',
  },
  {
    id: 'fc-9-6',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 8',
    front: '3 tiêu chí của Người tiêu dùng thông minh?',
    back: 'Kiểm tra nguồn gốc/hạn dùng, so sánh giá trị thực với nhu cầu, và lấy hóa đơn hợp lệ để bảo vệ quyền lợi.',
    example: 'Không mua hàng trôi nổi theo quảng cáo thổi phồng; giữ hóa đơn điện tử khi mua thiết bị học tập.',
  },
  {
    id: 'fc-9-7',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 9',
    front: '4 loại Vi phạm pháp luật và Trách nhiệm pháp lí tương ứng?',
    back: 'Hình sự · Hành chính · Dân sự · Kỷ luật — mỗi hành vi vi phạm có lỗi đều phải chịu chế tài tương ứng.',
    example: 'Chưa đủ tuổi lái xe máy trên 50cc là vi phạm hành chính; gây thiệt hại tài sản là trách nhiệm dân sự.',
  },
  {
    id: 'fc-9-8',
    gradeLevel: 9,
    category: 'Lớp 9 · Bài 10',
    front: 'Quyền tự do kinh doanh đi kèm nghĩa vụ nào của công dân?',
    back: 'Kinh doanh đúng ngành nghề pháp luật cho phép, bảo vệ quyền lợi người tiêu dùng và kê khai, nộp thuế đầy đủ.',
    example: 'Thuế là nguồn thu chủ yếu cho ngân sách xây dựng trường học, bệnh viện và công trình công cộng.',
  },
];

export const ALL_FLASHCARDS_GDCD: FlashcardItem[] = [
  ...FLASHCARDS_GDCD.map((c) => ({ ...c, gradeLevel: (c.gradeLevel ?? 6) as GradeLevel })),
  ...FLASHCARDS_GRADES_789,
];

export function matchesGradeText(text: string, grade: GradeLevel): boolean {
  if (grade === 6) {
    return (
      text.includes('Lớp 6') ||
      text.includes('GDCD 6') ||
      text === 'Học kì I' ||
      text === 'Học kì II' ||
      text === 'Kỹ năng & Luật'
    );
  }
  return text.includes(`Lớp ${grade}`) || text.includes(`GDCD ${grade}`);
}
