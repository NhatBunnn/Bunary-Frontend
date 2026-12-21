import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Folder,
  Globe,
  Lock,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import styles from "../styles/SentenceTyping.module.css";
import { bindClass } from "@/utils/classnames";
import {
  buildExportLessonPayload,
  buildExportTopicPayload,
  downloadJsonFile,
  parseTypingImportJson,
} from "../data/userTypingData";

const c = bindClass(styles);

const ICON_OPTIONS = [
  { key: "laptop", label: "Công việc / IT" },
  { key: "plane", label: "Du lịch" },
  { key: "utensils", label: "Ẩm thực" },
  { key: "shoppingBag", label: "Mua sắm" },
];

const CEFR_OPTIONS = ["A1", "A2", "B1", "B2", "C1", "C2"];

const EMPTY_SENTENCE = (partNumber = 1) => ({
  en: "",
  vi: "",
  chunk: "",
  context: "",
  partNumber,
  grammarStt: "",
  grammarTitle: "",
  note: "",
  alternatives: [],
});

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

function CreateTypingModal({
  open,
  initialMode = "LESSON", // "TOPIC" | "LESSON"
  presetTopicId = "",
  userTopics = [],
  onClose,
  onCreateTopic,
  onCreateLesson,
}) {
  const fileInputRef = useRef(null);
  const [createType, setCreateType] = useState(initialMode);
  const [visibility, setVisibility] = useState("PRIVATE");

  // Topic fields
  const [topicTitle, setTopicTitle] = useState("");
  const [topicTitleVi, setTopicTitleVi] = useState("");
  const [topicDesc, setTopicDesc] = useState("");
  const [topicIconKey, setTopicIconKey] = useState("laptop");
  const [importedTopicLessons, setImportedTopicLessons] = useState([]);

  // Lesson fields
  const [targetTopicId, setTargetTopicId] = useState(presetTopicId);
  const [lessonTitle, setLessonTitle] = useState("");
  const [cefr, setCefr] = useState("B1");
  const [sentences, setSentences] = useState([EMPTY_SENTENCE(1)]);
  const [extraMaxPart, setExtraMaxPart] = useState(3);
  const [errorMsg, setErrorMsg] = useState("");

  // Inline Import JSON panel state
  const [showJsonPanel, setShowJsonPanel] = useState(false);
  const [rawJson, setRawJson] = useState("");

  useEffect(() => {
    if (!open) return;
    setCreateType(initialMode);
    setTargetTopicId(presetTopicId || "");
    setVisibility("PRIVATE");
    setTopicTitle("");
    setTopicTitleVi("");
    setTopicDesc("");
    setTopicIconKey("laptop");
    setImportedTopicLessons([]);
    setLessonTitle("");
    setCefr("B1");
    setSentences([EMPTY_SENTENCE(1)]);
    setExtraMaxPart(3);
    setErrorMsg("");
    setShowJsonPanel(false);
    setRawJson("");
  }, [open, initialMode, presetTopicId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const jsonParseState = useMemo(() => {
    if (!rawJson.trim()) return { parsed: null, error: "" };
    try {
      const parsed = parseTypingImportJson(rawJson);
      return { parsed, error: "" };
    } catch (err) {
      return { parsed: null, error: err.message || "JSON không hợp lệ." };
    }
  }, [rawJson]);

  if (!open) return null;

  const handleSentenceChange = (idx, field, value) => {
    setSentences((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleAddSentence = () => {
    if (sentences.length >= 50) return;
    const lastPart =
      sentences.length > 0 ? Number(sentences[sentences.length - 1].partNumber) || 1 : 1;
    setSentences((prev) => [...prev, EMPTY_SENTENCE(lastPart)]);
  };

  const handleRemoveSentence = (idx) => {
    if (sentences.length <= 1) return;
    setSentences((prev) => prev.filter((_, i) => i !== idx));
  };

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

  const handleApplyJsonToForm = () => {
    const parsed = jsonParseState.parsed;
    if (!parsed) return;
    setErrorMsg("");

    if (parsed.kind === "TOPIC" && !presetTopicId) {
      setCreateType("TOPIC");
      setTopicTitle(parsed.title || "");
      setTopicTitleVi(parsed.titleVi || "");
      setTopicDesc(parsed.description || "");
      setTopicIconKey(parsed.iconKey || "laptop");
      setImportedTopicLessons(parsed.lessons || []);
    } else if (parsed.kind === "LESSON") {
      setCreateType("LESSON");
      setLessonTitle(parsed.title || "");
      setCefr(parsed.cefr || "B1");
      setSentences(
        parsed.sentences?.length
          ? parsed.sentences.map((s) => ({
              en: s.en || "",
              vi: s.vi || "",
              chunk: s.chunk || s.highlightChunk || "",
              context: s.context || "",
              partNumber: Number(s.partNumber) || 1,
              grammarStt: s.grammarStt || "",
              grammarTitle: s.grammarTitle || "",
              note: s.note || "",
              alternatives: Array.isArray(s.alternatives) ? s.alternatives : [],
            }))
          : [EMPTY_SENTENCE(1)]
      );
    } else if (parsed.kind === "TOPIC" && presetTopicId) {
      // Adding inside a specific topic: take the first lesson if available
      const firstLesson = parsed.lessons?.[0];
      if (firstLesson) {
        setLessonTitle(firstLesson.title || parsed.title || "");
        setCefr(firstLesson.cefr || "B1");
        setSentences(
          firstLesson.sentences?.length
            ? firstLesson.sentences.map((s) => ({
                en: s.en || "",
                vi: s.vi || "",
                chunk: s.chunk || s.highlightChunk || "",
                context: s.context || "",
                partNumber: Number(s.partNumber) || 1,
                grammarStt: s.grammarStt || "",
                grammarTitle: s.grammarTitle || "",
                note: s.note || "",
                alternatives: Array.isArray(s.alternatives) ? s.alternatives : [],
              }))
            : [EMPTY_SENTENCE(1)]
        );
      }
    }

    setShowJsonPanel(false);
  };

  const handleExportCurrentForm = () => {
    if (createType === "TOPIC") {
      const payload = buildExportTopicPayload({
        title: topicTitle.trim() || "Untitled Topic",
        titleVi: topicTitleVi.trim(),
        description: topicDesc.trim(),
        iconKey: topicIconKey,
        lessons: importedTopicLessons,
      });
      downloadJsonFile(`${(topicTitle || "topic").toLowerCase().replace(/\s+/g, "-")}.json`, payload);
      return;
    }

    const validSentences = sentences.filter((s) => s.en.trim().length > 0);
    const payload = buildExportLessonPayload({
      title: lessonTitle.trim() || "Untitled Lesson",
      cefr,
      sentences: validSentences,
    });
    downloadJsonFile(`${(lessonTitle || "lesson").toLowerCase().replace(/\s+/g, "-")}.json`, payload);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (createType === "TOPIC") {
      if (!topicTitle.trim()) {
        setErrorMsg("Vui lòng nhập tên Topic.");
        return;
      }
      onCreateTopic({
        title: topicTitle,
        titleVi: topicTitleVi,
        description: topicDesc,
        iconKey: topicIconKey,
        visibility,
        lessons: importedTopicLessons,
      });
      return;
    }

    if (!lessonTitle.trim()) {
      setErrorMsg("Vui lòng nhập tên bài học.");
      return;
    }

    const validSentences = sentences.filter((s) => s.en.trim().length > 0);
    if (validSentences.length === 0) {
      setErrorMsg("Cần ít nhất 1 câu tiếng Anh để tạo bài học.");
      return;
    }

    onCreateLesson({
      targetTopicId: targetTopicId || "",
      title: lessonTitle,
      cefr,
      visibility,
      sentences: validSentences,
    });
  };

  const ownedTopics = userTopics.filter((t) => t.isOwner);

  return (
    <div className={c("dialogOverlay")} onClick={onClose}>
      <div
        className={c("dialogCard", "createModalBox")}
        style={{ maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Tạo nội dung luyện viết"
      >
        <div className={c("dialogHeader")}>
          <div>
            <h3 className={c("modalTitle")}>Tạo nội dung luyện viết mới</h3>
            <div className={c("modalSub")}>
              Chọn tạo <strong>Thư mục (Topic)</strong> để gom nhiều bài, hoặc{" "}
              <strong>Bài học lẻ (File)</strong> để bấm vào học ngay.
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

        {/* Type Switcher: Folder vs File */}
        {!presetTopicId && (
          <div className={c("typeSwitchGrid")}>
            <button
              type="button"
              className={c("typeSwitchBtn", {
                typeSwitchActive: createType === "TOPIC",
              })}
              onClick={() => {
                setCreateType("TOPIC");
                setErrorMsg("");
              }}
            >
              <div className={c("typeSwitchIcon", "typeSwitchIconFolder")}>
                <Folder size={18} />
              </div>
              <div>
                <div className={c("typeSwitchTitle")}>Tạo Topic (Thư mục)</div>
                <div className={c("typeSwitchDesc")}>
                  Chứa nhiều bài học bên trong theo chủ đề
                </div>
              </div>
            </button>

            <button
              type="button"
              className={c("typeSwitchBtn", {
                typeSwitchActive: createType === "LESSON",
              })}
              onClick={() => {
                setCreateType("LESSON");
                setErrorMsg("");
              }}
            >
              <div className={c("typeSwitchIcon", "typeSwitchIconFile")}>
                <FileText size={18} />
              </div>
              <div>
                <div className={c("typeSwitchTitle")}>Tạo Bài học (File)</div>
                <div className={c("typeSwitchDesc")}>
                  Bấm vào là luyện gõ ngay lập tức
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Import / Export JSON bar inside Create Modal */}
        <div className={c("jsonToolbarInside")}>
          <span className={c("jsonToolbarLabel")}>
            Nhập / Xuất nhanh bằng JSON
          </span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={c("btn")}
              style={{ padding: "6px 11px", fontSize: 12.5 }}
              onClick={() => setShowJsonPanel((v) => !v)}
            >
              <Upload size={14} />
              {showJsonPanel ? "Đóng Import JSON" : "Import JSON"}
            </button>
            <button
              type="button"
              className={c("btn")}
              style={{ padding: "6px 11px", fontSize: 12.5 }}
              onClick={handleExportCurrentForm}
            >
              <Download size={14} />
              Export JSON
            </button>
          </div>
        </div>

        {showJsonPanel && (
          <div className={c("inlineJsonBox")}>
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
                style={{ padding: "6px 12px", fontSize: 12.5 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                Chọn file .json
              </button>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={c("btn")}
                  style={{ fontSize: 12, padding: "5px 10px" }}
                  onClick={() => setRawJson(SAMPLE_LESSON_JSON)}
                >
                  <FileText size={13} /> Mẫu Bài lẻ
                </button>
                {!presetTopicId && (
                  <button
                    type="button"
                    className={c("btn")}
                    style={{ fontSize: 12, padding: "5px 10px" }}
                    onClick={() => setRawJson(SAMPLE_TOPIC_JSON)}
                  >
                    <Folder size={13} /> Mẫu Topic
                  </button>
                )}
              </div>
            </div>

            <textarea
              rows={6}
              className={c("formTextarea", "jsonCodeArea")}
              placeholder='Dán JSON vào đây (hỗ trợ Topic có "lessons" hoặc Bài học có "sentences")...'
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
            />

            {jsonParseState.error && (
              <div className={c("formError")}>{jsonParseState.error}</div>
            )}

            {jsonParseState.parsed && (
              <div className={c("importPreviewOk")}>
                <CheckCircle2 size={18} color="#059669" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "#065f46", fontSize: 13 }}>
                    Hợp lệ: {jsonParseState.parsed.title}
                  </div>
                  <div style={{ fontSize: 12, color: "#047857" }}>
                    {jsonParseState.parsed.summary}
                  </div>
                </div>
                <button
                  type="button"
                  className={c("btn", "btnPrimary")}
                  style={{ padding: "6px 12px", fontSize: 12.5 }}
                  onClick={handleApplyJsonToForm}
                >
                  Điền vào form
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className={c("createForm")}>
          {createType === "TOPIC" ? (
            <>
              <div className={c("formRowTwo")}>
                <label className={c("formField")}>
                  <span className={c("formLabel")}>Tên Topic (Tiếng Anh) *</span>
                  <input
                    type="text"
                    className={c("formInput")}
                    placeholder="VD: Business Email Writing"
                    value={topicTitle}
                    onChange={(e) => setTopicTitle(e.target.value)}
                  />
                </label>
                <label className={c("formField")}>
                  <span className={c("formLabel")}>Tên tiếng Việt</span>
                  <input
                    type="text"
                    className={c("formInput")}
                    placeholder="VD: Viết email công việc"
                    value={topicTitleVi}
                    onChange={(e) => setTopicTitleVi(e.target.value)}
                  />
                </label>
              </div>

              <label className={c("formField")}>
                <span className={c("formLabel")}>Mô tả ngắn</span>
                <textarea
                  rows={2}
                  className={c("formTextarea")}
                  placeholder="Mô tả nội dung các bài học trong thư mục này..."
                  value={topicDesc}
                  onChange={(e) => setTopicDesc(e.target.value)}
                />
              </label>

              {importedTopicLessons.length > 0 && (
                <div className={c("importPreviewOk")}>
                  <Folder size={17} color="#059669" />
                  <div style={{ fontSize: 12.5, color: "#065f46", fontWeight: 600 }}>
                    Kèm {importedTopicLessons.length} bài học đã import từ JSON
                  </div>
                </div>
              )}

              <div className={c("formRowTwo")}>
                <label className={c("formField")}>
                  <span className={c("formLabel")}>Biểu tượng</span>
                  <select
                    className={c("formInput")}
                    value={topicIconKey}
                    onChange={(e) => setTopicIconKey(e.target.value)}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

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
              </div>
            </>
          ) : (
            <>
              <div className={c("formRowTwo")}>
                <label className={c("formField")}>
                  <span className={c("formLabel")}>Tên bài học *</span>
                  <input
                    type="text"
                    className={c("formInput")}
                    placeholder="VD: Ordering at a Bakery"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                  />
                </label>

                <label className={c("formField")}>
                  <span className={c("formLabel")}>Trình độ (CEFR)</span>
                  <select
                    className={c("formInput")}
                    value={cefr}
                    onChange={(e) => setCefr(e.target.value)}
                  >
                    {CEFR_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className={c("formRowTwo")}>
                <label className={c("formField")}>
                  <span className={c("formLabel")}>Vị trí lưu</span>
                  <select
                    className={c("formInput")}
                    value={targetTopicId}
                    onChange={(e) => setTargetTopicId(e.target.value)}
                    disabled={Boolean(presetTopicId)}
                  >
                    <option value="">Bài lẻ ngoài trang chính (File)</option>
                    {ownedTopics.map((t) => (
                      <option key={t.id} value={t.id}>
                        Trong thư mục: {t.title}
                      </option>
                    ))}
                  </select>
                </label>

                <div className={c("formField")}>
                  <span className={c("formLabel")}>Chế độ hiển thị</span>
                  <div className={c("visibilityGroup")}>
                    <button
                      type="button"
                      className={c("visBtn", {
                        visBtnActive: visibility === "PRIVATE",
                      })}
                      onClick={() => setVisibility("PRIVATE")}
                      disabled={Boolean(targetTopicId)}
                    >
                      <Lock size={14} /> Private
                    </button>
                    <button
                      type="button"
                      className={c("visBtn", {
                        visBtnActive: visibility === "PUBLIC",
                      })}
                      onClick={() => setVisibility("PUBLIC")}
                      disabled={Boolean(targetTopicId)}
                    >
                      <Globe size={14} /> Public
                    </button>
                  </div>
                </div>
              </div>

              <div className={c("sentencesBuilder")}>
                <div className={c("sentencesBuilderHeader")}>
                  <span className={c("formLabel")}>
                    Danh sách câu ({sentences.length})
                  </span>
                  <button
                    type="button"
                    className={c("btn")}
                    style={{ padding: "5px 10px", fontSize: 12 }}
                    onClick={handleAddSentence}
                  >
                    <Plus size={14} /> Thêm câu
                  </button>
                </div>

                {(() => {
                  const maxPart = Math.max(
                    3,
                    extraMaxPart,
                    ...sentences.map((item) => Number(item.partNumber) || 1)
                  );
                  return (
                    <div className={c("richSentencesList")}>
                      {sentences.map((row, idx) => (
                        <div key={idx} className={c("richSentenceCard")}>
                          <div className={c("richSentenceHeader")}>
                            <strong>Câu {idx + 1}</strong>
                            <button
                              type="button"
                              className={c("richDeleteBtn")}
                              onClick={() => handleRemoveSentence(idx)}
                              disabled={sentences.length <= 1}
                            >
                              <Trash2 size={13} /> Xoá
                            </button>
                          </div>

                          <div className={c("formRowTwo")}>
                            <label className={c("formField")}>
                              <span className={c("formLabel")}>Câu tiếng Anh *</span>
                              <input
                                type="text"
                                className={c("formInput")}
                                placeholder="VD: I want a single room."
                                value={row.en}
                                onChange={(e) =>
                                  handleSentenceChange(idx, "en", e.target.value)
                                }
                              />
                            </label>
                            <label className={c("formField")}>
                              <span className={c("formLabel")}>Nghĩa tiếng Việt *</span>
                              <input
                                type="text"
                                className={c("formInput")}
                                placeholder="VD: Tôi muốn một phòng đơn."
                                value={row.vi}
                                onChange={(e) =>
                                  handleSentenceChange(idx, "vi", e.target.value)
                                }
                              />
                            </label>
                          </div>

                          <div className={c("formRowTwo")}>
                            <label className={c("formField")}>
                              <span className={c("formLabel")}>Cụm từ nhấn (Chunk)</span>
                              <input
                                type="text"
                                className={c("formInput")}
                                placeholder="VD: a single room"
                                value={row.chunk || ""}
                                onChange={(e) =>
                                  handleSentenceChange(idx, "chunk", e.target.value)
                                }
                              />
                            </label>
                            <label className={c("formField")}>
                              <span className={c("formLabel")}>Ngữ cảnh</span>
                              <input
                                type="text"
                                className={c("formInput")}
                                placeholder="VD: Đặt phòng cơ bản tại quầy"
                                value={row.context || ""}
                                onChange={(e) =>
                                  handleSentenceChange(idx, "context", e.target.value)
                                }
                              />
                            </label>
                          </div>

                          <div className={c("richPartGrammarGrid")}>
                            <div className={c("formField")}>
                              <span className={c("formLabel")}>Đoạn (Part)</span>
                              <div style={{ display: "flex", gap: 6 }}>
                                <select
                                  className={c("formInput")}
                                  style={{ flex: 1 }}
                                  value={row.partNumber || 1}
                                  onChange={(e) =>
                                    handleSentenceChange(
                                      idx,
                                      "partNumber",
                                      Number(e.target.value)
                                    )
                                  }
                                >
                                  {Array.from({ length: maxPart }, (_, i) => i + 1).map(
                                    (pNum) => (
                                      <option key={pNum} value={pNum}>
                                        Đoạn {pNum}
                                      </option>
                                    )
                                  )}
                                </select>
                                <button
                                  type="button"
                                  className={c("btn")}
                                  style={{
                                    padding: "0 10px",
                                    fontSize: 12.5,
                                    whiteSpace: "nowrap",
                                  }}
                                  onClick={() => {
                                    const nextPart = maxPart + 1;
                                    setExtraMaxPart(nextPart);
                                    handleSentenceChange(idx, "partNumber", nextPart);
                                  }}
                                >
                                  <Plus size={13} /> Đoạn {maxPart + 1}
                                </button>
                              </div>
                            </div>

                            <label className={c("formField")}>
                              <span className={c("formLabel")}>
                                Mã Grammar (stt/subId)
                              </span>
                              <input
                                type="text"
                                className={c("formInput")}
                                placeholder="VD: 04/articles"
                                value={row.grammarStt || ""}
                                onChange={(e) =>
                                  handleSentenceChange(idx, "grammarStt", e.target.value)
                                }
                              />
                            </label>

                            <label className={c("formField")}>
                              <span className={c("formLabel")}>
                                Tên Ngữ pháp liên quan
                              </span>
                              <input
                                type="text"
                                className={c("formInput")}
                                placeholder="VD: Mạo từ"
                                value={row.grammarTitle || ""}
                                onChange={(e) =>
                                  handleSentenceChange(idx, "grammarTitle", e.target.value)
                                }
                              />
                            </label>
                          </div>

                          <label className={c("formField")}>
                            <span className={c("formLabel")}>Giải thích ngắn</span>
                            <input
                              type="text"
                              className={c("formInput")}
                              placeholder="VD: Dùng 'a single room' cho phòng 1 người..."
                              value={row.note || ""}
                              onChange={(e) =>
                                handleSentenceChange(idx, "note", e.target.value)
                              }
                            />
                          </label>

                          <label className={c("formField")}>
                            <span className={c("formLabel")}>
                              Các cách dịch khác được chấp nhận (mỗi câu 1 dòng)
                            </span>
                            <textarea
                              rows={2}
                              className={c("formTextarea")}
                              placeholder="I would like a single room.&#10;Can I have a single room?"
                              value={(row.alternatives || []).join("\n")}
                              onChange={(e) =>
                                handleSentenceChange(
                                  idx,
                                  "alternatives",
                                  e.target.value.split("\n")
                                )
                              }
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </>
          )}

          {errorMsg && <div className={c("formError")}>{errorMsg}</div>}

          <div className={c("modalFooter")}>
            <button type="button" className={c("btn")} onClick={onClose}>
              Huỷ
            </button>
            <button type="submit" className={c("btn", "btnPrimary")}>
              {createType === "TOPIC" ? "Tạo Topic" : "Lưu bài học"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTypingModal;
