import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon, BadgeCheckIcon } from "@animateicons/react/lucide";
import {
  Download,
  Globe,
  Lock,
  MessageSquare,
  Play,
  Send,
  Star,
  Trash2,
  User,
} from "lucide-react";
import styles from "../../styles/SentenceTyping.module.css";
import { SaveToCollectionButton } from "@/features/collection/components";
import { bindClass } from "@/utils/classnames";
import { loadDoneLessons, TOPICS } from "../../data/sentenceTypingData";
import {
  buildExportLessonPayload,
  downloadJsonFile,
  findUserStandaloneLesson,
  findUserTopic,
  STANDALONE_TOPIC_KEY,
} from "../../data/userTypingData";
import {
  deleteTypingLessonReview,
  fetchPublishedTypingTopicDetail,
  fetchStandaloneTypingLesson,
  fetchTypingLessonReviews,
  postTypingLessonReview,
} from "../../services/typingApi";
import {
  extractLessonParts,
  LEARNING_MODES,
} from "../../components/ModePickerDialog";

const c = bindClass(styles);

const REVIEWS_STORAGE_KEY = "bunary_typing_lesson_reviews_v1";

const DEFAULT_SAMPLE_REVIEWS = [
  {
    id: "rev-sample-1",
    author: "Minh Anh",
    rating: 5,
    comment:
      "Câu văn rất tự nhiên, sát thực tế. Luyện chế độ Nghe & Gõ xong nhớ cấu trúc câu hẳn!",
    createdAt: "2 ngày trước",
  },
  {
    id: "rev-sample-2",
    author: "Tuấn Kiệt",
    rating: 4,
    comment:
      "Bài chia tình huống rõ ràng, phần cụm từ nhấn (chunk) rất hữu ích cho giao tiếp.",
    createdAt: "5 ngày trước",
  },
];

function loadLessonReviews(lessonKey) {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    return Array.isArray(all[lessonKey]) ? all[lessonKey] : DEFAULT_SAMPLE_REVIEWS;
  } catch {
    return DEFAULT_SAMPLE_REVIEWS;
  }
}

function saveLessonReviews(lessonKey, reviews) {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[lessonKey] = reviews;
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}

