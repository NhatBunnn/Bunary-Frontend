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
import {
  Download,
  FileText,
  Folder,
  Globe,
  Lock,
  Play,
  Plus,
  Star,
  Users,
} from "lucide-react";
import styles from "../../styles/SentenceTyping.module.css";
import { SaveToCollectionButton } from "@/features/collection/components";
import { bindClass } from "@/utils/classnames";
import {
  LEVEL_INFO,
  loadDoneLessons,
  TOPICS,
} from "../../data/sentenceTypingData";
import {
  buildExportLessonPayload,
  buildExportTopicPayload,
  createUserLesson,
  createUserTopic,
  downloadJsonFile,
  loadUserTypingState,
  STANDALONE_TOPIC_KEY,
} from "../../data/userTypingData";
import {
  createUserTypingLesson,
  createUserTypingTopic,
  fetchPublishedTypingTopics,
  fetchUgcTypingOverview,
} from "../../services/typingApi";
import ModePickerDialog, {
  extractLessonParts,
} from "../../components/ModePickerDialog";
import CreateTypingModal from "../../components/CreateTypingModal";

const c = bindClass(styles);

const TOPIC_ICONS = {
  plane: PlaneIcon,
  shoppingBag: ShoppingBagIcon,
  utensils: UtensilsIcon,
  laptop: LaptopIcon,
};

function getTopicRatingStats(topic) {
  if (topic?.ratingCount > 0) {
    return {
      avg: Number(topic.ratingAvg || 0).toFixed(1),
      count: topic.ratingCount,
    };
  }
  const lessons = topic?.lessons || [];
  let totalCount = 0;
  let weightedSum = 0;
  for (const l of lessons) {
    const cCount = Number(l.ratingCount || 0);
    const cAvg = Number(l.ratingAvg || 0);
    if (cCount > 0) {
      totalCount += cCount;
      weightedSum += cAvg * cCount;
    }
  }
  if (totalCount === 0) return { avg: null, count: 0 };
  return {
    avg: (weightedSum / totalCount).toFixed(1),
    count: totalCount,
  };
}

