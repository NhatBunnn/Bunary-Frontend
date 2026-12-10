import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Award, RotateCcw } from "lucide-react";
import styles from "./GrammarPractice.module.css";
import { bindClass } from "@/utils/classnames";
import { getCollectionByStt } from "../../data/grammarStore";
import ExerciseRunner from "../../components/ExerciseRunner/ExerciseRunner";

const c = bindClass(styles);
const STORAGE_KEY = "bunary_grammar_completed_v1";
const SUB_STORAGE_KEY = "bunary_grammar_sub_completed_v1";
const SECTION_STORAGE_KEY = "bunary_grammar_sections_v1";

function GrammarPractice() {
  const { stt, subId } = useParams();
  const navigate = useNavigate();

  const collection = getCollectionByStt(stt);
  const lessons = collection?.lessons || [];
  const activeLesson = !collection
    ? null
    : subId
    ? lessons.find((l) => l.id === subId) || null
    : lessons.length === 1
    ? lessons[0]
    : null;

  const backUrl = subId ? `/grammar/${stt}/${subId}` : `/grammar/${stt}`;

  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setQIdx(0);
    setScore(0);
    setFinished(false);
  }, [stt, subId]);

  const exercises = useMemo(
    () => activeLesson?.exercises || [],
    [activeLesson]
  );

  if (!collection || !activeLesson || exercises.length === 0) {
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
        <div className={c("headerCard")}>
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

  const handleNext = () => {
    if (qIdx < exercises.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      saveCompletion();
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setQIdx(0);
    setScore(0);
    setFinished(false);
  };

  const displayStt =
    lessons.length > 1 ? `${collection.stt}.${activeLesson.order}` : collection.stt;

  const progressPct = exercises.length
    ? Math.round(
        ((finished ? exercises.length : qIdx + 1) / exercises.length) * 100
      )
    : 0;

  return (
    <div className={c("practicePage")}>
      {/* Top Bar */}
      <div className={c("topBar")}>
        <button
          type="button"
          className={c("backBtn")}
          onClick={() => navigate(backUrl)}
        >
          <ArrowLeft size={16} />
          Quay lại lý thuyết
        </button>
        <span className={c("lessonBadge")}>
          #{displayStt} • {activeLesson.vi}
        </span>
      </div>

      {/* Header */}
      <section className={c("headerCard")}>
        <h1 className={c("title")}>Luyện tập: {activeLesson.vi}</h1>

        <div className={c("progressRow")}>
          <div className={c("progressTrack")}>
            <div
              className={c("progressFill")}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className={c("progressText")}>
            {finished
              ? `${exercises.length} / ${exercises.length}`
              : `Câu ${qIdx + 1} / ${exercises.length}`}
          </span>
        </div>
      </section>

      {/* Question or Summary */}
      {finished ? (
        <section className={c("summaryCard")}>
          <div className={c("summaryIcon")}>
            <Award size={26} />
          </div>
          <h2 className={c("summaryTitle")}>Hoàn thành bài luyện tập!</h2>
          <p className={c("summaryScore")}>
            Kết quả: <strong>{score}</strong> / {exercises.length} câu đúng (
            {Math.round((score / exercises.length) * 100)}%)
          </p>
          <div className={c("summaryActions")}>
            <button
              type="button"
              className={c("btnSecondary")}
              onClick={handleRetry}
            >
              <RotateCcw
                size={14}
                style={{ marginRight: 6, display: "inline" }}
              />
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
        <section className={c("questionCard")}>
          <ExerciseRunner
            exercise={exercises[qIdx]}
            onAnswered={(ok) => {
              if (ok) setScore((s) => s + 1);
            }}
            onNext={handleNext}
            nextLabel={
              qIdx === exercises.length - 1 ? "Xem kết quả" : "Câu tiếp theo"
            }
          />
        </section>
      )}
    </div>
  );
}

export default GrammarPractice;
