import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Settings2,
  Sparkles,
  XCircle,
} from "lucide-react";
import ExerciseRunner from "@/features/grammar/components/ExerciseRunner/ExerciseRunner";
import StudySetupModal, {
  loadSavedGrammarSetup,
} from "@/features/grammar/components/StudySetupModal/StudySetupModal";
import styles from "@/features/grammar/pages/GrammarPractice/GrammarPractice.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

const TYPE_LABEL = {
  mcq: "Trắc nghiệm",
  error: "Sửa lỗi",
  fill: "Điền từ",
  order: "Sắp xếp câu",
};

function PracticeSession({
  sessionId,
  studyMode = "practice", // "practice" | "test"
  title,
  badgeText,
  backLabel = "Quay lại",
  onBack,
  availableTypes = [],
  setupStorageKey,
  initialSetup,
  buildExercises,
  hasData = true,
  emptyTitle = "Chưa có câu hỏi luyện tập",
  passThresholdPct = 80,
  passedHint = "Bạn đã đạt chuẩn bài kiểm tra.",
  failedHint = "Cần đạt tối thiểu 80% để đạt chuẩn.",
  extraHeaderAction = null,
  extraModals = null,
  onCompleteTest,
}) {
  const [setupConfig, setSetupConfig] = useState(() => ({
    orderMode: initialSetup?.orderMode || "mixed",
    mixTypes: initialSetup?.mixTypes || [],
    singleType: initialSetup?.singleType || "mcq",
    requeueWrong: initialSetup?.requeueWrong ?? true,
  }));

  const [showSetupModal, setShowSetupModal] = useState(false);
  const [sessionSeed, setSessionSeed] = useState(0);

  // Practice queue state (Approach A: max 1 retry per question, 2-3 ahead)
  const [practiceQueue, setPracticeQueue] = useState([]);
  const [originalTotal, setOriginalTotal] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState(null);
  const [outcomes, setOutcomes] = useState({});

  // Test state
  const [answersMap, setAnswersMap] = useState({});
  const [finished, setFinished] = useState(false);

  // Sync setupConfig when lesson/wordset or mode changes
  useEffect(() => {
    const incoming = initialSetup || loadSavedGrammarSetup(setupStorageKey);
    const defaultMix = availableTypes.slice(0, 3);
    const validIncomingMix = Array.isArray(incoming?.mixTypes)
      ? incoming.mixTypes.filter((t) => availableTypes.includes(t))
      : [];

    setSetupConfig({
      orderMode:
        studyMode === "test"
          ? "mixed"
          : incoming?.orderMode === "single" && availableTypes.length >= 2
          ? "single"
          : availableTypes.length < 2
          ? "single"
          : "mixed",
      mixTypes:
        validIncomingMix.length > 0
          ? validIncomingMix.slice(0, 3)
          : defaultMix,
      singleType: availableTypes.includes(incoming?.singleType)
        ? incoming.singleType
        : availableTypes[0] || "mcq",
      requeueWrong:
        studyMode === "test" ? false : incoming?.requeueWrong ?? true,
    });
    setSessionSeed((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, studyMode, availableTypes]);

  const baseSessionExercises = useMemo(() => {
    if (!hasData) return [];
    const questionMode =
      studyMode === "practice" && setupConfig.orderMode === "single"
        ? setupConfig.singleType
        : "mixed";
    const selectedMixTypes = (
      setupConfig.mixTypes?.length ? setupConfig.mixTypes : availableTypes
    ).slice(0, 3);

    const list =
      buildExercises?.({
        studyMode,
        questionMode,
        selectedMixTypes,
      }) || [];

    return list.map((ex, idx) => ({
      ...ex,
      sessionKey: ex.canonicalId || ex.id || `q_${idx}`,
      isRetry: false,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasData, studyMode, setupConfig, availableTypes, sessionSeed, buildExercises]);

  useEffect(() => {
    setPracticeQueue(baseSessionExercises);
    setOriginalTotal(baseSessionExercises.length);
    setQIdx(0);
    setCurrentAnswer(null);
    setOutcomes({});
    setAnswersMap({});
    setFinished(false);
  }, [baseSessionExercises]);

  const resetProgress = () => {
    setSessionSeed((s) => s + 1);
  };

  if (!hasData || baseSessionExercises.length === 0) {
    return (
      <div className={c("practicePage")}>
        <div className={c("topBar")}>
          <button type="button" className={c("backBtn")} onClick={onBack}>
            <ArrowLeft size={16} />
            {backLabel}
          </button>
        </div>
        <div className={c("emptyCard")}>
          <h1 className={c("title")}>{emptyTitle}</h1>
        </div>
      </div>
    );
  }

  const handlePracticeSubmit = (record, isSkip = false) => {
    if (currentAnswer) return;
    const q = practiceQueue[qIdx];
    if (!q) return;

    const ok = isSkip ? false : Boolean(record?.ok);
    const shouldRequeue =
      !ok && !isSkip && !q.isRetry && setupConfig.requeueWrong;

    setCurrentAnswer({
      ...record,
      ok,
      skipped: isSkip,
      requeued: shouldRequeue,
    });

    setOutcomes((prev) => {
      const existing = prev[q.sessionKey];
      if (!existing) {
        return {
          ...prev,
          [q.sessionKey]: {
            exercise: q,
            firstOk: ok,
            retryOk: null,
            skipped: isSkip,
          },
        };
      }
      return {
        ...prev,
        [q.sessionKey]: {
          ...existing,
          retryOk: ok,
          skipped: isSkip ? true : existing.skipped,
        },
      };
    });

    if (shouldRequeue) {
      setPracticeQueue((prev) => {
        const copy = [...prev];
        const retryCopy = { ...q, isRetry: true };
        const insertAt = Math.min(qIdx + 3, copy.length);
        copy.splice(insertAt, 0, retryCopy);
        return copy;
      });
    }
  };

  const handlePracticeNext = () => {
    if (qIdx < practiceQueue.length - 1) {
      setQIdx((i) => i + 1);
      setCurrentAnswer(null);
    } else {
      setFinished(true);
    }
  };

  const handleSubmitTest = () => {
    const correct = practiceQueue.filter((_, idx) => answersMap[idx]?.ok).length;
    const total = practiceQueue.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const passed = pct >= passThresholdPct;
    onCompleteTest?.({
      correct,
      total,
      pct,
      passed,
      exercises: practiceQueue,
      answersMap,
    });
    setFinished(true);
  };

  const currentExercise = practiceQueue[qIdx];
  const answeredCount = practiceQueue.filter((_, idx) =>
    Boolean(answersMap[idx])
  ).length;
  const testCorrectCount = practiceQueue.filter(
    (_, idx) => answersMap[idx]?.ok
  ).length;

  const doneUniqueCount = Object.keys(outcomes).length;
  const firstCorrectCount = Object.values(outcomes).filter(
    (o) => o.firstOk
  ).length;

  const progressPct =
    studyMode === "test"
      ? practiceQueue.length
        ? Math.round(
            ((finished ? practiceQueue.length : answeredCount) /
              practiceQueue.length) *
              100
          )
        : 0
      : originalTotal
      ? Math.round(
          ((finished ? originalTotal : doneUniqueCount) / originalTotal) * 100
        )
      : 0;

  const activeMixCount = Math.min(
    3,
    setupConfig.mixTypes?.length || availableTypes.length
  );

  return (
    <div className={c("practicePage")}>
      {/* 1. Compact Top Bar */}
      <header className={c("topBar")}>
        <div className={c("topLeft")}>
          <button type="button" className={c("backBtn")} onClick={onBack}>
            <ArrowLeft size={16} />
            <span>{backLabel}</span>
          </button>
          <div className={c("lessonMeta")}>
            {badgeText && <span className={c("lessonStt")}>{badgeText}</span>}
            <h1 className={c("lessonTitle")}>{title}</h1>
          </div>
        </div>

        <div className={c("topRight")}>
          <span className={c("modeBadge")}>
            {studyMode === "test" ? (
              <>
                <ClipboardCheck size={13} /> Kiểm tra
              </>
            ) : (
              <>
                <Sparkles size={13} /> Luyện tập
              </>
            )}
          </span>
          <button
            type="button"
            className={c("iconActionBtn")}
            onClick={() => setShowSetupModal(true)}
            title="Cài đặt cách học"
          >
            <Settings2 size={15} />
          </button>
          {extraHeaderAction}
        </div>
      </header>

      {/* 2. Subtle Config Strip */}
      <div className={c("configStrip")}>
        <div className={c("configTags")}>
          {studyMode === "test" ? (
            <span className={c("miniTag")}>
              {activeMixCount}/3 dạng · {originalTotal} câu · Đạt ≥{" "}
              {passThresholdPct}%
            </span>
          ) : (
            <>
              <span className={c("miniTag")}>
                {setupConfig.orderMode === "single"
                  ? `Chỉ ${TYPE_LABEL[setupConfig.singleType]}`
                  : `Hỗn hợp (${activeMixCount}/3 dạng)`}
              </span>
              <span className={c("miniTag")}>{originalTotal} câu</span>
              {setupConfig.requeueWrong && (
                <span className={c("miniTag")}>
                  🔁 Lặp câu sai (tối đa 1 lần)
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* 3. Main Focus Card / Summary */}
      {finished ? (
        <section className={c("summaryCard")}>
          <div className={c("summaryIcon")}>
            <Award size={28} />
          </div>

          {studyMode === "test" ? (
            (() => {
              const pct = practiceQueue.length
                ? Math.round((testCorrectCount / practiceQueue.length) * 100)
                : 0;
              const passed = pct >= passThresholdPct;
              return (
                <>
                  <h2 className={c("summaryTitle")}>
                    {passed ? "Đạt chuẩn bài kiểm tra!" : "Cần ôn tập thêm"}
                  </h2>
                  <p className={c("summaryScore")}>
                    Đúng <strong>{testCorrectCount}</strong> /{" "}
                    {practiceQueue.length} câu ({pct}%) —{" "}
                    {passed ? passedHint : failedHint}
                  </p>
                  <div className={c("reviewList")}>
                    {practiceQueue.map((ex, idx) => {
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
                          <p className={c("reviewPrompt")}>
                            {ex.correctSentence || ex.prompt}
                          </p>
                          <p className={c("reviewExplain")}>{ex.explanation}</p>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()
          ) : (
            (() => {
              const list = Object.values(outcomes);
              const pct = list.length
                ? Math.round((firstCorrectCount / list.length) * 100)
                : 0;
              return (
                <>
                  <h2 className={c("summaryTitle")}>
                    Hoàn thành phiên luyện tập!
                  </h2>
                  <p className={c("summaryScore")}>
                    Đúng ngay lần đầu: <strong>{firstCorrectCount}</strong> /{" "}
                    {list.length} câu ({pct}%)
                  </p>
                  <div className={c("reviewList")}>
                    {list.map((o, idx) => {
                      const okFirst = o.firstOk;
                      const fixed = !o.firstOk && o.retryOk;
                      return (
                        <div
                          key={`${o.exercise.sessionKey}-${idx}`}
                          className={c("reviewItem", {
                            reviewItemOk: okFirst,
                            reviewItemFixed: fixed,
                            reviewItemErr: !okFirst && !fixed,
                          })}
                        >
                          <div className={c("reviewHead")}>
                            <span className={c("reviewBadge")}>
                              Câu {idx + 1} · {TYPE_LABEL[o.exercise.type]}
                            </span>
                            <span className={c("reviewStatus")}>
                              {okFirst ? (
                                <>
                                  <CheckCircle2 size={14} /> Đúng lần đầu
                                </>
                              ) : fixed ? (
                                <>🔁 Đã sửa đúng khi làm lại</>
                              ) : (
                                <>
                                  <XCircle size={14} /> Cần chú ý thêm
                                </>
                              )}
                            </span>
                          </div>
                          <p className={c("reviewPrompt")}>
                            {o.exercise.correctSentence || o.exercise.prompt}
                          </p>
                          <p className={c("reviewExplain")}>
                            {o.exercise.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()
          )}

          <div className={c("summaryActions")}>
            <button
              type="button"
              className={c("btnSecondary")}
              onClick={resetProgress}
            >
              <RotateCcw size={14} />
              Làm lại
            </button>
            <button type="button" className={c("btnPrimary")} onClick={onBack}>
              Quay lại
            </button>
          </div>
        </section>
      ) : (
        <section className={c("focusCard")}>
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
                  ? `Câu ${qIdx + 1} / ${practiceQueue.length} · Đã làm ${answeredCount}`
                  : `Tiến độ: ${doneUniqueCount} / ${originalTotal} câu`}
              </span>

              {studyMode === "test" && (
                <div className={c("questionNavStrip")}>
                  {practiceQueue.map((_, idx) => (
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
              savedAnswer={
                studyMode === "test"
                  ? answersMap[qIdx] || null
                  : currentAnswer
              }
              isSubmitted={finished}
              onAnswered={(record) => handlePracticeSubmit(record, false)}
              onSkip={() => handlePracticeSubmit({}, true)}
              onSaveAnswer={(record) => {
                setAnswersMap((prev) => {
                  const next = { ...prev };
                  if (record === null) delete next[qIdx];
                  else next[qIdx] = record;
                  return next;
                });
              }}
              onNext={handlePracticeNext}
              nextLabel={
                qIdx === practiceQueue.length - 1
                  ? "Xem kết quả"
                  : "Tiếp tục"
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
                  {qIdx < practiceQueue.length - 1 && (
                    <button
                      type="button"
                      className={c("btnSecondary")}
                      onClick={() =>
                        setQIdx((i) =>
                          Math.min(practiceQueue.length - 1, i + 1)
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
                    Nộp bài ({answeredCount}/{practiceQueue.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <StudySetupModal
        open={showSetupModal}
        studyMode={studyMode}
        lessonTitle={badgeText ? `${badgeText} · ${title}` : title}
        storageKey={setupStorageKey}
        availableTypes={availableTypes}
        initialConfig={setupConfig}
        onClose={() => setShowSetupModal(false)}
        onStart={(nextConfig) => {
          setShowSetupModal(false);
          setSetupConfig(nextConfig);
          setSessionSeed((s) => s + 1);
        }}
      />

      {extraModals}
    </div>
  );
}

export default PracticeSession;
