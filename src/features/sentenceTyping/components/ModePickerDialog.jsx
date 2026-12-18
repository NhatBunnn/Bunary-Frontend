import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import {
  BadgeCheckIcon,
  EyeIcon,
  HeadphonesIcon,
  PuzzleIcon,
  ZapIcon,
} from "@animateicons/react/lucide";
import styles from "../styles/SentenceTyping.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

export const LEARNING_MODES = [
  {
    id: "shadow",
    label: "Gõ theo mẫu",
    badge: "Dễ",
    tone: "toneBeginner",
    icon: EyeIcon,
    desc: "Hiện đủ câu tiếng Anh, giúp bạn luyện nhịp tay và làm quen mặt chữ.",
  },
  {
    id: "cloze",
    label: "Điền từ khóa",
    badge: "Vừa",
    tone: "toneIntermediate",
    icon: PuzzleIcon,
    desc: "Che cụm từ trọng tâm, ép não nhớ cấu trúc ngữ pháp khi gõ.",
  },
  {
    id: "dictation",
    label: "Nghe & Gõ",
    badge: "Nghe",
    tone: "toneIntermediate",
    icon: HeadphonesIcon,
    desc: "Ẩn chữ tiếng Anh, nghe phát âm chuẩn và gõ lại toàn bộ câu.",
  },
  {
    id: "recall",
    label: "Phản xạ dịch",
    badge: "Gõ tự do",
    tone: "toneAdvanced",
    icon: ZapIcon,
    desc: "Nhìn nghĩa Việt, gõ tự do câu tiếng Anh (chấp nhận nhiều cách dịch).",
  },
];

export const MODE_LABEL_MAP = {
  shadow: "Gõ theo mẫu",
  cloze: "Điền từ khóa",
  dictation: "Nghe & Gõ",
  recall: "Phản xạ dịch",
  test: "Bài kiểm tra",
};

export function extractLessonParts(lesson) {
  if (!lesson?.sentences?.length) return [];
  const map = new Map();
  for (const s of lesson.sentences) {
    const p = s.partNumber || 1;
    if (!map.has(p)) {
      map.set(p, {
        partNumber: p,
        title: s.partTitle || `Tình huống ${p}`,
        count: 0,
      });
    }
    map.get(p).count += 1;
  }
  return [...map.values()].sort((a, b) => a.partNumber - b.partNumber);
}

function ModePickerDialog({
  open,
  topicTitle,
  lesson,
  currentMode,
  currentPart,
  onSelectMode,
  onClose,
}) {
  const parts = useMemo(() => extractLessonParts(lesson), [lesson]);
  const [selectedPart, setSelectedPart] = useState(
    currentPart || (parts[0]?.partNumber ?? "ALL")
  );

  useEffect(() => {
    if (!open) return;
    setSelectedPart(currentPart || (parts[0]?.partNumber ?? "ALL"));
  }, [open, currentPart, parts]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !lesson) return null;

  return (
    <div className={c("dialogOverlay")} onClick={onClose}>
      <div
        className={c("dialogCard")}
        style={{ maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={c("dialogHeader")}>
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#0369a1",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {topicTitle} · {lesson.cefr} · {lesson.sentences.length} câu
            </div>
            <h2 style={{ margin: "4px 0", fontSize: 19, fontWeight: 700 }}>
              {lesson.order}. {lesson.title}
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                color: "var(--text-secondary, #64748b)",
              }}
            >
              Chọn tình huống và cách học để bắt đầu bài này.
            </p>
          </div>
          <button
            type="button"
            className={c("dialogClose")}
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        {parts.length > 1 && (
          <div>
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
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: "var(--text-primary, #0f172a)",
                      }}
                    >
                      {num} · {p.title}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--text-secondary, #64748b)",
                        marginTop: 2,
                      }}
                    >
                      {p.count} câu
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
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: "var(--text-primary, #0f172a)",
                  }}
                >
                  Tất cả tình huống
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--text-secondary, #64748b)",
                    marginTop: 2,
                  }}
                >
                  {lesson.sentences.length} câu
                </div>
              </button>
            </div>
          </div>
        )}

        <div className={c("dialogSectionLabel")}>
          {parts.length > 1 ? "2. Chọn cách học" : "Chọn cách học"}
        </div>
        <div className={c("dialogModes")}>
          {LEARNING_MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                className={c("dialogModeCard", {
                  dialogModeActive: currentMode === m.id,
                })}
                onClick={() =>
                  onSelectMode(m.id, parts.length > 1 ? selectedPart : "ALL")
                }
              >
                <div className={c("dialogModeTop")}>
                  <span className={c("dialogModeTitle")}>
                    <Icon size={16} />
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
            className={c("dialogModeCard", "dialogModeTest", {
              dialogModeActive: currentMode === "test",
            })}
            onClick={() =>
              onSelectMode("test", parts.length > 1 ? selectedPart : "ALL")
            }
          >
            <div className={c("dialogModeTop")}>
              <span className={c("dialogModeTitle")}>
                <BadgeCheckIcon size={17} color="#b45309" />
                Bài kiểm tra hoàn thành bài
              </span>
              <span className={c("cefrBadge", "toneIntermediate")}>
                Đạt ≥ 80% → Hoàn thành
              </span>
            </div>
            <div className={c("dialogModeDesc")}>
              Gõ tự do từ nghĩa Việt, không gợi ý và không bỏ qua câu. Đạt độ
              chính xác từ <strong>80%</strong> trở lên để đánh dấu hoàn thành!
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModePickerDialog;
