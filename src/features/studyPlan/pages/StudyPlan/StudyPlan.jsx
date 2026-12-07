import { useState } from "react";
import {
  CalendarCheck,
  Check,
  Flame,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Coffee,
} from "lucide-react";
import styles from "./StudyPlan.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

const INITIAL_TODAY_TASKS = [
  {
    id: 1,
    title: "Ôn 10 thẻ Flashcard — Giao tiếp văn phòng",
    mode: "Flashcard",
    duration: "5 phút",
    done: true,
  },
  {
    id: 2,
    title: "Xem 1 bài Học qua Video — TED-Ed Sleep",
    mode: "Học qua Video",
    duration: "10 phút",
    done: false,
  },
  {
    id: 3,
    title: "Làm 1 bài Kiểm tra nhanh (10 từ)",
    mode: "Kiểm tra",
    duration: "5 phút",
    done: false,
  },
];

const INITIAL_WEEKLY_PLAN = [
  {
    day: "T2",
    full: "Thứ 2",
    isToday: true,
    rest: false,
    slots: ["Flashcard (5p)", "Học qua Video (10p)", "Kiểm tra (5p)"],
  },
  {
    day: "T3",
    full: "Thứ 3",
    isToday: false,
    rest: false,
    slots: ["Trắc nghiệm (10p)", "Bộ sưu tập (10p)"],
  },
  {
    day: "T4",
    full: "Thứ 4",
    isToday: false,
    rest: false,
    slots: ["Flashcard (5p)", "Học qua Video (15p)"],
  },
  {
    day: "T5",
    full: "Thứ 5",
    isToday: false,
    rest: false,
    slots: ["Kiểm tra gõ từ (10p)", "Trợ lý AI (10p)"],
  },
  {
    day: "T6",
    full: "Thứ 6",
    isToday: false,
    rest: false,
    slots: ["Flashcard (10p)", "Cộng đồng (5p)"],
  },
  {
    day: "T7",
    full: "Thứ 7",
    isToday: false,
    rest: false,
    slots: ["Ôn Bộ sưu tập (15p)"],
  },
  {
    day: "CN",
    full: "Chủ nhật",
    isToday: false,
    rest: true,
    slots: [],
  },
];

const SLOT_SUGGESTIONS = [
  "Flashcard (5p)",
  "Học qua Video (10p)",
  "Trắc nghiệm (10p)",
  "Kiểm tra gõ từ (10p)",
  "Ôn Bộ sưu tập (15p)",
];

