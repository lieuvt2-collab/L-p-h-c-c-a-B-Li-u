import { CognitiveLevel, Question } from './types';

type McqTuple = [
  prompt: string,
  options: [string, string, string, string],
  correctIndex: number,
  explanation: string,
  level?: CognitiveLevel,
  isScenario?: boolean,
];
type TfTuple = [prompt: string, correctBool: boolean, explanation: string, level?: CognitiveLevel];
type MultiTuple = [
  prompt: string,
  options: [string, string, string, string],
  correctIndices: number[],
  explanation: string,
  level?: CognitiveLevel,
];
type BlankTuple = [prompt: string, answers: string[], explanation: string, level?: CognitiveLevel];
type MatchTuple = [
  prompt: string,
  pairs: [string, string][],
  explanation: string,
  level?: CognitiveLevel,
];

export function buildRealmQuestions(
  realmNum: number,
  mcqs: McqTuple[],
  tfs: TfTuple[],
  multis: MultiTuple[],
  blanks: BlankTuple[],
  matches: MatchTuple[]
): Question[] {
  const realmId = `realm-${realmNum}`;
  const lessonId = `lesson-${realmNum}`;
  const out: Question[] = [];
  let seq = 1;

  for (const [prompt, options, correctIndex, explanation, level = 'Nhận biết', isScenario] of mcqs) {
    out.push({
      id: `q-${realmNum}-${seq++}`,
      realmId,
      lessonId,
      type: isScenario ? 'scenario' : 'mcq',
      cognitiveLevel: level,
      prompt,
      options,
      correctIndex,
      explanation,
      points: isScenario ? 15 : 10,
    });
  }
  for (const [prompt, correctBool, explanation, level = 'Thông hiểu'] of tfs) {
    out.push({
      id: `q-${realmNum}-${seq++}`,
      realmId,
      lessonId,
      type: 'true-false',
      cognitiveLevel: level,
      prompt,
      correctBool,
      explanation,
      points: 10,
    });
  }
  for (const [prompt, options, correctIndices, explanation, level = 'Thông hiểu'] of multis) {
    out.push({
      id: `q-${realmNum}-${seq++}`,
      realmId,
      lessonId,
      type: 'multi-select',
      cognitiveLevel: level,
      prompt,
      options,
      correctIndices,
      explanation,
      points: 15,
    });
  }
  for (const [prompt, blankAnswers, explanation, level = 'Nhận biết'] of blanks) {
    out.push({
      id: `q-${realmNum}-${seq++}`,
      realmId,
      lessonId,
      type: 'fill-blank',
      cognitiveLevel: level,
      prompt,
      blankAnswers,
      explanation,
      points: 10,
    });
  }
  for (const [prompt, pairs, explanation, level = 'Thông hiểu'] of matches) {
    const qIdx = seq++;
    out.push({
      id: `q-${realmNum}-${qIdx}`,
      realmId,
      lessonId,
      type: 'matching',
      cognitiveLevel: level,
      prompt,
      matchingPairs: pairs.map(([left, right], i) => ({
        id: `m-${realmNum}-${qIdx}-${i + 1}`,
        left,
        right,
      })),
      explanation,
      points: 15,
    });
  }
  return out;
}

