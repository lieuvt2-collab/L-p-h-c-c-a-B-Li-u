import worldMapBg from '../assets/images/civora_fantasy_island_clean_1796806556680.jpg';
import mascotExplorerImg from '../assets/images/civora_guide_mascot_3d_1796804064331.jpg';
import respectVillageImg from '../assets/images/civora_respect_village_1796802927404.jpg';
import loveForestImg from '../assets/images/civora_love_forest_1796802928059.jpg';
import honestyCitadelImg from '../assets/images/civora_honesty_citadel_1796802928723.jpg';
import heritageKingdomImg from '../assets/images/civora_heritage_kingdom_1796802929353.jpg';
import trustValleyImg from '../assets/images/island_sharing_art_1794655121788.jpg';
import greenIslandImg from '../assets/images/island_personality_art_1794655121598.jpg';
import responsibilityCityImg from '../assets/images/island_citizen_art_1794655833041.jpg';
import { QUESTION_BANK_PART_1 } from './questionBankPart1';
import { QUESTION_BANK_PART_2 } from './questionBankPart2';
import {
  Assignment,
  BadgeDef,
  CivoraClass,
  CivoraWorkspaceData,
  IslandBuildingDef,
  LessonContent,
  LevelDef,
  PersonalIslandState,
  Question,
  Realm,
  ShopItem,
  StudentProgressState,
} from './types';

export const CIVORA_ASSETS = {
  worldMapBg,
  mascotExplorerImg,
  respectVillageImg,
  loveForestImg,
  honestyCitadelImg,
  heritageKingdomImg,
  trustValleyImg,
  greenIslandImg,
  responsibilityCityImg,
};

export const CIVORA_LEVELS: LevelDef[] = [
  { level: 1, title: 'Nhà thám hiểm', minXp: 0, maxXp: 249 },
  { level: 2, title: 'Người khám phá', minXp: 250, maxXp: 599 },
  { level: 3, title: 'Chiến binh tri thức', minXp: 600, maxXp: 1099 },
  { level: 4, title: 'Sứ giả công dân', minXp: 1100, maxXp: 1799 },
  { level: 5, title: 'Huyền thoại CIVORA', minXp: 1800, maxXp: 99999 },
];

export function getLevelInfo(xp: number) {
  const found =
    CIVORA_LEVELS.find((l) => xp >= l.minXp && xp <= l.maxXp) ??
    CIVORA_LEVELS[CIVORA_LEVELS.length - 1];
  const next = CIVORA_LEVELS.find((l) => l.level === found.level + 1) ?? null;
  const span = next ? Math.max(1, next.minXp - found.minXp) : 1;
  const progressPercent = next
    ? Math.min(100, Math.max(0, Math.round(((xp - found.minXp) / span) * 100)))
    : 100;
  return {
    current: found,
    next,
    progressPercent,
    xpToNext: next ? Math.max(0, next.minXp - xp) : 0,
  };
}

export const CIVORA_BADGES: BadgeDef[] = [
  {
    id: 'badge-respect',
    name: 'Đại sứ tôn trọng',
    description: 'Chinh phục Khu Phố Tôn Trọng và tôn trọng sự khác biệt tích cực.',
    realmId: 'realm-1',
    accent: '#0D9488',
    iconKey: 'handshake',
  },
  {
    id: 'badge-love',
    name: 'Trái tim nhân ái',
    description: 'Chinh phục Quảng Trường Yêu Thương với lòng cảm thông và sẻ chia.',
    realmId: 'realm-2',
    accent: '#E11D48',
    iconKey: 'heart',
  },
  {
    id: 'badge-honesty',
    name: 'Người chính trực',
    description: 'Vượt qua Cổng Chinh Phục tại Trung Tâm Chính Trực.',
    realmId: 'realm-3',
    accent: '#D97706',
    iconKey: 'shield',
  },
  {
    id: 'badge-trust',
    name: 'Công dân trách nhiệm',
    description: 'Hoàn thành trọn vẹn hành trình tại Phố Trách Nhiệm.',
    realmId: 'realm-4',
    accent: '#0284C7',
    iconKey: 'scroll',
  },
  {
    id: 'badge-heritage',
    name: 'Nhà bảo tồn di sản',
    description: 'Khám phá và gìn giữ giá trị tại Miền Đất Di Sản.',
    realmId: 'realm-5',
    accent: '#EA580C',
    iconKey: 'landmark',
  },
  {
    id: 'badge-responsibility',
    name: 'Đại sứ sống xanh & Công dân ưu tú',
    description: 'Chinh phục Thành Phố Sống Xanh hoặc Học Viện Công Dân.',
    realmId: 'realm-7',
    accent: '#15803D',
    iconKey: 'compass',
  },
];

