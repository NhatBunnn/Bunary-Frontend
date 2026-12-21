import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  FileJson,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import styles from "./TypingDashboard.module.css";
import { bindClass } from "@/utils/classnames";
import {
  createAdminTypingTopic,
  deleteAdminTypingTopic,
  fetchAdminTypingTopics,
  generateAdminTypingSentences,
  saveAdminTypingTopic,
  toggleAdminTypingPublish,
} from "@/features/sentenceTyping/services/typingApi";

const c = bindClass(styles);

const SAMPLE_SENTENCES_JSON = [
  {
    order: 1,
    partNumber: 1,
    en: "Our flight was delayed by two hours.",
    vi: "Chuyến bay của chúng tôi đã bị hoãn hai tiếng.",
    context: "Thông báo sự cố chuyến bay ở sân bay",
    chunk: "was delayed by",
    note: "Dùng câu bị động 'be delayed by + khoảng thời gian'.",
    grammarStt: "12",
    grammarTitle: "Câu bị động (Passive Voice)",
    alternatives: [
      "Our flight was delayed two hours.",
      "Our flight has been delayed for two hours.",
      "Our flight has been delayed by two hours.",
      "Our flight was postponed for two hours.",
    ],
  },
  {
    order: 2,
    partNumber: 1,
    en: "Does the price include breakfast?",
    vi: "Giá phòng đã bao gồm bữa sáng chưa?",
    context: "Hỏi về tiện ích đi kèm",
    chunk: "include breakfast",
    note: "Động từ 'include' đi thẳng với danh từ, không cần giới từ.",
    alternatives: ["Is breakfast included in the price?"],
  },
];

function createEmptyTopic() {
  return {
    slug: "",
    title: "",
    titleVi: "",
    description: "",
    iconKey: "plane",
    sortOrder: 0,
    isPublished: true,
    levelDescriptions: {
      BEGINNER: "Những tình huống cơ bản hằng ngày",
      INTERMEDIATE: "Giao tiếp tự nhiên và xử lý tình huống",
      ADVANCED: "Diễn đạt chuyên sâu và tự nhiên",
    },
    lessons: [
      {
        slug: "lesson-1",
        title: "Lesson 1",
        group: "BEGINNER",
        cefr: "A1",
        order: 1,
        passAccuracy: 80,
        isPublished: true,
        sentences: [],
      },
    ],
  };
}

