export const USER_TYPING_STORAGE_KEY = "bunary_user_typing_items_v1";

export const STANDALONE_TOPIC_KEY = "__standalone__";

const DEFAULT_USER_TYPING_STATE = {
  topics: [
    {
      id: "u-topic-ielts-speaking",
      slug: "u-ielts-speaking-part-1",
      kind: "TOPIC",
      title: "IELTS Speaking Part 1",
      titleVi: "Phản xạ giao tiếp IELTS",
      description:
        "Tổng hợp các mẫu câu tự nhiên hay dùng khi trả lời giám khảo về sở thích, thói quen và quê hương.",
      iconKey: "laptop",
      visibility: "PUBLIC", // PUBLIC | PRIVATE
      isOwner: false,
      authorName: "Minh Anh",
      levelDescriptions: {
        BEGINNER: "Câu trả lời ngắn gọn, tự nhiên",
        INTERMEDIATE: "Mở rộng ý với lý do và ví dụ",
        ADVANCED: "Idioms và từ vựng ghi điểm",
      },
      lessons: [
        {
          id: "u-les-ielts-1",
          slug: "hobbies-and-free-time",
          title: "Hobbies & Free Time",
          group: "INTERMEDIATE",
          cefr: "B1",
          order: 1,
          visibility: "PUBLIC",
          isOwner: false,
          authorName: "Minh Anh",
          sentences: [
            {
              id: "u-s-1",
              partNumber: 1,
              partTitle: "Sở thích cá nhân",
              en: "In my free time, I usually unwind by listening to podcasts.",
              vi: "Vào thời gian rảnh, tôi thường thư giãn bằng cách nghe podcast.",
              highlightChunk: "unwind by listening to",
            },
            {
              id: "u-s-2",
              partNumber: 1,
              partTitle: "Sở thích cá nhân",
              en: "It helps me recharge my batteries after a hectic day at work.",
              vi: "Nó giúp tôi nạp lại năng lượng sau một ngày làm việc bận rộn.",
              highlightChunk: "recharge my batteries",
            },
            {
              id: "u-s-3",
              partNumber: 1,
              partTitle: "Sở thích cá nhân",
              en: "On weekends, I prefer hanging out with close friends at a quiet cafe.",
              vi: "Vào cuối tuần, tôi thích tụ tập với bạn thân ở một quán cà phê yên tĩnh.",
              highlightChunk: "hanging out with",
            },
          ],
        },
        {
          id: "u-les-ielts-2",
          slug: "hometown-and-neighborhood",
          title: "Hometown & Neighborhood",
          group: "INTERMEDIATE",
          cefr: "B2",
          order: 2,
          visibility: "PUBLIC",
          isOwner: false,
          authorName: "Minh Anh",
          sentences: [
            {
              id: "u-s-4",
              partNumber: 1,
              partTitle: "Mô tả quê hương",
              en: "My hometown is famous for its vibrant street food and friendly locals.",
              vi: "Quê tôi nổi tiếng với ẩm thực đường phố sôi động và người dân thân thiện.",
              highlightChunk: "vibrant street food",
            },
            {
              id: "u-s-5",
              partNumber: 1,
              partTitle: "Mô tả quê hương",
              en: "What I love most about living here is the sense of community.",
              vi: "Điều tôi thích nhất khi sống ở đây là sự gắn kết cộng đồng.",
              highlightChunk: "sense of community",
            },
          ],
        },
      ],
    },
    {
      id: "u-topic-my-it-notes",
      slug: "u-my-dev-standup-notes",
      kind: "TOPIC",
      title: "Daily Standup & PR Review",
      titleVi: "Ghi chú họp team Dev",
      description:
        "Bộ bài mình tự tổng hợp để luyện gõ nhanh các câu báo cáo tiến độ và review code.",
      iconKey: "laptop",
      visibility: "PRIVATE",
      isOwner: true,
      authorName: "Bạn",
      levelDescriptions: {
        BEGINNER: "Cập nhật tiến độ hằng ngày",
        INTERMEDIATE: "Trao đổi blocker & bug",
        ADVANCED: "Thảo luận kiến trúc & refactor",
      },
      lessons: [
        {
          id: "u-les-dev-1",
          slug: "morning-standup-updates",
          title: "Morning Standup Updates",
          group: "INTERMEDIATE",
          cefr: "B1",
          order: 1,
          visibility: "PRIVATE",
          isOwner: true,
          authorName: "Bạn",
          sentences: [
            {
              id: "u-s-6",
              partNumber: 1,
              partTitle: "Báo cáo tiến độ",
              en: "Yesterday I wrapped up the authentication flow and wrote unit tests.",
              vi: "Hôm qua tôi đã hoàn tất luồng xác thực và viết unit test.",
              highlightChunk: "wrapped up",
            },
            {
              id: "u-s-7",
              partNumber: 1,
              partTitle: "Báo cáo tiến độ",
              en: "Today I am tackling the pagination bug on the dashboard.",
              vi: "Hôm nay tôi sẽ xử lý lỗi phân trang trên trang tổng quan.",
              highlightChunk: "tackling the pagination bug",
            },
          ],
        },
      ],
    },
  ],
  standaloneLessons: [
    {
      id: "u-solo-1",
      slug: "coffee-shop-small-talk",
      kind: "LESSON",
      title: "Coffee Shop Small Talk",
      group: "BEGINNER",
      cefr: "A2",
      order: 1,
      visibility: "PUBLIC",
      isOwner: false,
      authorName: "Tuấn Kiệt",
      sentences: [
        {
          id: "u-s-8",
          partNumber: 1,
          partTitle: "Gọi đồ uống",
          en: "Could I get an iced latte with oat milk, please?",
          vi: "Cho tôi một ly latte đá với sữa yến mạch nhé.",
          highlightChunk: "with oat milk",
        },
        {
          id: "u-s-9",
          partNumber: 1,
          partTitle: "Gọi đồ uống",
          en: "Do you happen to have the Wi-Fi password?",
          vi: "Bạn có biết mật khẩu Wi-Fi ở đây không?",
          highlightChunk: "Do you happen to have",
        },
        {
          id: "u-s-10",
          partNumber: 1,
          partTitle: "Gọi đồ uống",
          en: "Is this seat taken, or can I sit here?",
          vi: "Chỗ này có ai ngồi chưa, hay tôi ngồi đây được không?",
          highlightChunk: "Is this seat taken",
        },
      ],
    },
    {
      id: "u-solo-2",
      slug: "job-interview-strengths",
      kind: "LESSON",
      title: "Trả lời điểm mạnh khi phỏng vấn",
      group: "ADVANCED",
      cefr: "B2",
      order: 1,
      visibility: "PUBLIC",
      isOwner: false,
      authorName: "Hà Vy",
      sentences: [
        {
          id: "u-s-11",
          partNumber: 1,
          partTitle: "Điểm mạnh",
          en: "One of my greatest strengths is breaking down complex problems into clear steps.",
          vi: "Một trong những điểm mạnh nhất của tôi là chia nhỏ vấn đề phức tạp thành các bước rõ ràng.",
          highlightChunk: "breaking down complex problems",
        },
        {
          id: "u-s-12",
          partNumber: 1,
          partTitle: "Điểm mạnh",
          en: "I thrive in collaborative environments where feedback is encouraged.",
          vi: "Tôi phát huy tốt trong môi trường hợp tác nơi mọi người cởi mở góp ý.",
          highlightChunk: "thrive in collaborative environments",
        },
      ],
    },
    {
      id: "u-solo-3",
      slug: "my-personal-idioms-drill",
      kind: "LESSON",
      title: "10 câu Idiom hay quên của tôi",
      group: "INTERMEDIATE",
      cefr: "B2",
      order: 1,
      visibility: "PRIVATE",
      isOwner: true,
      authorName: "Bạn",
      sentences: [
        {
          id: "u-s-13",
          partNumber: 1,
          partTitle: "Luyện tập",
          en: "Let us call it a day and pick this up tomorrow morning.",
          vi: "Hôm nay dừng ở đây thôi và sáng mai làm tiếp nhé.",
          highlightChunk: "call it a day",
        },
        {
          id: "u-s-14",
          partNumber: 1,
          partTitle: "Luyện tập",
          en: "That explanation really hit the nail on the head.",
          vi: "Lời giải thích đó thật sự nói trúng trọng tâm luôn.",
          highlightChunk: "hit the nail on the head",
        },
      ],
    },
  ],
};

