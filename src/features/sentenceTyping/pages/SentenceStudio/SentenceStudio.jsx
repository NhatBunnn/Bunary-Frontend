import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  BookmarkCheckIcon,
  BookmarkPlusIcon,
  BookOpenIcon,
  ChevronDownIcon,
  CircleCheckIcon,
  LightbulbIcon,
  RotateCcwIcon,
  SparklesIcon,
  Volume2Icon,
} from "@animateicons/react/lucide";
import styles from "../../styles/SentenceTyping.module.css";
import { bindClass } from "@/utils/classnames";
import {
  loadDoneLessons,
  loadSavedChunks,
  saveDoneLessons,
  saveSavedChunks,
  TOPICS,
} from "../../data/sentenceTypingData";
import {
  findUserStandaloneLesson,
  findUserTopic,
  STANDALONE_TOPIC_KEY,
} from "../../data/userTypingData";
import {
  fetchPublishedTypingTopicDetail,
  fetchStandaloneTypingLesson,
  submitTypingAttempt,
} from "../../services/typingApi";
import ModePickerDialog, {
  extractLessonParts,
  MODE_LABEL_MAP,
} from "../../components/ModePickerDialog";

const c = bindClass(styles);

function normalizeSentence(str) {
  return (str || "")
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function computeWordSimilarity(a, b) {
  const wordsA = normalizeSentence(a).split(" ").filter(Boolean);
  const wordsB = normalizeSentence(b).split(" ").filter(Boolean);
  if (wordsA.length === 0 || wordsB.length === 0) return 0;

  const setB = new Set(wordsB);
  let matched = 0;
  for (const w of wordsA) {
    if (setB.has(w)) matched++;
  }
  const maxLen = Math.max(wordsA.length, wordsB.length);
  return Math.round((matched / maxLen) * 100);
}

function evaluateFreeTranslation(userInput, sentence) {
  const candidates = [sentence.en, ...(sentence.alternatives || [])].filter(
    Boolean
  );
  const normUser = normalizeSentence(userInput);

  if (!normUser) {
    return { status: "error", score: 0, bestMatch: sentence.en, candidates };
  }

  for (const cand of candidates) {
    if (normalizeSentence(cand) === normUser) {
      return { status: "exact", score: 100, bestMatch: cand, candidates };
    }
  }

  let bestScore = 0;
  let bestMatch = sentence.en;
  for (const cand of candidates) {
    const score = computeWordSimilarity(userInput, cand);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = cand;
    }
  }

  return {
    status: bestScore >= 70 ? "close" : "error",
    score: bestScore,
    bestMatch,
    candidates,
  };
}

