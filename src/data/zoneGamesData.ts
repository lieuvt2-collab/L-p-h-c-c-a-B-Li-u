export interface FlipPairItem {
  id: string;
  left: string;
  right: string;
}

export interface ObstacleHurdle {
  id: string;
  obstacleName: string;
  situation: string;
  options: string[];
  correctIndex: number;
  successTip: string;
}

export interface ZoneGameContent {
  flipPairs: FlipPairItem[];
  hurdles: ObstacleHurdle[];
}

export const ZONE_GAMES_DATA: Record<string, ZoneGameContent> = {
  // 1. Đảo Nhân cách
  'dd-khu-2': {
    flipPairs: [
      { id: 'p1', left: 'Siêng năng', right: 'Làm việc tự giác, đều đặn mỗi ngày' },
      { id: 'p2', left: 'Kiên trì', right: 'Bền bỉ vượt khó đến khi đạt mục tiêu' },
      { id: 'p3', left: 'Có công mài sắt', right: 'Có ngày nên kim' },
      { id: 'p4', left: 'Trái với siêng năng', right: 'Lười biếng, bỏ cuộc giữa chừng' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Hố lười biếng',
        situation: 'Tối nay trời mát nhưng còn bài tập Toán chưa làm xong. Em chọn cách nào để vượt qua?',
        options: [
          'Đợi sáng mai lên lớp chép vội của bạn.',
          'Ngồi vào bàn làm đúng giờ theo thời gian biểu đã lập.',
          'Xem điện thoại thêm 2 tiếng rồi đi ngủ.',
        ],
        correctIndex: 1,
        successTip: 'Tuyệt vời! Duy trì thời gian biểu đều đặn giúp em vượt hố lười biếng.',
      },
      {
        id: 'h2',
        obstacleName: 'Tảng đá Bài khó',
        situation: 'Gặp một bài hình học nghĩ 15 phút chưa ra, em sẽ làm gì để nhảy qua tảng đá?',
        options: [
          'Gấp sách lại vì chắc chắn mình không làm được.',
          'Đọc lại lý thuyết, vẽ lại hình và kiên nhẫn thử hướng giải khác.',
          'Chép bừa một đáp số cho xong.',
        ],
        correctIndex: 1,
        successTip: 'Chính xác! Kiên trì phân tích lại đề là chìa khóa chinh phục bài khó.',
      },
      {
        id: 'h3',
        obstacleName: 'Dốc Trì hoãn',
        situation: 'Cuối tuần được giao dự án nhóm nhỏ làm mô hình tái chế trong 5 ngày.',
        options: [
          'Chia việc làm từng phần nhỏ mỗi ngày để hoàn thành đúng hạn.',
          'Để đến tối chủ nhật mới cuống cuồng làm.',
          'Nhờ bố mẹ làm hộ hết cho nhanh.',
        ],
        correctIndex: 0,
        successTip: 'Xuất sắc! Chia nhỏ mục tiêu và làm đều đặn giúp em về đích nhẹ nhàng.',
      },
    ],
  },
  'dd-khu-3': {
    flipPairs: [
      { id: 'p1', left: 'Tôn trọng sự thật', right: 'Nói và làm đúng sự thật khách quan' },
      { id: 'p2', left: 'Khi mắc lỗi', right: 'Dũng cảm nhận lỗi và sửa sai' },
      { id: 'p3', left: 'Tin chưa kiểm chứng', right: 'Không vội chia sẻ, lan truyền' },
      { id: 'p4', left: 'Cây ngay', right: 'Không sợ chết đứng' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Sương mù Đổ lỗi',
        situation: 'Em vô tình làm rách trang sách mượn ở thư viện trường.',
        options: [
          'Lén trả lại giá sách coi như không biết gì.',
          'Báo với cô thủ thư, nhận lỗi và dán băng keo giấy cẩn thận.',
          'Đổ tại bạn ngồi cạnh làm rách.',
        ],
        correctIndex: 1,
        successTip: 'Dũng cảm nhận lỗi giúp em vượt qua Sương mù Đổ lỗi thật bản lĩnh!',
      },
      {
        id: 'h2',
        obstacleName: 'Bẫy Tin đồn',
        situation: 'Trên nhóm lớp có tin đồn chưa rõ nguồn về một bạn chuyển trường.',
        options: [
          'Kể lại ngay cho cả tổ nghe cho vui.',
          'Không hùa theo, nhắc bạn kiểm chứng và giữ tôn trọng với bạn mới.',
          'Đăng thêm bình luận trêu chọc.',
        ],
        correctIndex: 1,
        successTip: 'Chuẩn rồi! Không lan truyền tin bịa đặt là biểu hiện của sự trung thực.',
      },
      {
        id: 'h3',
        obstacleName: 'Cửa ải Kiểm tra',
        situation: 'Trong giờ kiểm tra 15 phút, bạn thân xin nhìn bài của em.',
        options: [
          'Cho bạn chép để giữ tình bạn.',
          'Từ chối khéo và hẹn giờ ra chơi sẽ giảng lại phần bạn chưa hiểu.',
          'Quay bài hộ bạn.',
        ],
        correctIndex: 1,
        successTip: 'Tuyệt vời! Trung thực trong thi cử mới giúp bạn tiến bộ thực sự.',
      },
    ],
  },
  'kt-khu-3': {
    flipPairs: [
      { id: 'p1', left: 'Tự nhận thức', right: 'Hiểu đúng điểm mạnh, điểm yếu của mình' },
      { id: 'p2', left: 'Biết ưu điểm', right: 'Tự tin phát huy, không tự kiêu' },
      { id: 'p3', left: 'Biết hạn chế', right: 'Lập kế hoạch rèn luyện cải thiện' },
      { id: 'p4', left: 'Khi bạn góp ý đúng', right: 'Lắng nghe cầu thị và tiếp thu' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Gương mờ Tự ti',
        situation: 'Thấy bạn viết chữ rất đẹp còn mình viết hơi xấu, em nghĩ thế nào?',
        options: [
          'Chán nản nghĩ mình chẳng có khả năng gì.',
          'Nhận ra điểm mạnh khác của mình và luyện viết nắn nót 10 phút mỗi ngày.',
          'Ghét bạn vì bạn viết đẹp hơn.',
        ],
        correctIndex: 1,
        successTip: 'Đúng rồi! Hiểu mình và kiên trì cải thiện giúp em tự tin tỏa sáng.',
      },
      {
        id: 'h2',
        obstacleName: 'Đỉnh dốc Tự kiêu',
        situation: 'Em vừa đạt điểm 10 môn GDCD cao nhất lớp.',
        options: [
          'Khoe khoang và chê các bạn điểm thấp hơn.',
          'Vui mừng khiêm tốn, tiếp tục học đều và sẵn sàng chia sẻ cách học cho bạn.',
          'Chủ quan không cần ôn bài tiếp nữa.',
        ],
        correctIndex: 1,
        successTip: 'Tuyệt! Khiêm tốn và giữ phong độ học tập là bản lĩnh công dân lớp 6.',
      },
      {
        id: 'h3',
        obstacleName: 'Ngã ba Sở thích',
        situation: 'Lớp mở CLB Tin học và CLB Mỹ thuật, em vẽ tốt nhưng hay vội vàng.',
        options: [
          'Đăng ký CLB Mỹ thuật để phát huy thế mạnh và rèn thêm tính tỉ mỉ.',
          'Không tham gia gì vì sợ làm chưa tốt.',
          'Đăng ký cho có rồi nghỉ buổi đầu.',
        ],
        correctIndex: 0,
        successTip: 'Chọn đúng sở trường giúp em phát triển bản thân hiệu quả nhất!',
      },
    ],
  },
  'dd-khu-4': {
    flipPairs: [
      { id: 'p1', left: 'Tự lập', right: 'Tự làm lấy việc của mình, không ỷ lại' },
      { id: 'p2', left: 'Buổi tối lớp 6', right: 'Tự soạn sách vở và đặt báo thức' },
      { id: 'p3', left: 'Khác với bảo thủ', right: 'Tự lập nhưng vẫn biết hỏi khi cần' },
      { id: 'p4', left: 'Việc nhà vừa sức', right: 'Gấp chăn màn, rửa bát, quét nhà' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Chuông báo thức',
        situation: '6h15 sáng chuông reo nhưng ngoài trời còn se lạnh.',
        options: [
          'Tắt chuông ngủ tiếp chờ mẹ gọi cuống lên.',
          'Ngồi dậy ngay, gấp chăn gọn gàng và vệ sinh cá nhân.',
          'Nhờ mẹ soạn cặp trong lúc mình nằm thêm.',
        ],
        correctIndex: 1,
        successTip: 'Khởi đầu ngày mới thật tự lập! Em đã vượt ải đầu tiên.',
      },
      {
        id: 'h2',
        obstacleName: 'Cửa ải Việc nhà',
        situation: 'Bố mẹ đi làm về muộn, bếp còn ít rau cần nhặt và bàn học hơi bừa.',
        options: [
          'Chơi game chờ bố mẹ về dọn.',
          'Chủ động dọn góc học tập và phụ giúp nhặt rau nấu cơm.',
          'Nói đây là việc của người lớn.',
        ],
        correctIndex: 1,
        successTip: 'Tuyệt vời! Chủ động chia sẻ việc nhà là biểu hiện đẹp của tự lập.',
      },
      {
        id: 'h3',
        obstacleName: 'Bẫy Tự ái',
        situation: 'Gặp một khái niệm khó trong bài mới sau khi đã tự đọc 2 lần vẫn chưa rõ.',
        options: [
          'Cố giấu không hỏi ai vì nghĩ tự lập là không được hỏi.',
          'Ghi chú chỗ thắc mắc để mạnh dạn hỏi thầy cô và trao đổi cùng bạn.',
          'Bỏ qua phần đó luôn.',
        ],
        correctIndex: 1,
        successTip: 'Chuẩn xác! Tự lập là tự lực trước và biết tìm hỗ trợ đúng cách.',
      },
    ],
  },

  // 2. Đảo Sẻ chia
  'sc-khu-1': {
    flipPairs: [
      { id: 'p1', left: 'Yêu thương con người', right: 'Quan tâm, cảm thông và giúp đỡ' },
      { id: 'p2', left: 'Bạn bị ốm nghỉ học', right: 'Thăm hỏi và chép bài giúp bạn' },
      { id: 'p3', left: 'Lá lành', right: 'Đùm lá rách' },
      { id: 'p4', left: 'Yêu thương đúng đắn', right: 'Không bao che khuyết điểm sai trái' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Hàng rào Lạnh lùng',
        situation: 'Một bạn cùng tổ bị trượt chân ngã nhẹ ở sân trường.',
        options: [
          'Cười trêu bạn hậu đậu.',
          'Chạy tới đỡ bạn dậy, hỏi xem có đau không và dìu bạn vào phòng y tế nếu cần.',
          'Đi thẳng coi như không thấy.',
        ],
        correctIndex: 1,
        successTip: 'Ấm áp quá! Lòng nhân ái giúp em vượt qua hàng rào lạnh lùng.',
      },
      {
        id: 'h2',
        obstacleName: 'Cầu Sẻ chia',
        situation: 'Trường phát động quyên góp sách giáo khoa cũ tặng học sinh vùng lũ.',
        options: [
          'Chọn sách còn sạch đẹp, bọc lại cẩn thận để gửi tặng.',
          'Gửi quyển vở rách nát không dùng được.',
          'Không quan tâm vì không phải việc của mình.',
        ],
        correctIndex: 0,
        successTip: 'Tấm lòng sẻ chia trân trọng khiến món quà càng thêm ý nghĩa!',
      },
      {
        id: 'h3',
        obstacleName: 'Khúc cua Bao che',
        situation: 'Bạn thân định trốn tiết học cuối để ra quán net và nhờ em điểm danh hộ.',
        options: [
          'Điểm danh hộ vì thương bạn.',
          'Khuyên bạn ở lại lớp học vì đó mới là thương bạn thật lòng.',
          'Đi theo bạn luôn.',
        ],
        correctIndex: 1,
        successTip: 'Rất tỉnh táo! Yêu thương thật lòng là giúp bạn đi đúng hướng.',
      },
    ],
  },
  'kt-khu-1': {
    flipPairs: [
      { id: 'p1', left: 'Tiết kiệm', right: 'Sử dụng hợp lý, tránh lãng phí' },
      { id: 'p2', left: 'Khác với keo kiệt', right: 'Sẵn sàng chi cho việc chính đáng' },
      { id: 'p3', left: 'Ra khỏi phòng học', right: 'Tắt hết đèn, quạt không dùng' },
      { id: 'p4', left: 'Tiết kiệm thời gian', right: 'Học ra học, chơi ra chơi đúng giờ' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Vòi nước Rò rỉ',
        situation: 'Rửa tay xong ở nhà vệ sinh trường, em thấy một vòi bên cạnh đang chảy nhỏ giọt.',
        options: [
          'Vặn khóa chặt lại rồi báo bác bảo vệ nếu vòi hỏng.',
          'Chỉ rửa tay mình xong rồi bỏ đi.',
          'Mở to thêm để nghịch nước.',
        ],
        correctIndex: 0,
        successTip: 'Tuyệt vời! Một hành động nhỏ giúp tiết kiệm hàng lít nước sạch.',
      },
      {
        id: 'h2',
        obstacleName: 'Núi Giấy nháp',
        situation: 'Cuối năm học còn nhiều quyển vở mới viết vài trang.',
        options: [
          'Vứt hết vào sọt rác cho nhẹ cặp.',
          'Đóng lại phần giấy trắng làm vở nháp hoặc gửi tặng bạn vùng khó khăn.',
          'Xé máy bay giấy ném ngoài hành lang.',
        ],
        correctIndex: 1,
        successTip: 'Chuẩn! Biết tận dụng giấy vở là công dân lớp 6 tiết kiệm và xanh.',
      },
      {
        id: 'h3',
        obstacleName: 'Ngã rẽ Keo kiệt',
        situation: 'Lớp góp quỹ nhỏ mua hoa chúc mừng cô giáo 20/11 (mỗi bạn 5.000đ từ tiền ăn sáng/heo đất).',
        options: [
          'Không đóng dù có tiền tiết kiệm vì sợ tốn.',
          'Vui vẻ trích từ ống heo tiết kiệm để chung vui cùng tập thể lớp.',
          'Đòi bạn đóng hộ.',
        ],
        correctIndex: 1,
        successTip: 'Xuất sắc! Em phân biệt rất rõ giữa tiết kiệm và keo kiệt.',
      },
    ],
  },
  'sc-khu-3': {
    flipPairs: [
      { id: 'p1', left: 'Trách nhiệm tập thể', right: 'Làm tròn phần việc chung của lớp' },
      { id: 'p2', left: 'Trực nhật tổ', right: 'Cùng nhau quét dọn, lau bảng sạch sẽ' },
      { id: 'p3', left: 'Khi nhóm bất đồng', right: 'Bình tĩnh lắng nghe và tìm giải pháp chung' },
      { id: 'p4', left: 'Gìn giữ lớp xanh', right: 'Tưới cây, không xả rác trong ngăn bàn' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Đống rác Ngăn bàn',
        situation: 'Cuối buổi học, dưới ngăn bàn của tổ em còn vỏ giấy kẹo.',
        options: [
          'Để đó cho tổ trực nhật ngày mai quét.',
          'Tự giác nhặt bỏ vào thùng rác đúng quy định trước khi về.',
          'Đá sang gầm bàn bên cạnh.',
        ],
        correctIndex: 1,
        successTip: 'Quá chuẩn! Giữ vệ sinh từ chỗ ngồi mình là trách nhiệm với tập thể.',
      },
      {
        id: 'h2',
        obstacleName: 'Cửa ải Nhóm học',
        situation: 'Cả nhóm 4 bạn chuẩn bị thuyết trình GDCD, một bạn chưa quen làm slide.',
        options: [
          'Gạch tên bạn ra khỏi nhóm luôn.',
          'Hướng dẫn bạn làm phần tìm ảnh và cùng nhau ghép bài.',
          'Làm hết rồi phàn nàn sau lưng bạn.',
        ],
        correctIndex: 1,
        successTip: 'Tinh thần đồng đội gắn kết giúp cả tổ vượt ải thành công!',
      },
      {
        id: 'h3',
        obstacleName: 'Tín hiệu Xin lỗi',
        situation: 'Do đi học muộn mà em làm tổ bị trừ điểm thi đua tuần.',
        options: [
          'Cãi lại sao đỏ cho đỡ bị trừ.',
          'Chân thành xin lỗi cả tổ và đặt báo thức sớm hơn 15 phút từ ngày mai.',
          'Im lặng bỏ về.',
        ],
        correctIndex: 1,
        successTip: 'Dũng cảm nhận trách nhiệm là phẩm chất đáng quý nhất!',
      },
    ],
  },
  'sc-khu-4': {
    flipPairs: [
      { id: 'p1', left: 'Giao tiếp trên mạng', right: 'Lễ phép, lịch sự như ngoài đời thực' },
      { id: 'p2', left: 'Thông tin cần bảo mật', right: 'Mật khẩu, mã OTP, địa chỉ nhà' },
      { id: 'p3', left: 'Bắt nạt trực tuyến', right: 'Chặn, lưu bằng chứng, báo người lớn' },
      { id: 'p4', left: 'Link trúng thưởng lạ', right: 'Tuyệt đối không bấm vào' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Bẫy Link quà tặng',
        situation: 'Tin nhắn lạ gửi link "Nhận ngay bộ skin game miễn phí, nhập mật khẩu tại đây".',
        options: [
          'Bấm ngay kẻo hết hạn.',
          'Không bấm link, xóa tin nhắn và cảnh báo cho bố mẹ biết.',
          'Gửi tiếp link đó cho bạn cùng lớp.',
        ],
        correctIndex: 1,
        successTip: 'An toàn tuyệt đối! Em đã né được Bẫy Link lừa đảo.',
      },
      {
        id: 'h2',
        obstacleName: 'Cơn bão Bình luận xấu',
        situation: 'Một số người đăng ảnh chế trêu chọc ngoại hình bạn cùng khối trên mạng xã hội.',
        options: [
          'Thả ha ha cho vui.',
          'Không chia sẻ, nhắn tin động viên bạn và báo cô giáo chủ nhiệm.',
          'Tải về làm ảnh đại diện.',
        ],
        correctIndex: 1,
        successTip: 'Tử tế trên không gian mạng giúp bảo vệ bạn bè khỏi tổn thương!',
      },
      {
        id: 'h3',
        obstacleName: 'Khóa Bảo mật',
        situation: 'Bạn mượn tài khoản học trực tuyến của em để xem bài và hỏi mật khẩu email bố mẹ.',
        options: [
          'Đọc luôn mật khẩu email cho bạn.',
          'Chỉ hỗ trợ gửi ảnh chụp bài giảng, tuyệt đối giữ bí mật mật khẩu cá nhân.',
          'Đặt mật khẩu là 123456 cho dễ nhớ.',
        ],
        correctIndex: 1,
        successTip: 'Chính xác! Em đã nắm vững lá chắn bảo mật thông tin số.',
      },
    ],
  },

  // 3. Đảo Di sản
  'dd-khu-1': {
    flipPairs: [
      { id: 'p1', left: 'Truyền thống gia đình', right: 'Giá trị tốt đẹp được truyền từ thế hệ trước' },
      { id: 'p2', left: 'Gia phong hiếu nghĩa', right: 'Kính trên nhường dưới, lễ phép' },
      { id: 'p3', left: 'Uống nước', right: 'Nhớ nguồn' },
      { id: 'p4', left: 'Thái độ với hủ tục', right: 'Kế thừa tinh hoa, xóa bỏ hủ tục lạc hậu' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Cánh cổng Ký ức',
        situation: 'Dịp giỗ tổ gia đình, ông nội kể lại truyền thống hiếu học vượt khó của dòng họ.',
        options: [
          'Xin phép cầm điện thoại ngồi góc riêng chơi game.',
          'Chú ý lắng nghe, hỏi thêm chuyện ngày xưa và ghi nhớ điều hay.',
          'Chê chuyện ngày xưa lỗi thời.',
        ],
        correctIndex: 1,
        successTip: 'Trân trọng cội nguồn gia đình giúp em có thêm động lực vươn lên!',
      },
      {
        id: 'h2',
        obstacleName: 'Ngã tư Nghề truyền thống',
        situation: 'Nhà bác có nghề làm bánh cốm truyền thống, lớp tổ chức ngày hội tìm hiểu quê hương.',
        options: [
          'Tự hào tìm hiểu cách làm để giới thiệu nét đẹp nghề truyền thống với cả lớp.',
          'Giấu nhẹm vì sợ các bạn cười.',
          'Không tham gia ngày hội.',
        ],
        correctIndex: 0,
        successTip: 'Tuyệt vời! Em đã tiếp nối và lan tỏa niềm tự hào gia đình.',
      },
      {
        id: 'h3',
        obstacleName: 'Rào chắn Hủ tục',
        situation: 'Có người bảo "Ốm không cần đi bác sĩ, chỉ cần cúng là khỏi". Em hiểu thế nào?',
        options: [
          'Đó là hủ tục lạc hậu cần từ bỏ; khi ốm phải đi khám y tế.',
          'Làm theo vì người xưa hay làm vậy.',
          'Không có ý kiến gì.',
        ],
        correctIndex: 0,
        successTip: 'Tỉnh táo quá! Ta kế thừa nét đẹp và kiên quyết loại bỏ hủ tục.',
      },
    ],
  },
  'ds-khu-2': {
    flipPairs: [
      { id: 'p1', left: 'Tôn sư trọng đạo', right: 'Biết ơn, kính trọng thầy cô giáo' },
      { id: 'p2', left: 'Yêu lao động', right: 'Quý trọng mọi nghề nghiệp chân chính' },
      { id: 'p3', left: 'Không thầy đố mày', right: 'Làm nên' },
      { id: 'p4', left: 'Hiếu học', right: 'Chăm chỉ tìm tòi tri thức mới' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Bậc thềm Kính thầy',
        situation: 'Gặp cô giáo cũ hồi tiểu học đi ngoài cổng trường.',
        options: [
          'Cúi mặt đi nhanh giả vờ không thấy.',
          'Khoanh tay lễ phép chào cô và hỏi thăm sức khỏe của cô.',
          'Đợi cô chào trước mới đáp.',
        ],
        correctIndex: 1,
        successTip: 'Lễ phép kính trọng thầy cô là nét đẹp mãi không phai!',
      },
      {
        id: 'h2',
        obstacleName: 'Cửa ải Lao động',
        situation: 'Thấy bác lao công đang đẩy xe rác nặng lên dốc cổng trường.',
        options: [
          'Bịt mũi chạy thật nhanh và buông lời chê.',
          'Chào bác lễ phép, nhường đường và giữ rác gọn gàng đỡ vất vả cho bác.',
          'Ném thêm vỏ hộp sữa ra đường.',
        ],
        correctIndex: 1,
        successTip: 'Quý trọng người lao động chân chính là phẩm chất công dân văn minh!',
      },
      {
        id: 'h3',
        obstacleName: 'Ngọn đèn Hiếu học',
        situation: 'Trường mở góc đọc sách "Tiếp bước cha anh" tìm hiểu tấm gương vượt khó học giỏi.',
        options: [
          'Đọc sách nghiêm túc và đặt mục tiêu tự học mỗi tuần cho bản thân.',
          'Vào thư viện chỉ để nói chuyện ồn ào.',
          'Lấy sách gấp máy bay.',
        ],
        correctIndex: 0,
        successTip: 'Ngọn đèn hiếu học đã sáng rực trên đường về đích của em!',
      },
    ],
  },
  'ds-khu-3': {
    flipPairs: [
      { id: 'p1', left: 'Di sản văn hóa', right: 'Đền chùa, di tích, dân ca, lễ hội truyền thống' },
      { id: 'p2', left: 'Vào khu di tích', right: 'Trang phục lịch sự, giữ trật tự' },
      { id: 'p3', left: 'Hiện vật bảo tàng', right: 'Quan sát, không chạm tay hay viết vẽ lên' },
      { id: 'p4', left: 'Bản sắc dân tộc', right: 'Hòa nhập quốc tế nhưng không hòa tan' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Bia đá Cổ kính',
        situation: 'Đi tham quan di tích lịch sử, một bạn rủ em dùng chìa khóa khắc tên lên tường gạch cổ.',
        options: [
          'Khắc tên hai đứa làm kỷ niệm.',
          'Ngăn bạn lại ngay vì hành vi đó phá hoại di tích văn hóa.',
          'Chụp ảnh bạn đang khắc để đăng mạng.',
        ],
        correctIndex: 1,
        successTip: 'Bảo vệ di tích nguyên vẹn là trách nhiệm của mỗi học sinh!',
      },
      {
        id: 'h2',
        obstacleName: 'Lễ hội Văn minh',
        situation: 'Tham dự lễ hội đầu xuân ở quê hương rất đông người.',
        options: [
          'Chen lấn xô đẩy và vứt rác xuống hồ.',
          'Xếp hàng trật tự, ăn mặc lịch sự và bỏ rác đúng nơi quy định.',
          'Ngắt hoa bẻ lộc cây cổ thụ.',
        ],
        correctIndex: 1,
        successTip: 'Ứng xử văn minh giúp lễ hội truyền thống thêm đẹp và ý nghĩa!',
      },
      {
        id: 'h3',
        obstacleName: 'Sân khấu Dân ca',
        situation: 'Lớp biểu diễn văn nghệ chào mừng Ngày Di sản Văn hóa Việt Nam.',
        options: [
          'Cổ vũ nhiệt tình các tiết mục hát dân ca, múa truyền thống.',
          'Cười chê trang phục áo dài, áo tứ thân là quê mùa.',
          'Bỏ ra ngoài chơi riêng.',
        ],
        correctIndex: 0,
        successTip: 'Tự hào bản sắc dân tộc giúp em vượt ải thật rực rỡ!',
      },
    ],
  },
  'ds-khu-4': {
    flipPairs: [
      { id: 'p1', left: 'Công dân xanh', right: 'Giảm rác nhựa, trồng cây, bảo vệ thiên nhiên' },
      { id: 'p2', left: 'Pin cũ hỏng', right: 'Thu gom vào thùng rác nguy hại riêng' },
      { id: 'p3', left: 'Đi học hằng ngày', right: 'Mang bình nước cá nhân thay chai nhựa' },
      { id: 'p4', left: 'Rác hữu cơ & tái chế', right: 'Phân loại đúng màu thùng rác' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Bãi rác Nhựa',
        situation: 'Trước cổng trường bán đồ uống dùng cốc nhựa và ống hút một lần.',
        options: [
          'Mang bình nước cá nhân sạch sẽ từ nhà đi uống cả ngày.',
          'Mỗi ngày mua 3 ly nhựa rồi vứt lung tung.',
          'Đốt túi ni-lông ở sân sau.',
        ],
        correctIndex: 0,
        successTip: 'Tuyệt vời! Giảm rác nhựa bắt đầu từ bình nước cá nhân của em.',
      },
      {
        id: 'h2',
        obstacleName: 'Trạm Phân loại',
        situation: 'Trên tay em có vỏ chai nhựa sạch và lõi táo ăn dở; trước mặt có 2 thùng rác.',
        options: [
          'Ném chung cả hai vào một thùng cho nhanh.',
          'Bỏ chai nhựa vào thùng Tái chế, lõi táo vào thùng Hữu cơ.',
          'Giấu vào gốc cây.',
        ],
        correctIndex: 1,
        successTip: 'Chuẩn Công dân xanh! Phân loại rác đúng cách giúp tái chế hiệu quả.',
      },
      {
        id: 'h3',
        obstacleName: 'Vườn cây Lớp học',
        situation: 'Ngày Chủ nhật xanh của lớp 6, bồn hoa sân trường đang khô đất.',
        options: [
          'Cùng các bạn nhổ cỏ, tưới nước và gắn biển nhắc giữ gìn cây xanh.',
          'Giẫm lên bồn hoa chạy tắt.',
          'Đứng nhìn các bạn làm.',
        ],
        correctIndex: 0,
        successTip: 'Xuất sắc! Bồn hoa tươi tốt chứng tỏ bản lĩnh Công dân xanh!',
      },
    ],
  },

  // 4. Đảo Công dân
  'pl-khu-1': {
    flipPairs: [
      { id: 'p1', left: 'Công dân Việt Nam', right: 'Người có quốc tịch Việt Nam' },
      { id: 'p2', left: 'Trẻ em mới sinh', right: 'Đã có quyền có quốc tịch và khai sinh' },
      { id: 'p3', left: 'Hiến pháp 2013', right: 'Luật gốc quy định quyền & nghĩa vụ công dân' },
      { id: 'p4', left: 'Nhà nước CHXHCN VN', right: 'Bảo hộ quyền hợp pháp của công dân' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Cổng Quốc tịch',
        situation: 'Một bạn hỏi: "Lớp 6 mới 12 tuổi, chưa có thẻ căn cước thì đã là công dân Việt Nam chưa?".',
        options: [
          'Chưa, phải đủ 18 tuổi mới là công dân.',
          'Rồi, vì bạn có quốc tịch Việt Nam theo quy định pháp luật.',
          'Chỉ khi đi làm đóng thuế mới là công dân.',
        ],
        correctIndex: 1,
        successTip: 'Chính xác! Căn cứ xác định công dân Việt Nam chính là quốc tịch Việt Nam.',
      },
      {
        id: 'h2',
        obstacleName: 'Hồ sơ Khai sinh',
        situation: 'Em bé vừa chào đời ở bệnh viện có cha mẹ là công dân Việt Nam.',
        options: [
          'Được làm giấy khai sinh và mang quốc tịch Việt Nam.',
          'Chờ đến khi vào lớp 1 mới có quốc tịch.',
          'Không cần đăng ký khai sinh.',
        ],
        correctIndex: 0,
        successTip: 'Chuẩn xác theo Luật Quốc tịch và Luật Trẻ em!',
      },
      {
        id: 'h3',
        obstacleName: 'Cột mốc Tự hào',
        situation: 'Là công dân nhỏ tuổi nước CHXHCN Việt Nam, em cần rèn luyện điều gì?',
        options: [
          'Chăm học, rèn đạo đức, tuân thủ pháp luật và yêu quê hương đất nước.',
          'Chỉ vui chơi chờ lớn lên mới cần rèn luyện.',
          'Không cần tuân theo nội quy trường lớp.',
        ],
        correctIndex: 0,
        successTip: 'Tuyệt vời! Em xứng đáng là công dân nhỏ gương mẫu.',
      },
    ],
  },
  'pl-khu-2': {
    flipPairs: [
      { id: 'p1', left: 'Quyền học tập', right: 'Đi đôi với nghĩa vụ chấp hành nội quy' },
      { id: 'p2', left: 'Bình đẳng trước pháp luật', right: 'Mọi công dân đều được đối xử công bằng' },
      { id: 'p3', left: 'Tài sản công cộng', right: 'Bàn ghế lớp học, cây xanh, công viên' },
      { id: 'p4', left: 'Nghĩa vụ công dân', right: 'Tuân thủ pháp luật, bảo vệ Tổ quốc' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Bàn ghế Lớp học',
        situation: 'Giờ ra chơi, có bạn lấy bút xóa vẽ bậy lên mặt bàn gỗ mới của lớp.',
        options: [
          'Khuyên bạn dừng lại vì bàn ghế là tài sản chung cần giữ gìn.',
          'Vẽ thêm cho đẹp.',
          'Coi như không thấy.',
        ],
        correctIndex: 0,
        successTip: 'Giữ gìn tài sản công là nghĩa vụ thiết thực của học sinh!',
      },
      {
        id: 'h2',
        obstacleName: 'Cân Công bằng',
        situation: 'Bạn lớp trưởng lỡ đi học muộn không lý do giống một bạn khác trong lớp.',
        options: [
          'Cán bộ lớp thì được miễn trừ mọi quy định.',
          'Cả hai đều phải nhắc nhở, rút kinh nghiệm công bằng theo nội quy.',
          'Chỉ ghi tên bạn bình thường.',
        ],
        correctIndex: 1,
        successTip: 'Bình đẳng trước nội quy và pháp luật thật rõ ràng!',
      },
      {
        id: 'h3',
        obstacleName: 'Cánh cửa Quyền & Nghĩa vụ',
        situation: 'Câu nào thể hiện đúng mối quan hệ giữa Quyền và Nghĩa vụ công dân?',
        options: [
          'Quyền luôn gắn liền với nghĩa vụ, không tách rời.',
          'Chỉ hưởng quyền mà không cần làm nghĩa vụ.',
          'Trẻ em chỉ có quyền chứ không có bổn phận.',
        ],
        correctIndex: 0,
        successTip: 'Xuất sắc! Em đã vượt ải Quyền & Nghĩa vụ công dân.',
      },
    ],
  },
  'pl-khu-3': {
    flipPairs: [
      { id: 'p1', left: 'Nhóm quyền Sống còn', right: 'Khai sinh, chăm sóc sức khỏe, dinh dưỡng' },
      { id: 'p2', left: 'Nhóm quyền Bảo vệ', right: 'Tránh bạo lực, xâm hại, bóc lột lao động' },
      { id: 'p3', left: 'Nhóm quyền Phát triển', right: 'Học tập, vui chơi, phát huy năng khiếu' },
      { id: 'p4', left: 'Nhóm quyền Tham gia', right: 'Bày tỏ ý kiến về việc liên quan đến mình' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Tổng đài Khẩn 111',
        situation: 'Biết có bạn nhỏ hàng xóm bị bạo hành thường xuyên nhưng sợ không dám nói.',
        options: [
          'Nhờ cha mẹ/thầy cô hoặc gọi Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí 24/7).',
          'Giữ im lặng mãi mãi.',
          'Quay video đăng lên mạng câu view.',
        ],
        correctIndex: 0,
        successTip: 'Chính xác! Tổng đài 111 hoạt động miễn phí 24/7 để bảo vệ trẻ em.',
      },
      {
        id: 'h2',
        obstacleName: 'Hòm thư Góp ý',
        situation: 'Nhà trường lấy ý kiến học sinh lớp 6 về thực đơn bán trú và hoạt động ngoại khóa.',
        options: [
          'Viết góp ý chân thành, lịch sự vào phiếu để thực hiện Quyền được tham gia.',
          'Viết bậy bạ trêu chọc lên phiếu.',
          'Không cần góp ý vì trẻ em không có quyền nói.',
        ],
        correctIndex: 0,
        successTip: 'Tuyệt vời! Đó chính là nhóm Quyền được tham gia của trẻ em.',
      },
      {
        id: 'h3',
        obstacleName: 'Bổn phận Tuổi nhỏ',
        situation: 'Ngoài 4 nhóm quyền, Luật Trẻ em 2016 quy định trẻ em có bổn phận nào?',
        options: [
          'Hiếu thảo với ông bà cha mẹ, kính thầy, đoàn kết bạn bè, chăm học.',
          'Chỉ vui chơi theo ý thích không cần học.',
          'Làm việc nặng quá sức kiếm tiền thay đi học.',
        ],
        correctIndex: 0,
        successTip: 'Hoàn hảo! Quyền trẻ em luôn song hành cùng 5 nhóm bổn phận.',
      },
    ],
  },
  'pl-khu-4': {
    flipPairs: [
      { id: 'p1', left: 'Tổng đài 111', right: 'Đường dây nóng Quốc gia Bảo vệ Trẻ em 24/7' },
      { id: 'p2', left: 'Bổn phận với gia đình', right: 'Hiếu thảo, lễ phép, chăm sóc ông bà cha mẹ' },
      { id: 'p3', left: 'Bổn phận với nhà trường', right: 'Kính thầy, đoàn kết bạn bè, giữ nội quy' },
      { id: 'p4', left: 'Thực hiện quyền trẻ em', right: 'Biết lên tiếng khi quyền bản thân hoặc bạn bị xâm phạm' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Tổng đài 111',
        situation: 'Khi phát hiện trẻ em bị bỏ rơi hoặc bạo hành ở khu dân cư, em có thể nhờ người lớn gọi số nào?',
        options: [
          'Tổng đài Quốc gia Bảo vệ Trẻ em 111 (miễn phí 24/7).',
          'Đăng bài lên mạng xã hội chờ người xem bình luận.',
          'Giữ im lặng không báo cho ai.',
        ],
        correctIndex: 0,
        successTip: 'Chính xác! Tổng đài 111 luôn trực miễn phí 24/7 để bảo vệ trẻ em.',
      },
      {
        id: 'h2',
        obstacleName: 'Cửa ải Bổn phận',
        situation: 'Việc làm nào thể hiện bổn phận của trẻ em đối với gia đình và nhà trường?',
        options: [
          'Chỉ đòi hỏi quyền lợi cá nhân và bỏ bê việc học.',
          'Chăm ngoan, lễ phép với ông bà cha mẹ, thầy cô và giúp việc nhà vừa sức.',
          'Phân biệt đối xử với bạn có hoàn cảnh khó khăn.',
        ],
        correctIndex: 1,
        successTip: 'Tuyệt vời! Thực hiện tốt bổn phận giúp em trưởng thành mỗi ngày.',
      },
      {
        id: 'h3',
        obstacleName: 'Bảo vệ Quyền lợi',
        situation: 'Một bạn cùng lớp bị ép nghỉ học đi làm nặng nhọc trái quy định pháp luật.',
        options: [
          'Báo ngay cho cô giáo chủ nhiệm, nhà trường hoặc cơ quan bảo vệ trẻ em để hỗ trợ bạn.',
          'Khuyên bạn chấp nhận số phận.',
          'Chế giễu bạn trước lớp.',
        ],
        correctIndex: 0,
        successTip: 'Xuất sắc! Chung tay bảo vệ quyền được học tập và phát triển của mọi trẻ em.',
      },
    ],
  },
  'kt-khu-2': {
    flipPairs: [
      { id: 'p1', left: 'Số 113', right: 'Cảnh sát / Công an khẩn cấp' },
      { id: 'p2', left: 'Số 114', right: 'Cảnh sát Phòng cháy chữa cháy & Cứu nạn' },
      { id: 'p3', left: 'Số 115', right: 'Cấp cứu y tế khẩn cấp' },
      { id: 'p4', left: 'Khi có hỏa hoạn', right: 'Cúi thấp, khăn ướt che mũi, đi cầu thang bộ' },
    ],
    hurdles: [
      {
        id: 'h1',
        obstacleName: 'Làn khói Đám cháy',
        situation: 'Chung cư có chuông báo cháy và khói bốc lên ở hành lang.',
        options: [
          'Chạy vào thang máy bấm xuống tầng 1 thật nhanh.',
          'Dùng khăn ướt che mũi miệng, cúi thấp người thoát hiểm theo cầu thang bộ.',
          'Trốn vào tủ quần áo đóng kín cửa.',
        ],
        correctIndex: 1,
        successTip: 'Cực kỳ chính xác! Không bao giờ dùng thang máy khi có cháy.',
      },
      {
        id: 'h2',
        obstacleName: 'Ngã tư Giờ tan học',
        situation: 'Tan học đi xe đạp về nhà cùng nhóm bạn 3 người trên đường phố đông.',
        options: [
          'Dàn hàng ngang 3 xe nói chuyện cho vui.',
          'Đi thành hàng một sát lề đường bên phải và quan sát tín hiệu đèn.',
          'Buông hai tay biểu diễn.',
        ],
        correctIndex: 1,
        successTip: 'An toàn giao thông là hạnh phúc của mọi nhà!',
      },
      {
        id: 'h3',
        obstacleName: 'Bão giông Sấm sét',
        situation: 'Đang đi bộ ngoài đồng trống thì trời nổi giông bão, sấm sét lớn.',
        options: [
          'Chạy vào đứng trú ngay dưới gốc cây cổ thụ cao nhất.',
          'Tránh xa cây cao, cột điện và tìm nơi trú ẩn an toàn trong nhà kiên cố.',
          'Đứng giữa bãi đất trống giơ ô sắt lên.',
        ],
        correctIndex: 1,
        successTip: 'Xuất sắc! Em đã vượt ải kỹ năng ứng phó thiên tai an toàn.',
      },
    ],
  },
};