function slugify(text) {
  return (text || "item")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function cefrToGroup(cefr) {
  if (cefr === "A1" || cefr === "A2") return "BEGINNER";
  if (cefr === "C1" || cefr === "C2") return "ADVANCED";
  return "INTERMEDIATE";
}

export function loadUserTypingState() {
  try {
    const raw = localStorage.getItem(USER_TYPING_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_TYPING_STATE;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.topics) || !Array.isArray(parsed?.standaloneLessons)) {
      return DEFAULT_USER_TYPING_STATE;
    }
    return parsed;
  } catch {
    return DEFAULT_USER_TYPING_STATE;
  }
}

export function saveUserTypingState(state) {
  try {
    localStorage.setItem(USER_TYPING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function createUserTopic(prevState, payload) {
  const stamp = Date.now().toString(36);
  const newTopic = {
    id: `u-topic-${stamp}`,
    slug: `u-${slugify(payload.title)}-${stamp}`,
    kind: "TOPIC",
    title: payload.title.trim(),
    titleVi: (payload.titleVi || "").trim() || "Chủ đề tự tạo",
    description: (payload.description || "").trim() || "Chủ đề luyện viết do người dùng tạo.",
    iconKey: payload.iconKey || "laptop",
    visibility: payload.visibility || "PRIVATE",
    isOwner: true,
    authorName: "Bạn",
    levelDescriptions: {
      BEGINNER: "Bài cơ bản trong chủ đề",
      INTERMEDIATE: "Bài trung cấp trong chủ đề",
      ADVANCED: "Bài nâng cao trong chủ đề",
    },
    lessons: Array.isArray(payload.lessons)
      ? payload.lessons.map((l, idx) => ({
          id: `u-les-${stamp}-${idx}`,
          slug: `u-${slugify(l.title)}-${stamp}-${idx}`,
          kind: "LESSON",
          title: l.title,
          group: l.group || cefrToGroup(l.cefr),
          cefr: l.cefr || "B1",
          order: idx + 1,
          visibility: payload.visibility || "PRIVATE",
          isOwner: true,
          authorName: "Bạn",
          sentences: (l.sentences || []).map((s, sIdx) => ({
            ...s,
            id: `u-s-${stamp}-${idx}-${sIdx}`,
          })),
        }))
      : [],
  };
  const next = {
    ...prevState,
    topics: [newTopic, ...prevState.topics],
  };
  saveUserTypingState(next);
  return { nextState: next, created: newTopic };
}

export function createUserLesson(prevState, payload) {
  const stamp = Date.now().toString(36);
  const cefr = payload.cefr || "B1";
  const newLesson = {
    id: `u-les-${stamp}`,
    slug: `u-${slugify(payload.title)}-${stamp}`,
    kind: "LESSON",
    title: payload.title.trim(),
    group: cefrToGroup(cefr),
    cefr,
    order: 1,
    visibility: payload.visibility || "PRIVATE",
    isOwner: true,
    authorName: "Bạn",
    sentences: (payload.sentences || []).map((s, idx) => {
      const partNumber = Number(s.partNumber) || 1;
      const chunk = (s.chunk || s.highlightChunk || "").trim();
      const context = (s.context || s.contextNote || "").trim();
      const note = (s.note || s.grammarNote || "").trim();
      return {
        id: `u-s-${stamp}-${idx}`,
        order: idx + 1,
        partNumber,
        partTitle: (s.partTitle || `Đoạn ${partNumber}`).trim(),
        en: (s.en || "").trim(),
        vi: (s.vi || "").trim(),
        chunk,
        highlightChunk: chunk,
        context,
        note,
        grammarStt: (s.grammarStt || "").trim(),
        grammarTitle: (s.grammarTitle || "").trim(),
        alternatives: Array.isArray(s.alternatives)
          ? s.alternatives.map((a) => String(a).trim()).filter(Boolean)
          : [],
      };
    }),
  };

  let next;
  if (payload.targetTopicId) {
    next = {
      ...prevState,
      topics: prevState.topics.map((t) => {
        if (t.id !== payload.targetTopicId && t.slug !== payload.targetTopicId) {
          return t;
        }
        const order = (t.lessons?.length || 0) + 1;
        return {
          ...t,
          lessons: [...(t.lessons || []), { ...newLesson, order, visibility: t.visibility }],
        };
      }),
    };
  } else {
    next = {
      ...prevState,
      standaloneLessons: [newLesson, ...prevState.standaloneLessons],
    };
  }

  saveUserTypingState(next);
  return { nextState: next, created: newLesson };
}

export function findUserTopic(topicKey) {
  const state = loadUserTypingState();
  return state.topics.find(
    (t) => t.slug === topicKey || String(t.id) === String(topicKey)
  );
}

export function findUserStandaloneLesson(lessonKey) {
  const state = loadUserTypingState();
  const lesson = state.standaloneLessons.find(
    (l) => l.slug === lessonKey || String(l.id) === String(lessonKey)
  );
  if (!lesson) return null;
  return {
    topic: {
      id: STANDALONE_TOPIC_KEY,
      slug: STANDALONE_TOPIC_KEY,
      title: "Bài học tự tạo",
      titleVi: "Bài lẻ",
      lessons: [lesson],
    },
    lesson,
  };
}

function normalizeImportedSentences(rawSentences = [], idPrefix = "imp") {
  if (!Array.isArray(rawSentences)) return [];
  return rawSentences
    .map((s, idx) => {
      if (typeof s === "string") {
        const en = s.trim();
        return en
          ? {
              id: `${idPrefix}-s-${idx}`,
              partNumber: 1,
              partTitle: "Nội dung bài học",
              en,
              vi: "",
              highlightChunk: "",
            }
          : null;
      }
      const en = (s?.en || s?.contentEn || "").trim();
      if (!en) return null;
      const partNumber = Number(s?.partNumber) || 1;
      const chunk = (s?.chunk || s?.highlightChunk || "").trim();
      const context = (s?.context || s?.contextNote || "").trim();
      const note = (s?.note || s?.grammarNote || "").trim();
      return {
        id: `${idPrefix}-s-${idx}`,
        order: idx + 1,
        partNumber,
        partTitle: (s?.partTitle || `Đoạn ${partNumber}`).trim(),
        en,
        vi: (s?.vi || s?.meaningVi || "").trim(),
        chunk,
        highlightChunk: chunk,
        context,
        note,
        grammarStt: (s?.grammarStt || "").trim(),
        grammarTitle: (s?.grammarTitle || "").trim(),
        alternatives: Array.isArray(s?.alternatives) ? s.alternatives : [],
      };
    })
    .filter(Boolean);
}

export function buildExportLessonPayload(lesson) {
  return {
    type: "LESSON",
    version: 1,
    title: lesson.title,
    cefr: lesson.cefr || lesson.cefrLevel || "B1",
    sentences: (lesson.sentences || []).map((s) => ({
      en: s.en || s.contentEn || "",
      vi: s.vi || s.meaningVi || "",
      ...(s.chunk || s.highlightChunk ? { chunk: s.chunk || s.highlightChunk } : {}),
      ...(s.context || s.contextNote ? { context: s.context || s.contextNote } : {}),
      ...(s.note || s.grammarNote ? { note: s.note || s.grammarNote } : {}),
      ...(s.grammarStt ? { grammarStt: s.grammarStt } : {}),
      ...(s.grammarTitle ? { grammarTitle: s.grammarTitle } : {}),
      ...(s.partNumber && s.partNumber !== 1 ? { partNumber: s.partNumber } : {}),
      ...(s.partTitle ? { partTitle: s.partTitle } : {}),
      ...(s.alternatives?.length ? { alternatives: s.alternatives } : {}),
    })),
  };
}

export function buildExportTopicPayload(topic) {
  return {
    type: "TOPIC",
    version: 1,
    title: topic.title,
    titleVi: topic.titleVi || topic.vi || "",
    description: topic.description || topic.desc || "",
    iconKey: topic.iconKey || "laptop",
    lessons: (topic.lessons || []).map((l) => ({
      title: l.title,
      cefr: l.cefr || l.cefrLevel || "B1",
      sentences: (l.sentences || []).map((s) => ({
        en: s.en || s.contentEn || "",
        vi: s.vi || s.meaningVi || "",
        ...(s.chunk || s.highlightChunk ? { chunk: s.chunk || s.highlightChunk } : {}),
        ...(s.context || s.contextNote ? { context: s.context || s.contextNote } : {}),
        ...(s.note || s.grammarNote ? { note: s.note || s.grammarNote } : {}),
        ...(s.grammarStt ? { grammarStt: s.grammarStt } : {}),
        ...(s.grammarTitle ? { grammarTitle: s.grammarTitle } : {}),
        ...(s.partNumber && s.partNumber !== 1 ? { partNumber: s.partNumber } : {}),
        ...(s.partTitle ? { partTitle: s.partTitle } : {}),
        ...(s.alternatives?.length ? { alternatives: s.alternatives } : {}),
      })),
    })),
  };
}

export function downloadJsonFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".json") ? filename : `${filename}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseTypingImportJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("JSON không hợp lệ. Vui lòng kiểm tra lại cú pháp dấu ngoặc hoặc dấu phẩy.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Dữ liệu JSON phải là một Object hoặc mảng câu.");
  }

  // Case 1: Array of sentences -> treat as a single Lesson
  if (Array.isArray(parsed)) {
    const sentences = normalizeImportedSentences(parsed, "arr");
    if (sentences.length === 0) {
      throw new Error("Mảng câu không có câu tiếng Anh hợp lệ nào.");
    }
    return {
      kind: "LESSON",
      title: "Bài học Import",
      cefr: "B1",
      sentences,
      summary: `Bài học · ${sentences.length} câu`,
    };
  }

  // Case 2: Topic (has lessons array or type === "TOPIC")
  if (parsed.type === "TOPIC" || Array.isArray(parsed.lessons)) {
    const title = (parsed.title || "").trim();
    if (!title) {
      throw new Error("Topic thiếu trường 'title'.");
    }
    const rawLessons = Array.isArray(parsed.lessons) ? parsed.lessons : [];
    const lessons = rawLessons.map((l, idx) => {
      const cefr = l?.cefr || l?.cefrLevel || "B1";
      const sentences = normalizeImportedSentences(l?.sentences, `l${idx}`);
      return {
        title: (l?.title || `Bài ${idx + 1}`).trim(),
        cefr,
        group: cefrToGroup(cefr),
        order: idx + 1,
        sentences,
      };
    });
    const totalSentences = lessons.reduce((sum, l) => sum + l.sentences.length, 0);
    return {
      kind: "TOPIC",
      title,
      titleVi: (parsed.titleVi || parsed.vi || "").trim(),
      description: (parsed.description || parsed.desc || "").trim(),
      iconKey: parsed.iconKey || "laptop",
      lessons,
      summary: `Topic (Thư mục) · ${lessons.length} bài học · ${totalSentences} câu`,
    };
  }

  // Case 3: Single Lesson (has sentences array or type === "LESSON")
  if (parsed.type === "LESSON" || Array.isArray(parsed.sentences)) {
    const title = (parsed.title || "").trim();
    if (!title) {
      throw new Error("Bài học thiếu trường 'title'.");
    }
    const sentences = normalizeImportedSentences(parsed.sentences, "les");
    if (sentences.length === 0) {
      throw new Error("Bài học phải có ít nhất 1 câu hợp lệ (trường 'en').");
    }
    const cefr = parsed.cefr || parsed.cefrLevel || "B1";
    return {
      kind: "LESSON",
      title,
      cefr,
      sentences,
      summary: `Bài lẻ (File) · ${cefr} · ${sentences.length} câu`,
    };
  }

  throw new Error(
    "Không nhận diện được cấu trúc JSON. Cần có 'lessons' (cho Topic) hoặc 'sentences' (cho Bài học)."
  );
}

export function importUserTypingPayload(prevState, parsed, options = {}) {
  const visibility = options.visibility || "PRIVATE";
  const stamp = Date.now().toString(36);

  if (parsed.kind === "TOPIC") {
    const newTopic = {
      id: `u-topic-${stamp}`,
      slug: `u-${slugify(parsed.title)}-${stamp}`,
      kind: "TOPIC",
      title: parsed.title,
      titleVi: parsed.titleVi || "Chủ đề Import",
      description: parsed.description || "Chủ đề được import từ JSON.",
      iconKey: parsed.iconKey || "laptop",
      visibility,
      isOwner: true,
      authorName: "Bạn",
      levelDescriptions: {
        BEGINNER: "Bài cơ bản trong chủ đề",
        INTERMEDIATE: "Bài trung cấp trong chủ đề",
        ADVANCED: "Bài nâng cao trong chủ đề",
      },
      lessons: (parsed.lessons || []).map((l, idx) => ({
        id: `u-les-${stamp}-${idx}`,
        slug: `u-${slugify(l.title)}-${stamp}-${idx}`,
        kind: "LESSON",
        title: l.title,
        group: l.group || cefrToGroup(l.cefr),
        cefr: l.cefr || "B1",
        order: idx + 1,
        visibility,
        isOwner: true,
        authorName: "Bạn",
        sentences: l.sentences.map((s, sIdx) => ({
          ...s,
          id: `u-s-${stamp}-${idx}-${sIdx}`,
        })),
      })),
    };
    const nextState = {
      ...prevState,
      topics: [newTopic, ...prevState.topics],
    };
    saveUserTypingState(nextState);
    return { nextState, created: newTopic };
  }

  return createUserLesson(prevState, {
    targetTopicId: options.targetTopicId || "",
    title: parsed.title,
    cefr: parsed.cefr || "B1",
    visibility,
    sentences: parsed.sentences,
  });
}
