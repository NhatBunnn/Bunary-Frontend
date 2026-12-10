export const NOUNS_DATA = {
  stt: "04",
  level: "A0 – A1",
  stageLabel: "Giai đoạn 1 • Nền tảng",
  title: "Danh từ",
  enTitle: "Nouns",
  intro:
    "Danh từ là từ dùng để gọi tên người, sự vật, địa điểm, ý tưởng hoặc cảm xúc. Hiểu rõ cách phân loại, chia số nhiều và dùng sở hữu cách giúp bạn tránh lỗi sai cơ bản nhất khi viết câu.",

  xraySentences: [
    {
      id: "n1",
      vi: "Đội ngũ của Lan đã tổ chức một cuộc họp quan trọng tại văn phòng ở Hà Nội.",
      tokens: [
        { word: "Lan's", pos: "poss", label: "Sở hữu cách", note: "Chỉ sự sở hữu của danh từ riêng 'Lan'" },
        { word: "team", pos: "coll", label: "Danh từ tập hợp", note: "Chỉ một nhóm người (đội ngũ)" },
        { word: "held", pos: "other", label: "Động từ", note: "Quá khứ của hold (tổ chức)" },
        { word: "an important", pos: "other", label: "Mạo từ + Tính từ", note: "Bổ nghĩa cho danh từ phía sau" },
        { word: "meeting", pos: "common", label: "Danh từ chung", note: "Sự việc (cuộc họp)" },
        { word: "at the", pos: "other", label: "Giới từ + Mạo từ", note: "Dẫn cụm danh từ chỉ nơi chốn" },
        { word: "office", pos: "common", label: "Danh từ chung", note: "Địa điểm chung (văn phòng)" },
        { word: "in", pos: "other", label: "Giới từ", note: "Chỉ vị trí" },
        { word: "Hanoi.", pos: "proper", label: "Danh từ riêng", note: "Tên địa danh riêng, luôn viết hoa" },
      ],
    },
    {
      id: "n2",
      vi: "Những đứa trẻ đang chia sẻ niềm vui với bạn bè của chúng.",
      tokens: [
        { word: "The", pos: "other", label: "Mạo từ", note: "Xác định danh từ phía sau" },
        { word: "children", pos: "irreg", label: "Số nhiều bất quy tắc", note: "Số nhiều của 'child' (không thêm -s)" },
        { word: "are sharing", pos: "other", label: "Động từ", note: "Thì hiện tại tiếp diễn" },
        { word: "happiness", pos: "abstract", label: "Danh từ trừu tượng", note: "Chỉ cảm xúc/trạng thái không cầm nắm được" },
        { word: "with their", pos: "other", label: "Giới từ + Sở hữu", note: "Kết nối cụm danh từ" },
        { word: "friends.", pos: "plural", label: "Danh từ số nhiều", note: "Số nhiều có quy tắc (friend + s)" },
      ],
    },
  ],

  posLegend: [
    { key: "common", label: "Danh từ chung", color: "#0284c7", bg: "#f0f9ff" },
    { key: "proper", label: "Danh từ riêng", color: "#4f46e5", bg: "#eef2ff" },
    { key: "abstract", label: "Trừu tượng", color: "#7c3aed", bg: "#f5f3ff" },
    { key: "coll", label: "Tập hợp", color: "#059669", bg: "#ecfdf5" },
    { key: "plural", label: "Số nhiều (-s)", color: "#d97706", bg: "#fffbeb" },
    { key: "irreg", label: "Bất quy tắc", color: "#e11d48", bg: "#fff1f2" },
    { key: "poss", label: "Sở hữu cách ('s)", color: "#0f766e", bg: "#f0fdfa" },
  ],

  sections: [
    {
      key: "part1",
      badge: "Phần 1",
      title: "Phân loại Danh từ (Chung, Riêng, Trừu tượng, Tập hợp)",
      summary:
        "Biết danh từ thuộc nhóm nào giúp bạn quyết định có viết hoa hay không, và dùng kèm mạo từ hay chia động từ số ít/nhiều cho chuẩn.",
      items: [
        {
          name: "Danh từ chung & Danh từ riêng",
          role: "Danh từ chung gọi tên chung (city, teacher, river). Danh từ riêng là tên riêng cụ thể (Hanoi, Minh, Google) và luôn viết hoa.",
          suffixes: "Danh từ riêng luôn viết hoa chữ cái đầu",
          exampleEn: "Minh works at a company in Da Nang.",
          exampleVi: "'Minh', 'Da Nang' là danh từ riêng; 'company' là danh từ chung.",
        },
        {
          name: "Danh từ trừu tượng (Abstract Nouns)",
          role: "Chỉ khái niệm, cảm xúc, phẩm chất không nhìn thấy hay chạm vào được (love, freedom, knowledge, happiness).",
          suffixes: "Thường có đuôi: -ness, -tion, -ment, -ity",
          exampleEn: "Patience is key to learning.",
          exampleVi: "'Patience' (sự kiên nhẫn) là danh từ trừu tượng.",
        },
        {
          name: "Danh từ tập hợp (Collective Nouns)",
          role: "Chỉ một nhóm người hoặc vật (team, family, class, staff, crowd).",
          suffixes: "Thường chia động từ số ít khi tính cả nhóm là 1 khối",
          exampleEn: "Our team is ready for the launch.",
          exampleVi: "'team' là danh từ tập hợp, ở đây chia số ít 'is'.",
        },
      ],
      quizLabel: "Làm bài tập Phần 1 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Từ nào dưới đây là Danh từ trừu tượng (Abstract Noun)?",
          options: ["notebook", "happiness", "teacher", "airport"],
          answer: 1,
          explanation: "'happiness' (niềm hạnh phúc) là khái niệm cảm xúc, không thể cầm nắm → Danh từ trừu tượng.",
        },
        {
          type: "mcq",
          prompt: "Từ nào bắt buộc phải viết hoa ở mọi vị trí trong câu?",
          options: ["city", "river", "vietnam", "company"],
          answer: 2,
          explanation: "'Vietnam' là Danh từ riêng chỉ tên quốc gia nên luôn phải viết hoa.",
        },
        {
          type: "mcq",
          prompt: "Nhóm từ 'family, team, class, audience' thuộc loại nào?",
          options: ["Danh từ riêng", "Danh từ tập hợp", "Danh từ ghép", "Động từ"],
          answer: 1,
          explanation: "Đây đều là các Danh từ tập hợp chỉ một nhóm người.",
        },
      ],
    },
    {
      key: "part2",
      badge: "Phần 2",
      title: "Quy tắc chuyển Danh từ Số ít → Số nhiều",
      summary:
        "Đa số danh từ chỉ cần thêm -s, nhưng có 4 nhóm biến đổi đuôi đặc biệt và một số từ bất quy tắc buộc phải nhớ.",
      items: [
        {
          name: "Nhóm có quy tắc (-s, -es, -ies, -ves)",
          role: "Thêm -es sau s, ss, sh, ch, x, z, o (box → boxes). Phụ âm + y → -ies (city → cities). Đuôi -f/-fe → -ves (leaf → leaves, knife → knives).",
          suffixes: "book → books | watch → watches | story → stories",
          exampleEn: "There are two boxes of fresh tomatoes.",
          exampleVi: "box → boxes; tomato → tomatoes.",
        },
        {
          name: "Danh từ số nhiều bất quy tắc",
          role: "Không thêm -s/-es mà biến đổi hẳn chữ hoặc giữ nguyên hình thức.",
          suffixes: "child → children | person → people | foot → feet | tooth → teeth | sheep → sheep",
          exampleEn: "Many people and children visited the zoo.",
          exampleVi: "'people' và 'children' đã ở dạng số nhiều (không viết peoples/childrens).",
        },
      ],
      quizLabel: "Làm bài tập Phần 2 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Dạng số nhiều đúng của 'dictionary' (từ điển) là:",
          options: ["dictionarys", "dictionaries", "dictionaryes", "dictionaris"],
          answer: 1,
          explanation: "Kết thúc bằng phụ âm r + y → đổi y thành -ies: 'dictionaries'.",
        },
        {
          type: "mcq",
          prompt: "Chọn cặp Danh từ số ít – số nhiều ĐÚNG:",
          options: ["child – childs", "tooth – tooths", "person – people", "knife – knifes"],
          answer: 2,
          explanation: "person → people; các từ đúng khác phải là children, teeth, knives.",
        },
        {
          type: "mcq",
          prompt: "Dạng số nhiều của 'brush' (bàn chải) là:",
          options: ["brushs", "brushes", "brushies", "brush"],
          answer: 1,
          explanation: "Kết thúc bằng -sh → thêm -es thành 'brushes'.",
        },
      ],
    },
    {
      key: "part3",
      badge: "Phần 3",
      title: "Sở hữu cách ('s / s') & Danh từ ghép",
      summary:
        "Dùng để diễn đạt 'của ai đó' một cách tự nhiên thay vì lúc nào cũng dùng 'of'.",
      items: [
        {
          name: "Sở hữu cách với người / động vật ('s và s')",
          role: "Danh từ số ít thêm 's (Lan's phone). Danh từ số nhiều đã có -s ở cuối chỉ thêm dấu nháy ' (the students' books).",
          suffixes: "Lan's bag (của Lan) | my parents' house (của bố mẹ tôi)",
          exampleEn: "This is my brother's laptop.",
          exampleVi: "Đây là laptop của anh trai tôi.",
        },
        {
          name: "Đồ vật dùng 'of' & Danh từ ghép (Noun + Noun)",
          role: "Với đồ vật thường dùng 'of' (the leg of the table). Hai danh từ đi liền nhau tạo thành Danh từ ghép (coffee shop, bus stop) — danh từ trước luôn ở dạng số ít.",
          suffixes: "a shoe store (cửa hàng giày — không viết shoes store)",
          exampleEn: "Let's meet at the bus stop.",
          exampleVi: "'bus stop' là danh từ ghép (trạm xe buýt).",
        },
      ],
      quizLabel: "Làm bài tập Phần 3 (3 câu)",
      exercises: [
        {
          type: "mcq",
          prompt: "Cách viết nào đúng cho 'phòng làm việc của các giáo viên (số nhiều)'?",
          options: [
            "the teachers's room",
            "the teachers' room",
            "the teacher' room",
            "the room's teachers",
          ],
          answer: 1,
          explanation: "'teachers' là số nhiều kết thúc bằng -s → chỉ thêm dấu nháy đơn ở cuối: teachers'.",
        },
        {
          type: "mcq",
          prompt: "Cụm từ nào viết đúng cấu trúc Danh từ ghép?",
          options: ["a books store", "a book store", "a store book", "books' store"],
          answer: 1,
          explanation: "Danh từ đứng trước đóng vai trò bổ nghĩa luôn giữ dạng số ít: 'a book store'.",
        },
        {
          type: "mcq",
          prompt: "Cách diễn đạt tự nhiên nhất cho 'mái của ngôi nhà' là:",
          options: [
            "the house's roof",
            "the roof of the house",
            "the house roof's",
            "roof's house",
          ],
          answer: 1,
          explanation: "Với đồ vật/kiến trúc vô tri, ưu tiên dùng 'of': 'the roof of the house'.",
        },
      ],
    },
  ],

  finalExercises: [
    {
      type: "mcq",
      prompt: "Chọn câu viết ĐÚNG ngữ pháp:",
      options: [
        "There are three sheeps on the farm.",
        "The childrens are playing outside.",
        "I need to brush my teeth twice a day.",
        "She gave me two advices.",
      ],
      answer: 2,
      explanation: "'teeth' là số nhiều đúng của 'tooth'. (sheep không thêm s, children không thêm s, advice không đếm được).",
    },
    {
      type: "mcq",
      prompt: "Từ 'knowledge' (kiến thức) thuộc loại danh từ nào?",
      options: ["Danh từ riêng", "Danh từ trừu tượng", "Danh từ tập hợp", "Danh từ số nhiều"],
      answer: 1,
      explanation: "'knowledge' chỉ tri thức/khái niệm → Danh từ trừu tượng.",
    },
    {
      type: "mcq",
      prompt: "Chọn cách viết đúng cho 'chiếc xe đạp của Nam':",
      options: ["Nam bike", "Nam's bike", "Nams' bike", "bike's Nam"],
      answer: 1,
      explanation: "Danh từ riêng số ít 'Nam' thêm 's → Nam's bike.",
    },
    {
      type: "mcq",
      prompt: "Dạng số nhiều đúng của 'leaf' (chiếc lá) là:",
      options: ["leafs", "leaves", "leafes", "leavs"],
      answer: 1,
      explanation: "Danh từ tận cùng bằng -f đổi thành -ves → 'leaves'.",
    },
  ],
};
