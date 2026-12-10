export const PARTS_OF_SPEECH_DATA = {
  stt: "01",
  level: "A0 – A1",
  stageLabel: "Giai đoạn 1 • Nền tảng",
  title: "Các từ loại trong tiếng Anh",
  enTitle: "Parts of Speech",
  intro:
    "Hiểu rõ vai trò của từng từ loại giúp bạn đặt từ đúng vị trí trong câu, đọc hiểu nhanh hơn và tránh lỗi chia sai dạng từ (word form).",

  // Interactive Sentence X-Ray (Soi từ loại trực tiếp trong câu)
  xraySentences: [
    {
      id: "s1",
      vi: "Cô gái trẻ nhanh chóng viết một bức thư dài.",
      tokens: [
        { word: "The", pos: "det", label: "Mạo từ", note: "Xác định danh từ 'girl'" },
        { word: "young", pos: "adj", label: "Tính từ", note: "Bổ nghĩa cho danh từ 'girl'" },
        { word: "girl", pos: "noun", label: "Danh từ", note: "Chủ ngữ chính của câu" },
        { word: "quickly", pos: "adv", label: "Trạng từ", note: "Bổ nghĩa cho động từ 'wrote'" },
        { word: "wrote", pos: "verb", label: "Động từ", note: "Hành động chính (quá khứ của write)" },
        { word: "a", pos: "det", label: "Mạo từ", note: "Đi trước danh từ đếm được số ít 'letter'" },
        { word: "long", pos: "adj", label: "Tính từ", note: "Mô tả tính chất của 'letter'" },
        { word: "letter.", pos: "noun", label: "Danh từ", note: "Tân ngữ nhận hành động" },
      ],
    },
    {
      id: "s2",
      vi: "Anh ấy học rất chăm chỉ nhưng vẫn cảm thấy mệt vào buổi tối.",
      tokens: [
        { word: "He", pos: "pron", label: "Đại từ", note: "Thay thế cho danh từ chỉ người nam" },
        { word: "studies", pos: "verb", label: "Động từ", note: "Hành động chính ở hiện tại đơn" },
        { word: "very", pos: "adv", label: "Trạng từ", note: "Bổ nghĩa mức độ cho trạng từ 'hard'" },
        { word: "hard", pos: "adv", label: "Trạng từ", note: "Bổ nghĩa cho động từ 'studies'" },
        { word: "but", pos: "conj", label: "Liên từ", note: "Nối hai vế tương phản" },
        { word: "feels", pos: "verb", label: "Động từ", note: "Động từ nối (linking verb)" },
        { word: "tired", pos: "adj", label: "Tính từ", note: "Mô tả trạng thái của chủ ngữ 'He'" },
        { word: "in", pos: "prep", label: "Giới từ", note: "Đi với cụm thời gian 'the evening'" },
        { word: "the", pos: "det", label: "Mạo từ", note: "Xác định danh từ 'evening'" },
        { word: "evening.", pos: "noun", label: "Danh từ", note: "Danh từ chỉ thời gian" },
      ],
    },
  ],

  posLegend: [
    { key: "noun", label: "Danh từ (N)", color: "#0284c7", bg: "#f0f9ff" },
    { key: "verb", label: "Động từ (V)", color: "#059669", bg: "#ecfdf5" },
    { key: "adj", label: "Tính từ (Adj)", color: "#7c3aed", bg: "#f5f3ff" },
    { key: "adv", label: "Trạng từ (Adv)", color: "#d97706", bg: "#fffbeb" },
    { key: "pron", label: "Đại từ (Pron)", color: "#4f46e5", bg: "#eef2ff" },
    { key: "prep", label: "Giới từ (Prep)", color: "#e11d48", bg: "#fff1f2" },
    { key: "conj", label: "Liên từ (Conj)", color: "#0f766e", bg: "#f0fdfa" },
    { key: "det", label: "Mạo từ (Art)", color: "#4b5563", bg: "#f3f4f6" },
  ],

  sections: [
    {
      key: "part1",
      badge: "Phần 1",
      title: "Nhóm từ nội dung cốt lõi (N, V, Adj, Adv)",
      summary:
        "Đây là 4 từ loại mang nghĩa chính trong câu. Chỉ cần nắm vững 4 loại này là bạn hiểu được 80% ý nghĩa câu tiếng Anh.",
      items: [
        {
          name: "Danh từ (Noun — N)",
          role: "Chỉ người, vật, địa điểm, sự việc hoặc khái niệm. Thường làm Chủ ngữ hoặc Tân ngữ.",
          suffixes: "-tion, -ment, -ness, -ity, -er/-or",
          exampleEn: "Good education opens many doors.",
          exampleVi: "Giáo dục tốt mở ra nhiều cánh cửa.",
        },
        {
          name: "Động từ (Verb — V)",
          role: "Diễn tả hành động (run, write) hoặc trạng thái (be, seem, feel).",
          suffixes: "-ize, -ate, -en, -ify",
          exampleEn: "She designs mobile apps.",
          exampleVi: "Cô ấy thiết kế các ứng dụng di động.",
        },
        {
          name: "Tính từ (Adjective — Adj)",
          role: "Mô tả tính chất, đặc điểm của Danh từ hoặc đứng sau động từ nối (be, look, feel).",
          suffixes: "-ful, -less, -ous, -ive, -able, -al",
          exampleEn: "It was a creative solution.",
          exampleVi: "Đó là một giải pháp sáng tạo.",
        },
        {
          name: "Trạng từ (Adverb — Adv)",
          role: "Bổ nghĩa cho Động từ, Tính từ, Trạng từ khác hoặc cả câu (cách thức, mức độ, thời gian).",
          suffixes: "Thường là Adj + -ly (quickly, carefully)",
          exampleEn: "He spoke clearly during the meeting.",
          exampleVi: "Anh ấy nói rõ ràng trong suốt cuộc họp.",
        },
      ],
      quizLabel: "Làm bài tập Phần 1 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Từ 'creative' trong câu 'She has a creative mind.' thuộc từ loại nào?",
          options: ["Danh từ (Noun)", "Động từ (Verb)", "Tính từ (Adjective)", "Trạng từ (Adverb)"],
          answer: 2,
          explanation: "'creative' có đuôi -ive và đứng trước danh từ 'mind' để bổ nghĩa cho nó → Tính từ.",
        },
        {
          type: "mcq",
          prompt: "Chọn từ đúng điền vào chỗ trống: 'Please read the instructions ______.'",
          options: ["careful", "carefully", "care", "carefulness"],
          answer: 1,
          explanation: "Cần một Trạng từ bổ nghĩa cho động từ 'read' (đọc như thế nào?) → 'carefully'.",
        },
        {
          type: "mcq",
          prompt: "Từ nào dưới đây có đuôi đặc trưng của Danh từ?",
          options: ["development", "develop", "developing", "developed"],
          answer: 0,
          explanation: "Đuôi '-ment' là dấu hiệu nhận biết phổ biến của Danh từ (development: sự phát triển).",
        },
      ],
    },
    {
      key: "part2",
      badge: "Phần 2",
      title: "Nhóm từ thay thế & kết nối (Pronoun, Preposition, Conjunction)",
      summary:
        "Nhóm từ này giúp câu văn mạch lạc, tránh lặp từ và liên kết các ý với nhau.",
      items: [
        {
          name: "Đại từ (Pronoun — Pron)",
          role: "Dùng để thay thế cho Danh từ đã nhắc tới nhằm tránh lặp từ (I, you, we, they, he, she, it, them, mine...).",
          suffixes: "I/me, he/him, she/her, they/them, this/that",
          exampleEn: "Lan is my friend. She lives nearby.",
          exampleVi: "Lan là bạn tôi. Cô ấy sống gần đây.",
        },
        {
          name: "Giới từ (Preposition — Prep)",
          role: "Đứng trước Danh từ/V-ing để chỉ vị trí, thời gian hoặc phương hướng (in, on, at, for, with, between...).",
          suffixes: "in, on, at, by, under, between, during",
          exampleEn: "The keys are on the table.",
          exampleVi: "Chìa khóa ở trên bàn.",
        },
        {
          name: "Liên từ (Conjunction — Conj)",
          role: "Nối các từ, cụm từ hoặc mệnh đề với nhau (and, but, or, so, because, although...).",
          suffixes: "and, but, so, because, although, while",
          exampleEn: "I stayed home because it rained.",
          exampleVi: "Tôi ở nhà vì trời mưa.",
        },
      ],
      quizLabel: "Làm bài tập Phần 2 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Từ 'Although' trong 'Although he was tired, he finished the report.' là:",
          options: ["Giới từ", "Liên từ", "Đại từ", "Trạng từ"],
          answer: 1,
          explanation: "'Although' (mặc dù) nối hai mệnh đề tương phản → Liên từ (Conjunction).",
        },
        {
          type: "mcq",
          prompt: "Từ 'them' trong 'I saw them at the station.' thuộc từ loại nào?",
          options: ["Danh từ", "Tính từ", "Đại từ", "Giới từ"],
          answer: 2,
          explanation: "'them' là đại từ tân ngữ dùng để thay thế cho danh từ số nhiều.",
        },
        {
          type: "mcq",
          prompt: "Chọn Giới từ phù hợp: 'Our meeting starts ______ 9:00 AM.'",
          options: ["in", "on", "at", "and"],
          answer: 2,
          explanation: "Trước giờ cụ thể (9:00 AM) dùng giới từ 'at'.",
        },
      ],
    },
    {
      key: "part3",
      badge: "Phần 3",
      title: "Mạo từ, Từ hạn định & Mẹo đoán vị trí từ loại",
      summary:
        "Khi gặp một từ mới chưa biết nghĩa, bạn vẫn đoán được từ loại của nó dựa vào các từ đứng ngay trước hoặc sau nó.",
      items: [
        {
          name: "Mạo từ & Từ hạn định (Articles & Determiners)",
          role: "Đứng đầu cụm danh từ để giới hạn hoặc xác định danh từ (a, an, the, this, my, some, many...).",
          suffixes: "a / an / the / my / your / some / many",
          exampleEn: "An apple a day keeps the doctor away.",
          exampleVi: "Mỗi ngày một quả táo giúp tránh xa bác sĩ.",
        },
        {
          name: "Thán từ (Interjection — Interj)",
          role: "Bộc lộ cảm xúc bất ngờ, thường đứng độc lập và có dấu chấm than (Wow!, Oh!, Oops!, Hey!).",
          suffixes: "Wow!, Oh!, Alas!, Ouch!",
          exampleEn: "Wow! That view is breathtaking.",
          exampleVi: "Chà! Khung cảnh đó thật ngoạn mục.",
        },
        {
          name: "Quy tắc vị trí vàng: Det + Adj + Noun",
          role: "Sau mạo từ (a/an/the) hoặc tính từ sở hữu (my/his/their) chắc chắn phải kết thúc bằng một Danh từ.",
          suffixes: "a [Adj] + [Noun] | Verb + [Adv]",
          exampleEn: "a very [interesting] [book]",
          exampleVi: "Sau 'a' là cụm danh từ với danh từ chính 'book'.",
        },
      ],
      quizLabel: "Làm bài tập Phần 3 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Theo quy tắc 'the + ___ + of', chỗ trống trong 'the ______ of the city' cần từ loại nào?",
          options: ["Động từ", "Danh từ", "Trạng từ", "Liên từ"],
          answer: 1,
          explanation: "Giữa 'the' và 'of' luôn là một Danh từ (ví dụ: the center of the city).",
        },
        {
          type: "mcq",
          prompt: "Từ 'Wow!' thuộc nhóm từ loại nào?",
          options: ["Thán từ (Interjection)", "Trạng từ (Adverb)", "Mạo từ (Article)", "Giới từ (Preposition)"],
          answer: 0,
          explanation: "'Wow!' dùng để bộc lộ cảm xúc ngạc nhiên → Thán từ.",
        },
        {
          type: "mcq",
          prompt: "Trong cụm 'my new laptop', từ 'my' đóng vai trò là:",
          options: ["Động từ", "Tính từ sở hữu / Từ hạn định", "Giới từ", "Liên từ"],
          answer: 1,
          explanation: "'my' đứng đầu cụm danh từ để chỉ sở hữu → Từ hạn định (Determiner).",
        },
      ],
    },
  ],

  finalExercises: [
    {
      type: "mcq",
      prompt: "Xác định từ loại của từ 'fast' trong câu: 'He drives very fast.'",
      options: ["Danh từ", "Tính từ", "Trạng từ", "Động từ"],
      answer: 2,
      explanation: "'fast' bổ nghĩa cho động từ 'drives' (lái xe nhanh) và đứng sau 'very' → Trạng từ (lưu ý: fast không thêm -ly).",
    },
    {
      type: "mcq",
      prompt: "Chọn đáp án đúng: 'The team worked ______ to finish the project on time.'",
      options: ["hard", "hardly", "hardness", "harden"],
      answer: 0,
      explanation: "'work hard' (làm việc chăm chỉ) dùng trạng từ 'hard'. ('hardly' nghĩa là 'hầu như không', sai nghĩa).",
    },
    {
      type: "mcq",
      prompt: "Câu nào sau đây dùng SAI vị trí từ loại?",
      options: [
        "She speaks English fluently.",
        "This is an extremely useful tool.",
        "He is a success businessman.",
        "They arrived early for the interview.",
      ],
      answer: 2,
      explanation: "'success' là Danh từ; trước danh từ 'businessman' cần Tính từ 'successful'.",
    },
    {
      type: "mcq",
      prompt: "Trong câu 'She gave me a warm smile.', có bao nhiêu Tính từ?",
      options: ["0", "1 (warm)", "2 (a, warm)", "2 (warm, smile)"],
      answer: 1,
      explanation: "Chỉ có 'warm' là Tính từ bổ nghĩa cho danh từ 'smile'. ('a' là Mạo từ).",
    },
  ],
};