export const INITIAL_REALMS: Realm[] = [
  {
    id: 'realm-1',
    order: 1,
    name: 'Miền Đất Tôn Trọng',
    topic: 'Tôn trọng sự khác biệt',
    subtitle: 'Vùng đất 1 · Ngôi trường nắng ấm & Khu vườn đa sắc màu',
    description:
      'Khám phá giá trị của sự tôn trọng, chấp nhận và trân trọng những điểm khác biệt về tính cách, sở thích, hoàn cảnh và văn hóa trong trường học.',
    imageUrl: respectVillageImg,
    mapX: 24,
    mapY: 22,
    landmarkType: 'village',
    isLocked: false,
    unlockConditionText: 'Mở khóa sẵn cho tất cả công dân lớp 7.',
    rewardCoins: 120,
    rewardXp: 160,
    badgeId: 'badge-respect',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-1',
      title: 'Chiếc bàn của bạn mới chuyển trường',
      scenario:
        'Lớp 7A có bạn Minh mới chuyển từ vùng cao đến, nói giọng địa phương hơi khác nên vài bạn cười trêu trong giờ ra chơi. Là thành viên của Miền Đất Tôn Trọng, em sẽ ứng xử thế nào?',
      realLifeTask:
        'Trong tuần này, hãy chủ động lắng nghe ý kiến của một bạn có sở thích khác mình và ghi lại điều thú vị em học được từ bạn ấy.',
      reflectionPrompt:
        'Viết 2–3 câu về một điểm khác biệt đáng quý ở bạn bè xung quanh mà em rất trân trọng:',
      choices: [
        {
          id: 'pm-1-a',
          label: 'Lại gần trò chuyện thân thiện với Minh và nhắc nhẹ các bạn không nên trêu giọng nói của bạn.',
          isOptimal: true,
          feedback:
            'Tuyệt vời! Em vừa bảo vệ lòng tự trọng của bạn mới, vừa lan tỏa tinh thần tôn trọng sự khác biệt vùng miền.',
        },
        {
          id: 'pm-1-b',
          label: 'Im lặng bỏ đi chỗ khác để khỏi liên quan đến mình.',
          isOptimal: false,
          feedback:
            'Im lặng trước sự trêu chọc khiến bạn mới thấy cô đơn. Một lời hỏi thăm nhỏ của em sẽ tạo ra thay đổi lớn!',
        },
        {
          id: 'pm-1-c',
          label: 'Hùa theo trêu đùa vài câu cho vui rồi mới làm quen sau.',
          isOptimal: false,
          feedback:
            'Trêu chọc sự khác biệt làm tổn thương người khác và trái ngược với chuẩn mực tôn trọng.',
        },
      ],
      rewardCoins: 35,
      rewardXp: 50,
    },
  },
  {
    id: 'realm-2',
    order: 2,
    name: 'Thung Lũng Yêu Thương',
    topic: 'Yêu thương con người',
    subtitle: 'Vùng đất 2 · Vườn hoa anh đào, hồ nước & không gian sẻ chia',
    description:
      'Nuôi dưỡng lòng nhân ái tại thung lũng hoa nở rộ, biết quan tâm, đồng cảm, chia sẻ và giúp đỡ người thân, bạn bè cùng những hoàn cảnh khó khăn.',
    imageUrl: loveForestImg,
    mapX: 48,
    mapY: 36,
    landmarkType: 'forest',
    isLocked: true,
    unlockConditionText: 'Hoàn thành Cổng Chinh Phục của Miền Đất Tôn Trọng.',
    requiredPrevRealmId: 'realm-1',
    rewardCoins: 120,
    rewardXp: 160,
    badgeId: 'badge-love',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-2',
      title: 'Ánh đèn sưởi ấm ngày mưa',
      scenario:
        'Bạn Lan trong tổ bị ốm nghỉ học 3 ngày, sắp đến bài kiểm tra giữa kì nên bạn rất lo lắng. Nhóm em nên làm gì để thể hiện tình yêu thương đúng nghĩa?',
      realLifeTask:
        'Thực hiện ít nhất một việc tốt giúp đỡ người thân hoặc bạn bè hôm nay (phụ việc nhà, giảng bài, chia sẻ đồ dùng học tập).',
      reflectionPrompt:
        'Kể ngắn gọn một việc làm yêu thương em đã làm gần đây và cảm xúc của em khi đó:',
      choices: [
        {
          id: 'pm-2-a',
          label: 'Chụp vở ghi sạch đẹp, gọi điện hỏi thăm và hẹn giảng lại phần kiến thức khó cho Lan.',
          isOptimal: true,
          feedback:
            'Xuất sắc! Yêu thương con người đẹp nhất khi đi kèm hành động chân thành, kịp thời và thiết thực.',
        },
        {
          id: 'pm-2-b',
          label: 'Nhắn tin bảo Lan ráng tự học đi chứ cả tổ ai cũng bận.',
          isOptimal: false,
          feedback:
            'Câu trả lời này thiếu sự đồng cảm. Một chút thời gian sẻ chia sẽ giúp bạn vượt qua khó khăn nhanh hơn nhiều.',
        },
        {
          id: 'pm-2-c',
          label: 'Chép bài kiểm tra hộ Lan khi bạn đi học lại.',
          isOptimal: false,
          feedback:
            'Làm hộ bài không phải yêu thương đúng cách vì sẽ làm bạn ỷ lại và vi phạm tính trung thực.',
        },
      ],
      rewardCoins: 40,
      rewardXp: 55,
    },
  },
  {
    id: 'realm-3',
    order: 3,
    name: 'Thành Trì Trung Thực',
    topic: 'Trung thực',
    subtitle: 'Vùng đất 3 · Lâu đài tri thức, thư viện & cổng thành chính trực',
    description:
      'Rèn luyện bản lĩnh tôn trọng sự thật, dũng cảm nhận lỗi, không gian lận trong học tập và luôn giữ vững lòng tự trọng của công dân nhí.',
    imageUrl: honestyCitadelImg,
    mapX: 82,
    mapY: 20,
    landmarkType: 'citadel',
    isLocked: true,
    unlockConditionText: 'Hoàn thành Cổng Chinh Phục của Thung Lũng Yêu Thương.',
    requiredPrevRealmId: 'realm-2',
    rewardCoins: 130,
    rewardXp: 170,
    badgeId: 'badge-honesty',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-3',
      title: 'Điểm cộng bị chấm nhầm',
      scenario:
        'Khi cô giáo trả bài kiểm tra 15 phút GDCD, em phát hiện cô cộng thừa cho em 1,5 điểm. Em đang rất muốn được điểm cao để khoe với bố mẹ.',
      realLifeTask:
        'Tự giác làm bài tập về nhà bằng chính sức mình trong suốt tuần này, không sao chép bài của bạn.',
      reflectionPrompt:
        'Theo em, vì sao dám nhận lỗi và nói đúng sự thật giúp mình được mọi người tin yêu hơn?',
      choices: [
        {
          id: 'pm-3-a',
          label: 'Chủ động báo lại với cô giáo để điều chỉnh về đúng số điểm thực tế của mình.',
          isOptimal: true,
          feedback:
            'Quá bản lĩnh! Giữ vững lòng tự trọng và trung thực giá trị hơn rất nhiều so với con điểm cộng nhầm.',
        },
        {
          id: 'pm-3-b',
          label: 'Im lặng cất bài đi vì đó là lỗi cộng điểm của cô chứ không phải mình gian lận.',
          isOptimal: false,
          feedback:
            'Biết nhầm nhưng cố tình giữ điểm không thuộc về mình là chưa thật sự trung thực và tự trọng.',
        },
        {
          id: 'pm-3-c',
          label: 'Khoe điểm cao với cả lớp rồi mới sửa sau.',
          isOptimal: false,
          feedback:
            'Cách làm này chỉ tạo áp lực giả tạo cho bản thân. Trung thực ngay từ đầu luôn nhẹ lòng nhất.',
        },
      ],
      rewardCoins: 45,
      rewardXp: 60,
    },
  },
  {
    id: 'realm-4',
    order: 4,
    name: 'Vương Quốc Giữ Chữ Tín',
    topic: 'Giữ chữ tín',
    subtitle: 'Vùng đất 4 · Quảng trường giao ước & Đền đài uy tín',
    description:
      'Xây dựng niềm tin bền vững qua việc coi trọng lời hứa, đúng hẹn, nói đi đôi với làm và có trách nhiệm với mọi cam kết trước tập thể.',
    imageUrl: trustValleyImg,
    mapX: 82,
    mapY: 46,
    landmarkType: 'valley',
    isLocked: true,
    unlockConditionText: 'Hoàn thành Cổng Chinh Phục của Thành Trì Trung Thực.',
    requiredPrevRealmId: 'realm-3',
    rewardCoins: 130,
    rewardXp: 175,
    badgeId: 'badge-trust',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-4',
      title: 'Lời hứa làm báo tường nhóm',
      scenario:
        'Em đã nhận trách nhiệm vẽ tranh minh họa cho tờ báo tường của nhóm vào tối thứ Sáu, nhưng đúng tối đó gia đình có việc đột xuất phải đi thăm ông bà.',
      realLifeTask:
        'Lập một danh sách 3 lời hứa nhỏ trong tuần (đi học đúng giờ, trả sách đúng hẹn, hoàn thành việc trực nhật) và thực hiện đủ 100%.',
      reflectionPrompt:
        'Em sẽ làm gì nếu lỡ hẹn vì lý do bất khả kháng để vẫn giữ được chữ tín và trách nhiệm với bạn bè?',
      choices: [
        {
          id: 'pm-4-a',
          label: 'Báo sớm cho nhóm trưởng, giải thích rõ lý do và cam kết hoàn thành trước sáng thứ Bảy để kịp tiến độ.',
          isOptimal: true,
          feedback:
            'Chuẩn mực người giữ chữ tín! Thông báo minh bạch, có phương án khắc phục và thực hiện đúng hẹn giúp cả nhóm luôn tin tưởng em.',
        },
        {
          id: 'pm-4-b',
          label: 'Tắt điện thoại, sáng hôm sau lên lớp mới bảo mình quên.',
          isOptimal: false,
          feedback:
            'Không báo trước làm cả nhóm bị động và đánh mất lòng tin của mọi người.',
        },
        {
          id: 'pm-4-c',
          label: 'Đẩy phần việc của mình sang cho bạn khác mà không hỏi ý kiến.',
          isOptimal: false,
          feedback:
            'Đùn đẩy trách nhiệm khiến đồng đội khó xử và làm rạn nứt chữ tín của chính em.',
        },
      ],
      rewardCoins: 45,
      rewardXp: 65,
    },
  },
  {
    id: 'realm-5',
    order: 5,
    name: 'Phố Trách Nhiệm',
    topic: 'Trách nhiệm với bản thân và xã hội',
    subtitle: 'Vùng đất 5 · Trường học, khu dân cư & Quảng trường cộng đồng',
    description:
      'Thực hiện tốt bổn phận với bản thân, gia đình, nhà trường và cộng đồng; biết lập kế hoạch học tập, làm chủ hành vi và đóng góp tích cực cho xã hội.',
    imageUrl: responsibilityCityImg,
    mapX: 30,
    mapY: 78,
    landmarkType: 'city',
    isLocked: true,
    unlockConditionText: 'Hoàn thành Cổng Chinh Phục của Vương Quốc Giữ Chữ Tín.',
    requiredPrevRealmId: 'realm-4',
    rewardCoins: 140,
    rewardXp: 185,
    badgeId: 'badge-responsibility',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-5',
      title: 'Kế hoạch công dân ưu tú cuối tuần',
      scenario:
        'Cuối tuần này em vừa có bài dự án nhóm GDCD, vừa được rủ tham gia dọn vệ sinh tuyến đường khu phố nhưng lại rất muốn chơi game cả buổi sáng.',
      realLifeTask:
        'Lập thời gian biểu cuối tuần cân bằng giữa học tập, phụ giúp gia đình và đóng góp cho cộng đồng.',
      reflectionPrompt:
        'Nêu 2 việc cụ thể thể hiện trách nhiệm của học sinh lớp 7 đối với gia đình và lớp học:',
      choices: [
        {
          id: 'pm-5-a',
          label: 'Sắp xếp thời gian hợp lý: sáng tham gia dọn vệ sinh khu phố, chiều hoàn thành bài dự án nhóm, tối mới giải trí 30 phút.',
          isOptimal: true,
          feedback:
            'Tuyệt đỉnh! Em biết quản lý thời gian, làm tròn bổn phận cá nhân và chung tay vì cộng đồng.',
        },
        {
          id: 'pm-5-b',
          label: 'Chơi game suốt cả ngày cuối tuần rồi tối Chủ nhật mới vội làm qua loa.',
          isOptimal: false,
          feedback:
            'Thiếu kỷ luật cá nhân khiến chất lượng học tập giảm sút và làm ảnh hưởng cả nhóm.',
        },
        {
          id: 'pm-5-c',
          label: 'Bỏ buổi lao động khu phố lẫn việc nhóm để ngủ bù.',
          isOptimal: false,
          feedback:
            'Trốn tránh nghĩa vụ chung làm mất đi cơ hội rèn luyện tinh thần trách nhiệm công dân.',
        },
      ],
      rewardCoins: 50,
      rewardXp: 70,
    },
  },
  {
    id: 'realm-6',
    order: 6,
    name: 'Miền Đất Di Sản',
    topic: 'Di sản văn hóa',
    subtitle: 'Vùng đất 6 · Văn Miếu, cổng Tam Quan & Bảo tàng văn hóa Việt Nam',
    description:
      'Khám phá kho tàng di sản văn hóa vật thể và phi vật thể Việt Nam tại quần thể Văn Miếu và bảo tàng; thực hành bảo tồn và quảng bá vẻ đẹp dân tộc.',
    imageUrl: heritageKingdomImg,
    mapX: 60,
    mapY: 78,
    landmarkType: 'kingdom',
    isLocked: true,
    unlockConditionText: 'Hoàn thành Cổng Chinh Phục của Phố Trách Nhiệm.',
    requiredPrevRealmId: 'realm-5',
    rewardCoins: 145,
    rewardXp: 195,
    badgeId: 'badge-heritage',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-6',
      title: 'Chuyến tham quan di tích lịch sử',
      scenario:
        'Trong buổi tham quan khu di tích cổ của địa phương, em thấy một nhóm bạn định viết tên kỷ niệm lên bức tường gạch cổ.',
      realLifeTask:
        'Tìm hiểu và giới thiệu với bạn cùng bàn 1 di sản văn hóa nổi tiếng của quê hương hoặc Việt Nam.',
      reflectionPrompt:
        'Học sinh lớp 7 có thể làm những việc cụ thể nào để góp phần bảo tồn di sản văn hóa?',
      choices: [
        {
          id: 'pm-6-a',
          label: 'Nhẹ nhàng khuyên các bạn dừng lại, giải thích việc viết vẽ sẽ làm hư hại di tích lịch sử và rủ chụp ảnh kỷ niệm đúng nơi quy định.',
          isOptimal: true,
          feedback:
            'Tuyệt vời! Em hành xử rất văn minh và góp phần trực tiếp bảo vệ di sản văn hóa vật thể.',
        },
        {
          id: 'pm-6-b',
          label: 'Thấy hay nên cũng ký tên mình bên cạnh để ghi dấu kỷ niệm.',
          isOptimal: false,
          feedback:
            'Viết, vẽ bậy lên di tích là hành vi xâm hại di sản văn hóa bị nghiêm cấm.',
        },
        {
          id: 'pm-6-c',
          label: 'Quay video đăng mạng để chê cười các bạn mà không ngăn cản.',
          isOptimal: false,
          feedback:
            'Ngăn chặn kịp thời để bảo vệ di tích quan trọng hơn việc quay clip đăng mạng.',
        },
      ],
      rewardCoins: 55,
      rewardXp: 75,
    },
  },
  {
    id: 'realm-7',
    order: 7,
    name: 'Đảo Sinh Thái',
    topic: 'Bảo vệ thiên nhiên',
    subtitle: 'Vùng đất 7 · Rừng xanh, thác nước, năng lượng sạch & Hải đăng',
    description:
      'Khám phá hệ sinh thái xanh với năng lượng gió, pin mặt trời, rừng cây và biển cả; chung tay bảo vệ thiên nhiên và ứng phó biến đổi khí hậu.',
    imageUrl: greenIslandImg,
    mapX: 84,
    mapY: 70,
    landmarkType: 'island',
    isLocked: true,
    unlockConditionText: 'Hoàn thành Cổng Chinh Phục của Miền Đất Di Sản.',
    requiredPrevRealmId: 'realm-6',
    rewardCoins: 160,
    rewardXp: 220,
    badgeId: 'badge-responsibility',
    gatePassPercent: 70,
    practicalMission: {
      id: 'pm-7',
      title: 'Chiến dịch không rác thải nhựa ở lớp',
      scenario:
        'Sau giờ sinh hoạt ngoại khóa tại công viên, khu vực của lớp vẫn còn nhiều chai nhựa và vỏ bánh kẹo rơi vãi dưới gốc cây.',
      realLifeTask:
        'Mang bình nước cá nhân thay chai nhựa dùng một lần và tắt các thiết bị điện khi rời khỏi phòng trong 3 ngày liên tiếp.',
      reflectionPrompt:
        'Nêu 2 thói quen xanh đơn giản em có thể duy trì mỗi ngày để bảo vệ thiên nhiên:',
      choices: [
        {
          id: 'pm-7-a',
          label: 'Kêu gọi các bạn cùng thu gom rác, phân loại chai nhựa tái chế và bỏ đúng thùng rác công viên.',
          isOptimal: true,
          feedback:
            'Hành động của một Đại sứ Xanh thực thụ! Việc phân loại rác giúp bảo vệ hệ sinh thái hiệu quả.',
        },
        {
          id: 'pm-7-b',
          label: 'Để đó vì công viên đã có cô chú lao công dọn dẹp.',
          isOptimal: false,
          feedback:
            'Giữ gìn cảnh quan thiên nhiên là trách nhiệm chung của mỗi công dân, không nên ỷ lại.',
        },
        {
          id: 'pm-7-c',
          label: 'Giấu rác vào bụi cây cho khuất mắt rồi về.',
          isOptimal: false,
          feedback:
            'Rác thải nhựa nằm trong bụi cây hàng trăm năm mới phân hủy, gây hại trực tiếp cho đất và sinh vật.',
        },
      ],
      rewardCoins: 60,
      rewardXp: 85,
    },
  },
];

