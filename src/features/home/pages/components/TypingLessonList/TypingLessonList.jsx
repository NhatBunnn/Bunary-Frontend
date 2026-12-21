import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Keyboard, ArrowRight, CheckCircle2, FileText } from "lucide-react";
import styles from "./TypingLessonList.module.css";
import { bindClass } from "@/utils/classnames";
import { fetchPublishedTypingTopics } from "@/features/sentenceTyping/services/typingApi";
import {
  LEVEL_INFO,
  TOPICS,
  loadDoneLessons,
} from "@/features/sentenceTyping/data/sentenceTypingData";

const c = bindClass(styles);

function TypingLessonList({ limit = 3 }) {
  const [topics, setTopics] = useState(TOPICS);
  const [loading, setLoading] = useState(true);
  const [doneLessons] = useState(() => loadDoneLessons());

  useEffect(() => {
    let active = true;
    fetchPublishedTypingTopics()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setTopics(data);
        }
      })
      .catch(() => {
        // Keep local TOPICS fallback
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const lessons = useMemo(() => {
    const items = [];
    for (const topic of topics) {
      const topicSlug = topic.slug || topic.id;
      const topicTitle = topic.titleVi || topic.vi || topic.title;
      for (const lesson of topic.lessons || []) {
        const lessonSlug = lesson.slug || lesson.id;
        if (!topicSlug || !lessonSlug) continue;
        const levelKey = (lesson.level || topic.level || "BEGINNER").toUpperCase();
        const levelMeta = LEVEL_INFO[levelKey] || LEVEL_INFO.BEGINNER;
        const sentenceCount =
          lesson.sentenceCount ??
          lesson.sentences?.length ??
          lesson.parts?.reduce((acc, p) => acc + (p.sentences?.length || 0), 0) ??
          0;
        const doneKey = `${topicSlug}:${lessonSlug}`;
        items.push({
          key: doneKey,
          topicSlug,
          lessonSlug,
          topicTitle,
          title: lesson.title || lesson.vi || "Bài luyện viết",
          subtitle: lesson.titleVi && lesson.title ? lesson.titleVi : lesson.description || topic.description || "",
          levelMeta,
          levelKey,
          sentenceCount,
          isDone: Boolean(doneLessons?.[doneKey] || doneLessons?.[lessonSlug]),
        });
      }
    }
    return items.slice(0, limit);
  }, [topics, doneLessons, limit]);

  if (loading && lessons.length === 0) {
    return (
      <div className={c("grid")}>
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className={c("skeletonCard")} />
        ))}
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className={c("emptyState")}>
        Chưa có bài luyện viết nào. Hãy tạo hoặc khám phá thêm trong mục Luyện viết.
      </div>
    );
  }

  return (
    <div className={c("grid")}>
      {lessons.map((item) => (
        <Link
          key={item.key}
          to={`/sentence-typing/${item.topicSlug}/${item.lessonSlug}`}
          className={c("card")}
        >
          <div className={c("cardTop")}>
            <span className={c("topicBadge")}>
              <Keyboard size={13} />
              <span>{item.topicTitle}</span>
            </span>
            <span className={c("levelBadge", item.levelKey.toLowerCase())}>
              {item.levelMeta.range}
            </span>
          </div>

          <div className={c("cardBody")}>
            <h3 className={c("cardTitle")}>{item.title}</h3>
            {item.subtitle && (
              <p className={c("cardDesc")}>{item.subtitle}</p>
            )}
          </div>

          <div className={c("cardFooter")}>
            <span className={c("meta")}>
              {item.isDone ? (
                <span className={c("doneTag")}>
                  <CheckCircle2 size={14} />
                  Đã hoàn thành
                </span>
              ) : (
                <span className={c("countTag")}>
                  <FileText size={14} />
                  {item.sentenceCount > 0 ? `${item.sentenceCount} câu` : "Luyện viết câu"}
                </span>
              )}
            </span>
            <span className={c("cta")}>
              Luyện ngay
              <ArrowRight size={14} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default TypingLessonList;
