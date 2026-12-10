import { useEffect, useState } from "react";
import styles from "./ExerciseRunner.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

const TYPE_LABELS = {
  mcq: "Trắc nghiệm",
  fill: "Điền từ",
  order: "Ghép câu",
  error: "Tìm lỗi sai",
};

function ExerciseRunner({ exercise, onAnswered, onNext, nextLabel }) {
  const [answered, setAnswered] = useState(null);
  const [fillVal, setFillVal] = useState("");
  const [selectedWords, setSelectedWords] = useState([]);

  useEffect(() => {
    setAnswered(null);
    setFillVal("");
    setSelectedWords([]);
  }, [exercise]);

  const submitResult = (ok, chosenIdx = null) => {
    if (answered !== null) return;
    setAnswered({ ok, chosenIdx });
    onAnswered?.(ok);
  };

  const handleCheckFill = () => {
    const clean = fillVal.trim().toLowerCase();
    if (!clean) return;
    const isOk = exercise.answers.some((a) => a.toLowerCase() === clean);
    submitResult(isOk);
  };

  const handleToggleWord = (word, idx) => {
    if (answered !== null) return;
    setSelectedWords((prev) => {
      const exists = prev.some((w) => w.idx === idx);
      return exists ? prev.filter((w) => w.idx !== idx) : [...prev, { idx, word }];
    });
  };

  const handleCheckOrder = () => {
    if (!selectedWords.length) return;
    const built = selectedWords.map((w) => w.word).join(" ").trim();
    submitResult(built === exercise.correctSentence);
  };

  return (
    <>
      <div className={c("quizPrompt")}>
        <div className={c("typeTagRow")}>
          <span className={c("typeTag")}>
            {TYPE_LABELS[exercise.type] || "Bài tập"}
          </span>
        </div>
        {exercise.prompt}
      </div>

      {exercise.type === "mcq" && (
        <div className={c("optionsGrid")}>
          {exercise.options.map((opt, idx) => {
            const isCorrect = idx === exercise.answer;
            const isChosenWrong =
              answered !== null && answered.chosenIdx === idx && !isCorrect;
            return (
              <button
                key={opt}
                type="button"
                disabled={answered !== null}
                onClick={() => submitResult(isCorrect, idx)}
                className={c("optionBtn", {
                  optionCorrect: answered !== null && isCorrect,
                  optionWrong: isChosenWrong,
                })}
              >
                {String.fromCharCode(65 + idx)}. {opt}
              </button>
            );
          })}
        </div>
      )}

      {exercise.type === "fill" && (
        <div className={c("fillWrap")}>
          <div className={c("fillBox")}>
            {exercise.prefix}
            <input
              type="text"
              value={fillVal}
              disabled={answered !== null}
              onChange={(e) => setFillVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCheckFill();
              }}
              placeholder="Nhập đáp án..."
              className={c("fillInput")}
            />
            {exercise.suffix}
          </div>
          {answered === null && (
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
                  disabled={answered !== null}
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
                  disabled={answered !== null || used}
                  onClick={() => handleToggleWord(word, idx)}
                  className={c("wordChip", { wordChipUsed: used })}
                >
                  {word}
                </button>
              );
            })}
          </div>
          {answered === null && (
            <button
              type="button"
              className={c("checkBtn")}
              onClick={handleCheckOrder}
              disabled={selectedWords.length === 0}
            >
              Kiểm tra câu
            </button>
          )}
        </div>
      )}

      {exercise.type === "error" && (
        <div className={c("errorSegmentsBox")}>
          {exercise.segments.map((seg, idx) => {
            const isWrongChosen =
              answered !== null && answered.chosenIdx === idx && !seg.wrong;
            return (
              <button
                key={`${seg.text}-${idx}`}
                type="button"
                disabled={answered !== null}
                onClick={() => submitResult(seg.wrong, idx)}
                className={c("errorSegBtn", {
                  errorSegCorrect: answered !== null && seg.wrong,
                  errorSegWrong: isWrongChosen,
                })}
              >
                {seg.text}
              </button>
            );
          })}
        </div>
      )}

      {answered !== null && (
        <div
          className={c("feedbackBox", {
            feedbackOk: answered.ok,
            feedbackErr: !answered.ok,
          })}
        >
          <div>
            <strong>{answered.ok ? "Chính xác." : "Chưa đúng."}</strong>{" "}
            {exercise.explanation}
            {exercise.type === "fill" && !answered.ok && (
              <span> (Đáp án đúng: {exercise.answers[0]})</span>
            )}
            {exercise.type === "order" && !answered.ok && (
              <span> (Câu đúng: &ldquo;{exercise.correctSentence}&rdquo;)</span>
            )}
            {exercise.type === "error" && (
              <span> (Sửa thành: &ldquo;{exercise.correction}&rdquo;)</span>
            )}
          </div>
          <button type="button" className={c("nextQBtn")} onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      )}
    </>
  );
}

export default ExerciseRunner;