// ============================================================================
// BÀI 1 (realm-1): TÔN TRỌNG SỰ KHÁC BIỆT — ĐỦ 50 CÂU HỎI
// (28 MCQ/Scenario + 10 True/False + 5 Multi-select + 4 Fill-blank + 3 Matching)
// ============================================================================
const REALM_1_QUESTIONS: Question[] = buildRealmQuestions(
  1,
  [
    ['Hành vi nào sau đây thể hiện sự tôn trọng sự khác biệt của người khác?', ['Lắng nghe ý kiến của bạn dù bạn có góc nhìn khác mình.', 'Cười nhạo giọng nói vùng miền của bạn mới chuyển lớp.', 'Ép bạn thân phải thích cùng một môn thể thao với mình.', 'Không chơi với bạn vì hoàn cảnh gia đình bạn khó khăn.'], 0, 'Tôn trọng sự khác biệt bắt đầu từ sự lắng nghe chân thành, không kỳ thị hay áp đặt.', 'Nhận biết'],
    ['Sự khác biệt giữa con người với nhau KHÔNG bao gồm yếu tố nào dưới đây?', ['Ngoại hình và giọng nói.', 'Sở thích và năng khiếu cá nhân.', 'Quyền được đối xử bình đẳng trước pháp luật.', 'Phong tục tập quán văn hóa vùng miền.'], 2, 'Mọi người có thể khác nhau về ngoại hình, sở thích, văn hóa nhưng đều bình đẳng về quyền con người.', 'Nhận biết'],
    ['Ý nghĩa quan trọng nhất của việc tôn trọng sự khác biệt trong tập thể lớp là gì?', ['Giúp mọi người đều giống hệt nhau về tính cách.', 'Xây dựng môi trường hòa đồng, đoàn kết và phát huy thế mạnh mỗi bạn.', 'Để không ai dám đưa ra ý kiến phản biện.', 'Giúp giảm thời gian thảo luận nhóm.'], 1, 'Tôn trọng sự khác biệt tạo nên sự đoàn kết, tự tin và phát huy sáng tạo của từng thành viên.', 'Nhận biết'],
    ['Câu nói nào dưới đây thể hiện thái độ đúng đắn về sự khác biệt?', ['Khác mình là sai và cần sửa cho giống mình.', 'Mỗi người là một sắc màu riêng góp phần làm cuộc sống phong phú.', 'Chỉ nên kết bạn với người có cùng sở thích.', 'Người hướng nội thì không thể đóng góp cho tập thể.'], 1, 'Mỗi cá nhân có nét riêng tích cực góp phần làm tập thể đa dạng và giàu sức mạnh.', 'Nhận biết'],
    ['Trong các hành vi sau, hành vi nào là kỳ thị, thiếu tôn trọng sự khác biệt?', ['Khen ngợi nét đẹp trang phục truyền thống của bạn dân tộc thiểu số.', 'Đặt biệt danh miệt thị ngoại hình của bạn cùng lớp.', 'Hỏi thăm lịch sự về lễ hội quê hương của bạn.', 'Cùng bạn tìm hiểu cách học mới hiệu quả hơn.'], 1, 'Đặt biệt danh miệt thị ngoại hình làm tổn thương lòng tự trọng và vi phạm chuẩn mực tôn trọng.', 'Nhận biết'],
    ['Chúng ta cần tôn trọng những sự khác biệt có đặc điểm nào?', ['Mọi hành vi kể cả gây hại cho người khác.', 'Những khác biệt lành mạnh, tích cực, không trái đạo đức và pháp luật.', 'Chỉ những khác biệt của người giàu có.', 'Những thói quen vi phạm nội quy trường lớp.'], 1, 'Chỉ tôn trọng những khác biệt tích cực, không xâm hại quyền lợi người khác và phù hợp chuẩn mực xã hội.', 'Thông hiểu'],
    ['Vì sao không nên chế giễu bạn có giọng nói địa phương khác với đa số lớp?', ['Vì giọng nói là nét đa dạng văn hóa vùng miền đáng trân trọng.', 'Vì sợ bị cô giáo phạt điểm.', 'Vì bạn đó có thể học giỏi hơn mình.', 'Vì mọi người đều phải nói giọng giống nhau.'], 0, 'Giọng nói vùng miền là một phần bản sắc văn hóa Việt Nam, cần được trân trọng.', 'Thông hiểu'],
    ['Khi thấy bạn thích vẽ tranh còn mình thích đá bóng, em nên có thái độ nào?', ['Chê sở thích vẽ tranh là nhàm chán.', 'Tôn trọng sở thích của bạn và động viên bạn phát huy năng khiếu.', 'Ép bạn ra sân đá bóng cho giống mình.', 'Không chơi với bạn nữa.'], 1, 'Mỗi người có đam mê riêng lành mạnh; tôn trọng nhau giúp tình bạn bền chặt hơn.', 'Nhận biết'],
    ['Thái độ nào giúp em hiểu đúng hơn về một bạn có tính cách trầm lặng?', ['Cho rằng bạn kiêu căng, khó gần.', 'Kiên nhẫn lắng nghe và tạo cơ hội để bạn chia sẻ theo cách thoải mái.', 'Bỏ qua bạn trong mọi hoạt động nhóm.', 'Trêu chọc để bạn phải nói nhiều lên.'], 1, 'Người trầm lặng có thế mạnh riêng; sự kiên nhẫn và lắng nghe giúp bạn mở lòng.', 'Thông hiểu'],
    ['Khi hợp tác nhóm với những bạn có phong cách làm việc khác nhau, điều gì tạo nên thành công?', ['Bắt cả nhóm làm theo duy nhất một người.', 'Phân công việc phù hợp sở trường từng bạn và tôn trọng ý kiến chung.', 'Tách nhóm thành từng cá nhân làm riêng.', 'Chỉ chọn người thân thiết nhất phát biểu.'], 1, 'Phân công theo thế mạnh giúp biến sự khác biệt thành sức mạnh tập thể.', 'Thông hiểu'],
    ['Hành vi nào sau đây thể hiện sự bình đẳng trong tôn trọng sự khác biệt?', ['Ưu tiên nghe ý kiến bạn học giỏi, bỏ qua ý kiến bạn học trung bình.', 'Tạo cơ hội công bằng để mọi thành viên cùng đóng góp ý kiến.', 'Chỉ mời các bạn nam tham gia lãnh đạo nhóm.', 'Đánh giá giá trị của bạn dựa trên quần áo bạn mặc.'], 1, 'Bình đẳng nghĩa là mọi thành viên đều có quyền được lắng nghe và tôn trọng như nhau.', 'Thông hiểu'],
    ['Khi bạn có quan điểm tranh luận khác mình trong giờ Văn, em nên phản hồi ra sao?', ['Ngắt lời và khẳng định bạn hiểu sai hoàn toàn.', 'Lắng nghe hết lập luận của bạn rồi trao đổi lịch sự bằng dẫn chứng.', 'Cười lớn để cả lớp chú ý.', 'Im lặng và từ đó không nói chuyện với bạn.'], 1, 'Tranh luận văn minh dựa trên lắng nghe và lý lẽ thể hiện bản lĩnh tôn trọng sự khác biệt.', 'Vận dụng'],
    ['Sự đa dạng văn hóa giữa 54 dân tộc Việt Nam mang lại giá trị nào?', ['Gây chia rẽ giữa các địa phương.', 'Tạo nên bản sắc văn hóa dân tộc phong phú, đậm đà và gắn kết.', 'Làm học sinh khó hòa nhập với nhau.', 'Không có tác động gì đến đời sống.'], 1, '54 dân tộc anh em tạo nên bức tranh văn hóa đa dạng, thống nhất và giàu bản sắc.', 'Nhận biết'],
    ['Biểu hiện nào KHÔNG thuộc phạm vi tôn trọng sự khác biệt?', ['Tôn trọng tín ngưỡng lành mạnh của bạn bè.', 'Bao che cho bạn thường xuyên bắt nạt học sinh lớp dưới.', 'Tôn trọng khẩu vị ăn uống riêng của từng người.', 'Tôn trọng cách ghi chép bài sáng tạo của bạn.'], 1, 'Bắt nạt học đường là hành vi sai trái, cần ngăn chặn chứ không phải sự khác biệt đáng tôn trọng.', 'Thông hiểu'],
    ['Điều gì xảy ra nếu một lớp học thiếu sự tôn trọng lẫn nhau?', ['Các bạn càng thêm cởi mở và sáng tạo.', 'Dễ phát sinh mâu thuẫn, chia rẽ và khiến nhiều bạn tự ti, thu mình.', 'Mọi người tự động học giỏi hơn.', 'Không ảnh hưởng gì đến thành tích chung.'], 1, 'Thiếu tôn trọng gây tổn thương tâm lý, làm mất đoàn kết và kìm hãm sự phát triển.', 'Thông hiểu'],
    ['Khi tiếp xúc với bạn khuyết tật trong trường, cách ứng xử nhân văn và tôn trọng nhất là gì?', ['Nhìn chằm chằm và bàn tán sau lưng.', 'Đối xử thân thiện, bình đẳng và hỗ trợ vừa đủ khi bạn cần.', 'Tách bạn ra khỏi mọi hoạt động tập thể.', 'Làm thay bạn tất cả mọi việc kể cả việc bạn tự làm tốt.'], 1, 'Tôn trọng người khuyết tật là đối xử bình đẳng, chân thành và hỗ trợ đúng lúc.', 'Vận dụng'],
    ['Một bạn mới chuyển từ vùng núi xuống thành phố còn rụt rè trong giao tiếp. Em nên làm gì?', ['Đợi bạn tự làm quen rồi mới nói chuyện.', 'Chủ động chào hỏi thân thiện, giới thiệu lớp học và rủ bạn cùng tham gia trò chơi.', 'Hỏi những câu tò mò về hoàn cảnh gia đình để trêu đùa.', 'Nhắc nhở bạn phải đổi giọng ngay.'], 1, 'Sự cởi mở và thân thiện giúp bạn mới tự tin hòa nhập và cảm nhận được sự tôn trọng.', 'Vận dụng', true],
    ['Trong nhóm thảo luận, bạn An đề xuất trình bày bằng sơ đồ tư duy khác cách làm slide thông thường. Em xử lý thế nào?', ['Gạt bỏ ngay vì sợ mất thời gian.', 'Mời An nêu ưu điểm của sơ đồ tư duy rồi cả nhóm cùng chọn phương án tối ưu.', 'Để An tự làm một mình.', 'Chê ý tưởng của An là lập dị.'], 1, 'Đánh giá khách quan ý tưởng mới giúp tôn trọng sáng tạo và nâng cao chất lượng bài nhóm.', 'Vận dụng', true],
    ['Bạn Minh thuận tay trái nên viết chữ hơi nghiêng khác các bạn. Một số bạn cười trêu. Em sẽ làm gì?', ['Cười hùa theo cho vui.', 'Giải thích rằng thuận tay trái là đặc điểm tự nhiên bình thường và khuyên các bạn dừng trêu chọc.', 'Khuyên Minh tập viết tay phải cho giống mọi người.', 'Im lặng bỏ đi để khỏi liên quan.'], 1, 'Lên tiếng bảo vệ bạn trước lời trêu chọc thể hiện tinh thần tôn trọng sự khác biệt rõ nét.', 'Vận dụng', true],
    ['Trong bữa ăn bán trú, bạn Hoa không ăn được hành lá nên gắp ra gọn gàng. Em nên ứng xử thế nào?', ['Chê Hoa kén ăn và ép bạn phải ăn.', 'Tôn trọng khẩu vị riêng của bạn, không bình phẩm hay trêu chọc.', 'Nói với cả bàn để mọi người cười.', 'Bỏ thêm hành vào bát bạn cho vui.'], 1, 'Khẩu vị ăn uống là sở thích cá nhân lành mạnh, cần được tôn trọng.', 'Vận dụng', true],
    ['Khi lớp tổ chức ngày hội văn hóa, bạn Lan muốn mặc trang phục truyền thống dân tộc Tày nhưng ngại bị chú ý. Em nói gì với Lan?', ['Khuyên Lan mặc đồng phục cho đỡ khác biệt.', 'Khích lệ Lan tự tin mặc vì đó là nét đẹp văn hóa rất đáng tự hào của dân tộc.', 'Bảo Lan chỉ nên chụp ảnh ở nhà.', 'Nói trang phục đó không hợp trường thành phố.'], 1, 'Khích lệ bạn tự hào về bản sắc dân tộc giúp lan tỏa tinh thần tôn trọng đa dạng văn hóa.', 'Vận dụng', true],
    ['Trên nhóm chat lớp, có bạn gửi ảnh chế trêu ngoại hình một bạn cùng khối. Em xử lý ra sao?', ['Thả biểu tượng cười vì thấy hài hước.', 'Nhắn tin nhắc bạn gỡ ảnh vì trêu ngoại hình là thiếu tôn trọng và dễ gây tổn thương.', 'Chia sẻ tiếp sang nhóm khác.', 'Lưu ảnh lại làm kỷ niệm.'], 1, 'Không tiếp tay cho bắt nạt mạng và biết góp ý kịp thời là ứng xử công dân số văn minh.', 'Vận dụng cao', true],
    ['Hai bạn thân tranh cãi gay gắt chỉ vì một bạn thích nhạc dân ca, một bạn thích nhạc hiện đại. Em khuyên hai bạn thế nào?', ['Chọn một thể loại duy nhất để cả hai cùng nghe.', 'Khuyên hai bạn tôn trọng gu âm nhạc riêng và có thể thử nghe để hiểu thêm sở thích của nhau.', 'Đứng về phía bạn nào thích giống mình.', 'Khuyên hai bạn nghỉ chơi vì không hợp nhau.'], 1, 'Gu thẩm mỹ khác nhau không cản trở tình bạn nếu cả hai biết tôn trọng và cởi mở.', 'Vận dụng', true],
    ['Một bạn có thói quen hay đi học muộn và nói: "Đó là phong cách khác biệt của mình, mọi người phải tôn trọng". Em nhận xét thế nào?', ['Đồng ý vì ai cũng có quyền khác biệt.', 'Phân tích nhẹ nhàng rằng đi học muộn là vi phạm nội quy, ảnh hưởng tập thể chứ không phải khác biệt tích cực.', 'Mặc kệ bạn muốn đi giờ nào thì đi.', 'Bắt chước đi muộn giống bạn.'], 1, 'Tôn trọng sự khác biệt luôn có giới hạn: không chấp nhận hành vi vi phạm nội quy, đạo đức.', 'Vận dụng cao', true],
    ['Khi bình chọn tiết mục văn nghệ lớp, nhóm thích múa truyền thống và nhóm thích nhảy hiện đại không thống nhất được. Cách giải quyết hay nhất là gì?', ['Để lớp trưởng quyết định theo ý mình.', 'Tổ chức trao đổi dân chủ, tìm phương án kết hợp múa truyền thống với nhịp điệu hiện đại hoặc luân phiên biểu diễn.', 'Hủy luôn tiết mục của cả lớp.', 'Chia lớp làm hai phe không hỗ trợ nhau.'], 1, 'Kết hợp hài hòa các thế mạnh thể hiện tư duy tôn trọng sự khác biệt ở mức vận dụng cao.', 'Vận dụng cao', true],
    ['Thái độ nào giúp em rèn luyện thói quen tôn trọng sự khác biệt mỗi ngày?', ['Luôn phán xét người khác ngay từ cái nhìn đầu tiên.', 'Đặt mình vào vị trí người khác để lắng nghe và thấu hiểu trước khi đánh giá.', 'Chỉ giao tiếp với người giống mình.', 'Thay đổi bản thân hoàn toàn để làm vừa lòng số đông.'], 1, 'Sự thấu cảm và lắng nghe không định kiến là chìa khóa của lòng tôn trọng.', 'Thông hiểu'],
    ['Khi thấy bạn có cách giải bài Toán khác thầy cô nhưng vẫn ra kết quả đúng và hợp lý, em nên làm gì?', ['Cho rằng cách đó sai vì không giống sách mẫu.', 'Trân trọng tư duy sáng tạo của bạn và học hỏi thêm góc nhìn mới.', 'Khuyên bạn xóa đi làm lại cho giống cả lớp.', 'Cười vì bạn làm dài hơn.'], 1, 'Khuyến khích tư duy độc lập và cách làm sáng tạo giúp mọi người cùng tiến bộ.', 'Vận dụng', true],
    ['Khẩu hiệu nào phù hợp nhất với tinh thần của Miền Đất Tôn Trọng?', ['Giống nhau mới là bạn tốt.', 'Tôn trọng khác biệt – Gắn kết yêu thương.', 'Mạnh ai nấy sống, không cần quan tâm nhau.', 'Luôn làm theo số đông trong mọi việc.'], 1, 'Tôn trọng khác biệt là nền tảng để xây dựng tập thể gắn kết và nhân văn.', 'Nhận biết'],
  ],
  [
    ['Nhận định sau Đúng hay Sai: "Tôn trọng sự khác biệt có nghĩa là phải đồng tình với cả những thói quen xấu hoặc hành vi vi phạm nội quy của bạn."', false, 'Sai. Chỉ tôn trọng những khác biệt tích cực, lành mạnh; cần góp ý thẳng thắn trước hành vi sai trái.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Mỗi học sinh đều có điểm mạnh riêng về học tập, nghệ thuật hoặc thể thao đáng được ghi nhận."', true, 'Đúng. Công nhận điểm mạnh riêng giúp mỗi bạn tự tin phát triển bản thân.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Trêu đùa về chiều cao, cân nặng của bạn chỉ để tạo tiếng cười không phải là thiếu tôn trọng."', false, 'Sai. Chế giễu ngoại hình (body shaming) gây tổn thương sâu sắc và thể hiện sự thiếu tôn trọng.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Tôn trọng sự khác biệt giúp mở rộng tầm hiểu biết vì ta học được nhiều góc nhìn mới từ người khác."', true, 'Đúng. Lắng nghe góc nhìn khác giúp mỗi người hoàn thiện tư duy và giàu vốn sống hơn.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Người có hoàn cảnh gia đình khó khăn không cần được tôn trọng ngang bằng với các bạn khác."', false, 'Sai. Mọi công dân đều bình đẳng về nhân phẩm và xứng đáng được tôn trọng như nhau.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Giữ bản sắc riêng tích cực của bản thân cũng là một phần của việc tôn trọng sự khác biệt."', true, 'Đúng. Em vừa tôn trọng nét riêng của người khác vừa tự tin giữ gìn giá trị tốt đẹp của chính mình.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Chỉ cần tôn trọng người lớn tuổi, còn với bạn bè cùng trang lứa thì không cần."', false, 'Sai. Sự tôn trọng cần được thể hiện với tất cả mọi người không phân biệt tuổi tác.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Trong tranh luận học tập, phản biện ý kiến bằng thái độ lịch sự vẫn thể hiện sự tôn trọng bạn."', true, 'Đúng. Khác ý kiến nhưng trao đổi văn minh, tôn trọng lập luận của nhau là biểu hiện đẹp.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Tôn trọng phong tục tập quán tốt đẹp của các dân tộc khác góp phần củng cố khối đại đoàn kết toàn dân tộc."', true, 'Đúng. Tôn trọng văn hóa các dân tộc giúp xã hội hòa hợp và đoàn kết vững bền.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Nếu một bạn có sở thích khác số đông thì bạn đó nên che giấu đi để khỏi bị cô lập."', false, 'Sai. Sở thích lành mạnh xứng đáng được tôn trọng; tập thể cần cởi mở đón nhận sự đa dạng.', 'Vận dụng'],
  ],
  [
    ['Chọn TẤT CẢ những biểu hiện tích cực của tinh thần tôn trọng sự khác biệt:', ['Tôn trọng phong tục tập quán tốt đẹp của các dân tộc anh em.', 'Khuyến khích bạn phát huy năng khiếu riêng trong hoạt động nhóm.', 'Đặt biệt danh trêu chọc ngoại hình của bạn cùng lớp.', 'Đối xử bình đẳng với mọi thành viên trong tập thể.'], [0, 1, 3], 'Tôn trọng văn hóa, khuyến khích năng khiếu và đối xử bình đẳng là những biểu hiện tích cực.', 'Thông hiểu'],
    ['Chọn TẤT CẢ những hành vi THIẾU tôn trọng sự khác biệt cần phê phán:', ['Kỳ thị bạn có hoàn cảnh khó khăn.', 'Cười nhạo giọng nói vùng miền của bạn mới chuyển trường.', 'Lắng nghe bạn trình bày phương pháp học mới.', 'Cô lập bạn chỉ vì bạn có tính cách hướng nội.'], [0, 1, 3], 'Kỳ thị, cười nhạo giọng nói và cô lập bạn đều là hành vi thiếu tôn trọng.', 'Thông hiểu'],
    ['Chọn TẤT CẢ các lợi ích khi lớp học thực hành tốt sự tôn trọng lẫn nhau:', ['Các bạn tự tin phát biểu và sáng tạo hơn.', 'Giảm xung đột và mâu thuẫn không đáng có.', 'Mọi học sinh đều phải có chung một sở thích duy nhất.', 'Tập thể lớp thêm đoàn kết, gắn bó.'], [0, 1, 3], 'Tôn trọng giúp lớp học tự tin, ít xung đột và đoàn kết mà vẫn giữ được nét riêng.', 'Thông hiểu'],
    ['Chọn TẤT CẢ những cách ứng xử văn minh khi bạn có ý kiến trái chiều với mình:', ['Lắng nghe trọn vẹn không ngắt lời.', 'Tìm điểm hợp lý trong ý kiến của bạn.', 'Dùng lời lẽ xúc phạm cá nhân bạn.', 'Trình bày quan điểm của mình bình tĩnh, có dẫn chứng.'], [0, 1, 3], 'Lắng nghe, ghi nhận điểm hợp lý và phản hồi lịch sự là kỹ năng giao tiếp tôn trọng.', 'Vận dụng'],
    ['Chọn TẤT CẢ những sự khác biệt tích cực cần được trân trọng:', ['Phong cách học tập sáng tạo.', 'Sở thích đọc sách, chơi nhạc cụ, thể thao lành mạnh.', 'Thói quen xả rác bừa bãi nơi công cộng.', 'Nét đẹp văn hóa ẩm thực và trang phục các vùng miền.'], [0, 1, 3], 'Xả rác bừa bãi là hành vi xấu, không phải sự khác biệt đáng tôn trọng.', 'Vận dụng'],
  ],
  [
    ['Điền từ thích hợp: "Tôn trọng sự khác biệt giúp mỗi người tự tin phát huy điểm mạnh và xây dựng tập thể ____." (2 tiếng, bắt đầu bằng chữ đ)', ['đoàn kết', 'doan ket'], 'Khi biết tôn trọng lẫn nhau, tập thể sẽ gắn bó và đoàn kết bền vững.', 'Nhận biết'],
    ['Điền từ thích hợp: "Mọi người dù khác nhau về ngoại hình hay hoàn cảnh đều xứng đáng được đối xử ____." (2 tiếng, bắt đầu bằng chữ b)', ['bình đẳng', 'binh dang'], 'Tôn trọng sự khác biệt gắn liền với nguyên tắc đối xử bình đẳng.', 'Nhận biết'],
    ['Điền từ thích hợp: "Trước khi đánh giá ý kiến khác mình, chúng ta cần kiên nhẫn ____." (2 tiếng, bắt đầu bằng chữ l)', ['lắng nghe', 'lang nghe'], 'Lắng nghe là bước đầu tiên để thấu hiểu và tôn trọng người khác.', 'Nhận biết'],
    ['Điền từ thích hợp: "Không nên dùng lời lẽ chê bai hay ____ ngoại hình của bạn bè." (2 tiếng, bắt đầu bằng chữ c hoặc m)', ['chế giễu', 'che gieu', 'miệt thị', 'miet thi', 'trêu chọc', 'treu choc'], 'Chế giễu hay miệt thị ngoại hình gây tổn thương và trái với tinh thần tôn trọng.', 'Thông hiểu'],
  ],
  [
    ['Ghép mỗi tình huống bên trái với cách ứng xử thể hiện sự tôn trọng bên phải:', [['Bạn mới nói giọng địa phương khác lớp', 'Lắng nghe thân thiện và giúp bạn làm quen'], ['Bạn có ý tưởng vẽ báo tường mới lạ', 'Mời bạn chia sẻ và góp ý xây dựng'], ['Bạn rủ nói xấu một bạn khác trong lớp', 'Từ chối nhẹ nhàng và khuyên không nên phán xét']], 'Tôn trọng luôn đi kèm thái độ thiện chí và công bằng.', 'Thông hiểu'],
    ['Ghép khái niệm bên trái với ví dụ phù hợp bên phải:', [['Khác biệt về sở thích', 'Bạn thích cờ vua, mình thích cầu lông'], ['Khác biệt về văn hóa', 'Trang phục và lễ hội truyền thống các dân tộc'], ['Hành vi không phải khác biệt tích cực', 'Cố tình vi phạm nội quy giờ học']], 'Cần phân biệt rõ nét riêng tích cực với hành vi vi phạm chuẩn mực.', 'Thông hiểu'],
    ['Ghép thái độ bên trái với kết quả tương ứng bên phải:', [['Lắng nghe không định kiến', 'Tình bạn tin cậy và cởi mở'], ['Chế giễu, kỳ thị người khác', 'Gây tổn thương và chia rẽ tập thể'], ['Phân công theo sở trường riêng', 'Nhóm học tập đạt hiệu quả cao']], 'Thái độ ứng xử quyết định chất lượng các mối quan hệ trong tập thể.', 'Vận dụng'],
  ]
);

