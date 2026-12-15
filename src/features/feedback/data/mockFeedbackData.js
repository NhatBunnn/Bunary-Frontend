export const FEATURE_STATUS_META = {
  ALL: { label: "Tất cả" },
  UNDER_REVIEW: {
    label: "Đang xem xét",
    bgClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
  },
  IN_PROGRESS: {
    label: "Đang phát triển",
    bgClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClass: "bg-indigo-500",
  },
  COMPLETED: {
    label: "Đã hoàn thành",
    bgClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
};

export const FEATURE_CATEGORIES = [
  "Tất cả",
  "Học tập",
  "AI & Từ điển",
  "Gamification",
  "Giao diện",
];

export const INITIAL_FEATURE_REQUESTS = [
  {
    id: "fr-1",
    title: "Chế độ ôn tập ngoại tuyến (Offline Mode) trên di động",
    description:
      "Cho phép tải trước bộ thẻ từ vựng để ôn tập khi không có kết nối mạng, sau đó tự động đồng bộ tiến độ khi có Wi-Fi hoặc 4G.",
    category: "Học tập",
    status: "IN_PROGRESS",
    votes: 142,
    voted: true,
    commentsCount: 18,
    author: "Minh Anh",
    createdAt: "2 ngày trước",
  },
  {
    id: "fr-2",
    title: "Luyện phát âm AI chấm điểm từng âm tiết (IPA)",
    description:
      "Khi đọc từ vựng hoặc câu ví dụ, hệ thống AI sẽ phân tích từng âm vị bị sai và gợi ý khẩu hình miệng để cải thiện phát âm chuẩn bản xứ.",
    category: "AI & Từ điển",
    status: "UNDER_REVIEW",
    votes: 118,
    voted: false,
    commentsCount: 24,
    author: "Hoàng Nam",
    createdAt: "5 ngày trước",
  },
  {
    id: "fr-3",
    title: "Chế độ Dark Mode toàn hệ thống",
    description:
      "Thêm giao diện nền tối dịu mắt khi học buổi tối, hỗ trợ tự động chuyển theo cài đặt hệ điều hành.",
    category: "Giao diện",
    status: "IN_PROGRESS",
    votes: 96,
    voted: false,
    commentsCount: 12,
    author: "Thảo Vy",
    createdAt: "1 tuần trước",
  },
  {
    id: "fr-4",
    title: "Thách đấu từ vựng 1v1 thời gian thực với bạn bè",
    description:
      "Tạo phòng đấu nhanh 10 câu hỏi trắc nghiệm từ vựng trong 60 giây để thi đua điểm XP và nhận huy hiệu tuần.",
    category: "Gamification",
    status: "UNDER_REVIEW",
    votes: 84,
    voted: false,
    commentsCount: 15,
    author: "Quốc Bảo",
    createdAt: "2 tuần trước",
  },
  {
    id: "fr-5",
    title: "Nhập bộ từ vựng nhanh từ file Excel / CSV hoặc Quizlet",
    description:
      "Hỗ trợ kéo thả file CSV/XLSX hoặc dán danh sách từ cách nhau bởi dấu tab để tạo bộ thẻ hàng loạt chỉ trong vài giây.",
    category: "Học tập",
    status: "COMPLETED",
    votes: 215,
    voted: true,
    commentsCount: 31,
    author: "Khánh Linh",
    createdAt: "3 tuần trước",
  },
  {
    id: "fr-6",
    title: "Tiện ích mở rộng Chrome tra từ nhanh khi đọc báo",
    description:
      "Bôi đen từ tiếng Anh trên bất kỳ trang web nào để xem nghĩa ngắn gọn, phát âm và lưu thẳng vào bộ sưu tập Bunary.",
    category: "AI & Từ điển",
    status: "UNDER_REVIEW",
    votes: 73,
    voted: false,
    commentsCount: 9,
    author: "Đức Thịnh",
    createdAt: "1 tháng trước",
  },
];

export const CHANGELOG_RELEASES = [
  {
    id: "rel-2-4-0",
    version: "v2.4.0",
    date: "10/12/2026",
    title: "Lộ trình Ngữ pháp tương tác & Lịch học cá nhân hóa",
    summary:
      "Ra mắt bản đồ lộ trình ngữ pháp trực quan theo cấp độ cùng hệ thống lập lịch ôn tập thông minh dựa trên đường cong quên lãng.",
    isLatest: true,
    changes: [
      {
        type: "FEATURE",
        text: "Thêm trang Lộ trình Ngữ pháp với bài tập thực hành tương tác cho từng chủ điểm.",
      },
      {
        type: "FEATURE",
        text: "Ra mắt Lịch học (Study Plan) giúp đặt mục tiêu số từ mỗi ngày và nhắc nhở tiến độ.",
      },
      {
        type: "IMPROVEMENT",
        text: "Tối ưu tốc độ tải danh sách bộ từ vựng và cải thiện giao diện thẻ trên màn hình nhỏ.",
      },
      {
        type: "FIX",
        text: "Khắc phục lỗi không cập nhật ngay chuỗi streak sau khi hoàn thành bài kiểm tra nhanh.",
      },
    ],
  },
  {
    id: "rel-2-3-0",
    version: "v2.3.0",
    date: "24/11/2026",
    title: "Học qua Video YouTube & BunSnap AI",
    summary:
      "Học từ vựng tự nhiên qua phụ đề song ngữ từ video YouTube và chụp ảnh vật thể xung quanh để nhận diện từ mới.",
    isLatest: false,
    changes: [
      {
        type: "FEATURE",
        text: "Thêm tính năng Học qua Video với phụ đề tương tác, click vào từ để tra nghĩa và lưu thẻ.",
      },
      {
        type: "FEATURE",
        text: "Nâng cấp BunSnap hỗ trợ nhận diện nhiều vật thể trong cùng một khung hình.",
      },
      {
        type: "IMPROVEMENT",
        text: "Cải thiện độ chính xác phát âm giọng Anh - Mỹ và Anh - Anh trong trang Từ điển.",
      },
    ],
  },
  {
    id: "rel-2-2-1",
    version: "v2.2.1",
    date: "08/11/2026",
    title: "Cập nhật Cửa hàng & Nhiệm vụ tuần",
    summary:
      "Bổ sung vật phẩm trang trí hồ sơ mới, cân bằng phần thưởng Crystal và tối ưu hiệu năng bảng xếp hạng.",
    isLatest: false,
    changes: [
      {
        type: "IMPROVEMENT",
        text: "Làm mới giao diện Cửa hàng với hiệu ứng xem trước khung avatar và danh hiệu.",
      },
      {
        type: "IMPROVEMENT",
        text: "Thêm đồng hồ đếm ngược thời gian làm mới nhiệm vụ hằng ngày.",
      },
      {
        type: "FIX",
        text: "Sửa lỗi hiển thị sai thứ hạng khi có nhiều người dùng cùng điểm XP.",
      },
    ],
  },
  {
    id: "rel-2-1-0",
    version: "v2.1.0",
    date: "19/10/2026",
    title: "Cộng đồng Bunary & Chia sẻ bộ thẻ",
    summary:
      "Kết nối người học, chia sẻ bộ từ vựng công khai và theo dõi hoạt động học tập của bạn bè.",
    isLatest: false,
    changes: [
      {
        type: "FEATURE",
        text: "Ra mắt trang Cộng đồng cho phép đăng bài, thả tim và bình luận chia sẻ kinh nghiệm.",
      },
      {
        type: "FEATURE",
        text: "Cho phép sao chép bộ từ vựng công khai vào Bộ sưu tập cá nhân chỉ với 1 lần nhấn.",
      },
      {
        type: "FIX",
        text: "Sửa lỗi tràn văn bản trên thanh sidebar khi thu gọn trên trình duyệt Safari.",
      },
    ],
  },
];
