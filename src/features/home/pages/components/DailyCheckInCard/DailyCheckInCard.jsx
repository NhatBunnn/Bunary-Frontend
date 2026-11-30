import { useEffect, useState } from "react";
import { useFetcher } from "@/api/fetcher";
import { checkInToday, getCheckInOverview } from "@/features/quest/api/checkInApi";
import { useNotification } from "@/context/NotificationProvider";
import { useUser } from "@/context/UserProvider/UserProvider";
import { bindClass } from "@/utils/classnames";
import styles from "./DailyCheckInCard.module.css";

const c = bindClass(styles);

function formatShortDate(isoDate) {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

function DailyCheckInCard() {
  const { user } = useUser();
  const { fetcher } = useFetcher();
  const { showNotification } = useNotification();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const loadOverview = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setLoadError(false);
      const res = await getCheckInOverview(fetcher);
      if (res?.data) {
        setOverview(res.data);
      } else {
        setLoadError(true);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [user?.id]);

  const handleCheckIn = async () => {
    if (submitting || overview?.checkedInToday) return;
    try {
      setSubmitting(true);
      const res = await checkInToday(fetcher);
      const data = res?.data;
      if (data) {
        setOverview(data);
        const xpMsg = `+${data.earnedXp || data.dailyRewardXp || 5} XP`;
        const sparkMsg =
          data.earnedSpark > 0 ? ` và +${data.earnedSpark} Spark (mốc tuần)` : "";
        showNotification(`Điểm danh thành công! Nhận ${xpMsg}${sparkMsg}`, "success");
      }
    } catch (err) {
      showNotification(err?.message || "Không thể điểm danh lúc này", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user?.id) return null;

  if (loading) {
    return (
      <div className={c("compactWrap")} aria-label="Đang tải điểm danh">
        <div className={c("skeletonStrip")} />
      </div>
    );
  }

  if (loadError || !overview) {
    return (
      <div className={c("compactWrap")} aria-label="Điểm danh hàng tuần">
        <span style={{ fontSize: "12.5px", color: "#6b7280" }}>
          Chưa tải được điểm danh (hãy kiểm tra lại backend)
        </span>
        <button
          type="button"
          className={c("checkInBtn")}
          onClick={loadOverview}
        >
          Thử lại
        </button>
      </div>
    );
  }

  const milestoneByDay = {};
  overview.milestones?.forEach((m) => {
    milestoneByDay[m.targetDays] = m;
  });

  return (
    <div className={c("compactWrap")} aria-label="Điểm danh hàng tuần">
      <div className={c("miniDots")}>
        {overview.days?.map((day, index) => {
          const dayNumber = index + 1;
          const milestone = milestoneByDay[dayNumber];
          const dateLabel = formatShortDate(day.date);
          const titleText = milestone
            ? `${day.dayLabel} (${dateLabel}) · Mốc ${milestone.targetDays} ngày: +${milestone.rewardSpark} Spark`
            : `${day.dayLabel} (${dateLabel})`;

          return (
            <div
              key={day.date}
              title={titleText}
              className={c(
                "miniDot",
                day.checkedIn && "checked",
                day.today && !day.checkedIn && "today",
                milestone && "hasMilestone",
                milestone?.claimed && "milestoneClaimed"
              )}
              data-milestone={milestone ? `+${milestone.rewardSpark}` : undefined}
            >
              {day.checkedIn ? "✓" : day.dayLabel}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className={c("checkInBtn", overview.checkedInToday && "checkedBtn")}
        onClick={handleCheckIn}
        disabled={submitting || overview.checkedInToday}
      >
        {overview.checkedInToday
          ? `Đã điểm danh (${overview.weeklyCount}/7)`
          : submitting
          ? "Đang xử lý..."
          : `Điểm danh (+${overview.dailyRewardXp} XP)`}
      </button>
    </div>
  );
}

export default DailyCheckInCard;

