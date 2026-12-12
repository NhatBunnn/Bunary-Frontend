import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import styles from "./GrammarDashboard.module.css";
import { bindClass } from "@/utils/classnames";
import { GRAMMAR_STAGES } from "@/features/grammar/data/grammarStages";
import {
  getAllCollections,
  resetGrammarStore,
  SAMPLE_LESSON_JSON,
  saveAllCollections,
  upsertCollection,
} from "@/features/grammar/data/grammarStore";
import {
  createAdminGrammarCollection,
  fetchAdminGrammarCollections,
  generateAdminGrammarExercises,
  generateAdminGrammarTheory,
  saveAdminGrammarCollection,
  toggleAdminGrammarPublish,
} from "@/features/grammar/services/grammarApi";
import { parseCanonicalExercisesJson } from "@/features/grammar/utils/grammarBlocks";

const c = bindClass(styles);

function GrammarDashboard() {
  const navigate = useNavigate();
  const [collections, setCollections] = useState(() => getAllCollections());

  useEffect(() => {
    let active = true;
    fetchAdminGrammarCollections()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setCollections(data);
        }
      })
      .catch(() => {
        // Fallback to local store when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [contentFilter, setContentFilter] = useState("all");

  // Unified Editor State
  const [editingCol, setEditingCol] = useState(null);
  const [colTab, setColTab] = useState("lessons"); // 'meta' | 'lessons'
  const [editingLessonIdx, setEditingLessonIdx] = useState(null);
  const [lessonTab, setLessonTab] = useState("theory"); // 'info' | 'theory' | 'exercises' | 'json'
  const [jsonDraft, setJsonDraft] = useState("");
  const [showCanonicalJson, setShowCanonicalJson] = useState(false);
  const [canonicalJsonText, setCanonicalJsonText] = useState("");
  const [aiTheoryLoading, setAiTheoryLoading] = useState(false);
  const [aiTheoryPrompt, setAiTheoryPrompt] = useState("");
  const [aiExLoading, setAiExLoading] = useState(false);
  const [aiExCount, setAiExCount] = useState(10);
  const [aiExPrompt, setAiExPrompt] = useState("");
  const [aiExAppend, setAiExAppend] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2600);
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return collections.filter((col) => {
      const hasContent = (col.lessons?.length || 0) > 0;
      const matchQuery =
        !q ||
        col.vi.toLowerCase().includes(q) ||
        col.en.toLowerCase().includes(q) ||
        (col.scope || "").toLowerCase().includes(q) ||
        col.stt.includes(q);
      const matchStage = stageFilter === "all" || col.stageId === stageFilter;
      const matchContent =
        contentFilter === "all" ||
        (contentFilter === "ready" ? hasContent : !hasContent);
      return matchQuery && matchStage && matchContent;
    });
  }, [collections, search, stageFilter, contentFilter]);

  const readyCount = collections.filter((r) => (r.lessons?.length || 0) > 0).length;
  const publishedCount = collections.filter((r) => r.published !== false).length;

  const togglePublish = async (stt) => {
    try {
      const updated = await toggleAdminGrammarPublish(stt);
      if (updated) {
        setCollections((prev) =>
          prev.map((col) => (col.stt === stt ? updated : col))
        );
        notify("Đã cập nhật trạng thái hiển thị trên DB (đồng bộ ra /grammar)");
        return;
      }
    } catch {
      // Fallback to local store
    }
    const next = collections.map((col) =>
      col.stt === stt ? { ...col, published: col.published === false } : col
    );
    setCollections(next);
    saveAllCollections(next);
    notify("Đã cập nhật trạng thái hiển thị (local)");
  };

  const handleResetDemo = () => {
    if (!window.confirm("Khôi phục toàn bộ dữ liệu Ngữ pháp về mặc định?")) return;
    const defaults = resetGrammarStore();
    setCollections(defaults);
    notify("Đã khôi phục dữ liệu mặc định");
  };

  const openEditModal = (col, defaultLessonIdx = null) => {
    const clone = JSON.parse(JSON.stringify(col));
    setEditingCol(clone);
    setEditingLessonIdx(defaultLessonIdx);
    setColTab(clone.lessons?.length > 0 ? "lessons" : "meta");
    setLessonTab("theory");
    if (defaultLessonIdx !== null && clone.lessons?.[defaultLessonIdx]) {
      setJsonDraft(JSON.stringify(clone.lessons[defaultLessonIdx], null, 2));
    }
  };

  const openCreateModal = () => {
    const nextStt = String(collections.length + 1).padStart(2, "0");
    setEditingCol({
      isNew: true,
      stt: nextStt,
      en: "",
      vi: "",
      scope: "",
      stageId: "stage-1",
      stageLabel: "Giai đoạn 1",
      level: "A0–A1",
      published: true,
      lessons: [],
    });
    setEditingLessonIdx(null);
    setColTab("meta");
  };

  const addNewLesson = () => {
    const nextOrder = String((editingCol.lessons?.length || 0) + 1).padStart(
      2,
      "0"
    );
    const newLesson = {
      id: `lesson-${Date.now()}`,
      order: nextOrder,
      groupLabel: "",
      en: editingCol.en || "New Lesson",
      vi: editingCol.vi ? `${editingCol.vi} (Bài ${nextOrder})` : `Bài ${nextOrder}`,
      formula: "",
      intro: "",
      sections: [
        {
          key: "part1",
          badge: "Phần 1",
          title: "Khái niệm & Công thức cốt lõi",
          summary: "",
          items: [
            {
              name: "Quy tắc chính",
              role: "",
              suffixes: "",
              exampleEn: "",
              exampleVi: "",
            },
          ],
        },
      ],
      exercises: [
        {
          type: "mcq",
          prompt: "",
          options: ["", "", "", ""],
          answer: 0,
          explanation: "",
        },
      ],
    };

    const nextIdx = editingCol.lessons?.length || 0;
    setEditingCol((prev) => ({
      ...prev,
      lessons: [...(prev.lessons || []), newLesson],
    }));
    setEditingLessonIdx(nextIdx);
    setLessonTab("info");
    setJsonDraft(JSON.stringify(newLesson, null, 2));
  };

  const activeLesson =
    editingCol && editingLessonIdx !== null
      ? editingCol.lessons?.[editingLessonIdx] || null
      : null;

  const updateActiveLesson = (updater) => {
    setEditingCol((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l, idx) =>
        idx === editingLessonIdx ? updater(l) : l
      ),
    }));
  };

  const normalizeSectionsBlocks = (sections) => {
    if (!Array.isArray(sections)) return sections;
    return sections.map((sec, idx) => {
      const blocks = Array.isArray(sec.blocks) ? sec.blocks : sec.items;
      return {
        ...sec,
        key: sec.key || `part${idx + 1}`,
        badge: sec.badge || `Phần ${idx + 1}`,
        items: Array.isArray(blocks) ? blocks : [],
      };
    });
  };

  const handleAiGenerateTheory = async () => {
    if (!activeLesson) return;
    const topicVi = (activeLesson.vi || editingCol?.vi || "").trim();
    const topicEn = (activeLesson.en || editingCol?.en || "").trim();
    if (!topicVi && !topicEn) {
      notify("Vui lòng nhập Tên bài học (Tiếng Việt hoặc Tiếng Anh) trước khi dùng AI.");
      return;
    }
    setAiTheoryLoading(true);
    try {
      const res = await generateAdminGrammarTheory({
        topicEn,
        topicVi,
        level: editingCol?.level || "A1-B1",
        formula: activeLesson.formula || "",
        extraPrompt: aiTheoryPrompt,
      });
      if (!res?.sections?.length) {
        notify("AI không trả về dữ liệu lý thuyết hợp lệ.");
        return;
      }
      const normalizedSections = normalizeSectionsBlocks(res.sections);
      updateActiveLesson((cur) => ({
        ...cur,
        intro: cur.intro?.trim() ? cur.intro : (res.intro || ""),
        formula: cur.formula?.trim() ? cur.formula : (res.formula || ""),
        sections: normalizedSections,
      }));
      notify(`AI đã sinh ${normalizedSections.length} phần lý thuyết chuẩn!`);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Lỗi gọi AI sinh lý thuyết";
      notify(msg);
    } finally {
      setAiTheoryLoading(false);
    }
  };

  const handleAiGenerateExercises = async () => {
    if (!activeLesson) return;
    const topicVi = (activeLesson.vi || editingCol?.vi || "").trim();
    const topicEn = (activeLesson.en || editingCol?.en || "").trim();
    if (!topicVi && !topicEn) {
      notify("Vui lòng nhập Tên bài học (Tiếng Việt hoặc Tiếng Anh) trước khi dùng AI.");
      return;
    }
    setAiExLoading(true);
    try {
      const res = await generateAdminGrammarExercises({
        topicEn,
        topicVi,
        level: editingCol?.level || "A1-B1",
        formula: activeLesson.formula || "",
        count: aiExCount,
        extraPrompt: aiExPrompt,
      });
      const generated = res?.canonicalExercises || [];
      if (!generated.length) {
        notify("AI không trả về câu hỏi nào.");
        return;
      }
      updateActiveLesson((cur) => {
        const existing = aiExAppend ? (cur.canonicalExercises || []) : [];
        const merged = [
          ...existing,
          ...generated.map((item, idx) => ({
            ...item,
            id: `q_${existing.length + idx + 1}`,
          })),
        ];
        return {
          ...cur,
          canonicalExercises: merged,
        };
      });
      notify(`AI đã sinh ${generated.length} câu bài tập chuẩn!`);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Lỗi gọi AI sinh bài tập";
      notify(msg);
    } finally {
      setAiExLoading(false);
    }
  };

  const applyJsonImport = () => {
    try {
      const parsed = JSON.parse(jsonDraft);
      const nextSections = parsed.sections
        ? normalizeSectionsBlocks(parsed.sections)
        : undefined;
      updateActiveLesson((cur) => ({
        ...cur,
        ...parsed,
        ...(nextSections ? { sections: nextSections } : {}),
        id: cur.id,
        order: cur.order,
      }));
      setLessonTab("theory");
      notify("Đã nạp nội dung từ JSON vào bài học!");
    } catch {
      notify("JSON không hợp lệ — vui lòng kiểm tra lại cú pháp.");
    }
  };

  const handleSaveCollection = async () => {
    if (!editingCol.vi.trim() || !editingCol.en.trim()) {
      notify("Vui lòng nhập đầy đủ tên Tiếng Việt và Tiếng Anh");
      return;
    }
    const isNew = Boolean(editingCol.isNew);
    const stageObj = GRAMMAR_STAGES.find((s) => s.id === editingCol.stageId);
    const toSave = {
      ...editingCol,
      stageLabel: stageObj?.stageLabel || editingCol.stageLabel,
      stageTitle: stageObj?.title || editingCol.stageTitle,
      level: stageObj?.level || editingCol.level,
    };
    delete toSave.isNew;

    try {
      const saved = isNew
        ? await createAdminGrammarCollection(toSave)
        : await saveAdminGrammarCollection(toSave.stt, toSave);
      if (saved) {
        setCollections((prev) => {
          const exists = prev.some((c) => c.stt === saved.stt);
          return exists
            ? prev.map((c) => (c.stt === saved.stt ? saved : c))
            : [saved, ...prev];
        });
        setEditingCol(null);
        setEditingLessonIdx(null);
        notify(`Đã lưu #${saved.stt} – ${saved.vi} vào Database`);
        return;
      }
    } catch {
      // Fallback to local store
    }

    const nextAll = upsertCollection(toSave);
    setCollections(nextAll);
    setEditingCol(null);
    setEditingLessonIdx(null);
    notify(`Đã lưu #${toSave.stt} – ${toSave.vi} (local)`);
  };

  return (
    <div className={c("page")}>
      {/* Header */}
      <div className={c("header")}>
        <div>
          <h1 className={c("title")}>Quản lý Ngữ pháp (Unified CMS)</h1>
          <p className={c("subtitle")}>
            1 quy chuẩn chung duy nhất: Mọi chỉnh sửa ở đây sẽ đồng bộ trực tiếp
            ra trang học <code>/grammar</code>.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className={c("iconBtn")}
            style={{ height: 38 }}
            onClick={() => navigate("/admin/grammar/editor")}
          >
            <Edit3 size={14} />
            Mở Document Editor (Mockup)
          </button>
          <button
            type="button"
            className={c("iconBtn")}
            style={{ height: 38 }}
            onClick={handleResetDemo}
            title="Khôi phục dữ liệu mẫu ban đầu"
          >
            <RotateCcw size={14} />
            Reset mẫu
          </button>
          <button
            type="button"
            className={c("btnPrimary")}
            onClick={openCreateModal}
          >
            <Plus size={16} />
            Thêm bộ sưu tập
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className={c("kpiGrid")}>
        <div className={c("kpiCard")}>
          <span className={c("kpiLabel")}>Tổng giai đoạn</span>
          <span className={c("kpiValue")}>{GRAMMAR_STAGES.length}</span>
        </div>
        <div className={c("kpiCard")}>
          <span className={c("kpiLabel")}>Tổng bộ sưu tập</span>
          <span className={c("kpiValue")}>{collections.length}</span>
        </div>
        <div className={c("kpiCard")}>
          <span className={c("kpiLabel")}>Đã có bài học</span>
          <span className={c("kpiValue")}>{readyCount}</span>
        </div>
        <div className={c("kpiCard")}>
          <span className={c("kpiLabel")}>Đang hiển thị (Published)</span>
          <span className={c("kpiValue")}>{publishedCount}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className={c("filterBar")}>
        <div className={c("filterLeft")}>
          <div className={c("searchWrap")}>
            <Search size={15} className={c("searchIcon")} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm STT, tên bộ sưu tập, phạm vi..."
              className={c("searchInput")}
            />
          </div>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className={c("selectInput")}
          >
            <option value="all">Tất cả 6 giai đoạn</option>
            {GRAMMAR_STAGES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.stageLabel}: {st.title} ({st.level})
              </option>
            ))}
          </select>

          <select
            value={contentFilter}
            onChange={(e) => setContentFilter(e.target.value)}
            className={c("selectInput")}
          >
            <option value="all">Mọi trạng thái nội dung</option>
            <option value="ready">Đã có bài học</option>
            <option value="empty">Chưa có bài học</option>
          </select>
        </div>

        <span style={{ fontSize: 12.5, color: "#6b7280", fontWeight: 600 }}>
          Hiển thị {filteredRows.length} / {collections.length} mục
        </span>
      </div>

      {/* Table */}
      <div className={c("tableCard")}>
        <div className={c("tableWrap")}>
          <table className={c("table")}>
            <thead>
              <tr>
                <th>STT</th>
                <th>Bộ sưu tập</th>
                <th>Giai đoạn / CEFR</th>
                <th>Cấu trúc bên trong</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((col) => {
                const lessonCount = col.lessons?.length || 0;
                const exCount = (col.lessons || []).reduce(
                  (acc, l) =>
                    acc +
                    (l.canonicalExercises?.length || l.exercises?.length || 0),
                  0
                );

                return (
                  <tr key={col.stt}>
                    <td>
                      <span className={c("sttBadge")}>#{col.stt}</span>
                    </td>
                    <td>
                      <div className={c("colTitle")}>
                        {col.en} – {col.vi}
                      </div>
                      <div className={c("colScope")} title={col.scope}>
                        {col.scope}
                      </div>
                    </td>
                    <td>
                      <div className={c("colTitle")}>{col.stageLabel}</div>
                      <div className={c("colSub")}>{col.level}</div>
                    </td>
                    <td>
                      {lessonCount > 0 ? (
                        <span className={c("pill", "pillIndigo")}>
                          <CheckCircle2 size={12} />
                          {lessonCount} bài học • {exCount} câu hỏi
                        </span>
                      ) : (
                        <span className={c("pill", "pillAmber")}>
                          Chưa có bài học
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={c(
                          "pill",
                          col.published !== false ? "pillGreen" : "pillGray"
                        )}
                      >
                        {col.published !== false ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      <div className={c("actionsCell")}>
                        <button
                          type="button"
                          className={c("iconBtn")}
                          onClick={() => openEditModal(col)}
                        >
                          <Edit3 size={13} />
                          Quản lý / Sửa
                        </button>
                        {lessonCount === 1 && (
                          <button
                            type="button"
                            className={c("iconBtn")}
                            onClick={() =>
                              navigate(
                                `/admin/grammar/editor?stt=${col.stt}&lessonId=${col.lessons[0].id}`
                              )
                            }
                          >
                            Soạn tài liệu
                          </button>
                        )}
                        <button
                          type="button"
                          className={c("iconBtn")}
                          onClick={() => togglePublish(col.stt)}
                          title={col.published !== false ? "Ẩn" : "Xuất bản"}
                        >
                          {col.published !== false ? (
                            <EyeOff size={13} />
                          ) : (
                            <Eye size={13} />
                          )}
                        </button>
                        {lessonCount > 0 && (
                          <button
                            type="button"
                            className={c("iconBtn")}
                            onClick={() => navigate(`/grammar/${col.stt}`)}
                            title="Xem ngoài web"
                          >
                            <ExternalLink size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* UNIFIED EDITOR MODAL */}
      {editingCol && (
        <div
          className={c("modalBackdrop")}
          onClick={() => {
            setEditingCol(null);
            setEditingLessonIdx(null);
          }}
        >
          <div
            className={c("modalPanel")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={c("modalHeader")}>
              <h2 className={c("modalTitle")}>
                {editingCol.isNew
                  ? "Thêm bộ sưu tập Ngữ pháp mới"
                  : activeLesson
                  ? `Sửa #${editingCol.stt}.${activeLesson.order} – ${activeLesson.vi}`
                  : `Quản lý #${editingCol.stt} – ${editingCol.vi}`}
              </h2>
              <button
                type="button"
                className={c("iconBtn")}
                onClick={() => {
                  setEditingCol(null);
                  setEditingLessonIdx(null);
                }}
              >
                <X size={15} />
              </button>
            </div>

            {activeLesson ? (
              /* LEVEL 2: UNIFIED LESSON EDITOR */
              <>
                <div className={c("subBackBar")}>
                  <button
                    type="button"
                    className={c("iconBtn")}
                    onClick={() => setEditingLessonIdx(null)}
                  >
                    <ArrowLeft size={13} />
                    Quay lại danh sách bài học ({editingCol.lessons.length})
                  </button>
                  <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
                    Chuẩn: Thông tin → Khối lý thuyết → Bài tập
                  </span>
                </div>

                <div className={c("modalTabs")}>
                  <button
                    type="button"
                    onClick={() => setLessonTab("info")}
                    className={c("modalTab", {
                      modalTabActive: lessonTab === "info",
                    })}
                  >
                    1. Thông tin & Công thức
                  </button>
                  <button
                    type="button"
                    onClick={() => setLessonTab("theory")}
                    className={c("modalTab", {
                      modalTabActive: lessonTab === "theory",
                    })}
                  >
                    2. Lý thuyết ({activeLesson.sections?.length || 0} phần)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLessonTab("exercises")}
                    className={c("modalTab", {
                      modalTabActive: lessonTab === "exercises",
                    })}
                  >
                    3. Bài tập (
                    {activeLesson.canonicalExercises?.length ||
                      activeLesson.exercises?.length ||
                      0}{" "}
                    câu)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setJsonDraft(JSON.stringify(activeLesson, null, 2));
                      setLessonTab("json");
                    }}
                    className={c("modalTab", {
                      modalTabActive: lessonTab === "json",
                    })}
                  >
                    <Code2 size={13} style={{ marginRight: 4, display: "inline" }} />
                    Import JSON
                  </button>
                </div>

                <div className={c("modalBody")}>
                  {lessonTab === "info" && (
                    <div className={c("formGrid")}>
                      <div className={c("formGroup")}>
                        <label className={c("label")}>Tên bài học (Tiếng Việt)</label>
                        <input
                          className={c("input")}
                          value={activeLesson.vi}
                          onChange={(e) =>
                            updateActiveLesson((l) => ({
                              ...l,
                              vi: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={c("formGroup")}>
                        <label className={c("label")}>Tên bài học (Tiếng Anh)</label>
                        <input
                          className={c("input")}
                          value={activeLesson.en}
                          onChange={(e) =>
                            updateActiveLesson((l) => ({
                              ...l,
                              en: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={c("formGroup", "formGroupFull")}>
                        <label className={c("label")}>Công thức tóm tắt (tùy chọn)</label>
                        <input
                          className={c("input")}
                          placeholder="VD: S + V(s/es) + O"
                          value={activeLesson.formula || ""}
                          onChange={(e) =>
                            updateActiveLesson((l) => ({
                              ...l,
                              formula: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={c("formGroup", "formGroupFull")}>
                        <label className={c("label")}>Giới thiệu ngắn</label>
                        <textarea
                          rows={2}
                          className={c("textarea")}
                          value={activeLesson.intro || ""}
                          onChange={(e) =>
                            updateActiveLesson((l) => ({
                              ...l,
                              intro: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}

                  {lessonTab === "theory" && (
                    <>
                      <div
                        className={c("subBox")}
                        style={{
                          background: "linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)",
                          borderColor: "#c7d2fe",
                        }}
                      >
                        <div className={c("subBoxHeader")}>
                          <div>
                            <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#3730a3" }}>
                              <Sparkles size={15} /> AI Tự sinh Lý thuyết chuẩn (Gemini)
                            </strong>
                            <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>
                              Tự động tạo số phần lý thuyết phù hợp với từng bài (linh hoạt theo chủ điểm, không cố định số phần) theo cấu trúc block (paragraph, heading, example, table, note, divider).
                            </div>
                          </div>
                          <button
                            type="button"
                            className={c("btnPrimary")}
                            disabled={aiTheoryLoading}
                            onClick={handleAiGenerateTheory}
                            style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}
                          >
                            {aiTheoryLoading ? (
                              <>
                                <Loader2 size={14} className="animate-spin" /> Đang sinh...
                              </>
                            ) : (
                              <>
                                <Sparkles size={14} /> AI Sinh lý thuyết
                              </>
                            )}
                          </button>
                        </div>
                        <input
                          className={c("input")}
                          placeholder="Ghi chú thêm cho AI (tùy chọn, VD: Tập trung phân biệt với Thì quá khứ đơn, thêm bảng chia động từ...)"
                          value={aiTheoryPrompt}
                          onChange={(e) => setAiTheoryPrompt(e.target.value)}
                          disabled={aiTheoryLoading}
                        />
                      </div>

                      {(activeLesson.sections || []).map((sec, sIdx) => {
                        const secBlocks = sec.blocks || sec.items || [];
                        const isBlockFormat = secBlocks.length > 0 && Boolean(secBlocks[0]?.type);
                        return (
                        <div key={sec.key || sIdx} className={c("subBox")}>
                          <div className={c("subBoxHeader")}>
                            <strong>
                              {sec.badge || `Phần ${sIdx + 1}`}
                              {isBlockFormat && (
                                <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 600, color: "#4f46e5", background: "#eef2ff", padding: "2px 8px", borderRadius: 999 }}>
                                  {secBlocks.length} blocks
                                </span>
                              )}
                            </strong>
                            <button
                              type="button"
                              className={c("iconBtn")}
                              onClick={() =>
                                updateActiveLesson((l) => ({
                                  ...l,
                                  sections: l.sections.filter(
                                    (_, i) => i !== sIdx
                                  ),
                                }))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <input
                            className={c("input")}
                            placeholder="Tiêu đề phần..."
                            value={sec.title || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                sections: l.sections.map((s, i) =>
                                  i === sIdx ? { ...s, title: e.target.value } : s
                                ),
                              }))
                            }
                          />
                          {isBlockFormat ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 10px", fontSize: 12, color: "#374151" }}>
                              {secBlocks.slice(0, 5).map((blk, bIdx) => (
                                <div key={bIdx} style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
                                  <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#6366f1", minWidth: 64 }}>
                                    [{blk.type}]
                                  </span>
                                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {blk.type === "example"
                                      ? `${blk.en || ""} — ${blk.vi || ""}`
                                      : blk.type === "table"
                                      ? `Bảng (${(blk.headers || []).join(" | ")}) · ${(blk.rows || []).length} dòng`
                                      : blk.type === "divider"
                                      ? "─── Đường kẻ phân cách ───"
                                      : (blk.text || blk.html || "").replace(/<[^>]+>/g, "")}
                                  </span>
                                </div>
                              ))}
                              {secBlocks.length > 5 && (
                                <div style={{ fontSize: 11, color: "#6b7280", fontStyle: "italic" }}>
                                  ... và {secBlocks.length - 5} block khác (xem/sửa chi tiết ở tab Import JSON)
                                </div>
                              )}
                            </div>
                          ) : (
                            <>
                              <textarea
                                rows={2}
                                className={c("textarea")}
                                placeholder="Tóm tắt quy tắc..."
                                value={sec.summary || ""}
                                onChange={(e) =>
                                  updateActiveLesson((l) => ({
                                    ...l,
                                    sections: l.sections.map((s, i) =>
                                      i === sIdx
                                        ? { ...s, summary: e.target.value }
                                        : s
                                    ),
                                  }))
                                }
                              />
                              {(sec.items || [])[0] && (
                                <div className={c("formGrid")}>
                                  <input
                                    className={c("input")}
                                    placeholder="Ví dụ Tiếng Anh"
                                    value={sec.items[0].exampleEn || ""}
                                    onChange={(e) =>
                                      updateActiveLesson((l) => ({
                                        ...l,
                                        sections: l.sections.map((s, i) =>
                                          i === sIdx
                                            ? {
                                                ...s,
                                                items: s.items.map((it, j) =>
                                                  j === 0
                                                    ? { ...it, exampleEn: e.target.value }
                                                    : it
                                                ),
                                              }
                                            : s
                                        ),
                                      }))
                                    }
                                  />
                                  <input
                                    className={c("input")}
                                    placeholder="Nghĩa Tiếng Việt"
                                    value={sec.items[0].exampleVi || ""}
                                    onChange={(e) =>
                                      updateActiveLesson((l) => ({
                                        ...l,
                                        sections: l.sections.map((s, i) =>
                                          i === sIdx
                                            ? {
                                                ...s,
                                                items: s.items.map((it, j) =>
                                                  j === 0
                                                    ? { ...it, exampleVi: e.target.value }
                                                    : it
                                                ),
                                              }
                                            : s
                                        ),
                                      }))
                                    }
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        );
                      })}
                      <button
                        type="button"
                        className={c("iconBtn")}
                        style={{ width: "fit-content" }}
                        onClick={() =>
                          updateActiveLesson((l) => {
                            const nextN = (l.sections?.length || 0) + 1;
                            return {
                              ...l,
                              sections: [
                                ...(l.sections || []),
                                {
                                  key: `part${nextN}`,
                                  badge: `Phần ${nextN}`,
                                  title: "",
                                  summary: "",
                                  items: [
                                    {
                                      name: "Quy tắc mới",
                                      role: "",
                                      suffixes: "",
                                      exampleEn: "",
                                      exampleVi: "",
                                    },
                                  ],
                                },
                              ],
                            };
                          })
                        }
                      >
                        <Plus size={14} /> Thêm phần lý thuyết
                      </button>
                    </>
                  )}

                  {lessonTab === "exercises" && (
                    <>
                      <div
                        className={c("subBox")}
                        style={{
                          background: "linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)",
                          borderColor: "#c7d2fe",
                        }}
                      >
                        <div className={c("subBoxHeader")}>
                          <div>
                            <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#3730a3" }}>
                              <Sparkles size={15} /> AI Tự sinh Bài tập chuẩn (Gemini)
                            </strong>
                            <div style={{ fontSize: 12, color: "#4b5563", marginTop: 2 }}>
                              Sinh bộ câu hỏi gốc chuẩn (canonicalExercises) dùng chung cho cả 5 chế độ: Hỗn hợp, Trắc nghiệm, Sửa lỗi, Điền từ, Sắp xếp câu.
                            </div>
                          </div>
                          <button
                            type="button"
                            className={c("btnPrimary")}
                            disabled={aiExLoading}
                            onClick={handleAiGenerateExercises}
                            style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}
                          >
                            {aiExLoading ? (
                              <>
                                <Loader2 size={14} className="animate-spin" /> Đang sinh...
                              </>
                            ) : (
                              <>
                                <Sparkles size={14} /> AI Sinh bài tập
                              </>
                            )}
                          </button>
                        </div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                          <select
                            className={c("input")}
                            style={{ width: 120 }}
                            value={aiExCount}
                            onChange={(e) => setAiExCount(Number(e.target.value))}
                            disabled={aiExLoading}
                          >
                            <option value={5}>5 câu</option>
                            <option value={10}>10 câu</option>
                            <option value={15}>15 câu</option>
                            <option value={20}>20 câu</option>
                          </select>
                          <input
                            className={c("input")}
                            style={{ flex: 1, minWidth: 220 }}
                            placeholder="Ghi chú thêm cho AI (tùy chọn, VD: Tập trung câu nghi vấn & lỗi sai thường gặp...)"
                            value={aiExPrompt}
                            onChange={(e) => setAiExPrompt(e.target.value)}
                            disabled={aiExLoading}
                          />
                          <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#374151", cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              checked={aiExAppend}
                              onChange={(e) => setAiExAppend(e.target.checked)}
                              disabled={aiExLoading}
                            />
                            Nối thêm vào danh sách cũ
                          </label>
                        </div>
                      </div>

                      <div className={c("subBox")} style={{ background: "#f8f9ff", borderColor: "#e0e7ff" }}>
                        <div className={c("subBoxHeader")}>
                          <div>
                            <strong>Bộ câu hỏi gốc chuẩn (tự sinh 5 chế độ)</strong>
                            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                              Hiện có {activeLesson.canonicalExercises?.length || 0} câu gốc
                              {" · "}tự động chạy Hỗn hợp, Trắc nghiệm, Sửa lỗi, Điền từ, Sắp xếp câu.
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className={c("iconBtn")}
                              onClick={() => {
                                setCanonicalJsonText(
                                  JSON.stringify(
                                    activeLesson.canonicalExercises || [],
                                    null,
                                    2
                                  )
                                );
                                setShowCanonicalJson((v) => !v);
                              }}
                            >
                              <Code2 size={13} />
                              {showCanonicalJson ? "Đóng JSON" : "Dán JSON (AI)"}
                            </button>
                            <button
                              type="button"
                              className={c("iconBtn")}
                              onClick={() =>
                                updateActiveLesson((l) => ({
                                  ...l,
                                  canonicalExercises: [
                                    ...(l.canonicalExercises || []),
                                    {
                                      id: `q_${(l.canonicalExercises?.length || 0) + 1}`,
                                      sentence: "",
                                      blankTarget: "",
                                      distractors: ["", "", ""],
                                      errorWrong: "",
                                      hint: "",
                                      explanation: "",
                                    },
                                  ],
                                }))
                              }
                            >
                              <Plus size={13} /> Thêm câu gốc
                            </button>
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginTop: 10, paddingTop: 10, borderTop: "1px solid #e0e7ff" }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#4b5563" }}>
                            Ẩn/Hiện chế độ học cho bài này:
                          </span>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {[
                              { id: "mcq", label: "Trắc nghiệm" },
                              { id: "error", label: "Sửa lỗi" },
                              { id: "fill", label: "Điền từ" },
                              { id: "order", label: "Sắp xếp câu" },
                            ].map((m) => {
                              const curModes =
                                activeLesson.enabledModes?.length
                                  ? activeLesson.enabledModes
                                  : ["mcq", "error", "fill", "order"];
                              const isOn = curModes.includes(m.id);
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    if (isOn && curModes.length <= 1) {
                                      notify("Cần giữ ít nhất 1 chế độ học");
                                      return;
                                    }
                                    const next = isOn
                                      ? curModes.filter((x) => x !== m.id)
                                      : [...curModes, m.id];
                                    updateActiveLesson((l) => ({
                                      ...l,
                                      enabledModes: next,
                                    }));
                                  }}
                                  style={{
                                    padding: "4px 10px",
                                    borderRadius: 999,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    border: isOn ? "1px solid #4f46e5" : "1px solid #d1d5db",
                                    background: isOn ? "#4f46e5" : "#ffffff",
                                    color: isOn ? "#ffffff" : "#9ca3af",
                                    textDecoration: isOn ? "none" : "line-through",
                                  }}
                                >
                                  {isOn ? "✓ " : ""}{m.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {showCanonicalJson && (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                            <textarea
                              className={c("jsonTextarea")}
                              style={{ minHeight: 180 }}
                              value={canonicalJsonText}
                              onChange={(e) => setCanonicalJsonText(e.target.value)}
                              placeholder="Dán mảng JSON câu gốc vào đây..."
                            />
                            <button
                              type="button"
                              className={c("btnPrimary")}
                              style={{ width: "fit-content" }}
                              onClick={() => {
                                try {
                                  const normalized = parseCanonicalExercisesJson(canonicalJsonText);
                                  updateActiveLesson((l) => ({
                                    ...l,
                                    canonicalExercises: normalized,
                                  }));
                                  setShowCanonicalJson(false);
                                  notify(`Đã nạp ${normalized.length} câu gốc`);
                                } catch (err) {
                                  notify(`JSON lỗi: ${err.message}`);
                                }
                              }}
                            >
                              Áp dụng mảng JSON
                            </button>
                          </div>
                        )}
                      </div>

                      {(activeLesson.canonicalExercises || []).map((item, idx) => (
                        <div key={item.id || idx} className={c("subBox")}>
                          <div className={c("subBoxHeader")}>
                            <strong>Câu gốc #{idx + 1}</strong>
                            <button
                              type="button"
                              className={c("iconBtn")}
                              onClick={() =>
                                updateActiveLesson((l) => ({
                                  ...l,
                                  canonicalExercises: l.canonicalExercises.filter(
                                    (_, i) => i !== idx
                                  ),
                                }))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <input
                            className={c("input")}
                            placeholder="Câu tiếng Anh hoàn chỉnh (VD: She drinks coffee every morning.)"
                            value={item.sentence || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                canonicalExercises: l.canonicalExercises.map((q, i) =>
                                  i === idx
                                    ? {
                                        ...q,
                                        sentence: e.target.value,
                                        tokens: e.target.value
                                          .trim()
                                          .split(/\s+/)
                                          .filter(Boolean),
                                      }
                                    : q
                                ),
                              }))
                            }
                          />
                          <div className={c("miniOptionsGrid")}>
                            <input
                              className={c("input")}
                              placeholder="Từ mục tiêu (blankTarget)"
                              value={item.blankTarget || ""}
                              onChange={(e) =>
                                updateActiveLesson((l) => ({
                                  ...l,
                                  canonicalExercises: l.canonicalExercises.map((q, i) =>
                                    i === idx ? { ...q, blankTarget: e.target.value } : q
                                  ),
                                }))
                              }
                            />
                            <input
                              className={c("input")}
                              placeholder="Từ sai cho Sửa lỗi (errorWrong)"
                              value={item.errorWrong || ""}
                              onChange={(e) =>
                                updateActiveLesson((l) => ({
                                  ...l,
                                  canonicalExercises: l.canonicalExercises.map((q, i) =>
                                    i === idx ? { ...q, errorWrong: e.target.value } : q
                                  ),
                                }))
                              }
                            />
                          </div>
                          <input
                            className={c("input")}
                            placeholder="3 đáp án nhiễu cách nhau dấu phẩy (VD: drink, drinking, is drink)"
                            value={(Array.isArray(item.distractors) ? item.distractors : []).join(", ")}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                canonicalExercises: l.canonicalExercises.map((q, i) =>
                                  i === idx
                                    ? {
                                        ...q,
                                        distractors: e.target.value
                                          .split(",")
                                          .map((s) => s.trim())
                                          .filter(Boolean),
                                      }
                                    : q
                                ),
                              }))
                            }
                          />
                          <input
                            className={c("input")}
                            placeholder="Gợi ý Điền từ (hint)"
                            value={item.hint || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                canonicalExercises: l.canonicalExercises.map((q, i) =>
                                  i === idx ? { ...q, hint: e.target.value } : q
                                ),
                              }))
                            }
                          />
                          <input
                            className={c("input")}
                            placeholder="Giải thích đáp án (explanation)"
                            value={item.explanation || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                canonicalExercises: l.canonicalExercises.map((q, i) =>
                                  i === idx ? { ...q, explanation: e.target.value } : q
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}

                      <details style={{ marginTop: 6 }}>
                        <summary style={{ cursor: "pointer", fontSize: 12.5, fontWeight: 600, color: "#6b7280" }}>
                          Câu hỏi rời dạng cũ ({activeLesson.exercises?.length || 0} câu)
                        </summary>
                        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                      {(activeLesson.exercises || []).map((ex, idx) => (
                        <div key={idx} className={c("subBox")}>
                          <div className={c("subBoxHeader")}>
                            <strong>Câu #{idx + 1}</strong>
                            <div style={{ display: "flex", gap: 8 }}>
                              <select
                                className={c("selectInput")}
                                style={{ height: 32 }}
                                value={ex.type}
                                onChange={(e) =>
                                  updateActiveLesson((l) => ({
                                    ...l,
                                    exercises: l.exercises.map((q, i) =>
                                      i === idx ? { ...q, type: e.target.value } : q
                                    ),
                                  }))
                                }
                              >
                                <option value="mcq">Trắc nghiệm (MCQ)</option>
                                <option value="fill">Điền từ (Fill)</option>
                                <option value="order">Ghép câu (Order)</option>
                                <option value="error">Tìm lỗi sai (Error)</option>
                              </select>
                              <button
                                type="button"
                                className={c("iconBtn")}
                                onClick={() =>
                                  updateActiveLesson((l) => ({
                                    ...l,
                                    exercises: l.exercises.filter(
                                      (_, i) => i !== idx
                                    ),
                                  }))
                                }
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          <input
                            className={c("input")}
                            placeholder="Đề bài..."
                            value={ex.prompt || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                exercises: l.exercises.map((q, i) =>
                                  i === idx ? { ...q, prompt: e.target.value } : q
                                ),
                              }))
                            }
                          />

                          {ex.type === "mcq" && ex.options && (
                            <div className={c("miniOptionsGrid")}>
                              {ex.options.map((opt, oIdx) => (
                                <input
                                  key={oIdx}
                                  className={c("input")}
                                  value={opt}
                                  placeholder={`Đáp án ${String.fromCharCode(65 + oIdx)}`}
                                  onChange={(e) =>
                                    updateActiveLesson((l) => ({
                                      ...l,
                                      exercises: l.exercises.map((q, i) =>
                                        i === idx
                                          ? {
                                              ...q,
                                              options: q.options.map((o, j) =>
                                                j === oIdx ? e.target.value : o
                                              ),
                                            }
                                          : q
                                      ),
                                    }))
                                  }
                                />
                              ))}
                            </div>
                          )}

                          <input
                            className={c("input")}
                            placeholder="Giải thích đáp án..."
                            value={ex.explanation || ""}
                            onChange={(e) =>
                              updateActiveLesson((l) => ({
                                ...l,
                                exercises: l.exercises.map((q, i) =>
                                  i === idx
                                    ? { ...q, explanation: e.target.value }
                                    : q
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}

                      <button
                        type="button"
                        className={c("iconBtn")}
                        style={{ width: "fit-content" }}
                        onClick={() =>
                          updateActiveLesson((l) => ({
                            ...l,
                            exercises: [
                              ...(l.exercises || []),
                              {
                                type: "mcq",
                                prompt: "",
                                options: ["", "", "", ""],
                                answer: 0,
                                explanation: "",
                              },
                            ],
                          }))
                        }
                      >
                        <Plus size={14} /> Thêm câu hỏi
                      </button>
                        </div>
                      </details>
                    </>
                  )}

                  {lessonTab === "json" && (
                    <div className={c("formGroup")}>
                      <div className={c("subBoxHeader")}>
                        <label className={c("label")}>
                          Dán JSON theo chuẩn chung để nhập nhanh cả bài học:
                        </label>
                        <button
                          type="button"
                          className={c("iconBtn")}
                          onClick={() =>
                            setJsonDraft(
                              JSON.stringify(SAMPLE_LESSON_JSON, null, 2)
                            )
                          }
                        >
                          Chèn mẫu JSON chuẩn
                        </button>
                      </div>
                      <textarea
                        rows={13}
                        className={c("textarea")}
                        style={{ fontFamily: "monospace", fontSize: 12 }}
                        value={jsonDraft}
                        onChange={(e) => setJsonDraft(e.target.value)}
                      />
                      <button
                        type="button"
                        className={c("btnPrimary")}
                        style={{ width: "fit-content" }}
                        onClick={applyJsonImport}
                      >
                        Áp dụng JSON vào bài học
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* LEVEL 1: UNIFIED COLLECTION EDITOR */
              <>
                <div className={c("modalTabs")}>
                  <button
                    type="button"
                    onClick={() => setColTab("meta")}
                    className={c("modalTab", {
                      modalTabActive: colTab === "meta",
                    })}
                  >
                    1. Thông tin bộ sưu tập
                  </button>
                  <button
                    type="button"
                    onClick={() => setColTab("lessons")}
                    className={c("modalTab", {
                      modalTabActive: colTab === "lessons",
                    })}
                  >
                    2. Bài học bên trong ({editingCol.lessons?.length || 0})
                  </button>
                </div>

                <div className={c("modalBody")}>
                  {colTab === "meta" && (
                    <div className={c("formGrid")}>
                      <div className={c("formGroup")}>
                        <label className={c("label")}>Tên Tiếng Việt</label>
                        <input
                          className={c("input")}
                          value={editingCol.vi}
                          onChange={(e) =>
                            setEditingCol((p) => ({ ...p, vi: e.target.value }))
                          }
                        />
                      </div>
                      <div className={c("formGroup")}>
                        <label className={c("label")}>Tên Tiếng Anh</label>
                        <input
                          className={c("input")}
                          value={editingCol.en}
                          onChange={(e) =>
                            setEditingCol((p) => ({ ...p, en: e.target.value }))
                          }
                        />
                      </div>
                      <div className={c("formGroup")}>
                        <label className={c("label")}>Giai đoạn</label>
                        <select
                          className={c("input")}
                          value={editingCol.stageId}
                          onChange={(e) =>
                            setEditingCol((p) => ({
                              ...p,
                              stageId: e.target.value,
                            }))
                          }
                        >
                          {GRAMMAR_STAGES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.stageLabel} – {st.title} ({st.level})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={c("formGroup")}>
                        <label className={c("label")}>Trạng thái</label>
                        <select
                          className={c("input")}
                          value={editingCol.published !== false ? "pub" : "draft"}
                          onChange={(e) =>
                            setEditingCol((p) => ({
                              ...p,
                              published: e.target.value === "pub",
                            }))
                          }
                        >
                          <option value="pub">Published (Hiển thị)</option>
                          <option value="draft">Draft (Bản nháp)</option>
                        </select>
                      </div>
                      <div className={c("formGroup", "formGroupFull")}>
                        <label className={c("label")}>Phạm vi kiến thức</label>
                        <textarea
                          rows={3}
                          className={c("textarea")}
                          value={editingCol.scope || ""}
                          onChange={(e) =>
                            setEditingCol((p) => ({
                              ...p,
                              scope: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}

                  {colTab === "lessons" && (
                    <div className={c("subCardList")}>
                      {(editingCol.lessons || []).length === 0 && (
                        <div className={c("subBox")} style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 13.5, color: "#4b5563" }}>
                            Bộ sưu tập này chưa có bài học nào. Bấm nút bên dưới
                            để thêm bài đầu tiên — sau khi lưu sẽ hiện ngay ở
                            trang <code>/grammar</code>.
                          </div>
                        </div>
                      )}

                      {(editingCol.lessons || []).map((les, idx) => (
                        <div key={les.id || idx} className={c("subCardRow")}>
                          <div className={c("subCardInfo")}>
                            <div className={c("subCardName")}>
                              #{les.order} {les.vi} ({les.en})
                            </div>
                            <div className={c("subCardMeta")}>
                              {les.sections?.length || 0} phần lý thuyết •{" "}
                              {les.canonicalExercises?.length ||
                                les.exercises?.length ||
                                0}{" "}
                              câu hỏi
                              {les.formula ? ` • ${les.formula}` : ""}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className={c("iconBtn")}
                              onClick={() => {
                                navigate(
                                  `/admin/grammar/editor?stt=${editingCol.stt}&lessonId=${les.id}`
                                );
                              }}
                            >
                              <Edit3 size={13} />
                              Sửa bài học
                            </button>
                            <button
                              type="button"
                              className={c("iconBtn")}
                              onClick={() =>
                                setEditingCol((p) => ({
                                  ...p,
                                  lessons: p.lessons.filter((_, i) => i !== idx),
                                }))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        className={c("btnPrimary")}
                        style={{ width: "fit-content", marginTop: 6 }}
                        onClick={addNewLesson}
                      >
                        <Plus size={15} />
                        Thêm bài học vào bộ sưu tập này
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className={c("modalFooter")}>
              <button
                type="button"
                className={c("iconBtn")}
                onClick={() => {
                  setEditingCol(null);
                  setEditingLessonIdx(null);
                }}
              >
                Hủy
              </button>
              <button
                type="button"
                className={c("btnPrimary")}
                onClick={handleSaveCollection}
              >
                Lưu & Đồng bộ ra Web
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMsg && <div className={c("toast")}>{toastMsg}</div>}
    </div>
  );
}

export default GrammarDashboard;