export const INITIAL_LESSONS: LessonContent[] = [
  {
    id: 'lesson-1',
    realmId: 'realm-1',
    title: 'Bài 1: Tôn trọng sự khác biệt và sống hòa hợp',
    topic: 'Tôn trọng sự khác biệt',
    summary:
      'Mỗi người đều có ngoại hình, tính cách, sở thích, năng lực và nét văn hóa riêng. Tôn trọng sự khác biệt là biết lắng nghe, đón nhận điểm riêng tích cực của người khác mà không kỳ thị hay áp đặt.',
    keyPoints: [
      'Không chế giễu ngoại hình, giọng nói, hoàn cảnh gia đình hay sở thích lành mạnh của bạn bè.',
      'Tôn trọng sự khác biệt KHÔNG có nghĩa là đồng tình với hành vi sai trái, vi phạm đạo đức hay pháp luật.',
      'Biết đặt mình vào vị trí người khác để thấu hiểu, xây dựng tập thể lớp đoàn kết và bình đẳng.',
    ],
    imageUrl: respectVillageImg,
    videoTitle: 'Bài giảng minh họa: Sắc màu hòa hợp trong lớp học 7A',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    situations: [
      {
        id: 'sit-1-1',
        title: 'Sở thích đọc sách và thể thao',
        story:
          'Nam thích đá bóng sôi nổi, còn Huy thích vẽ tranh yên tĩnh. Khi thảo luận hoạt động ngoại khóa, Nam đã lắng nghe và đề xuất kết hợp cả giải bóng đá lẫn triển lãm tranh cổ động.',
        lessonTakeaway:
          'Khi biết tôn trọng sở thích riêng, sự khác biệt trở thành sức mạnh bổ trợ tuyệt vời cho tập thể.',
      },
      {
        id: 'sit-1-2',
        title: 'Ranh giới của sự tôn trọng',
        story:
          'Một bạn nói "tính mình thích nói tục, các bạn phải tôn trọng sự khác biệt". Cả lớp nhẹ nhàng phân tích rằng nói tục làm tổn thương người khác, không phải sự khác biệt tích cực.',
        lessonTakeaway:
          'Chỉ tôn trọng những khác biệt lành mạnh, không vi phạm chuẩn mực đạo đức và nội quy chung.',
      },
    ],
  },
  {
    id: 'lesson-2',
    realmId: 'realm-2',
    title: 'Bài 2: Yêu thương con người và sức mạnh của lòng nhân ái',
    topic: 'Yêu thương con người',
    summary:
      'Yêu thương con người là quan tâm, giúp đỡ, làm những điều tốt đẹp cho người khác, nhất là những người gặp khó khăn, hoạn nạn. Đó là truyền thống quý báu của dân tộc Việt Nam.',
    keyPoints: [
      'Biểu hiện qua lời nói lễ phép, sự lắng nghe, sẻ chia và sẵn sàng giúp đỡ người thân, bạn bè, cộng đồng.',
      'Trái với yêu thương con người là sự vô cảm, ích kỷ, thờ ơ trước nỗi đau của người khác.',
      'Yêu thương phải đi đôi với sự chân thành, đúng cách, không bao che cho khuyết điểm hay sai phạm.',
    ],
    imageUrl: loveForestImg,
    videoTitle: 'Câu chuyện nhân ái: Đôi bạn cùng tiến vượt mưa gió',
    situations: [
      {
        id: 'sit-2-1',
        title: 'Quỹ "Nụ cười đến trường"',
        story:
          'Biết tin các bạn học sinh vùng lũ bị ướt sách vở, chi đội 7A đã quyên góp sách giáo khoa cũ còn mới và trích tiền ăn sáng gửi tặng.',
        lessonTakeaway:
          'Hành động sẻ chia dù nhỏ bé nhưng xuất phát từ trái tim sẽ lan tỏa năng lượng tích cực rất lớn.',
      },
    ],
  },
  {
    id: 'lesson-3',
    realmId: 'realm-3',
    title: 'Bài 3: Trung thực, tự trọng và bản lĩnh công dân',
    topic: 'Trung thực và tự trọng',
    summary:
      'Trung thực là luôn tôn trọng sự thật, lẽ phải; tự trọng là biết coi trọng và giữ gìn phẩm cách, danh dự của chính mình trong học tập và cuộc sống hằng ngày.',
    keyPoints: [
      'Không quay cóp, gian lận trong thi cử; dũng cảm thừa nhận sai sót và sửa chữa.',
      'Sống ngay thẳng giúp nâng cao uy tín cá nhân, tạo dựng niềm tin bền vững trong tập thể.',
      'Phê phán hành vi nói dối, đổ lỗi cho người khác hoặc làm điều khuất tất vì lợi ích cá nhân.',
    ],
    imageUrl: honestyCitadelImg,
    situations: [
      {
        id: 'sit-3-1',
        title: 'Chiếc cửa kính vỡ ở hành lang',
        story:
          'Trong lúc đá cầu, Tuấn vô tình làm vỡ ô kính cửa sổ lớp khi không có ai nhìn thấy. Thay vì giấu giếm, Tuấn đã chủ động báo với cô chủ nhiệm và cùng bố sửa lại.',
        lessonTakeaway:
          'Dám chịu trách nhiệm ngay cả khi không ai giám sát là biểu hiện cao nhất của trung thực và tự trọng.',
      },
    ],
  },
  {
    id: 'lesson-4',
    realmId: 'realm-4',
    title: 'Bài 4: Giữ chữ tín trong học tập và giao tiếp',
    topic: 'Giữ chữ tín',
    summary:
      'Giữ chữ tín là coi trọng lòng tin của mọi người đối với mình, biết trọng lời hứa và tin tưởng nhau. Người giữ chữ tín luôn hoàn thành đúng nhiệm vụ và lời đã hứa.',
    keyPoints: [
      'Chỉ hứa những điều trong khả năng thực hiện; đã hứa thì phải nỗ lực làm bằng được.',
      'Đi học đúng giờ, trả đồ mượn đúng hẹn, hoàn thành phần việc nhóm theo đúng cam kết.',
      'Nếu gặp trở ngại bất khả kháng, cần chủ động thông báo sớm, xin lỗi chân thành và đề xuất hướng khắc phục.',
    ],
    imageUrl: trustValleyImg,
    situations: [
      {
        id: 'sit-4-1',
        title: 'Cuốn sách mượn ở thư viện',
        story:
          'Mai mượn cuốn sách lịch sử của bạn thân hẹn thứ Hai trả. Đọc xong vào tối Chủ nhật, Mai bọc lại bìa cẩn thận và mang trả đúng sáng thứ Hai.',
        lessonTakeaway:
          'Chữ tín được xây dựng từ chính những thói quen nhỏ hằng ngày.',
      },
    ],
  },
  {
    id: 'lesson-5',
    realmId: 'realm-5',
    title: 'Bài 5: Trách nhiệm với bản thân, gia đình và cộng đồng',
    topic: 'Trách nhiệm với bản thân và xã hội',
    summary:
      'Sống có trách nhiệm là chủ động hoàn thành tốt bổn phận học tập, rèn luyện kỹ năng tự bảo vệ bản thân, quan tâm giúp đỡ gia đình và tích cực tham gia hoạt động cộng đồng.',
    keyPoints: [
      'Trách nhiệm với bản thân: lập kế hoạch học tập, giữ gìn sức khỏe, nói không với tệ nạn xã hội và bạo lực học đường.',
      'Trách nhiệm với gia đình: lễ phép, chia sẻ công việc nhà, tiết kiệm chi tiêu hợp lý.',
      'Trách nhiệm với cộng đồng: tuân thủ luật giao thông, bảo vệ tài sản công, tham gia hoạt động thiện nguyện.',
    ],
    imageUrl: responsibilityCityImg,
    situations: [
      {
        id: 'sit-5-1',
        title: 'Ứng xử văn minh nơi công cộng',
        story:
          'Khi đi xe buýt đến trường, Hùng luôn xếp hàng ngay ngắn, giữ trật tự và nhường ghế cho cụ già cùng em nhỏ.',
        lessonTakeaway:
          'Ý thức trách nhiệm cộng đồng thể hiện rõ nhất ở sự tự giác trong từng hành động thường ngày.',
      },
    ],
  },
  {
    id: 'lesson-6',
    realmId: 'realm-6',
    title: 'Bài 6: Tự hào và bảo tồn di sản văn hóa Việt Nam',
    topic: 'Di sản văn hóa',
    summary:
      'Di sản văn hóa bao gồm di sản văn hóa vật thể (di tích lịch sử, danh lam thắng cảnh, cổ vật) và di sản văn hóa phi vật thể (dân ca, lễ hội, nghề thủ công, tiếng nói, chữ viết).',
    keyPoints: [
      'Di sản văn hóa kết tinh truyền thống lịch sử, bản sắc dân tộc và làm phong phú văn hóa nhân loại.',
      'Học sinh tham gia giữ gìn vệ sinh di tích, không viết vẽ bậy, tìm hiểu và giới thiệu nét đẹp văn hóa địa phương.',
      'Kịp thời báo cho người lớn hoặc cơ quan chức năng khi phát hiện hành vi xâm hại, buôn bán cổ vật trái phép.',
    ],
    imageUrl: heritageKingdomImg,
    situations: [
      {
        id: 'sit-6-1',
        title: 'Gìn giữ làn điệu dân ca quê hương',
        story:
          'Câu lạc bộ văn nghệ trường em mời nghệ nhân địa phương đến hướng dẫn hát dân ca Quan họ và Ca trù, giúp học sinh hiểu và yêu thêm di sản phi vật thể.',
        lessonTakeaway:
          'Bảo tồn di sản không chỉ là giữ gìn công trình cũ mà còn là tiếp nối sức sống văn hóa truyền thống.',
      },
    ],
  },
  {
    id: 'lesson-7',
    realmId: 'realm-7',
    title: 'Bài 7: Bảo vệ thiên nhiên và sống xanh bền vững',
    topic: 'Bảo vệ thiên nhiên',
    summary:
      'Thiên nhiên cung cấp không khí, nước sạch, lương thực và điều hòa khí hậu. Bảo vệ thiên nhiên là bảo vệ sự sống của chính con người hôm nay và mai sau.',
    keyPoints: [
      'Thực hiện nguyên tắc 3T: Tiết giảm (Reduce), Tái sử dụng (Reuse), Tái chế (Recycle).',
      'Tiết kiệm điện nước, trồng và chăm sóc cây xanh, không xả rác bừa bãi ra sông hồ, công viên.',
      'Lên án hành vi săn bắt động vật hoang dã, chặt phá rừng và xả thải gây ô nhiễm môi trường.',
    ],
    imageUrl: greenIslandImg,
    situations: [
      {
        id: 'sit-7-1',
        title: 'Góc xanh lớp học',
        story:
          'Lớp 7B tận dụng chai nhựa đã qua sử dụng để thiết kế vườn cây xanh treo ban công, vừa giảm rác thải vừa làm mát phòng học.',
        lessonTakeaway:
          'Sáng tạo xanh từ những việc nhỏ giúp môi trường học đường trong lành hơn mỗi ngày.',
      },
    ],
  },
];

