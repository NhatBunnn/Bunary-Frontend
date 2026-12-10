export const SENTENCE_FORMS_DATA = {
  stt: "12",
  level: "A1",
  stageLabel: "Giai đoạn 2 • Ngữ pháp cơ bản",
  title: "Câu khẳng định, phủ định và nghi vấn",
  enTitle: "Affirmative, Negative & Interrogative Sentences",
  intro:
    "Nắm chắc quy tắc chuyển đổi giữa 3 dạng câu cơ bản với động từ thường, động từ To Be và động từ khuyết thiếu để đặt câu hỏi và trả lời không bị sai trợ động từ.",

  xraySentences: [
    {
      id: "sf1",
      vi: "Cô ấy không uống cà phê, vậy cô ấy có thích trà hơn không?",
      tokens: [
        { word: "She", pos: "subj", label: "Chủ ngữ (S)", note: "Ngôi thứ 3 số ít" },
        { word: "does", pos: "aux", label: "Trợ động từ", note: "Mượn trợ động từ 'does' cho động từ thường ở Hiện tại đơn" },
        { word: "not", pos: "neg", label: "Từ phủ định", note: "Đặt ngay sau trợ động từ 'does' (viết tắt: doesn't)" },
        { word: "drink", pos: "verb", label: "Động từ nguyên mẫu", note: "Đã có 'does' nên 'drink' không thêm -s" },
        { word: "coffee, so", pos: "other", label: "Tân ngữ + Liên từ", note: "Kết nối sang câu hỏi" },
        { word: "does", pos: "aux", label: "Đảo trợ động từ", note: "Đưa 'does' lên trước chủ ngữ để tạo câu nghi vấn" },
        { word: "she", pos: "subj", label: "Chủ ngữ (S)", note: "Đứng sau trợ động từ trong câu hỏi" },
        { word: "prefer", pos: "verb", label: "Động từ nguyên mẫu", note: "Giữ nguyên mẫu sau 'does'" },
        { word: "tea?", pos: "other", label: "Tân ngữ", note: "Kết thúc bằng dấu chấm hỏi" },
      ],
    },
    {
      id: "sf2",
      vi: "Họ không làm việc hôm nay, nhưng ngày mai họ có đến không?",
      tokens: [
        { word: "They", pos: "subj", label: "Chủ ngữ (S)", note: "Chủ ngữ số nhiều" },
        { word: "are", pos: "aux", label: "Động từ To Be", note: "Đóng vai trò trợ động từ trong thì tiếp diễn" },
        { word: "not", pos: "neg", label: "Từ phủ định", note: "Thêm 'not' trực tiếp sau To Be (aren't)" },
        { word: "working", pos: "verb", label: "Động từ chính", note: "Dạng V-ing giữ nguyên" },
        { word: "today, but", pos: "other", label: "Trạng ngữ + Liên từ", note: "Nối hai vế tương phản" },
        { word: "are", pos: "aux", label: "Đảo To Be", note: "Đảo 'are' lên đầu vế câu hỏi" },
        { word: "they", pos: "subj", label: "Chủ ngữ (S)", note: "Đứng ngay sau 'are'" },
        { word: "coming", pos: "verb", label: "Động từ chính", note: "V-ing tiếp diễn" },
        { word: "tomorrow?", pos: "other", label: "Trạng ngữ thời gian", note: "Hỏi về kế hoạch ngày mai" },
      ],
    },
  ],

  posLegend: [
    { key: "subj", label: "Chủ ngữ (S)", color: "#0284c7", bg: "#f0f9ff" },
    { key: "aux", label: "Trợ động từ / To Be", color: "#7c3aed", bg: "#f5f3ff" },
    { key: "neg", label: "Phủ định (not)", color: "#e11d48", bg: "#fff1f2" },
    { key: "verb", label: "Động từ chính", color: "#059669", bg: "#ecfdf5" },
  ],

  sections: [
    {
      key: "aff",
      badge: "Phần 1",
      title: "Câu Khẳng định (Affirmative Sentences)",
      summary:
        "Dùng để xác nhận một sự việc, hành động hoặc trạng thái. Đây là dạng gốc để từ đó biến đổi sang Phủ định và Nghi vấn.",
      items: [
        {
          name: "Với Động từ thường",
          role: "Chia động từ trực tiếp theo chủ ngữ và thì (V, V-s/es, V2/ed).",
          suffixes: "S + V(chia theo thì) + O",
          exampleEn: "She speaks three languages.",
          exampleVi: "Cô ấy nói được ba thứ tiếng.",
        },
        {
          name: "Với To Be / Động từ khuyết thiếu",
          role: "Đặt am/is/are/was/were hoặc can/will/should ngay sau Chủ ngữ.",
          suffixes: "S + To Be / Modal + Complement / V",
          exampleEn: "They can finish the task today.",
          exampleVi: "Họ có thể hoàn thành nhiệm vụ hôm nay.",
        },
        {
          name: "Mẹo nhấn mạnh trong câu khẳng định",
          role: "Có thể thêm do/does/did trước động từ nguyên mẫu để nhấn mạnh ('thực sự có...').",
          suffixes: "S + do/does/did + V (nguyên mẫu)",
          exampleEn: "I did lock the door this morning!",
          exampleVi: "Sáng nay tôi thực sự đã khóa cửa rồi mà!",
        },
      ],
      quizLabel: "Làm bài tập Câu Khẳng định (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Chọn câu khẳng định ĐÚNG ngữ pháp ở thì Hiện tại đơn:",
          options: [
            "He work in a bank.",
            "He works in a bank.",
            "He is work in a bank.",
            "He does works in a bank.",
          ],
          answer: 1,
          explanation: "Chủ ngữ ngôi thứ 3 số ít 'He' + động từ thường 'work' → chia thành 'works'.",
        },
        {
          type: "mcq",
          prompt: "Câu 'She did tell you the truth!' dùng 'did' nhằm mục đích gì?",
          options: [
            "Tạo câu phủ định",
            "Tạo câu hỏi",
            "Nhấn mạnh sự thật là cô ấy đã nói",
            "Bị sai ngữ pháp",
          ],
          answer: 2,
          explanation: "Đặt 'do/does/did' trước động từ nguyên mẫu trong câu khẳng định dùng để nhấn mạnh.",
        },
        {
          type: "mcq",
          prompt: "Chọn câu khẳng định đúng với động từ khuyết thiếu:",
          options: [
            "She cans swim very fast.",
            "She can to swim very fast.",
            "She can swim very fast.",
            "She is can swim very fast.",
          ],
          answer: 2,
          explanation: "Sau động từ khuyết thiếu 'can' luôn là động từ nguyên mẫu không 'to', không chia -s.",
        },
      ],
    },
    {
      key: "neg",
      badge: "Phần 2",
      title: "Câu Phủ định (Negative Sentences)",
      summary:
        "Nguyên tắc cốt lõi: Không bao giờ đặt 'not' đứng trơ trọi trước động từ thường. Nếu chưa có To Be/Modal/Trợ động từ, bắt buộc phải mượn do/does/did.",
      items: [
        {
          name: "Nhóm tự thêm 'not' (To Be, Modal, Hoàn thành)",
          role: "Chỉ cần thêm 'not' ngay sau am/is/are/was/were, can/will/should, hoặc have/has/had.",
          suffixes: "isn't, aren't, wasn't, can't, won't, haven't",
          exampleEn: "He wasn't at the meeting yesterday.",
          exampleVi: "Hôm qua anh ấy không có mặt ở cuộc họp.",
        },
        {
          name: "Nhóm mượn trợ động từ (Động từ thường ở Đơn)",
          role: "Dùng don't / doesn't (Hiện tại đơn) hoặc didn't (Quá khứ đơn) + Động từ NGUYÊN MẪU.",
          suffixes: "S + don't / doesn't / didn't + V(nguyên mẫu)",
          exampleEn: "She didn't go to school last Monday.",
          exampleVi: "Thứ Hai tuần trước cô ấy không đi học (không viết didn't went).",
        },
        {
          name: "Tránh lỗi Phủ định kép (Double Negative)",
          role: "Khi đã dùng never, hardly, nobody, nothing thì KHÔNG dùng thêm don't/didn't.",
          suffixes: "I know nothing = I don't know anything",
          exampleEn: "He never drinks coffee at night.",
          exampleVi: "Không viết 'He doesn't never drink...'.",
        },
      ],
      quizLabel: "Làm bài tập Câu Phủ định (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Chuyển câu 'They visited Hue last summer.' sang thể Phủ định:",
          options: [
            "They didn't visited Hue last summer.",
            "They not visited Hue last summer.",
            "They didn't visit Hue last summer.",
            "They weren't visit Hue last summer.",
          ],
          answer: 2,
          explanation: "Động từ thường ở Quá khứ đơn → mượn 'didn't' và đưa 'visited' về nguyên mẫu 'visit'.",
        },
        {
          type: "mcq",
          prompt: "Câu nào sau đây viết ĐÚNG (không mắc lỗi phủ định kép)?",
          options: [
            "I don't have nothing to say.",
            "I haven't no money left.",
            "I don't have anything to say.",
            "She doesn't never come late.",
          ],
          answer: 2,
          explanation: "Đã có 'don't' thì dùng 'anything' thay vì 'nothing'.",
        },
        {
          type: "mcq",
          prompt: "Dạng phủ định đúng của 'She is ready.' là:",
          options: [
            "She doesn't ready.",
            "She isn't ready.",
            "She didn't ready.",
            "She no ready.",
          ],
          answer: 1,
          explanation: "Câu có To Be 'is' → chỉ cần thêm 'not' thành 'isn't'.",
        },
      ],
    },
    {
      key: "que",
      badge: "Phần 3",
      title: "Câu Nghi vấn (Interrogative Sentences)",
      summary:
        "Gồm 2 dạng chính: Câu hỏi Yes/No (đảo trợ động từ lên đầu) và Câu hỏi Wh- (lấy thông tin cụ thể).",
      items: [
        {
          name: "Câu hỏi Yes / No",
          role: "Đảo To Be / Modal / Trợ động từ (Do, Does, Did, Have, Has) lên trước Chủ ngữ.",
          suffixes: "Aux / To Be / Modal + S + V...?",
          exampleEn: "Did you receive my message?",
          exampleVi: "Bạn đã nhận được tin nhắn của tôi chưa?",
        },
        {
          name: "Câu hỏi có từ để hỏi (Wh-Questions)",
          role: "Đặt What, Where, When, Why, Who, How lên đầu, sau đó vẫn phải đảo trợ động từ.",
          suffixes: "Wh-word + Aux / To Be + S + V...?",
          exampleEn: "Where does your sister live?",
          exampleVi: "Chị gái bạn sống ở đâu?",
        },
        {
          name: "Ngoại lệ: Câu hỏi tìm Chủ ngữ (Who / What làm S)",
          role: "Khi Who/What đóng vai trò là Chủ ngữ thực hiện hành động, KHÔNG mượn do/does/did.",
          suffixes: "Who + V(chia như số ít) + O?",
          exampleEn: "Who broke this window?",
          exampleVi: "Ai đã làm vỡ cửa sổ này? (không viết Who did break...).",
        },
      ],
      quizLabel: "Làm bài tập Câu Nghi vấn (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Chọn câu hỏi ĐÚNG ngữ pháp:",
          options: [
            "Where you are going?",
            "Where do you going?",
            "Where are you going?",
            "Are where you going?",
          ],
          answer: 2,
          explanation: "Câu hỏi Wh- ở tiếp diễn: Wh-word (Where) + To Be (are) + S (you) + V-ing (going)?",
        },
        {
          type: "mcq",
          prompt: "Điền vào chỗ trống: '______ called me five minutes ago?'",
          options: ["Who did", "Who", "Whom", "Does who"],
          answer: 1,
          explanation: "'Who' hỏi cho chính Chủ ngữ thực hiện hành động 'called' → không mượn 'did'.",
        },
        {
          type: "mcq",
          prompt: "Câu hỏi Yes/No đúng cho câu 'She has finished her work.' là:",
          options: [
            "Does she has finished her work?",
            "Has she finished her work?",
            "Did she finish her work?",
            "Is she finished her work?",
          ],
          answer: 1,
          explanation: "Ở thì Hiện tại hoàn thành, đảo trực tiếp 'Has' lên đầu câu.",
        },
      ],
    },
  ],

  finalExercises: [
    {
      type: "mcq",
      prompt: "Chọn câu viết ĐÚNG ngữ pháp:",
      options: [
        "Does your brother likes spicy food?",
        "Your brother doesn't likes spicy food.",
        "Does your brother like spicy food?",
        "Do your brother like spicy food?",
      ],
      answer: 2,
      explanation: "Chủ ngữ số ít 'your brother' mượn 'Does', động từ 'like' giữ nguyên mẫu.",
    },
    {
      type: "mcq",
      prompt: "Chuyển 'We should wait here.' sang câu Nghi vấn:",
      options: [
        "Do we should wait here?",
        "Should we wait here?",
        "Are we should wait here?",
        "We should wait here?",
      ],
      answer: 1,
      explanation: "Với động từ khuyết thiếu 'should', đảo trực tiếp 'Should' lên trước chủ ngữ.",
    },
    {
      type: "mcq",
      prompt: "Câu nào sau đây là câu Phủ định đúng ở Quá khứ đơn?",
      options: [
        "She didn't came to the party.",
        "She wasn't come to the party.",
        "She didn't come to the party.",
        "She not came to the party.",
      ],
      answer: 2,
      explanation: "Quá khứ đơn với động từ thường 'come' → 'didn't come'.",
    },
    {
      type: "mcq",
      prompt: "Tìm câu hỏi ĐÚNG khi hỏi về chủ ngữ:",
      options: [
        "What did happen yesterday?",
        "What happened yesterday?",
        "What was happen yesterday?",
        "Did what happen yesterday?",
      ],
      answer: 1,
      explanation: "'What' đóng vai trò Chủ ngữ của 'happened' → không mượn 'did'.",
    },
  ],
};
