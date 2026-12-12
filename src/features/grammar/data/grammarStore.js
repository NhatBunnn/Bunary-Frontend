import { GRAMMAR_STAGES } from "./grammarStages";
import { GRAMMAR_CONTENT_BY_STT } from "./grammarContentMap";

const CMS_STORAGE_KEY = "bunary_grammar_cms_v1";

function convertSingleLesson(raw, item) {
  return {
    id: "main",
    order: "01",
    groupLabel: "",
    en: raw.enTitle || item.en,
    vi: raw.title || item.vi,
    formula: "",
    intro: raw.intro || "",
    xraySentences: raw.xraySentences || [],
    posLegend: raw.posLegend || [],
    sections: raw.sections || [],
    exercises: [
      ...(raw.sections || []).flatMap((s) => s.exercises || []),
      ...(raw.finalExercises || []),
    ],
    canonicalExercises: raw.canonicalExercises || null,
  };
}

function buildDefaultCollections() {
  const seedMap = GRAMMAR_CONTENT_BY_STT;

  const list = [];
  GRAMMAR_STAGES.forEach((stage) => {
    stage.items.forEach((item) => {
      const seed = seedMap[item.stt];
      let lessons = [];

      if (seed) {
        if (seed.type === "collection") {
          lessons = seed.subCards.map((sc) => ({
            id: sc.id,
            order: sc.order,
            group: sc.group,
            groupLabel: sc.groupLabel,
            en: sc.en,
            vi: sc.vi,
            formula: sc.formula,
            intro: sc.detail.intro || sc.usageShort || "",
            xraySentences: sc.detail.xraySentences || [],
            posLegend: sc.detail.posLegend || [],
            sections: sc.detail.sections || [],
            exercises: [
              ...(sc.detail.sections || []).flatMap((s) => s.exercises || []),
              ...(sc.detail.finalExercises || []),
            ],
            canonicalExercises: sc.detail.canonicalExercises || null,
          }));
        } else {
          lessons = [convertSingleLesson(seed, item)];
        }
      }

      list.push({
        stt: item.stt,
        stageId: stage.id,
        stageLabel: stage.stageLabel,
        stageTitle: stage.title,
        level: stage.level,
        en: item.en,
        vi: item.vi,
        scope: item.scope,
        published: true,
        groups: seed?.groups || null,
        lessons,
      });
    });
  });

  return list;
}

function mergeWithSeed(cached, seed) {
  if (!seed) return cached;
  if (!cached.lessons?.length && seed.lessons?.length) {
    return {
      ...cached,
      groups: cached.groups || seed.groups,
      lessons: seed.lessons,
    };
  }
  const mergedLessons = (cached.lessons || []).map((lesson) => {
    const seedLesson = (seed.lessons || []).find((s) => s.id === lesson.id);
    if (!seedLesson) return lesson;
    const next = { ...lesson };
    if (
      seedLesson.canonicalExercises?.length &&
      seedLesson.canonicalExercises.length > (lesson.canonicalExercises?.length || 0)
    ) {
      next.canonicalExercises = seedLesson.canonicalExercises;
    }
    if (
      seedLesson.exercises?.length &&
      seedLesson.exercises.length > (lesson.exercises?.length || 0)
    ) {
      next.exercises = seedLesson.exercises;
    }
    return next;
  });

  return { ...cached, lessons: mergedLessons };
}

export function getAllCollections() {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const defaultList = buildDefaultCollections();
        const seedByStt = new Map(defaultList.map((item) => [item.stt, item]));
        return parsed.map((c) => mergeWithSeed(c, seedByStt.get(c.stt)));
      }
    }
  } catch {
    // fallback to default seed
  }
  const defaults = buildDefaultCollections();
  try {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(defaults));
  } catch {
    // ignore quota error
  }
  return defaults;
}

export function saveAllCollections(collections) {
  try {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(collections));
  } catch {
    // ignore quota error
  }
}

export function getSeedCollectionByStt(stt) {
  return buildDefaultCollections().find((c) => c.stt === stt) || null;
}

export function getCollectionByStt(stt) {
  const cached = getAllCollections().find((c) => c.stt === stt) || null;
  if (!cached) return null;

  const seed = getSeedCollectionByStt(stt);
  return mergeWithSeed(cached, seed);
}

export function upsertCollection(collection) {
  const all = getAllCollections();
  const exists = all.some((c) => c.stt === collection.stt);
  const next = exists
    ? all.map((c) => (c.stt === collection.stt ? collection : c))
    : [collection, ...all];
  saveAllCollections(next);
  return next;
}

export function resetGrammarStore() {
  const defaults = buildDefaultCollections();
  saveAllCollections(defaults);
  return defaults;
}

export const SAMPLE_LESSON_JSON = {
  en: "Sample Grammar Lesson",
  vi: "Bài học Ngữ pháp mẫu",
  formula: "S + Aux + V + O",
  intro: "Mô tả ngắn gọn công dụng và ngữ cảnh dùng cấu trúc này.",
  sections: [
    {
      key: "part1",
      badge: "Phần 1",
      title: "Cấu trúc & Cách dùng chính",
      summary: "Giải thích quy tắc cốt lõi.",
      items: [
        {
          name: "Quy tắc 1",
          role: "Mô tả cách chia và vị trí đứng trong câu.",
          suffixes: "Dấu hiệu nhận biết",
          exampleEn: "She learns English every day.",
          exampleVi: "Cô ấy học tiếng Anh mỗi ngày.",
        },
      ],
    },
  ],
  exercises: [
    {
      type: "mcq",
      prompt: "Chọn đáp án đúng hoàn thành câu:",
      options: ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
      answer: 0,
      explanation: "Giải thích vì sao chọn phương án A.",
    },
    {
      type: "fill",
      prompt: "Điền từ đúng vào chỗ trống:",
      prefix: "She usually",
      suffix: "to work by bus. (go)",
      answers: ["goes"],
      explanation: "Ngôi thứ 3 số ít thêm -es thành 'goes'.",
    },
  ],
};