// Toàn bộ 350 câu hỏi chuẩn chương trình GDCD Lớp 7 (đủ 50 câu cho mỗi bài học / vùng đất)
export const INITIAL_QUESTIONS: Question[] = [
  ...QUESTION_BANK_PART_1,
  ...QUESTION_BANK_PART_2,
];
export const ISLAND_BUILDINGS: IslandBuildingDef[] = [
  {
    id: 'island-cottage',
    name: 'Nhà Gỗ Công Dân',
    category: 'Công trình',
    priceCoins: 0,
    prosperity: 25,
    description: 'Ngôi nhà ấm áp mái ngói đất nung – trung tâm sinh hoạt trên hòn đảo riêng của em.',
    accentColor: '#D96342',
    secondaryColor: '#FFF2D6',
  },
  {
    id: 'island-sakura',
    name: 'Vườn Anh Đào Yêu Thương',
    category: 'Cảnh quan',
    priceCoins: 0,
    prosperity: 15,
    description: 'Cụm cây anh đào hồng rực đung đưa theo gió biển, mang lại không khí thanh bình.',
    accentColor: '#F47299',
    secondaryColor: '#FDE2EC',
  },
  {
    id: 'island-pine-grove',
    name: 'Rừng Thông Sinh Thái',
    category: 'Cảnh quan',
    priceCoins: 0,
    prosperity: 15,
    description: 'Rừng thông xanh nhiều tầng cùng thảm cỏ và đá rêu giúp thanh lọc không khí đảo.',
    accentColor: '#1E824C',
    secondaryColor: '#86EFAC',
  },
  {
    id: 'island-garden',
    name: 'Vườn Hoa Trái Tim',
    category: 'Cảnh quan',
    priceCoins: 45,
    prosperity: 22,
    description: 'Giàn hoa gỗ, thảm hoa rực rỡ và bướm bay biểu tượng cho lòng nhân ái.',
    accentColor: '#EC4899',
    secondaryColor: '#FCE7F3',
  },
  {
    id: 'island-fountain',
    name: 'Đài Phun Nước Trung Thực',
    category: 'Biểu tượng',
    priceCoins: 65,
    prosperity: 30,
    description: 'Đài phun nước đá cẩm thạch trong vắt với tinh thể ánh sáng lấp lánh ở quảng trường.',
    accentColor: '#0EA5E9',
    secondaryColor: '#E0F2FE',
  },
  {
    id: 'island-library',
    name: 'Thư Viện Tri Thức',
    category: 'Công trình',
    priceCoins: 85,
    prosperity: 40,
    description: 'Thư viện mái vòm xanh emerald với hàng trăm đầu sách GDCD và kỹ năng sống.',
    accentColor: '#0F766E',
    secondaryColor: '#FBD26B',
  },
  {
    id: 'island-treehouse',
    name: 'Nhà Cây Đèn Lồng',
    category: 'Công trình',
    priceCoins: 95,
    prosperity: 42,
    description: 'Ngôi nhà gỗ trên tán cổ thụ treo đèn lồng ấm áp sáng rực vào buổi tối.',
    accentColor: '#D97706',
    secondaryColor: '#FEF3C7',
  },
  {
    id: 'island-pavilion',
    name: 'Đình Làng Di Sản',
    category: 'Biểu tượng',
    priceCoins: 110,
    prosperity: 48,
    description: 'Kiến trúc mái cong truyền thống Việt Nam tôn vinh giá trị di sản văn hóa dân tộc.',
    accentColor: '#B91C1C',
    secondaryColor: '#FDE68A',
  },
  {
    id: 'island-turbine',
    name: 'Trạm Điện Gió Xanh',
    category: 'Công trình',
    priceCoins: 120,
    prosperity: 50,
    description: 'Cối xay gió sinh thái quay đều cùng tấm pin mặt trời cung cấp năng lượng sạch cho đảo.',
    accentColor: '#16A34A',
    secondaryColor: '#DCFCE7',
  },
  {
    id: 'island-clocktower',
    name: 'Tháp Đồng Hồ Chữ Tín',
    category: 'Biểu tượng',
    priceCoins: 140,
    prosperity: 58,
    description: 'Tháp đồng hồ đỉnh vàng nhắc nhở tinh thần đúng hẹn và giữ trọn lời hứa mỗi ngày.',
    accentColor: '#CA8A04',
    secondaryColor: '#FEF9C3',
  },
  {
    id: 'island-dock-boat',
    name: 'Bến Thuyền Khám Phá',
    category: 'Cảnh quan',
    priceCoins: 105,
    prosperity: 44,
    description: 'Cầu tàu gỗ vươn ra vịnh ngọc bích cùng thuyền buồm trắng sẵn sàng ra khơi.',
    accentColor: '#0369A1',
    secondaryColor: '#BAE6FD',
  },
  {
    id: 'island-lighthouse',
    name: 'Hải Đăng Trách Nhiệm',
    category: 'Biểu tượng',
    priceCoins: 165,
    prosperity: 70,
    description: 'Ngọn hải đăng sọc đỏ trắng chiếu tia sáng xoay quanh hòn đảo như kim chỉ nam công dân.',
    accentColor: '#DC2626',
    secondaryColor: '#FEF2F2',
  },
];

