import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  LaptopIcon,
  PlaneIcon,
  SearchIcon,
  ShoppingBagIcon,
  UtensilsIcon,
} from "@animateicons/react/lucide";
import styles from "../../styles/SentenceTyping.module.css";
import { bindClass } from "@/utils/classnames";
import {
  LEVEL_INFO,
  loadDoneLessons,
  TOPICS,
} from "../../data/sentenceTypingData";
import { fetchPublishedTypingTopics } from "../../services/typingApi";
import ModePickerDialog, {
  extractLessonParts,
} from "../../components/ModePickerDialog";

const c = bindClass(styles);

const TOPIC_ICONS = {
  plane: PlaneIcon,
  shoppingBag: ShoppingBagIcon,
  utensils: UtensilsIcon,
  laptop: LaptopIcon,
};

function SentenceTopics() {
  const navigate = useNavigate();
  const { topicId } = useParams();

  const [topics, setTopics] = useState(TOPICS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevelTab, setSelectedLevelTab] = useState("ALL");
  const [doneLessons] = useState(() => loadDoneLessons());
  const [pickerLesson, setPickerLesson] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPublishedTypingTopics()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setTopics(data);
        }
      })
      .catch(() => {
        // Fallback to local seed when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const activeTopic = useMemo(
    () =>
      topicId
        ? topics.find((t) => t.slug === topicId || String(t.id) === String(topicId))
        : null,
    [topics, topicId]
  );

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return topics;
    return topics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.titleVi || t.vi || "").toLowerCase().includes(q) ||
        (t.desc || t.description || "").toLowerCase().includes(q)
    );
  }, [topics, searchQuery]);

  // TIER 2: TOPIC DETAIL VIEW
  if (activeTopic) {
    const TopicIcon = TOPIC_ICONS[activeTopic.iconKey] || PlaneIcon;
    const total = activeTopic.lessons.length;
    const doneCount = activeTopic.lessons.filter(
      (l) => Boolean(l.done) || doneLessons.has(String(l.id))
    ).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    const groupsToRender =
      selectedLevelTab === "ALL"
        ? ["BEGINNER", "INTERMEDIATE", "ADVANCED"]
        : [selectedLevelTab];

    const begCount = activeTopic.lessons.filter(
      (l) => l.group === "BEGINNER"
    ).length;
    const intCount = activeTopic.lessons.filter(
      (l) => l.group === "INTERMEDIATE"
    ).length;
    const advCount = activeTopic.lessons.filter(
      (l) => l.group === "ADVANCED"
    ).length;

    return (
      <div className={c("page")}>
        <div className={c("topNavRow")}>
          <button
            type="button"
            className={c("btn")}
            onClick={() => navigate("/sentence-typing")}
          >
            <ArrowLeftIcon size={16} />
            Tất cả chủ đề
          </button>
          <span
            style={{
              fontSize: 13,
              color: "var(--text-secondary, #64748b)",
            }}
          >
            Chọn trình độ và bài học theo thứ tự
          </span>
        </div>

        <div className={c("topicBanner")}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              className={c("topicIconBox")}
              style={{ width: 54, height: 54 }}
            >
              <TopicIcon size={24} />
            </div>
            <div>
              <div className={c("topicTitleRow")}>
                <h1 className={c("pageTitle")} style={{ margin: 0 }}>
                  {activeTopic.title}
                </h1>
                <span className={c("topicVi")} style={{ fontSize: 14 }}>
                  · {activeTopic.titleVi || activeTopic.vi}
                </span>
              </div>
              <p className={c("topicDesc")}>{activeTopic.description || activeTopic.desc}</p>
            </div>
          </div>

          <div style={{ minWidth: 190 }}>
            <div className={c("progressMeta")}>
              <span>Tiến độ chủ đề</span>
              <span>
                {doneCount}/{total} bài ({pct}%)
              </span>
            </div>
            <div className={c("progressTrack")}>
              <div
                className={c("progressFill")}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className={c("levelTabs")}>
          <button
            type="button"
            className={c("levelTab", {
              levelTabActive: selectedLevelTab === "ALL",
            })}
            onClick={() => setSelectedLevelTab("ALL")}
          >
            <div className={c("levelTabTop")}>
              <span className={c("cefrBadge", "toneAll")}>Tất cả</span>
              <span>{total} bài</span>
            </div>
            <div className={c("levelTabTitle")}>Toàn bộ lộ trình</div>
            <div className={c("levelTabSub")}>Xem cả 3 bậc A1 → C2</div>
          </button>

          <button
            type="button"
            className={c("levelTab", {
              levelTabActive: selectedLevelTab === "BEGINNER",
            })}
            onClick={() => setSelectedLevelTab("BEGINNER")}
          >
            <div className={c("levelTabTop")}>
              <span className={c("cefrBadge", "toneBeginner")}>A1 – A2</span>
              <span>{begCount} bài</span>
            </div>
            <div className={c("levelTabTitle")}>Beginner (Sơ cấp)</div>
            <div className={c("levelTabSub")}>
              {activeTopic.levelDescriptions.BEGINNER}
            </div>
          </button>

          <button
            type="button"
            className={c("levelTab", {
              levelTabActive: selectedLevelTab === "INTERMEDIATE",
            })}
            onClick={() => setSelectedLevelTab("INTERMEDIATE")}
          >
            <div className={c("levelTabTop")}>
              <span className={c("cefrBadge", "toneIntermediate")}>
                B1 – B2
              </span>
              <span>{intCount} bài</span>
            </div>
            <div className={c("levelTabTitle")}>Intermediate (Trung cấp)</div>
            <div className={c("levelTabSub")}>
              {activeTopic.levelDescriptions.INTERMEDIATE}
            </div>
          </button>

          <button
            type="button"
            className={c("levelTab", {
              levelTabActive: selectedLevelTab === "ADVANCED",
            })}
            onClick={() => setSelectedLevelTab("ADVANCED")}
          >
            <div className={c("levelTabTop")}>
              <span className={c("cefrBadge", "toneAdvanced")}>C1 – C2</span>
              <span>{advCount} bài</span>
            </div>
            <div className={c("levelTabTitle")}>Advanced (Cao cấp)</div>
            <div className={c("levelTabSub")}>
              {activeTopic.levelDescriptions.ADVANCED}
            </div>
          </button>
        </div>

        {groupsToRender.map((groupKey) => {
          const info = LEVEL_INFO[groupKey];
          const lessons = activeTopic.lessons
            .filter((l) => l.group === groupKey)
            .sort((a, b) => a.order - b.order);

          if (lessons.length === 0) return null;

          const toneClass =
            groupKey === "BEGINNER"
              ? "toneBeginner"
              : groupKey === "INTERMEDIATE"
              ? "toneIntermediate"
              : "toneAdvanced";

          return (
            <div key={groupKey} className={c("levelSection")}>
              <div className={c("levelSectionHeader")}>
                <div className={c("levelSectionTitle")}>
                  <span className={c("cefrBadge", toneClass)}>
                    {info.range} · {info.name}
                  </span>
                  <span className={c("levelSectionDesc")}>
                    {activeTopic.levelDescriptions[groupKey] ||
                      info.defaultDesc}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12.5,
                    color: "var(--text-secondary, #64748b)",
                    fontWeight: 600,
                  }}
                >
                  {lessons.length} bài học
                </span>
              </div>

              <div className={c("lessonList")}>
                {lessons.map((lesson) => {
                  const isDone = Boolean(lesson.done) || doneLessons.has(String(lesson.id));
                  const parts = extractLessonParts(lesson);
                  return (
                    <div
                      key={lesson.id}
                      className={c("lessonItem")}
                      onClick={() => setPickerLesson(lesson)}
                    >
                      <div className={c("lessonLeft")}>
                        <div
                          className={c("lessonNum", {
                            lessonNumDone: isDone,
                          })}
                        >
                          {isDone ? <CheckIcon size={16} /> : lesson.order}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className={c("lessonNameRow")}>
                            <span className={c("lessonName")}>
                              {lesson.title}
                            </span>
                            <span className={c("cefrBadge", toneClass)}>
                              {lesson.cefr}
                            </span>
                          </div>
                          <div className={c("lessonPreview")}>
                            “{lesson.sentences[0]?.en}”
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          flexShrink: 0,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12.5,
                            color: "var(--text-secondary, #64748b)",
                            fontWeight: 600,
                          }}
                        >
                          {lesson.sentences.length} câu
                          {parts.length > 1 ? ` · ${parts.length} tình huống` : ""}
                        </span>
                        <span
                          className={c("btn", { btnPrimary: !isDone })}
                          style={{ padding: "6px 12px", fontSize: 12.5 }}
                        >
                          {isDone ? "Ôn lại" : "Bắt đầu"}
                          <ArrowRightIcon size={14} />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        <ModePickerDialog
          open={Boolean(pickerLesson)}
          topicTitle={activeTopic.title}
          lesson={pickerLesson}
          currentMode={null}
          onClose={() => setPickerLesson(null)}
          onSelectMode={(mode, part) => {
            const targetLesson = pickerLesson;
            setPickerLesson(null);
            const tKey = activeTopic.slug || activeTopic.id;
            const lKey = targetLesson.slug || targetLesson.id;
            const partQuery = part && part !== "ALL" ? `&part=${part}` : "";
            navigate(`/sentence-typing/${tKey}/${lKey}?mode=${mode}${partQuery}`);
          }}
        />
      </div>
    );
  }

  // TIER 1: TOPICS BROWSER
  return (
    <div className={c("page")}>
      <div className={c("headerCard")}>
        <div>
          <h1 className={c("pageTitle")}>Luyện Gõ Qua Câu</h1>
          <p className={c("pageDesc")}>
            Chọn một chủ đề quen thuộc để luyện từ{" "}
            <strong>Sơ cấp (A1–A2)</strong> đến{" "}
            <strong>Cao cấp (C1–C2)</strong> theo lộ trình bài học thực tế.
          </p>
        </div>

        <div className={c("searchWrap")}>
          <SearchIcon size={16} color="#64748b" />
          <input
            type="text"
            className={c("searchInput")}
            placeholder="Tìm chủ đề (Travel, Shopping...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className={c("topicsGrid")}>
        {filteredTopics.length === 0 ? (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: 40,
              color: "var(--text-secondary, #64748b)",
            }}
          >
            Không tìm thấy chủ đề nào phù hợp.
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const TopicIcon = TOPIC_ICONS[topic.iconKey] || PlaneIcon;
            const total = topic.lessons.length;
            const done = topic.lessons.filter(
              (l) => Boolean(l.done) || doneLessons.has(String(l.id))
            ).length;
            const pct = total ? Math.round((done / total) * 100) : 0;

            const begCount = topic.lessons.filter(
              (l) => l.group === "BEGINNER"
            ).length;
            const intCount = topic.lessons.filter(
              (l) => l.group === "INTERMEDIATE"
            ).length;
            const advCount = topic.lessons.filter(
              (l) => l.group === "ADVANCED"
            ).length;

            return (
              <article
                key={topic.slug || topic.id}
                className={c("topicCard")}
                onClick={() => navigate(`/sentence-typing/${topic.slug || topic.id}`)}
              >
                <div className={c("topicHeader")}>
                  <div className={c("topicIconBox")}>
                    <TopicIcon size={22} />
                  </div>
                  <div>
                    <div className={c("topicTitleRow")}>
                      <h2 className={c("topicTitle")}>{topic.title}</h2>
                      <span className={c("topicVi")}>· {topic.titleVi || topic.vi}</span>
                    </div>
                    <p className={c("topicDesc")}>{topic.description || topic.desc}</p>
                  </div>
                </div>

                <div className={c("miniChips")}>
                  <span className={c("miniChip")}>A1–A2: {begCount} bài</span>
                  <span className={c("miniChip")}>B1–B2: {intCount} bài</span>
                  <span className={c("miniChip")}>C1–C2: {advCount} bài</span>
                </div>

                <div>
                  <div className={c("progressMeta")}>
                    <span>
                      {done}/{total} bài đã hoàn thành
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className={c("progressTrack")}>
                    <div
                      className={c("progressFill")}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

export default SentenceTopics;