function TypingDashboard() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editing state
  const [editingTopic, setEditingTopic] = useState(null);
  const [originalSlug, setOriginalSlug] = useState(null);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [lessonTab, setLessonTab] = useState("sentences"); // sentences | ai | json
  const [extraMaxPart, setExtraMaxPart] = useState(3);

  // AI state
  const [aiCount, setAiCount] = useState(5);
  const [aiExtraPrompt, setAiExtraPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // JSON state
  const [jsonDraft, setJsonDraft] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const loadTopics = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminTypingTopics();
      setTopics(Array.isArray(data) ? data : []);
    } catch {
      notify("Không tải được danh sách chủ đề từ Backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTopics();
  }, []);

  const openEditor = (topic) => {
    const clone = JSON.parse(JSON.stringify(topic));
    if (!clone.lessons) clone.lessons = [];
    setEditingTopic(clone);
    setOriginalSlug(topic.slug || null);
    setActiveLessonIdx(0);
    setLessonTab("sentences");
    setJsonDraft(
      JSON.stringify(clone.lessons[0]?.sentences || SAMPLE_SENTENCES_JSON, null, 2)
    );
  };

  const handleSaveTopic = async () => {
    if (!editingTopic?.title?.trim()) {
      notify("Vui lòng nhập tên chủ đề.");
      return;
    }
    setSaving(true);
    try {
      if (originalSlug) {
        await saveAdminTypingTopic(originalSlug, editingTopic);
        notify("Đã cập nhật chủ đề luyện gõ!");
      } else {
        await createAdminTypingTopic(editingTopic);
        notify("Đã tạo chủ đề luyện gõ mới!");
      }
      setEditingTopic(null);
      await loadTopics();
    } catch (err) {
      notify(err?.response?.data?.message || "Lưu thất bại, vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTopic = async (slug) => {
    if (!window.confirm(`Xóa chủ đề "${slug}" và toàn bộ bài học bên trong?`)) {
      return;
    }
    try {
      await deleteAdminTypingTopic(slug);
      notify("Đã xóa chủ đề.");
      await loadTopics();
    } catch {
      notify("Không thể xóa chủ đề.");
    }
  };

  const handleTogglePublish = async (slug) => {
    try {
      await toggleAdminTypingPublish(slug);
      notify("Đã cập nhật trạng thái xuất bản.");
      await loadTopics();
    } catch {
      notify("Không thể đổi trạng thái xuất bản.");
    }
  };

  const activeLesson = editingTopic?.lessons?.[activeLessonIdx] || null;

  const updateActiveLesson = (updater) => {
    setEditingTopic((prev) => {
      const next = { ...prev, lessons: [...prev.lessons] };
      next.lessons[activeLessonIdx] = updater({
        ...next.lessons[activeLessonIdx],
      });
      return next;
    });
  };

  const handleAddLesson = () => {
    setEditingTopic((prev) => {
      const nextLessons = [
        ...(prev.lessons || []),
        {
          slug: `lesson-${(prev.lessons?.length || 0) + 1}`,
          title: `Bài học mới ${(prev.lessons?.length || 0) + 1}`,
          group: "BEGINNER",
          cefr: "A1",
          order: (prev.lessons?.length || 0) + 1,
          passAccuracy: 80,
          isPublished: true,
          sentences: [],
        },
      ];
      setActiveLessonIdx(nextLessons.length - 1);
      setLessonTab("sentences");
      return { ...prev, lessons: nextLessons };
    });
  };

  const handleDeleteLesson = (idx) => {
    setEditingTopic((prev) => {
      const nextLessons = prev.lessons.filter((_, i) => i !== idx);
      setActiveLessonIdx(Math.max(0, Math.min(activeLessonIdx, nextLessons.length - 1)));
      return { ...prev, lessons: nextLessons };
    });
  };

  const handleGenerateAi = async () => {
    if (!activeLesson) return;
    setAiLoading(true);
    try {
      const res = await generateAdminTypingSentences({
        topicTitle: editingTopic.title,
        topicVi: editingTopic.titleVi,
        lessonTitle: activeLesson.title,
        cefr: activeLesson.cefr,
        count: Number(aiCount) || 5,
        extraPrompt: aiExtraPrompt,
      });
      const generated = res?.sentences || [];
      if (generated.length === 0) {
        notify("Gemini không trả về câu nào.");
        return;
      }
      updateActiveLesson((l) => ({
        ...l,
        sentences: [...(l.sentences || []), ...generated].map((s, idx) => ({
          ...s,
          order: idx + 1,
        })),
      }));
      setLessonTab("sentences");
      notify(`Đã thêm ${generated.length} câu từ Gemini!`);
    } catch (err) {
      notify(err?.response?.data?.message || "Lỗi khi gọi Gemini AI.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyJson = () => {
    if (!activeLesson) return;
    try {
      const parsed = JSON.parse(jsonDraft);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.sentences)
        ? parsed.sentences
        : null;
      if (!arr) {
        notify("JSON phải là mảng câu [...] hoặc object { sentences: [...] }");
        return;
      }
      const normalized = arr
        .filter((s) => s && s.en)
        .map((s, idx) => ({
          order: idx + 1,
          partNumber: Number(s.partNumber) || 1,
          partTitle: String(s.partTitle || "").trim(),
          en: String(s.en || "").trim(),
          vi: String(s.vi || "").trim(),
          context: String(s.context || "").trim(),
          chunk: String(s.chunk || "").trim(),
          note: String(s.note || "").trim(),
          grammarStt: String(s.grammarStt || "").trim(),
          grammarTitle: String(s.grammarTitle || "").trim(),
          alternatives: Array.isArray(s.alternatives)
            ? s.alternatives.map((a) => String(a).trim()).filter(Boolean)
            : [],
        }));
      updateActiveLesson((l) => ({ ...l, sentences: normalized }));
      setLessonTab("sentences");
      notify(`Đã nạp ${normalized.length} câu từ JSON!`);
    } catch {
      notify("JSON không hợp lệ — vui lòng kiểm tra lại cú pháp.");
    }
  };

  const handleUploadJsonFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setJsonDraft(String(ev.target?.result || ""));
      notify(`Đã đọc file ${file.name}. Bấm "Áp dụng JSON" để nạp.`);
    };
    reader.readAsText(file);
  };

  const handleDownloadJsonFile = () => {
    if (!activeLesson) return;
    const blob = new Blob(
      [JSON.stringify(activeLesson.sentences || [], null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeLesson.slug || "typing-lesson"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // EDITOR VIEW
  if (editingTopic) {
    return (
      <div className={c("page")}>
        <div className={c("header")}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className={c("btn")}
              onClick={() => setEditingTopic(null)}
            >
              <ArrowLeft size={15} />
              Quay lại
            </button>
            <div>
              <h1 className={c("title")}>
                {originalSlug
                  ? `Chỉnh sửa: ${editingTopic.title}`
                  : "Tạo Chủ Đề Luyện Gõ Mới"}
              </h1>
              <p className={c("subtitle")}>
                Thêm bài học không giới hạn, tạo câu bằng Gemini AI hoặc Import JSON.
              </p>
            </div>
          </div>

          <button
            type="button"
            className={c("btn", "btnPrimary")}
            onClick={handleSaveTopic}
            disabled={saving}
          >
            <Save size={15} />
            {saving ? "Đang lưu..." : "Lưu chủ đề"}
          </button>
        </div>

        <div className={c("editorShell")}>
          {/* LEFT: TOPIC INFO + LESSONS LIST */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className={c("panel")}>
              <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700 }}>
                Thông tin chủ đề (typing_topics)
              </h3>

              <div className={c("field")}>
                <label className={c("label")}>Tên Tiếng Anh *</label>
                <input
                  className={c("input")}
                  value={editingTopic.title}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, title: e.target.value })
                  }
                  placeholder="VD: Travel"
                />
              </div>

              <div className={c("field")}>
                <label className={c("label")}>Tên Tiếng Việt</label>
                <input
                  className={c("input")}
                  value={editingTopic.titleVi}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, titleVi: e.target.value })
                  }
                  placeholder="VD: Du lịch & Khám phá"
                />
              </div>

              <div className={c("grid2")}>
                <div className={c("field")}>
                  <label className={c("label")}>Slug</label>
                  <input
                    className={c("input")}
                    value={editingTopic.slug}
                    onChange={(e) =>
                      setEditingTopic({ ...editingTopic, slug: e.target.value })
                    }
                    placeholder="travel"
                  />
                </div>
                <div className={c("field")}>
                  <label className={c("label")}>Icon</label>
                  <select
                    className={c("select")}
                    value={editingTopic.iconKey || "plane"}
                    onChange={(e) =>
                      setEditingTopic({ ...editingTopic, iconKey: e.target.value })
                    }
                  >
                    <option value="plane">Plane (Du lịch)</option>
                    <option value="shoppingBag">Shopping Bag (Mua sắm)</option>
                    <option value="utensils">Utensils (Ẩm thực)</option>
                    <option value="laptop">Laptop (Công việc)</option>
                  </select>
                </div>
              </div>

              <div className={c("field")}>
                <label className={c("label")}>Mô tả ngắn</label>
                <textarea
                  className={c("textarea")}
                  rows={2}
                  value={editingTopic.description || ""}
                  onChange={(e) =>
                    setEditingTopic({
                      ...editingTopic,
                      description: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className={c("panel")}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
                  Bài học ({editingTopic.lessons.length})
                </h3>
                <button
                  type="button"
                  className={c("btn", "btnAccent")}
                  style={{ padding: "5px 10px", fontSize: 12.5 }}
                  onClick={handleAddLesson}
                >
                  <Plus size={14} />
                  Thêm bài
                </button>
              </div>

              {editingTopic.lessons.map((l, idx) => (
                <div
                  key={idx}
                  className={c("lessonTabItem", {
                    lessonTabActive: idx === activeLessonIdx,
                  })}
                  onClick={() => {
                    setActiveLessonIdx(idx);
                    setJsonDraft(JSON.stringify(l.sentences || [], null, 2));
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {l.order}. {l.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: "#64748b" }}>
                      {l.group} · {l.cefr} · {l.sentences?.length || 0} câu
                    </div>
                  </div>
                  <button
                    type="button"
                    className={c("btn", "btnDanger")}
                    style={{ padding: "4px 7px" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteLesson(idx);
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: LESSON EDITOR */}
          <div className={c("panel")}>
            {!activeLesson ? (
              <div style={{ textAlign: "center", padding: 32, color: "#64748b" }}>
                Chưa có bài học nào. Bấm "+ Thêm bài" ở cột bên trái.
              </div>
            ) : (
              <>
                <div className={c("grid2")}>
                  <div className={c("field")}>
                    <label className={c("label")}>Tên bài học (typing_lessons)</label>
                    <input
                      className={c("input")}
                      value={activeLesson.title}
                      onChange={(e) =>
                        updateActiveLesson((l) => ({
                          ...l,
                          title: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className={c("grid2")}>
                    <div className={c("field")}>
                      <label className={c("label")}>Nhóm trình độ</label>
                      <select
                        className={c("select")}
                        value={activeLesson.group}
                        onChange={(e) =>
                          updateActiveLesson((l) => ({
                            ...l,
                            group: e.target.value,
                          }))
                        }
                      >
                        <option value="BEGINNER">A1–A2 Beginner</option>
                        <option value="INTERMEDIATE">B1–B2 Intermediate</option>
                        <option value="ADVANCED">C1–C2 Advanced</option>
                      </select>
                    </div>
                    <div className={c("field")}>
                      <label className={c("label")}>Badge CEFR</label>
                      <select
                        className={c("select")}
                        value={activeLesson.cefr}
                        onChange={(e) =>
                          updateActiveLesson((l) => ({
                            ...l,
                            cefr: e.target.value,
                          }))
                        }
                      >
                        <option value="A1">A1</option>
                        <option value="A2">A2</option>
                        <option value="B1">B1</option>
                        <option value="B2">B2</option>
                        <option value="C1">C1</option>
                        <option value="C2">C2</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className={c("subTabs")}>
                  <button
                    type="button"
                    className={c("subTab", {
                      subTabActive: lessonTab === "sentences",
                    })}
                    onClick={() => setLessonTab("sentences")}
                  >
                    Danh sách câu ({activeLesson.sentences?.length || 0})
                  </button>
                  <button
                    type="button"
                    className={c("subTab", { subTabActive: lessonTab === "ai" })}
                    onClick={() => setLessonTab("ai")}
                  >
                    <Sparkles size={14} />
                    AI Tạo câu (Gemini)
                  </button>
                  <button
                    type="button"
                    className={c("subTab", { subTabActive: lessonTab === "json" })}
                    onClick={() => {
                      setJsonDraft(
                        JSON.stringify(activeLesson.sentences || [], null, 2)
                      );
                      setLessonTab("json");
                    }}
                  >
                    <FileJson size={14} />
                    Import / Export JSON
                  </button>
                </div>

                {lessonTab === "sentences" && (() => {
                  const maxPart = Math.max(
                    3,
                    extraMaxPart,
                    ...(activeLesson.sentences || []).map(
                      (item) => Number(item.partNumber) || 1
                    )
                  );
                  return (
                  <div>
                    {(activeLesson.sentences || []).map((s, sIdx) => (
                      <div key={sIdx} className={c("sentenceRow")}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 8,
                          }}
                        >
                          <strong style={{ fontSize: 13 }}>Câu {sIdx + 1}</strong>
                          <button
                            type="button"
                            className={c("btn", "btnDanger")}
                            style={{ padding: "3px 8px", fontSize: 12 }}
                            onClick={() =>
                              updateActiveLesson((l) => ({
                                ...l,
                                sentences: l.sentences.filter((_, i) => i !== sIdx),
                              }))
                            }
                          >
                            Xóa
                          </button>
                        </div>
                        <div className={c("grid2")}>
                          <div className={c("field")}>
                            <label className={c("label")}>Câu tiếng Anh *</label>
                            <input
                              className={c("input")}
                              value={s.en}
                              onChange={(e) =>
                                updateActiveLesson((l) => {
                                  const arr = [...l.sentences];
                                  arr[sIdx] = { ...arr[sIdx], en: e.target.value };
                                  return { ...l, sentences: arr };
                                })
                              }
                            />
                          </div>
                          <div className={c("field")}>
                            <label className={c("label")}>Nghĩa tiếng Việt *</label>
                            <input
                              className={c("input")}
                              value={s.vi}
                              onChange={(e) =>
                                updateActiveLesson((l) => {
                                  const arr = [...l.sentences];
                                  arr[sIdx] = { ...arr[sIdx], vi: e.target.value };
                                  return { ...l, sentences: arr };
                                })
                              }
                            />
                          </div>
                          <div className={c("field")}>
                            <label className={c("label")}>Cụm từ nhấn (Chunk)</label>
                            <input
                              className={c("input")}
                              value={s.chunk || ""}
                              onChange={(e) =>
                                updateActiveLesson((l) => {
                                  const arr = [...l.sentences];
                                  arr[sIdx] = {
                                    ...arr[sIdx],
                                    chunk: e.target.value,
                                  };
                                  return { ...l, sentences: arr };
                                })
                              }
                            />
                          </div>
                          <div className={c("field")}>
                            <label className={c("label")}>Ngữ cảnh</label>
                            <input
                              className={c("input")}
                              value={s.context || ""}
                              onChange={(e) =>
                                updateActiveLesson((l) => {
                                  const arr = [...l.sentences];
                                  arr[sIdx] = {
                                    ...arr[sIdx],
                                    context: e.target.value,
                                  };
                                  return { ...l, sentences: arr };
                                })
                              }
                            />
                          </div>
                        </div>
                        <div className={c("grid2")}>
                          <div className={c("field")}>
                            <label className={c("label")}>Đoạn (Part)</label>
                            <div style={{ display: "flex", gap: 6 }}>
                              <select
                                className={c("select")}
                                style={{ flex: 1 }}
                                value={s.partNumber || 1}
                                onChange={(e) =>
                                  updateActiveLesson((l) => {
                                    const arr = [...l.sentences];
                                    arr[sIdx] = {
                                      ...arr[sIdx],
                                      partNumber: Number(e.target.value),
                                    };
                                    return { ...l, sentences: arr };
                                  })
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
                                style={{ padding: "0 10px", whiteSpace: "nowrap" }}
                                title="Thêm đoạn mới"
                                onClick={() => {
                                  const nextPart = maxPart + 1;
                                  setExtraMaxPart(nextPart);
                                  updateActiveLesson((l) => {
                                    const arr = [...l.sentences];
                                    arr[sIdx] = {
                                      ...arr[sIdx],
                                      partNumber: nextPart,
                                    };
                                    return { ...l, sentences: arr };
                                  });
                                }}
                              >
                                <Plus size={14} /> Đoạn {maxPart + 1}
                              </button>
                            </div>
                          </div>
                          <div className={c("grid2")}>
                            <div className={c("field")}>
                              <label className={c("label")}>Mã Grammar (stt/subId)</label>
                              <input
                                className={c("input")}
                                placeholder="VD: 21/modal-verbs"
                                value={s.grammarStt || ""}
                                onChange={(e) =>
                                  updateActiveLesson((l) => {
                                    const arr = [...l.sentences];
                                    arr[sIdx] = {
                                      ...arr[sIdx],
                                      grammarStt: e.target.value,
                                    };
                                    return { ...l, sentences: arr };
                                  })
                                }
                              />
                            </div>
                            <div className={c("field")}>
                              <label className={c("label")}>Tên Ngữ pháp liên quan</label>
                              <input
                                className={c("input")}
                                placeholder="VD: Câu bị động"
                                value={s.grammarTitle || ""}
                                onChange={(e) =>
                                  updateActiveLesson((l) => {
                                    const arr = [...l.sentences];
                                    arr[sIdx] = {
                                      ...arr[sIdx],
                                      grammarTitle: e.target.value,
                                    };
                                    return { ...l, sentences: arr };
                                  })
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className={c("field")}>
                          <label className={c("label")}>Giải thích ngắn</label>
                          <input
                            className={c("input")}
                            value={s.note || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => {
                                const arr = [...l.sentences];
                                arr[sIdx] = { ...arr[sIdx], note: e.target.value };
                                return { ...l, sentences: arr };
                              })
                            }
                          />
                        </div>

                        <div className={c("field")} style={{ marginBottom: 0 }}>
                          <label className={c("label")}>
                            Các cách dịch khác được chấp nhận (mỗi câu 1 dòng)
                          </label>
                          <textarea
                            className={c("textarea")}
                            rows={2}
                            placeholder={"Our flight was delayed two hours.\nOur flight has been delayed for two hours."}
                            value={(s.alternatives || []).join("\n")}
                            onChange={(e) =>
                              updateActiveLesson((l) => {
                                const arr = [...l.sentences];
                                arr[sIdx] = {
                                  ...arr[sIdx],
                                  alternatives: e.target.value
                                    .split("\n")
                                    .map((line) => line.trim())
                                    .filter(Boolean),
                                };
                                return { ...l, sentences: arr };
                              })
                            }
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      className={c("btn")}
                      onClick={() =>
                        updateActiveLesson((l) => {
                          const prev = l.sentences || [];
                          const lastPart =
                            prev.length > 0
                              ? Number(prev[prev.length - 1].partNumber) || 1
                              : 1;
                          return {
                            ...l,
                            sentences: [
                              ...prev,
                              {
                                order: prev.length + 1,
                                partNumber: lastPart,
                                en: "",
                                vi: "",
                                context: "",
                                chunk: "",
                                note: "",
                              },
                            ],
                          };
                        })
                      }
                    >
                      <Plus size={15} />
                      Thêm câu thủ công
                    </button>
                  </div>
                  );
                })()}

                {lessonTab === "ai" && (
                  <div>
                    <div className={c("grid2")}>
                      <div className={c("field")}>
                        <label className={c("label")}>Số câu muốn tạo (2–15)</label>
                        <input
                          type="number"
                          min={2}
                          max={15}
                          className={c("input")}
                          value={aiCount}
                          onChange={(e) => setAiCount(e.target.value)}
                        />
                      </div>
                      <div className={c("field")}>
                        <label className={c("label")}>Trình độ đang chọn</label>
                        <input
                          className={c("input")}
                          value={`${activeLesson.cefr} (${activeLesson.group})`}
                          disabled
                        />
                      </div>
                    </div>
                    <div className={c("field")}>
                      <label className={c("label")}>
                        Yêu cầu thêm cho Gemini (tùy chọn)
                      </label>
                      <textarea
                        className={c("textarea")}
                        rows={3}
                        placeholder="VD: Tập trung vào câu hỏi lịch sự khi check-in khách sạn, tránh từ vựng quá hàn lâm..."
                        value={aiExtraPrompt}
                        onChange={(e) => setAiExtraPrompt(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className={c("btn", "btnAccent")}
                      onClick={handleGenerateAi}
                      disabled={aiLoading}
                    >
                      <Sparkles size={15} />
                      {aiLoading
                        ? "Gemini đang tạo câu..."
                        : "Tự sinh câu bằng Gemini"}
                    </button>
                  </div>
                )}

                {lessonTab === "json" && (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginBottom: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className={c("btn")}
                        onClick={() =>
                          setJsonDraft(
                            JSON.stringify(SAMPLE_SENTENCES_JSON, null, 2)
                          )
                        }
                      >
                        Chèn mẫu JSON chuẩn
                      </button>

                      <label className={c("btn")} style={{ cursor: "pointer" }}>
                        <Upload size={14} />
                        Tải lên file .json
                        <input
                          type="file"
                          accept=".json,application/json"
                          hidden
                          onChange={handleUploadJsonFile}
                        />
                      </label>

                      <button
                        type="button"
                        className={c("btn")}
                        onClick={handleDownloadJsonFile}
                      >
                        <Download size={14} />
                        Xuất file .json
                      </button>
                    </div>

                    <textarea
                      className={c("jsonTextarea")}
                      value={jsonDraft}
                      onChange={(e) => setJsonDraft(e.target.value)}
                      placeholder="Dán mảng JSON câu vào đây..."
                    />

                    <div style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className={c("btn", "btnPrimary")}
                        onClick={handleApplyJson}
                      >
                        Áp dụng JSON vào bài học
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {toastMsg && <div className={c("toast")}>{toastMsg}</div>}
      </div>
    );
  }

  // LIST VIEW
  return (
    <div className={c("page")}>
      <div className={c("header")}>
        <div>
          <h1 className={c("title")}>Quản lý Luyện gõ câu (Typing CMS)</h1>
          <p className={c("subtitle")}>
            Thêm chủ đề (`typing_topics`), bài học (`typing_lessons`), tạo câu tự động bằng Gemini AI hoặc Import file JSON.
          </p>
        </div>
        <button
          type="button"
          className={c("btn", "btnPrimary")}
          onClick={() => openEditor(createEmptyTopic())}
        >
          <Plus size={16} />
          Thêm chủ đề mới
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
          Đang tải danh sách chủ đề...
        </div>
      ) : (
        <div className={c("topicGrid")}>
          {topics.map((topic) => {
            const totalSentences = (topic.lessons || []).reduce(
              (sum, l) => sum + (l.sentences?.length || 0),
              0
            );
            return (
              <div key={topic.slug} className={c("topicCard")}>
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <strong style={{ fontSize: 16 }}>
                      {topic.title} · {topic.titleVi}
                    </strong>
                    <span
                      className={c(
                        "badge",
                        topic.isPublished ? "badgePublished" : "badgeDraft"
                      )}
                    >
                      {topic.isPublished ? "Đã xuất bản" : "Bản nháp"}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: "0 0 8px",
                      fontSize: 13,
                      color: "#64748b",
                    }}
                  >
                    {topic.description}
                  </p>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: "#475569" }}>
                    {topic.lessons?.length || 0} bài học · {totalSentences} câu
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className={c("btn", "btnPrimary")}
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => openEditor(topic)}
                  >
                    Chỉnh sửa
                  </button>
                  <button
                    type="button"
                    className={c("btn")}
                    onClick={() => handleTogglePublish(topic.slug)}
                    title={topic.isPublished ? "Ẩn" : "Xuất bản"}
                  >
                    {topic.isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    type="button"
                    className={c("btn", "btnDanger")}
                    onClick={() => handleDeleteTopic(topic.slug)}
                    title="Xóa chủ đề"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {toastMsg && <div className={c("toast")}>{toastMsg}</div>}
    </div>
  );
}

export default TypingDashboard;