export function createStarterPersonalIsland(studentName = 'Nguyễn Bảo An'): PersonalIslandState {
  return {
    islandName: `Đảo Xanh của ${studentName.split(' ').slice(-2).join(' ')}`,
    theme: 'emerald',
    placements: [
      { plotId: 'plot-center', buildingId: 'island-cottage', level: 1, rotationQuarter: 0 },
      { plotId: 'plot-nw', buildingId: 'island-sakura', level: 1, rotationQuarter: 1 },
      { plotId: 'plot-ne', buildingId: 'island-pine-grove', level: 1, rotationQuarter: 0 },
    ],
  };
}

export function getIslandProsperityInfo(island: PersonalIslandState) {
  const totalProsperity = island.placements.reduce((sum, p) => {
    const def = ISLAND_BUILDINGS.find((b) => b.id === p.buildingId);
    return sum + (def ? def.prosperity * p.level : 15);
  }, 0);

  if (totalProsperity >= 360) {
    return { level: 5, title: 'Kỳ Quan Công Dân CIVORA', totalProsperity, nextTarget: 500 };
  }
  if (totalProsperity >= 240) {
    return { level: 4, title: 'Hòn Đảo Công Dân Kiểu Mẫu', totalProsperity, nextTarget: 360 };
  }
  if (totalProsperity >= 150) {
    return { level: 3, title: 'Thị Trấn Tri Thức Xanh', totalProsperity, nextTarget: 240 };
  }
  if (totalProsperity >= 85) {
    return { level: 2, title: 'Làng Xanh Bình Yên', totalProsperity, nextTarget: 150 };
  }
  return { level: 1, title: 'Ốc Đảo Khởi Đầu', totalProsperity, nextTarget: 85 };
}