function SentenceStudio() {
  const navigate = useNavigate();
  const { topicId, lessonId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "shadow";

  const [remoteTopic, setRemoteTopic] = useState(null);

  const [remoteStandalone, setRemoteStandalone] = useState(null);

  const standaloneMatch = useMemo(
    () =>
      topicId === STANDALONE_TOPIC_KEY
        ? remoteStandalone || findUserStandaloneLesson(lessonId)
        : null,
    [topicId, remoteStandalone, lessonId]
  );

  useEffect(() => {
    let active = true;
    if (!topicId) return;
    if (topicId === STANDALONE_TOPIC_KEY) {
      if (!lessonId) return;
      fetchStandaloneTypingLesson(lessonId)
        .then((lessonData) => {
          if (active && lessonData) {
            setRemoteStandalone({
              topic: {
                id: STANDALONE_TOPIC_KEY,
                slug: STANDALONE_TOPIC_KEY,
                title: "Bài học tự tạo",
                titleVi: "Bài lẻ",
                lessons: [lessonData],
              },
              lesson: lessonData,
            });
          }
        })
        .catch(() => {
          // Fallback to local storage
        });
      return () => {
        active = false;
      };
    }
    fetchPublishedTypingTopicDetail(topicId)
      .then((data) => {
        if (active && data) setRemoteTopic(data);
      })
      .catch(() => {
        // Fallback to local seed
      });
    return () => {
      active = false;
    };
  }, [topicId, lessonId]);

  const topic = useMemo(
    () =>
      standaloneMatch?.topic ||
      remoteTopic ||
      TOPICS.find(
        (t) => t.slug === topicId || String(t.id) === String(topicId)
      ) ||
      findUserTopic(topicId),
    [standaloneMatch, remoteTopic, topicId]
  );
  const lesson = useMemo(
    () =>
      standaloneMatch?.lesson ||
      topic?.lessons.find(
        (l) => l.slug === lessonId || String(l.id) === String(lessonId)
      ),
    [standaloneMatch, topic, lessonId]
  );

  const availableParts = useMemo(() => extractLessonParts(lesson), [lesson]);

  const partParam = searchParams.get("part");
  const [selectedPart, setSelectedPart] = useState(
    partParam ? (partParam === "ALL" ? "ALL" : Number(partParam)) : "ALL"
  );

  useEffect(() => {
    if (partParam) {
      setSelectedPart(partParam === "ALL" ? "ALL" : Number(partParam));
    } else if (availableParts.length > 1) {
      setSelectedPart(availableParts[0].partNumber);
    } else {
      setSelectedPart("ALL");
    }
  }, [partParam, lessonId, availableParts]);

  const activeSentences = useMemo(() => {
    if (!lesson?.sentences) return [];
    if (selectedPart === "ALL" || availableParts.length <= 1) {
      return lesson.sentences;
    }
    return lesson.sentences.filter(
      (s) => (s.partNumber || 1) === Number(selectedPart)
    );
  }, [lesson, selectedPart, availableParts]);

  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [errors, setErrors] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [lastWrong, setLastWrong] = useState(false);
  const [shake, setShake] = useState(false);
  const [completedSentence, setCompletedSentence] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [freeText, setFreeText] = useState("");
  const [freeEval, setFreeEval] = useState(null);

  const [sessionStats, setSessionStats] = useState([]);
  const [showSummary, setShowSummary] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [modeDialogOpen, setModeDialogOpen] = useState(false);

  const [doneLessons, setDoneLessons] = useState(() => loadDoneLessons());
  const [savedChunks, setSavedChunks] = useState(() => loadSavedChunks());

  const startTimeRef = useRef(null);
  const hiddenInputRef = useRef(null);
  const freeInputRef = useRef(null);

  const currentSentence = activeSentences[sentenceIndex];
  const isTestMode = mode === "test";
  const isFreeTypingMode = mode === "recall" || mode === "test";

  const speakSentence = useCallback(
    (rate = 1.0) => {
      if (!currentSentence || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentSentence.en);
      utter.lang = "en-US";
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
    },
    [currentSentence]
  );

  const clozeBounds = useMemo(() => {
    if (mode !== "cloze" || !currentSentence?.en || !currentSentence?.chunk) {
      return { start: 0, end: currentSentence?.en?.length || 0 };
    }
    const idx = currentSentence.en
      .toLowerCase()
      .indexOf(currentSentence.chunk.toLowerCase());
    if (idx === -1) {
      return { start: 0, end: currentSentence.en.length };
    }
    return { start: idx, end: idx + currentSentence.chunk.length };
  }, [mode, currentSentence]);

  const resetCurrentSentence = useCallback(() => {
    const initialTyped =
      mode === "cloze" && currentSentence?.en && clozeBounds.start > 0
        ? currentSentence.en.slice(0, clozeBounds.start)
        : "";
    setTyped(initialTyped);
    setErrors(0);
    setTotalKeystrokes(0);
    setLastWrong(false);
    setCompletedSentence(false);
    setRevealedCount(0);
    setFreeText("");
    setFreeEval(null);
    startTimeRef.current = null;
    setTimeout(() => {
      if (isFreeTypingMode) {
        freeInputRef.current?.focus();
      } else {
        hiddenInputRef.current?.focus();
      }
    }, 0);
  }, [isFreeTypingMode, mode, currentSentence, clozeBounds]);

  useEffect(() => {
    resetCurrentSentence();
    if (mode === "dictation") {
      speakSentence(1.0);
    }
  }, [sentenceIndex, mode, lessonId, selectedPart, resetCurrentSentence, speakSentence]);

  const finishSentence = useCallback(
    (finalTotalKeystrokes, finalErrors, overrideAcc = null) => {
      setCompletedSentence(true);
      setLastWrong(false);
      const secs = startTimeRef.current
        ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
        : 1;
      const acc =
        overrideAcc !== null
          ? overrideAcc
          : finalTotalKeystrokes === 0
          ? 100
          : Math.max(
              0,
              Math.round(
                ((finalTotalKeystrokes - finalErrors) / finalTotalKeystrokes) *
                  100
              )
            );
      setSessionStats((prev) => [...prev, { secs, acc }]);

      if (mode === "recall" || mode === "cloze" || mode === "test") {
        speakSentence(1.0);
      }
    },
    [mode, speakSentence]
  );

  const handleCheckFreeTyping = useCallback(() => {
    if (!currentSentence || completedSentence) return;
    if (!freeText.trim()) return;
    const result = evaluateFreeTranslation(freeText, currentSentence);
    setFreeEval(result);
    finishSentence(0, 0, result.score);
  }, [currentSentence, completedSentence, freeText, finishSentence]);

  const handleNextSentence = useCallback(() => {
    if (sentenceIndex + 1 < activeSentences.length) {
      setSentenceIndex((i) => i + 1);
    } else {
      setShowSummary(true);
    }
  }, [activeSentences.length, sentenceIndex]);

  // Evaluate test pass & submit attempt to Backend
  useEffect(() => {
    if (!showSummary || !lesson) return;
    const count = sessionStats.length;
    const totalSecs = count
      ? sessionStats.reduce((a, b) => a + b.secs, 0)
      : 0;
    const avgAcc = count
      ? Math.round(sessionStats.reduce((a, b) => a + b.acc, 0) / count)
      : 0;

    if (typeof lesson.id === "number") {
      submitTypingAttempt({
        lessonId: lesson.id,
        mode: mode.toUpperCase(),
        accuracy: avgAcc,
        durationSec: totalSecs,
        completedSentences: count,
        totalSentences: activeSentences.length,
      }).catch(() => {
        // Ignore when offline or unauthenticated
      });
    }

    if (
      isTestMode &&
      count === activeSentences.length &&
      avgAcc >= (lesson.passAccuracy || 80)
    ) {
      setDoneLessons((prev) => {
        const key = String(lesson.id);
        if (prev.has(key)) return prev;
        const next = new Set(prev);
        next.add(key);
        saveDoneLessons(next);
        return next;
      });
    }
  }, [
    showSummary,
    lesson,
    mode,
    isTestMode,
    sessionStats,
    activeSentences.length,
  ]);

  // Global Studio shortcuts (work in both Key-Lock and Free Typing modes)
  useEffect(() => {
    if (!currentSentence || showSummary || modeDialogOpen) return;

    const onGlobalKey = (e) => {
      if (e.ctrlKey && e.code === "Space") {
        e.preventDefault();
        speakSentence(1.0);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        speakSentence(1.0);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        speakSentence(0.75);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        resetCurrentSentence();
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "n" && !isTestMode && !completedSentence) {
        e.preventDefault();
        handleNextSentence();
        return;
      }
    };

    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [
    currentSentence,
    showSummary,
    modeDialogOpen,
    isTestMode,
    completedSentence,
    speakSentence,
    resetCurrentSentence,
    handleNextSentence,
  ]);

  // Keyboard listener for Key-Lock modes
  useEffect(() => {
    if (!currentSentence || showSummary || modeDialogOpen || isFreeTypingMode) {
      return;
    }

    const onKeyDown = (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        if (!isTestMode && typed.length < currentSentence.en.length) {
          setRevealedCount((prev) => Math.max(prev, typed.length + 2));
        }
        return;
      }

      if (e.key === "Enter") {
        if (completedSentence) {
          e.preventDefault();
          handleNextSentence();
        }
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        if (!completedSentence && typed.length > clozeBounds.start) {
          setTyped((prev) => prev.slice(0, -1));
          setLastWrong(false);
        }
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (completedSentence) return;
        const target = currentSentence.en;
        if (typed.length >= target.length) return;

        if (!startTimeRef.current) startTimeRef.current = Date.now();
        let expected = target[typed.length];
        const nextTotal = totalKeystrokes + 1;
        setTotalKeystrokes(nextTotal);

        // Case-insensitive match + optional '.' or '?'
        const isMatch =
          e.key.toLowerCase() === expected.toLowerCase();

        if (isMatch) {
          let nextTyped = typed + expected;
          // In cloze mode, once the blanked keyword is finished, auto-complete the rest of the sentence
          if (mode === "cloze" && nextTyped.length >= clozeBounds.end) {
            nextTyped = target;
          } else {
            // Auto-advance over trailing/next '.' or '?' or '!' so user doesn't need to type them
            while (
              nextTyped.length < target.length &&
              (target[nextTyped.length] === "." ||
                target[nextTyped.length] === "?" ||
                target[nextTyped.length] === "!")
            ) {
              nextTyped += target[nextTyped.length];
            }
          }
          setTyped(nextTyped);
          setLastWrong(false);
          if (nextTyped === target) {
            finishSentence(nextTotal, errors);
          }
        } else {
          setErrors((prev) => prev + 1);
          setLastWrong(true);
          setShake(true);
          setTimeout(() => setShake(false), 200);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    currentSentence,
    showSummary,
    modeDialogOpen,
    isFreeTypingMode,
    isTestMode,
    typed,
    completedSentence,
    totalKeystrokes,
    errors,
    speakSentence,
    handleNextSentence,
    finishSentence,
    mode,
    clozeBounds,
  ]);

  const maskMap = useMemo(() => {
    if (!currentSentence?.en) return [];
    const en = currentSentence.en;
    const mask = new Array(en.length).fill(false);
    if (mode === "shadow") return mask;
    if (mode === "dictation") {
      for (let i = 0; i < en.length; i++) {
        if (en[i] !== " ") mask[i] = true;
      }
      return mask;
    }
    if (mode === "cloze" && currentSentence.chunk) {
      const idx = en
        .toLowerCase()
        .indexOf(currentSentence.chunk.toLowerCase());
      if (idx !== -1) {
        for (let i = idx; i < idx + currentSentence.chunk.length; i++) {
          if (en[i] !== " ") mask[i] = true;
        }
      }
    }
    return mask;
  }, [currentSentence, mode]);

  if (!topic || !lesson || !currentSentence) {
    return (
      <div className={c("page")}>
        <div className={c("summaryCard")}>
          <h2 style={{ margin: "0 0 8px" }}>Không tìm thấy bài học</h2>
          <button
            type="button"
            className={c("btn", "btnPrimary")}
            onClick={() => navigate("/sentence-typing")}
          >
            Quay lại danh sách chủ đề
          </button>
        </div>
      </div>
    );
  }

  const progressPct = completedSentence
    ? Math.round(((sentenceIndex + 1) / activeSentences.length) * 100)
    : Math.round((sentenceIndex / activeSentences.length) * 100);

  const toneClass =
    lesson.group === "BEGINNER"
      ? "toneBeginner"
      : lesson.group === "INTERMEDIATE"
      ? "toneIntermediate"
      : "toneAdvanced";

  const isChunkSaved = savedChunks.has(currentSentence.chunk);

  const handleToggleSaveChunk = () => {
    if (!currentSentence.chunk) return;
    setSavedChunks((prev) => {
      const next = new Set(prev);
      next.add(currentSentence.chunk);
      saveSavedChunks(next);
      return next;
    });
  };

  if (showSummary) {
    const count = sessionStats.length;
    const totalSecs = count
      ? sessionStats.reduce((a, b) => a + b.secs, 0)
      : 0;
    const avgAcc = count
      ? Math.round(sessionStats.reduce((a, b) => a + b.acc, 0) / count)
      : 100;
    const passedTest =
      isTestMode &&
      count === activeSentences.length &&
      avgAcc >= (lesson.passAccuracy || 80);
    const isLessonDone =
      Boolean(lesson.done) || doneLessons.has(String(lesson.id));

    const lessonIdx = topic.lessons.findIndex((l) => l.id === lesson.id);
    const nextLesson =
      lessonIdx !== -1 && lessonIdx + 1 < topic.lessons.length
        ? topic.lessons[lessonIdx + 1]
        : null;

    const nextPartObj =
      selectedPart !== "ALL"
        ? availableParts.find((p) => p.partNumber === Number(selectedPart) + 1)
        : null;

    return (
      <div className={c("page")}>
        <div className={c("summaryCard")}>
          <div
            style={{
              display: "inline-flex",
              padding: 14,
              borderRadius: 16,
              background: passedTest || !isTestMode ? "#ecfdf5" : "#fef2f2",
              color: passedTest || !isTestMode ? "#047857" : "#b91c1c",
              marginBottom: 14,
            }}
          >
            {isTestMode ? (
              <BadgeCheckIcon size={32} />
            ) : (
              <CircleCheckIcon size={32} />
            )}
          </div>

          <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 700 }}>
            {isTestMode
              ? passedTest
                ? "Vượt qua bài kiểm tra"
                : "Chưa đạt chuẩn kiểm tra (cần ≥ 80%)"
              : "Hoàn thành phiên luyện tập"}
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: 14,
              color: "var(--text-secondary, #64748b)",
            }}
          >
            {topic.title} · {lesson.order}. {lesson.title} ({lesson.cefr})
          </p>

          {isTestMode && (
            <p
              style={{
                margin: "8px 0 0",
                fontSize: 13.5,
                fontWeight: 600,
                color: passedTest ? "#047857" : "#b91c1c",
              }}
            >
              {passedTest
                ? "Bài học đã được đánh dấu Hoàn thành."
                : "Hãy luyện tập thêm hoặc làm lại bài kiểm tra để hoàn thành bài."}
            </p>
          )}

          <div className={c("summaryGrid")}>
            <div className={c("summaryBox")}>
              <div className={c("summaryLabel")}>Thời gian</div>
              <div className={c("summaryVal")}>{totalSecs}s</div>
            </div>
            <div className={c("summaryBox")}>
              <div className={c("summaryLabel")}>Độ chính xác</div>
              <div className={c("summaryVal")}>{avgAcc}%</div>
            </div>
            <div className={c("summaryBox")}>
              <div className={c("summaryLabel")}>Số câu</div>
              <div className={c("summaryVal")}>
                {count}/{activeSentences.length}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className={c("btn")}
              onClick={() =>
                navigate(
                  `/sentence-typing/${topic.slug || topic.id}/${
                    lesson.slug || lesson.id
                  }`
                )
              }
            >
              <ArrowLeftIcon size={15} />
              Quay lại danh sách bài
            </button>

            {(!isLessonDone || (isTestMode && !passedTest)) && (
              <button
                type="button"
                className={c("btn", "btnAccent")}
                onClick={() => {
                  setSessionStats([]);
                  setSentenceIndex(0);
                  setShowSummary(false);
                  setSearchParams({ mode: "test" });
                  resetCurrentSentence();
                }}
              >
                <BadgeCheckIcon size={15} />
                {isTestMode ? "Làm lại bài kiểm tra" : "Làm bài kiểm tra"}
              </button>
            )}

            {nextPartObj && (
              <button
                type="button"
                className={c("btn", "btnPrimary")}
                onClick={() => {
                  setSessionStats([]);
                  setSentenceIndex(0);
                  setShowSummary(false);
                  setSelectedPart(nextPartObj.partNumber);
                  setSearchParams({
                    mode,
                    part: String(nextPartObj.partNumber),
                  });
                }}
              >
                Tiếp: {String(nextPartObj.partNumber).padStart(2, "0")} ·{" "}
                {nextPartObj.title}
                <ArrowRightIcon size={15} />
              </button>
            )}

            {nextLesson && !nextPartObj && (
              <button
                type="button"
                className={c("btn", "btnPrimary")}
                onClick={() => {
                  setSessionStats([]);
                  setSentenceIndex(0);
                  setShowSummary(false);
                  navigate(
                    `/sentence-typing/${topic.slug || topic.id}/${
                      nextLesson.slug || nextLesson.id
                    }/practice?mode=shadow`
                  );
                }}
              >
                Bài tiếp theo
                <ArrowRightIcon size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const target = currentSentence.en;
  const chunkStart = currentSentence.chunk
    ? target.toLowerCase().indexOf(currentSentence.chunk.toLowerCase())
    : -1;
  const chunkEnd =
    chunkStart !== -1 ? chunkStart + currentSentence.chunk.length : -1;

  const acceptedList = [
    currentSentence.en,
    ...(currentSentence.alternatives || []),
  ].filter(Boolean);

  return (
    <div className={c("page")}>
      <div className={c("studioWrap")}>
        <div className={c("topNavRow")}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className={c("btn")}
              onClick={() =>
                navigate(
                  `/sentence-typing/${topic.slug || topic.id}/${
                    lesson.slug || lesson.id
                  }`
                )
              }
            >
              <ArrowLeftIcon size={15} />
              {topic.title}
            </button>
            <span className={c("cefrBadge", toneClass)}>{lesson.cefr}</span>
            <strong style={{ fontSize: 16 }}>
              {lesson.order}. {lesson.title}
            </strong>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className={c("modePillBtn")}
              onClick={() => setModeDialogOpen(true)}
            >
              <span>{MODE_LABEL_MAP[mode] || "Gõ theo mẫu"}</span>
              <ChevronDownIcon size={14} />
            </button>
            <span
              style={{
                fontSize: 13,
                color: "var(--text-secondary, #64748b)",
                fontWeight: 600,
              }}
            >
              {sentenceIndex + 1}/{activeSentences.length}
            </span>
          </div>
        </div>

        {availableParts.length > 1 && (
          <div className={c("partTabs")}>
            <button
              type="button"
              className={c("partTab", {
                partTabActive: selectedPart === "ALL",
              })}
              onClick={() => {
                setSelectedPart("ALL");
                setSentenceIndex(0);
                setSessionStats([]);
              }}
            >
              Tất cả ({lesson.sentences.length} câu)
            </button>
            {availableParts.map((p) => {
              const num = String(p.partNumber).padStart(2, "0");
              return (
                <button
                  key={p.partNumber}
                  type="button"
                  className={c("partTab", {
                    partTabActive: String(selectedPart) === String(p.partNumber),
                  })}
                  onClick={() => {
                    setSelectedPart(p.partNumber);
                    setSentenceIndex(0);
                    setSessionStats([]);
                    setSearchParams({ mode, part: String(p.partNumber) });
                  }}
                >
                  {num} · {p.title} ({p.count})
                </button>
              );
            })}
          </div>
        )}

        <div style={{ marginBottom: 18 }}>
          <div className={c("progressTrack")} style={{ height: 7 }}>
            <div
              className={c("progressFill")}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className={c("studioCard")}>
          <div className={c("studioControls")}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                className={c("btn")}
                onClick={() => speakSentence(1.0)}
              >
                <Volume2Icon size={15} />
                Nghe câu <span className={c("kbd")}>Ctrl+Space</span>
              </button>
              <button
                type="button"
                className={c("btn")}
                onClick={() => speakSentence(0.75)}
              >
                0.75x <span className={c("kbd")}>Alt+D</span>
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {!isTestMode && !isFreeTypingMode && (
                <button
                  type="button"
                  className={c("btn")}
                  onClick={() => {
                    if (typed.length < target.length) {
                      setRevealedCount((prev) =>
                        Math.max(prev, typed.length + 2)
                      );
                      hiddenInputRef.current?.focus();
                    }
                  }}
                >
                  <LightbulbIcon size={15} />
                  Gợi ý <span className={c("kbd")}>Tab</span>
                </button>
              )}
              <button
                type="button"
                className={c("btn")}
                onClick={resetCurrentSentence}
              >
                <RotateCcwIcon size={15} />
                Gõ lại <span className={c("kbd")}>Alt+R</span>
              </button>
            </div>
          </div>

          {(mode === "shadow" || isFreeTypingMode || completedSentence) && (
            <div className={c("meaningBox")}>
              <div className={c("meaningVi")}>{currentSentence.vi}</div>
              <div className={c("meaningContext")}>
                {currentSentence.context}
              </div>
            </div>
          )}

          {isFreeTypingMode ? (
            <div>
              <textarea
                ref={freeInputRef}
                className={c("freeInput")}
                value={freeText}
                disabled={completedSentence}
                onChange={(e) => {
                  if (!startTimeRef.current) startTimeRef.current = Date.now();
                  setFreeText(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (completedSentence) {
                      handleNextSentence();
                    } else {
                      handleCheckFreeTyping();
                    }
                  }
                }}
                placeholder="Gõ câu tiếng Anh của bạn vào đây rồi nhấn Enter để kiểm tra..."
              />

              {freeEval && (
                <div
                  className={c("evalBox", {
                    evalSuccess: freeEval.status === "exact",
                    evalWarn: freeEval.status === "close",
                    evalError: freeEval.status === "error",
                  })}
                >
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>
                    {freeEval.status === "exact"
                      ? "Chính xác! Câu của bạn hoàn toàn tự nhiên."
                      : freeEval.status === "close"
                      ? `Gần đúng (${freeEval.score}%) — Tham khảo câu chuẩn bên dưới:`
                      : `Chưa khớp (${freeEval.score}%) — Đáp án chuẩn:`}
                  </div>
                  {freeEval.status !== "exact" && (
                    <div
                      style={{
                        fontFamily:
                          "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: 15,
                        fontWeight: 600,
                      }}
                    >
                      {freeEval.bestMatch}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <div
                className={c("typingArea", {
                  typingAreaFocused: isFocused,
                  typingAreaCompleted: completedSentence,
                  typingAreaShake: shake,
                })}
                onClick={() => hiddenInputRef.current?.focus()}
              >
                {target.split("").map((expected, i) => {
                  const isCurrent = i === typed.length && !completedSentence;
                  const inChunk = i >= chunkStart && i < chunkEnd;

                  if (i < typed.length) {
                    const isPrefilledCloze =
                      mode === "cloze" && i < clozeBounds.start;
                    return (
                      <span
                        key={i}
                        className={c("ch", {
                          chCorrect: !isPrefilledCloze,
                          chChunk: inChunk,
                        })}
                        style={
                          isPrefilledCloze ? { color: "#0f172a" } : undefined
                        }
                      >
                        {expected === " " ? "\u00A0" : expected}
                      </span>
                    );
                  }

                  const isRevealed = i < revealedCount;
                  if (maskMap[i] && !isRevealed) {
                    return (
                      <span
                        key={i}
                        className={c("ch", "chMasked", {
                          chCurrent: isCurrent,
                          chCurrentError: isCurrent && lastWrong,
                        })}
                      >
                        _
                      </span>
                    );
                  }

                  const isSuffixCloze =
                    mode === "cloze" && i >= clozeBounds.end;
                  return (
                    <span
                      key={i}
                      className={c("ch", "chPending", {
                        chChunk: inChunk,
                        chCurrent: isCurrent,
                        chCurrentError: isCurrent && lastWrong,
                      })}
                      style={isSuffixCloze ? { color: "#0f172a" } : undefined}
                    >
                      {expected === " " ? "\u00A0" : expected}
                    </span>
                  );
                })}
              </div>

              <input
                ref={hiddenInputRef}
                type="text"
                className={c("hiddenInput")}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </>
          )}

          <div className={c("studioFooter")}>
            <div
              style={{
                fontSize: 12.5,
                color: "var(--text-secondary, #64748b)",
              }}
            >
              {isFreeTypingMode
                ? "Gõ câu tiếng Anh tự do · Nhấn Enter để kiểm tra / sang câu tiếp"
                : "Click vào khung chữ và gõ trực tiếp · Tab gợi ý · Enter sang câu tiếp"}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              {isFreeTypingMode && !completedSentence && (
                <button
                  type="button"
                  className={c("btn", "btnPrimary")}
                  onClick={handleCheckFreeTyping}
                  disabled={!freeText.trim()}
                >
                  Kiểm tra (Enter)
                </button>
              )}

              {!isTestMode && !completedSentence && (
                <button
                  type="button"
                  className={c("btn")}
                  onClick={handleNextSentence}
                >
                  Bỏ qua <span className={c("kbd")}>Alt+N</span>
                  <ArrowRightIcon size={14} />
                </button>
              )}

              {completedSentence && (
                <button
                  type="button"
                  className={c("btn", "btnPrimary")}
                  onClick={handleNextSentence}
                >
                  {sentenceIndex + 1 < activeSentences.length
                    ? "Câu tiếp theo (Enter)"
                    : "Xem kết quả (Enter)"}
                  <ArrowRightIcon size={15} />
                </button>
              )}
            </div>
          </div>

          {(mode === "shadow" || completedSentence) && (
            <div className={c("insightCard")}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <div className={c("insightTitle")}>
                  <SparklesIcon size={14} />
                  Điểm nhấn ngữ pháp & Cụm từ
                </div>
                <div className={c("insightBody")}>
                  <strong>{currentSentence.chunk}</strong> —{" "}
                  {currentSentence.note}
                </div>

                {(currentSentence.grammarTitle ||
                  currentSentence.grammarStt) && (
                  <a
                    href={
                      currentSentence.grammarStt
                        ? `/grammar/${currentSentence.grammarStt}`
                        : "/grammar"
                    }
                    target="_blank"
                    rel="noreferrer"
                    className={c("grammarLinkBtn")}
                  >
                    <BookOpenIcon size={14} />
                    Ngữ pháp liên quan:{" "}
                    {currentSentence.grammarTitle || "Xem bài học"}
                    <ArrowRightIcon size={13} />
                  </a>
                )}

                {completedSentence && acceptedList.length > 1 && (
                  <div className={c("altBox")}>
                    <div className={c("altTitle")}>
                      Các cách dịch khác được chấp nhận ({acceptedList.length})
                    </div>
                    <div className={c("altList")}>
                      {acceptedList.map((alt, idx) => (
                        <div key={idx} className={c("altItem")}>
                          {alt}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {currentSentence.chunk && (
                <button
                  type="button"
                  className={c("btn", { btnAccent: !isChunkSaved })}
                  disabled={isChunkSaved}
                  onClick={handleToggleSaveChunk}
                >
                  {isChunkSaved ? (
                    <>
                      <BookmarkCheckIcon size={15} />
                      Đã lưu vào Từ vựng
                    </>
                  ) : (
                    <>
                      <BookmarkPlusIcon size={15} />
                      Lưu cụm
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <ModePickerDialog
        open={modeDialogOpen}
        topicTitle={topic.title}
        lesson={lesson}
        currentMode={mode}
        currentPart={selectedPart}
        onClose={() => setModeDialogOpen(false)}
        onSelectMode={(nextMode, nextPart) => {
          setModeDialogOpen(false);
          setSessionStats([]);
          setSentenceIndex(0);
          setShowSummary(false);
          const params = { mode: nextMode };
          if (nextPart && nextPart !== "ALL") params.part = String(nextPart);
          setSearchParams(params);
          resetCurrentSentence();
        }}
      />
    </div>
  );
}

export default SentenceStudio;