function StudyPlan() {
  const [activeTab, setActiveTab] = useState("weekly"); // 'weekly' | 'auto'
  const [todayTasks, setTodayTasks] = useState(INITIAL_TODAY_TASKS);
  const [weeklyPlan, setWeeklyPlan] = useState(INITIAL_WEEKLY_PLAN);
  const [autoGoal, setAutoGoal] = useState("communication");
  const [autoMinutes, setAutoMinutes] = useState("20");
  const [autoDays, setAutoDays] = useState("weekdays");

  const doneCount = todayTasks.filter((t) => t.done).length;
  const progressPct = Math.round((doneCount / todayTasks.length) * 100);

  const toggleTask = (id) => {
    setTodayTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const toggleRestDay = (index) => {
    setWeeklyPlan((prev) =>
      prev.map((d, i) => {
        if (i !== index) return d;
        const nextRest = !d.rest;
        return {
          ...d,
          rest: nextRest,
          slots:
            !nextRest && d.slots.length === 0
              ? ["Flashcard (5p)", "Học qua Video (10p)"]
              : d.slots,
        };
      })
    );
  };

  const addSlot = (index) => {
    setWeeklyPlan((prev) =>
      prev.map((d, i) => {
        if (i !== index) return d;
        const nextSlot = SLOT_SUGGESTIONS[d.slots.length % SLOT_SUGGESTIONS.length];
        return { ...d, slots: [...d.slots, nextSlot] };
      })
    );
  };

  const handleGeneratePreview = (e) => {
    e.preventDefault();
    const presets = {
      communication: ["Flashcard (5p)", "Học qua Video (10p)", "Trợ lý AI (5p)"],
      ielts: ["Bộ sưu tập IELTS (10p)", "Kiểm tra gõ từ (10p)", "Học qua Video (10p)"],
      vocab: ["Flashcard (5p)", "Trắc nghiệm (5p)"],
    };
    const count = autoMinutes === "10" ? 1 : autoMinutes === "20" ? 2 : 3;
    const baseSlots = presets[autoGoal] || presets.communication;

    setWeeklyPlan((prev) =>
      prev.map((d, idx) => {
        let isRest = false;
        if (autoDays === "weekdays" && idx >= 5) isRest = true;
        if (autoDays === "mwf" && idx % 2 === 1) isRest = true;
        return {
          ...d,
          rest: isRest,
          slots: isRest ? [] : baseSlots.slice(0, count),
        };
      })
    );
    setActiveTab("weekly");
  };

  return (
    <div className={c("studyPlanPage")}>
      {/* Header */}
      <div className={c("pageHeader")}>
        <div>
          <div className={c("eyebrow")}>
            <CalendarCheck size={14} />
            <span>Kế hoạch & Chuỗi học</span>
          </div>
          <h1 className={c("title")}>Lịch học cá nhân</h1>
          <p className={c("subtitle")}>
            Sắp xếp lộ trình hằng ngày để giữ nhịp học đều và bảo vệ Streak.
          </p>
        </div>

        <div className={c("streakCard")}>
          <div className={c("streakIconWrap")}>
            <Flame size={20} />
          </div>
          <div>
            <div className={c("streakLabel")}>Chuỗi hiện tại</div>
            <div className={c("streakValue")}>14 ngày</div>
          </div>
        </div>
      </div>

      {/* Today's Checklist */}
      <section className={c("card")}>
        <div className={c("cardHeader")}>
          <div>
            <h2 className={c("sectionTitle")}>Mục tiêu hôm nay</h2>
            <p className={c("sectionDesc")}>
              Hoàn thành {doneCount}/{todayTasks.length} hoạt động để giữ chuỗi
              học hôm nay.
            </p>
          </div>
          <span className={c("progressPill")}>{progressPct}%</span>
        </div>

        <div className={c("progressTrack")}>
          <div
            className={c("progressFill")}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className={c("taskGrid")}>
          {todayTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTask(task.id)}
              className={c("taskItem", { done: task.done })}
            >
              <span className={c("checkbox", { checked: task.done })}>
                {task.done && <Check size={13} strokeWidth={2.5} />}
              </span>
              <div className={c("taskBody")}>
                <div className={c("taskTitle")}>{task.title}</div>
                <div className={c("taskMeta")}>
                  <span className={c("modeTag")}>{task.mode}</span>
                  <span>{task.duration}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tabs */}
      <div className={c("tabBar")}>
        <button
          type="button"
          onClick={() => setActiveTab("weekly")}
          className={c("tabBtn", { active: activeTab === "weekly" })}
        >
          <SlidersHorizontal size={15} />
          <span>Lịch tuần & Tự chỉnh</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("auto")}
          className={c("tabBtn", { active: activeTab === "auto" })}
        >
          <Sparkles size={15} />
          <span>Tự động soạn lịch</span>
        </button>
      </div>

      {activeTab === "weekly" ? (
        <section className={c("weekGrid")}>
          {weeklyPlan.map((d, idx) => (
            <div
              key={d.day}
              className={c("dayCard", { isToday: d.isToday, isRest: d.rest })}
            >
              <div className={c("dayTop")}>
                <div className={c("dayHeader")}>
                  <div>
                    <div className={c("dayShort")}>{d.day}</div>
                    <div className={c("dayFull")}>{d.full}</div>
                  </div>
                  {d.isToday && <span className={c("todayBadge")}>Hôm nay</span>}
                </div>

                {d.rest ? (
                  <div className={c("restBox")}>
                    <Coffee size={15} />
                    <span>Ngày nghỉ (vẫn giữ Streak)</span>
                  </div>
                ) : (
                  <div className={c("slotList")}>
                    {d.slots.map((slot, sIdx) => (
                      <div key={sIdx} className={c("slotChip")}>
                        {slot}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={c("dayActions")}>
                {!d.rest && (
                  <button
                    type="button"
                    onClick={() => addSlot(idx)}
                    className={c("dayActionBtn", "primaryAction")}
                  >
                    <Plus size={13} />
                    <span>Thêm bài</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleRestDay(idx)}
                  className={c("dayActionBtn")}
                >
                  {d.rest ? "Bật ngày học" : "Đặt ngày nghỉ"}
                </button>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <form onSubmit={handleGeneratePreview} className={c("card", "autoForm")}>
          <div>
            <h2 className={c("sectionTitle")}>Thiết lập lịch tự động</h2>
            <p className={c("sectionDesc")}>
              Chọn mục tiêu và quỹ thời gian để xem trước gợi ý phân bổ cho cả
              tuần.
            </p>
          </div>

          <div className={c("formGrid")}>
            <label className={c("field")}>
              <span className={c("fieldLabel")}>Mục tiêu chính</span>
              <select
                value={autoGoal}
                onChange={(e) => setAutoGoal(e.target.value)}
                className={c("selectInput")}
              >
                <option value="communication">Giao tiếp hằng ngày</option>
                <option value="ielts">Luyện thi IELTS / Học thuật</option>
                <option value="vocab">Tích lũy từ vựng nhẹ nhàng</option>
              </select>
            </label>

            <label className={c("field")}>
              <span className={c("fieldLabel")}>Thời lượng mỗi ngày</span>
              <select
                value={autoMinutes}
                onChange={(e) => setAutoMinutes(e.target.value)}
                className={c("selectInput")}
              >
                <option value="10">10 phút / ngày</option>
                <option value="20">20 phút / ngày</option>
                <option value="30">30 phút / ngày</option>
              </select>
            </label>

            <label className={c("field")}>
              <span className={c("fieldLabel")}>Tần suất trong tuần</span>
              <select
                value={autoDays}
                onChange={(e) => setAutoDays(e.target.value)}
                className={c("selectInput")}
              >
                <option value="weekdays">Thứ 2 – Thứ 6 (Nghỉ T7, CN)</option>
                <option value="all">Cả tuần (7 ngày)</option>
                <option value="mwf">Cách ngày (T2 · T4 · T6)</option>
              </select>
            </label>
          </div>

          <div className={c("formFooter")}>
            <span className={c("formHint")}>
              Ngày nghỉ được đánh dấu trong lịch sẽ không làm gián đoạn Streak.
            </span>
            <button type="submit" className={c("submitBtn")}>
              Áp dụng xem trước
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default StudyPlan;
