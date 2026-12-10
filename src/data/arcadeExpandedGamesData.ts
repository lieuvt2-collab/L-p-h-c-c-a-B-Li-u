import { GradeLevel } from './gdcdData';

export type BonusArcadeCategory = 'reflex' | 'law' | 'ethics';

export type BonusMechanic =
  | 'true-false'
  | 'bucket-sort'
  | 'pair-match'
  | 'sequence'
  | 'scenario-sprint';

export type BonusArtTheme =
  | 'heritage'
  | 'shield'
  | 'heart'
  | 'scale'
  | 'wallet'
  | 'clock'
  | 'leaf'
  | 'flame'
  | 'globe'
  | 'star';

export interface TrueFalseRound {
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface BucketSortItem {
  id: string;
  label: string;
  bucketIndex: number;
  explanation: string;
}

export interface BonusPairItem {
  id: string;
  left: string;
  right: string;
}

export interface ScenarioSprintItem {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BonusArcadeGameDef {
  id: string;
  number: string;
  title: string;
  category: BonusArcadeCategory;
  gradeTag: GradeLevel;
  mechanic: BonusMechanic;
  artTheme: BonusArtTheme;
  rewardCrystals: number;
  rewardScore: number;
  description: string;
  trueFalseRounds?: TrueFalseRound[];
  bucketLabels?: string[];
  bucketItems?: BucketSortItem[];
  pairItems?: BonusPairItem[];
  sequenceTitle?: string;
  sequenceSteps?: string[];
  sequenceExplanation?: string;
  sprintQuestions?: ScenarioSprintItem[];
}

export const EXPANDED_ARCADE_GAMES: BonusArcadeGameDef[] = [
  // ===================== 10 TRÒ CHƠI LỚP 6 & NỀN TẢNG (11–20) =====================
  {
    id: 'bonus-11',
    number: '11',
    title: 'Di sản Gia đình & Dòng họ',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'true-false',
    artTheme: 'heritage',
    rewardCrystals: 8,
    rewardScore: 25,
    description: 'Phân biệt nhanh việc nên làm và không nên làm để giữ gìn truyền thống gia đình.',
    trueFalseRounds: [
      {
        statement: 'Tìm hiểu gia phả, nghề truyền thống của gia đình là biểu hiện tự hào truyền thống.',
        isTrue: true,
        explanation: 'Chính xác! Hiểu rõ cội nguồn giúp chúng ta trân trọng công lao tổ tiên.',
      },
      {
        statement: 'Xấu hổ khi bố mẹ làm nghề lao động chân tay giản dị.',
        isTrue: false,
        explanation: 'Mọi nghề nghiệp lương thiện đều đáng quý và đáng tự hào.',
      },
      {
        statement: 'Giữ gìn nếp nhà lễ phép, kính trên nhường dưới trong sinh hoạt hằng ngày.',
        isTrue: true,
        explanation: 'Lễ phép và hiếu thảo là nền tảng truyền thống tốt đẹp của gia đình Việt.',
      },
      {
        statement: 'Coi nhẹ ngày giỗ tổ tiên vì cho rằng lỗi thời.',
        isTrue: false,
        explanation: 'Uống nước nhớ nguồn là truyền thống văn hóa quý báu cần gìn giữ.',
      },
      {
        statement: 'Nỗ lực học tập để tiếp nối truyền thống hiếu học của gia đình.',
        isTrue: true,
        explanation: 'Học tập tốt là cách thiết thực nhất để phát huy truyền thống gia đình.',
      },
    ],
  },
  {
    id: 'bonus-12',
    number: '12',
    title: 'Vòng tay Yêu thương',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'bucket-sort',
    artTheme: 'heart',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân loại hành vi thể hiện lòng yêu thương con người và hành vi vô cảm.',
    bucketLabels: ['Yêu thương, sẻ chia', 'Thiếu quan tâm, vô cảm'],
    bucketItems: [
      {
        id: 'b12-1',
        label: 'Quyên góp sách vở tặng bạn vùng lũ',
        bucketIndex: 0,
        explanation: 'Tương thân tương ái giúp đỡ bạn gặp hoạn nạn là biểu hiện yêu thương.',
      },
      {
        id: 'b12-2',
        label: 'Chế giễu bạn khi bạn vấp ngã giữa sân',
        bucketIndex: 1,
        explanation: 'Cười nhạo người gặp nạn là vô cảm, thiếu tôn trọng bạn bè.',
      },
      {
        id: 'b12-3',
        label: 'Dẫn cụ già qua đường an toàn',
        bucketIndex: 0,
        explanation: 'Hành động nhỏ nhưng lan tỏa tình người ấm áp trong cộng đồng.',
      },
      {
        id: 'b12-4',
        label: 'Giảng lại bài cho bạn nghỉ ốm hôm qua',
        bucketIndex: 0,
        explanation: 'Giúp bạn bắt kịp bài vở là sẻ chia chân thành.',
      },
      {
        id: 'b12-5',
        label: 'Phớt lờ khi thấy em nhỏ bị lạc khóc',
        bucketIndex: 1,
        explanation: 'Khi thấy trẻ nhỏ gặp nguy cơ lạc đường, cần hỗ trợ tìm người lớn/bảo vệ.',
      },
      {
        id: 'b12-6',
        label: 'Lan truyền ảnh dìm hàng bạn lên nhóm lớp',
        bucketIndex: 1,
        explanation: 'Xúc phạm danh dự người khác trái với lòng nhân ái.',
      },
    ],
  },
  {
    id: 'bonus-13',
    number: '13',
    title: 'Đường đua Siêng năng & Kiên trì',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'pair-match',
    artTheme: 'star',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Ghép 4 thói quen rèn luyện bên trái với kết quả tích cực bên phải.',
    pairItems: [
      { id: 'p13-1', left: 'Đọc 15 trang sách mỗi tối', right: 'Mở rộng vốn từ và kiến thức bền vững' },
      { id: 'p13-2', left: 'Làm lại bài toán khó 3 lần', right: 'Rèn ý chí kiên trì vượt thử thách' },
      { id: 'p13-3', left: 'Tự giác trực nhật đúng lịch', right: 'Hình thành tinh thần trách nhiệm' },
      { id: 'p13-4', left: 'Ghi từ mới ngoại ngữ hằng ngày', right: 'Ghi nhớ lâu dài nhờ đều đặn' },
    ],
  },
  {
    id: 'bonus-14',
    number: '14',
    title: 'La bàn Trung thực',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'scenario-sprint',
    artTheme: 'scale',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Xử lý nhanh 3 tình huống thử thách lòng tôn trọng sự thật ở trường lớp.',
    sprintQuestions: [
      {
        prompt: 'Bạn thân nhờ em chép hộ bài kiểm tra để không bị điểm kém. Em chọn cách nào?',
        options: [
          'Cho bạn chép vì sợ mất tình bạn',
          'Từ chối thẳng thắn và hẹn bạn tối nay cùng ôn tập',
          'Nhắm mắt làm ngơ để mặc bạn tự nhìn bài',
        ],
        correctIndex: 1,
        explanation: 'Giúp bạn thật sự là giúp bạn tự hiểu bài, không tiếp tay cho gian lận.',
      },
      {
        prompt: 'Em lỡ tay làm vỡ lọ hoa của lớp khi chưa có ai đến. Em nên làm gì?',
        options: [
          'Quét dọn rồi im lặng coi như không biết',
          'Đổ lỗi cho nhóm trực nhật hôm trước',
          'Nhận lỗi với cô giáo và chủ động khắc phục cùng lớp',
        ],
        correctIndex: 2,
        explanation: 'Dũng cảm nhận lỗi và sửa sai là biểu hiện cao đẹp của sự trung thực.',
      },
      {
        prompt: 'Khi thấy tin đồn thất thiệt về một bạn trong lớp, em ứng xử thế nào?',
        options: [
          'Kể tiếp cho nhóm bạn nghe cho vui',
          'Không chia sẻ tin chưa kiểm chứng và nói rõ sự thật bảo vệ bạn',
          'Bình luận trêu chọc dưới bài đăng đó',
        ],
        correctIndex: 1,
        explanation: 'Tôn trọng sự thật đòi hỏi không lan truyền thông tin sai lệch gây tổn thương.',
      },
    ],
  },
  {
    id: 'bonus-15',
    number: '15',
    title: 'Thử thách Tự lập Mỗi ngày',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'bucket-sort',
    artTheme: 'clock',
    rewardCrystals: 8,
    rewardScore: 25,
    description: 'Phân loại việc học sinh tự lập nên tự làm với thói quen ỷ lại vào bố mẹ.',
    bucketLabels: ['Tự lập đáng khen', 'Ỷ lại, dựa dẫm'],
    bucketItems: [
      {
        id: 'b15-1',
        label: 'Tự đặt báo thức dậy sớm đi học',
        bucketIndex: 0,
        explanation: 'Chủ động quản lý giấc ngủ và giờ giấc là bước đầu của tự lập.',
      },
      {
        id: 'b15-2',
        label: 'Để bố mẹ soạn cặp sách hộ mỗi tối',
        bucketIndex: 1,
        explanation: 'Học sinh THCS cần tự kiểm tra thời khóa biểu và chuẩn bị dụng cụ học tập.',
      },
      {
        id: 'b15-3',
        label: 'Tự giặt tất, gấp quần áo gọn gàng',
        bucketIndex: 0,
        explanation: 'Làm việc nhà vừa sức giúp rèn kỹ năng sống tự chủ.',
      },
      {
        id: 'b15-4',
        label: 'Đòi bố mẹ làm giúp bài tập nhóm',
        bucketIndex: 1,
        explanation: 'Làm hộ bài tập làm mất cơ hội rèn tư duy và sự tự tin.',
      },
      {
        id: 'b15-5',
        label: 'Tự lập thời gian biểu ôn thi giữa kỳ',
        bucketIndex: 0,
        explanation: 'Lập kế hoạch và tự thực hiện là biểu hiện tự lập vững vàng.',
      },
      {
        id: 'b15-6',
        label: 'Gặp khó là bỏ cuộc, chờ người khác giải quyết',
        bucketIndex: 1,
        explanation: 'Cần thử tìm cách xử lý trước khi xin hỗ trợ đúng lúc.',
      },
    ],
  },
  {
    id: 'bonus-16',
    number: '16',
    title: 'Gương soi Điểm mạnh Bản thân',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'pair-match',
    artTheme: 'star',
    rewardCrystals: 8,
    rewardScore: 25,
    description: 'Ghép biểu hiện tự nhận thức đúng đắn với giải pháp rèn luyện tương ứng.',
    pairItems: [
      { id: 'p16-1', left: 'Nhận ra mình hay hồi hộp khi thuyết trình', right: 'Tập nói trước gương và nhóm nhỏ mỗi tuần' },
      { id: 'p16-2', left: 'Có năng khiếu vẽ và trình bày đẹp', right: 'Tham gia thiết kế báo tường và sơ đồ tư duy' },
      { id: 'p16-3', left: 'Hay quên lịch nộp bài tập', right: 'Dùng sổ tay ghi chú kiểm tra cuối ngày' },
      { id: 'p16-4', left: 'Lắng nghe góp ý chân thành của bạn', right: 'Hoàn thiện bản thân thay vì tự ái' },
    ],
  },
  {
    id: 'bonus-17',
    number: '17',
    title: '4 Bước Ứng phó Bão Lũ & Sấm Sét',
    category: 'reflex',
    gradeTag: 6,
    mechanic: 'sequence',
    artTheme: 'leaf',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Xếp đúng thứ tự 4 bước an toàn khi trời xuất hiện giông sét, mưa bão lớn.',
    sequenceTitle: 'Quy trình 4 bước giữ an toàn khi gặp giông sét bất ngờ:',
    sequenceSteps: [
      'Nhanh chóng rời khỏi vùng đất trống, bãi biển hoặc gốc cây cao',
      'Tìm nơi trú ẩn kiên cố như tòa nhà có mái che an toàn',
      'Ngắt kết nối các thiết bị điện, tránh sử dụng điện thoại có dây/vật kim loại',
      'Theo dõi thông báo thời tiết chính thống và chờ hết giông mới di chuyển',
    ],
    sequenceExplanation:
      'Không trú dưới cây cao hay gần cột điện vì dễ bị sét đánh và cây đổ gây nguy hiểm.',
  },
  {
    id: 'bonus-18',
    number: '18',
    title: 'Kỹ năng Thoát hiểm Đám cháy',
    category: 'reflex',
    gradeTag: 6,
    mechanic: 'sequence',
    artTheme: 'flame',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Sắp xếp chính xác 4 bước thoát nạn an toàn khi phát hiện khói cháy trong tòa nhà.',
    sequenceTitle: '4 bước chuẩn xử lý khi phát hiện đám cháy có khói:',
    sequenceSteps: [
      'Hô hoán báo động cho mọi người xung quanh và gọi ngay số 114',
      'Dùng khăn ướt che mũi miệng để hạn chế hít phải khói độc',
      'Cúi thấp người hoặc bò sát sàn men theo lối cầu thang bộ thoát nạn',
      'Tuyệt đối không dùng thang máy và tập trung tại điểm an toàn bên ngoài',
    ],
    sequenceExplanation:
      'Khói độc bay lên cao nên cúi thấp + dùng khăn ẩm che đường thở + đi cầu thang bộ là nguyên tắc vàng.',
  },
  {
    id: 'bonus-19',
    number: '19',
    title: 'Kho Báu Tiết kiệm Xanh',
    category: 'ethics',
    gradeTag: 6,
    mechanic: 'true-false',
    artTheme: 'wallet',
    rewardCrystals: 8,
    rewardScore: 25,
    description: 'Kiểm tra nhanh nhận thức đúng/sai về thực hành tiết kiệm điện, nước và tiền bạc.',
    trueFalseRounds: [
      {
        statement: 'Tắt quạt, tắt đèn khi ra khỏi phòng học dù chỉ 10 phút.',
        isTrue: true,
        explanation: 'Tiết kiệm điện vừa giảm chi phí vừa bảo vệ tài nguyên quốc gia.',
      },
      {
        statement: 'Bủn xỉn không đóng góp quỹ giúp bạn nghèo gọi là biết tiết kiệm.',
        isTrue: false,
        explanation: 'Tiết kiệm khác hoàn toàn với keo kiệt; sẻ chia đúng lúc là đức tính đẹp.',
      },
      {
        statement: 'Giữ gìn sách giáo khoa sạch đẹp để năm sau truyền lại cho em lớp dưới.',
        isTrue: true,
        explanation: 'Bảo quản sách vở cẩn thận thể hiện lối sống tiết kiệm, văn minh.',
      },
      {
        statement: 'Xả nước đầy bồn rửa tay rồi để quên vòi chảy suốt giờ ra chơi.',
        isTrue: false,
        explanation: 'Lãng phí nước sạch gây ảnh hưởng trực tiếp tới môi trường.',
      },
      {
        statement: 'Gửi tiền lì xì vào ống tiết kiệm để mua đồ dùng học tập cần thiết.',
        isTrue: true,
        explanation: 'Biết tích lũy có mục đích giúp em tự chủ tài chính cá nhân.',
      },
    ],
  },
  {
    id: 'bonus-20',
    number: '20',
    title: 'Khiên Công dân & Quyền Trẻ em',
    category: 'law',
    gradeTag: 6,
    mechanic: 'pair-match',
    artTheme: 'shield',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Nối 4 nhóm Quyền trẻ em (Luật Trẻ em 2016) với tình huống thực tế.',
    pairItems: [
      { id: 'p20-1', left: 'Quyền được khai sinh & quốc tịch', right: 'Bé chào đời được làm giấy khai sinh kịp thời' },
      { id: 'p20-2', left: 'Quyền được chăm sóc sức khỏe', right: 'Trẻ dưới 6 tuổi được khám chữa bệnh miễn phí' },
      { id: 'p20-3', left: 'Quyền được giáo dục, học tập', right: 'Mọi trẻ em đều được đến trường không bị phân biệt' },
      { id: 'p20-4', left: 'Quyền được bảo vệ, không bị bạo lực', right: 'Gọi 111 khi phát hiện trẻ bị xâm hại, bóc lột' },
    ],
  },

  // ===================== 10 TRÒ CHƠI LỚP 7 & ĐẠO ĐỨC - DI SẢN (21–30) =====================
  {
    id: 'bonus-21',
    number: '21',
    title: 'Dấu ấn Quê hương Việt Nam',
    category: 'ethics',
    gradeTag: 7,
    mechanic: 'true-false',
    artTheme: 'heritage',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Thử thách nhận biết nhanh thái độ đúng đối với truyền thống quê hương.',
    trueFalseRounds: [
      {
        statement: 'Giới thiệu nét đẹp lễ hội, ẩm thực quê mình cho bạn bè phương xa.',
        isTrue: true,
        explanation: 'Tự hào và quảng bá bản sắc quê hương góp phần giữ gìn văn hóa dân tộc.',
      },
      {
        statement: 'Chê bai giọng nói địa phương của các bạn chuyển trường đến.',
        isTrue: false,
        explanation: 'Mỗi vùng miền có nét văn hóa riêng đáng được tôn trọng.',
      },
      {
        statement: 'Tham gia dọn vệ sinh khu tưởng niệm anh hùng liệt sĩ ở địa phương.',
        isTrue: true,
        explanation: 'Việc làm thiết thực thể hiện lòng biết ơn thế hệ đi trước.',
      },
      {
        statement: 'Chỉ cần biết văn hóa nước ngoài, không cần quan tâm lịch sử địa phương.',
        isTrue: false,
        explanation: 'Hội nhập quốc tế cần đi đôi với giữ gìn cội nguồn quê hương.',
      },
      {
        statement: 'Tìm hiểu các làn điệu dân ca, làng nghề truyền thống của tỉnh nhà.',
        isTrue: true,
        explanation: 'Am hiểu văn hóa quê hương giúp thế hệ trẻ tiếp nối bản sắc tốt đẹp.',
      },
    ],
  },
  {
    id: 'bonus-22',
    number: '22',
    title: 'Trạm Đồng cảm & Chia sẻ',
    category: 'ethics',
    gradeTag: 7,
    mechanic: 'scenario-sprint',
    artTheme: 'heart',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Chọn cách lắng nghe, thấu hiểu và động viên tinh tế nhất trong 3 tình huống Lớp 7.',
    sprintQuestions: [
      {
        prompt: 'Bạn cùng bàn buồn bã vì vừa đạt điểm thấp môn Toán dù đã ôn khá kỹ. Em nói gì?',
        options: [
          '"Cậu học thế mà cũng đòi điểm cao à!"',
          '"Tớ hiểu cảm giác của cậu. Tối nay tụi mình rà lại dạng bài bị nhầm nhé!"',
          'Cười đùa chuyển chủ đề khác ngay',
        ],
        correctIndex: 1,
        explanation: 'Cảm thông là đặt mình vào vị trí của bạn để động viên và đồng hành.',
      },
      {
        prompt: 'Bạn mới chuyển từ vùng sâu ra, rụt rè ít nói trong giờ ra chơi.',
        options: [
          'Kéo nhóm ra chơi riêng để bạn tự làm quen',
          'Chủ động bắt chuyện, giới thiệu làm quen với các bạn trong tổ',
          'Đặt biệt danh trêu giọng nói lạ của bạn',
        ],
        correctIndex: 1,
        explanation: 'Sự cởi mở giúp bạn mới nhanh chóng hòa nhập và tự tin hơn.',
      },
      {
        prompt: 'Ông bà ở quê lên thăm nhưng em lại bận chơi điện thoại suốt buổi tối.',
        options: [
          'Tiếp tục chơi game cho hết trận',
          'Cất điện thoại, rót nước mời ông bà và kể chuyện trường lớp',
          'Vào phòng riêng đóng cửa cho yên tĩnh',
        ],
        correctIndex: 1,
        explanation: 'Quan tâm người thân thể hiện bằng thời gian chất lượng và sự lễ phép.',
      },
    ],
  },
  {
    id: 'bonus-23',
    number: '23',
    title: 'Nhịp cầu Tự giác Học tập',
    category: 'ethics',
    gradeTag: 7,
    mechanic: 'bucket-sort',
    artTheme: 'clock',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân loại phương pháp học tập tự giác, tích cực và thói quen học đối phó.',
    bucketLabels: ['Tự giác & Tích cực', 'Thụ động & Đối phó'],
    bucketItems: [
      {
        id: 'b23-1',
        label: 'Đọc trước bài mới và gạch chân câu hỏi thắc mắc',
        bucketIndex: 0,
        explanation: 'Chuẩn bị bài trước giúp nghe giảng sâu và chủ động thảo luận.',
      },
      {
        id: 'b23-2',
        label: 'Gần sát ngày thi mới thức khuya học vẹt',
        bucketIndex: 1,
        explanation: 'Học nhồi nhét dễ gây mệt mỏi và quên nhanh ngay sau khi thi.',
      },
      {
        id: 'b23-3',
        label: 'Chủ động giơ tay phát biểu và hỏi thầy cô chỗ chưa rõ',
        bucketIndex: 0,
        explanation: 'Tích cực tương tác giúp hiểu bản chất vấn đề ngay tại lớp.',
      },
      {
        id: 'b23-4',
        label: 'Chép y nguyên văn mẫu trên mạng nộp bài',
        bucketIndex: 1,
        explanation: 'Chép sẵn làm mất tư duy sáng tạo và vi phạm trung thực học tập.',
      },
      {
        id: 'b23-5',
        label: 'Lập nhóm đôi kiểm tra chéo bài tập cuối tuần',
        bucketIndex: 0,
        explanation: 'Học nhóm lành mạnh giúp phát hiện lỗi sai và tiến bộ cùng nhau.',
      },
      {
        id: 'b23-6',
        label: 'Giấu điểm kém vì sợ bố mẹ nhắc nhở',
        bucketIndex: 1,
        explanation: 'Thẳng thắn nhìn nhận lỗ hổng kiến thức giúp kịp thời bù đắp.',
      },
    ],
  },
  {
    id: 'bonus-24',
    number: '24',
    title: 'Đấu trường Giữ Chữ Tín',
    category: 'ethics',
    gradeTag: 7,
    mechanic: 'true-false',
    artTheme: 'scale',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Kiểm chứng 5 tình huống về lời hứa và trách nhiệm giữ chữ tín.',
    trueFalseRounds: [
      {
        statement: 'Đã hẹn 8 giờ họp nhóm làm dự án thì đến đúng giờ, chuẩn bị đủ phần việc.',
        isTrue: true,
        explanation: 'Đúng hẹn và hoàn thành cam kết là cốt lõi của chữ tín.',
      },
      {
        statement: 'Mượn truyện của bạn làm rách trang bìa nhưng lặng lẽ trả lại không nói gì.',
        isTrue: false,
        explanation: 'Giữ chữ tín khi làm hỏng đồ mượn là báo ngay, xin lỗi và sửa chữa.',
      },
      {
        statement: 'Khi bị ốm đột xuất không thể đi đúng hẹn, nhắn tin báo sớm cho nhóm biết.',
        isTrue: true,
        explanation: 'Chủ động thông báo sớm giúp tập thể xoay xở kịp thời, vẫn giữ uy tín.',
      },
      {
        statement: 'Hứa cho có để bạn vui rồi hôm sau quên luôn không thực hiện.',
        isTrue: false,
        explanation: 'Hứa suông sẽ làm mất dần niềm tin của bạn bè và người xung quanh.',
      },
      {
        statement: 'Chỉ hứa những việc nằm trong khả năng mình thực hiện được.',
        isTrue: true,
        explanation: 'Cân nhắc kỹ trước khi cam kết giúp bảo toàn chữ tín bền vững.',
      },
    ],
  },
  {
    id: 'bonus-25',
    number: '25',
    title: 'Bảo tồn Di sản Văn hóa',
    category: 'law',
    gradeTag: 7,
    mechanic: 'bucket-sort',
    artTheme: 'heritage',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Phân loại 6 di sản tiêu biểu của Việt Nam thành Di sản Vật thể và Phi vật thể.',
    bucketLabels: ['Di sản Văn hóa Vật thể', 'Di sản Văn hóa Phi vật thể'],
    bucketItems: [
      {
        id: 'b25-1',
        label: 'Hoàng thành Thăng Long & Văn Miếu',
        bucketIndex: 0,
        explanation: 'Công trình kiến trúc lịch sử tồn tại hữu hình là Di sản vật thể.',
      },
      {
        id: 'b25-2',
        label: 'Dân ca Quan họ Bắc Ninh',
        bucketIndex: 1,
        explanation: 'Loại hình nghệ thuật trình diễn dân gian là Di sản phi vật thể.',
      },
      {
        id: 'b25-3',
        label: 'Phố cổ Hội An & Cố đô Huế',
        bucketIndex: 0,
        explanation: 'Quần thể kiến trúc cổ kính là Di sản văn hóa vật thể.',
      },
      {
        id: 'b25-4',
        label: 'Không gian văn hóa Cồng chiêng Tây Nguyên',
        bucketIndex: 1,
        explanation: 'Tập quán nghệ thuật truyền thống là Di sản phi vật thể UNESCO.',
      },
      {
        id: 'b25-5',
        label: 'Thánh địa Mỹ Sơn',
        bucketIndex: 0,
        explanation: 'Di tích đền tháp Chăm cổ là Di sản văn hóa vật thể.',
      },
      {
        id: 'b25-6',
        label: 'Nhã nhạc Cung đình Huế',
        bucketIndex: 1,
        explanation: 'Âm nhạc truyền thống bác học là Di sản văn hóa phi vật thể.',
      },
    ],
  },
  {
    id: 'bonus-26',
    number: '26',
    title: 'Xả hơi Tâm lý & Căng thẳng',
    category: 'reflex',
    gradeTag: 7,
    mechanic: 'sequence',
    artTheme: 'leaf',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Xếp 4 bước giải tỏa căng thẳng lành mạnh trước kỳ kiểm tra quan trọng.',
    sequenceTitle: '4 bước cân bằng cảm xúc khi thấy quá áp lực học tập:',
    sequenceSteps: [
      'Tạm dừng 5 phút, hít thở sâu đều đặn để hạ nhịp tim căng thẳng',
      'Xác định rõ nguyên nhân khiến mình lo lắng (môn nào, việc gì)',
      'Chia nhỏ nhiệm vụ lớn thành các phần 25 phút dễ hoàn thành',
      'Vận động nhẹ, chia sẻ với bố mẹ hoặc thầy cô khi cần hỗ trợ',
    ],
    sequenceExplanation:
      'Điều hòa hơi thở + chia nhỏ việc + chia sẻ kịp thời giúp vượt qua stress hiệu quả.',
  },
  {
    id: 'bonus-27',
    number: '27',
    title: 'Nói Không với Bạo lực Học đường',
    category: 'law',
    gradeTag: 7,
    mechanic: 'sequence',
    artTheme: 'shield',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Sắp xếp 4 bước ứng xử chuẩn mực khi chứng kiến bạn bị đe dọa hoặc bắt nạt.',
    sequenceTitle: 'Quy trình 4 bước ứng phó an toàn khi thấy bạo lực học đường:',
    sequenceSteps: [
      'Giữ bình tĩnh, không quay clip hò reo cổ vũ hay lao vào đánh nhau',
      'Tìm cách tách bạn bị hại khỏi vùng nguy hiểm hoặc rủ thêm bạn hỗ trợ an toàn',
      'Báo ngay cho Giáo viên chủ nhiệm, bảo vệ trường hoặc gọi Tổng đài 111',
      'Động viên tinh thần bạn và bảo vệ bằng chứng (nếu là bắt nạt qua mạng)',
    ],
    sequenceExplanation:
      'Không đứng ngoài thờ ơ và tuyệt đối không phát tán clip bạo lực lên mạng xã hội.',
  },
  {
    id: 'bonus-28',
    number: '28',
    title: 'Quản lý Tiền Thông minh Lớp 7',
    category: 'ethics',
    gradeTag: 7,
    mechanic: 'bucket-sort',
    artTheme: 'wallet',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Chia 6 khoản dùng tiền tiêu vặt vào 3 mục: Chi thiết yếu, Tiết kiệm, Chia sẻ.',
    bucketLabels: ['Chi thiết yếu', 'Tiết kiệm dự phòng', 'Chia sẻ cộng đồng'],
    bucketItems: [
      {
        id: 'b28-1',
        label: 'Mua bút viết và vở ghi chép đầu học kỳ',
        bucketIndex: 0,
        explanation: 'Đồ dùng học tập là nhu cầu thiết yếu phục vụ việc học.',
      },
      {
        id: 'b28-2',
        label: 'Cất riêng 20% tiền thưởng vào heo đất',
        bucketIndex: 1,
        explanation: 'Dành khoản dự phòng giúp sẵn sàng cho tình huống bất ngờ.',
      },
      {
        id: 'b28-3',
        label: 'Ủng hộ quỹ Nụ cười hồng giúp bạn khó khăn',
        bucketIndex: 2,
        explanation: 'Dành phần nhỏ sẻ chia mang lại giá trị nhân ái cho tập thể.',
      },
      {
        id: 'b28-4',
        label: 'Mua bình nước cá nhân mang đi học',
        bucketIndex: 0,
        explanation: 'Đáp ứng nhu cầu sức khỏe thiết yếu và giảm rác thải nhựa.',
      },
      {
        id: 'b28-5',
        label: 'Tích lũy hàng tháng để mua xe đạp mới năm sau',
        bucketIndex: 1,
        explanation: 'Tiết kiệm có mục tiêu rõ ràng giúp đạt kế hoạch lớn.',
      },
      {
        id: 'b28-6',
        label: 'Góp tiền mua quà thăm bạn nằm viện',
        bucketIndex: 2,
        explanation: 'Thể hiện sự quan tâm, gắn kết trong tập thể lớp.',
      },
    ],
  },
  {
    id: 'bonus-29',
    number: '29',
    title: 'Lá chắn Phòng chống Tệ nạn Xã hội',
    category: 'law',
    gradeTag: 7,
    mechanic: 'scenario-sprint',
    artTheme: 'shield',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Đưa ra quyết định an toàn trong 3 tình huống cám dỗ quanh cổng trường.',
    sprintQuestions: [
      {
        prompt: 'Một người lạ rủ em thử "kẹo lạ có hương thơm giúp tỉnh táo học bài" miễn phí.',
        options: [
          'Nhận thử một viên cho biết rồi thôi',
          'Từ chối dứt khoát, rời đi ngay và báo cho bảo vệ trường / bố mẹ',
          'Cầm về cất trong cặp xem bạn có thích không',
        ],
        correctIndex: 1,
        explanation: 'Chất gây nghiện thường ngụy trang dưới dạng kẹo, nước ngọt hoặc thuốc lá điện tử.',
      },
      {
        prompt: 'Bạn rủ em chơi trò cá cược tiền ăn sáng xem đội bóng nào thắng.',
        options: [
          'Tham gia đặt cược nhỏ cho vui',
          'Từ chối thẳng thắn vì đánh bạc, cá cược là vi phạm pháp luật',
          'Đứng xem và giữ tiền hộ nhóm bạn',
        ],
        correctIndex: 1,
        explanation: 'Cờ bạc dù nhỏ cũng là hành vi tệ nạn xã hội cần tránh xa.',
      },
      {
        prompt: 'Trên mạng có trang quảng cáo "nạp 50k nhận ngay trang phục VIP miễn phí".',
        options: [
          'Nhập tài khoản để kiểm tra thử',
          'Cảnh giác đóng trang ngay vì đó là bẫy lừa đảo chiếm đoạt tài khoản',
          'Chia sẻ link vào nhóm lớp để bạn thử trước',
        ],
        correctIndex: 1,
        explanation: 'Không truy cập link lạ hay tin vào các trò lừa đảo quà miễn phí.',
      },
    ],
  },
  {
    id: 'bonus-30',
    number: '30',
    title: 'Quy tắc Đi đường Chuẩn Lớp 7',
    category: 'reflex',
    gradeTag: 7,
    mechanic: 'pair-match',
    artTheme: 'scale',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Ghép 4 phương tiện / biển báo với quy định tham gia giao thông an toàn.',
    pairItems: [
      { id: 'p30-1', left: 'Đi xe đạp điện đến trường', right: 'Bắt buộc đội mũ bảo hiểm cài quai đúng quy cách' },
      { id: 'p30-2', left: 'Biển báo tròn viền đỏ nền trắng', right: 'Nhóm biển báo cấm các phương tiện không vi phạm' },
      { id: 'p30-3', left: 'Qua đường không có vạch kẻ bộ hành', right: 'Quan sát hai chiều và nhường xe đang chạy tới' },
      { id: 'p30-4', left: 'Tan học trên vỉa hè đông đúc', right: 'Không dàn hàng ngang từ 3 xe trở lên dưới lòng đường' },
    ],
  },

  // ===================== 10 TRÒ CHƠI LỚP 8 & PHÁP LUẬT - TIÊU DÙNG (31–40) =====================
  {
    id: 'bonus-31',
    number: '31',
    title: 'Hào khí Truyền thống Dân tộc',
    category: 'ethics',
    gradeTag: 8,
    mechanic: 'pair-match',
    artTheme: 'heritage',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Ghép 4 truyền thống quý báu của dân tộc Việt Nam với câu tục ngữ/biểu hiện đúng.',
    pairItems: [
      { id: 'p31-1', left: 'Yêu nước, bất khuất chống ngoại xâm', right: 'Giặc đến nhà đàn bà cũng đánh' },
      { id: 'p31-2', left: 'Đoàn kết, tương thân tương ái', right: 'Bầu ơi thương lấy bí cùng' },
      { id: 'p31-3', left: 'Hiếu học, tôn sư trọng đạo', right: 'Không thầy đố mày làm nên' },
      { id: 'p31-4', left: 'Cần cù, sáng tạo trong lao động', right: 'Có công mài sắt, có ngày nên kim' },
    ],
  },
  {
    id: 'bonus-32',
    number: '32',
    title: 'Sắc màu Đa dạng Văn hóa',
    category: 'ethics',
    gradeTag: 8,
    mechanic: 'true-false',
    artTheme: 'globe',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân biệt nhanh thái độ tôn trọng và kỳ thị trước sự đa dạng văn hóa thế giới.',
    trueFalseRounds: [
      {
        statement: 'Tôn trọng sự đa dạng văn hóa giúp các dân tộc hiểu nhau và hợp tác hòa bình.',
        isTrue: true,
        explanation: 'Đa dạng văn hóa tạo nên sự phong phú và gắn kết nhân loại.',
      },
      {
        statement: 'Cười nhạo trang phục truyền thống của bạn học sinh quốc tế là chuyện bình thường.',
        isTrue: false,
        explanation: 'Hành vi chế giễu văn hóa khác là thiếu văn minh và gây chia rẽ.',
      },
      {
        statement: 'Học hỏi tinh hoa khoa học, nghệ thuật thế giới mà vẫn giữ bản sắc Việt.',
        isTrue: true,
        explanation: '"Hòa nhập nhưng không hòa tan" là nguyên tắc giao lưu văn hóa đúng đắn.',
      },
      {
        statement: 'Tiếp thu mù quáng mọi trào lưu độc hại từ nước ngoài mới là hiện đại.',
        isTrue: false,
        explanation: 'Cần chọn lọc các giá trị tiến bộ, phù hợp thuần phong mỹ tục.',
      },
      {
        statement: 'Tìm hiểu ẩm thực, lễ hội các nước bạn qua ngày hội giao lưu văn hóa trường.',
        isTrue: true,
        explanation: 'Giao lưu tích cực mở rộng tầm nhìn công dân toàn cầu.',
      },
    ],
  },
  {
    id: 'bonus-33',
    number: '33',
    title: 'Xưởng Lao động Sáng tạo',
    category: 'ethics',
    gradeTag: 8,
    mechanic: 'bucket-sort',
    artTheme: 'star',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân loại biểu hiện của Lao động cần cù, sáng tạo và Lao động cẩu thả.',
    bucketLabels: ['Cần cù & Sáng tạo', 'Lười biếng & Cẩu thả'],
    bucketItems: [
      {
        id: 'b33-1',
        label: 'Tìm cách làm mô hình tái chế gọn đẹp và tiết kiệm vật liệu',
        bucketIndex: 0,
        explanation: 'Tư duy cải tiến cách làm để tăng hiệu quả chính là sáng tạo.',
      },
      {
        id: 'b33-2',
        label: 'Làm qua loa cho xong nhanh mặc kệ sản phẩm dễ hỏng',
        bucketIndex: 1,
        explanation: 'Thiếu trách nhiệm với chất lượng công việc gây lãng phí.',
      },
      {
        id: 'b33-3',
        label: 'Kiên trì chỉnh sửa từng chi tiết thí nghiệm bị sai số',
        bucketIndex: 0,
        explanation: 'Tỉ mỉ và bền bỉ tạo nên kết quả lao động chất lượng cao.',
      },
      {
        id: 'b33-4',
        label: 'Đùn đẩy phần việc khó cho các thành viên khác',
        bucketIndex: 1,
        explanation: 'Ngại khó, ỷ lại đi ngược lại tinh thần lao động tự giác.',
      },
      {
        id: 'b33-5',
        label: 'Ứng dụng công nghệ làm slide trực quan cho bài thuyết trình',
        bucketIndex: 0,
        explanation: 'Sáng tạo phương tiện hỗ trợ làm bài học sinh động hơn.',
      },
      {
        id: 'b33-6',
        label: 'Chép lại báo cáo cũ năm ngoái không kiểm tra số liệu',
        bucketIndex: 1,
        explanation: 'Thiếu trung thực và không đầu tư công sức cá nhân.',
      },
    ],
  },
  {
    id: 'bonus-34',
    number: '34',
    title: 'Cán cân Bảo vệ Lẽ phải',
    category: 'law',
    gradeTag: 8,
    mechanic: 'scenario-sprint',
    artTheme: 'scale',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Rèn bản lĩnh bảo vệ điều đúng đắn trong 3 tình huống khó xử ở trường lớp.',
    sprintQuestions: [
      {
        prompt: 'Nhóm bạn thân cố tình đổ lỗi vỡ cửa kính cho bạn lớp khác vì bạn đó ít nói.',
        options: [
          'Im lặng vì không muốn mất lòng nhóm bạn thân',
          'Nói thẳng với nhóm bạn nhận lỗi và trình bày đúng sự thật với cô giáo',
          'Nghỉ học ngày hôm sau để tránh bị hỏi',
        ],
        correctIndex: 1,
        explanation: 'Bảo vệ lẽ phải là bảo vệ người vô tội và khuyên bạn mình sống ngay thẳng.',
      },
      {
        prompt: 'Trong bình bầu thi đua, có bạn đề xuất bỏ qua lỗi vi phạm của tổ trưởng để tổ đạt hạng nhất.',
        options: [
          'Đồng ý vì thành tích chung của tổ',
          'Góp ý công bằng: ghi nhận ưu điểm nhưng vẫn đánh giá đúng khuyết điểm',
          'Không phát biểu gì trong cuộc họp',
        ],
        correctIndex: 1,
        explanation: 'Khách quan, công tâm giúp tập thể tiến bộ thực chất.',
      },
      {
        prompt: 'Thấy một bình luận miệt thị ngoại hình bạn cùng khối trên trang confession trường.',
        options: [
          'Thả cảm xúc cười theo đám đông',
          'Báo cáo nội dung xấu, nhắn tin động viên bạn và khuyên quản trị viên gỡ bài',
          'Chia sẻ cho lớp khác bàn tán thêm',
        ],
        correctIndex: 1,
        explanation: 'Không thỏa hiệp với hành vi bắt nạt mạng là cách bảo vệ lẽ phải thời đại số.',
      },
    ],
  },
  {
    id: 'bonus-35',
    number: '35',
    title: 'Phân loại Rác & Bảo vệ Môi trường',
    category: 'reflex',
    gradeTag: 8,
    mechanic: 'bucket-sort',
    artTheme: 'leaf',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân loại 6 loại rác thải vào đúng 3 thùng: Hữu cơ, Tái chế, Rác thải nguy hại.',
    bucketLabels: ['Rác Hữu cơ', 'Rác Tái chế', 'Rác Nguy hại'],
    bucketItems: [
      {
        id: 'b35-1',
        label: 'Vỏ trái cây, rau củ thừa sau bữa ăn',
        bucketIndex: 0,
        explanation: 'Chất hữu cơ dễ phân hủy có thể ủ làm phân bón.',
      },
      {
        id: 'b35-2',
        label: 'Chai nhựa PET, lon nhôm và giấy bìa sạch',
        bucketIndex: 1,
        explanation: 'Nhựa sạch, kim loại và giấy có thể thu gom tái chế hiệu quả.',
      },
      {
        id: 'b35-3',
        label: 'Pin tiểu hỏng và bóng đèn huỳnh quang vỡ',
        bucketIndex: 2,
        explanation: 'Pin chứa kim loại nặng độc hại phải gom vào điểm thu rác nguy hại.',
      },
      {
        id: 'b35-4',
        label: 'Lá cây rụng trong sân trường',
        bucketIndex: 0,
        explanation: 'Lá cây phân hủy tự nhiên thuộc nhóm rác hữu cơ.',
      },
      {
        id: 'b35-5',
        label: 'Vở nháp cũ, vỏ hộp sữa đã rửa sạch gấp gọn',
        bucketIndex: 1,
        explanation: 'Vỏ hộp giấy tráng nhôm và giấy sạch tái chế rất tốt.',
      },
      {
        id: 'b35-6',
        label: 'Lọ thuốc trừ sâu hoặc lọ hóa chất thí nghiệm hỏng',
        bucketIndex: 2,
        explanation: 'Hóa chất tồn dư phải xử lý theo quy trình chất thải nguy hại.',
      },
    ],
  },
  {
    id: 'bonus-36',
    number: '36',
    title: '4 Bước Xác định Mục tiêu SMART',
    category: 'ethics',
    gradeTag: 8,
    mechanic: 'sequence',
    artTheme: 'star',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Sắp xếp 4 bước lập và thực hiện mục tiêu cá nhân một cách khoa học.',
    sequenceTitle: 'Quy trình 4 bước biến mục tiêu học tập thành hiện thực:',
    sequenceSteps: [
      'Xác định mục tiêu cụ thể, đo lường được và có thời hạn rõ ràng',
      'Liệt kê nguồn lực cần thiết và các việc cần làm theo từng tuần',
      'Kiên trì thực hiện kế hoạch mỗi ngày, tránh trì hoãn',
      'Đánh giá tiến độ định kỳ và điều chỉnh kịp thời nếu gặp trở ngại',
    ],
    sequenceExplanation:
      'Mục tiêu rõ ràng đi kèm hành động hằng ngày và tự kiểm tra định kỳ sẽ tạo nên thành công.',
  },
  {
    id: 'bonus-37',
    number: '37',
    title: 'Ngăn ngừa Bạo lực Gia đình',
    category: 'law',
    gradeTag: 8,
    mechanic: 'true-false',
    artTheme: 'shield',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Nhận diện các dạng bạo lực gia đình (thể chất, tinh thần, kinh tế) theo pháp luật.',
    trueFalseRounds: [
      {
        statement: 'Thường xuyên lăng mạ, cô lập, kiểm soát khiến người thân tổn thương tinh thần cũng là bạo lực gia đình.',
        isTrue: true,
        explanation: 'Luật Phòng, chống bạo lực gia đình quy định rõ cả bạo lực tinh thần, thể chất, kinh tế.',
      },
      {
        statement: 'Chuyện trong nhà đóng cửa bảo nhau, người ngoài và công an không có quyền can thiệp dù có đánh đập.',
        isTrue: false,
        explanation: 'Bạo lực gia đình là hành vi vi phạm pháp luật; mọi công dân đều có quyền báo tin ngăn chặn.',
      },
      {
        statement: 'Khi chứng kiến bạo lực gia đình có thể gọi 113, 111 hoặc báo UBND xã/phường.',
        isTrue: true,
        explanation: 'Cơ quan chức năng và tổng đài khẩn cấp luôn tiếp nhận bảo vệ nạn nhân kịp thời.',
      },
      {
        statement: 'Ép buộc thành viên gia đình lao động quá sức hoặc tước đoạt tài sản riêng là vi phạm.',
        isTrue: true,
        explanation: 'Đó là hành vi bạo lực về kinh tế bị pháp luật nghiêm cấm.',
      },
      {
        statement: 'Trẻ em không có quyền lên tiếng khi bị người lớn trong nhà đánh mắng tàn nhẫn.',
        isTrue: false,
        explanation: 'Trẻ em được pháp luật bảo vệ thân thể, danh dự và quyền lên tiếng tìm trợ giúp.',
      },
    ],
  },
  {
    id: 'bonus-38',
    number: '38',
    title: '4 Bước Lập Kế hoạch Chi tiêu',
    category: 'ethics',
    gradeTag: 8,
    mechanic: 'sequence',
    artTheme: 'wallet',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Xếp đúng trình tự 4 bước lập kế hoạch thu chi hàng tháng hiệu quả.',
    sequenceTitle: 'Quy trình 4 bước lập kế hoạch chi tiêu cá nhân Lớp 8:',
    sequenceSteps: [
      'Xác định tổng số tiền hiện có và các nguồn thu dự kiến trong tháng',
      'Liệt kê các khoản chi bắt buộc, khoản tiết kiệm và khoản mong muốn',
      'Cân đối thu - chi, cắt giảm khoản mua sắm ngẫu hứng không cần thiết',
      'Ghi chép thực tế hằng ngày và tổng kết lại vào cuối tháng',
    ],
    sequenceExplanation:
      'Ghi chép và rà soát thực tế giúp kiểm soát dòng tiền và tránh thâm hụt cuối tháng.',
  },
  {
    id: 'bonus-39',
    number: '39',
    title: 'Cảnh giác Vũ khí, Cháy nổ & Chất độc hại',
    category: 'reflex',
    gradeTag: 8,
    mechanic: 'pair-match',
    artTheme: 'flame',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Ghép 4 mối nguy hiểm tiềm ẩn với quy tắc phòng ngừa an toàn của pháp luật.',
    pairItems: [
      { id: 'p39-1', left: 'Tự chế pháo nổ theo video trên mạng', right: 'Tuyệt đối không thử vì nguy cơ bỏng, mất tay và vi phạm pháp luật' },
      { id: 'p39-2', left: 'Ngửi thấy mùi khí gas nồng nặc trong bếp', right: 'Mở cửa thông thoáng, khóa van gas, không bật công tắc điện' },
      { id: 'p39-3', left: 'Nhặt được vật kim loại nghi là bom mìn cũ', right: 'Không chạm vào, giữ khoảng cách xa và báo cơ quan công an/quân sự' },
      { id: 'p39-4', left: 'Sạc điện thoại qua đêm đặt dưới gối ngủ', right: 'Tránh nguy cơ pin quá nhiệt phát nổ và cháy lan giường ngủ' },
    ],
  },
  {
    id: 'bonus-40',
    number: '40',
    title: 'Quyền & Nghĩa vụ Lao động Công dân',
    category: 'law',
    gradeTag: 8,
    mechanic: 'true-false',
    artTheme: 'scale',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Phân biệt nhanh các quy định Bộ luật Lao động dành cho người lao động chưa thành niên.',
    trueFalseRounds: [
      {
        statement: 'Nghiêm cấm sử dụng trẻ em làm việc nặng nhọc, độc hại, nguy hiểm.',
        isTrue: true,
        explanation: 'Bộ luật Lao động bảo vệ nghiêm ngặt sức khỏe và quyền học tập của người chưa thành niên.',
      },
      {
        statement: 'Học sinh lớp 8 có thể nghỉ học làm ca đêm 10 tiếng ở xưởng cơ khí nếu tự nguyện.',
        isTrue: false,
        explanation: 'Pháp luật cấm sử dụng lao động chưa đủ 15 tuổi làm việc nặng nhọc hoặc làm ca đêm kéo dài.',
      },
      {
        statement: 'Người lao động có quyền tự do lựa chọn việc làm, nghề nghiệp phù hợp năng lực.',
        isTrue: true,
        explanation: 'Đây là quyền lao động cơ bản của công dân được Hiến pháp bảo hộ.',
      },
      {
        statement: 'Đã ký hợp đồng lao động thì không cần tuân thủ kỷ luật và an toàn lao động.',
        isTrue: false,
        explanation: 'Người lao động có nghĩa vụ tuân thủ nội quy, an toàn vệ sinh lao động.',
      },
      {
        statement: 'Tham gia lao động vừa sức ở gia đình giúp rèn kỹ năng và trân trọng giá trị sức lao động.',
        isTrue: true,
        explanation: 'Lao động phù hợp lứa tuổi giúp học sinh trưởng thành và có trách nhiệm.',
      },
    ],
  },

  // ===================== 10 TRÒ CHƠI LỚP 9 & CÔNG DÂN TOÀN DIỆN (41–50) =====================
  {
    id: 'bonus-41',
    number: '41',
    title: 'La bàn Sống có Lý tưởng',
    category: 'ethics',
    gradeTag: 9,
    mechanic: 'scenario-sprint',
    artTheme: 'star',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Khám phá lý tưởng sống cao đẹp của thanh niên Việt Nam qua 3 tình huống Lớp 9.',
    sprintQuestions: [
      {
        prompt: 'Điều nào thể hiện rõ nhất lý tưởng sống đúng đắn của học sinh cuối cấp THCS?',
        options: [
          'Sống hưởng thụ ngày nào hay ngày đó, không cần nghĩ tương lai',
          'Nỗ lực học tập, rèn đạo đức để đóng góp xây dựng quê hương giàu đẹp',
          'Chỉ chạy theo sự nổi tiếng ảo trên mạng xã hội',
        ],
        correctIndex: 1,
        explanation: 'Lý tưởng sống cao đẹp gắn mục tiêu cá nhân với đóng góp có ích cho xã hội.',
      },
      {
        prompt: 'Trước kỳ thi tuyển sinh vào lớp 10, bạn cảm thấy nản chí vì điểm thử chưa cao.',
        options: [
          'Bỏ ôn thi vì nghĩ mình không đủ khả năng',
          'Phân tích phần kiến thức hổng, lập lộ trình ôn tập từng chuyên đề quyết tâm vượt qua',
          'Chơi game suốt ngày để quên áp lực',
        ],
        correctIndex: 1,
        explanation: 'Người sống có lý tưởng luôn kiên trì biến mục tiêu thành hành động cụ thể.',
      },
      {
        prompt: 'Khi thấy bác sĩ, thầy cô và tình nguyện viên hỗ trợ vùng khó khăn, em học được gì?',
        options: [
          'Lối sống cống hiến, sẻ chia vì cộng đồng không tính toán thiệt hơn',
          'Không liên quan đến lứa tuổi học sinh',
          'Chỉ người giàu mới cần giúp đỡ xã hội',
        ],
        correctIndex: 0,
        explanation: 'Tinh thần cống hiến bắt đầu ngay từ những việc nhỏ khi còn ngồi trên ghế nhà trường.',
      },
    ],
  },
  {
    id: 'bonus-42',
    number: '42',
    title: 'Trái tim Khoan dung',
    category: 'ethics',
    gradeTag: 9,
    mechanic: 'true-false',
    artTheme: 'heart',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Nhận diện ranh giới giữa lòng khoan dung chân chính và sự dễ dãi, bao che.',
    trueFalseRounds: [
      {
        statement: 'Khoan dung là rộng lòng tha thứ khi người khác nhận ra sai lầm và thành thật sửa chữa.',
        isTrue: true,
        explanation: 'Chính xác! Khoan dung giúp con người tin vào sự hướng thiện.',
      },
      {
        statement: 'Bao che cho bạn quay cóp liên tiếp nhiều lần gọi là lòng khoan dung.',
        isTrue: false,
        explanation: 'Bao che cho cái sai không phải khoan dung mà là tiếp tay làm hại bạn.',
      },
      {
        statement: 'Tôn trọng sự khác biệt về cá tính, hoàn cảnh của mọi người quanh mình.',
        isTrue: true,
        explanation: 'Lắng nghe và tôn trọng sự khác biệt làm mối quan hệ thêm bền chặt.',
      },
      {
        statement: 'Ghi thù dai dẳng dù bạn đã chân thành xin lỗi và khắc phục hậu quả.',
        isTrue: false,
        explanation: 'Cố chấp và hẹp hòi chỉ khiến bản thân nặng nề và mất đi tình bạn.',
      },
      {
        statement: 'Biết tự tha thứ cho lỗi lầm cũ của bản thân để tự tin sửa sai tiến bộ.',
        isTrue: true,
        explanation: 'Khoan dung với chính mình giúp đứng dậy mạnh mẽ sau vấp ngã.',
      },
    ],
  },
  {
    id: 'bonus-43',
    number: '43',
    title: 'Chung tay Hoạt động Cộng đồng',
    category: 'ethics',
    gradeTag: 9,
    mechanic: 'bucket-sort',
    artTheme: 'globe',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân loại hoạt động cộng đồng thiết thực với thái độ thờ ơ, ích kỷ.',
    bucketLabels: ['Tích cực vì cộng đồng', 'Ích kỷ, thờ ơ'],
    bucketItems: [
      {
        id: 'b43-1',
        label: 'Tham gia Chủ nhật Xanh nhặt rác công viên khu phố',
        bucketIndex: 0,
        explanation: 'Hành động tập thể tạo cảnh quan sạch đẹp cho mọi người.',
      },
      {
        id: 'b43-2',
        label: '"Việc chung của khu phố không liên quan đến nhà mình"',
        bucketIndex: 1,
        explanation: 'Thái độ bàng quan làm cộng đồng thiếu gắn kết.',
      },
      {
        id: 'b43-3',
        label: 'Dạy kèm các em nhỏ lớp dưới đọc sách hè tại thư viện phường',
        bucketIndex: 0,
        explanation: 'Lan tỏa tri thức miễn phí là đóng góp giá trị của học sinh.',
      },
      {
        id: 'b43-4',
        label: 'Đi tình nguyện chỉ để chụp ảnh điểm danh rồi bỏ về sớm',
        bucketIndex: 1,
        explanation: 'Làm hình thức làm giảm ý nghĩa thực sự của hoạt động xã hội.',
      },
      {
        id: 'b43-5',
        label: 'Vận động gia đình phân loại rác và trồng thêm cây xanh',
        bucketIndex: 0,
        explanation: 'Bắt đầu từ gia đình lan tỏa lối sống văn minh ra khu dân cư.',
      },
      {
        id: 'b43-6',
        label: 'Phá hỏng ghế đá và thiết bị tập thể dục công cộng',
        bucketIndex: 1,
        explanation: 'Xâm hại tài sản chung là hành vi thiếu ý thức công dân.',
      },
    ],
  },
  {
    id: 'bonus-44',
    number: '44',
    title: 'Thước đo Khách quan & Công bằng',
    category: 'law',
    gradeTag: 9,
    mechanic: 'pair-match',
    artTheme: 'scale',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Ghép 4 tình huống ứng xử với chuẩn mực Khách quan – Công bằng.',
    pairItems: [
      { id: 'p44-1', left: 'Chấm điểm bài thi không nhìn tên học sinh', right: 'Đánh giá khách quan dựa trên thực chất bài làm' },
      { id: 'p44-2', left: 'Chia công việc trực nhật theo sức khỏe từng bạn', right: 'Công bằng hợp lý chứ không cào bằng máy móc' },
      { id: 'p44-3', left: 'Lắng nghe ý kiến cả hai phía trước khi phân xử', right: 'Tránh định kiến cảm tính một chiều' },
      { id: 'p44-4', left: 'Khen bạn dù mình và bạn từng bất đồng ý kiến', right: 'Nhìn nhận đúng sự thật không thiên vị cá nhân' },
    ],
  },
  {
    id: 'bonus-45',
    number: '45',
    title: 'Sứ giả Bảo vệ Hòa bình',
    category: 'ethics',
    gradeTag: 9,
    mechanic: 'true-false',
    artTheme: 'globe',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Khẳng định giá trị hòa bình và cách giải quyết xung đột không dùng bạo lực.',
    trueFalseRounds: [
      {
        statement: 'Giải quyết mâu thuẫn bằng đối thoại, thương lượng hòa bình là xu thế tiến bộ của nhân loại.',
        isTrue: true,
        explanation: 'Thương lượng và tôn trọng luật pháp quốc tế giúp ngăn ngừa chiến tranh.',
      },
      {
        statement: 'Hòa bình chỉ là việc của nguyên thủ quốc gia, học sinh không thể góp sức gì.',
        isTrue: false,
        explanation: 'Hòa bình bắt đầu từ lối sống thân thiện, đoàn kết và không bạo lực hằng ngày.',
      },
      {
        statement: 'Phản đối chiến tranh phi nghĩa và các hành động kỳ thị sắc tộc, tôn giáo.',
        isTrue: true,
        explanation: 'Lên án cái ác và vun đắp tình hữu nghị là trách nhiệm công dân toàn cầu.',
      },
      {
        statement: 'Dùng nắm đấm giải quyết bất đồng trong trường học để chứng tỏ sức mạnh.',
        isTrue: false,
        explanation: 'Bạo lực chỉ làm mâu thuẫn trầm trọng hơn và vi phạm nội quy, pháp luật.',
      },
      {
        statement: 'Tôn trọng chủ quyền lãnh thổ và độc lập của các dân tộc trên thế giới.',
        isTrue: true,
        explanation: 'Đó là nguyên tắc nền tảng để duy trì hòa bình thế giới.',
      },
    ],
  },
  {
    id: 'bonus-46',
    number: '46',
    title: 'Ma trận Quản lý Thời gian',
    category: 'reflex',
    gradeTag: 9,
    mechanic: 'bucket-sort',
    artTheme: 'clock',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Phân loại công việc theo mức độ Ưu tiên: Làm ngay, Lên lịch, Hạn chế lãng phí.',
    bucketLabels: ['Quan trọng · Làm ngay', 'Quan trọng · Lên lịch', 'Lãng phí · Cần cắt giảm'],
    bucketItems: [
      {
        id: 'b46-1',
        label: 'Hoàn thành bài tập nộp sáng mai trước giờ ngủ',
        bucketIndex: 0,
        explanation: 'Việc vừa khẩn cấp vừa quan trọng phải ưu tiên xử lý ngay.',
      },
      {
        id: 'b46-2',
        label: 'Ôn tập chuyên đề cho kỳ thi cuối kỳ tháng sau',
        bucketIndex: 1,
        explanation: 'Việc quan trọng dài hạn cần chia lịch thực hiện đều đặn.',
      },
      {
        id: 'b46-3',
        label: 'Lướt video ngắn vô định suốt 3 tiếng liên tục',
        bucketIndex: 2,
        explanation: 'Gây mệt mỏi mắt và lấy mất thời gian cho việc có ích.',
      },
      {
        id: 'b46-4',
        label: 'Chuẩn bị cặp sách và đồng phục buổi tối',
        bucketIndex: 0,
        explanation: 'Giúp sáng hôm sau đi học đúng giờ, không vội vã quên đồ.',
      },
      {
        id: 'b46-5',
        label: 'Tập thể dục buổi chiều 30 phút mỗi ngày',
        bucketIndex: 1,
        explanation: 'Chăm sóc sức khỏe giúp duy trì năng lượng học tập dài lâu.',
      },
      {
        id: 'b46-6',
        label: 'Tranh cãi vô bổ trong bình luận mạng xã hội',
        bucketIndex: 2,
        explanation: 'Tiêu tốn thời gian và năng lượng cảm xúc không cần thiết.',
      },
    ],
  },
  {
    id: 'bonus-47',
    number: '47',
    title: '4 Bước Thích ứng Thay đổi',
    category: 'ethics',
    gradeTag: 9,
    mechanic: 'sequence',
    artTheme: 'leaf',
    rewardCrystals: 10,
    rewardScore: 30,
    description: 'Xếp 4 bước thích ứng tích cực khi chuyển sang môi trường học tập mới.',
    sequenceTitle: '4 bước thích ứng vững vàng khi đối mặt sự thay đổi lớn:',
    sequenceSteps: [
      'Chấp nhận thực tế thay đổi với tâm thế bình tĩnh, tích cực',
      'Tìm hiểu kỹ quy định, đặc điểm và cơ hội của môi trường mới',
      'Chủ động điều chỉnh thói quen và học thêm kỹ năng còn thiếu',
      'Tìm kiếm sự đồng hành từ thầy cô, gia đình và bạn bè mới',
    ],
    sequenceExplanation:
      'Linh hoạt điều chỉnh bản thân biến thách thức của sự thay đổi thành cơ hội trưởng thành.',
  },
  {
    id: 'bonus-48',
    number: '48',
    title: 'Bí kíp Tiêu dùng Thông minh',
    category: 'ethics',
    gradeTag: 9,
    mechanic: 'scenario-sprint',
    artTheme: 'wallet',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Áp dụng quyền và kỹ năng người tiêu dùng thông thái qua 3 tình huống mua sắm.',
    sprintQuestions: [
      {
        prompt: 'Khi mua đồ ăn đóng gói ở siêu thị hoặc cửa hàng tiện lợi, bước nào quan trọng nhất?',
        options: [
          'Chỉ nhìn bao bì bắt mắt và giá thật rẻ',
          'Kiểm tra hạn sử dụng, tem nhãn nguồn gốc và bảng thành phần',
          'Mua ngay theo lời quảng cáo trên livestream không cần xem nhãn',
        ],
        correctIndex: 1,
        explanation: 'Kiểm tra hạn dùng và nguồn gốc bảo vệ sức khỏe và quyền lợi người tiêu dùng.',
      },
      {
        prompt: 'Mua chiếc tai nghe online nhưng giao đến bị hỏng một bên dù shop cam kết bảo hành.',
        options: [
          'Vứt đi coi như xui xẻo',
          'Giữ hóa đơn, quay video mở hộp và yêu cầu shop đổi trả/bảo hành theo quy định',
          'Đăng bài chửi bới thô tục trước khi liên hệ bộ phận hỗ trợ',
        ],
        correctIndex: 1,
        explanation: 'Lưu giữ chứng từ và khiếu nại đúng quy trình giúp bảo vệ quyền lợi hợp pháp.',
      },
      {
        prompt: 'Thấy biển giảm giá 70% cho một món đồ mình hoàn toàn không có nhu cầu sử dụng.',
        options: [
          'Mua ngay kẻo lỡ đợt giảm giá',
          'Cân nhắc nhu cầu thực tế và bỏ qua để không lãng phí tiền',
          'Vay tiền bạn bè mua cho kịp giờ sale',
        ],
        correctIndex: 1,
        explanation: 'Người tiêu dùng thông minh mua theo giá trị sử dụng cần thiết, không chạy theo bẫy giảm giá.',
      },
    ],
  },
  {
    id: 'bonus-49',
    number: '49',
    title: '4 Loại Trách nhiệm Pháp lý',
    category: 'law',
    gradeTag: 9,
    mechanic: 'pair-match',
    artTheme: 'scale',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Nối 4 hành vi vi phạm với loại Trách nhiệm pháp lý tương ứng theo Luật Việt Nam.',
    pairItems: [
      { id: 'p49-1', left: 'Trộm cắp tài sản giá trị lớn / Cố ý gây thương tích', right: 'Trách nhiệm Hình sự' },
      { id: 'p49-2', left: 'Vượt đèn đỏ, không đội mũ bảo hiểm', right: 'Trách nhiệm Hành chính' },
      { id: 'p49-3', left: 'Làm hư hỏng đồ của người khác cần bồi thường', right: 'Trách nhiệm Dân sự' },
      { id: 'p49-4', left: 'Vi phạm nội quy trường học, bỏ tiết nhiều lần', right: 'Trách nhiệm Kỷ luật' },
    ],
  },
  {
    id: 'bonus-50',
    number: '50',
    title: 'Tự do Kinh doanh & Nghĩa vụ Thuế',
    category: 'law',
    gradeTag: 9,
    mechanic: 'true-false',
    artTheme: 'wallet',
    rewardCrystals: 12,
    rewardScore: 35,
    description: 'Kiểm tra nhanh kiến thức pháp luật về quyền kinh doanh và nghĩa vụ đóng thuế.',
    trueFalseRounds: [
      {
        statement: 'Công dân có quyền tự do kinh doanh những ngành nghề mà pháp luật không cấm.',
        isTrue: true,
        explanation: 'Hiến pháp 2013 khẳng định quyền tự do kinh doanh trong khuôn khổ pháp luật.',
      },
      {
        statement: 'Nộp thuế đầy đủ là nguồn thu quan trọng để Nhà nước xây dựng trường học, bệnh viện, đường sá.',
        isTrue: true,
        explanation: 'Thuế phục vụ trực tiếp lợi ích công cộng và an sinh xã hội của toàn dân.',
      },
      {
        statement: 'Bán hàng giả, hàng nhái kiếm lời nhanh không vi phạm miễn là khách không phát hiện.',
        isTrue: false,
        explanation: 'Sản xuất, buôn bán hàng giả xâm phạm quyền lợi người tiêu dùng và bị xử lý nghiêm.',
      },
      {
        statement: 'Trốn thuế khi kinh doanh online với doanh thu lớn sẽ bị xử phạt hành chính hoặc hình sự.',
        isTrue: true,
        explanation: 'Kê khai và nộp thuế trung thực là nghĩa vụ bắt buộc của người kinh doanh.',
      },
      {
        statement: 'Chỉ các tập đoàn lớn mới phải đóng thuế và đăng ký kinh doanh theo quy định.',
        isTrue: false,
        explanation: 'Mọi tổ chức, cá nhân kinh doanh đạt ngưỡng luật định đều phải tuân thủ nghĩa vụ thuế.',
      },
    ],
  },
];
