import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Sparkles,
  Volume2,
} from "lucide-react";
import styles from "./GrammarDetail.module.css";
import editorStyles from "@/features/admin/pages/GrammarEditorMockup/GrammarEditorMockup.module.css";
import "../../styles/grammarDocument.css";
import { bindClass } from "@/utils/classnames";
import { GRAMMAR_STAGES } from "../../data/grammarStages";
import { getCollectionByStt } from "../../data/grammarStore";
import { fetchGrammarCollectionDetail } from "../../services/grammarApi";
import { normalizeLessonSections } from "../../utils/grammarBlocks";
import { getCanonicalAvailableTypes } from "../../utils/grammarAdapter";
import StudySetupModal from "../../components/StudySetupModal/StudySetupModal";
import { SaveToCollectionButton } from "@/features/collection/components";

const c = bindClass(styles);
const ec = bindClass(editorStyles);
const SUB_STORAGE_KEY = "bunary_grammar_sub_completed_v1";
const SECTION_STORAGE_KEY = "bunary_grammar_sections_v1";

function speakEnglish(text) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

function GrammarBlockRenderer({ block, onSpeak }) {
  if (!block || !block.type) return null;
  switch (block.type) {
    case "heading": {
      const Tag =
        block.level === 1 ? "h1" : block.level === 3 ? "h3" : "h2";
      return <Tag>{block.text}</Tag>;
    }
    case "paragraph":
      return <p dangerouslySetInnerHTML={{ __html: block.html || block.text || "" }} />;
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag>
          {(block.items || []).map((li, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: li }} />
          ))}
        </ListTag>
      );
    }
    case "formula":
      return (
        <div className="bunary-node-formula">
          <div className="bunary-node-label">
            {block.label || "Công thức ngữ pháp"}
          </div>
          <div className="bunary-node-formula-code">{block.code}</div>
        </div>
      );
    case "example":
      return (
        <div
          className="bunary-node-example"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div
              className="bunary-node-example-en"
              dangerouslySetInnerHTML={{ __html: block.en || "" }}
            />
            {block.vi && (
              <div
                className="bunary-node-example-vi"
                dangerouslySetInnerHTML={{ __html: block.vi }}
              />
            )}
          </div>
          {block.en && onSpeak && (
            <button
              type="button"
              className={c("miniSpeakBtn")}
              onClick={() => onSpeak(block.en.replace(/<[^>]+>/g, ""))}
              title="Nghe ví dụ"
            >
              <Volume2 size={14} />
            </button>
          )}
        </div>
      );
    case "note":
      return (
        <div
          className="bunary-node-note"
          dangerouslySetInnerHTML={{ __html: block.html || block.text || "" }}
        />
      );
    case "quote":
      return (
        <blockquote
          dangerouslySetInnerHTML={{ __html: block.html || block.text || "" }}
        />
      );
    case "table":
      return (
        <table>
          {(block.headers || []).length > 0 && (
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i} dangerouslySetInnerHTML={{ __html: h }} />
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {(block.rows || []).map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx} dangerouslySetInnerHTML={{ __html: cell }} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "divider":
      return (
        <hr
          style={{
            border: 0,
            borderTop: "1px solid #e5e7eb",
            margin: "20px 0",
          }}
        />
      );
    default:
      return null;
  }
}

