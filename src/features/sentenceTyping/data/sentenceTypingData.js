import travelTopicSeed from "./travel_typing_seed.json";
import shoppingTopicSeed from "./shopping_typing_seed.json";
import foodTopicSeed from "./food_typing_seed.json";
import workTopicSeed from "./work_typing_seed.json";

export const DONE_STORAGE_KEY = "bunary_sentence_typing_done_v1";
export const SAVED_CHUNKS_KEY = "bunary_sentence_typing_saved_v1";

export const LEVEL_INFO = {
  BEGINNER: {
    key: "BEGINNER",
    range: "A1 – A2",
    name: "Beginner",
    vi: "Sơ cấp",
    badgeTone: "beginner",
    defaultDesc: "Những tình huống cơ bản hằng ngày",
  },
  INTERMEDIATE: {
    key: "INTERMEDIATE",
    range: "B1 – B2",
    name: "Intermediate",
    vi: "Trung cấp",
    badgeTone: "intermediate",
    defaultDesc: "Giao tiếp tự nhiên và xử lý tình huống",
  },
  ADVANCED: {
    key: "ADVANCED",
    range: "C1 – C2",
    name: "Advanced",
    vi: "Cao cấp",
    badgeTone: "advanced",
    defaultDesc: "Diễn đạt chuyên sâu và tự nhiên",
  },
};

function normalizeTopicSeed(seed) {
  return {
    ...seed,
    id: seed.slug,
    vi: seed.titleVi || seed.vi,
    desc: seed.description || seed.desc,
    lessons: (seed.lessons || []).map((lesson) => ({
      ...lesson,
      id: lesson.slug,
    })),
  };
}

export const TOPICS = [
  travelTopicSeed,
  shoppingTopicSeed,
  foodTopicSeed,
  workTopicSeed,
].map(normalizeTopicSeed);

export function loadDoneLessons() {
  try {
    const raw = localStorage.getItem(DONE_STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveDoneLessons(doneSet) {
  try {
    localStorage.setItem(DONE_STORAGE_KEY, JSON.stringify([...doneSet]));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedChunks() {
  try {
    const raw = localStorage.getItem(SAVED_CHUNKS_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set(["would like to book", "in advance"]);
  } catch {
    return new Set(["would like to book", "in advance"]);
  }
}

export function saveSavedChunks(chunksSet) {
  try {
    localStorage.setItem(SAVED_CHUNKS_KEY, JSON.stringify([...chunksSet]));
  } catch {
    // Ignore storage quota errors
  }
}