export const INITIAL_SHOP_ITEMS: ShopItem[] = [
  // Công trình 3D xây dựng trên Đảo của tôi
  ...ISLAND_BUILDINGS.filter((b) => b.priceCoins > 0).map((b) => ({
    id: b.id,
    name: b.name,
    category: 'Công trình Đảo 3D' as const,
    priceCoins: b.priceCoins,
    description: `${b.description} (+${b.prosperity} điểm Thịnh vượng Đảo)`,
    previewColor: b.accentColor,
    previewAccent: b.secondaryColor,
    badgeLabel: b.category,
    islandBuildingId: b.id,
  })),
  {
    id: 'outfit-explorer',
    name: 'Áo khoác Nhà Thám Hiểm',
    category: 'Trang phục',
    priceCoins: 0,
    description: 'Trang phục khởi đầu thanh lịch với khăn quàng xanh ngọc CIVORA.',
    previewColor: '#0F766E',
    previewAccent: '#F59E0B',
    badgeLabel: 'Mặc định',
  },
  {
    id: 'outfit-forest-ranger',
    name: 'Áo choàng Kiểm Lâm Xanh',
    category: 'Trang phục',
    priceCoins: 90,
    description: 'Áo choàng lá biếc bảo vệ Rừng Yêu Thương và Đảo Xanh.',
    previewColor: '#15803D',
    previewAccent: '#86EFAC',
    badgeLabel: 'Hiếm',
  },
  {
    id: 'outfit-heritage-ao-dai',
    name: 'Áo Dài Hoa Sen Di Sản',
    category: 'Trang phục',
    priceCoins: 140,
    description: 'Thiết kế trang nhã lấy cảm hứng từ Vương Quốc Di Sản.',
    previewColor: '#B45309',
    previewAccent: '#FDE68A',
    badgeLabel: 'Đặc biệt',
  },
  {
    id: 'acc-golden-compass',
    name: 'La Bàn Vàng Trung Thực',
    category: 'Phụ kiện',
    priceCoins: 60,
    description: 'Chiếc la bàn luôn chỉ về phía sự thật và lẽ phải.',
    previewColor: '#D97706',
    previewAccent: '#FEF3C7',
    badgeLabel: 'Phụ kiện',
  },
  {
    id: 'acc-scholar-glasses',
    name: 'Kính Tri Thức Thông Thái',
    category: 'Phụ kiện',
    priceCoins: 75,
    description: 'Gọng kính tròn tinh tế giúp tăng cảm hứng giải đố GDCD.',
    previewColor: '#0284C7',
    previewAccent: '#E0F2FE',
    badgeLabel: 'Phụ kiện',
  },
  {
    id: 'acc-green-backpack',
    name: 'Balo Hành Trình Xanh',
    category: 'Phụ kiện',
    priceCoins: 110,
    description: 'Đựng trọn bản đồ, sổ tay việc tốt và huy hiệu chinh phục.',
    previewColor: '#059669',
    previewAccent: '#D1FAE5',
    badgeLabel: 'Cao cấp',
  },
  {
    id: 'avatar-explorer-boy',
    name: 'Minh Khôi · Nhà Thám Hiểm',
    category: 'Avatar',
    priceCoins: 0,
    description: 'Nhân vật linh vật chính thức của CIVORA với bản đồ ánh sáng.',
    previewColor: '#0D9488',
    previewAccent: '#FDE68A',
    badgeLabel: 'Mặc định',
  },
  {
    id: 'avatar-lotus-girl',
    name: 'Thảo Chi · Sứ Giả Hoa Sen',
    category: 'Avatar',
    priceCoins: 80,
    description: 'Nữ thám hiểm dịu dàng yêu văn hóa và lịch sử Việt Nam.',
    previewColor: '#EA580C',
    previewAccent: '#FED7AA',
    badgeLabel: 'Avatar',
  },
  {
    id: 'avatar-guardian',
    name: 'Gia Bảo · Hiệp Sĩ Công Dân',
    category: 'Avatar',
    priceCoins: 120,
    description: 'Người bảo vệ công bằng, chữ tín và tinh thần trách nhiệm.',
    previewColor: '#0369A1',
    previewAccent: '#BAE6FD',
    badgeLabel: 'Avatar',
  },
  {
    id: 'room-meadow',
    name: 'Lều Trại Đồng Cỏ Xanh',
    category: 'Không gian cá nhân',
    priceCoins: 0,
    description: 'Không gian nghỉ chân thoáng đãng giữa thảo nguyên CIVORA.',
    previewColor: '#ECFDF5',
    previewAccent: '#10B981',
    badgeLabel: 'Mặc định',
  },
  {
    id: 'room-treehouse',
    name: 'Nhà Cây Ánh Đèn Lồng',
    category: 'Không gian cá nhân',
    priceCoins: 130,
    description: 'Góc học tập ấm áp treo lơ lửng giữa Rừng Yêu Thương.',
    previewColor: '#FEF3C7',
    previewAccent: '#D97706',
    badgeLabel: 'Trang trí',
  },
  {
    id: 'room-observatory',
    name: 'Đài Quan Sát Hải Đăng',
    category: 'Không gian cá nhân',
    priceCoins: 180,
    description: 'Ngắm toàn cảnh quần đảo và đại dương xanh từ Thành Phố Trách Nhiệm.',
    previewColor: '#E0F2FE',
    previewAccent: '#0284C7',
    badgeLabel: 'Huyền thoại',
  },
];

