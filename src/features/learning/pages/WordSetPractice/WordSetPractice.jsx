import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useFetcher } from "@/api/fetcher";
import Loading from "@/components/Loading/Loading";
import PracticeSession from "@/features/learning/components/PracticeSession/PracticeSession";

const WORDSET_SETUP_KEY = "bunary_wordset_setup_v1";

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildWordSetExercises(words) {
  if (!Array.isArray(words) || words.length === 0) return [];
  const exercises = [];
  const validWords = words.filter((w) => w?.term?.trim() && w?.meaning?.trim());

  validWords.forEach((word) => {
    const term = word.term.trim();
    const meaning = word.meaning.trim();
    const ipaText = word.ipa ? ` (/${word.ipa}/)` : "";
    const example = word.example?.trim() || "";

    // 1. Trắc nghiệm (MCQ)
    const otherMeanings = validWords
      .filter((other) => other.id !== word.id && other.meaning?.trim() !== meaning)
      .map((other) => other.meaning.trim());
    const uniqueDistractors = [...new Set(otherMeanings)];

    if (uniqueDistractors.length >= 1) {
      const distractors = shuffleList(uniqueDistractors).slice(0, 3);
      const rawOptions = shuffleList([meaning, ...distractors]);
      exercises.push({
        id: `${word.id}_mcq`,
        type: "mcq",
        prompt: `Chọn nghĩa đúng của từ "${term}"${ipaText}:`,
        options: rawOptions,
        answer: rawOptions.indexOf(meaning),
        hint: example ? `Ví dụ chứa từ: "${example}"` : "",
        explanation: `"${term}"${ipaText} có nghĩa là "${meaning}".${
          example ? ` Ví dụ: "${example}"` : ""
        }`,
      });
    }

    // 2. Điền từ (Fill)
    let fillPrompt = `Gõ từ tiếng Anh có nghĩa là "${meaning}"${ipaText}:`;
    if (example) {
      const regex = new RegExp(`\\b${escapeRegExp(term)}\\b`, "i");
      if (regex.test(example)) {
        fillPrompt = `Điền từ vào chỗ trống: "${example.replace(
          regex,
          "________"
        )}" (Nghĩa: ${meaning})`;
      }
    }
    exercises.push({
      id: `${word.id}_fill`,
      type: "fill",
      prompt: fillPrompt,
      prefix: "",
      suffix: "",
      answers: [term],
      hint: `Bắt đầu bằng chữ "${term.charAt(0)}" (${term.length} ký tự)${ipaText}`,
      explanation: `Đáp án đúng là "${term}"${ipaText} (${meaning}).`,
    });

    // 3. Sắp xếp câu (Order) — chỉ tạo khi từ có câu ví dụ >= 3 từ
    if (example) {
      const tokens = example.split(/\s+/).filter(Boolean);
      if (tokens.length >= 3) {
        exercises.push({
          id: `${word.id}_order`,
          type: "order",
          prompt: `Sắp xếp các từ sau thành câu hoàn chỉnh (chứa từ "${term}"):`,
          words: shuffleList(tokens),
          correctSentence: tokens.join(" "),
          hint: `Từ đầu tiên là "${tokens[0]}"`,
          explanation: `Câu đúng: "${tokens.join(" ")}" (${meaning}).`,
        });
      }
    }
  });

  return exercises;
}

function buildSessionExercises(
  allExercises,
  { studyMode, questionMode, selectedMixTypes }
) {
  if (!allExercises.length) return [];

  if (studyMode === "practice" && questionMode !== "mixed") {
    return shuffleList(
      allExercises.filter((ex) => ex.type === questionMode)
    );
  }

  const rawTypes = selectedMixTypes.length
    ? selectedMixTypes
    : [...new Set(allExercises.map((ex) => ex.type))];
  const activeTypes = rawTypes.slice(0, 3);

  const buckets = activeTypes
    .map((type) =>
      shuffleList(allExercises.filter((ex) => ex.type === type))
    )
    .filter((b) => b.length > 0);

  if (!buckets.length) return [];

  const picked = [];
  let round = 0;
  while (true) {
    let addedInRound = false;
    for (const bucket of buckets) {
      if (round < bucket.length) {
        picked.push(bucket[round]);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round++;
  }

  return shuffleList(picked);
}

function WordSetPractice() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { fetcher } = useFetcher();

  const studyMode = searchParams.get("mode") === "test" ? "test" : "practice";

  const [words, setWords] = useState([]);
  const [wordSet, setWordSet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);

    Promise.all([
      fetcher({
        url: `/api/v1/words/${id}`,
        method: "GET",
        params: { page: 0, size: 100, sort: "id,asc" },
      }),
      fetcher({ url: `/api/v1/wordsets/${id}`, method: "GET" }),
    ])
      .then(([wordsRes, wordSetRes]) => {
        if (!active) return;
        setWords(Array.isArray(wordsRes?.data) ? wordsRes.data : []);
        setWordSet(wordSetRes?.data || null);
      })
      .catch(() => {
        if (!active) return;
        setWords([]);
        setWordSet(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const allExercises = useMemo(() => buildWordSetExercises(words), [words]);

  const availableTypes = useMemo(
    () =>
      ["mcq", "fill", "order"].filter((t) =>
        allExercises.some((ex) => ex.type === t)
      ),
    [allExercises]
  );

  const buildExercises = useCallback(
    ({ studyMode: mode, questionMode, selectedMixTypes }) =>
      buildSessionExercises(allExercises, {
        studyMode: mode,
        questionMode,
        selectedMixTypes,
      }),
    [allExercises]
  );

  if (loading) {
    return <Loading />;
  }

  return (
    <PracticeSession
      sessionId={`wordset:${id}`}
      studyMode={studyMode}
      title={wordSet?.title || "Từ vựng"}
      badgeText={`${words.length} từ`}
      backLabel="Bộ từ"
      onBack={() => navigate(`/wordset/${id}`)}
      availableTypes={availableTypes}
      setupStorageKey={WORDSET_SETUP_KEY}
      initialSetup={location.state?.setupConfig || null}
      buildExercises={buildExercises}
      hasData={allExercises.length > 0}
      emptyTitle="Chưa đủ từ vựng để tạo bài tập"
      passedHint="Bạn đã nắm vững bộ từ này."
      failedHint="Cần đạt tối thiểu 80% để đạt chuẩn."
    />
  );
}

export default WordSetPractice;
