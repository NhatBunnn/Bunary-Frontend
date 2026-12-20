import { useEffect, useState } from "react";
import { Check, ClipboardCheck, Save, Sparkles, X } from "lucide-react";
import styles from "./StudySetupModal.module.css";
import { bindClass } from "@/utils/classnames";

const c = bindClass(styles);

export const GRAMMAR_SETUP_STORAGE_KEY = "bunary_grammar_setup_v1";

const TYPE_LABELS = {
  mcq: "Trắc nghiệm",
  error: "Sửa lỗi",
  fill: "Điền từ",
  order: "Sắp xếp câu",
};

const MAX_MIX_TYPES = 3;

export function loadSavedGrammarSetup(storageKey = GRAMMAR_SETUP_STORAGE_KEY) {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveGrammarSetup(
  config,
  storageKey = GRAMMAR_SETUP_STORAGE_KEY
) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

function StudySetupModal({
  open,
  studyMode = "practice", // "practice" | "test"
  lessonTitle = "",
  availableTypes = ["mcq", "error", "fill", "order"],
  storageKey = GRAMMAR_SETUP_STORAGE_KEY,
  initialConfig,
  onClose,
  onStart,
}) {
  const isTest = studyMode === "test";
  const maxMix = Math.min(MAX_MIX_TYPES, availableTypes.length);
  const minMix = Math.min(2, availableTypes.length);

  const [orderMode, setOrderMode] = useState("mixed");
  const [mixTypes, setMixTypes] = useState([]);
  const [singleType, setSingleType] = useState("mcq");
  const [requeueWrong, setRequeueWrong] = useState(true);

  useEffect(() => {
    if (!open) return;
    const stored = initialConfig || loadSavedGrammarSetup(storageKey);
    const defaultMix = availableTypes.slice(0, maxMix);
    const savedMix = Array.isArray(stored?.mixTypes)
      ? stored.mixTypes.filter((t) => availableTypes.includes(t))
      : [];

    setOrderMode(
      !isTest && stored?.orderMode === "single" && availableTypes.length >= 2
        ? "single"
        : availableTypes.length < 2
        ? "single"
        : "mixed"
    );
    setMixTypes(
      savedMix.length >= minMix ? savedMix.slice(0, maxMix) : defaultMix
    );
    setSingleType(
      availableTypes.includes(stored?.singleType)
        ? stored.singleType
        : availableTypes[0] || "mcq"
    );
    setRequeueWrong(stored?.requeueWrong ?? true);
  }, [open, isTest, availableTypes, initialConfig, maxMix, minMix]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleToggleMixType = (typeId) => {
    setMixTypes((prev) => {
      if (prev.includes(typeId)) {
        if (prev.length <= minMix) return prev;
        return prev.filter((t) => t !== typeId);
      }
      if (prev.length >= maxMix) return prev;
      return [...prev, typeId];
    });
  };

  const buildPayload = () => ({
    orderMode: isTest ? "mixed" : orderMode,
    mixTypes: mixTypes.slice(0, maxMix),
    singleType,
    requeueWrong: isTest ? false : requeueWrong,
  });

  const handleSaveAndStart = () => {
    const payload = buildPayload();
    saveGrammarSetup(payload, storageKey);
    onStart?.(payload);
  };

  const summaryText =
    isTest || orderMode === "mixed"
      ? `Hỗn hợp ${mixTypes.length} dạng${!isTest && requeueWrong ? " · Lặp câu sai" : ""}`
      : `Chỉ ${TYPE_LABELS[singleType] || singleType}${requeueWrong ? " · Lặp câu sai" : ""}`;

  return (
    <div
      className={c("backdrop")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={c("card")} role="dialog" aria-modal="true">
        <div className={c("header")}>
          <div>
            <h2 className={c("title")}>
              {isTest ? "Chuẩn bị bài Kiểm tra" : "Sẵn sàng Luyện tập!"}
            </h2>
            {lessonTitle && <p className={c("sub")}>{lessonTitle}</p>}
          </div>
          <button
            type="button"
            className={c("closeBtn")}
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nút Bắt đầu nổi bật nhất ở trên */}
        <div className={c("heroBox")}>
          <button
            type="button"
            className={c("startHeroBtn")}
            onClick={handleSaveAndStart}
          >
            {isTest ? <ClipboardCheck size={17} /> : <Sparkles size={17} />}
            {isTest ? "Bắt đầu Kiểm tra ngay" : "Bắt đầu Luyện tập ngay"}
          </button>
          <div className={c("activeSummary")}>Đang chọn: {summaryText}</div>
        </div>

        <div className={c("dividerLabel")}>Tùy chỉnh cách học</div>

        {availableTypes.length >= 2 && (
          <>
            {!isTest && (
              <div className={c("sectionBox")}>
                <div className={c("groupHead")}>
                  <span className={c("groupLabel")}>1. Chế độ câu hỏi</span>
                </div>
                <div className={c("segmented")}>
                  <button
                    type="button"
                    className={c("segBtn", {
                      segBtnActive: orderMode === "mixed",
                    })}
                    onClick={() => setOrderMode("mixed")}
                  >
                    Hỗn hợp (tối đa {maxMix})
                  </button>
                  <button
                    type="button"
                    className={c("segBtn", {
                      segBtnActive: orderMode === "single",
                    })}
                    onClick={() => setOrderMode("single")}
                  >
                    Chỉ 1 dạng
                  </button>
                </div>
              </div>
            )}

            <div className={c("sectionBox")}>
              <div className={c("groupHead")}>
                <span className={c("groupLabel")}>
                  {isTest ? "1. Chọn dạng bài tập" : "2. Chọn dạng bài tập"}
                </span>
                {(isTest || orderMode === "mixed") && (
                  <span className={c("groupHint")}>
                    Đã chọn {mixTypes.length}/{maxMix} dạng
                  </span>
                )}
              </div>

              <div className={c("typeGrid")}>
                {availableTypes.map((typeId) => {
                  const isMix = isTest || orderMode === "mixed";
                  const active = isMix
                    ? mixTypes.includes(typeId)
                    : singleType === typeId;
                  const atMax = isMix && !active && mixTypes.length >= maxMix;
                  const atMin = isMix && active && mixTypes.length <= minMix;

                  return (
                    <button
                      key={typeId}
                      type="button"
                      disabled={atMax || atMin}
                      className={c("typePill", {
                        typePillActive: active,
                        typePillDisabled: atMax,
                      })}
                      onClick={() => {
                        if (isMix) handleToggleMixType(typeId);
                        else setSingleType(typeId);
                      }}
                    >
                      <span>{TYPE_LABELS[typeId] || typeId}</span>
                      {active && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {!isTest && (
          <div className={c("sectionBox")}>
            <div className={c("groupHead")}>
              <span className={c("groupLabel")}>
                {availableTypes.length >= 2 ? "3. Ôn câu làm sai" : "1. Ôn câu làm sai"}
              </span>
            </div>
            <label className={c("toggleRow")}>
              <div>
                <div className={c("toggleTitle")}>
                  🔁 Gặp lại câu sai sau 2–3 câu
                </div>
                <div className={c("toggleDesc")}>
                  Tối đa lặp lại 1 lần/câu để nhớ ngay trong phiên.
                </div>
              </div>
              <input
                type="checkbox"
                checked={requeueWrong}
                onChange={(e) => setRequeueWrong(e.target.checked)}
                className={c("checkbox")}
              />
            </label>
          </div>
        )}

        {/* Footer có nút Lưu cách học rõ ràng */}
        <div className={c("footer")}>
          <button type="button" className={c("cancelBtn")} onClick={onClose}>
            Đóng
          </button>
          <button
            type="button"
            className={c("saveBtn")}
            onClick={handleSaveAndStart}
          >
            <Save size={14} />
            Lưu cách học &amp; Bắt đầu
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudySetupModal;
