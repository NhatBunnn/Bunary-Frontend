import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, ChevronRight } from "lucide-react";
import styles from "./TodayPlanCard.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

const INITIAL_ITEMS = [
  { id: 1, label: "10 thẻ Flashcard", duration: "5p", done: true },
  { id: 2, label: "1 bài Học qua Video", duration: "10p", done: false },
  { id: 3, label: "1 bài Kiểm tra nhanh", duration: "5p", done: false },
];

function TodayPlanCard() {
  const [items, setItems] = useState(INITIAL_ITEMS);

  const doneCount = items.filter((item) => item.done).length;
  const pct = Math.round((doneCount / items.length) * 100);

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  return (
    <section className={c("todayPlanCard")}>
      <div className={c("topRow")}>
        <div className={c("titleGroup")}>
          <span className={c("iconBox")}>
            <CalendarCheck size={16} />
          </span>
          <div>
            <div className={c("title")}>Lịch học hôm nay</div>
            <div className={c("subtitle")}>
              {doneCount}/{items.length} hoạt động để giữ Streak
            </div>
          </div>
        </div>

        <Link to="/study-plan" className={c("planLink")}>
          <span>Chỉnh lịch tuần</span>
          <ChevronRight size={15} />
        </Link>
      </div>

      <div className={c("progressTrack")}>
        <div className={c("progressFill")} style={{ width: `${pct}%` }} />
      </div>

      <div className={c("chipList")}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => toggleItem(item.id)}
            className={c("chip", { done: item.done })}
          >
            <span className={c("checkDot", { checked: item.done })}>
              {item.done && <Check size={11} strokeWidth={2.5} />}
            </span>
            <span className={c("chipLabel")}>{item.label}</span>
            <span className={c("chipTime")}>{item.duration}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default TodayPlanCard;
