import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import classNames from "classnames/bind";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight } from "@fortawesome/free-solid-svg-icons";
import { Clock, MessageSquareText, Play } from "lucide-react";
import Button from "@components/Button/Button";
import { fetchYtLessons } from "../../services/ytLessonApi";
import styles from "./YtLessonSlider.module.css";

const c = classNames.bind(styles);

function formatDuration(seconds = 0) {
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

function YtLessonSlider({ className }) {
  const navigate = useNavigate();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [itemsPerPage, setItemsPerPage] = useState(3);
  const [currentPage, setCurrentPage] = useState(0);
  const [anim, setAnim] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchYtLessons({ page: 0, size: 12 })
      .then((pageData) => {
        if (!active) return;
        setLessons(Array.isArray(pageData?.content) ? pageData.content : []);
      })
      .catch(() => {
        if (!active) return;
        setLessons([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateItems = () => {
      const w = window.innerWidth;
      if (w <= 768) setItemsPerPage(1);
      else if (w <= 1200) setItemsPerPage(2);
      else setItemsPerPage(3);
    };
    updateItems();
    window.addEventListener("resize", updateItems);
    return () => window.removeEventListener("resize", updateItems);
  }, []);

  const totalPages = Math.ceil(lessons.length / itemsPerPage);

  useEffect(() => {
    if (totalPages > 0 && currentPage >= totalPages) {
      setCurrentPage(0);
    }
  }, [totalPages, currentPage]);

  const changePage = (nextIdx, direction) => {
    setAnim(direction);
    setTimeout(() => {
      setCurrentPage(nextIdx);
      setAnim("fade-in");
    }, 250);
  };

  const nextPage = () => {
    if (totalPages <= 1) return;
    changePage((currentPage + 1) % totalPages, "fade-left");
  };

  const prevPage = () => {
    if (totalPages <= 1) return;
    changePage((currentPage - 1 + totalPages) % totalPages, "fade-right");
  };

  if (loading) {
    return (
      <div className={c("ytLessonSlider", className)}>
        <div className={c("fadeWrapper")}>
          {Array.from({ length: itemsPerPage }).map((_, i) => (
            <div className={c("item")} key={i}>
              <div className={c("skeletonCard")}>
                <div className={c("skeletonThumb")} />
                <div className={c("skeletonBody")}>
                  <div className={c("skeletonLine", "short")} />
                  <div className={c("skeletonLine")} />
                  <div className={c("skeletonLine", "medium")} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className={c("emptyState")}>
        Chưa có bài học video nào.
      </div>
    );
  }

  const start = currentPage * itemsPerPage;
  const visible = lessons.slice(start, start + itemsPerPage);

  return (
    <div className={c("ytLessonSlider", className)}>
      {totalPages > 1 && (
        <>
          <Button
            className={c("btn-leftArrow")}
            onClick={prevPage}
            variant="outline"
            icon={<FontAwesomeIcon icon={faAngleLeft} size="lg" />}
          />
          <Button
            className={c("btn-rightArrow")}
            onClick={nextPage}
            variant="outline"
            icon={<FontAwesomeIcon icon={faAngleRight} size="lg" />}
          />
        </>
      )}

      <div className={c("fadeWrapper", anim)}>
        {visible.map((lesson) => (
          <div className={c("item")} key={lesson.id}>
            <div
              className={c("card")}
              onClick={() => navigate(`/yt-lessons/${lesson.id}`)}
            >
              <div className={c("thumbWrap")}>
                <img
                  src={lesson.thumbnailUrl}
                  alt={lesson.title}
                  className={c("thumb")}
                  loading="lazy"
                />
                <span className={c("durationBadge")}>
                  <Clock size={12} />
                  {formatDuration(lesson.durationSeconds)}
                </span>
                <div className={c("playOverlay")}>
                  <div className={c("playBtn")}>
                    <Play size={22} fill="currentColor" />
                  </div>
                </div>
              </div>

              <div className={c("cardBody")}>
                <div className={c("metaTop")}>
                  <span
                    className={c(
                      "levelBadge",
                      `badge-${getLevelTone(lesson.level)}`
                    )}
                  >
                    {lesson.level}
                  </span>
                  <span className={c("topicTag")}>{lesson.topic}</span>
                </div>
                <h3 className={c("cardTitle")}>{lesson.title}</h3>
                <div className={c("cardFooter")}>
                  <span className={c("channel")}>{lesson.channelName}</span>
                  <span className={c("sentenceCount")}>
                    <MessageSquareText size={14} />
                    {lesson.sentenceCount} câu
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className={c("dots")}>
          {Array.from({ length: totalPages }).map((_, i) => (
            <div
              key={i}
              className={c("dot", { active: i === currentPage })}
              onClick={() => {
                if (i === currentPage) return;
                changePage(i, i > currentPage ? "fade-left" : "fade-right");
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default YtLessonSlider;
