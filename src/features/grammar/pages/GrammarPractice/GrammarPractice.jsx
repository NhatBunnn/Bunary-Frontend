import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from "lucide-react";
import styles from "./GrammarPractice.module.css";
import { bindClass } from "@/utils/classnames";
import { getCollectionByStt } from "../../data/grammarStore";
import { fetchGrammarCollectionDetail } from "../../services/grammarApi";
import {
  buildCanonicalSession,
  canBuildType,
  getCanonicalAvailableTypes,
} from "../../utils/grammarAdapter";
import ExerciseRunner from "../../components/ExerciseRunner/ExerciseRunner";

const c = bindClass(styles);
const STORAGE_KEY = "bunary_grammar_completed_v1";
const SUB_STORAGE_KEY = "bunary_grammar_sub_completed_v1";
const SECTION_STORAGE_KEY = "bunary_grammar_sections_v1";

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSessionExercises(
  allExercises,
  { studyMode, questionMode, selectedMixTypes, limit = Infinity }
) {
  if (!allExercises.length) return [];

  if (studyMode === "practice" && questionMode !== "mixed") {
    return shuffleList(
      allExercises.filter((ex) => ex.type === questionMode)
    ).slice(0, limit);
  }

  const activeTypes = selectedMixTypes.length
    ? selectedMixTypes
    : [...new Set(allExercises.map((ex) => ex.type))];

  const buckets = activeTypes
    .map((type) =>
      shuffleList(allExercises.filter((ex) => ex.type === type))
    )
    .filter((b) => b.length > 0);

  if (!buckets.length) return [];

  // Distribute slots evenly across selected types (round-robin)
  const picked = [];
  let round = 0;
  while (picked.length < limit) {
    let addedInRound = false;
    for (const bucket of buckets) {
      if (picked.length >= limit) break;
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

const QUESTION_MODES = [
  { id: "mixed", label: "Hỗn hợp" },
  { id: "mcq", label: "Trắc nghiệm" },
  { id: "error", label: "Sửa lỗi" },
  { id: "fill", label: "Điền từ" },
  { id: "order", label: "Sắp xếp câu" },
];

const TYPE_LABEL = {
  mcq: "Trắc nghiệm",
  error: "Sửa lỗi",
  fill: "Điền từ",
  order: "Sắp xếp câu",
};

function GrammarPractice() {
  const { stt, subId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialStudyMode =
    searchParams.get("mode") === "test" ? "test" : "practice";

  const [collection, setCollection] = useState(() => getCollectionByStt(stt));

  useEffect(() => {
    setCollection(getCollectionByStt(stt));
    let active = true;
    fetchGrammarCollectionDetail(stt)
      .then((data) => {
        if (active && data) {
          setCollection(data);
        }
      })
      .catch(() => {
        // Fallback to local store when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, [stt]);

  const lessons = collection?.lessons || [];
  const activeLesson = !collection
    ? null
    : subId
    ? lessons.find((l) => l.id === subId) || null
    : lessons.length === 1
    ? lessons[0]
    : null;

  const backUrl = subId ? `/grammar/${stt}/${subId}` : `/grammar/${stt}`;

  const canonicalItems = useMemo(
    () => activeLesson?.canonicalExercises || [],
    [activeLesson]
  );
  const usesCanonical = canonicalItems.length > 0;

  const allExercises = useMemo(
    () => activeLesson?.exercises || [],
    [activeLesson]
  );

  // Capability check + Admin enabledModes filter
  const availableSingleTypes = useMemo(() => {
    const dataAvailable = usesCanonical
      ? getCanonicalAvailableTypes(canonicalItems)
      : QUESTION_MODES.filter(
          (m) =>
            m.id !== "mixed" &&
            allExercises.some((ex) => ex.type === m.id)
        ).map((m) => m.id);

    const allowed = activeLesson?.enabledModes;
    if (Array.isArray(allowed) && allowed.length > 0) {
      const filtered = dataAvailable.filter((t) => allowed.includes(t));
      return filtered.length > 0 ? filtered : dataAvailable;
    }
    return dataAvailable;
  }, [usesCanonical, canonicalItems, allExercises, activeLesson]);

  const availableModes = useMemo(() => {
    return QUESTION_MODES.filter((m) => {
      if (m.id === "mixed") return availableSingleTypes.length >= 2;
      return availableSingleTypes.includes(m.id);
    });
  }, [availableSingleTypes]);

  const minMixTypes = Math.min(3, availableSingleTypes.length);

  const [studyMode, setStudyMode] = useState(initialStudyMode); // "practice" | "test"
  const [questionMode, setQuestionMode] = useState("mixed");
  const [selectedMixTypes, setSelectedMixTypes] = useState([]);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStudyMode(searchParams.get("mode") === "test" ? "test" : "practice");
    setQuestionMode(
      availableSingleTypes.length >= 2
        ? "mixed"
        : availableSingleTypes[0] || "mcq"
    );
    setSelectedMixTypes(availableSingleTypes);
    setShowFilterPanel(false);
    setSessionSeed((s) => s + 1);
    setQIdx(0);
    setAnswersMap({});
    setFinished(false);
  }, [stt, subId, searchParams, availableSingleTypes]);

  const resetProgress = () => {
    setSessionSeed((s) => s + 1);
    setQIdx(0);
    setAnswersMap({});
    setFinished(false);
  };

  const activeExercises = useMemo(() => {
    if (usesCanonical) {
      return buildCanonicalSession(canonicalItems, {
        studyMode,
        questionMode,
        selectedMixTypes,
      });
    }
    return buildSessionExercises(allExercises, {
      studyMode,
      questionMode,
      selectedMixTypes,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    usesCanonical,
    canonicalItems,
    allExercises,
    studyMode,
    questionMode,
    selectedMixTypes,
    sessionSeed,
  ]);

  if (
    !collection ||
    !activeLesson ||
    (!usesCanonical && allExercises.length === 0)
  ) {
    return (
      <div className={c("practicePage")}>
        <div className={c("topBar")}>
          <button
            type="button"
            className={c("backBtn")}
            onClick={() => navigate("/grammar")}
          >
            <ArrowLeft size={16} />
            Quay lại lộ trình
          </button>
        </div>
        <div className={c("emptyCard")}>
          <h1 className={c("title")}>Chưa có câu hỏi luyện tập</h1>
        </div>
      </div>
    );
  }

  const saveCompletion = () => {
    try {
      const lessonKey = subId ? `${stt}:${subId}` : stt;
      const secSaved = localStorage.getItem(SECTION_STORAGE_KEY);
      const secMap = secSaved ? JSON.parse(secSaved) : {};
      const curList = secMap[lessonKey] || [];
      if (!curList.includes("all")) {
        secMap[lessonKey] = [...curList, "all"];
        localStorage.setItem(SECTION_STORAGE_KEY, JSON.stringify(secMap));
      }

      if (lessons.length > 1 && subId) {
        const subSaved = localStorage.getItem(SUB_STORAGE_KEY);
        const subs = subSaved ? JSON.parse(subSaved) : [];
        const subKey = `${collection.stt}:${subId}`;
        const nextSubs = subs.includes(subKey) ? subs : [...subs, subKey];
        localStorage.setItem(SUB_STORAGE_KEY, JSON.stringify(nextSubs));

        const allDone = lessons.every((sc) =>
          nextSubs.includes(`${collection.stt}:${sc.id}`)
        );
        if (!allDone) return;
      }

      const doneSaved = localStorage.getItem(STORAGE_KEY);
      const doneList = doneSaved ? JSON.parse(doneSaved) : [];
      if (!doneList.includes(stt)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...doneList, stt]));
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleMixType = (typeId) => {
    setSelectedMixTypes((prev) => {
      const exists = prev.includes(typeId);
      if (exists) {
        if (prev.length <= minMixTypes) return prev;
        return prev.filter((t) => t !== typeId);
      }
      return [...prev, typeId];
    });
    resetProgress();
  };

  const handleSwitchStudyMode = (nextMode) => {
    if (nextMode === studyMode) return;
    setStudyMode(nextMode);
    setShowFilterPanel(false);
    resetProgress();
  };

  const handleSwitchQuestionMode = (nextQMode) => {
    if (nextQMode === questionMode) return;
    setQuestionMode(nextQMode);
    if (nextQMode !== "mixed") setShowFilterPanel(false);
    resetProgress();
  };

  const handleNext = () => {
    if (qIdx < activeExercises.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      saveCompletion();
      setFinished(true);
    }
  };

  const handleSubmitTest = () => {
    saveCompletion();
    setFinished(true);
  };

  const currentExercise = activeExercises[qIdx];
  const answeredCount = activeExercises.filter((_, idx) =>
    Boolean(answersMap[idx])
  ).length;
  const correctCount = activeExercises.filter(
    (_, idx) => answersMap[idx]?.ok
  ).length;

  const displayStt =
    lessons.length > 1 ? `${collection.stt}.${activeLesson.order}` : collection.stt;

  const progressPct = activeExercises.length
    ? Math.round(
        ((finished
          ? activeExercises.length
          : studyMode === "test"
          ? answeredCount
          : qIdx + 1) /
          activeExercises.length) *
          100
      )
    : 0;

  const canCustomizeMix =
    availableSingleTypes.length >= 2 &&
    (studyMode === "test" || questionMode === "mixed");

  return (
    <div className={c("practicePage")}>
      {/* 1. Compact Top Bar */}
      <header className={c("topBar")}>
        <div className={c("topLeft")}>
          <button
            type="button"
            className={c("backBtn")}
            onClick={() => navigate(backUrl)}
            title="Quay lại lý thuyết"
          >
            <ArrowLeft size={16} />
            <span>Quay lại</span>
          </button>
          <div className={c("lessonMeta")}>
            <span className={c("lessonStt")}>#{displayStt}</span>
            <h1 className={c("lessonTitle")}>{activeLesson.vi}</h1>
          </div>
        </div>

        <div className={c("studySwitch")} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={studyMode === "practice"}
            className={c("studySwitchBtn", {
              studySwitchActive: studyMode === "practice",
            })}
            onClick={() => handleSwitchStudyMode("practice")}
          >
            <Sparkles size={14} />
            Luyện tập
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studyMode === "test"}
            className={c("studySwitchBtn", {
              studySwitchActive: studyMode === "test",
            })}
            onClick={() => handleSwitchStudyMode("test")}
          >
            <ClipboardCheck size={14} />
            Kiểm tra
          </button>
        </div>
      </header>

      {/* 2. Single Clean Toolbar (Modes + Optional Customize Toggle) */}
      <div className={c("toolbar")}>
        {studyMode === "practice" ? (
          <div className={c("modePills")}>
            {availableModes.map((m) => {
              const count =
                m.id === "mixed"
                  ? activeExercises.length
                  : usesCanonical
                  ? canonicalItems.filter((item) => canBuildType(item, m.id))
                      .length
                  : allExercises.filter((ex) => ex.type === m.id).length;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={c("modePill", {
                    modePillActive: questionMode === m.id,
                  })}
                  onClick={() => handleSwitchQuestionMode(m.id)}
                >
                  <span>{m.label}</span>
                  <span className={c("modeCount")}>{count}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className={c("testInfoText")}>
            Bài kiểm tra tổng hợp • <strong>{activeExercises.length}</strong> câu
            (chấm điểm khi nộp bài)
          </div>
        )}

        {canCustomizeMix && (
          <button
            type="button"
            className={c("customizeBtn", {
              customizeBtnActive: showFilterPanel,
            })}
            onClick={() => setShowFilterPanel((v) => !v)}
          >
            <SlidersHorizontal size={13} />
            <span>
              Tùy chỉnh ({selectedMixTypes.length}/{availableSingleTypes.length})
            </span>
          </button>
        )}
      </div>

      {/* Collapsible Filter Drawer */}
      {canCustomizeMix && showFilterPanel && (
        <div className={c("filterDrawer")}>
          <span className={c("filterDrawerLabel")}>
            Chọn dạng câu hỏi {minMixTypes >= 3 ? "(tối thiểu 3)" : ""}:
          </span>
          <div className={c("filterChips")}>
            {availableSingleTypes.map((typeId) => {
              const active = selectedMixTypes.includes(typeId);
              const locked = active && selectedMixTypes.length <= minMixTypes;
              return (
                <button
                  key={typeId}
                  type="button"
                  disabled={locked}
                  title={
                    locked
                      ? `Cần giữ ít nhất ${minMixTypes} dạng câu hỏi`
                      : undefined
                  }
                  className={c("filterChip", {
                    filterChipActive: active,
                    filterChipLocked: locked,
                  })}
                  onClick={() => handleToggleMixType(typeId)}
                >
                  {active && <Check size={12} />}
                  {TYPE_LABEL[typeId]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Main Focus Card */}
      {finished ? (
        <section className={c("summaryCard")}>
          <div className={c("summaryIcon")}>
            <Award size={28} />
          </div>
          <h2 className={c("summaryTitle")}>
            {studyMode === "test"
              ? "Kết quả bài kiểm tra"
              : "Hoàn thành bài luyện tập!"}
          </h2>
          <p className={c("summaryScore")}>
            Đúng <strong>{correctCount}</strong> / {activeExercises.length} câu (
            {Math.round((correctCount / activeExercises.length) * 100)}%)
          </p>

          <div className={c("reviewList")}>
            {activeExercises.map((ex, idx) => {
              const rec = answersMap[idx];
              const ok = Boolean(rec?.ok);
              return (
                <div
                  key={`${ex.type}-${idx}`}
                  className={c("reviewItem", {
                    reviewItemOk: ok,
                    reviewItemErr: !ok,
                  })}
                >
                  <div className={c("reviewHead")}>
                    <span className={c("reviewBadge")}>
                      Câu {idx + 1} · {TYPE_LABEL[ex.type]}
                    </span>
                    <span className={c("reviewStatus")}>
                      {ok ? (
                        <>
                          <CheckCircle2 size={14} /> Đúng
                        </>
                      ) : (
                        <>
                          <XCircle size={14} /> Chưa đúng
                        </>
                      )}
                    </span>
                  </div>
                  <p className={c("reviewPrompt")}>{ex.prompt}</p>
                  <p className={c("reviewExplain")}>{ex.explanation}</p>
                </div>
              );
            })}
          </div>

          <div className={c("summaryActions")}>
            <button
              type="button"
              className={c("btnSecondary")}
              onClick={resetProgress}
            >
              <RotateCcw size={14} />
              Làm lại
            </button>
            <button
              type="button"
              className={c("btnPrimary")}
              onClick={() => navigate(backUrl)}
            >
              Quay lại bài học
            </button>
          </div>
        </section>
      ) : (
        <section className={c("focusCard")}>
          {/* Sleek top progress bar */}
          <div className={c("progressTrack")}>
            <div
              className={c("progressFill")}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className={c("focusBody")}>
            <div className={c("focusMetaRow")}>
              <span className={c("stepCounter")}>
                {studyMode === "test"
                  ? `Câu ${qIdx + 1} / ${activeExercises.length} · Đã làm ${answeredCount}`
                  : `Câu ${qIdx + 1} / ${activeExercises.length}`}
              </span>

              {studyMode === "test" && (
                <div className={c("questionNavStrip")}>
                  {activeExercises.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setQIdx(idx)}
                      className={c("qDot", {
                        qDotCurrent: idx === qIdx,
                        qDotAnswered: Boolean(answersMap[idx]),
                      })}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ExerciseRunner
              exercise={currentExercise}
              mode={studyMode}
              savedAnswer={answersMap[qIdx] || null}
              isSubmitted={finished}
              onAnswered={(record) => {
                setAnswersMap((prev) => ({ ...prev, [qIdx]: record }));
              }}
              onSaveAnswer={(record) => {
                setAnswersMap((prev) => {
                  const next = { ...prev };
                  if (record === null) delete next[qIdx];
                  else next[qIdx] = record;
                  return next;
                });
              }}
              onNext={handleNext}
              nextLabel={
                qIdx === activeExercises.length - 1
                  ? "Xem kết quả"
                  : "Câu tiếp theo"
              }
            />

            {studyMode === "test" && (
              <div className={c("testFooter")}>
                <button
                  type="button"
                  className={c("btnSecondary")}
                  disabled={qIdx === 0}
                  onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                >
                  ← Câu trước
                </button>

                <div className={c("testFooterRight")}>
                  {qIdx < activeExercises.length - 1 && (
                    <button
                      type="button"
                      className={c("btnSecondary")}
                      onClick={() =>
                        setQIdx((i) =>
                          Math.min(activeExercises.length - 1, i + 1)
                        )
                      }
                    >
                      Câu tiếp →
                    </button>
                  )}
                  <button
                    type="button"
                    className={c("btnPrimary")}
                    onClick={handleSubmitTest}
                  >
                    Nộp bài ({answeredCount}/{activeExercises.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default GrammarPractice;