function SentenceLessonDetail() {
  const navigate = useNavigate();
  const { topicId, lessonId } = useParams();

  const [remoteTopic, setRemoteTopic] = useState(null);
  const [remoteStandalone, setRemoteStandalone] = useState(null);
  const [doneLessons] = useState(() => loadDoneLessons());
  const [showAllSentences, setShowAllSentences] = useState(false);

  const reviewStorageKey = `${topicId}__${lessonId}`;
  const [reviews, setReviews] = useState([]);
  const [myRating, setMyRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setReviews(loadLessonReviews(reviewStorageKey));
  }, [reviewStorageKey]);

  useEffect(() => {
    let active = true;
    if (!topicId) return;

    if (topicId === STANDALONE_TOPIC_KEY) {
      if (!lessonId) return;
      fetchStandaloneTypingLesson(lessonId)
        .then((lessonData) => {
          if (active && lessonData) {
            setRemoteStandalone({
              topic: {
                id: STANDALONE_TOPIC_KEY,
                slug: STANDALONE_TOPIC_KEY,
                title: "Bài học tự tạo",
                titleVi: "Bài lẻ",
                lessons: [lessonData],
              },
              lesson: lessonData,
            });
          }
        })
        .catch(() => {
          // Fallback to local storage
        });
      return () => {
        active = false;
      };
    }

    fetchPublishedTypingTopicDetail(topicId)
      .then((data) => {
        if (active && data) setRemoteTopic(data);
      })
      .catch(() => {
        // Fallback to local seed
      });

    return () => {
      active = false;
    };
  }, [topicId, lessonId]);

  const standaloneMatch = useMemo(
    () =>
      topicId === STANDALONE_TOPIC_KEY
        ? remoteStandalone || findUserStandaloneLesson(lessonId)
        : null,
    [topicId, remoteStandalone, lessonId]
  );

  const topic = useMemo(
    () =>
      standaloneMatch?.topic ||
      remoteTopic ||
      TOPICS.find((t) => t.slug === topicId || String(t.id) === String(topicId)) ||
      findUserTopic(topicId),
    [standaloneMatch, remoteTopic, topicId]
  );

  const lesson = useMemo(
    () =>
      standaloneMatch?.lesson ||
      topic?.lessons?.find(
        (l) => l.slug === lessonId || String(l.id) === String(lessonId)
      ),
    [standaloneMatch, topic, lessonId]
  );

  const isNumericBackendLesson = typeof lesson?.id === "number";

  useEffect(() => {
    let active = true;
    if (!lesson) return;
    if (isNumericBackendLesson && (lesson.visibility || topic?.visibility) !== "PRIVATE") {
      fetchTypingLessonReviews(lesson.id)
        .then((data) => {
          if (active && Array.isArray(data)) {
            setReviews(data);
          }
        })
        .catch(() => {
          if (active) setReviews(loadLessonReviews(reviewStorageKey));
        });
    } else {
      setReviews(loadLessonReviews(reviewStorageKey));
    }
    return () => {
      active = false;
    };
  }, [lesson?.id, isNumericBackendLesson, lesson?.visibility, topic?.visibility, reviewStorageKey]);

  const parts = useMemo(() => extractLessonParts(lesson), [lesson]);
  const [selectedPart, setSelectedPart] = useState("ALL");

  useEffect(() => {
    if (parts.length > 1) {
      setSelectedPart(parts[0].partNumber);
    } else {
      setSelectedPart("ALL");
    }
  }, [parts, lessonId]);

  const previewSentences = useMemo(() => {
    const list = lesson?.sentences || [];
    if (selectedPart === "ALL" || parts.length <= 1) return list;
    return list.filter((s) => (s.partNumber || 1) === Number(selectedPart));
  }, [lesson, selectedPart, parts.length]);

  const visibleSentences = showAllSentences
    ? previewSentences
    : previewSentences.slice(0, 6);

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  if (!topic || !lesson) {
    return (
      <div className={c("page")}>
        <div className={c("headerCard")}>
          <div>
            <h1 className={c("pageTitle")}>Không tìm thấy bài học</h1>
            <p className={c("pageDesc")}>
              Bài học bạn chọn không tồn tại hoặc đã bị xoá.
            </p>
          </div>
          <button
            type="button"
            className={c("btn", "btnPrimary")}
            onClick={() => navigate("/sentence-typing")}
          >
            <ArrowLeftIcon size={16} /> Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const isStandalone = topic.slug === STANDALONE_TOPIC_KEY;
  const authorName = lesson.authorName || topic.authorName || "Bunary";
  const visibility = lesson.visibility || topic.visibility || "SYSTEM";
  const isDone = Boolean(lesson.done) || doneLessons.has(String(lesson.id));
  const totalSentences = lesson.sentences?.length || 0;

  const goPractice = (mode) => {
    const tKey = topic.slug || topic.id;
    const lKey = lesson.slug || lesson.id;
    const partQuery =
      selectedPart && selectedPart !== "ALL" ? `&part=${selectedPart}` : "";
    navigate(`/sentence-typing/${tKey}/${lKey}/practice?mode=${mode}${partQuery}`);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || submittingReview) return;

    if (isNumericBackendLesson) {
      setSubmittingReview(true);
      try {
        const created = await postTypingLessonReview(lesson.id, {
          rating: myRating,
          comment: commentText.trim(),
        });
        if (created) {
          setReviews((prev) => [created, ...prev]);
          setCommentText("");
          return;
        }
      } catch {
        // Fallback to local if offline
      } finally {
        setSubmittingReview(false);
      }
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      authorName: "Bạn",
      rating: myRating,
      comment: commentText.trim(),
      createdAt: "Vừa xong",
      isOwner: true,
    };
    const next = [newReview, ...reviews];
    setReviews(next);
    saveLessonReviews(reviewStorageKey, next);
    setCommentText("");
  };

  const handleDeleteReview = async (reviewId) => {
    if (isNumericBackendLesson && typeof reviewId === "number") {
      try {
        await deleteTypingLessonReview(reviewId);
      } catch {
        return;
      }
    }
    const next = reviews.filter((r) => r.id !== reviewId);
    setReviews(next);
    if (!isNumericBackendLesson) {
      saveLessonReviews(reviewStorageKey, next);
    }
  };

  const formatReviewTime = (val) => {
    if (!val) return "";
    if (typeof val === "string" && !val.includes("T")) return val;
    try {
      return new Date(val).toLocaleDateString("vi-VN");
    } catch {
      return "";
    }
  };

  const toneClass =
    lesson.group === "BEGINNER"
      ? "toneBeginner"
      : lesson.group === "ADVANCED"
      ? "toneAdvanced"
      : "toneIntermediate";

  return (
    <div className={c("page")}>
      {/* Top nav */}
      <div className={c("topNavRow")}>
        <button
          type="button"
          className={c("btn")}
          onClick={() =>
            navigate(
              isStandalone
                ? "/sentence-typing"
                : `/sentence-typing/${topic.slug || topic.id}`
            )
          }
        >
          <ArrowLeftIcon size={16} />
          {isStandalone ? "Tất cả chủ đề" : `Quay lại ${topic.title}`}
        </button>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {Number.isFinite(Number(lesson.id)) && (
            <SaveToCollectionButton
              itemType="TYPING_LESSON"
              itemId={Number(lesson.id)}
              title={lesson.title}
              className={c("btn")}
            />
          )}
          <button
            type="button"
            className={c("btn")}
            onClick={() =>
              downloadJsonFile(
                `${lesson.slug || lesson.id}-lesson.json`,
                buildExportLessonPayload(lesson)
              )
            }
          >
            <Download size={15} /> Export JSON
          </button>
          <button
            type="button"
            className={c("btn", "btnPrimary")}
            onClick={() => goPractice("shadow")}
          >
            <Play size={14} fill="currentColor" /> Bắt đầu học ngay
          </button>
        </div>
      </div>

      {/* 1. Header Lesson Detail */}
      <div className={c("lessonDetailHero")}>
        <div className={c("lessonDetailTopBadges")}>
          <span className={c("cefrBadge", toneClass)}>
            {lesson.cefr || "B1"}
          </span>
          <span className={c("miniChip")}>{totalSentences} câu</span>
          {parts.length > 1 && (
            <span className={c("miniChip")}>{parts.length} tình huống</span>
          )}
          {visibility === "PUBLIC" && (
            <span className={c("visBadgePublic")}>
              <Globe size={11} /> Public
            </span>
          )}
          {visibility === "PRIVATE" && (
            <span className={c("visBadgePrivate")}>
              <Lock size={11} /> Private
            </span>
          )}
          {isDone && (
            <span className={c("visBadgePublic")}>✓ Đã hoàn thành</span>
          )}
        </div>

        <h1 className={c("lessonDetailTitle")}>{lesson.title}</h1>

        <div className={c("lessonDetailMetaRow")}>
          <div className={c("authorBadgeBox")}>
            <span className={c("authorAvatar")}>
              <User size={14} />
            </span>
            <span>
              Tác giả: <strong>{authorName}</strong>
            </span>
          </div>

          {visibility !== "PRIVATE" && (
            <div className={c("ratingSummaryPill")}>
              <Star size={14} fill="#f59e0b" color="#f59e0b" />
              <strong>{avgRating}</strong>
              <span>({reviews.length} đánh giá)</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Chọn tình huống & Chế độ học */}
      <section className={c("detailSectionCard")}>
        <div className={c("detailSectionHeader")}>
          <div>
            <h2 className={c("sectionTitle")}>
              Chọn tình huống & Chế độ luyện tập
            </h2>
            <p className={c("sectionSubtitle")}>
              Chọn tình huống muốn luyện rồi bấm thẳng vào chế độ để bắt đầu gõ.
            </p>
          </div>
        </div>

        {parts.length > 1 && (
          <div style={{ marginBottom: 18 }}>
            <div className={c("dialogSectionLabel")}>1. Chọn tình huống</div>
            <div className={c("dialogParts")}>
              {parts.map((p) => {
                const num = String(p.partNumber).padStart(2, "0");
                return (
                  <button
                    key={p.partNumber}
                    type="button"
                    className={c("dialogPartBtn", {
                      dialogPartActive:
                        String(selectedPart) === String(p.partNumber),
                    })}
                    onClick={() => setSelectedPart(p.partNumber)}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "#0369a1",
                        marginBottom: 2,
                      }}
                    >
                      <span>Tình huống {num}</span>
                      <span>{p.count} câu</span>
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      {p.title}
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                className={c("dialogPartBtn", {
                  dialogPartActive: selectedPart === "ALL",
                })}
                onClick={() => setSelectedPart("ALL")}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: "#64748b",
                    marginBottom: 2,
                  }}
                >
                  <span>Toàn bộ bài</span>
                  <span>{totalSentences} câu</span>
                </div>
                <div
                  style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}
                >
                  Luyện tất cả tình huống
                </div>
              </button>
            </div>
          </div>
        )}

        <div className={c("dialogSectionLabel")}>
          {parts.length > 1 ? "2. Chọn chế độ luyện" : "Chọn chế độ luyện"}
        </div>

        <div className={c("dialogModes")}>
          {LEARNING_MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                className={c("dialogModeCard", "detailModeCard")}
                onClick={() => goPractice(m.id)}
              >
                <div className={c("dialogModeTop")}>
                  <span className={c("dialogModeTitle")}>
                    <span className={c("detailModeIcon")}>
                      <Icon size={16} />
                    </span>
                    {m.label}
                  </span>
                  <span className={c("cefrBadge", m.tone)}>{m.badge}</span>
                </div>
                <div className={c("dialogModeDesc")}>{m.desc}</div>
              </button>
            );
          })}

          <button
            type="button"
            className={c("dialogModeCard", "dialogModeTest", "detailModeTest")}
            onClick={() => goPractice("test")}
          >
            <div className={c("dialogModeTop")}>
              <span className={c("dialogModeTitle")}>
                <span className={c("detailModeIcon", "detailModeIconTest")}>
                  <BadgeCheckIcon size={17} color="#b45309" />
                </span>
                Làm Bài Kiểm Tra ({lesson.passAccuracy || 80}% để đạt)
              </span>
              <span className={c("cefrBadge", "toneIntermediate")}>
                Đạt ≥ {lesson.passAccuracy || 80}% → Hoàn thành
              </span>
            </div>
            <div
              className={c("dialogModeDesc")}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <span>
                Gõ tự do từ nghĩa Việt, không gợi ý và không bỏ qua câu để đánh dấu hoàn thành bài học.
              </span>
              <ArrowRightIcon size={16} color="#b45309" />
            </div>
          </button>
        </div>
      </section>

      {/* 3. Xem trước danh sách câu */}
      <section className={c("detailSectionCard")}>
        <div className={c("detailSectionHeader")}>
          <div>
            <h2 className={c("sectionTitle")}>
              Xem trước nội dung ({previewSentences.length} câu)
            </h2>
            <p className={c("sectionSubtitle")}>
              Lướt qua các mẫu câu có trong bài trước khi bắt đầu luyện gõ.
            </p>
          </div>
          {previewSentences.length > 6 && (
            <button
              type="button"
              className={c("btn")}
              onClick={() => setShowAllSentences((v) => !v)}
            >
              {showAllSentences
                ? "Thu gọn"
                : `Xem tất cả ${previewSentences.length} câu`}
            </button>
          )}
        </div>

        <div className={c("previewSentenceList")}>
          {visibleSentences.map((s, idx) => (
            <div key={s.id || idx} className={c("previewSentenceItem")}>
              <span className={c("previewSentenceIdx")}>{idx + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className={c("previewSentenceEn")}>{s.en}</div>
                {s.vi && <div className={c("previewSentenceVi")}>{s.vi}</div>}
              </div>
              {s.chunk && <span className={c("miniChip")}>{s.chunk}</span>}
            </div>
          ))}
        </div>
      </section>

      {/* 4. Đánh giá & Bình luận */}
      <section className={c("detailSectionCard")}>
        <div className={c("detailSectionHeader")}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <MessageSquare size={18} color="#0369a1" />
            <h2 className={c("sectionTitle")}>
              Đánh giá &amp; Bình luận ({reviews.length})
            </h2>
          </div>
        </div>

        {visibility === "PRIVATE" ? (
          <div className={c("emptyUgcBox")} style={{ padding: 24 }}>
            Bài học đang ở chế độ <strong>Private</strong>. Chuyển sang{" "}
            <strong>Public</strong> để nhận đánh giá và bình luận từ cộng đồng.
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmitReview} className={c("reviewFormBox")}>
              <div className={c("starPickerRow")}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#334155" }}>
                  Đánh giá của bạn:
                </span>
                <div style={{ display: "flex", gap: 4 }}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || myRating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        className={c("starBtn")}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setMyRating(star)}
                        aria-label={`${star} sao`}
                      >
                        <Star
                          size={18}
                          fill={active ? "#f59e0b" : "none"}
                          color={active ? "#f59e0b" : "#94a3b8"}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={c("reviewInputRow")}>
                <textarea
                  rows={2}
                  className={c("formTextarea")}
                  placeholder="Chia sẻ cảm nhận của bạn về bài luyện viết này..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button
                  type="submit"
                  className={c("btn", "btnPrimary")}
                  disabled={!commentText.trim() || submittingReview}
                >
                  <Send size={14} /> {submittingReview ? "Đang gửi..." : "Gửi"}
                </button>
              </div>
            </form>

            <div className={c("reviewList")}>
              {reviews.length === 0 ? (
                <div className={c("emptyUgcBox")} style={{ padding: 20 }}>
                  Chưa có đánh giá nào. Hãy là người đầu tiên nhận xét bài học này!
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className={c("reviewItem")}>
                    <div className={c("reviewItemTop")}>
                      <div className={c("authorBadgeBox")}>
                        <span className={c("authorAvatar")}>
                          <User size={13} />
                        </span>
                        <strong>{rev.authorName || rev.author || "Người dùng"}</strong>
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          · {formatReviewTime(rev.createdAt)}
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ display: "flex", gap: 2 }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={13}
                              fill={s <= rev.rating ? "#f59e0b" : "none"}
                              color={s <= rev.rating ? "#f59e0b" : "#cbd5e1"}
                            />
                          ))}
                        </div>
                        {rev.isOwner && (
                          <button
                            type="button"
                            className={c("iconDangerBtn")}
                            title="Xoá đánh giá"
                            onClick={() => handleDeleteReview(rev.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className={c("reviewCommentText")}>{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default SentenceLessonDetail;
