import { useEffect, useState } from "react";
import { RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import styles from "./ExerciseRunner.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

const TYPE_LABELS = {
  mcq: "Trắc nghiệm",
  fill: "Điền từ",
  order: "Sắp xếp câu",
  error: "Sửa lỗi",
};

const normalizeText = (str) =>
  (str || "")
    .trim()
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\bdoesn't\b/g, "does not")
    .replace(/\bdon't\b/g, "do not")
    .replace(/\bisn't\b/g, "is not")
    .replace(/\baren't\b/g, "are not")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/\bcan not\b/g, "cannot")
    .replace(/\bwon't\b/g, "will not")
    .replace(/\bi'm\b/g, "i am")
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ");

export function evaluateAnswer(exercise, payload) {
  if (!exercise || !payload) return false;
  if (exercise.type === "mcq") {
    return payload.chosenIdx === exercise.answer;
  }
  if (exercise.type === "fill") {
    const clean = normalizeText(payload.text);
    if (!clean) return false;
    return exercise.answers.some((a) => normalizeText(a) === clean);
  }
  if (exercise.type === "order") {
    const built = (payload.words || []).map((w) => w.word).join(" ");
    return normalizeText(built) === normalizeText(exercise.correctSentence);
  }
  if (exercise.type === "error") {
    const seg = exercise.segments?.[payload.chosenIdx];
    if (!seg?.wrong) return false;
    const validFixes = exercise.acceptedAnswers?.length
      ? exercise.acceptedAnswers
      : exercise.correction
      ? [exercise.correction]
      : [];
    if (validFixes.length > 0) {
      const clean = normalizeText(payload.fixText);
      return validFixes.some((a) => normalizeText(a) === clean);
    }
    return true;
  }
  return false;
}

function ExerciseRunner({
  exercise,
  mode = "practice", // "practice" | "test"
  savedAnswer = null,
  isSubmitted = false,
  onAnswered,
  onSaveAnswer,
  onSkip,
  onNext,
  nextLabel,
}) {
  const isTest = mode === "test";
  const showResult = isTest ? isSubmitted : savedAnswer !== null;

  const [fillVal, setFillVal] = useState("");
  const [selectedWords, setSelectedWords] = useState([]);
  const [pickedErrorIdx, setPickedErrorIdx] = useState(null);
  const [errorFixInput, setErrorFixInput] = useState("");
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
    if (exercise?.type === "fill") {
      setFillVal(savedAnswer?.text || "");
    } else {
      setFillVal("");
    }
    if (exercise?.type === "order") {
      setSelectedWords(savedAnswer?.words || []);
    } else {
      setSelectedWords([]);
    }
    if (exercise?.type === "error") {
      setPickedErrorIdx(savedAnswer?.chosenIdx ?? null);
      setErrorFixInput(savedAnswer?.fixText || "");
    } else {
      setPickedErrorIdx(null);
      setErrorFixInput("");
    }
  }, [exercise, savedAnswer]);

  if (!exercise) return null;

  const commitAnswer = (payload) => {
    if (!isTest && savedAnswer !== null) return;
    if (isTest && isSubmitted) return;

    const ok = evaluateAnswer(exercise, payload);
    const record = { ...payload, ok };

    if (isTest) {
      onSaveAnswer?.(record);
    } else {
      onAnswered?.(record);
    }
  };

  const handleCheckFill = () => {
    if (!fillVal.trim()) return;
    commitAnswer({ text: fillVal });
  };

  const handleToggleWord = (word, idx) => {
    if (showResult) return;
    setSelectedWords((prev) => {
      const exists = prev.some((w) => w.idx === idx);
      const next = exists
        ? prev.filter((w) => w.idx !== idx)
        : [...prev, { idx, word }];
      if (isTest) {
        if (next.length === exercise.words.length) {
          onSaveAnswer?.({
            words: next,
            ok: evaluateAnswer(exercise, { words: next }),
          });
        } else {
          onSaveAnswer?.(null);
        }
      }
      return next;
    });
  };

  const handleResetOrder = () => {
    if (showResult) return;
    setSelectedWords([]);
    if (isTest) {
      onSaveAnswer?.(null);
    }
  };

  const handleCheckOrder = () => {
    if (!selectedWords.length) return;
    commitAnswer({ words: selectedWords });
  };

  return (
    <div className={c("runnerWrap")}>
      <div className={c("quizPrompt")}>
        <div className={c("typeTagRow")}>
          <div className={c("tagGroup")}>
            <span className={c("typeTag")}>
              {TYPE_LABELS[exercise.type] || "Bài tập"}
            </span>
            {exercise.isRetry && (
              <span className={c("retryBadge")}>🔁 Làm lại câu từng sai</span>
            )}
          </div>
          {isTest && !isSubmitted && savedAnswer && (
            <span className={c("savedBadge")}>Đã lưu</span>
          )}
        </div>
        <div className={c("promptText")}>{exercise.prompt}</div>
      </div>

      {!isTest && !showResult && showHint && exercise.hint && (
        <div className={c("hintBox")}>
          💡 <strong>Gợi ý:</strong> {exercise.hint}
        </div>
      )}

      {exercise.type === "mcq" && (
        <div className={c("optionsGrid")}>
          {exercise.options.map((opt, idx) => {
            const isChosen = savedAnswer?.chosenIdx === idx;
            const isCorrect = idx === exercise.answer;
            const showCorrect = showResult && isCorrect;
            const showWrong = showResult && isChosen && !isCorrect;
            const showSelected = isTest && !isSubmitted && isChosen;

            return (
              <button
                key={`${opt}-${idx}`}
                type="button"
                disabled={showResult}
                onClick={() => commitAnswer({ chosenIdx: idx })}
                className={c("optionBtn", {
                  optionSelected: showSelected,
                  optionCorrect: showCorrect,
                  optionWrong: showWrong,
                })}
              >
                <span className={c("optionKey")}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className={c("optionLabel")}>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {exercise.type === "fill" && (
        <div className={c("fillWrap")}>
          <div className={c("fillBox")}>
            <span>{exercise.prefix}</span>
            <input
              type="text"
              value={fillVal}
              disabled={showResult}
              onChange={(e) => {
                const val = e.target.value;
                setFillVal(val);
                if (isTest && !isSubmitted) {
                  onSaveAnswer?.(
                    val.trim()
                      ? { text: val, ok: evaluateAnswer(exercise, { text: val }) }
                      : null
                  );
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isTest) handleCheckFill();
              }}
              placeholder="Nhập đáp án..."
              className={c("fillInput", {
                fillInputCorrect: showResult && savedAnswer?.ok,
                fillInputWrong: showResult && !savedAnswer?.ok,
              })}
            />
            {exercise.cue && (
              <span className={c("fillCue")}>({exercise.cue})</span>
            )}
            <span>{exercise.suffix}</span>
          </div>
          {!isTest && !showResult && (
            <button
              type="button"
              className={c("checkBtn")}
              onClick={handleCheckFill}
              disabled={!fillVal.trim()}
            >
              Kiểm tra đáp án
            </button>
          )}
        </div>
      )}

      {exercise.type === "order" && (
        <div className={c("orderWrap")}>
          <div className={c("orderDropZone")}>
            {selectedWords.length === 0 ? (
              <span className={c("orderPlaceholder")}>
                Bấm các từ bên dưới theo đúng thứ tự câu...
              </span>
            ) : (
              selectedWords.map((item) => (
                <button
                  key={item.idx}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleToggleWord(item.word, item.idx)}
                  className={c("selectedChip")}
                >
                  {item.word}
                </button>
              ))
            )}
          </div>
          <div className={c("orderBank")}>
            {exercise.words.map((word, idx) => {
              const used = selectedWords.some((w) => w.idx === idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={showResult || used}
                  onClick={() => handleToggleWord(word, idx)}
                  className={c("wordChip", { wordChipUsed: used })}
                >
                  {word}
                </button>
              );
            })}
          </div>
          {!showResult && (
            <div className={c("orderActions")}>
              {!isTest && (
                <button
                  type="button"
                  className={c("checkBtn")}
                  onClick={handleCheckOrder}
                  disabled={selectedWords.length === 0}
                >
                  Kiểm tra câu
                </button>
              )}
              {selectedWords.length > 0 && (
                <button
                  type="button"
                  className={c("resetOrderBtn")}
                  onClick={handleResetOrder}
                >
                  <RotateCcw size={13} />
                  Làm lại
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {exercise.type === "error" && (
        <div className={c("errorWrap")}>
          <div className={c("errorSegmentsBox")}>
            {exercise.segments.map((seg, idx) => {
              const isPicked = pickedErrorIdx === idx;
              const isChosen = savedAnswer?.chosenIdx === idx;
              const showCorrect = showResult && seg.wrong;
              const showWrong = showResult && isChosen && !seg.wrong;
              const showSelected = !showResult && isPicked;

              return (
                <button
                  key={`${seg.text}-${idx}`}
                  type="button"
                  disabled={showResult}
                  onClick={() => {
                    setPickedErrorIdx(idx);
                    setErrorFixInput("");
                  }}
                  className={c("errorSegBtn", {
                    errorSegSelected: showSelected,
                    errorSegCorrect: showCorrect,
                    errorSegWrong: showWrong,
                  })}
                >
                  {seg.text}
                </button>
              );
            })}
          </div>

          {pickedErrorIdx !== null ? (
            <div className={c("fixPanel")}>
              <div className={c("fixPanelTitle")}>
                Sửa &ldquo;{exercise.segments[pickedErrorIdx]?.text}&rdquo; thành:
              </div>
              <div className={c("fixInputRow")}>
                <input
                  type="text"
                  value={errorFixInput}
                  disabled={showResult}
                  onChange={(e) => {
                    const val = e.target.value;
                    setErrorFixInput(val);
                    if (isTest && !isSubmitted) {
                      const payload = {
                        chosenIdx: pickedErrorIdx,
                        fixText: val,
                      };
                      onSaveAnswer?.(
                        val.trim()
                          ? { ...payload, ok: evaluateAnswer(exercise, payload) }
                          : null
                      );
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isTest && errorFixInput.trim()) {
                      commitAnswer({
                        chosenIdx: pickedErrorIdx,
                        fixText: errorFixInput,
                      });
                    }
                  }}
                  placeholder="Nhập từ sửa đúng..."
                  className={c("fillInput", {
                    fillInputCorrect: showResult && savedAnswer?.ok,
                    fillInputWrong: showResult && !savedAnswer?.ok,
                  })}
                />
                {!isTest && !showResult && (
                  <button
                    type="button"
                    className={c("checkBtn")}
                    disabled={!errorFixInput.trim()}
                    onClick={() =>
                      commitAnswer({
                        chosenIdx: pickedErrorIdx,
                        fixText: errorFixInput,
                      })
                    }
                  >
                    Xác nhận sửa
                  </button>
                )}
              </div>
            </div>
          ) : (
            !showResult && (
              <p className={c("errorStepHint")}>
                Bước 1: Chạm vào từ hoặc cụm từ bị sai trong câu trên.
              </p>
            )
          )}
        </div>
      )}

      {!isTest && !showResult && (
        <div className={c("utilityRow")}>
          <div>
            {exercise.hint && (
              <button
                type="button"
                className={c("ghostBtn")}
                onClick={() => setShowHint((v) => !v)}
              >
                💡 {showHint ? "Ẩn gợi ý" : "Gợi ý"}
              </button>
            )}
          </div>
          {onSkip && (
            <button
              type="button"
              className={c("ghostBtn")}
              onClick={onSkip}
            >
              Bỏ qua &amp; xem đáp án →
            </button>
          )}
        </div>
      )}

      {showResult && (
        <div
          className={c("feedbackBox", {
            feedbackOk: savedAnswer?.ok,
            feedbackErr: !savedAnswer?.ok,
          })}
        >
          <div className={c("feedbackContent")}>
            <div className={c("feedbackTitleRow")}>
              {savedAnswer?.ok ? (
                <CheckCircle2 size={17} />
              ) : (
                <XCircle size={17} />
              )}
              <strong>
                {savedAnswer?.ok
                  ? "Chính xác!"
                  : savedAnswer?.skipped
                  ? "Đã bỏ qua."
                  : "Chưa chính xác."}
              </strong>
            </div>
            <p className={c("feedbackExplain")}>
              {exercise.explanation}
              {exercise.type === "fill" && !savedAnswer?.ok && (
                <span className={c("correctHint")}>
                  {" "}
                  (Đáp án đúng: <strong>{exercise.answers[0]}</strong>)
                </span>
              )}
              {exercise.type === "order" && !savedAnswer?.ok && (
                <span className={c("correctHint")}>
                  {" "}
                  (Câu đúng: &ldquo;{exercise.correctSentence}&rdquo;)
                </span>
              )}
              {exercise.type === "error" && (
                <span className={c("correctHint")}>
                  {" "}
                  (Sửa thành: &ldquo;{exercise.correction}&rdquo;)
                </span>
              )}
            </p>
            {savedAnswer?.requeued && (
              <div className={c("requeueNote")}>
                🔁 Câu này sẽ quay lại sau vài câu nữa để bạn nhớ kỹ hơn.
              </div>
            )}
          </div>
          {!isTest && onNext && (
            <button type="button" className={c("nextQBtn")} onClick={onNext}>
              {nextLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ExerciseRunner;