// ============================================================================
// BÀI 2 (realm-2): YÊU THƯƠNG CON NGƯỜI — ĐỦ 50 CÂU HỎI
// ============================================================================
const REALM_2_QUESTIONS: Question[] = buildRealmQuestions(
  2,
  [
    ['Câu tục ngữ nào sau đây nói về truyền thống yêu thương con người của dân tộc Việt Nam?', ['Lá lành đùm lá rách.', 'Có công mài sắt, có ngày nên kim.', 'Một chữ cũng là thầy, nửa chữ cũng là thầy.', 'Đi một ngày đàng, học một sàng khôn.'], 0, '"Lá lành đùm lá rách" khuyên con người che chở, đùm bọc nhau khi gặp khó khăn.', 'Nhận biết'],
    ['Yêu thương con người được hiểu đúng nhất là gì?', ['Chỉ quan tâm đến người có thể giúp lại mình.', 'Quan tâm, đồng cảm, giúp đỡ và làm điều tốt đẹp cho người khác, nhất là khi họ gặp khó khăn.', 'Làm thay người khác tất cả mọi việc kể cả việc sai.', 'Nói lời ngọt ngào nhưng không bao giờ hành động.'], 1, 'Yêu thương con người là sự quan tâm chân thành, sẻ chia và sẵn sàng giúp đỡ.', 'Nhận biết'],
    ['Câu ca dao "Bầu ơi thương lấy bí cùng / Tuy rằng khác giống nhưng chung một giàn" khuyên chúng ta điều gì?', ['Chỉ yêu thương người trong cùng gia đình.', 'Đoàn kết, yêu thương và đùm bọc đồng bào, mọi người xung quanh.', 'Trồng nhiều bầu bí trong vườn.', 'Không nên chơi với người khác quê.'], 1, 'Câu ca dao ca ngợi tinh thần đoàn kết, yêu thương con người không phân biệt vùng miền.', 'Nhận biết'],
    ['Thái độ nào TRÁI NGƯỢC hoàn toàn với lòng yêu thương con người?', ['Cảm thông và chia sẻ.', 'Vô cảm, ích kỷ và thờ ơ trước nỗi đau của người khác.', 'Lắng nghe bạn khi bạn buồn.', 'Tham gia hoạt động thiện nguyện ở trường.'], 1, 'Vô cảm và ích kỷ làm con người xa cách, đi ngược truyền thống nhân ái.', 'Nhận biết'],
    ['Biểu hiện yêu thương con người trong gia đình của học sinh lớp 7 là gì?', ['Chờ bố mẹ làm hết việc nhà rồi mới nghỉ ngơi.', 'Quan tâm hỏi thăm khi ông bà mệt, lễ phép và phụ giúp việc nhà vừa sức.', 'Chỉ chăm lo việc học của riêng mình.', 'Đòi hỏi bố mẹ mua đồ đắt tiền.'], 1, 'Yêu thương bắt đầu ngay từ những hành động chăm sóc, lễ phép với người thân trong gia đình.', 'Nhận biết'],
    ['Thành ngữ "Thương người như thể thương thân" mang ý nghĩa gì?', ['Yêu thương, đối xử tốt với người khác như chính bản thân mình.', 'Chỉ lo cho bản thân trước rồi mới nghĩ tới người khác.', 'Không cần quan tâm đến sức khỏe bản thân.', 'Giúp người để được khen ngợi.'], 0, 'Thương người như thương chính mình là chuẩn mực nhân ái cao đẹp của người Việt.', 'Nhận biết'],
    ['Hành động nào thể hiện lòng yêu thương con người tại trường học?', ['Bỏ mặc bạn mới ốm dậy không theo kịp bài.', 'Chép bài và giảng lại kiến thức mới cho bạn phải nghỉ học vì ốm.', 'Cười khi thấy bạn trả lời sai trước lớp.', 'Giấu đồ dùng học tập của bạn để trêu.'], 1, 'Giúp bạn bắt kịp bài học sau khi ốm là biểu hiện nhân ái thiết thực của học sinh.', 'Nhận biết'],
    ['Vì sao nói lòng yêu thương con người là nguồn sức mạnh giúp vượt qua khó khăn?', ['Vì sự sẻ chia tiếp thêm niềm tin, nghị lực và gắn kết cộng đồng.', 'Vì giúp người khác sẽ tự động giàu có ngay.', 'Vì không cần cố gắng nữa khi đã có người giúp.', 'Vì làm giảm trách nhiệm của bản thân.'], 0, 'Tình yêu thương tạo điểm tựa tinh thần vững chắc và sức mạnh đoàn kết vượt hoạn nạn.', 'Thông hiểu'],
    ['Điểm khác biệt giữa yêu thương đúng cách và sự nuông chiều, bao che là gì?', ['Yêu thương đúng cách giúp người khác tiến bộ, còn bao che khiến họ lặp lại sai lầm.', 'Không có gì khác nhau giữa hai thái độ này.', 'Bao che thể hiện tình bạn sâu sắc hơn.', 'Yêu thương đúng cách là không bao giờ góp ý.'], 0, 'Yêu thương chân chính luôn hướng người khác tới điều tốt đẹp, không bao che sai phạm.', 'Thông hiểu'],
    ['Hành động nào thể hiện tình yêu thương cộng đồng phù hợp với lứa tuổi lớp 7?', ['Quyên góp sách vở cũ còn tốt tặng học sinh vùng khó khăn.', 'Tự ý đi xa một mình không báo gia đình.', 'Góp hết tiền học phí mà không xin phép bố mẹ.', 'Chỉ bình luận trên mạng nhưng không làm gì.'], 0, 'Quyên góp sách vở qua phong trào trường lớp là cách sẻ chia thiết thực và an toàn.', 'Thông hiểu'],
    ['Thành ngữ "Một miếng khi đói bằng một gói khi no" nhấn mạnh điều gì trong cách giúp đỡ?', ['Giá trị to lớn của sự giúp đỡ kịp thời lúc người khác đang khốn khó.', 'Phải tặng quà thật đắt tiền mới đáng quý.', 'Chỉ giúp đỡ khi mình đã rất dư dả.', 'Không nên chia sẻ đồ ăn với người khác.'], 0, 'Sự quan tâm đúng lúc khi người khác gặp hoạn nạn luôn quý giá hơn cả.', 'Thông hiểu'],
    ['Khi làm việc thiện nguyện, thái độ nào là đáng quý nhất?', ['Chụp ảnh khoe khoang để nhận nhiều lượt thích.', 'Xuất phát từ tấm lòng chân thành và tôn trọng phẩm giá người nhận.', 'Ban ơn và kể công với mọi người.', 'Làm cho có phong trào rồi bỏ dở.'], 1, 'Giúp đỡ bằng sự chân thành và tôn trọng khiến người nhận cảm thấy ấm lòng.', 'Thông hiểu'],
    ['Hậu quả của lối sống vô cảm trong xã hội là gì?', ['Mọi người trở nên tự lập hơn.', 'Làm rạn nứt tình người, khiến người gặp nạn bị bỏ rơi và xã hội thiếu an toàn.', 'Giúp giảm thời gian bận tâm chuyện người khác.', 'Không gây ra tác hại đáng kể nào.'], 1, 'Sự vô cảm khiến cộng đồng lạnh lẽo và làm mất đi giá trị đạo đức tốt đẹp.', 'Thông hiểu'],
    ['Trong cuộc sống hằng ngày, câu nói nào thể hiện sự đồng cảm?', ['Chuyện nhỏ thế mà cũng buồn!', 'Mình hiểu bạn đang rất lo lắng, hãy kể để mình cùng tìm cách nhé.', 'Ai bảo bạn không cẩn thận từ đầu.', 'Thôi đừng nhắc nữa, mình đang bận.'], 1, 'Lắng nghe và công nhận cảm xúc của người khác là biểu hiện rõ của lòng đồng cảm.', 'Thông hiểu'],
    ['Hành vi nào dưới đây KHÔNG phải biểu hiện của yêu thương con người?', ['Nhường ghế trên xe buýt cho cụ già và phụ nữ mang thai.', 'Đứng quay video khi hai bạn đang xô xát mà không gọi người lớn can ngăn.', 'Thăm hỏi thầy cô giáo cũ nhân ngày 20/11.', 'Chia sẻ dụng cụ học tập cho bạn quên mang thước kẻ.'], 1, 'Đứng quay video trước cảnh xô xát là biểu hiện vô cảm cần lên án.', 'Nhận biết'],
    ['Phong trào nào ở trường THCS thể hiện rõ truyền thống yêu thương con người?', ['Nuôi heo đất giúp bạn vượt khó và Đôi bạn cùng tiến.', 'Thi nhau mua đồ dùng đắt tiền.', 'Chia bè phái trong giờ ra chơi.', 'Trêu chọc học sinh lớp dưới.'], 0, 'Nuôi heo đất và Đôi bạn cùng tiến là hoạt động nhân ái quen thuộc, giàu ý nghĩa.', 'Nhận biết'],
    ['Trên đường đi học về, em thấy một em nhỏ lớp 2 ngã xe đạp trầy tay. Em làm gì trước tiên?', ['Đứng nhìn rồi đi tiếp cho kịp giờ.', 'Chạy lại đỡ em dậy, đưa xe vào lề an toàn, hỏi thăm và nhờ người lớn gần đó hỗ trợ liên hệ gia đình.', 'Cười trêu em nhỏ đi xe ẩu.', 'Dắt xe đi nơi khác bỏ mặc em.'], 1, 'Hỗ trợ kịp thời, đảm bảo an toàn và gọi người lớn giúp đỡ là ứng xử nhân ái thông minh.', 'Vận dụng cao', true],
    ['Bạn cùng bàn buồn bã vì bố bị ốm nặng phải nhập viện. Em nên làm gì?', ['Gặng hỏi liên tục trước mặt cả lớp.', 'Nhẹ nhàng hỏi thăm riêng, động viên tinh thần và giúp bạn ghi chép bài nếu bạn cần về sớm.', 'Tránh xa bạn để không bị lây tâm trạng buồn.', 'Kể chuyện gia đình bạn cho các lớp khác nghe.'], 1, 'Sự quan tâm tinh tế, tôn trọng riêng tư và hỗ trợ học tập giúp bạn ấm lòng.', 'Vận dụng', true],
    ['Mẹ đi làm về rất mệt nhưng vẫn cố nấu bữa tối. Là học sinh lớp 7, em làm gì?', ['Ngồi xem điện thoại chờ cơm chín.', 'Chủ động rót nước mời mẹ, phụ nhặt rau, dọn bàn ăn và rửa bát sau bữa cơm.', 'Than phiền sao hôm nay ăn cơm muộn.', 'Đóng cửa phòng chơi game.'], 1, 'Chia sẻ việc nhà là cách thể hiện tình yêu thương thiết thực nhất với cha mẹ.', 'Vận dụng', true],
    ['Lớp phát động quyên góp ủng hộ đồng bào vùng lũ. Em không có nhiều tiền tiêu vặt thì nên làm gì?', ['Không tham gia vì ngại góp ít.', 'Chọn những cuốn sách, quần áo sạch đẹp còn dùng tốt hoặc trích một phần nhỏ tiền tiết kiệm gửi ủng hộ.', 'Đòi bố mẹ đưa thật nhiều tiền để đứng nhất lớp.', 'Góp đồ rách hỏng cho đủ số lượng.'], 1, 'Tấm lòng sẻ chia không đo bằng số tiền lớn nhỏ mà bằng sự chân thành và trân trọng.', 'Vận dụng', true],
    ['Khi thấy một bạn bị trượt chân ngã giữa sân trường, một vài bạn bật cười. Em nên làm gì?', ['Cười cùng mọi người cho vui.', 'Chạy tới đỡ bạn đứng dậy, phủi bụi, hỏi xem bạn có đau không và nhắc các bạn thôi cười.', 'Đứng quay phim đăng mạng.', 'Đi vòng đường khác.'], 1, 'Hành động đỡ bạn dậy ngay lập tức lan tỏa sự tử tế và ngăn chặn thói vô cảm.', 'Vận dụng', true],
    ['Bà nội lớn tuổi chưa biết cách gọi video cho con cháu ở xa. Em sẽ làm gì?', ['Bảo bà khó lắm bà không dùng được đâu.', 'Kiên nhẫn ngồi cạnh hướng dẫn từng bước chậm rãi và viết giấy ghi chú chữ to cho bà.', 'Bấm hộ một lần rồi đi chơi ngay.', 'Tỏ vẻ khó chịu khi bà hỏi lại lần thứ hai.'], 1, 'Sự kiên nhẫn và ân cần với ông bà là biểu hiện đẹp của lòng hiếu thảo, yêu thương.', 'Vận dụng', true],
    ['Bạn thân nhờ em giấu bài kiểm tra bị điểm kém để khỏi bị bố mẹ mắng. Em chọn cách nào?', ['Giấu giúp bạn ngay để giữ tình bạn.', 'Khuyên bạn dũng cảm nhận lỗi với bố mẹ và hứa cùng bạn lập kế hoạch ôn tập cải thiện điểm số.', 'Đi mách khắp lớp.', 'Mặc kệ không khuyên bảo gì.'], 1, 'Giúp bạn nhận lỗi và tiến bộ mới là tình yêu thương đích thực.', 'Vận dụng cao', true],
    ['Khi đi xe buýt đông người, em thấy một bác lớn tuổi xách túi nặng đang đứng. Em làm gì?', ['Giả vờ ngủ để khỏi phải đứng dậy.', 'Đứng dậy nhường ghế lễ phép và hỏi xem có thể giữ giúp bác túi đồ không.', 'Ngồi sát vào cửa sổ quay mặt đi.', 'Chờ người khác nhường trước.'], 1, 'Nhường ghế cho người già là nét đẹp văn minh và lòng yêu thương nơi công cộng.', 'Vận dụng', true],
    ['Trong giờ trực nhật, một bạn trong tổ đang bị đau tay nhẹ. Em nên ứng xử thế nào?', ['Yêu cầu bạn vẫn phải bê xô nước cho công bằng.', 'Chủ động nhận phần việc nặng thay bạn và để bạn làm việc nhẹ như lau bảng hoặc xếp ghế.', 'Bảo bạn tự đổi tổ khác.', 'Báo cô trừ điểm thi đua bạn.'], 1, 'Linh hoạt san sẻ công việc khi bạn gặp khó khăn thể hiện tình đồng đội nhân ái.', 'Vận dụng', true],
    ['Một bạn học yếu môn Toán rất ngại hỏi bài vì sợ bị chê chậm hiểu. Em nên làm gì?', ['Chê bạn lười học.', 'Chủ động rủ bạn cùng học nhóm, giải thích chậm rãi và khen ngợi mỗi khi bạn làm đúng.', 'Cho bạn chép luôn đáp án cho nhanh.', 'Không ngồi gần bạn nữa.'], 1, 'Kiên nhẫn giảng bài và khích lệ tinh thần giúp bạn tiến bộ bền vững.', 'Vận dụng cao', true],
    ['Câu tục ngữ nào sau đây cũng ca ngợi tình yêu thương, gắn bó giữa con người?', ['Chị ngã em nâng.', 'Gần mực thì đen, gần đèn thì rạng.', 'Ăn kỹ no lâu, cày sâu tốt lúa.', 'Chậm mà chắc.'], 0, '"Chị ngã em nâng" nhắc nhở anh chị em và mọi người luôn nâng đỡ nhau lúc sa cơ.', 'Nhận biết'],
    ['Để nuôi dưỡng trái tim nhân ái mỗi ngày, học sinh lớp 7 nên rèn thói quen nào?', ['Chỉ nghĩ đến lợi ích bản thân.', 'Quan sát xung quanh, lắng nghe người thân bạn bè và làm ít nhất một việc tốt nhỏ mỗi ngày.', 'Tránh tiếp xúc với người gặp khó khăn.', 'Chỉ giúp người khi có phần thưởng.'], 1, 'Lòng nhân ái lớn lên từ chính những hành động tử tế nhỏ bé được duy trì hằng ngày.', 'Thông hiểu'],
  ],
  [
    ['Nhận định sau Đúng hay Sai: "Che giấu lỗi vi phạm nội quy cho bạn thân để bạn khỏi bị cô giáo nhắc nhở là biểu hiện của tình yêu thương chân chính."', false, 'Sai. Yêu thương đúng cách là góp ý giúp bạn tiến bộ, không bao che khuyết điểm.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Yêu thương con người chỉ cần thể hiện bằng lời nói hay, không cần hành động cụ thể."', false, 'Sai. Yêu thương phải đi liền với hành động quan tâm và giúp đỡ thiết thực.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Một lời hỏi thăm chân thành khi bạn đang buồn cũng là biểu hiện đẹp của lòng yêu thương."', true, 'Đúng. Sự sẻ chia về tinh thần mang lại nguồn động viên vô cùng quý giá.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Giúp đỡ người khác rồi khoe khoang, kể công sẽ làm giảm đi giá trị tốt đẹp của lòng nhân ái."', true, 'Đúng. Lòng nhân ái cao đẹp nhất khi xuất phát từ sự tự nguyện và khiêm tốn.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Học sinh lớp 7 còn nhỏ nên chưa thể tham gia bất kỳ hoạt động yêu thương cộng đồng nào."', false, 'Sai. Học sinh có thể làm rất nhiều việc phù hợp sức mình như giúp bạn học, quyên góp sách vở, giúp người lớn tuổi.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Thờ ơ, đứng quay clip khi thấy người gặp tai nạn là biểu hiện của bệnh vô cảm."', true, 'Đúng. Vô cảm trước nỗi đau của người khác là hành vi đáng phê phán.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Yêu thương con người góp phần làm cho mối quan hệ giữa người với người thêm gần gũi, tốt đẹp."', true, 'Đúng. Tình yêu thương là sợi dây gắn kết gia đình, lớp học và xã hội.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Chỉ nên yêu thương những người có hoàn cảnh giàu có hoặc học giỏi hơn mình."', false, 'Sai. Yêu thương con người không phân biệt giàu nghèo, địa vị hay năng lực.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Chăm sóc bố mẹ khi ốm là biểu hiện thiết thực của tình yêu thương trong gia đình."', true, 'Đúng. Quan tâm chăm sóc người thân là nền tảng đầu tiên của lòng nhân ái.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Khi giúp đỡ người gặp khó khăn, cần giữ thái độ tôn trọng để họ không cảm thấy tự ti."', true, 'Đúng. Cách cho đi bằng sự tôn trọng làm giá trị của sự sẻ chia thêm trọn vẹn.', 'Thông hiểu'],
  ],
  [
    ['Chọn TẤT CẢ những thái độ TRÁI NGƯỢC với lòng yêu thương con người:', ['Vô cảm, quay clip khi thấy người gặp nạn mà không giúp đỡ.', 'Ích kỷ, chỉ nghĩ đến lợi ích của riêng mình.', 'Khích lệ bạn cùng tiến bộ trong học tập.', 'Kỳ thị, xa lánh người có hoàn cảnh yếu thế.'], [0, 1, 3], 'Vô cảm, ích kỷ và kỳ thị đều đi ngược lại truyền thống yêu thương con người.', 'Thông hiểu'],
    ['Chọn TẤT CẢ các việc làm thể hiện tình yêu thương con người ở học sinh lớp 7:', ['Phụ giúp bố mẹ việc nhà sau giờ học.', 'Chia sẻ sách vở, giảng bài cho bạn học còn yếu.', 'Tham gia phong trào quyên góp áo ấm cho trẻ em vùng cao.', 'Chê bai bạn khi bạn làm bài chưa tốt.'], [0, 1, 2], 'Giúp gia đình, hỗ trợ bạn học và tham gia thiện nguyện đều thể hiện lòng nhân ái.', 'Nhận biết'],
    ['Chọn TẤT CẢ các câu tục ngữ, ca dao nói về tình yêu thương con người:', ['Lá lành đùm lá rách.', 'Một con ngựa đau, cả tàu bỏ cỏ.', 'Thương người như thể thương thân.', 'Nước chảy đá mòn.'], [0, 1, 2], 'Ba câu đầu ca ngợi sự đồng cảm, đùm bọc; "Nước chảy đá mòn" nói về lòng kiên trì.', 'Thông hiểu'],
    ['Chọn TẤT CẢ những biểu hiện của yêu thương ĐÚNG CÁCH:', ['Thẳng thắn góp ý riêng khi bạn mắc khuyết điểm.', 'Động viên bạn đứng dậy sau thất bại.', 'Làm hộ bài kiểm tra giúp bạn được điểm cao.', 'Lắng nghe và chia sẻ khi bạn gặp chuyện buồn.'], [0, 1, 3], 'Làm hộ bài kiểm tra là gian lận, không phải yêu thương đúng cách.', 'Vận dụng'],
    ['Chọn TẤT CẢ các giá trị mà lòng yêu thương mang lại cho cộng đồng:', ['Xã hội trở nên văn minh, ấm áp tình người.', 'Người gặp khó khăn có thêm động lực vươn lên.', 'Khuyến khích sự ỷ lại vào người khác.', 'Củng cố khối đoàn kết trong lớp học và khu dân cư.'], [0, 1, 3], 'Yêu thương đúng cách tạo động lực tự vươn lên và gắn kết cộng đồng.', 'Thông hiểu'],
  ],
  [
    ['Điền từ vào câu tục ngữ: "Lá lành ____ lá rách." (1 tiếng)', ['đùm', 'dum'], '"Lá lành đùm lá rách" ca ngợi tinh thần che chở, giúp đỡ lẫn nhau.', 'Nhận biết'],
    ['Điền từ còn thiếu: "Trái ngược với lòng yêu thương con người là sự ích kỷ và thái độ ____." (2 tiếng, bắt đầu bằng chữ v)', ['vô cảm', 'vo cam'], 'Vô cảm là sự thờ ơ, dửng dưng trước khó khăn, nỗi đau của người khác.', 'Nhận biết'],
    ['Điền từ vào câu ca dao: "Bầu ơi thương lấy bí cùng / Tuy rằng khác giống nhưng chung một ____." (1 tiếng)', ['giàn', 'gian'], 'Câu ca dao khuyên người Việt luôn đoàn kết, thương yêu nhau.', 'Nhận biết'],
    ['Điền từ thích hợp: "Yêu thương con người là truyền thống ____ quý báu của dân tộc Việt Nam." (2 tiếng, bắt đầu bằng chữ n)', ['nhân ái', 'nhan ai', 'đạo đức', 'dao duc'], 'Truyền thống nhân ái là nét đẹp văn hóa ngàn đời của dân tộc ta.', 'Thông hiểu'],
  ],
  [
    ['Ghép mỗi hoàn cảnh bên trái với hành động yêu thương phù hợp bên phải:', [['Bạn bị ốm nghỉ học dài ngày', 'Chép bài giúp và giảng lại phần kiến thức mới'], ['Người lớn tuổi mang đồ nặng', 'Chủ động hỏi thăm và xách giúp một đoạn'], ['Đồng bào miền Trung gặp bão lũ', 'Tham gia quyên góp sách vở, áo ấm tại trường']], 'Mỗi hoàn cảnh đều có cách sẻ chia thiết thực, phù hợp sức học sinh.', 'Thông hiểu'],
    ['Ghép câu tục ngữ bên trái với thông điệp tương ứng bên phải:', [['Chị ngã em nâng', 'Giúp đỡ nhau vượt qua vấp ngã'], ['Một miếng khi đói bằng một gói khi no', 'Quý trọng sự sẻ chia kịp thời lúc khó khăn'], ['Một con ngựa đau, cả tàu bỏ cỏ', 'Đồng cảm sâu sắc với nỗi đau của cộng đồng']], 'Kho tàng tục ngữ Việt Nam chứa đựng nhiều bài học sâu sắc về tình người.', 'Thông hiểu'],
    ['Ghép hành động bên trái với đánh giá đúng ở bên phải:', [['Khuyên bạn nhận lỗi và cùng ôn bài', 'Yêu thương đúng cách'], ['Che giấu việc bạn trốn học', 'Bao che, hại bạn'], ['Quay clip bạn bị ngã để đăng mạng', 'Hành vi vô cảm cần phê phán']], 'Cần phân biệt rõ yêu thương chân chính với bao che và vô cảm.', 'Vận dụng'],
  ]
);