function GrammarDetail() {
  const { stt, subId } = useParams();
  const navigate = useNavigate();

  const [collection, setCollection] = useState(() => getCollectionByStt(stt));

  useEffect(() => {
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

  // Smart Routing: nếu chỉ có 1 bài học thì vào thẳng bài học; nếu > 1 bài thì hiện danh sách thẻ con
  const isSubCardsListView = Boolean(collection && lessons.length > 1 && !subId);
  const activeLesson = !collection
    ? null
    : subId
    ? lessons.find((l) => l.id === subId) || null
    : lessons.length === 1
    ? lessons[0]
    : null;

  const [activeGroup, setActiveGroup] = useState("all");
  const [completedSubs] = useState(() => {
    try {
      const saved = localStorage.getItem(SUB_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // X-Ray state
  const [xrayIdx, setXrayIdx] = useState(0);
  const [activePosFilter, setActivePosFilter] = useState(null);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState(0);
  const [doneSections, setDoneSections] = useState([]);
  const [viewMode, setViewMode] = useState("document"); // 'document' | 'xray'
  const [showMeta, setShowMeta] = useState(true);
  const [activeDocSec, setActiveDocSec] = useState(0);
  const [setupModalMode, setSetupModalMode] = useState(null); // null | "practice" | "test"

  const docSections = useMemo(
    () => normalizeLessonSections(activeLesson),
    [activeLesson]
  );

  const jumpToSection = (idx, id) => {
    setActiveDocSec(idx);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    setActiveGroup("all");
    setXrayIdx(0);
    setActivePosFilter(null);
    setSelectedTokenIdx(0);

    try {
      const lessonKey = subId ? `${stt}:${subId}` : stt;
      const saved = localStorage.getItem(SECTION_STORAGE_KEY);
      const map = saved ? JSON.parse(saved) : {};
      setDoneSections(map[lessonKey] || []);
    } catch {
      setDoneSections([]);
    }
  }, [stt, subId]);

  const availableExerciseTypes = useMemo(() => {
    if (!activeLesson) return [];
    const canonical = activeLesson.canonicalExercises || [];
    const raw = canonical.length
      ? getCanonicalAvailableTypes(canonical)
      : ["mcq", "error", "fill", "order"].filter((t) =>
          (activeLesson.exercises || []).some((ex) => ex.type === t)
        );
    const allowed = activeLesson.enabledModes;
    if (Array.isArray(allowed) && allowed.length > 0) {
      const filtered = raw.filter((t) => allowed.includes(t));
      return filtered.length > 0 ? filtered : raw;
    }
    return raw;
  }, [activeLesson]);

  const totalExerciseCount = activeLesson
    ? activeLesson.canonicalExercises?.length ||
      activeLesson.exercises?.length ||
      0
    : 0;

  const openPracticeSetup = (mode = "practice") => {
    setSetupModalMode(mode);
  };

  const handleStartFromSetup = (config) => {
    const mode = setupModalMode || "practice";
    setSetupModalMode(null);
    const base = subId
      ? `/grammar/${stt}/${subId}/practice`
      : `/grammar/${stt}/practice`;
    navigate(`${base}?mode=${mode}`, { state: { setupConfig: config } });
  };

  // View 2A: Danh sách thẻ con (khi Collection có > 1 bài, VD: 12 Thì)
  if (isSubCardsListView) {
    const filteredCards =
      activeGroup === "all"
        ? lessons
        : lessons.filter((sc) => sc.group === activeGroup);

    const doneInCollection = lessons.filter((sc) =>
      completedSubs.includes(`${collection.stt}:${sc.id}`)
    ).length;

    return (
      <div className={c("detailPage")}>
        <div className={c("topBar")}>
          <button
            type="button"
            className={c("backBtn")}
            onClick={() => navigate("/grammar")}
          >
            <ArrowLeft size={16} />
            Quay lại lộ trình
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {Number.isFinite(Number(collection.dbId ?? collection.id)) && (
              <SaveToCollectionButton
                itemType="GRAMMAR_COLLECTION"
                itemId={Number(collection.dbId ?? collection.id)}
                title={collection.vi || collection.en}
                className={c("backBtn")}
              />
            )}
            <span className={c("stepPill")}>
              {doneInCollection} / {lessons.length} thẻ đã hoàn thành
            </span>
          </div>
        </div>

        <section className={c("card")}>
          <div className={c("headerBadgeRow")}>
            <span className={c("sttTag")}>
              #{collection.stt} • {collection.stageLabel}
            </span>
            <span className={c("levelTag")}>{collection.level}</span>
          </div>
          <h1 className={c("title")}>
            {collection.vi}{" "}
            <span className={c("enTitle")}>({collection.en})</span>
          </h1>
          <p className={c("intro")}>{collection.scope}</p>

          {collection.groups && (
            <div className={c("groupTabs")}>
              {collection.groups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setActiveGroup(g.key)}
                  className={c("groupTab", {
                    groupTabActive: activeGroup === g.key,
                  })}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className={c("subCardsGrid")}>
          {filteredCards.map((sc) => {
            const subKey = `${collection.stt}:${sc.id}`;
            const isDone = completedSubs.includes(subKey);

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => navigate(`/grammar/${collection.stt}/${sc.id}`)}
                className={c("subCard", { subCardDone: isDone })}
              >
                <div>
                  <div className={c("subCardTop")}>
                    <span className={c("subOrder")}>{sc.order}</span>
                    {sc.groupLabel && (
                      <span className={c("subGroupPill")}>{sc.groupLabel}</span>
                    )}
                  </div>
                  <h3 className={c("subTitle")} style={{ marginTop: 10 }}>
                    {sc.vi}
                  </h3>
                  <div className={c("subEn")}>{sc.en}</div>
                  {sc.formula && (
                    <div className={c("subFormula")}>{sc.formula}</div>
                  )}
                  <p className={c("subUsage")}>{sc.intro}</p>
                </div>

                <div className={c("subFooter")}>
                  <span
                    className={c("statusText", { statusDone: isDone })}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      color: isDone ? "#059669" : "#6b7280",
                      fontWeight: isDone ? 600 : 500,
                    }}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 size={14} /> Đã hoàn thành
                      </>
                    ) : (
                      <>
                        <Circle size={13} /> Sẵn sàng học
                      </>
                    )}
                  </span>
                  <ArrowRight size={15} />
                </div>
              </button>
            );
          })}
        </section>
      </div>
    );
  }

  if (!collection || !activeLesson) {
    return (
      <div className={c("detailPage")}>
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
        <div className={c("card")}>
          <h1 className={c("title")}>Bộ sưu tập #{stt}</h1>
          <p className={c("intro")}>
            Bộ sưu tập này chưa có bài học nào. Bạn có thể vào trang Admin (
            <strong>/admin/grammar</strong>) để thêm bài học hoặc Import nhanh
            JSON, nội dung sẽ hiển thị ngay tại đây.
          </p>
          <button
            type="button"
            className={c("finalStartBtn")}
            style={{ width: "fit-content" }}
            onClick={() => navigate("/admin/grammar")}
          >
            Mở trang Admin thêm nội dung
          </button>
        </div>
      </div>
    );
  }

  const hasXray =
    Array.isArray(activeLesson.xraySentences) &&
    activeLesson.xraySentences.length > 0;
  const currentXray = hasXray ? activeLesson.xraySentences[xrayIdx] : null;
  const legendMap = hasXray
    ? Object.fromEntries((activeLesson.posLegend || []).map((l) => [l.key, l]))
    : {};
  const selectedToken = currentXray
    ? currentXray.tokens[selectedTokenIdx] || currentXray.tokens[0]
    : null;

  const isMultiLesson = lessons.length > 1;
  const displayStt = isMultiLesson
    ? `${collection.stt}.${activeLesson.order}`
    : collection.stt;
  const stageObj = GRAMMAR_STAGES.find((s) => s.id === collection.stageId);
  const stageLabel = collection.stageLabel || stageObj?.stageLabel || "";
  const levelLabel = collection.level || stageObj?.level || "A0–C2";

  return (
    <div className={ec("editorShell")}>
      {/* 1. TOP BAR (đồng bộ 1:1 với /admin/grammar/editor) */}
      <header className={ec("topBar")}>
        <div className={ec("topLeft")}>
          <button
            type="button"
            className={ec("backBtn")}
            onClick={() =>
              navigate(
                isMultiLesson ? `/grammar/${collection.stt}` : "/grammar"
              )
            }
          >
            <ArrowLeft size={15} />
            {isMultiLesson ? `Quay lại ${collection.vi}` : "Quay lại lộ trình"}
          </button>

          <div className={ec("docTitleGroup")}>
            <span className={ec("docTitle")}>
              {activeLesson.en &&
              !activeLesson.vi
                ?.toLowerCase()
                .includes(activeLesson.en.toLowerCase())
                ? `${activeLesson.vi} (${activeLesson.en})`
                : activeLesson.vi}
            </span>
            <span className={ec("saveStatus")}>
              <span className={ec("saveDot")} />
              #{displayStt} • {stageLabel} ({levelLabel})
            </span>
          </div>
        </div>

        <div className={ec("topRight")}>
          {Number.isFinite(Number(activeLesson.dbId ?? activeLesson.id)) && (
            <SaveToCollectionButton
              itemType="GRAMMAR_LESSON"
              itemId={Number(activeLesson.dbId ?? activeLesson.id)}
              title={activeLesson.vi || activeLesson.en}
              className={ec("btnSecondary")}
            />
          )}
          {(activeLesson.canonicalExercises?.length > 0 ||
            activeLesson.exercises?.length > 0) && (
            <>
              <button
                type="button"
                className={ec("btnSecondary")}
                onClick={() => openPracticeSetup("practice")}
              >
                <Sparkles size={14} />
                Luyện tập
              </button>
              <button
                type="button"
                className={ec("btnPrimary")}
                onClick={() => openPracticeSetup("test")}
              >
                <ClipboardCheck size={14} />
                Kiểm tra
              </button>
            </>
          )}
        </div>
      </header>

      {/* 2. WORKSPACE: DOCUMENT PAPER */}
      <div className={ec("workspace")}>
        <div className={ec("paperWrap")}>
          {docSections.length > 0 ? (
            <div className="bunary-doc-container">
              {docSections.length > 1 && (
                <nav className="bunary-section-tabs" aria-label="Mục lục bài học">
                  {docSections.map((sec, idx) => (
                    <button
                      key={sec.key || idx}
                      type="button"
                      onClick={() => jumpToSection(idx, `grammar-sec-${idx}`)}
                      className={`bunary-section-tab ${
                        activeDocSec === idx ? "bunary-section-tab-active" : ""
                      }`}
                    >
                      {sec.title}
                    </button>
                  ))}
                </nav>
              )}

              <div className="bunary-frames-stack">
                {docSections.map((sec, idx) => {
                  const blocks = sec.items || [];
                  const firstIsHeading = blocks[0]?.type === "heading";
                  const visibleBlocks = firstIsHeading ? blocks.slice(1) : blocks;

                  return (
                    <section
                      key={sec.key || idx}
                      id={`grammar-sec-${idx}`}
                      onClick={() => setActiveDocSec(idx)}
                      className={`bunary-doc-paper bunary-doc-frame ${
                        activeDocSec === idx ? "bunary-doc-frame-active" : ""
                      }`}
                      style={{ padding: "26px 34px", maxWidth: "100%" }}
                    >
                      <div className="bunary-frame-header">
                        <span className="bunary-frame-badge">
                          {sec.badge || `Phần ${idx + 1}`}
                        </span>
                        <h2 className="bunary-frame-title" style={{ margin: 0 }}>
                          {sec.title || `Phần ${idx + 1}`}
                        </h2>
                      </div>

                      {visibleBlocks.map((block, bIdx) => (
                        <GrammarBlockRenderer
                          key={bIdx}
                          block={block}
                          onSpeak={speakEnglish}
                        />
                      ))}
                    </section>
                  );
                })}
              </div>
            </div>
          ) : (
            <article className={`${ec("paperSheet")} bunary-doc-paper`}>
              <h1>
                {activeLesson.en &&
                !activeLesson.vi
                  ?.toLowerCase()
                  .includes(activeLesson.en.toLowerCase())
                  ? `${activeLesson.vi} (${activeLesson.en})`
                  : activeLesson.vi}
              </h1>
              {activeLesson.intro && <p>{activeLesson.intro}</p>}
            </article>
          )}
        </div>
      </div>

      <StudySetupModal
        open={Boolean(setupModalMode)}
        studyMode={setupModalMode || "practice"}
        lessonTitle={`#${displayStt} ${activeLesson.vi}`}
        availableTypes={availableExerciseTypes}
        totalQuestions={totalExerciseCount}
        onClose={() => setSetupModalMode(null)}
        onStart={handleStartFromSetup}
      />
    </div>
  );
}

export default GrammarDetail;
