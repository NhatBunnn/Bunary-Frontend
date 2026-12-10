export const SENTENCE_ELEMENTS_DATA = {
  stt: "02",
  level: "A0 – A1",
  stageLabel: "Giai đoạn 1 • Nền tảng",
  title: "Cấu trúc thành phần câu",
  enTitle: "Sentence Elements",
  intro:
    "Mọi câu tiếng Anh đều được lắp ghép từ 5 thành phần cốt lõi: S (Chủ ngữ), V (Động từ), O (Tân ngữ), C (Bổ ngữ) và A (Trạng ngữ). Nắm vững 5 mảnh ghép này giúp bạn viết câu đúng trật tự ngay từ đầu.",

  xraySentences: [
    {
      id: "se1",
      vi: "Anh ấy đã tặng tôi một cuốn sách hay vào hôm qua.",
      tokens: [
        { word: "He", pos: "S", label: "Chủ ngữ (S)", note: "Người thực hiện hành động 'gave'" },
        { word: "gave", pos: "V", label: "Động từ (V)", note: "Hành động chính (quá khứ của give)" },
        { word: "me", pos: "O", label: "Tân ngữ gián tiếp (Oi)", note: "Người nhận cuốn sách" },
        { word: "a good book", pos: "O", label: "Tân ngữ trực tiếp (Od)", note: "Vật được tặng" },
        { word: "yesterday.", pos: "A", label: "Trạng ngữ (A)", note: "Bổ sung thông tin thời gian" },
      ],
    },
    {
      id: "se2",
      vi: "Cô gái đó trông rất tự tin trên sân khấu.",
      tokens: [
        { word: "That girl", pos: "S", label: "Chủ ngữ (S)", note: "Đối tượng được nhắc tới" },
        { word: "looks", pos: "V", label: "Động từ nối (V)", note: "Linking verb nối S với tính từ" },
        { word: "very confident", pos: "C", label: "Bổ ngữ (C)", note: "Mô tả trạng thái của Chủ ngữ 'That girl'" },
        { word: "on stage.", pos: "A", label: "Trạng ngữ (A)", note: "Bổ sung thông tin nơi chốn" },
      ],
    },
  ],

  posLegend: [
    { key: "S", label: "Chủ ngữ (S)", color: "#0284c7", bg: "#f0f9ff" },
    { key: "V", label: "Động từ (V)", color: "#059669", bg: "#ecfdf5" },
    { key: "O", label: "Tân ngữ (O)", color: "#7c3aed", bg: "#f5f3ff" },
    { key: "C", label: "Bổ ngữ (C)", color: "#d97706", bg: "#fffbeb" },
    { key: "A", label: "Trạng ngữ (A)", color: "#e11d48", bg: "#fff1f2" },
  ],

  sections: [
    {
      key: "part1",
      badge: "Phần 1",
      title: "Chủ ngữ (Subject — S) & Động từ (Verb — V)",
      summary:
        "S + V là khung xương tối thiểu để tạo thành một câu hoàn chỉnh (trừ câu mệnh lệnh). Thiếu S hoặc thiếu V, câu sẽ bị coi là chưa hoàn chỉnh.",
      items: [
        {
          name: "Chủ ngữ (Subject — S)",
          role: "Chỉ người/vật thực hiện hành động hoặc được mô tả. Có thể là Danh từ, Đại từ, Cụm danh từ hoặc V-ing.",
          suffixes: "Vị trí: Đứng đầu câu (trước Động từ chính)",
          exampleEn: "Learning English takes patience.",
          exampleVi: "'Learning English' là một cụm V-ing đóng vai trò Chủ ngữ.",
        },
        {
          name: "Động từ (Verb — V)",
          role: "Chia làm 2 nhóm: Động từ hành động (eat, build, study) và Động từ nối (be, look, seem, become, feel).",
          suffixes: "Vị trí: Đứng ngay sau Chủ ngữ",
          exampleEn: "The weather became cold.",
          exampleVi: "'became' là động từ nối giữa 'The weather' và 'cold'.",
        },
      ],
      quizLabel: "Làm bài tập Phần 1 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Thành phần nào là Chủ ngữ (S) trong câu: 'My younger brother plays guitar every evening.'?",
          options: ["brother", "My younger brother", "plays guitar", "every evening"],
          answer: 1,
          explanation: "Cả cụm danh từ 'My younger brother' đứng trước động từ 'plays' đóng vai trò Chủ ngữ.",
        },
        {
          type: "mcq",
          prompt: "Câu nào dưới đây bị THIẾU Động từ chính (V)?",
          options: [
            "She is very smart.",
            "The man in the blue shirt.",
            "Birds fly south.",
            "They arrived late.",
          ],
          answer: 1,
          explanation: "'The man in the blue shirt' mới chỉ là một cụm Danh từ (S), chưa có Động từ.",
        },
        {
          type: "mcq",
          prompt: "Trong câu 'Swimming in the morning is good for health.', thành phần 'Swimming in the morning' là:",
          options: ["Chủ ngữ (S)", "Tân ngữ (O)", "Bổ ngữ (C)", "Trạng ngữ (A)"],
          answer: 0,
          explanation: "Cụm V-ing đứng đầu câu trước động từ 'is' làm Chủ ngữ.",
        },
      ],
    },
    {
      key: "part2",
      badge: "Phần 2",
      title: "Tân ngữ (Object — O) & Bổ ngữ (Complement — C)",
      summary:
        "Người học rất hay nhầm O và C vì cả hai đều đứng sau Động từ. Bí quyết: O là đối tượng KHÁC chủ ngữ; C mô tả hoặc chính là Chủ ngữ.",
      items: [
        {
          name: "Tân ngữ (Object — O)",
          role: "Đối tượng chịu tác động trực tiếp của hành động. Gồm Tân ngữ trực tiếp (vật) và Tân ngữ gián tiếp (người).",
          suffixes: "S + V + O  |  S + V + O(người) + O(vật)",
          exampleEn: "She sent him an email.",
          exampleVi: "'him' là tân ngữ gián tiếp, 'an email' là tân ngữ trực tiếp.",
        },
        {
          name: "Bổ ngữ (Complement — C)",
          role: "Đứng sau động từ nối (be, seem, become, feel, look) để giải thích tính chất hoặc danh tính của Chủ ngữ.",
          suffixes: "S + Linking Verb + Adj / Noun (C)",
          exampleEn: "My uncle is an architect.",
          exampleVi: "'an architect' chính là 'My uncle' → Bổ ngữ chủ ngữ (C).",
        },
      ],
      quizLabel: "Làm bài tập Phần 2 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Trong câu 'The soup tastes delicious.', cụm 'delicious' đóng vai trò gì?",
          options: ["Tân ngữ (O)", "Bổ ngữ (C)", "Chủ ngữ (S)", "Trạng ngữ (A)"],
          answer: 1,
          explanation: "'tastes' là động từ nối; 'delicious' mô tả tính chất của 'The soup' → Bổ ngữ (C).",
        },
        {
          type: "mcq",
          prompt: "Xác định Tân ngữ gián tiếp trong câu: 'The teacher gave the students some homework.'",
          options: ["The teacher", "gave", "the students", "some homework"],
          answer: 2,
          explanation: "'the students' là người nhận ('some homework' là vật được đưa) → Tân ngữ gián tiếp.",
        },
        {
          type: "mcq",
          prompt: "Câu nào có chứa Bổ ngữ (C)?",
          options: [
            "He bought a new phone.",
            "She became a doctor.",
            "They watched a movie.",
            "I opened the window.",
          ],
          answer: 1,
          explanation: "'became' là động từ nối và 'a doctor' chính là 'She' → Bổ ngữ.",
        },
      ],
    },
    {
      key: "part3",
      badge: "Phần 3",
      title: "Trạng ngữ (Adverbial — A) & Trật tự từ chuẩn",
      summary:
        "Trạng ngữ cung cấp bối cảnh (ở đâu, khi nào, như thế nào, tại sao). Khi có nhiều trạng ngữ đứng cuối câu, hãy xếp theo thứ tự M – P – T.",
      items: [
        {
          name: "Trạng ngữ (Adverbial — A)",
          role: "Có thể là 1 trạng từ (quickly), cụm giới từ (in the park), hoặc cụm thời gian (last week).",
          suffixes: "Không bắt buộc, có thể bỏ mà câu vẫn đúng ngữ pháp",
          exampleEn: "We met at a café yesterday.",
          exampleVi: "'at a café' (nơi chốn) + 'yesterday' (thời gian) đều là Trạng ngữ.",
        },
        {
          name: "Quy tắc trật tự cuối câu: M → P → T",
          role: "Manner (Cách thức) → Place (Nơi chốn) → Time (Thời gian).",
          suffixes: "S + V + O + Cách thức + Nơi chốn + Thời gian",
          exampleEn: "She sang beautifully at the party last night.",
          exampleVi: "beautifully (Cách thức) → at the party (Nơi chốn) → last night (Thời gian).",
        },
      ],
      quizLabel: "Làm bài tập Phần 3 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Câu nào sắp xếp đúng trật tự Trạng ngữ (Cách thức → Nơi chốn → Thời gian)?",
          options: [
            "He worked yesterday at the office hard.",
            "He worked hard at the office yesterday.",
            "He worked at the office yesterday hard.",
            "He hard worked yesterday at the office.",
          ],
          answer: 1,
          explanation: "Đúng thứ tự M–P–T: 'hard' (Cách thức) → 'at the office' (Nơi chốn) → 'yesterday' (Thời gian).",
        },
        {
          type: "mcq",
          prompt: "Cụm 'in the library' trong 'They are studying in the library.' là:",
          options: ["Chủ ngữ (S)", "Tân ngữ (O)", "Bổ ngữ (C)", "Trạng ngữ chỉ nơi chốn (A)"],
          answer: 3,
          explanation: "'in the library' trả lời cho câu hỏi 'Ở đâu?' → Trạng ngữ nơi chốn.",
        },
        {
          type: "mcq",
          prompt: "Thành phần nào có thể lược bỏ mà câu 'She drank coffee this morning.' vẫn đúng ngữ pháp?",
          options: ["She", "drank", "coffee", "this morning"],
          answer: 3,
          explanation: "'this morning' là Trạng ngữ thời gian, bỏ đi còn 'She drank coffee.' vẫn hoàn chỉnh.",
        },
      ],
    },
  ],

  finalExercises: [
    {
      type: "mcq",
      prompt: "Xác định cấu trúc của câu: 'The manager offered me a great job.'",
      options: ["S + V + C", "S + V + Oi + Od", "S + V + A", "S + V + O + C"],
      answer: 1,
      explanation: "The manager (S) + offered (V) + me (Oi) + a great job (Od).",
    },
    {
      type: "mcq",
      prompt: "Từ 'tired' trong 'After the trip, everyone felt tired.' là thành phần gì?",
      options: ["Tân ngữ (O)", "Bổ ngữ (C)", "Trạng ngữ (A)", "Chủ ngữ (S)"],
      answer: 1,
      explanation: "'felt' là động từ nối; 'tired' mô tả trạng thái của 'everyone' → Bổ ngữ (C).",
    },
    {
      type: "mcq",
      prompt: "Chọn câu có trật tự thành phần đúng chuẩn:",
      options: [
        "I like very much pizza.",
        "I very much like pizza.",
        "I like pizza very much.",
        "Pizza I like very much.",
      ],
      answer: 2,
      explanation: "Không tách Động từ 'like' và Tân ngữ 'pizza'; đặt 'very much' ra sau Tân ngữ.",
    },
    {
      type: "mcq",
      prompt: "Trong câu 'On Sundays, my family usually eats dinner together.', thành phần 'On Sundays' là:",
      options: ["Chủ ngữ (S)", "Tân ngữ (O)", "Bổ ngữ (C)", "Trạng ngữ (A)"],
      answer: 3,
      explanation: "'On Sundays' chỉ thời gian, đứng đầu câu để nhấn mạnh → Trạng ngữ (A).",
    },
  ],
};