// ============================================================================
// BÀI 3 (realm-3): TRUNG THỰC VÀ TỰ TRỌNG — ĐỦ 50 CÂU HỎI
// ============================================================================
const REALM_3_QUESTIONS: Question[] = buildRealmQuestions(
  3,
  [
    ['Biểu hiện rõ nhất của đức tính trung thực trong học tập là gì?', ['Tự làm bài kiểm tra bằng năng lực thực sự của mình, không nhìn bài bạn.', 'Chỉ trung thực khi có giáo viên đứng giám sát.', 'Mượn vở bạn chép vội trước giờ học.', 'Giấu điểm kém không cho gia đình biết.'], 0, 'Trung thực trong học tập là tự giác rèn luyện và thể hiện đúng thực lực bản thân.', 'Nhận biết'],
    ['Lòng tự trọng được hiểu đúng nhất là gì?', ['Luôn cho mình giỏi hơn tất cả mọi người.', 'Biết coi trọng và giữ gìn phẩm cách, danh dự của bản thân.', 'Không bao giờ nhận lỗi trước người khác.', 'Chỉ cần người khác khen là đủ.'], 1, 'Tự trọng là biết quý trọng và giữ gìn phẩm giá, làm điều đúng đắn ngay cả khi không ai thấy.', 'Nhận biết'],
    ['Câu tục ngữ nào dưới đây ca ngợi đức tính trung thực, ngay thẳng?', ['Đói cho sạch, rách cho thơm.', 'Đi một ngày đàng, học một sàng khôn.', 'Tốt gỗ hơn tốt nước sơn.', 'Ăn quả nhớ kẻ trồng cây.'], 0, '"Đói cho sạch, rách cho thơm" khuyên dù khó khăn vẫn giữ trọn danh dự, lòng tự trọng và sự trong sạch.', 'Nhận biết'],
    ['Sự khác nhau giữa tự trọng và tự ái là gì?', ['Tự trọng biết tiếp thu góp ý để sửa mình, còn tự ái dễ giận dỗi và bảo thủ.', 'Hai khái niệm này hoàn toàn giống nhau.', 'Tự ái giúp con người tiến bộ nhanh hơn.', 'Người tự trọng không bao giờ nghe lời góp ý.'], 0, 'Người tự trọng cầu thị trước lời phê bình đúng, còn tự ái chỉ lo giữ sĩ diện hão.', 'Thông hiểu'],
    ['Hành vi nào sau đây thể hiện sự thiếu trung thực?', ['Nhặt được bút của bạn liền đem trả.', 'Nói dối bị ốm để trốn tiết kiểm tra.', 'Dũng cảm nhận lỗi khi đi học muộn.', 'Báo lại thầy cô khi được chấm thừa điểm.'], 1, 'Nói dối để trốn tránh trách nhiệm là hành vi gian dối, thiếu trung thực.', 'Nhận biết'],
    ['Vì sao trung thực giúp nâng cao uy tín cá nhân?', ['Vì người trung thực luôn được thầy cô, bạn bè và mọi người tin cậy.', 'Vì người trung thực không bao giờ mắc lỗi.', 'Vì sẽ luôn được điểm 10 mà không cần học.', 'Vì tránh được mọi lời góp ý.'], 0, 'Sự chân thật tạo dựng lòng tin vững bền và sự kính trọng từ mọi người.', 'Thông hiểu'],
    ['Biểu hiện nào thể hiện lòng tự trọng của học sinh lớp 7?', ['Cố gắng tự làm bài tập thay vì chép mạng cho xong.', 'Lấy đồ của bạn rồi đổ thừa người khác.', 'Bắt nạt bạn nhỏ để tỏ ra oai phong.', 'Viết bậy lên bàn ghế khi lớp không có ai.'], 0, 'Tự trọng thể hiện ở việc giữ gìn hành vi đúng mực và tự lực trong học tập.', 'Nhận biết'],
    ['Câu thành ngữ "Giấy rách phải giữ lấy lề" nhắc nhở điều gì?', ['Phải bọc sách vở thật cẩn thận.', 'Dù hoàn cảnh khó khăn vẫn phải giữ gìn đạo đức, nề nếp và lòng tự trọng.', 'Không nên vứt giấy cũ đi.', 'Chỉ cần giữ hình thức bên ngoài.'], 1, 'Câu thành ngữ nhấn mạnh giá trị của danh dự và lòng tự trọng trong mọi hoàn cảnh.', 'Thông hiểu'],
    ['Nếu phát hiện cô giáo cộng nhầm thừa cho mình 1 điểm trong bài kiểm tra, học sinh trung thực sẽ làm gì?', ['Im lặng cất bài đi vì đó là lỗi của cô.', 'Chủ động gặp cô báo lại để sửa đúng điểm thực của mình.', 'Khoe với cả lớp mình gặp may.', 'Sửa lại bài rồi mới nộp.'], 1, 'Báo lại khi được chấm thừa điểm thể hiện lòng trung thực và tự trọng đáng quý.', 'Vận dụng', true],
    ['Tác hại lớn nhất của việc gian lận trong thi cử là gì?', ['Chỉ ảnh hưởng một chút đến điểm số.', 'Tạo ra kiến thức giả, đánh mất lòng tự trọng và thói quen ỷ lại.', 'Giúp tiết kiệm thời gian ôn bài.', 'Không ảnh hưởng gì nếu không bị bắt.'], 1, 'Gian lận làm hỏng nền tảng kiến thức và bào mòn nhân cách của chính học sinh.', 'Thông hiểu'],
    ['Trong các đức tính sau, đức tính nào gắn bó mật thiết nhất với trung thực?', ['Ích kỷ và thực dụng.', 'Ngay thẳng, dũng cảm và tự trọng.', 'Nhút nhát và ba phải.', 'Kiêu ngạo và tự phụ.'], 1, 'Trung thực luôn song hành cùng sự ngay thẳng, dũng cảm nhận sự thật và lòng tự trọng.', 'Nhận biết'],
    ['Hành vi nào thể hiện sự dũng cảm bảo vệ lẽ phải?', ['Thấy bạn bị đổ oan liền đứng ra làm chứng đúng sự thật.', 'Im lặng vì sợ mất lòng người đổ oan.', 'Hùa theo số đông dù biết bạn bị oan.', 'Chờ mọi chuyện tự lắng xuống.'], 0, 'Bảo vệ sự thật khi bạn bị oan là biểu hiện cao đẹp của trung thực và công bằng.', 'Thông hiểu'],
    ['Người có lòng tự trọng sẽ ứng xử thế nào khi mắc khuyết điểm?', ['Tìm mọi lý do đổ lỗi cho hoàn cảnh.', 'Thẳng thắn nhận lỗi, xin lỗi chân thành và quyết tâm sửa chữa.', 'Giấu nhẹm đi không để ai biết.', 'Tức giận với người nhắc nhở mình.'], 1, 'Dám nhận lỗi và sửa lỗi làm danh dự của bản thân càng thêm đáng kính.', 'Thông hiểu'],
    ['Điều gì giúp em vượt qua cám dỗ nói dối để che giấu lỗi sai?', ['Suy nghĩ rằng nói dối một lần rồi thôi.', 'Nhớ rằng một lời nói dối sẽ kéo theo nhiều lời nói dối khác và làm mất niềm tin.', 'Chỉ cần nói dối thật khéo là được.', 'Đổ lỗi cho bạn bên cạnh.'], 1, 'Trung thực giúp tâm hồn thanh thản và giữ vững niềm tin lâu dài.', 'Thông hiểu'],
    ['Câu "Thuốc đắng dã tật, sự thật mất lòng" khuyên chúng ta điều gì?', ['Không bao giờ nên nói sự thật.', 'Biết trân trọng lời góp ý thẳng thắn, chân thành để sửa chữa khuyết điểm.', 'Chỉ nên khen nhau chứ đừng góp ý.', 'Nói thật là việc xấu.'], 1, 'Lời góp ý thẳng thắn tuy khó nghe nhưng giúp mỗi người nhận ra lỗi và tiến bộ.', 'Thông hiểu'],
    ['Trong trường hợp nào việc giữ bí mật hoặc nói khéo không bị xem là gian dối xấu?', ['Khi che giấu hành vi gian lận thi cử.', 'Khi bảo vệ bí mật riêng tư an toàn của người khác hoặc nói tế nhị để không làm tổn thương bệnh nhân.', 'Khi giấu điểm kém với phụ huynh.', 'Khi lấy đồ không xin phép.'], 1, 'Trung thực luôn đi kèm sự nhân văn và tinh tế, khác với sự gian dối vụ lợi.', 'Vận dụng cao'],
    ['Trong giờ kiểm tra, bạn thân khẽ hỏi đáp án câu khó nhất. Em ứng xử thế nào?', ['Đưa bài cho bạn chép cho trọn tình bạn.', 'Ra hiệu từ chối nhắc bài trong giờ thi; hết giờ sẽ vui vẻ giảng lại dạng bài đó cho bạn.', 'Hét to để cả lớp biết bạn gian lận.', 'Cố tình đọc đáp án sai.'], 1, 'Từ chối gian lận nhưng sẵn lòng giúp bạn hiểu bài sau giờ thi là vẹn cả trung thực lẫn tình bạn.', 'Vận dụng', true],
    ['Trên sân trường vắng, em nhặt được chiếc ví có tiền và thẻ học sinh. Em làm gì?', ['Giữ lại vì không ai nhìn thấy.', 'Đem nộp ngay cho phòng Đoàn Đội hoặc thầy cô trực để trả lại người đánh rơi.', 'Lấy tiền rồi vứt thẻ lại.', 'Chờ xem có ai hỏi không rồi mới trả.'], 1, 'Trả lại của rơi khi không ai giám sát là thước đo rõ nhất của trung thực và tự trọng.', 'Vận dụng', true],
    ['Trong lúc chơi đá cầu, em vô tình làm vỡ kính cửa sổ lớp khi không ai thấy. Em xử lý ra sao?', ['Nhanh chóng rời đi coi như không biết.', 'Chủ động báo với cô chủ nhiệm, nhận lỗi và cùng gia đình khắc phục.', 'Đổ lỗi cho gió thổi mạnh.', 'Đợi ai hỏi mới nói.'], 1, 'Dũng cảm nhận trách nhiệm thể hiện bản lĩnh ngay thẳng của công dân nhí.', 'Vận dụng', true],
    ['Khi làm bài tập về nhà môn Văn, một bạn khuyên em chép nguyên bài mẫu trên mạng cho nhanh. Em sẽ làm gì?', ['Chép nguyên bài vì sẽ được điểm cao.', 'Chỉ đọc tham khảo ý tưởng rồi tự diễn đạt bằng suy nghĩ và lời văn của mình.', 'Nhờ anh chị viết hộ.', 'Không làm bài nữa.'], 1, 'Tự tư duy và làm bài bằng năng lực của mình là trung thực trong học tập.', 'Vận dụng', true],
    ['Em đi học muộn 10 phút vì tối qua mải chơi ngủ dậy trễ. Khi cô giáo hỏi lý do, em nên nói gì?', ['Nói dối xe bị thủng lốp.', 'Thành thật nhận lỗi do mình ngủ dậy muộn và hứa rút kinh nghiệm đi ngủ đúng giờ.', 'Đổ lỗi cho bố mẹ không gọi dậy.', 'Im lặng không trả lời.'], 1, 'Nhận lỗi trung thực giúp em sửa thói quen xấu và giữ được sự tin tưởng của thầy cô.', 'Vận dụng', true],
    ['Khi đi mua đồ giúp mẹ, cô bán hàng trả thừa cho em 20.000 đồng. Em xử lý thế nào?', ['Giữ lại mua đồ ăn vặt.', 'Gửi trả lại ngay cho cô bán hàng và báo rõ số tiền thừa.', 'Đem về khoe mẹ mình lời được tiền.', 'Chia đôi với bạn đi cùng.'], 1, 'Không tham của rơi, trả lại tiền thừa thể hiện sự trung thực đáng trân trọng.', 'Vận dụng', true],
    ['Trong hoạt động trực nhật, một bạn bị lớp trưởng hiểu nhầm là bỏ về sớm dù thực tế bạn đi lấy nước giúp tổ. Em biết rõ sự việc thì nên làm gì?', ['Im lặng để khỏi mất lòng lớp trưởng.', 'Chủ động lên tiếng trình bày đúng sự thật để minh oan cho bạn.', 'Chờ bạn tự giải thích.', 'Cười trêu bạn xui xẻo.'], 1, 'Nói lên sự thật để bảo vệ người bị oan là hành động trung thực, dũng cảm.', 'Vận dụng cao', true],
    ['Bài thuyết trình nhóm được thầy khen rất hay, nhưng phần lớn ý tưởng là do bạn Nam làm. Em nên phát biểu thế nào?', ['Nhận hết công lao về mình vì mình là người thuyết trình.', 'Chân thành ghi nhận sự đóng góp lớn của Nam và cả nhóm trước lớp.', 'Nói nhỏ cho qua chuyện.', 'Cho rằng ai trình bày thì người đó có công nhất.'], 1, 'Ghi nhận đúng công sức của đồng đội thể hiện tính trung thực và công tâm.', 'Vận dụng', true],
    ['Em lỡ làm rách một trang sách mượn của thư viện trường. Em ứng xử thế nào?', ['Lén để lại lên kệ rồi về.', 'Dán lại cẩn thận, chủ động báo cô thủ thư nhận lỗi và thực hiện đền bù theo quy định nếu cần.', 'Đổ lỗi cho người mượn trước đó.', 'Giấu cuốn sách ở nhà luôn.'], 1, 'Trung thực báo lỗi với thư viện giúp bảo vệ tài sản chung và giữ uy tín bản thân.', 'Vận dụng', true],
    ['Khi bị bạn góp ý chân thành rằng em hay ngắt lời người khác, phản ứng của người có lòng tự trọng là gì?', ['Giận dỗi và không chơi với bạn nữa.', 'Cảm ơn lời góp ý, tự nhìn lại mình và chú ý lắng nghe nhiều hơn.', 'Tìm lỗi của bạn để chê lại ngay.', 'Phủ nhận ngay lập tức.'], 1, 'Người tự trọng đón nhận góp ý đúng để hoàn thiện bản thân.', 'Vận dụng cao', true],
    ['Lớp đang bình chọn gương mặt trung thực của tháng. Tiêu chí nào quan trọng nhất?', ['Có nhiều đồ dùng học tập đẹp.', 'Lời nói đi đôi với việc làm, ngay thẳng trong học tập và dũng cảm nhận lỗi.', 'Nói chuyện hài hước nhất lớp.', 'Chưa bao giờ phát biểu ý kiến trái chiều.'], 1, 'Trung thực được khẳng định qua sự nhất quán giữa lời nói và hành động đúng đắn.', 'Thông hiểu'],
    ['Biểu tượng "Chiếc khiên ánh sáng" của Thành Trì Trung Thực đại diện cho điều gì?', ['Sức mạnh bảo vệ sự thật, lẽ phải và danh dự bản thân trước mọi cám dỗ gian dối.', 'Sự khép kín không giao tiếp với ai.', 'Cách né tránh mọi lời phê bình.', 'Sự thắng thua trong trò chơi.'], 0, 'Trung thực và tự trọng như chiếc khiên vững chắc bảo vệ nhân cách người công dân.', 'Nhận biết'],
  ],
  [
    ['Nhận định sau Đúng hay Sai: "Người có lòng tự trọng sẽ không bao giờ làm việc gian dối ngay cả khi biết chắc không ai phát hiện."', true, 'Đúng. Lòng tự trọng là thước đo danh dự từ bên trong, không phụ thuộc sự giám sát.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Nói dối một chút để đạt điểm cao cho bố mẹ vui lòng là việc nên làm."', false, 'Sai. Thành tích giả dối không mang lại kiến thức thật và làm tổn hại lòng tự trọng.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Tự trọng và tự ái là hai phẩm chất tốt giống hệt nhau."', false, 'Sai. Tự trọng giúp ta sửa mình tiến bộ, còn tự ái khiến ta bảo thủ, khó tiếp thu góp ý.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Dũng cảm thừa nhận khuyết điểm trước tập thể giúp em được bạn bè tôn trọng hơn."', true, 'Đúng. Sự thẳng thắn và tinh thần cầu thị luôn tạo dựng uy tín bền vững.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Nếu cả nhóm đều chép bài trên mạng thì mình làm theo cũng không phải gian dối."', false, 'Sai. Gian lận vẫn là sai trái dù có nhiều người cùng làm.', 'Vận dụng'],
    ['Nhận định sau Đúng hay Sai: "Trả lại của rơi nhặt được là biểu hiện rõ ràng của đức tính trung thực."', true, 'Đúng. Không tham của rơi thể hiện sự ngay thẳng và trong sạch.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Sống trung thực giúp xã hội minh bạch, công bằng và đáng tin cậy hơn."', true, 'Đúng. Trung thực là nền tảng đạo đức của một xã hội văn minh.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Đổ lỗi cho người khác để tránh bị phê bình là cách bảo vệ danh dự thông minh."', false, 'Sai. Đổ lỗi cho người khác là hèn nhát và làm mất hoàn toàn lòng tự trọng.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Góp ý thẳng thắn nhưng lịch sự khi thấy bạn làm sai thể hiện tinh thần trung thực."', true, 'Đúng. Trung thực đi kèm thiện chí giúp bạn bè cùng nhau tiến bộ.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Chỉ cần trung thực trong các kỳ thi lớn, còn kiểm tra miệng thì có thể nhìn vở."', false, 'Sai. Trung thực phải được rèn luyện thường xuyên từ những việc nhỏ nhất.', 'Nhận biết'],
  ],
  [
    ['Chọn TẤT CẢ các hành động thể hiện đúng tinh thần trung thực và tự trọng:', ['Nhặt được ví tiền ở sân trường liền nộp cho phòng Đoàn Đội.', 'Dũng cảm nhận lỗi khi vô tình làm hỏng đồ dùng chung.', 'Đổ lỗi cho bạn ngồi cạnh khi bị thầy cô nhắc nhở.', 'Thẳng thắn góp ý xây dựng khi thấy bạn làm sai.'], [0, 1, 3], 'Trả của rơi, nhận lỗi và góp ý xây dựng đều là biểu hiện cao đẹp của trung thực.', 'Thông hiểu'],
    ['Chọn TẤT CẢ những hành vi vi phạm tính trung thực trong học tập:', ['Quay cóp, nhìn bài bạn trong giờ kiểm tra.', 'Chép nguyên văn bài làm của người khác rồi nhận là của mình.', 'Tự lập dàn ý và trình bày bằng lời văn của bản thân.', 'Tự ý sửa điểm trong sổ liên lạc.'], [0, 1, 3], 'Quay cóp, đạo văn và sửa điểm đều là hành vi gian dối nghiêm trọng.', 'Nhận biết'],
    ['Chọn TẤT CẢ các câu thành ngữ, tục ngữ đề cao lòng trung thực và tự trọng:', ['Cây ngay không sợ chết đứng.', 'Đói cho sạch, rách cho thơm.', 'Giấy rách phải giữ lấy lề.', 'Nước đến chân mới nhảy.'], [0, 1, 2], 'Ba câu đầu đề cao sự ngay thẳng và giữ gìn phẩm giá.', 'Thông hiểu'],
    ['Chọn TẤT CẢ các ích lợi của lối sống trung thực:', ['Được mọi người tin tưởng và yêu mến.', 'Tâm lý thanh thản, tự tin vào năng lực thật.', 'Dễ dàng che giấu sai sót lâu dài.', 'Góp phần xây dựng môi trường học đường lành mạnh.'], [0, 1, 3], 'Trung thực mang lại niềm tin, sự tự tin và môi trường trong sạch.', 'Thông hiểu'],
    ['Chọn TẤT CẢ những cách ứng xử của người có lòng tự trọng:', ['Làm tròn việc được giao dù không ai kiểm tra.', 'Lắng nghe lời phê bình đúng để sửa đổi.', 'Giả vờ làm tốt trước mặt thầy cô nhưng lơ là sau lưng.', 'Không lấy đồ của người khác khi chưa được phép.'], [0, 1, 3], 'Người tự trọng luôn giữ chuẩn mực nhất quán cả trước mặt lẫn sau lưng mọi người.', 'Vận dụng'],
  ],
  [
    ['Điền từ vào câu thành ngữ: "Cây ngay không sợ ____ đứng." (1 tiếng)', ['chết', 'chet'], '"Cây ngay không sợ chết đứng" ca ngợi người sống ngay thẳng luôn vững vàng.', 'Nhận biết'],
    ['Điền từ vào câu tục ngữ: "Đói cho sạch, rách cho ____." (1 tiếng)', ['thơm', 'thom'], 'Khuyên con người dù nghèo khó vẫn giữ gìn nhân cách trong sạch.', 'Nhận biết'],
    ['Điền từ còn thiếu: "Tự trọng là biết coi trọng và giữ gìn ____ của chính mình." (2 tiếng, bắt đầu bằng chữ d hoặc p)', ['danh dự', 'danh du', 'phẩm cách', 'pham cach', 'phẩm giá', 'pham gia'], 'Tự trọng là ý thức giữ gìn danh dự và phẩm giá cá nhân.', 'Nhận biết'],
    ['Điền từ vào thành ngữ: "Giấy rách phải giữ lấy ____." (1 tiếng)', ['lề', 'le'], 'Nhắc nhở con người luôn giữ gìn nề nếp, đạo đức và tự trọng.', 'Thông hiểu'],
  ],
  [
    ['Ghép hành vi bên trái với phẩm chất hoặc khuyết điểm tương ứng bên phải:', [['Báo thầy cô sửa lại khi chấm thừa điểm', 'Trung thực và tự trọng'], ['Tức giận, bỏ về khi được góp ý đúng', 'Tự ái, bảo thủ'], ['Đổ lỗi làm vỡ kính cho bạn khác', 'Gian dối, thiếu trách nhiệm']], 'Phân biệt rõ tự trọng, tự ái và gian dối giúp rèn nhân cách vững vàng.', 'Thông hiểu'],
    ['Ghép tình huống bên trái với cách xử lý ngay thẳng bên phải:', [['Nhặt được bút máy đẹp ở hành lang', 'Gửi phòng Đoàn Đội tìm người mất'], ['Quên làm bài tập về nhà', 'Thành thật nhận lỗi và xin nộp bù nghiêm túc'], ['Thấy bạn bị nghi oan lấy đồ', 'Đứng ra làm chứng đúng sự thật']], 'Mỗi tình huống thực tế đều là bài kiểm tra bản lĩnh trung thực.', 'Vận dụng'],
    ['Ghép câu tục ngữ bên trái với bài học bên phải:', [['Cây ngay không sợ chết đứng', 'Sống ngay thẳng luôn vững vàng'], ['Đói cho sạch, rách cho thơm', 'Giữ phẩm giá trong mọi hoàn cảnh'], ['Thuốc đắng dã tật, sự thật mất lòng', 'Quý trọng lời góp ý chân thành']], 'Tục ngữ dân gian đúc kết giá trị bền vững của đức tính trung thực.', 'Thông hiểu'],
  ]
);

