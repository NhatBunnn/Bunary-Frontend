import React, { useEffect, useRef } from "react";
import classNames from "classnames/bind";
import styles from "../pages/YtLessonDetail/YtLessonDetail.module.css";

const cx = classNames.bind(styles);

function formatTimestamp(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const SentenceItem = React.memo(function SentenceItem({
  sentence,
  isActive,
  activeWordIdx,
  showTranslation,
  showIpa,
  autoScroll,
  onSelectSentence,
  onSelectWord,
}) {
  const itemRef = useRef(null);

  useEffect(() => {
    if (isActive && autoScroll && itemRef.current) {
      itemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [isActive, autoScroll]);

  return (
    <div
      ref={itemRef}
      className={cx("sentenceItem", { active: isActive })}
      onClick={() => onSelectSentence(sentence)}
    >
      <div className={cx("sentenceTimeCol")}>
        <span className={cx("timeTag", { timeTagActive: isActive })}>
          {formatTimestamp(sentence.start)}
        </span>
      </div>

      <div className={cx("sentenceBodyCol")}>
        <div className={cx("sentenceWords")}>
          {sentence.words.map((wordObj, wIdx) => {
            const isWordActive = isActive && wIdx === activeWordIdx;
            return (
              <span
                key={wIdx}
                className={cx("wordSpan", { wordActive: isWordActive })}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectWord(wordObj.s);
                }}
                title={wordObj.ipa || undefined}
              >
                {wordObj.w}
              </span>
            );
          })}
        </div>

        {showIpa && (
          <div className={cx("sentenceIpa")}>
            {sentence.words.map((w) => w.ipa).filter(Boolean).join(" ")}
          </div>
        )}

        {showTranslation && sentence.translation && (
          <div className={cx("sentenceTranslation")}>
            {sentence.translation}
          </div>
        )}
      </div>
    </div>
  );
});

export default SentenceItem;
