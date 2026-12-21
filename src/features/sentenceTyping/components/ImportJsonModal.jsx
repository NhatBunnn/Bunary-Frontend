import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Folder,
  Globe,
  Lock,
  Upload,
  X,
} from "lucide-react";
import styles from "../styles/SentenceTyping.module.css";
import { bindClass } from "@/utils/classnames";
import { parseTypingImportJson } from "../data/userTypingData";

const c = bindClass(styles);

const SAMPLE_LESSON_JSON = JSON.stringify(
  {
    type: "LESSON",
    version: 1,
    title: "Airport Check-in Quick Drill",
    cefr: "A2",
    sentences: [
      {
        en: "I would like to check in for my flight to Tokyo.",
        vi: "Tôi muốn làm thủ tục cho chuyến bay đi Tokyo.",
        highlightChunk: "check in for",
      },
      {
        en: "Could I have a window seat, please?",
        vi: "Làm ơn cho tôi một chỗ ngồi gần cửa sổ được không?",
        highlightChunk: "window seat",
      },
    ],
  },
  null,
  2
);

const SAMPLE_TOPIC_JSON = JSON.stringify(
  {
    type: "TOPIC",
    version: 1,
    title: "Hotel & Accommodation",
    titleVi: "Đặt phòng khách sạn",
    description: "Các tình huống nhận phòng, hỏi tiện ích và trả phòng.",
    iconKey: "plane",
    lessons: [
      {
        title: "Checking In",
        cefr: "A2",
        sentences: [
          {
            en: "Hi, I have a reservation under the name Minh.",
            vi: "Chào bạn, tôi có đặt phòng dưới tên Minh.",
          },
          {
            en: "What time is breakfast served tomorrow morning?",
            vi: "Bữa sáng ngày mai phục vụ lúc mấy giờ vậy?",
          },
        ],
      },
    ],
  },
  null,
  2
);

function ImportJsonModal({
  open,
  userTopics = [],
  onClose,
  onImport,
}) {
  const fileInputRef = useRef(null);
  const [rawJson, setRawJson] = useState("");
  const [visibility, setVisibility] = useState("PRIVATE");
  const [targetTopicId, setTargetTopicId] = useState("");

  useEffect(() => {
    if (!open) return;
    setRawJson("");
    setVisibility("PRIVATE");
    setTargetTopicId("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const parseState = useMemo(() => {
    if (!rawJson.trim()) return { parsed: null, error: "" };
    try {
      const parsed = parseTypingImportJson(rawJson);
      return { parsed, error: "" };
    } catch (err) {
      return { parsed: null, error: err.message || "JSON không hợp lệ." };
    }
  }, [rawJson]);

  if (!open) return null;

  const ownedTopics = userTopics.filter((t) => t.isOwner);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawJson(String(reader.result || ""));
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!parseState.parsed) return;
    onImport(parseState.parsed, {
      visibility,
      targetTopicId: parseState.parsed.kind === "LESSON" ? targetTopicId : "",
    });
  };

  return (
    <div className={c("dialogOverlay")} onClick={onClose}>
      <div
        className={c("dialogCard", "createModalBox")}
        style={{ maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Import JSON"
      >
        <div className={c("dialogHeader")}>
          <div>
            <h3 className={c("modalTitle")}>Import Topic / Bài học từ JSON</h3>
            <div className={c("modalSub")}>
              Tải lên file <code>.json</code> hoặc dán trực tiếp nội dung JSON — hệ thống tự nhận diện <strong>Topic (Thư mục)</strong> hay <strong>Bài lẻ (File)</strong>.
            </div>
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

        <form onSubmit={handleConfirm} className={c("createForm")}>
          <div className={c("importActionsBar")}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className={c("btn", "btnPrimary")}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              Chọn file .json
            </button>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className={c("btn")}
                style={{ fontSize: 12, padding: "6px 10px" }}
                onClick={() => setRawJson(SAMPLE_LESSON_JSON)}
              >
                <FileText size={13} /> Chèn mẫu Bài lẻ
              </button>
              <button
                type="button"
                className={c("btn")}
                style={{ fontSize: 12, padding: "6px 10px" }}
                onClick={() => setRawJson(SAMPLE_TOPIC_JSON)}
              >
                <Folder size={13} /> Chèn mẫu Topic
              </button>
            </div>
          </div>

          <label className={c("formField")}>
            <span className={c("formLabel")}>Nội dung JSON</span>
            <textarea
              rows={8}
              className={c("formTextarea", "jsonCodeArea")}
              placeholder='Dán JSON vào đây (hỗ trợ định dạng Topic có "lessons" hoặc Bài học có "sentences")...'
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
            />
          </label>

          {parseState.error && (
            <div className={c("formError")}>{parseState.error}</div>
          )}

          {parseState.parsed && (
            <div className={c("importPreviewOk")}>
              <CheckCircle2 size={18} color="#059669" />
              <div>
                <div style={{ fontWeight: 700, color: "#065f46" }}>
                  Hợp lệ: {parseState.parsed.title}
                </div>
                <div style={{ fontSize: 12.5, color: "#047857" }}>
                  {parseState.parsed.summary}
                </div>
              </div>
            </div>
          )}

          <div className={c("formRowTwo")}>
            <div className={c("formField")}>
              <span className={c("formLabel")}>Chế độ hiển thị</span>
              <div className={c("visibilityGroup")}>
                <button
                  type="button"
                  className={c("visBtn", {
                    visBtnActive: visibility === "PRIVATE",
                  })}
                  onClick={() => setVisibility("PRIVATE")}
                >
                  <Lock size={14} /> Private
                </button>
                <button
                  type="button"
                  className={c("visBtn", {
                    visBtnActive: visibility === "PUBLIC",
                  })}
                  onClick={() => setVisibility("PUBLIC")}
                >
                  <Globe size={14} /> Public
                </button>
              </div>
            </div>

            {parseState.parsed?.kind === "LESSON" && (
              <label className={c("formField")}>
                <span className={c("formLabel")}>Vị trí lưu bài học</span>
                <select
                  className={c("formInput")}
                  value={targetTopicId}
                  onChange={(e) => setTargetTopicId(e.target.value)}
                >
                  <option value="">Lưu thành Bài lẻ (File)</option>
                  {ownedTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      Trong thư mục: {t.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className={c("modalFooter")}>
            <button type="button" className={c("btn")} onClick={onClose}>
              Huỷ
            </button>
            <button
              type="submit"
              className={c("btn", "btnPrimary")}
              disabled={!parseState.parsed}
            >
              Import ngay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ImportJsonModal;
