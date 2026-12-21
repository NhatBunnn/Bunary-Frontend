import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faBookOpen,
  faExternalLinkAlt,
  faSync,
  faCheck,
  faBan,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import {
  ArrowLeft,
  Download,
  FileJson,
  FileUp,
  Folder,
  Image as ImageIcon,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import styles from "../TypingDashboard/TypingDashboard.module.css";
import { bindClass } from "@/utils/classnames";
import useWordSetDashboard from "./useWordSetDashboard";
import { Image } from "@/assets/images";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";
import { API_URL } from "@config/apiConfig";
import BulkImport from "@/features/wordsets/components/WordSetForm/components/Dialogs/BulkImport/BulkImport";

const c = bindClass(styles);

const SAMPLE_WORDS_JSON = [
  {
    term: "itinerary",
    meaning: "lịch trình chuyến đi",
    ipa: "/aɪˈtɪn.ə.rer.i/",
    partOfSpeech: "noun",
    example: "We planned a detailed itinerary for our trip to Japan.",
    exampleMeaning: "Chúng tôi đã lên lịch trình chi tiết cho chuyến đi Nhật.",
  },
  {
    term: "accommodation",
    meaning: "chỗ ở, nơi lưu trú",
    ipa: "/əˌkɑː.məˈdeɪ.ʃən/",
    partOfSpeech: "noun",
    example: "The tour price includes flights and hotel accommodation.",
    exampleMeaning: "Giá tour đã bao gồm vé máy bay và chỗ ở khách sạn.",
  },
];

function createEmptySystemTopic() {
  return {
    id: null,
    title: "",
    description: "",
    sortOrder: 0,
    wordSets: [
      {
        id: null,
        title: "Bộ từ mới 1",
        description: "",
        level: "A1",
        words: [],
      },
    ],
  };
}

function WordSetDashboard() {
  const { wordSetList, setWordSetList, isLoading, errorMsg, refetch } =
    useWordSetDashboard();
  const { fetcher } = useFetcher();
  const { showNotification } = useAppBase();

  const [dashboardTab, setDashboardTab] = useState("cms"); // cms | moderation

  // --- Moderation tab state ---
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);

  // --- CMS Topic state ---
  const [systemTopics, setSystemTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [savingTopic, setSavingTopic] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [activeSetIdx, setActiveSetIdx] = useState(0);
  const [wordSetTab, setWordSetTab] = useState("words"); // words | json
  const [jsonDraft, setJsonDraft] = useState("");
  const [showBulkImport, setShowBulkImport] = useState(false);

  // Image picker modal (cover or word thumbnail)
  const [imagePickerTarget, setImagePickerTarget] = useState(null); // { type: "cover" } | { type: "word", idx }
  const [imgKeyword, setImgKeyword] = useState("");
  const [imgResults, setImgResults] = useState([]);
  const [imgLoading, setImgLoading] = useState(false);
  const [imgUrlInput, setImgUrlInput] = useState("");

  const getFullImageUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const searchDictionaryImages = async (kw) => {
    const q = (kw !== undefined ? kw : imgKeyword)?.trim();
    if (!q) return;
    setImgLoading(true);
    try {
      const response = await fetcher({
        url: "/api/v1/wordresources/search",
        method: "GET",
        params: { keyword: q },
      });
      let result = [];
      if (Array.isArray(response?.data)) {
        response.data.forEach((item) => {
          if (Array.isArray(item.images)) {
            result = [...result, ...item.images];
          }
        });
      }
      setImgResults(result);
    } catch {
      setImgResults([]);
    } finally {
      setImgLoading(false);
    }
  };

  const openImagePicker = (target, initialKeyword = "") => {
    setImagePickerTarget(target);
    setImgKeyword(initialKeyword);
    setImgUrlInput("");
    setImgResults([]);
    if (initialKeyword.trim()) {
      searchDictionaryImages(initialKeyword.trim());
    }
  };

  const applySelectedImage = (url) => {
    if (!imagePickerTarget || !url) return;
    if (imagePickerTarget.type === "cover") {
      updateActiveWordSet((ws) => ({ ...ws, thumbnail: url }));
    } else if (imagePickerTarget.type === "word") {
      const targetIdx = imagePickerTarget.idx;
      updateActiveWordSet((ws) => {
        const arr = [...(ws.words || [])];
        if (arr[targetIdx]) {
          arr[targetIdx] = { ...arr[targetIdx], thumbnail: url };
        }
        return { ...ws, words: arr };
      });
    }
    setImagePickerTarget(null);
    showNotification("Đã chọn ảnh thành công!", "success");
  };

  const loadSystemTopics = useCallback(async () => {
    setLoadingTopics(true);
    try {
      const res = await fetcher({
        url: "/api/v1/admin/wordset-topics",
        method: "GET",
      });
      setSystemTopics(res?.data || []);
    } catch {
      setSystemTopics([]);
    } finally {
      setLoadingTopics(false);
    }
  }, [fetcher]);

  useEffect(() => {
    loadSystemTopics();
  }, [loadSystemTopics]);

  const filteredList = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (wordSetList || []).filter((ws) => {
      const matchKeyword =
        !keyword ||
        (ws.title || "").toLowerCase().includes(keyword) ||
        (ws.creatorName || "").toLowerCase().includes(keyword);
      const matchStatus =
        statusFilter === "ALL" || ws.moderationStatus === statusFilter;
      return matchKeyword && matchStatus;
    });
  }, [wordSetList, search, statusFilter]);

  const handleModerate = async (id, status) => {
    setBusyId(id);
    try {
      await fetcher({
        url: `/api/v1/admin/wordsets/${id}/moderation`,
        method: "PATCH",
        data: {
          status,
          reason: status === "REJECTED" ? "Admin từ chối hiển thị" : "",
        },
      });
      setWordSetList((prev) =>
        prev.map((ws) => (ws.id === id ? { ...ws, moderationStatus: status } : ws))
      );
      showNotification(`Đã cập nhật trạng thái: ${status}`, "success");
    } catch (e) {
      showNotification(e?.message || "Lỗi cập nhật kiểm duyệt", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleSystem = async (id) => {
    setBusyId(id);
    try {
      const res = await fetcher({
        url: `/api/v1/admin/wordsets/${id}/toggle-system`,
        method: "PATCH",
      });
      const isSys = Boolean(res?.data);
      setWordSetList((prev) =>
        prev.map((ws) => (ws.id === id ? { ...ws, isSystem: isSys } : ws))
      );
      showNotification(
        isSys ? "Đã đánh dấu là Bộ từ hệ thống" : "Đã bỏ đánh dấu Hệ thống",
        "success"
      );
    } catch (e) {
      showNotification(e?.message || "Không thể cập nhật trạng thái hệ thống", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa bộ từ vựng này?")) return;
    setBusyId(id);
    try {
      await fetcher({
        url: `/api/v1/admin/wordsets/${id}`,
        method: "DELETE",
      });
      setWordSetList((prev) => prev.filter((ws) => ws.id !== id));
      showNotification("Đã xóa bộ từ vựng", "success");
    } catch (e) {
      showNotification(e?.message || "Không thể xóa bộ từ vựng", "error");
    } finally {
      setBusyId(null);
    }
  };

  // --- CMS Topic handlers ---
  const openEditTopic = (topic) => {
    const clone = JSON.parse(JSON.stringify(topic));
    if (!Array.isArray(clone.wordSets) || clone.wordSets.length === 0) {
      clone.wordSets = [
        { id: null, title: "Bộ từ mới 1", description: "", level: "A1", words: [] },
      ];
    }
    setEditingTopic(clone);
    setActiveSetIdx(0);
    setWordSetTab("words");
    setJsonDraft(JSON.stringify(clone.wordSets[0]?.words || SAMPLE_WORDS_JSON, null, 2));
  };

  const openNewTopic = () => {
    const empty = createEmptySystemTopic();
    setEditingTopic(empty);
    setActiveSetIdx(0);
    setWordSetTab("words");
    setJsonDraft(JSON.stringify(SAMPLE_WORDS_JSON, null, 2));
  };

  const handleSaveTopic = async () => {
    if (!editingTopic?.title?.trim()) {
      showNotification("Vui lòng nhập tên Topic", "error");
      return;
    }
    setSavingTopic(true);
    try {
      const isEdit = Boolean(editingTopic.id);
      const res = await fetcher({
        url: isEdit
          ? `/api/v1/admin/wordset-topics/${editingTopic.id}`
          : "/api/v1/admin/wordset-topics",
        method: isEdit ? "PUT" : "POST",
        data: editingTopic,
      });
      const saved = res?.data;
      if (saved) {
        setEditingTopic(JSON.parse(JSON.stringify(saved)));
        await loadSystemTopics();
        refetch();
      }
      showNotification("Đã lưu Topic hệ thống thành công", "success");
    } catch (e) {
      showNotification(e?.message || "Không thể lưu Topic", "error");
    } finally {
      setSavingTopic(false);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    if (!window.confirm("Xoá Topic này? (Các bộ từ bên trong sẽ chuyển thành bộ từ lẻ)")) {
      return;
    }
    try {
      await fetcher({
        url: `/api/v1/admin/wordset-topics/${topicId}`,
        method: "DELETE",
      });
      await loadSystemTopics();
      showNotification("Đã xoá Topic hệ thống", "success");
    } catch (e) {
      showNotification(e?.message || "Không thể xoá Topic", "error");
    }
  };

  const activeWordSet = editingTopic?.wordSets?.[activeSetIdx] || null;

  const updateActiveWordSet = (updater) => {
    setEditingTopic((prev) => {
      if (!prev) return prev;
      const nextSets = prev.wordSets.map((ws, idx) =>
        idx === activeSetIdx ? updater(ws) : ws
      );
      return { ...prev, wordSets: nextSets };
    });
  };

  const handleAddWordSet = () => {
    setEditingTopic((prev) => {
      const nextNum = (prev.wordSets?.length || 0) + 1;
      const nextSets = [
        ...(prev.wordSets || []),
        {
          id: null,
          title: `Bộ từ mới ${nextNum}`,
          description: "",
          level: "A1",
          words: [],
        },
      ];
      setActiveSetIdx(nextSets.length - 1);
      setWordSetTab("words");
      return { ...prev, wordSets: nextSets };
    });
  };

  const handleImportWordsJson = () => {
    try {
      const parsed = JSON.parse(jsonDraft);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.words)
        ? parsed.words
        : null;

      if (!list) {
        showNotification("JSON phải là mảng từ [...] hoặc object { words: [...] }", "error");
        return;
      }

      const normalized = list
        .filter((w) => w && (w.term || w.word))
        .map((w) => ({
          term: String(w.term || w.word).trim(),
          meaning: String(w.meaning || "").trim(),
          ipa: String(w.ipa || w.pronunciation || "").trim(),
          partOfSpeech: String(w.partOfSpeech || "").trim(),
          example: String(w.example || "").trim(),
          exampleMeaning: String(w.exampleMeaning || "").trim(),
        }));

      updateActiveWordSet((ws) => ({ ...ws, words: normalized }));
      setWordSetTab("words");
      showNotification(`Đã import ${normalized.length} từ vựng`, "success");
    } catch {
      showNotification("JSON không hợp lệ", "error");
    }
  };

  const handleExportWordsJson = () => {
    if (!activeWordSet) return;
    const blob = new Blob([JSON.stringify(activeWordSet.words || [], null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(activeWordSet.title || "wordset").toLowerCase().replace(/\s+/g, "-")}-words.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- EDITOR VIEW (for System Topic & its WordSets) ---
  if (dashboardTab === "cms" && editingTopic) {
    return (
      <div className={c("page")}>
        <div className={c("header")}>
          <button
            type="button"
            className={c("btn")}
            onClick={() => setEditingTopic(null)}
          >
            <ArrowLeft size={16} /> Quay lại danh sách Topic
          </button>

          <button
            type="button"
            className={c("btn", "btnPrimary")}
            disabled={savingTopic}
            onClick={handleSaveTopic}
          >
            <Save size={16} /> {savingTopic ? "Đang lưu..." : "Lưu Topic hệ thống"}
          </button>
        </div>

        <div className={c("panel")} style={{ marginBottom: 20 }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 700 }}>
            Thông tin Topic (Thư mục hệ thống)
          </h3>
          <div className={c("grid2")}>
            <div className={c("field")}>
              <label className={c("label")}>Tên Topic *</label>
              <input
                className={c("input")}
                placeholder="VD: Travel & Tourism Vocabulary"
                value={editingTopic.title}
                onChange={(e) =>
                  setEditingTopic((p) => ({ ...p, title: e.target.value }))
                }
              />
            </div>
            <div className={c("field")}>
              <label className={c("label")}>Thứ tự hiển thị</label>
              <input
                type="number"
                className={c("input")}
                value={editingTopic.sortOrder ?? 0}
                onChange={(e) =>
                  setEditingTopic((p) => ({
                    ...p,
                    sortOrder: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>
          <div className={c("field")} style={{ marginTop: 12 }}>
            <label className={c("label")}>Mô tả ngắn</label>
            <textarea
              rows={2}
              className={c("textarea")}
              placeholder="Mô tả chủ đề bộ từ vựng..."
              value={editingTopic.description || ""}
              onChange={(e) =>
                setEditingTopic((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>
        </div>

        <div className={c("editorShell")}>
          <aside className={c("panel")}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <strong style={{ fontSize: 14 }}>
                Bộ từ trong Topic ({editingTopic.wordSets?.length || 0})
              </strong>
              <button
                type="button"
                className={c("btn")}
                style={{ padding: "5px 10px", fontSize: 12 }}
                onClick={handleAddWordSet}
              >
                <Plus size={14} /> Thêm bộ từ
              </button>
            </div>

            <div>
              {(editingTopic.wordSets || []).map((ws, idx) => (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  className={c("lessonTabItem", {
                    lessonTabActive: idx === activeSetIdx,
                  })}
                  onClick={() => {
                    setActiveSetIdx(idx);
                    setWordSetTab("words");
                    setJsonDraft(JSON.stringify(ws.words || [], null, 2));
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>
                      {ws.title || `Bộ từ ${idx + 1}`}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                      {ws.level || "A1"} · {ws.words?.length || 0} từ
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <main className={c("panel")}>
            {!activeWordSet ? (
              <div style={{ padding: 24, textAlign: "center", color: "#64748b" }}>
                Chưa có bộ từ nào. Bấm "+ Thêm bộ từ" ở cột bên trái.
              </div>
            ) : (
              <>
                <div className={c("grid2")}>
                  <div className={c("field")}>
                    <label className={c("label")}>Tên bộ từ vựng *</label>
                    <input
                      className={c("input")}
                      value={activeWordSet.title}
                      onChange={(e) =>
                        updateActiveWordSet((ws) => ({ ...ws, title: e.target.value }))
                      }
                    />
                  </div>
                  <div className={c("field")}>
                    <label className={c("label")}>Cấp độ (Level)</label>
                    <select
                      className={c("select")}
                      value={activeWordSet.level || "A1"}
                      onChange={(e) =>
                        updateActiveWordSet((ws) => ({ ...ws, level: e.target.value }))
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

                <div className={c("field")} style={{ marginTop: 10 }}>
                  <label className={c("label")}>Mô tả bộ từ</label>
                  <input
                    className={c("input")}
                    placeholder="Mô tả ngắn..."
                    value={activeWordSet.description || ""}
                    onChange={(e) =>
                      updateActiveWordSet((ws) => ({
                        ...ws,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

                {/* Ảnh bìa bộ từ (giống /createwordset) */}
                <div className={c("field")} style={{ marginTop: 12 }}>
                  <label className={c("label")}>Ảnh bìa bộ từ vựng</label>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    {activeWordSet.thumbnail ? (
                      <img
                        src={getFullImageUrl(activeWordSet.thumbnail)}
                        alt="Cover"
                        style={{
                          width: 96,
                          height: 60,
                          objectFit: "cover",
                          borderRadius: 10,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 96,
                          height: 60,
                          borderRadius: 10,
                          border: "1.5px dashed #cbd5e1",
                          display: "grid",
                          placeItems: "center",
                          color: "#94a3b8",
                          fontSize: 12,
                        }}
                      >
                        Chưa có ảnh
                      </div>
                    )}
                    <button
                      type="button"
                      className={c("btn")}
                      onClick={() =>
                        openImagePicker(
                          { type: "cover" },
                          activeWordSet.title || activeWordSet.words?.[0]?.term || ""
                        )
                      }
                    >
                      <ImageIcon size={15} /> Chọn ảnh từ kho / URL
                    </button>
                    {activeWordSet.thumbnail && (
                      <button
                        type="button"
                        className={c("btn", "btnDanger")}
                        onClick={() =>
                          updateActiveWordSet((ws) => ({ ...ws, thumbnail: "" }))
                        }
                      >
                        Xoá ảnh
                      </button>
                    )}
                  </div>
                </div>

                <div className={c("subTabs")}>
                  <button
                    type="button"
                    className={c("subTab", {
                      subTabActive: wordSetTab === "words",
                    })}
                    onClick={() => setWordSetTab("words")}
                  >
                    Danh sách từ ({activeWordSet.words?.length || 0})
                  </button>
                  <button
                    type="button"
                    className={c("subTab", {
                      subTabActive: wordSetTab === "json",
                    })}
                    onClick={() => {
                      setJsonDraft(
                        JSON.stringify(activeWordSet.words || [], null, 2)
                      );
                      setWordSetTab("json");
                    }}
                  >
                    <FileJson size={14} /> Import / Export JSON
                  </button>
                  <button
                    type="button"
                    className={c("subTab")}
                    onClick={() => setShowBulkImport(true)}
                  >
                    <FileUp size={14} /> Nhập hàng loạt (Bulk)
                  </button>
                </div>

                {wordSetTab === "words" && (
                  <div>
                    {(activeWordSet.words || []).map((w, wIdx) => (
                      <div key={wIdx} className={c("sentenceRow")}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 8,
                          }}
                        >
                          <strong style={{ fontSize: 13 }}>Từ {wIdx + 1}</strong>
                          <button
                            type="button"
                            className={c("btn", "btnDanger")}
                            style={{ padding: "3px 8px", fontSize: 12 }}
                            onClick={() =>
                              updateActiveWordSet((ws) => ({
                                ...ws,
                                words: ws.words.filter((_, i) => i !== wIdx),
                              }))
                            }
                          >
                            <Trash2 size={13} /> Xoá
                          </button>
                        </div>

                        <div className={c("grid2")}>
                          <div className={c("field")}>
                            <label className={c("label")}>Từ tiếng Anh *</label>
                            <input
                              className={c("input")}
                              placeholder="VD: itinerary"
                              value={w.term || ""}
                              onChange={(e) =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = { ...arr[wIdx], term: e.target.value };
                                  return { ...ws, words: arr };
                                })
                              }
                            />
                          </div>
                          <div className={c("field")}>
                            <label className={c("label")}>Nghĩa tiếng Việt *</label>
                            <input
                              className={c("input")}
                              placeholder="VD: lịch trình chuyến đi"
                              value={w.meaning || ""}
                              onChange={(e) =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = { ...arr[wIdx], meaning: e.target.value };
                                  return { ...ws, words: arr };
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className={c("grid2")} style={{ marginTop: 8 }}>
                          <div className={c("field")}>
                            <label className={c("label")}>Phiên âm (IPA)</label>
                            <input
                              className={c("input")}
                              placeholder="VD: /aɪˈtɪn.ə.rer.i/"
                              value={w.ipa || ""}
                              onChange={(e) =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = { ...arr[wIdx], ipa: e.target.value };
                                  return { ...ws, words: arr };
                                })
                              }
                            />
                          </div>
                          <div className={c("field")}>
                            <label className={c("label")}>Loại từ</label>
                            <input
                              className={c("input")}
                              placeholder="VD: noun / verb / adj"
                              value={w.partOfSpeech || ""}
                              onChange={(e) =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = {
                                    ...arr[wIdx],
                                    partOfSpeech: e.target.value,
                                  };
                                  return { ...ws, words: arr };
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className={c("grid2")} style={{ marginTop: 8 }}>
                          <div className={c("field")}>
                            <label className={c("label")}>Câu ví dụ (EN)</label>
                            <input
                              className={c("input")}
                              value={w.example || ""}
                              onChange={(e) =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = { ...arr[wIdx], example: e.target.value };
                                  return { ...ws, words: arr };
                                })
                              }
                            />
                          </div>
                          <div className={c("field")}>
                            <label className={c("label")}>Nghĩa ví dụ (VI)</label>
                            <input
                              className={c("input")}
                              value={w.exampleMeaning || ""}
                              onChange={(e) =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = {
                                    ...arr[wIdx],
                                    exampleMeaning: e.target.value,
                                  };
                                  return { ...ws, words: arr };
                                })
                              }
                            />
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                          {w.thumbnail && (
                            <img
                              src={getFullImageUrl(w.thumbnail)}
                              alt={w.term}
                              style={{
                                width: 44,
                                height: 44,
                                objectFit: "cover",
                                borderRadius: 8,
                                border: "1px solid #e2e8f0",
                              }}
                            />
                          )}
                          <button
                            type="button"
                            className={c("btn")}
                            style={{ padding: "5px 10px", fontSize: 12 }}
                            onClick={() =>
                              openImagePicker({ type: "word", idx: wIdx }, w.term || "")
                            }
                          >
                            <ImageIcon size={13} />{" "}
                            {w.thumbnail ? "Đổi ảnh minh hoạ" : "Tìm ảnh minh hoạ"}
                          </button>
                          {w.thumbnail && (
                            <button
                              type="button"
                              className={c("btn", "btnDanger")}
                              style={{ padding: "5px 10px", fontSize: 12 }}
                              onClick={() =>
                                updateActiveWordSet((ws) => {
                                  const arr = [...ws.words];
                                  arr[wIdx] = { ...arr[wIdx], thumbnail: "" };
                                  return { ...ws, words: arr };
                                })
                              }
                            >
                              Xoá ảnh
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      className={c("btn")}
                      onClick={() =>
                        updateActiveWordSet((ws) => ({
                          ...ws,
                          words: [
                            ...(ws.words || []),
                            {
                              term: "",
                              meaning: "",
                              ipa: "",
                              partOfSpeech: "",
                              example: "",
                              exampleMeaning: "",
                            },
                          ],
                        }))
                      }
                    >
                      <Plus size={15} /> Thêm từ thủ công
                    </button>
                  </div>
                )}

                {wordSetTab === "json" && (
                  <div style={{ display: "grid", gap: 12 }}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className={c("btn")}
                        onClick={() =>
                          setJsonDraft(JSON.stringify(SAMPLE_WORDS_JSON, null, 2))
                        }
                      >
                        Chèn JSON mẫu
                      </button>
                      <button
                        type="button"
                        className={c("btn")}
                        onClick={handleExportWordsJson}
                      >
                        <Download size={15} /> Export JSON bộ từ
                      </button>
                      <button
                        type="button"
                        className={c("btn", "btnPrimary")}
                        onClick={handleImportWordsJson}
                      >
                        <Upload size={15} /> Import vào bộ từ
                      </button>
                    </div>
                    <textarea
                      rows={12}
                      className={c("textarea")}
                      style={{ fontFamily: "monospace", fontSize: 12.5 }}
                      value={jsonDraft}
                      onChange={(e) => setJsonDraft(e.target.value)}
                    />
                  </div>
                )}
              </>
            )}
          </main>
        </div>

        <BulkImport
          show={showBulkImport}
          onHide={() => setShowBulkImport(false)}
          onImport={(importedList) => {
            const mapped = (importedList || []).map((item) => ({
              term: item.term || "",
              meaning: item.meaning || "",
              ipa: item.ipa || "",
              partOfSpeech: item.partOfSpeech || "",
              example: item.example || "",
              exampleMeaning: item.exampleMeaning || "",
              thumbnail: "",
            }));
            updateActiveWordSet((ws) => ({
              ...ws,
              words: [...(ws.words || []), ...mapped],
            }));
            setShowBulkImport(false);
            showNotification(`Đã thêm ${mapped.length} từ vào bộ từ`, "success");
          }}
        />

        {imagePickerTarget && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1050,
              background: "rgba(15, 23, 42, 0.45)",
              display: "grid",
              placeItems: "center",
              padding: 16,
            }}
            onClick={() => setImagePickerTarget(null)}
          >
            <div
              className="card p-4"
              style={{ width: "100%", maxWidth: 620, maxHeight: "85vh", overflowY: "auto" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0 fw-bold">
                  {imagePickerTarget.type === "cover"
                    ? "Chọn ảnh bìa bộ từ"
                    : "Chọn ảnh minh hoạ từ vựng"}
                </h5>
                <button
                  type="button"
                  className={c("btn")}
                  onClick={() => setImagePickerTarget(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="d-flex gap-2 mb-3">
                <input
                  className={c("input")}
                  placeholder="Nhập từ khoá tìm trong kho ảnh từ điển..."
                  value={imgKeyword}
                  onChange={(e) => setImgKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      searchDictionaryImages();
                    }
                  }}
                />
                <button
                  type="button"
                  className={c("btn", "btnPrimary")}
                  onClick={() => searchDictionaryImages()}
                  disabled={imgLoading}
                >
                  <Search size={14} /> {imgLoading ? "Đang tìm..." : "Tìm"}
                </button>
              </div>

              {imgResults.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
                    gap: 10,
                    marginBottom: 16,
                  }}
                >
                  {imgResults.map((img, i) => {
                    const url = typeof img === "string" ? img : img.url || img.imageUrl;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => applySelectedImage(url)}
                        style={{
                          border: "1px solid #e2e8f0",
                          borderRadius: 10,
                          overflow: "hidden",
                          padding: 0,
                          background: "#fff",
                          cursor: "pointer",
                        }}
                      >
                        <img
                          src={getFullImageUrl(url)}
                          alt=""
                          style={{ width: "100%", height: 84, objectFit: "cover" }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="d-flex gap-2">
                <input
                  className={c("input")}
                  placeholder="Hoặc dán trực tiếp URL ảnh (https://...)"
                  value={imgUrlInput}
                  onChange={(e) => setImgUrlInput(e.target.value)}
                />
                <button
                  type="button"
                  className={c("btn")}
                  onClick={() => applySelectedImage(imgUrlInput.trim())}
                  disabled={!imgUrlInput.trim()}
                >
                  Dùng URL
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold text-dark mb-1">
            <FontAwesomeIcon icon={faBookOpen} className="me-2 text-success" />
            Quản lý Bộ từ vựng &amp; Topic (CMS)
          </h2>
          <p className="text-muted mb-0 small">
            Tạo Topic hệ thống (tương tự Typing) và kiểm duyệt các bộ từ vựng trong toàn hệ thống
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary d-inline-flex align-items-center gap-2"
            onClick={() => {
              loadSystemTopics();
              refetch();
            }}
            disabled={isLoading || loadingTopics}
          >
            <FontAwesomeIcon icon={faSync} spin={isLoading || loadingTopics} />
            <span>Làm mới</span>
          </button>
          {dashboardTab === "cms" ? (
            <button
              type="button"
              className="btn btn-primary d-inline-flex align-items-center gap-1"
              onClick={openNewTopic}
            >
              <Plus size={16} /> Tạo Topic hệ thống
            </button>
          ) : (
            <Link to="/createwordset" className="btn btn-primary">
              + Tạo bộ từ mới
            </Link>
          )}
        </div>
      </div>

      {/* Main Dashboard Tabs */}
      <div className="d-flex gap-2 mb-4">
        <button
          type="button"
          className={`btn ${
            dashboardTab === "cms" ? "btn-dark" : "btn-outline-secondary"
          } d-inline-flex align-items-center gap-2`}
          onClick={() => setDashboardTab("cms")}
        >
          <Folder size={15} />
          Topic &amp; Bộ từ hệ thống ({systemTopics.length})
        </button>
        <button
          type="button"
          className={`btn ${
            dashboardTab === "moderation" ? "btn-dark" : "btn-outline-secondary"
          } d-inline-flex align-items-center gap-2`}
          onClick={() => setDashboardTab("moderation")}
        >
          <ShieldCheck size={15} />
          Kiểm duyệt &amp; Tất cả bộ từ ({wordSetList.length})
        </button>
      </div>

      {dashboardTab === "cms" ? (
        loadingTopics ? (
          <div className="card border shadow-sm rounded-3 p-5 text-center text-muted">
            Đang tải danh sách Topic hệ thống...
          </div>
        ) : systemTopics.length === 0 ? (
          <div className="card border shadow-sm rounded-3 p-5 text-center text-muted">
            Chưa có Topic hệ thống nào. Bấm <strong>"Tạo Topic hệ thống"</strong> để tạo mới!
          </div>
        ) : (
          <div className={c("topicGrid")}>
            {systemTopics.map((topic) => (
              <div key={topic.id} className={c("topicCard")}>
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span className={c("badge", "badgePublished")}>Hệ thống</span>
                    <span className="text-muted small">
                      {topic.wordSetCount || topic.wordSets?.length || 0} bộ từ
                    </span>
                  </div>
                  <h3 style={{ margin: "10px 0 4px", fontSize: 16.5, fontWeight: 700 }}>
                    {topic.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13.5, color: "#64748b", lineHeight: 1.5 }}>
                    {topic.description || "Chủ đề bộ từ vựng hệ thống."}
                  </p>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    className={c("btn", "btnPrimary")}
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => openEditTopic(topic)}
                  >
                    Chỉnh sửa Topic &amp; Từ vựng
                  </button>
                  <button
                    type="button"
                    className={c("btn", "btnDanger")}
                    onClick={() => handleDeleteTopic(topic.id)}
                    title="Xoá Topic"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <>
          <div className="card border shadow-sm rounded-3 mb-4">
            <div className="card-body d-flex flex-wrap gap-3 align-items-center justify-content-between">
              <div className="input-group" style={{ maxWidth: "380px" }}>
                <span className="input-group-text bg-white">
                  <FontAwesomeIcon icon={faSearch} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm theo tên bộ từ hoặc tác giả..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="form-select w-auto"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Tất cả trạng thái duyệt</option>
                <option value="APPROVED">APPROVED</option>
                <option value="PENDING">PENDING</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          </div>

          {errorMsg && <div className="alert alert-warning mb-4">{errorMsg}</div>}

          <div className="card border shadow-sm rounded-3">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4">#</th>
                    <th>Bộ từ vựng</th>
                    <th>Tác giả</th>
                    <th>Số từ</th>
                    <th>Nguồn / Hiển thị</th>
                    <th>Kiểm duyệt</th>
                    <th className="text-end pe-4">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-5 text-muted">
                        Đang tải danh sách bộ từ vựng...
                      </td>
                    </tr>
                  ) : filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-5 text-muted">
                        Không tìm thấy bộ từ vựng phù hợp.
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((ws, i) => (
                      <tr key={ws.id}>
                        <td className="ps-4 text-muted small">#{i + 1}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Image src={ws.thumbnail} size="40px" />
                            <div>
                              <div className="fw-semibold">{ws.title}</div>
                              <div className="text-muted small">
                                {ws.level || "ALL"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="small">{ws.creatorName}</td>
                        <td>{ws.wordCount} từ</td>
                        <td>
                          <div className="d-flex align-items-center gap-1 flex-wrap">
                            <span className="badge bg-secondary bg-opacity-10 text-dark">
                              {ws.visibility}
                            </span>
                            {ws.isSystem && (
                              <span className="badge bg-primary">Hệ thống</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              ws.moderationStatus === "APPROVED"
                                ? "bg-success"
                                : ws.moderationStatus === "REJECTED"
                                ? "bg-danger"
                                : "bg-warning text-dark"
                            }`}
                          >
                            {ws.moderationStatus}
                          </span>
                        </td>
                        <td className="text-end pe-4">
                          <button
                            className={`btn btn-sm me-1 ${
                              ws.isSystem
                                ? "btn-primary"
                                : "btn-outline-primary"
                            }`}
                            title="Bật/Tắt Bộ từ hệ thống (hiện ở phần trên /wordsets)"
                            disabled={busyId === ws.id}
                            onClick={() => handleToggleSystem(ws.id)}
                          >
                            Hệ thống
                          </button>
                          <button
                            className="btn btn-sm btn-outline-success me-1"
                            title="Duyệt (APPROVED)"
                            disabled={busyId === ws.id}
                            onClick={() => handleModerate(ws.id, "APPROVED")}
                          >
                            <FontAwesomeIcon icon={faCheck} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-warning me-1"
                            title="Từ chối (REJECTED)"
                            disabled={busyId === ws.id}
                            onClick={() => handleModerate(ws.id, "REJECTED")}
                          >
                            <FontAwesomeIcon icon={faBan} />
                          </button>
                          <Link
                            to={`/wordset/${ws.id}`}
                            className="btn btn-sm btn-outline-secondary me-1"
                            title="Mở bộ từ"
                          >
                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Xóa bộ từ"
                            disabled={busyId === ws.id}
                            onClick={() => handleDelete(ws.id)}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default WordSetDashboard;