function SentenceTopics() {
  const navigate = useNavigate();
  const { topicId } = useParams();

  const [topics, setTopics] = useState(TOPICS);
  const [userTyping, setUserTyping] = useState(() => loadUserTypingState());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevelTab, setSelectedLevelTab] = useState("ALL");
  const [ugcScope, setUgcScope] = useState("COMMUNITY"); // COMMUNITY | MINE
  const [ugcKindFilter, setUgcKindFilter] = useState("ALL"); // ALL | TOPIC | LESSON
  const [doneLessons] = useState(() => loadDoneLessons());
  const [createModal, setCreateModal] = useState({
    open: false,
    mode: "LESSON",
    presetTopicId: "",
  });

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

    fetchUgcTypingOverview()
      .then((data) => {
        if (active && data) {
          setUserTyping({
            topics: Array.isArray(data.topics) ? data.topics : [],
            standaloneLessons: Array.isArray(data.standaloneLessons)
              ? data.standaloneLessons
              : [],
          });
        }
      })
      .catch(() => {
        // Fallback to local storage when backend is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const activeTopic = useMemo(() => {
    if (!topicId) return null;
    return (
      topics.find((t) => t.slug === topicId || String(t.id) === String(topicId)) ||
      userTyping.topics.find(
        (t) => t.slug === topicId || String(t.id) === String(topicId)
      ) ||
      null
    );
  }, [topics, userTyping.topics, topicId]);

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

  const filteredUgcItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchScope = (item) =>
      ugcScope === "MINE" ? Boolean(item.isOwner) : item.visibility === "PUBLIC";

    const matchQuery = (item) => {
      if (!q) return true;
      return (
        (item.title || "").toLowerCase().includes(q) ||
        (item.titleVi || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        (item.authorName || "").toLowerCase().includes(q)
      );
    };

    const topicItems =
      ugcKindFilter === "LESSON"
        ? []
        : userTyping.topics
            .filter((t) => matchScope(t) && matchQuery(t))
            .map((t) => ({ ...t, _kind: "TOPIC" }));

    const lessonItems =
      ugcKindFilter === "TOPIC"
        ? []
        : userTyping.standaloneLessons
            .filter((l) => matchScope(l) && matchQuery(l))
            .map((l) => ({ ...l, _kind: "LESSON" }));

    return [...topicItems, ...lessonItems];
  }, [userTyping, ugcScope, ugcKindFilter, searchQuery]);

  const handleCreateTopic = async (payload) => {
    try {
      const created = await createUserTypingTopic({
        title: payload.title,
        titleVi: payload.titleVi,
        description: payload.description,
        iconKey: payload.iconKey,
        visibility: payload.visibility,
        lessons: payload.lessons || [],
      });
      if (created) {
        setUserTyping((prev) => ({
          ...prev,
          topics: [created, ...prev.topics],
        }));
        setUgcScope("MINE");
        setCreateModal({ open: false, mode: "TOPIC", presetTopicId: "" });
        return;
      }
    } catch {
      // Fallback to local storage if backend fails or user is offline
    }
    const { nextState } = createUserTopic(userTyping, payload);
    setUserTyping(nextState);
    setUgcScope("MINE");
    setCreateModal({ open: false, mode: "TOPIC", presetTopicId: "" });
  };

  const handleCreateLesson = async (payload) => {
    try {
      const created = await createUserTypingLesson({
        targetTopicId: payload.targetTopicId ? Number(payload.targetTopicId) : null,
        title: payload.title,
        cefr: payload.cefr,
        visibility: payload.visibility,
        sentences: payload.sentences,
      });
      if (created) {
        setUserTyping((prev) => {
          if (payload.targetTopicId) {
            return {
              ...prev,
              topics: prev.topics.map((t) =>
                String(t.id) === String(payload.targetTopicId)
                  ? { ...t, lessons: [...(t.lessons || []), created] }
                  : t
              ),
            };
          }
          return {
            ...prev,
            standaloneLessons: [created, ...prev.standaloneLessons],
          };
        });
        if (!payload.targetTopicId) {
          setUgcScope("MINE");
        }
        setCreateModal({ open: false, mode: "LESSON", presetTopicId: "" });
        return;
      }
    } catch {
      // Fallback to local storage if backend fails or user is offline
    }
    const { nextState } = createUserLesson(userTyping, payload);
    setUserTyping(nextState);
    if (!payload.targetTopicId) {
      setUgcScope("MINE");
    }
    setCreateModal({ open: false, mode: "LESSON", presetTopicId: "" });
  };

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
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {Number.isFinite(Number(activeTopic.id)) && (
              <SaveToCollectionButton
                itemType="TYPING_TOPIC"
                itemId={Number(activeTopic.id)}
                title={activeTopic.titleVi || activeTopic.vi || activeTopic.title}
                className={c("btn")}
              />
            )}
            <button
              type="button"
              className={c("btn")}
              onClick={() =>
                downloadJsonFile(
                  `${activeTopic.slug || activeTopic.id}-topic.json`,
                  buildExportTopicPayload(activeTopic)
                )
              }
            >
              <Download size={15} />
              Export JSON
            </button>
            {activeTopic.isOwner && (
              <button
                type="button"
                className={c("btn", "btnPrimary")}
                onClick={() =>
                  setCreateModal({
                    open: true,
                    mode: "LESSON",
                    presetTopicId: activeTopic.id,
                  })
                }
              >
                <Plus size={15} />
                Thêm bài vào thư mục
              </button>
            )}
            <span
              style={{
                fontSize: 13,
                color: "var(--text-secondary, #64748b)",
              }}
            >
              Chọn trình độ và bài học theo thứ tự
            </span>
          </div>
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
              <div className={c("authorMetaRow")}>
                <span className={c("authorPill")}>
                  Tác giả: <strong>{activeTopic.authorName || "Bunary"}</strong>
                </span>
                {(() => {
                  const stats = getTopicRatingStats(activeTopic);
                  return stats.count > 0 ? (
                    <span className={c("ratingSummaryPill")} style={{ padding: "2px 9px", fontSize: 12 }}>
                      <Star size={12} fill="#f59e0b" color="#f59e0b" />
                      <strong>{stats.avg}</strong>
                      <span>({stats.count})</span>
                    </span>
                  ) : null;
                })()}
                {activeTopic.visibility === "PUBLIC" && (
                  <span className={c("visBadgePublic")}>
                    <Globe size={11} /> Public
                  </span>
                )}
                {activeTopic.visibility === "PRIVATE" && (
                  <span className={c("visBadgePrivate")}>
                    <Lock size={11} /> Private
                  </span>
                )}
              </div>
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

        {activeTopic.lessons.length === 0 ? (
          <div className={c("emptyUgcBox")}>
            <Folder size={28} color="#f59e0b" />
            <p style={{ margin: "10px 0 14px", fontWeight: 600 }}>
              Thư mục này chưa có bài học nào.
            </p>
            {activeTopic.isOwner && (
              <button
                type="button"
                className={c("btn", "btnPrimary")}
                onClick={() =>
                  setCreateModal({
                    open: true,
                    mode: "LESSON",
                    presetTopicId: activeTopic.id,
                  })
                }
              >
                <Plus size={15} />
                Tạo bài học đầu tiên
              </button>
            )}
          </div>
        ) : (
          groupsToRender.map((groupKey) => {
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
                      onClick={() => {
                        const tKey = activeTopic.slug || activeTopic.id;
                        const lKey = lesson.slug || lesson.id;
                        navigate(`/sentence-typing/${tKey}/${lKey}`);
                      }}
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
                        {lesson.ratingCount > 0 && (
                          <span className={c("ratingSummaryPill")} style={{ padding: "2px 8px", fontSize: 12 }}>
                            <Star size={12} fill="#f59e0b" color="#f59e0b" />
                            <strong>{Number(lesson.ratingAvg || 0).toFixed(1)}</strong>
                            <span>({lesson.ratingCount})</span>
                          </span>
                        )}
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
                        <button
                          type="button"
                          className={c("exportIconBtn")}
                          title="Export bài học ra JSON"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadJsonFile(
                              `${lesson.slug || lesson.id}-lesson.json`,
                              buildExportLessonPayload(lesson)
                            );
                          }}
                        >
                          <Download size={13} />
                          JSON
                        </button>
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
        })
        )}

        <CreateTypingModal
          open={createModal.open}
          initialMode={createModal.mode}
          presetTopicId={createModal.presetTopicId}
          userTopics={userTyping.topics}
          onClose={() =>
            setCreateModal({ open: false, mode: "LESSON", presetTopicId: "" })
          }
          onCreateTopic={handleCreateTopic}
          onCreateLesson={handleCreateLesson}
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

      {/* PHẦN TRÊN: BÀI LUYỆN VIẾT CÓ SẴN */}
      <section className={c("sectionBlock")} style={{ marginTop: 0 }}>
        <div className={c("sectionHeaderRow")}>
          <div className={c("sectionTitleGroup")}>
            <div className={c("sectionTitleLine")}>
              <h2 className={c("sectionTitle")}>Bài luyện viết có sẵn</h2>
              <span className={c("sectionCountBadge")}>
                {filteredTopics.length} chủ đề hệ thống
              </span>
            </div>
            <p className={c("sectionSubtitle")}>
              Lộ trình chuẩn được biên soạn theo từng tình huống giao tiếp thực tế.
            </p>
          </div>
        </div>

        <div className={c("systemTopicsGrid")}>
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
              const topicRating = getTopicRatingStats(topic);

              return (
                <article
                  key={topic.slug || topic.id}
                  className={c("systemFolderCard")}
                  onClick={() => navigate(`/sentence-typing/${topic.slug || topic.id}`)}
                >
                  <div className={c("systemFolderTab")}>
                    <Folder size={11} />
                    Topic · Hệ thống
                  </div>

                  <div className={c("ugcTopMeta")}>
                    <span className={c("kindTagSystemFolder")}>
                      <Folder size={12} />
                      Thư mục · {total} bài học
                    </span>
                    {topicRating.count > 0 && (
                      <span className={c("ratingSummaryPill")} style={{ padding: "2px 8px", fontSize: 12 }}>
                        <Star size={12} fill="#f59e0b" color="#f59e0b" />
                        <strong>{topicRating.avg}</strong>
                        <span>({topicRating.count})</span>
                      </span>
                    )}
                  </div>

                  <div className={c("topicHeader")}>
                    <div className={c("systemFolderIconBox")}>
                      <TopicIcon size={22} />
                    </div>
                    <div style={{ flex: 1 }}>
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
      </section>

      <hr className={c("sectionDivider")} />

      {/* PHẦN DƯỚI: BÀI TỰ TẠO & CỘNG ĐỒNG */}
      <section className={c("sectionBlock")} style={{ marginTop: 0 }}>
        <div className={c("sectionHeaderRow")}>
          <div className={c("sectionTitleGroup")}>
            <div className={c("sectionTitleLine")}>
              <h2 className={c("sectionTitle")}>Bài tự tạo & Cộng đồng</h2>
              <span className={c("sectionCountBadge")}>
                {filteredUgcItems.length} mục
              </span>
            </div>
            <p className={c("sectionSubtitle")}>
              <strong>Thư mục (Topic)</strong> bấm vào để xem các bài bên trong ·{" "}
              <strong>Bài lẻ (File)</strong> bấm vào là luyện gõ ngay.
            </p>
          </div>

          <div className={c("sectionActions")}>
            <button
              type="button"
              className={c("btn")}
              onClick={() =>
                setCreateModal({ open: true, mode: "TOPIC", presetTopicId: "" })
              }
            >
              <Folder size={15} color="#b45309" />
              + Tạo Topic
            </button>
            <button
              type="button"
              className={c("btn", "btnPrimary")}
              onClick={() =>
                setCreateModal({ open: true, mode: "LESSON", presetTopicId: "" })
              }
            >
              <FileText size={15} />
              + Tạo Bài lẻ
            </button>
          </div>
        </div>

        <div className={c("communityToolbar")}>
          <div className={c("scopeTabs")}>
            <button
              type="button"
              className={c("scopeTab", {
                scopeTabActive: ugcScope === "COMMUNITY",
              })}
              onClick={() => setUgcScope("COMMUNITY")}
            >
              <Users size={14} />
              Cộng đồng (Public)
            </button>
            <button
              type="button"
              className={c("scopeTab", {
                scopeTabActive: ugcScope === "MINE",
              })}
              onClick={() => setUgcScope("MINE")}
            >
              <Lock size={14} />
              Của tôi (Private & Public)
            </button>
          </div>

          <div className={c("kindFilterChips")}>
            <button
              type="button"
              className={c("kindChip", {
                kindChipActive: ugcKindFilter === "ALL",
              })}
              onClick={() => setUgcKindFilter("ALL")}
            >
              Tất cả
            </button>
            <button
              type="button"
              className={c("kindChip", {
                kindChipActive: ugcKindFilter === "TOPIC",
              })}
              onClick={() => setUgcKindFilter("TOPIC")}
            >
              <Folder size={13} />
              Topic (Thư mục)
            </button>
            <button
              type="button"
              className={c("kindChip", {
                kindChipActive: ugcKindFilter === "LESSON",
              })}
              onClick={() => setUgcKindFilter("LESSON")}
            >
              <FileText size={13} />
              Bài lẻ (File)
            </button>
          </div>
        </div>

        <div className={c("ugcGrid")}>
          {filteredUgcItems.length === 0 ? (
            <div className={c("emptyUgcBox")}>
              Chưa có Topic hoặc Bài lẻ nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            filteredUgcItems.map((item) => {
              if (item._kind === "TOPIC") {
                const lessonCount = item.lessons?.length || 0;
                const folderRating = getTopicRatingStats(item);
                return (
                  <article
                    key={item.id}
                    className={c("folderCard")}
                    onClick={() =>
                      navigate(`/sentence-typing/${item.slug || item.id}`)
                    }
                  >
                    <div className={c("folderTab")}>
                      <Folder size={11} />
                      Topic
                    </div>

                    <div className={c("ugcTopMeta")}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span className={c("kindTagFolder")}>
                          <Folder size={12} />
                          Thư mục · {lessonCount} bài học
                        </span>
                        {folderRating.count > 0 && (
                          <span className={c("ratingSummaryPill")} style={{ padding: "2px 8px", fontSize: 11.5 }}>
                            <Star size={11} fill="#f59e0b" color="#f59e0b" />
                            <strong>{folderRating.avg}</strong>
                            <span>({folderRating.count})</span>
                          </span>
                        )}
                      </div>
                      {item.visibility === "PUBLIC" ? (
                        <span className={c("visBadgePublic")}>
                          <Globe size={11} /> Public
                        </span>
                      ) : (
                        <span className={c("visBadgePrivate")}>
                          <Lock size={11} /> Private
                        </span>
                      )}
                    </div>

                    <div className={c("topicHeader")}>
                      <div className={c("folderIconBox")}>
                        <Folder size={21} />
                      </div>
                      <div>
                        <div className={c("topicTitleRow")}>
                          <h3 className={c("topicTitle")}>{item.title}</h3>
                          {item.titleVi && (
                            <span className={c("topicVi")}>· {item.titleVi}</span>
                          )}
                        </div>
                        <p className={c("topicDesc")}>{item.description}</p>
                      </div>
                    </div>

                    <div className={c("ugcCardFooter")}>
                      <span className={c("authorText")}>
                        Tạo bởi <strong>{item.authorName}</strong>
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          type="button"
                          className={c("exportIconBtn")}
                          title="Export Topic ra JSON"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadJsonFile(
                              `${item.slug || item.id}-topic.json`,
                              buildExportTopicPayload(item)
                            );
                          }}
                        >
                          <Download size={13} />
                          Export
                        </button>
                        <span className={c("ugcCtaFolder")}>
                          Mở thư mục <ArrowRightIcon size={14} />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              }

              // STANDALONE LESSON (FILE CARD)
              const sentenceCount = item.sentences?.length || 0;
              const previewEn = item.sentences?.[0]?.en || "";
              const toneClass =
                item.group === "BEGINNER"
                  ? "toneBeginner"
                  : item.group === "ADVANCED"
                  ? "toneAdvanced"
                  : "toneIntermediate";

              return (
                <article
                  key={item.id}
                  className={c("fileCard")}
                  onClick={() => {
                    const lKey = item.slug || item.id;
                    navigate(`/sentence-typing/${STANDALONE_TOPIC_KEY}/${lKey}`);
                  }}
                >
                  <div className={c("fileDogEar")} />

                  <div className={c("ugcTopMeta")}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span className={c("kindTagFile")}>
                        <FileText size={12} />
                        Bài học · {sentenceCount} câu
                      </span>
                      <span className={c("cefrBadge", toneClass)}>
                        {item.cefr || "B1"}
                      </span>
                      {item.ratingCount > 0 && (
                        <span className={c("ratingSummaryPill")} style={{ padding: "2px 8px", fontSize: 11.5 }}>
                          <Star size={11} fill="#f59e0b" color="#f59e0b" />
                          <strong>{Number(item.ratingAvg || 0).toFixed(1)}</strong>
                          <span>({item.ratingCount})</span>
                        </span>
                      )}
                    </div>
                    {item.visibility === "PUBLIC" ? (
                      <span className={c("visBadgePublic")}>
                        <Globe size={11} /> Public
                      </span>
                    ) : (
                      <span className={c("visBadgePrivate")}>
                        <Lock size={11} /> Private
                      </span>
                    )}
                  </div>

                  <div className={c("topicHeader")}>
                    <div className={c("fileIconBox")}>
                      <FileText size={21} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3 className={c("topicTitle")}>{item.title}</h3>
                      {previewEn && (
                        <p className={c("topicDesc")} style={{ fontStyle: "italic" }}>
                          “{previewEn}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className={c("ugcCardFooter")}>
                    <span className={c("authorText")}>
                      Tạo bởi <strong>{item.authorName}</strong>
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        type="button"
                        className={c("exportIconBtn")}
                        title="Export bài học ra JSON"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadJsonFile(
                            `${item.slug || item.id}-lesson.json`,
                            buildExportLessonPayload(item)
                          );
                        }}
                      >
                        <Download size={13} />
                        Export
                      </button>
                      <span className={c("ugcCtaFile")}>
                        <Play size={12} fill="currentColor" />
                        Học ngay
                      </span>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      <CreateTypingModal
        open={createModal.open}
        initialMode={createModal.mode}
        presetTopicId={createModal.presetTopicId}
        userTopics={userTyping.topics}
        onClose={() =>
          setCreateModal({ open: false, mode: "LESSON", presetTopicId: "" })
        }
        onCreateTopic={handleCreateTopic}
        onCreateLesson={handleCreateLesson}
      />
    </div>
  );
}

export default SentenceTopics;
