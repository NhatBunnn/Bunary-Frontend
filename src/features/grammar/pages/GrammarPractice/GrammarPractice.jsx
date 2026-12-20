import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { BookOpen, X } from "lucide-react";
import styles from "./GrammarPractice.module.css";
import { bindClass } from "@/utils/classnames";
import { getCollectionByStt } from "../../data/grammarStore";
import { fetchGrammarCollectionDetail } from "../../services/grammarApi";
import {
  buildCanonicalSession,
  getCanonicalAvailableTypes,
} from "../../utils/grammarAdapter";
import { normalizeLessonSections } from "../../utils/grammarBlocks";
import PracticeSession from "@/features/learning/components/PracticeSession/PracticeSession";

const c = bindClass(styles);
const STORAGE_KEY = "bunary_grammar_completed_v1";
const SUB_STORAGE_KEY = "bunary_grammar_sub_completed_v1";
const SECTION_STORAGE_KEY = "bunary_grammar_sections_v1";
const GRAMMAR_SETUP_KEY = "bunary_grammar_setup_v1";

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildLegacySessionExercises(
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

function extractFormulaNotes(lesson) {
  const sections = normalizeLessonSections(lesson);
  const formulas = [];
  const notes = [];
  sections.forEach((sec) => {
    (sec.items || []).forEach((b) => {
      if (b.type === "formula" && b.code) {
        formulas.push({ label: b.label || sec.title, code: b.code });
      } else if (b.type === "note" && (b.html || b.text)) {
        notes.push(b.html || b.text);
      }
    });
  });
  return { formulas, notes };
}

function GrammarPractice() {
  const { stt, subId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const studyMode = searchParams.get("mode") === "test" ? "test" : "practice";

  const [collection, setCollection] = useState(() => getCollectionByStt(stt));
  const [showFormulaModal, setShowFormulaModal] = useState(false);

  useEffect(() => {
    setCollection(getCollectionByStt(stt));
    let active = true;
    fetchGrammarCollectionDetail(stt)
      .then((data) => {
        if (active && data) setCollection(data);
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

  const availableTypes = useMemo(() => {
    const dataAvailable = usesCanonical
      ? getCanonicalAvailableTypes(canonicalItems)
      : ["mcq", "error", "fill", "order"].filter((t) =>
          allExercises.some((ex) => ex.type === t)
        );

    const allowed = activeLesson?.enabledModes;
    if (Array.isArray(allowed) && allowed.length > 0) {
      const filtered = dataAvailable.filter((t) => allowed.includes(t));
      return filtered.length > 0 ? filtered : dataAvailable;
    }
    return dataAvailable;
  }, [usesCanonical, canonicalItems, allExercises, activeLesson]);

  const quickFormula = useMemo(
    () =>
      activeLesson
        ? extractFormulaNotes(activeLesson)
        : { formulas: [], notes: [] },
    [activeLesson]
  );

  const buildExercises = useCallback(
    ({ studyMode: mode, questionMode, selectedMixTypes }) => {
      if (usesCanonical) {
        return buildCanonicalSession(canonicalItems, {
          studyMode: mode,
          questionMode,
          selectedMixTypes,
        });
      }
      return buildLegacySessionExercises(allExercises, {
        studyMode: mode,
        questionMode,
        selectedMixTypes,
      });
    },
    [usesCanonical, canonicalItems, allExercises]
  );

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

  const hasData = Boolean(
    collection &&
      activeLesson &&
      (usesCanonical || allExercises.length > 0)
  );

  const displayStt =
    collection && activeLesson && lessons.length > 1
      ? `${collection.stt}.${activeLesson.order}`
      : collection?.stt || stt;

  const hasFormula =
    quickFormula.formulas.length > 0 || quickFormula.notes.length > 0;

  return (
    <PracticeSession
      sessionId={`${stt}:${subId || ""}`}
      studyMode={studyMode}
      title={activeLesson?.vi || "Ngữ pháp"}
      badgeText={`#${displayStt}`}
      backLabel="Lý thuyết"
      onBack={() => navigate(hasData ? backUrl : "/grammar")}
      availableTypes={availableTypes}
      setupStorageKey={GRAMMAR_SETUP_KEY}
      initialSetup={location.state?.setupConfig || null}
      buildExercises={buildExercises}
      hasData={hasData}
      emptyTitle="Chưa có câu hỏi luyện tập"
      passedHint="Đã ghi nhận hoàn thành bài học."
      failedHint="Cần đạt tối thiểu 80% để hoàn thành."
      onCompleteTest={({ passed }) => {
        if (passed) saveCompletion();
      }}
      extraHeaderAction={
        hasFormula ? (
          <button
            type="button"
            className={c("iconActionBtn")}
            onClick={() => setShowFormulaModal(true)}
            title="Xem nhanh công thức"
          >
            <BookOpen size={15} />
          </button>
        ) : null
      }
      extraModals={
        showFormulaModal && activeLesson ? (
          <div
            className={c("formulaBackdrop")}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowFormulaModal(false);
            }}
          >
            <div className={c("formulaCard")} role="dialog" aria-modal="true">
              <div className={c("formulaHeader")}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  📖 Công thức nhanh: {activeLesson.vi}
                </h3>
                <button
                  type="button"
                  className={c("iconActionBtn")}
                  onClick={() => setShowFormulaModal(false)}
                >
                  <X size={14} /> Đóng
                </button>
              </div>
              {quickFormula.formulas.map((f, i) => (
                <div key={i}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#4b5563",
                      marginBottom: 4,
                    }}
                  >
                    {f.label}
                  </div>
                  <div className={c("formulaBlock")}>{f.code}</div>
                </div>
              ))}
              {quickFormula.notes.map((n, i) => (
                <div
                  key={i}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "#fffbeb",
                    border: "1px solid #fde68a",
                    color: "#92400e",
                    fontSize: 13,
                  }}
                  dangerouslySetInnerHTML={{ __html: n }}
                />
              ))}
            </div>
          </div>
        ) : null
      }
    />
  );
}

export default GrammarPractice;