// ============================================================================
// BÀI 4 (realm-4): GIỮ CHỮ TÍN — ĐỦ 50 CÂU HỎI
// ============================================================================
const REALM_4_QUESTIONS: Question[] = buildRealmQuestions(
  4,
  [
    ['Câu tục ngữ nào sau đây khuyên con người phải biết giữ chữ tín?', ['Một lần bất tín, vạn lần bất tin.', 'Học ăn, học nói, học gói, học mở.', 'Uống nước nhớ nguồn.', 'Ăn quả nhớ kẻ trồng cây.'], 0, '"Một lần bất tín, vạn lần bất tin" nhắc rằng thất hứa sẽ làm đánh mất niềm tin rất khó lấy lại.', 'Nhận biết'],
    ['Giữ chữ tín được hiểu đúng nhất là gì?', ['Hứa thật nhiều cho mọi người vui lòng.', 'Coi trọng lòng tin của mọi người đối với mình, biết trọng lời hứa và thực hiện đúng cam kết.', 'Chỉ giữ lời với người thân thiết.', 'Chỉ làm đúng khi có hợp đồng giấy tờ.'], 1, 'Giữ chữ tín là trân trọng lòng tin của người khác, nói đi đôi với làm.', 'Nhận biết'],
    ['Biểu hiện quen thuộc của việc giữ chữ tín ở học sinh lớp 7 là gì?', ['Đi học đúng giờ, trả đồ mượn đúng hẹn và hoàn thành việc nhóm đúng hạn.', 'Hứa trực nhật giúp bạn rồi quên luôn.', 'Mượn truyện của bạn giữ suốt cả học kỳ.', 'Nộp bài tập trễ liên tục không lý do.'], 0, 'Chữ tín được rèn luyện từ sự đúng giờ, đúng hẹn và trách nhiệm trong công việc hằng ngày.', 'Nhận biết'],
    ['Nguyên tắc quan trọng nhất TRƯỚC KHI đưa ra một lời hứa là gì?', ['Hứa ngay lập tức cho lịch sự.', 'Cân nhắc kỹ khả năng, thời gian của bản thân để chắc chắn thực hiện được.', 'Hứa thật cao để gây ấn tượng.', 'Không cần suy nghĩ vì sau này có thể đổi ý.'], 1, 'Chỉ hứa những việc trong khả năng thực hiện là bí quyết giữ trọn chữ tín.', 'Thông hiểu'],
    ['Điều gì xảy ra nếu một người thường xuyên thất hứa?', ['Mọi người sẽ thông cảm mãi mãi.', 'Đánh mất uy tín, khó nhận được sự tin tưởng và hợp tác từ người khác.', 'Có thêm nhiều bạn bè hơn.', 'Không ảnh hưởng gì đến học tập.'], 1, 'Thất hứa làm rạn nứt niềm tin và gây trở ngại cho mọi mối quan hệ.', 'Nhận biết'],
    ['Câu thành ngữ nào đồng nghĩa với tinh thần giữ chữ tín?', ['Nói lời phải giữ lấy lời.', 'Đứng núi này trông núi nọ.', 'Đánh trống bỏ dùi.', 'Vắt chanh bỏ vỏ.'], 0, '"Nói lời phải giữ lấy lời" khuyên con người luôn thực hiện đúng điều mình đã cam kết.', 'Nhận biết'],
    ['Thành ngữ "Hứa hươu hứa vượn" phê phán thói xấu nào?', ['Sự cẩn trọng khi nhận việc.', 'Thói hứa suông, hứa cho xong chuyện nhưng không bao giờ thực hiện.', 'Lòng yêu thương động vật.', 'Tinh thần hào phóng giúp người.'], 1, 'Hứa suông là biểu hiện điển hình của việc thiếu chữ tín.', 'Thông hiểu'],
    ['Khi gặp sự cố bất khả kháng (ốm đột xuất, bão lớn) khiến em không thể thực hiện đúng hẹn, cách giữ chữ tín tốt nhất là gì?', ['Tắt máy im lặng để mọi người tự hiểu.', 'Chủ động báo sớm nhất có thể, xin lỗi chân thành và đề xuất phương án khắc phục.', 'Sáng hôm sau gặp mới nhắc qua.', 'Đổ lỗi cho người khác.'], 1, 'Minh bạch thông báo sớm và chủ động khắc phục giúp bảo vệ lòng tin của mọi người.', 'Thông hiểu'],
    ['Giữ chữ tín mang lại giá trị gì cho tập thể lớp?', ['Giúp các hoạt động nhóm vận hành nhịp nhàng, tin cậy và đạt hiệu quả cao.', 'Làm mất sự linh hoạt của lớp.', 'Chỉ có lợi cho lớp trưởng.', 'Gây áp lực không cần thiết.'], 0, 'Khi mọi thành viên đều giữ cam kết, tập thể sẽ gắn kết và làm việc hiệu quả.', 'Thông hiểu'],
    ['Trong kinh doanh và xã hội, giữ chữ tín thể hiện qua việc nào?', ['Bán hàng đúng chất lượng đã cam kết, giao hàng đúng hẹn.', 'Quảng cáo quá sự thật để bán nhanh.', 'Trộn hàng kém chất lượng khi khách không để ý.', 'Thay đổi giá đột ngột sau khi đã chốt.'], 0, 'Giữ chữ tín trong sản xuất, kinh doanh là bảo đảm chất lượng và thực hiện đúng cam kết.', 'Thông hiểu'],
    ['Hành vi nào sau đây là biểu hiện của người THIẾU chữ tín?', ['Trả sách thư viện đúng ngày ghi trên phiếu.', 'Nhận nhiệm vụ làm slide nhóm nhưng sát giờ nộp mới báo chưa làm.', 'Đến điểm hẹn học nhóm sớm 5 phút.', 'Thực hiện đúng lời hứa phụ giúp bố mẹ dọn phòng.'], 1, 'Để sát giờ mới báo chưa làm gây ảnh hưởng cả nhóm và làm mất chữ tín.', 'Nhận biết'],
    ['Vì sao nói "Chữ tín quý hơn vàng"?', ['Vì vàng mất còn có thể kiếm lại, còn niềm tin đã mất rất khó gây dựng lại.', 'Vì chữ tín có thể đem bán lấy tiền ngay.', 'Vì vàng không có giá trị gì.', 'Vì ai giữ chữ tín sẽ nhặt được vàng.'], 0, 'Uy tín và niềm tin là tài sản tinh thần vô giá của mỗi con người.', 'Thông hiểu'],
    ['Nếu một lời hứa vô tình dẫn tới việc làm sai trái (như hứa đi trốn học cùng bạn), em nên làm gì?', ['Vẫn làm theo để khỏi mang tiếng thất hứa.', 'Thẳng thắn rút lại lời hứa, giải thích đó là việc sai và khuyên bạn cùng dừng lại.', 'Đi một nửa đường rồi quay về.', 'Im lặng không nói gì.'], 1, 'Giữ chữ tín chỉ áp dụng cho việc đúng đắn; không bao giờ giữ lời hứa làm điều sai trái.', 'Vận dụng cao'],
    ['Trong gia đình, học sinh giữ chữ tín với cha mẹ qua việc nào?', ['Hứa học xong mới chơi game và thực hiện nghiêm túc dù bố mẹ vắng nhà.', 'Chỉ ngồi vào bàn khi nghe tiếng xe bố mẹ về.', 'Hứa đi ngủ lúc 22h nhưng trùm chăn dùng điện thoại tới khuya.', 'Hứa dọn phòng rồi để em nhỏ làm hộ.'], 0, 'Tự giác làm đúng điều đã hứa với cha mẹ thể hiện sự trưởng thành và đáng tin cậy.', 'Nhận biết'],
    ['Câu "Quân tử nhất ngôn" đề cao đức tính nào?', ['Nói nhiều trong mọi cuộc họp.', 'Lời đã nói ra là chắc chắn, giữ trọn cam kết.', 'Không bao giờ lắng nghe ai.', 'Chỉ nói một câu mỗi ngày.'], 1, '"Quân tử nhất ngôn" ca ngợi người có lời nói đáng tin, luôn giữ lời hứa.', 'Thông hiểu'],
    ['Mối liên hệ giữa trung thực và giữ chữ tín là gì?', ['Trung thực là nền tảng giúp con người không hứa dối và luôn giữ trọn chữ tín.', 'Hai phẩm chất này không liên quan đến nhau.', 'Giữ chữ tín quan trọng hơn nên có thể nói dối.', 'Chỉ cần một trong hai là đủ.'], 0, 'Người trung thực sẽ chân thật từ lúc hứa đến lúc thực hiện, tạo nên chữ tín vững bền.', 'Thông hiểu'],
    ['Trước khi hứa giúp bạn ôn bài vào cuối tuần, điều quan trọng nhất em cần làm là gì?', ['Hứa bừa ngay cho bạn vui rồi tính sau.', 'Xem lại lịch học và việc nhà để chắc chắn thực hiện đúng lời hứa.', 'Hứa xong nhờ anh chị đi thay.', 'Từ chối giúp mọi người để khỏi phải hứa.'], 1, 'Kiểm tra lịch và năng lực trước khi nhận lời giúp em luôn giữ trọn chữ tín.', 'Vận dụng', true],
    ['Em hẹn 8h sáng Chủ nhật cùng nhóm làm mô hình GDCD, nhưng 7h trời mưa rất to đường ngập. Em xử lý thế nào?', ['Ngủ tiếp vì nghĩ chắc mọi người cũng nghỉ.', 'Nhắn ngay vào nhóm báo tình hình, đề xuất lùi giờ hoặc họp online để cả nhóm chủ động.', 'Đợi 9h mới nhắn xin lỗi.', 'Bỏ luôn buổi họp không báo.'], 1, 'Chủ động thông báo sớm và đưa giải pháp thay thế là ứng xử giữ chữ tín văn minh.', 'Vận dụng', true],
    ['Bạn Lan mượn cuốn truyện yêu thích của em và hẹn thứ Hai trả. Đến thứ Hai Lan mang trả đúng hẹn và còn bọc bìa mới. Em cảm thấy thế nào?', ['Bình thường, không có gì đáng quý.', 'Rất tin tưởng Lan và sẵn sàng chia sẻ thêm nhiều sách hay với bạn.', 'Lo lắng Lan làm hỏng sách.', 'Ngại không dám cho mượn nữa.'], 1, 'Giữ lời hứa và trân trọng đồ mượn giúp tình bạn thêm tin cậy bền lâu.', 'Nhận biết', true],
    ['Em nhận phần tìm tư liệu cho bài thuyết trình hạn chót tối thứ Năm. Tối thứ Tư em bị sốt nhẹ không thể hoàn thành toàn bộ. Cách làm tốt nhất là gì?', ['Cố giấu bệnh, sáng thứ Sáu lên lớp mới bảo chưa làm.', 'Gửi sớm phần đã làm cho nhóm vào tối thứ Tư, xin lỗi và nhờ các bạn hỗ trợ nốt phần còn lại.', 'Tự ý đẩy việc sang bạn khác mà không hỏi.', 'Tắt điện thoại nghỉ ngơi không báo nhóm.'], 1, 'Báo sớm và bàn giao phần đã hoàn thành giúp nhóm xử lý kịp thời mà vẫn giữ chữ tín.', 'Vận dụng cao', true],
    ['Bạn thân rủ em hứa rằng sẽ cho bạn xem bài trong kỳ thi cuối kỳ tới. Em nên làm gì?', ['Đồng ý hứa cho bạn yên tâm.', 'Từ chối lời hứa sai trái này và đề nghị cùng nhau ôn tập nghiêm túc từ bây giờ.', 'Hứa đại rồi tới hôm thi tính sau.', 'Im lặng gật đầu.'], 1, 'Không bao giờ hứa làm điều gian lận; hãy chuyển thành lời hứa tích cực cùng học tốt.', 'Vận dụng cao', true],
    ['Em đã hứa với em trai cuối tuần sẽ dạy em đi xe đạp, nhưng đúng hôm đó bạn lại rủ đi xem phim. Em chọn cách nào?', ['Bỏ mặc em trai đi xem phim với bạn ngay.', 'Giữ đúng lời hứa dạy em đi xe đạp trước, hoặc xin phép em sắp xếp rõ khung giờ để vẫn trọn vẹn lời hứa.', 'Bảo em tự tập một mình.', 'Nói dối em là mình bị đau chân.'], 1, 'Trân trọng lời hứa cả với người nhỏ tuổi hơn mình thể hiện nhân cách đẹp.', 'Vận dụng', true],
    ['Một bạn trong lớp thường xuyên hứa nộp quỹ kế hoạch nhỏ nhưng cứ khất hết tuần này sang tuần khác. Em nên góp ý thế nào?', ['Chế giễu bạn trước toàn lớp.', 'Trao đổi riêng nhẹ nhàng, hỏi xem bạn có khó khăn gì không và nhắc bạn giữ đúng hẹn.', 'Bỏ tên bạn khỏi danh sách lớp.', 'Kể xấu bạn với lớp khác.'], 1, 'Góp ý tế nhị vừa thể hiện sự tôn trọng vừa giúp bạn rèn chữ tín.', 'Vận dụng', true],
    ['Em đặt mua một món đồ thủ công của bạn cùng trường và đã hẹn chiều nay nhận. Nếu bất ngờ chưa mang đủ tiền, em nên làm gì?', ['Tránh mặt bạn luôn.', 'Chủ động gặp bạn nói rõ, xin lỗi và hẹn chính xác sáng mai thanh toán đủ.', 'Chê món đồ xấu để hủy mua.', 'Nhờ bạn khác ra nói dối hộ.'], 1, 'Thẳng thắn nhận thiếu sót và giữ đúng hẹn mới là cách bảo vệ uy tín cá nhân.', 'Vận dụng', true],
    ['Học sinh lập mục tiêu "Mỗi ngày đọc 15 phút sách" và kiên trì làm đúng cam kết với chính mình. Điều đó thể hiện điều gì?', ['Giữ chữ tín với chính bản thân mình để rèn kỷ luật tự giác.', 'Chỉ là việc làm ngẫu hứng.', 'Không liên quan đến chữ tín.', 'Phải có người giám sát mới gọi là giữ chữ tín.'], 0, 'Giữ lời hứa với chính mình là nền tảng của bản lĩnh và sự tự tin.', 'Vận dụng cao'],
    ['Khi làm trưởng nhóm, cách nào giúp cả nhóm rèn thói quen giữ chữ tín?', ['Giao việc chung chung không ghi hạn chót.', 'Thống nhất rõ người phụ trách, thời hạn cụ thể và nhắc nhau thân thiện trước hạn.', 'Tự làm hết mọi việc thay các bạn.', 'Chỉ kiểm tra vào phút cuối cùng.'], 1, 'Cam kết rõ ràng và phối hợp minh bạch giúp mọi thành viên dễ giữ chữ tín.', 'Vận dụng'],
    ['Trong giao tiếp hằng ngày, điều gì giúp lời nói của em có trọng lượng?', ['Nói thật to và khẳng định chắc nịch dù chưa chắc làm được.', 'Nói ít hơn làm, đã hứa điều gì thì nỗ lực thực hiện trọn vẹn điều đó.', 'Hứa hẹn nhiều để ai cũng vui.', 'Chỉ hứa với người lớn.'], 1, 'Hành động thực tế đúng như lời đã nói chính là sức mạnh của chữ tín.', 'Thông hiểu'],
    ['Giá trị cốt lõi mà Vương Quốc Giữ Chữ Tín muốn gửi gắm là gì?', ['Lời hứa là cầu nối xây dựng niềm tin bền vững giữa con người với nhau.', 'Hứa càng nhiều càng thể hiện sự nhiệt tình.', 'Chỉ người lớn đi làm mới cần giữ chữ tín.', 'Đúng hẹn chỉ quan trọng trong giờ thi.'], 0, 'Giữ chữ tín là nền tảng của sự tin cậy trong học tập, tình bạn và xã hội.', 'Nhận biết'],
  ],
  [
    ['Nhận định sau Đúng hay Sai: "Giữ chữ tín chỉ quan trọng trong kinh doanh của người lớn, học sinh lớp 7 chưa cần rèn luyện."', false, 'Sai. Chữ tín cần được rèn ngay từ tuổi học sinh qua việc đúng giờ, giữ lời hứa và hoàn thành nhiệm vụ.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Đi học đúng giờ và trả sách thư viện đúng hạn là biểu hiện thiết thực của giữ chữ tín."', true, 'Đúng. Tuân thủ đúng thời gian đã hẹn là nền tảng của chữ tín.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Đã lỡ hứa làm một việc vi phạm nội quy trường thì vẫn phải cố thực hiện để giữ chữ tín."', false, 'Sai. Không giữ lời hứa cho hành vi sai trái; cần dừng lại và sửa sai.', 'Vận dụng'],
    ['Nhận định sau Đúng hay Sai: "Khi gặp trở ngại bất khả kháng không thể giữ hẹn, báo sớm và xin lỗi chân thành giúp bảo vệ chữ tín."', true, 'Đúng. Sự minh bạch và chủ động khắc phục cho thấy thái độ tôn trọng người khác.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Người hay thất hứa sẽ dần đánh mất lòng tin của bạn bè và thầy cô."', true, 'Đúng. Niềm tin rất dễ rạn nứt khi lời nói không đi đôi với việc làm.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Giữ lời hứa với em nhỏ không quan trọng bằng giữ lời hứa với thầy cô."', false, 'Sai. Lời hứa với bất kỳ ai, kể cả trẻ nhỏ, đều đáng được tôn trọng như nhau.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Chỉ hứa những điều trong khả năng thực hiện là cách thông minh để luôn giữ chữ tín."', true, 'Đúng. Cân nhắc trước khi hứa giúp tránh tình trạng hứa suông.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Nộp bài tập nhóm đúng thời hạn đã thống nhất là biểu hiện giữ chữ tín với tập thể."', true, 'Đúng. Hoàn thành đúng cam kết nhóm giúp tập thể tin tưởng và thành công.', 'Nhận biết'],
    ['Nhận định sau Đúng hay Sai: "Hứa suông cho bạn vui lòng rồi quên luôn không gây ảnh hưởng gì."', false, 'Sai. Hứa suông khiến bạn thất vọng và làm giảm uy tín của chính mình.', 'Thông hiểu'],
    ['Nhận định sau Đúng hay Sai: "Giữ chữ tín với chính bản thân mình giúp học sinh hình thành kỷ luật học tập tốt."', true, 'Đúng. Kiên trì thực hiện kế hoạch tự đặt ra giúp em trưởng thành mỗi ngày.', 'Thông hiểu'],
  ],
  [
    ['Chọn TẤT CẢ những hành vi thể hiện việc giữ chữ tín:', ['Trả đồ mượn của bạn đúng ngày đã hẹn.', 'Đến buổi học nhóm đúng giờ đã thống nhất.', 'Hứa làm bài nhóm rồi đến sát giờ mới báo quên.', 'Hoàn thành lời hứa phụ giúp bố mẹ dọn dẹp cuối tuần.'], [0, 1, 3], 'Trả đồ đúng hẹn, đến đúng giờ và làm tròn lời hứa với cha mẹ là biểu hiện giữ chữ tín.', 'Nhận biết'],
    ['Chọn TẤT CẢ những nguyên tắc giúp em giữ trọn chữ tín:', ['Cân nhắc kỹ trước khi nhận lời hứa.', 'Ghi chú lại lịch hẹn để không bị quên.', 'Hứa thật nhiều để gây thiện cảm ban đầu.', 'Chủ động báo sớm và khắc phục nếu gặp sự cố bất khả kháng.'], [0, 1, 3], 'Cân nhắc kỹ, ghi nhớ cẩn thận và minh bạch khi có sự cố giúp chữ tín luôn vững vàng.', 'Thông hiểu'],
    ['Chọn TẤT CẢ các hành vi làm đánh mất chữ tín cần tránh:', ['Thường xuyên đi học muộn, trễ hẹn.', 'Hứa suông không thực hiện.', 'Chủ động hoàn thành bài tập trước hạn.', 'Tự ý bỏ nhiệm vụ nhóm không thông báo.'], [0, 1, 3], 'Trễ hẹn, hứa suông và bỏ việc không báo làm rạn nứt lòng tin.', 'Nhận biết'],
    ['Chọn TẤT CẢ các câu tục ngữ, thành ngữ nói về chữ tín:', ['Một lần bất tín, vạn lần bất tin.', 'Nói lời phải giữ lấy lời.', 'Quân tử nhất ngôn.', 'Uống nước nhớ nguồn.'], [0, 1, 2], 'Ba câu đầu đều đề cao uy tín và trọng lời hứa.', 'Thông hiểu'],
    ['Chọn TẤT CẢ những cách xử lý đúng khi biết mình có thể trễ hẹn giao bài nhóm:', ['Báo trước cho trưởng nhóm càng sớm càng tốt.', 'Gửi trước phần đã hoàn thiện để nhóm nắm tiến độ.', 'Tắt điện thoại chờ qua ngày mai.', 'Xin lỗi chân thành và cam kết giờ hoàn thành cụ thể.'], [0, 1, 3], 'Minh bạch, chủ động bàn giao và cam kết khắc phục giúp bảo vệ uy tín.', 'Vận dụng'],
  ],
  [
    ['Điền từ còn thiếu: "Giữ chữ tín là coi trọng ____ tin của mọi người đối với mình." (1 tiếng)', ['lòng', 'long', 'niềm', 'niem'], 'Giữ chữ tín là biết trân trọng lòng tin (niềm tin) của mọi người.', 'Nhận biết'],
    ['Điền từ vào câu tục ngữ: "Một lần bất tín, vạn lần bất ____." (1 tiếng)', ['tin'], 'Một lần thất hứa khiến người khác khó lòng tin tưởng về sau.', 'Nhận biết'],
    ['Điền từ vào câu ca dao: "Nói lời phải giữ lấy ____ / Đừng như con bướm đậu rồi lại bay." (1 tiếng)', ['lời', 'loi'], 'Khuyên con người nói đi đôi với làm, trọng lời hứa.', 'Nhận biết'],
    ['Điền từ thích hợp: "Trước khi đưa ra lời hứa, cần cân nhắc kỹ ____ thực hiện của bản thân." (2 tiếng, bắt đầu bằng chữ k)', ['khả năng', 'kha nang'], 'Chỉ nên hứa những việc phù hợp với khả năng và điều kiện thực tế.', 'Thông hiểu'],
  ],
  [
    ['Ghép hành vi ở cột trái với đánh giá đúng ở cột phải:', [['Trả sách thư viện đúng hạn quy định', 'Biểu hiện giữ chữ tín'], ['Hứa học nhóm 8h nhưng 9h mới tới không báo', 'Thất hứa, thiếu chữ tín'], ['Bị ốm đột xuất liền báo sớm để nhóm sắp xếp', 'Ứng xử trách nhiệm bảo vệ chữ tín']], 'Giữ chữ tín gồm sự đúng hẹn và minh bạch khi gặp sự cố.', 'Thông hiểu'],
    ['Ghép đối tượng bên trái với việc làm giữ chữ tín phù hợp bên phải:', [['Với thầy cô', 'Nộp bài đúng hạn, thực hiện đúng nội quy'], ['Với bạn bè', 'Giữ đồ mượn cẩn thận và trả đúng hẹn'], ['Với cha mẹ', 'Học bài xong mới giải trí như đã hứa']], 'Học sinh thực hành giữ chữ tín trong mọi mối quan hệ hằng ngày.', 'Nhận biết'],
    ['Ghép tình huống bên trái với nguyên tắc ứng xử đúng bên phải:', [['Bạn rủ hứa việc sai trái', 'Kiên quyết từ chối lời hứa xấu'], ['Quá bận nhiều việc cuối tuần', 'Cân nhắc kỹ trước khi nhận lời'], ['Lỡ quên hẹn với bạn', 'Xin lỗi chân thành và bù đắp ngay']], 'Rèn nguyên tắc đúng giúp em trở thành người đáng tin cậy.', 'Vận dụng'],
  ]
);

export const QUESTION_BANK_PART_1: Question[] = [
  ...REALM_1_QUESTIONS,
  ...REALM_2_QUESTIONS,
  ...REALM_3_QUESTIONS,
  ...REALM_4_QUESTIONS,
];
