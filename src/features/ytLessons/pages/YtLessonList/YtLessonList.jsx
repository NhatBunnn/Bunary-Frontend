import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import classNames from "classnames/bind";
import {
  BookOpen,
  Brain,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Clock,
  Compass,
  Cpu,
  Film,
  Filter,
  FlaskConical,
  Gamepad2,
  Globe2,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Leaf,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Mic,
  Newspaper,
  Plane,
  Play,
  Radio,
  Rocket,
  Search,
  Shirt,
  Smile,
  Sparkles,
  TrendingUp,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import styles from "./YtLessonList.module.css";
import { fetchYtLessons } from "../../services/ytLessonApi";

const cx = classNames.bind(styles);

const LEVEL_OPTIONS = [
  { key: "ALL", label: "Tất cả", matches: null },
  { key: "A1-A2", label: "A1–A2", matches: ["A1", "A2"] },
  { key: "B1-B2", label: "B1–B2", matches: ["B1", "B2"] },
  { key: "C1-C2", label: "C1–C2", matches: ["C1", "C2"] },
];

const TOPIC_CATEGORIES = [
  {
    title: "KIẾN THỨC & KHÁM PHÁ",
    items: [
      { key: "Science", label: "Khoa học", icon: FlaskConical },
      { key: "Technology", label: "Công nghệ", icon: Cpu },
      { key: "History", label: "Lịch sử", icon: Landmark },
      { key: "Space", label: "Vũ trụ", icon: Rocket },
      { key: "Nature", label: "Thiên nhiên", icon: Leaf },
      { key: "Psychology", label: "Tâm lý học", icon: Brain },
    ],
  },
  {
    title: "ĐỜI SỐNG",
    items: [
      { key: "Daily Life", label: "Đời sống", icon: Home },
      { key: "Conversation", label: "Giao tiếp", icon: MessageCircle },
      { key: "Food", label: "Ẩm thực", icon: Utensils },
      { key: "Health", label: "Sức khỏe", icon: HeartPulse },
      { key: "Relationships", label: "Các mối quan hệ", icon: Heart },
      { key: "Fashion", label: "Thời trang", icon: Shirt },
    ],
  },
  {
    title: "CÔNG VIỆC & TÀI CHÍNH",
    items: [
      { key: "Business", label: "Kinh doanh", icon: Briefcase },
      { key: "Finance", label: "Tài chính", icon: Wallet },
      { key: "Career", label: "Nghề nghiệp", icon: TrendingUp },
      { key: "Self-Development", label: "Phát triển bản thân", icon: Sparkles },
    ],
  },
  {
    title: "GIẢI TRÍ & VĂN HÓA",
    items: [
      { key: "Movies & Music", label: "Phim ảnh & Âm nhạc", icon: Film },
      { key: "Gaming", label: "Trò chơi", icon: Gamepad2 },
      { key: "Comedy", label: "Hài hước", icon: Smile },
      { key: "Pop Culture", label: "Văn hóa đại chúng", icon: Globe2 },
      { key: "Storytelling", label: "Kể chuyện", icon: BookOpen },
    ],
  },
  {
    title: "THẾ GIỚI & DU LỊCH",
    items: [
      { key: "World News", label: "Tin tức thế giới", icon: Newspaper },
      { key: "Travel", label: "Du lịch", icon: Plane },
      { key: "Culture", label: "Văn hóa", icon: Compass },
      { key: "Environment", label: "Môi trường", icon: Leaf },
    ],
  },
  {
    title: "HỌC TẬP & TRUYỀN CẢM HỨNG",
    items: [
      { key: "TED Talks", label: "Diễn thuyết", icon: Megaphone },
      { key: "Podcasts", label: "Podcast", icon: Radio },
      { key: "Interviews", label: "Phỏng vấn", icon: Mic },
      { key: "Education", label: "Giáo dục", icon: GraduationCap },
      { key: "Documentary", label: "Phim tài liệu", icon: Clapperboard },
    ],
  },
];

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getLevelTone(level) {
  if (level === "A1" || level === "A2") return "basic";
  if (level === "B1" || level === "B2") return "intermediate";
  if (level === "C1" || level === "C2") return "advanced";
  return "intermediate";
}

function YtLessonList() {
  const navigate = useNavigate();
  const popoverRef = useRef(null);

  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("ALL");
  const [selectedTopic, setSelectedTopic] = useState("ALL");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const loadLessons = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const pageData = await fetchYtLessons({ size: 50 });
      setLessons(Array.isArray(pageData?.content) ? pageData.content : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Không tải được danh sách bài học từ server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLessons();
  }, [loadLessons]);

  useEffect(() => {
    if (!isFilterOpen) return undefined;
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFilterOpen]);

  const topicCounts = useMemo(() => {
    const counts = {};
    for (const lesson of lessons) {
      counts[lesson.topic] = (counts[lesson.topic] || 0) + 1;
    }
    return counts;
  }, [lessons]);

  const selectedTopicLabel = useMemo(() => {
    if (selectedTopic === "ALL") return null;
    for (const cat of TOPIC_CATEGORIES) {
      const found = cat.items.find((i) => i.key === selectedTopic);
      if (found) return found.label;
    }
    return selectedTopic;
  }, [selectedTopic]);

  const filteredLessons = useMemo(() => {
    const levelObj = LEVEL_OPTIONS.find((l) => l.key === selectedLevel);
    const levelMatches = levelObj?.matches || null;

    return lessons.filter((lesson) => {
      const matchKeyword =
        !keyword.trim() ||
        lesson.title?.toLowerCase().includes(keyword.toLowerCase()) ||
        lesson.channelName?.toLowerCase().includes(keyword.toLowerCase());
      const matchLevel =
        !levelMatches || levelMatches.includes(lesson.level);
      const matchTopic =
        selectedTopic === "ALL" || lesson.topic === selectedTopic;
      return matchKeyword && matchLevel && matchTopic;
    });
  }, [lessons, keyword, selectedLevel, selectedTopic]);

  const activeFilterCount =
    (selectedLevel !== "ALL" ? 1 : 0) + (selectedTopic !== "ALL" ? 1 : 0);

  const resetFilters = () => {
    setSelectedLevel("ALL");
    setSelectedTopic("ALL");
  };

  return (
    <div className={cx("page")}>
      <div className={cx("header")}>
        <h1 className={cx("title")}>
          <Sparkles size={22} className={cx("titleIcon")} />
          Học tiếng Anh qua Video YouTube
        </h1>
        <p className={cx("subtitle")}>
          Luyện nghe song ngữ, highlight từng từ theo thời gian thực, phiên âm IPA và chép chính tả.
        </p>
      </div>

      {/* Compact Toolbar */}
      <div className={cx("toolbar")}>
        <div className={cx("filterAnchor")} ref={popoverRef}>
          <button
            type="button"
            className={cx("filterTrigger", {
              open: isFilterOpen,
              hasFilter: activeFilterCount > 0,
            })}
            onClick={() => setIsFilterOpen((v) => !v)}
          >
            <Filter size={15} />
            <span>Chọn chủ đề &amp; độ khó</span>
            {activeFilterCount > 0 && (
              <span className={cx("countBadge")}>{activeFilterCount}</span>
            )}
            {isFilterOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {isFilterOpen && (
            <div className={cx("popover")}>
              <div className={cx("popoverArrow")} />
              <div className={cx("popoverHeader")}>
                <span className={cx("popoverTitle")}>BỘ LỌC</span>
                <button
                  type="button"
                  className={cx("clearAllBtn")}
                  onClick={resetFilters}
                  disabled={activeFilterCount === 0}
                >
                  Xoá hết bộ lọc
                </button>
              </div>

              <div className={cx("popoverBody")}>
                {/* Độ khó */}
                <div className={cx("section")}>
                  <div className={cx("sectionLabel")}>ĐỘ KHÓ</div>
                  <div className={cx("levelSegment")}>
                    {LEVEL_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        className={cx("levelSegBtn", {
                          active: selectedLevel === opt.key,
                        })}
                        onClick={() => setSelectedLevel(opt.key)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Các nhóm chủ đề */}
                {TOPIC_CATEGORIES.map((category) => (
                  <div key={category.title} className={cx("section")}>
                    <div className={cx("sectionLabel")}>{category.title}</div>
                    <div className={cx("topicGrid")}>
                      {category.items.map((item) => {
                        const IconComp = item.icon || BookOpen;
                        const count = topicCounts[item.key] || 0;
                        const isActive = selectedTopic === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            className={cx("topicPill", { active: isActive })}
                            onClick={() => {
                              setSelectedTopic(isActive ? "ALL" : item.key);
                              setIsFilterOpen(false);
                            }}
                          >
                            <IconComp size={14} className={cx("topicIcon")} />
                            <span>{item.label}</span>
                            {count > 0 && (
                              <span className={cx("topicCount")}>{count}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active filter pills inline (gọn) */}
        {selectedLevel !== "ALL" && (
          <span className={cx("activeTag")}>
            {selectedLevel}
            <button
              type="button"
              onClick={() => setSelectedLevel("ALL")}
              className={cx("activeTagRemove")}
            >
              <X size={12} />
            </button>
          </span>
        )}
        {selectedTopicLabel && (
          <span className={cx("activeTag")}>
            {selectedTopicLabel}
            <button
              type="button"
              onClick={() => setSelectedTopic("ALL")}
              className={cx("activeTagRemove")}
            >
              <X size={12} />
            </button>
          </span>
        )}

        <div className={cx("searchBox")}>
          <Search size={16} className={cx("searchIcon")} />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm video hoặc kênh..."
            className={cx("searchInput")}
          />
        </div>
      </div>

      {/* Grid Cards */}
      {loading ? (
        <div className={cx("empty")}>
          <p>Đang tải danh sách bài học...</p>
        </div>
      ) : error ? (
        <div className={cx("empty")}>
          <p>{error}</p>
          <button
            type="button"
            className={cx("emptyResetBtn")}
            onClick={loadLessons}
          >
            Thử lại
          </button>
        </div>
      ) : (
        <>
          <div className={cx("grid")}>
            {filteredLessons.map((lesson) => (
              <div
                key={lesson.id}
                className={cx("card")}
                onClick={() => navigate(`/yt-lessons/${lesson.id}`)}
              >
                <div className={cx("thumbWrap")}>
                  <img
                    src={lesson.thumbnailUrl}
                    alt={lesson.title}
                    className={cx("thumb")}
                    loading="lazy"
                  />
                  <span className={cx("durationBadge")}>
                    <Clock size={12} />
                    {formatDuration(lesson.durationSeconds)}
                  </span>
                  <div className={cx("playOverlay")}>
                    <div className={cx("playBtn")}>
                      <Play size={22} fill="currentColor" />
                    </div>
                  </div>
                </div>

                <div className={cx("cardBody")}>
                  <div className={cx("metaTop")}>
                    <span
                      className={cx(
                        "levelBadge",
                        `badge-${getLevelTone(lesson.level)}`
                      )}
                    >
                      {lesson.level}
                    </span>
                    <span className={cx("topicTag")}>{lesson.topic}</span>
                  </div>
                  <h3 className={cx("cardTitle")}>{lesson.title}</h3>
                  <div className={cx("cardFooter")}>
                    <span className={cx("channel")}>{lesson.channelName}</span>
                    <span className={cx("sentenceCount")}>
                      <MessageSquareText size={14} />
                      {lesson.sentenceCount} câu
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredLessons.length === 0 && (
            <div className={cx("empty")}>
              <p>
                {lessons.length === 0
                  ? "đng bị youtube khóa mõm chưa trộm video được ahihi hú hú"
                  : "Không tìm thấy bài học phù hợp."}
              </p>
              {(activeFilterCount > 0 || keyword.trim()) && (
                <button
                  type="button"
                  className={cx("emptyResetBtn")}
                  onClick={() => {
                    resetFilters();
                    setKeyword("");
                  }}
                >
                  Xem tất cả bài học
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default YtLessonList;