export const INITIAL_CLASSES: CivoraClass[] = [
  {
    id: 'class-7a1',
    name: '7A1',
    grade: 'Lớp 7',
    classCode: 'CIVORA7A1',
    teacherName: 'Cô Nguyễn Minh Ngọc',
    students: [
      {
        id: 'st-1',
        studentCode: 'HS7A01',
        fullName: 'Trần Ngọc Hân',
        email: 'han.tn@truong.edu.vn',
        avatarId: 'avatar-lotus-girl',
        xp: 680,
        weeklyXp: 240,
        coins: 290,
        completedMissionsCount: 9,
        unlockedRealmIds: ['realm-1', 'realm-2', 'realm-3', 'realm-4'],
        completedRealmIds: ['realm-1', 'realm-2', 'realm-3'],
        avgScore: 9.2,
        status: 'Tốt',
      },
      {
        id: 'st-2',
        studentCode: 'HS7A02',
        fullName: 'Nguyễn Gia Huy',
        email: 'huy.ng@truong.edu.vn',
        avatarId: 'avatar-guardian',
        xp: 520,
        weeklyXp: 195,
        coins: 215,
        completedMissionsCount: 7,
        unlockedRealmIds: ['realm-1', 'realm-2', 'realm-3'],
        completedRealmIds: ['realm-1', 'realm-2'],
        avgScore: 8.6,
        status: 'Tốt',
      },
      {
        id: 'st-3',
        studentCode: 'HS7A03',
        fullName: 'Lê Phương Anh',
        email: 'anh.lp@truong.edu.vn',
        avatarId: 'avatar-explorer-boy',
        xp: 310,
        weeklyXp: 145,
        coins: 150,
        completedMissionsCount: 5,
        unlockedRealmIds: ['realm-1', 'realm-2'],
        completedRealmIds: ['realm-1'],
        avgScore: 7.8,
        status: 'Ổn định',
      },
      {
        id: 'st-4',
        studentCode: 'HS7A04',
        fullName: 'Phạm Đức Minh',
        email: 'minh.pd@truong.edu.vn',
        avatarId: 'avatar-explorer-boy',
        xp: 120,
        weeklyXp: 60,
        coins: 75,
        completedMissionsCount: 2,
        unlockedRealmIds: ['realm-1'],
        completedRealmIds: [],
        avgScore: 5.8,
        status: 'Cần hỗ trợ',
      },
      {
        id: 'st-5',
        studentCode: 'HS7A05',
        fullName: 'Vũ Khánh Linh',
        email: 'linh.vk@truong.edu.vn',
        avatarId: 'avatar-lotus-girl',
        xp: 85,
        weeklyXp: 40,
        coins: 55,
        completedMissionsCount: 1,
        unlockedRealmIds: ['realm-1'],
        completedRealmIds: [],
        avgScore: 5.2,
        status: 'Cần hỗ trợ',
      },
    ],
  },
  {
    id: 'class-7a2',
    name: '7A2',
    grade: 'Lớp 7',
    classCode: 'CIVORA7A2',
    teacherName: 'Cô Nguyễn Minh Ngọc',
    students: [
      {
        id: 'st-6',
        studentCode: 'HS7B01',
        fullName: 'Đặng Hoàng Nam',
        email: 'nam.dh@truong.edu.vn',
        avatarId: 'avatar-guardian',
        xp: 440,
        weeklyXp: 180,
        coins: 185,
        completedMissionsCount: 6,
        unlockedRealmIds: ['realm-1', 'realm-2', 'realm-3'],
        completedRealmIds: ['realm-1', 'realm-2'],
        avgScore: 8.4,
        status: 'Tốt',
      },
      {
        id: 'st-7',
        studentCode: 'HS7B02',
        fullName: 'Bùi Thảo Nguyên',
        email: 'nguyen.bt@truong.edu.vn',
        avatarId: 'avatar-lotus-girl',
        xp: 260,
        weeklyXp: 110,
        coins: 120,
        completedMissionsCount: 4,
        unlockedRealmIds: ['realm-1', 'realm-2'],
        completedRealmIds: ['realm-1'],
        avgScore: 7.6,
        status: 'Ổn định',
      },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    title: 'Ôn tập bài đã dạy: Tôn trọng sự khác biệt & Yêu thương con người',
    classId: 'class-7a1',
    taughtLessonIds: ['lesson-1', 'lesson-2'],
    questionIds: ['q-1-1', 'q-1-2', 'q-1-3', 'q-1-5', 'q-2-1', 'q-2-2', 'q-2-3'],
    timeLimitMinutes: 10,
    maxAttempts: 2,
    dueDate: '2026-12-20',
    rewardCoins: 60,
    rewardXp: 90,
    showInstantFeedback: true,
    shuffleQuestions: true,
    shuffleOptions: true,
    createdAt: '2026-12-08',
  },
];

export const INITIAL_WORKSPACE_DATA: CivoraWorkspaceData = {
  realms: INITIAL_REALMS,
  lessons: INITIAL_LESSONS,
  questions: INITIAL_QUESTIONS,
  assignments: INITIAL_ASSIGNMENTS,
  classes: INITIAL_CLASSES,
  shopItems: INITIAL_SHOP_ITEMS,
  leaderboardEnabled: true,
};

export function createInitialStudentProgress(
  studentName = 'Nguyễn Bảo An',
  classId = 'class-7a1',
  className = '7A1',
  uid = 'demo-student'
): StudentProgressState {
  return {
    uid,
    studentName,
    classId,
    className,
    avatarId: 'avatar-explorer-boy',
    coins: 200,
    xp: 160,
    weeklyXp: 160,
    unlockedRealmIds: ['realm-1', 'realm-2'],
    completedLessonIds: ['lesson-1'],
    completedPracticeRealmIds: [],
    completedPracticalRealmIds: [],
    completedGateRealmIds: [],
    claimedRewardKeys: ['lesson:lesson-1'],
    earnedBadgeIds: [],
    ownedItemIds: [
      'outfit-explorer',
      'avatar-explorer-boy',
      'room-meadow',
      'island-cottage',
      'island-sakura',
      'island-pine-grove',
    ],
    equippedOutfitId: 'outfit-explorer',
    equippedAccessoryId: '',
    equippedRoomId: 'room-meadow',
    coinHistory: [
      {
        id: 'tx-welcome',
        date: new Date().toLocaleDateString('vi-VN'),
        amount: 180,
        reason: 'Quà chào mừng gia nhập CIVORA – Thế giới Công dân Nhí',
      },
      {
        id: 'tx-lesson-1',
        date: new Date().toLocaleDateString('vi-VN'),
        amount: 20,
        reason: 'Hoàn thành Khám phá kiến thức: Miền Đất Tôn Trọng',
      },
    ],
    submissions: [],
    practicalSubmissions: [],
    dailyCheckInDate: '',
    currentMapRealmId: 'realm-1',
    personalIsland: createStarterPersonalIsland(studentName),
  };
}
