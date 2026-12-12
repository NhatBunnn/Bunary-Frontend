import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  BookOpen,
  Code2,
  Eye,
  Highlighter,
  Image as ImageIcon,
  Indent,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Outdent,
  Palette,
  Plus,
  Quote,
  RemoveFormatting,
  Save,
  Sparkles,
  Strikethrough,
  StickyNote,
  Table2,
  Underline,
} from "lucide-react";
import styles from "./GrammarEditorMockup.module.css";
import "@/features/grammar/styles/grammarDocument.css";
import { bindClass } from "@/utils/classnames";
import { getCollectionByStt, upsertCollection } from "@/features/grammar/data/grammarStore";
import {
  fetchGrammarCollectionDetail,
  generateAdminGrammarExercises,
  generateAdminGrammarTheory,
  saveAdminGrammarCollection,
} from "@/features/grammar/services/grammarApi";
import {
  blocksToHtml,
  htmlToBlocks,
  normalizeLessonSections,
  parseCanonicalExercisesJson,
} from "@/features/grammar/utils/grammarBlocks";

const c = bindClass(styles);

function buildDocumentHtml(lesson) {
  if (!lesson) return "";
  if (lesson.contentHtml) return lesson.contentHtml;
  let html = "";
  if (lesson.intro) {
    html += `<p>${lesson.intro}</p>`;
  }
  if (lesson.formula) {
    html += `<div class="bunary-node-formula"><div class="bunary-node-label">Công thức ngữ pháp</div><div class="bunary-node-formula-code">${lesson.formula}</div></div>`;
  }
  (lesson.sections || []).forEach((sec, idx) => {
    html += `<h2>${idx + 1}. ${sec.title}</h2>`;
    if (sec.summary) html += `<p>${sec.summary}</p>`;
    (sec.items || []).forEach((item) => {
      html += `<p><strong>${item.name}:</strong> ${item.role || ""}</p>`;
      if (item.exampleEn) {
        html += `<div class="bunary-node-example"><div class="bunary-node-example-en">${item.exampleEn}</div>${item.exampleVi ? `<div class="bunary-node-example-vi">${item.exampleVi}</div>` : ""}</div>`;
      }
    });
  });
  return html;
}

function GrammarEditorMockup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editorRef = useRef(null);

  const stt = searchParams.get("stt") || "15";
  const lessonId = searchParams.get("lessonId") || "present-simple";
  const [collection, setCollection] = useState(() => getCollectionByStt(stt));
  const targetLesson =
    collection?.lessons?.find((l) => l.id === lessonId) ||
    collection?.lessons?.[0] ||
    null;

  const [activeMode, setActiveMode] = useState("document"); // 'document' | 'json' | 'exercises'
  const [saveState, setSaveState] = useState("Đã lưu • Vừa xong");
  const [showMeta, setShowMeta] = useState(true);
  const [toastMsg, setToastMsg] = useState("");
  const [sections, setSections] = useState(() =>
    normalizeLessonSections(targetLesson)
  );
  const [activeSecIdx, setActiveSecIdx] = useState(0);
  const [jsonDraft, setJsonDraft] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [canonicalExercises, setCanonicalExercises] = useState(
    () => targetLesson?.canonicalExercises || []
  );
  const [enabledModes, setEnabledModes] = useState(
    () => targetLesson?.enabledModes || ["mcq", "error", "fill", "order"]
  );
  const [showCanonicalJson, setShowCanonicalJson] = useState(false);
  const [canonicalJsonText, setCanonicalJsonText] = useState("");
  const [showAiTheoryBar, setShowAiTheoryBar] = useState(false);
  const [aiTheoryLoading, setAiTheoryLoading] = useState(false);
  const [aiTheoryPrompt, setAiTheoryPrompt] = useState("");
  const [showAiExBar, setShowAiExBar] = useState(false);
  const [aiExLoading, setAiExLoading] = useState(false);
  const [aiExCount, setAiExCount] = useState(10);
  const [aiExPrompt, setAiExPrompt] = useState("");
  const [aiExAppend, setAiExAppend] = useState(false);

  // Metadata tách biệt hoàn toàn khỏi nội dung tài liệu
  const [meta, setMeta] = useState(() => ({
    title: targetLesson
      ? `${targetLesson.vi} (${targetLesson.en})`
      : "Thì Hiện tại đơn (Present Simple)",
    slug: targetLesson?.id || "present-simple",
    description:
      targetLesson?.intro ||
      "Diễn tả thói quen lặp lại, sự thật hiển nhiên và lịch trình cố định.",
    level: collection?.level || "A1–A2",
    category: collection
      ? `#${collection.stt} – ${collection.vi}`
      : "#15 – Các thì tiếng Anh",
    status: collection?.published === false ? "DRAFT" : "PUBLISHED",
  }));

  useEffect(() => {
    let active = true;
    fetchGrammarCollectionDetail(stt)
      .then((data) => {
        if (active && data) {
          setCollection(data);
        }
      })
      .catch(() => {
        // Fallback to local store
      });
    return () => {
      active = false;
    };
  }, [stt]);

  useEffect(() => {
    if (!targetLesson) return;
    const normalized = normalizeLessonSections(targetLesson);
    const nextSections =
      normalized.length > 0
        ? normalized
        : [
            {
              key: "part1",
              badge: "Phần 1",
              title: `1. ${targetLesson.vi || "Nội dung chính"}`,
              summary: "",
              items: [{ type: "paragraph", html: targetLesson.intro || "" }],
            },
          ];
    setSections(nextSections);
    setCanonicalExercises(targetLesson.canonicalExercises || []);
    setEnabledModes(
      targetLesson.enabledModes?.length
        ? targetLesson.enabledModes
        : ["mcq", "error", "fill", "order"]
    );
    setActiveSecIdx(0);
    if (editorRef.current && activeMode === "document") {
      editorRef.current.innerHTML = blocksToHtml(nextSections[0]?.items || []);
    }
  }, [stt, lessonId, targetLesson]);

  const syncCurrentEditorToSections = (baseSections = sections) => {
    if (!editorRef.current || activeMode !== "document") return baseSections;
    const parsedBlocks = htmlToBlocks(editorRef.current.innerHTML);
    return baseSections.map((sec, idx) =>
      idx === activeSecIdx ? { ...sec, items: parsedBlocks } : sec
    );
  };

  const handleSwitchSection = (nextIdx) => {
    const synced = syncCurrentEditorToSections();
    setSections(synced);
    setActiveSecIdx(nextIdx);
    if (editorRef.current) {
      editorRef.current.innerHTML = blocksToHtml(synced[nextIdx]?.items || []);
    }
  };

  const handleAddSection = () => {
    const synced = syncCurrentEditorToSections();
    const num = synced.length + 1;
    const newSec = {
      key: `part-${Date.now()}`,
      badge: `Phần ${num}`,
      title: `${num}. Phần mới`,
      summary: "",
      items: [
        { type: "heading", level: 2, text: `${num}. Phần mới` },
        { type: "paragraph", html: "Nhập nội dung lý thuyết tại đây..." },
      ],
    };
    const next = [...synced, newSec];
    setSections(next);
    setActiveSecIdx(next.length - 1);
    setSaveState("Chưa lưu thay đổi...");
    if (editorRef.current) {
      editorRef.current.innerHTML = blocksToHtml(newSec.items);
    }
  };

  const handleRemoveSection = (idxToRemove) => {
    if (sections.length <= 1) return;
    const synced = syncCurrentEditorToSections();
    const next = synced.filter((_, i) => i !== idxToRemove);
    const nextIdx = Math.min(activeSecIdx, next.length - 1);
    setSections(next);
    setActiveSecIdx(nextIdx);
    setSaveState("Chưa lưu thay đổi...");
    if (editorRef.current) {
      editorRef.current.innerHTML = blocksToHtml(next[nextIdx]?.items || []);
    }
  };

  const handleSectionTitleChange = (val) => {
    setSections((prev) =>
      prev.map((sec, i) => (i === activeSecIdx ? { ...sec, title: val } : sec))
    );
    setSaveState("Chưa lưu thay đổi...");
  };

  const handleAiGenerateTheory = async () => {
    const topicVi = (meta.title || targetLesson?.vi || "").trim();
    const topicEn = (targetLesson?.en || "").trim();
    if (!topicVi && !topicEn) {
      notify("Vui lòng nhập Tên bài học trước khi dùng AI.");
      return;
    }
    setAiTheoryLoading(true);
    try {
      const res = await generateAdminGrammarTheory({
        topicEn,
        topicVi,
        level: meta.level || "A1-B1",
        formula: targetLesson?.formula || "",
        extraPrompt: aiTheoryPrompt,
      });
      const rawSecs = res?.sections || [];
      if (!rawSecs.length) {
        notify("AI không trả về dữ liệu lý thuyết hợp lệ.");
        return;
      }
      const nextSections = rawSecs.map((s, idx) => ({
        key: s.key || `part-${idx + 1}`,
        badge: s.badge || `Phần ${idx + 1}`,
        title: s.title || `Phần ${idx + 1}`,
        summary: s.summary || "",
        items: Array.isArray(s.blocks)
          ? s.blocks
          : Array.isArray(s.items)
          ? s.items
          : [],
      }));
      setSections(nextSections);
      setActiveSecIdx(0);
      if (editorRef.current) {
        editorRef.current.innerHTML = blocksToHtml(nextSections[0]?.items || []);
      }
      if (activeMode === "json") {
        setJsonDraft(sectionsToJsonString(nextSections));
        setJsonError("");
      }
      if (!meta.description?.trim() && res.intro) {
        setMeta((m) => ({ ...m, description: res.intro }));
      }
      setSaveState("Chưa lưu thay đổi...");
      setShowAiTheoryBar(false);
      notify(`AI đã sinh ${nextSections.length} phần lý thuyết chuẩn!`);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Lỗi gọi AI sinh lý thuyết";
      notify(msg);
    } finally {
      setAiTheoryLoading(false);
    }
  };

  const handleAiGenerateExercises = async () => {
    const topicVi = (meta.title || targetLesson?.vi || "").trim();
    const topicEn = (targetLesson?.en || "").trim();
    if (!topicVi && !topicEn) {
      notify("Vui lòng nhập Tên bài học trước khi dùng AI.");
      return;
    }
    setAiExLoading(true);
    try {
      const res = await generateAdminGrammarExercises({
        topicEn,
        topicVi,
        level: meta.level || "A1-B1",
        formula: targetLesson?.formula || "",
        count: aiExCount,
        extraPrompt: aiExPrompt,
      });
      const generated = res?.canonicalExercises || [];
      if (!generated.length) {
        notify("AI không trả về câu hỏi nào.");
        return;
      }
      setCanonicalExercises((prev) => {
        const base = aiExAppend ? prev : [];
        return [
          ...base,
          ...generated.map((item, idx) => ({
            ...item,
            id: `q_${base.length + idx + 1}`,
          })),
        ];
      });
      setSaveState("Chưa lưu thay đổi...");
      setShowAiExBar(false);
      notify(`AI đã sinh ${generated.length} câu bài tập chuẩn!`);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Lỗi gọi AI sinh bài tập";
      notify(msg);
    } finally {
      setAiExLoading(false);
    }
  };

  const sectionsToJsonString = (secs) =>
    JSON.stringify(
      {
        sections: (secs || []).map((s) => ({
          key: s.key,
          badge: s.badge,
          title: s.title,
          blocks: s.items,
        })),
      },
      null,
      2
    );

  const parseJsonToSections = (rawText) => {
    const parsed = JSON.parse(rawText);
    const arr = Array.isArray(parsed) ? parsed : parsed?.sections;
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error("JSON phải có mảng 'sections' (ít nhất 1 phần).");
    }
    return arr.map((s, idx) => ({
      key: s.key || `part-${idx + 1}`,
      badge: s.badge || `Phần ${idx + 1}`,
      title: s.title || `${idx + 1}. Phần ${idx + 1}`,
      summary: s.summary || "",
      items: Array.isArray(s.blocks)
        ? s.blocks
        : Array.isArray(s.items)
        ? s.items
        : [],
    }));
  };

  const handleApplyJson = () => {
    try {
      const next = parseJsonToSections(jsonDraft);
      setSections(next);
      setActiveSecIdx(0);
      setJsonError("");
      setSaveState("Chưa lưu thay đổi...");
      notify("Đã áp dụng JSON vào bài học");
      return next;
    } catch (e) {
      setJsonError(e.message || "JSON không hợp lệ");
      return null;
    }
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(jsonDraft);
      setJsonDraft(JSON.stringify(parsed, null, 2));
      setJsonError("");
    } catch (e) {
      setJsonError(e.message || "JSON không hợp lệ");
    }
  };

  const handleSwitchMode = (mode) => {
    if (mode === activeMode) return;
    let latestSections = sections;
    if (activeMode === "document" && mode !== "document") {
      latestSections = syncCurrentEditorToSections();
      setSections(latestSections);
    } else if (activeMode === "json" && mode !== "json") {
      try {
        latestSections = parseJsonToSections(jsonDraft);
        setSections(latestSections);
        setActiveSecIdx((prev) => Math.min(prev, latestSections.length - 1));
        setJsonError("");
      } catch (e) {
        setJsonError(e.message || "JSON không hợp lệ — hãy sửa trước khi chuyển tab");
        return;
      }
    }

    if (mode === "json") {
      setJsonDraft(sectionsToJsonString(latestSections));
      setJsonError("");
    }

    setActiveMode(mode);
    if (mode === "document") {
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = blocksToHtml(
            latestSections[Math.min(activeSecIdx, latestSections.length - 1)]?.items || []
          );
        }
      }, 0);
    }
  };

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2200);
  };

  const execFormat = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    setSaveState("Chưa lưu thay đổi...");
  };

  const insertHtmlBlock = (html) => {
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, html);
    setSaveState("Chưa lưu thay đổi...");
  };

  const handleInsertFormula = () => {
    insertHtmlBlock(`
      <div class="bunary-node-formula" contenteditable="true">
        <div class="bunary-node-label">Công thức ngữ pháp</div>
        <div class="bunary-node-formula-code">S + V(s/es) + O</div>
      </div><p><br/></p>
    `);
  };

  const handleInsertExample = () => {
    insertHtmlBlock(`
      <div class="bunary-node-example" contenteditable="true">
        <div class="bunary-node-example-en">She drinks coffee every morning.</div>
        <div class="bunary-node-example-vi">Cô ấy uống cà phê mỗi sáng.</div>
      </div><p><br/></p>
    `);
  };

  const handleInsertNote = () => {
    insertHtmlBlock(`
      <div class="bunary-node-note" contenteditable="true">
        <strong>Lưu ý:</strong> Đã mượn trợ động từ <em>doesn't</em> thì động từ phía sau giữ nguyên mẫu.
      </div><p><br/></p>
    `);
  };

  const handleInsertTable = () => {
    insertHtmlBlock(`
      <table>
        <thead>
          <tr><th>Trường hợp</th><th>Quy tắc</th><th>Ví dụ</th></tr>
        </thead>
        <tbody>
          <tr><td>Động từ thường</td><td>Thêm -s</td><td>work → works</td></tr>
          <tr><td>Kết thúc o, s, ch, x, sh</td><td>Thêm -es</td><td>watch → watches</td></tr>
        </tbody>
      </table><p><br/></p>
    `);
  };

  const handleMockSave = async () => {
    setSaveState("Đang lưu...");
    let syncedSections = sections;
    if (activeMode === "document") {
      syncedSections = syncCurrentEditorToSections();
    } else if (activeMode === "json") {
      try {
        syncedSections = parseJsonToSections(jsonDraft);
        setJsonError("");
      } catch (e) {
        setJsonError(e.message || "JSON không hợp lệ");
        setSaveState("Lỗi JSON");
        notify("JSON chưa hợp lệ, vui lòng kiểm tra lại!");
        return;
      }
    }
    setSections(syncedSections);

    const baseCol = collection || {
      stt,
      stageId: "stage-2",
      en: "English Tenses",
      vi: "Các thì tiếng Anh",
      published: meta.status === "PUBLISHED",
      lessons: [],
    };
    const existingLessons = baseCol.lessons || [];
    const idx = existingLessons.findIndex((l) => l.id === (targetLesson?.id || lessonId));
    const updatedLesson = {
      ...(targetLesson || {
        id: meta.slug || lessonId,
        order: "01",
        en: "Present Simple",
        vi: "Thì Hiện tại đơn",
      }),
      intro: meta.description,
      sections: syncedSections,
      canonicalExercises,
      enabledModes,
      contentHtml: null,
    };
    const nextLessons =
      idx >= 0
        ? existingLessons.map((l, i) => (i === idx ? updatedLesson : l))
        : [...existingLessons, updatedLesson];
    const payload = {
      ...baseCol,
      published: meta.status === "PUBLISHED",
      lessons: nextLessons,
    };

    try {
      const saved = await saveAdminGrammarCollection(stt, payload);
      if (saved) {
        setCollection(saved);
        upsertCollection(saved);
        setSaveState("Đã lưu vào Database");
        notify(`Đã lưu #${stt} — đồng bộ trực tiếp ra /grammar/${stt}`);
        return;
      }
    } catch (err) {
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.message;
      setSaveState("Lưu thất bại");
      if (status === 401 || status === 403) {
        notify("Lỗi quyền truy cập (401/403): Hãy đăng nhập tài khoản ADMIN!");
      } else {
        notify(`Lưu thất bại${status ? ` (${status})` : ""}: ${serverMsg || err.message}`);
      }
      return;
    }

    upsertCollection(payload);
    setCollection(payload);
    setSaveState("Đã lưu (local)");
    notify("Đã lưu bản nháp vào trình duyệt (local)");
  };

  return (
    <div className={c("editorShell")}>
      {/* 1. TOP STUDIO HEADER */}
      <header className={c("topBar")}>
        <div className={c("topLeft")}>
          <button
            type="button"
            className={c("backBtn")}
            onClick={() => navigate("/admin/grammar")}
          >
            <ArrowLeft size={15} />
            Quay lại
          </button>

          <div className={c("docTitleGroup")}>
            <span className={c("docTitle")}>{meta.title}</span>
            <span className={c("saveStatus")}>
              <span className={c("saveDot")} />
              {saveState}
            </span>
          </div>
        </div>

        <div className={c("modeTabs")}>
          <button
            type="button"
            onClick={() => handleSwitchMode("document")}
            className={c("modeTab", {
              modeTabActive: activeMode === "document",
            })}
          >
            Soạn tài liệu
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode("json")}
            className={c("modeTab", {
              modeTabActive: activeMode === "json",
            })}
          >
            JSON
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode("exercises")}
            className={c("modeTab", { modeTabActive: activeMode === "exercises" })}
          >
            Bài tập ({canonicalExercises.length})
          </button>
        </div>

        <div className={c("topRight")}>
          <button
            type="button"
            className={c("btnSecondary")}
            onClick={() => setShowMeta((v) => !v)}
          >
            {showMeta ? "Ẩn thuộc tính" : "Hiện thuộc tính"}
          </button>
          <button
            type="button"
            className={c("btnSecondary")}
            onClick={() => navigate(`/grammar/${stt}`)}
          >
            <Eye size={14} />
            Xem trước
          </button>
          <button
            type="button"
            className={c("btnPrimary")}
            onClick={handleMockSave}
          >
            <Save size={14} />
            Lưu bài học
          </button>
        </div>
      </header>

      {/* 2. FORMATTING TOOLBAR (Chỉ hiện khi đang ở tab Soạn tài liệu) */}
      {activeMode === "document" && (
        <div className={c("toolbar")}>
          {/* Block & Size */}
          <div className={c("toolGroup")}>
            <select
              className={c("toolSelect")}
              title="Định dạng đoạn văn"
              onChange={(e) => execFormat("formatBlock", e.target.value)}
              defaultValue="p"
            >
              <option value="p">Paragraph</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>
            <select
              className={c("toolSelect")}
              title="Cỡ chữ"
              onChange={(e) => execFormat("fontSize", e.target.value)}
              defaultValue="3"
            >
              <option value="2">13px</option>
              <option value="3">15px</option>
              <option value="4">18px</option>
              <option value="5">22px</option>
            </select>
          </div>

          {/* Text Formatting */}
          <div className={c("toolGroup")}>
            <button
              type="button"
              className={c("toolBtn")}
              title="In đậm (Ctrl+B)"
              onClick={() => execFormat("bold")}
            >
              <Bold size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="In nghiêng (Ctrl+I)"
              onClick={() => execFormat("italic")}
            >
              <Italic size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Gạch chân (Ctrl+U)"
              onClick={() => execFormat("underline")}
            >
              <Underline size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Gạch ngang"
              onClick={() => execFormat("strikeThrough")}
            >
              <Strikethrough size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Màu chữ"
              onClick={() => execFormat("foreColor", "#4f46e5")}
            >
              <Palette size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Highlight"
              onClick={() => execFormat("hiliteColor", "#fef08a")}
            >
              <Highlighter size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Xóa định dạng"
              onClick={() => execFormat("removeFormat")}
            >
              <RemoveFormatting size={15} />
            </button>
          </div>

          {/* Alignment & Lists */}
          <div className={c("toolGroup")}>
            <button
              type="button"
              className={c("toolBtn")}
              title="Căn trái"
              onClick={() => execFormat("justifyLeft")}
            >
              <AlignLeft size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Căn giữa"
              onClick={() => execFormat("justifyCenter")}
            >
              <AlignCenter size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Căn phải"
              onClick={() => execFormat("justifyRight")}
            >
              <AlignRight size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Căn đều"
              onClick={() => execFormat("justifyFull")}
            >
              <AlignJustify size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Danh sách chấm"
              onClick={() => execFormat("insertUnorderedList")}
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Danh sách số"
              onClick={() => execFormat("insertOrderedList")}
            >
              <ListOrdered size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Thụt lề phải"
              onClick={() => execFormat("indent")}
            >
              <Indent size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Thụt lề trái"
              onClick={() => execFormat("outdent")}
            >
              <Outdent size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Trích dẫn (Blockquote)"
              onClick={() => execFormat("formatBlock", "blockquote")}
            >
              <Quote size={15} />
            </button>
          </div>

          {/* Generic Inserts */}
          <div className={c("toolGroup")}>
            <button
              type="button"
              className={c("toolBtn")}
              title="Chèn bảng"
              onClick={handleInsertTable}
            >
              <Table2 size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Đường phân cách"
              onClick={() => execFormat("insertHorizontalRule")}
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Chèn liên kết"
              onClick={() => notify("Mockup: Mở hộp thoại chèn Hyperlink")}
            >
              <Link2 size={15} />
            </button>
            <button
              type="button"
              className={c("toolBtn")}
              title="Chèn hình ảnh"
              onClick={() => notify("Mockup: Mở hộp thoại tải/chèn hình ảnh")}
            >
              <ImageIcon size={15} />
            </button>
          </div>

          {/* Custom Grammar Blocks */}
          <div className={c("toolGroup")}>
            <button
              type="button"
              className={c("insertGrammarBtn")}
              title="Chèn khối Công thức ngữ pháp"
              onClick={handleInsertFormula}
            >
              <Sparkles size={13} />
              Công thức
            </button>
            <button
              type="button"
              className={c("insertGrammarBtn")}
              title="Chèn khối Ví dụ Anh – Việt"
              onClick={handleInsertExample}
            >
              <BookOpen size={13} />
              Ví dụ
            </button>
            <button
              type="button"
              className={c("insertGrammarBtn")}
              title="Chèn khối Ghi chú (Note)"
              onClick={handleInsertNote}
            >
              <StickyNote size={13} />
              Ghi chú
            </button>
          </div>
        </div>
      )}

      {/* 3. WORKSPACE: DOCUMENT SHEET + METADATA PANEL */}
      <div className={c("workspace")}>
        {activeMode === "document" ? (
          <div key="tab-document" className={c("paperWrap")} style={{ flexDirection: "column", alignItems: "center", gap: 12 }}>
            {/* Section Tabs Bar (đồng bộ 1:1 với trang học /grammar/:stt) */}
            <div className="bunary-doc-container">
              <div className="bunary-section-tabs" style={{ position: "static" }}>
                {sections.map((sec, idx) => (
                  <button
                    key={sec.key || idx}
                    type="button"
                    onClick={() => handleSwitchSection(idx)}
                    className={`bunary-section-tab ${
                      activeSecIdx === idx ? "bunary-section-tab-active" : ""
                    }`}
                  >
                    {sec.title || `Phần ${idx + 1}`}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleAddSection}
                  className="bunary-section-tab"
                  style={{ color: "#059669", background: "#ecfdf5" }}
                >
                  + Thêm phần
                </button>
                <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setShowAiTheoryBar((v) => !v)}
                    className="bunary-section-tab"
                    style={{
                      color: "#ffffff",
                      background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <Sparkles size={13} />
                    AI Sinh lý thuyết
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode("json")}
                    className="bunary-section-tab"
                    style={{ color: "#4f46e5", background: "#eef2ff" }}
                  >
                    <Code2 size={13} style={{ marginRight: 4, display: "inline" }} />
                    JSON (sections → blocks)
                  </button>
                </div>
              </div>

              {showAiTheoryBar && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    background: "linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)",
                    border: "1px solid #c7d2fe",
                    borderRadius: 10,
                    padding: "10px 12px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "#3730a3", display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Sparkles size={14} /> AI Tự sinh Lý thuyết chuẩn (Gemini) — số phần linh hoạt theo từng bài
                    </span>
                    <button
                      type="button"
                      className={c("btnPrimary")}
                      disabled={aiTheoryLoading}
                      onClick={handleAiGenerateTheory}
                      style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                    >
                      {aiTheoryLoading ? (
                        <>
                          <Loader2 size={14} className="animate-spin" /> Đang sinh...
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} /> Sinh ngay
                        </>
                      )}
                    </button>
                  </div>
                  <input
                    type="text"
                    className={c("fieldInput")}
                    placeholder="Ghi chú thêm cho AI (tùy chọn, VD: Tập trung phân biệt cấu trúc, thêm bảng ví dụ...)"
                    value={aiTheoryPrompt}
                    onChange={(e) => setAiTheoryPrompt(e.target.value)}
                    disabled={aiTheoryLoading}
                  />
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 10,
                  padding: "8px 12px",
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", whiteSpace: "nowrap" }}>
                  Tên tab / khung:
                </span>
                <input
                  type="text"
                  className={c("fieldInput")}
                  value={sections[activeSecIdx]?.title || ""}
                  onChange={(e) => handleSectionTitleChange(e.target.value)}
                  placeholder="VD: 1. Khái niệm và cách dùng"
                />
                {sections.length > 1 && (
                  <button
                    type="button"
                    className={c("btnSecondary")}
                    style={{ color: "#e11d48", borderColor: "#fecdd3" }}
                    onClick={() => handleRemoveSection(activeSecIdx)}
                  >
                    Xóa phần
                  </button>
                )}
              </div>
            </div>

            <div
              key="doc-editor"
              ref={editorRef}
              className={`${c("paperSheet")} bunary-doc-paper`}
              contentEditable
              suppressContentEditableWarning
              onInput={() => setSaveState("Chưa lưu thay đổi...")}
            />
          </div>
        ) : activeMode === "json" ? (
          <div key="tab-json" className={c("exercisesPanel")}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  Chỉnh sửa trực tiếp JSON (sections → blocks)
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "#6b7280" }}>
                  Sửa trực tiếp ở đây rồi bấm <strong>Lưu bài học</strong> hoặc chuyển về tab Soạn tài liệu.
                </p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={c("btnPrimary")}
                  disabled={aiTheoryLoading}
                  onClick={handleAiGenerateTheory}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" }}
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
                <button
                  type="button"
                  className={c("btnSecondary")}
                  onClick={handleFormatJson}
                >
                  Format JSON
                </button>
                <button
                  type="button"
                  className={c("btnPrimary")}
                  onClick={handleApplyJson}
                >
                  Áp dụng JSON
                </button>
                <button
                  type="button"
                  className={c("btnSecondary")}
                  onClick={() => handleSwitchMode("document")}
                >
                  Quay lại Soạn tài liệu
                </button>
              </div>
            </div>

            {jsonError && (
              <div
                style={{
                  background: "#fff1f2",
                  border: "1px solid #fecdd3",
                  color: "#be123c",
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                Lỗi JSON: {jsonError}
              </div>
            )}

            <textarea
              value={jsonDraft}
              onChange={(e) => {
                setJsonDraft(e.target.value);
                setSaveState("Chưa lưu thay đổi...");
                if (jsonError) setJsonError("");
              }}
              spellCheck={false}
              style={{
                width: "100%",
                minHeight: 540,
                background: "#0f172a",
                color: "#a7f3d0",
                padding: 16,
                borderRadius: 10,
                border: jsonError ? "1px solid #f43f5e" : "1px solid #1e293b",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                fontSize: 12.5,
                lineHeight: 1.55,
                resize: "vertical",
                outline: "none",
              }}
            />
          </div>
        ) : (
          /* SEPARATED EXERCISES TAB */
          <div key="tab-exercises" className={c("exercisesPanel")}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
                  Bộ câu hỏi gốc chuẩn ({canonicalExercises.length} câu)
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: 13, color: "#6b7280" }}>
                  Lưu mảng câu gốc để tự sinh cả 5 chế độ: Hỗn hợp, Trắc nghiệm, Sửa lỗi, Điền từ, Sắp xếp câu.
                </p>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={c("btnPrimary")}
                  style={{ background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", display: "inline-flex", alignItems: "center", gap: 5 }}
                  onClick={() => setShowAiExBar((v) => !v)}
                >
                  <Sparkles size={14} /> AI Sinh bài tập
                </button>
                <button
                  type="button"
                  className={c("btnSecondary")}
                  onClick={() => {
                    setCanonicalJsonText(
                      JSON.stringify(canonicalExercises, null, 2)
                    );
                    setShowCanonicalJson((v) => !v);
                  }}
                >
                  <Code2 size={14} />{" "}
                  {showCanonicalJson ? "Đóng JSON" : "Dán JSON (AI)"}
                </button>
                <button
                  type="button"
                  className={c("btnPrimary")}
                  onClick={() => {
                    setCanonicalExercises((prev) => [
                      ...prev,
                      {
                        id: `q_${prev.length + 1}`,
                        sentence: "",
                        blankTarget: "",
                        distractors: ["", "", ""],
                        errorWrong: "",
                        hint: "",
                        explanation: "",
                      },
                    ]);
                    setSaveState("Chưa lưu thay đổi...");
                  }}
                >
                  <Plus size={14} /> Thêm câu gốc
                </button>
              </div>
            </div>

            {showAiExBar && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  background: "linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)",
                  border: "1px solid #c7d2fe",
                  borderRadius: 10,
                  padding: "12px 14px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#3730a3", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Sparkles size={14} /> AI Tự sinh Bộ câu hỏi gốc chuẩn (Gemini)
                  </span>
                  <button
                    type="button"
                    className={c("btnPrimary")}
                    disabled={aiExLoading}
                    onClick={handleAiGenerateExercises}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    {aiExLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Đang sinh...
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} /> Sinh bài tập
                      </>
                    )}
                  </button>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <select
                    className={c("fieldInput")}
                    style={{ width: 110 }}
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
                    type="text"
                    className={c("fieldInput")}
                    style={{ flex: 1, minWidth: 220 }}
                    placeholder="Ghi chú thêm cho AI (tùy chọn, VD: Tập trung câu phủ định, nghi vấn, bẫy hay sai...)"
                    value={aiExPrompt}
                    onChange={(e) => setAiExPrompt(e.target.value)}
                    disabled={aiExLoading}
                  />
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#374151", cursor: "pointer" }}>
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
            )}

            <div
              className={c("exerciseItem")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
                background: "#f8f9ff",
                borderColor: "#e0e7ff",
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#374151" }}>
                Ẩn/Hiện chế độ học:
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {[
                  { id: "mcq", label: "Trắc nghiệm" },
                  { id: "error", label: "Sửa lỗi" },
                  { id: "fill", label: "Điền từ" },
                  { id: "order", label: "Sắp xếp câu" },
                ].map((m) => {
                  const isOn = enabledModes.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        if (isOn && enabledModes.length <= 1) {
                          notify("Cần giữ ít nhất 1 chế độ học");
                          return;
                        }
                        setEnabledModes((prev) =>
                          isOn
                            ? prev.filter((x) => x !== m.id)
                            : [...prev, m.id]
                        );
                        setSaveState("Chưa lưu thay đổi...");
                      }}
                      style={{
                        padding: "5px 12px",
                        borderRadius: 999,
                        fontSize: 12.5,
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
              <div className={c("exerciseItem")} style={{ gap: 8 }}>
                <textarea
                  value={canonicalJsonText}
                  onChange={(e) => setCanonicalJsonText(e.target.value)}
                  placeholder="Dán mảng JSON câu gốc..."
                  style={{
                    width: "100%",
                    minHeight: 190,
                    fontFamily: "monospace",
                    fontSize: 12,
                    padding: 10,
                    borderRadius: 8,
                    border: "1px solid #d1d5db",
                  }}
                />
                <button
                  type="button"
                  className={c("btnPrimary")}
                  style={{ width: "fit-content" }}
                  onClick={() => {
                    try {
                      const normalized = parseCanonicalExercisesJson(canonicalJsonText);
                      setCanonicalExercises(normalized);
                      setShowCanonicalJson(false);
                      setSaveState("Chưa lưu thay đổi...");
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

            {canonicalExercises.length === 0 ? (
              <div className={c("exerciseItem")}>
                <span style={{ fontSize: 13, color: "#6b7280" }}>
                  Chưa có câu gốc nào. Bấm &ldquo;+ Thêm câu gốc&rdquo; hoặc &ldquo;Dán JSON (AI)&rdquo;.
                </span>
              </div>
            ) : (
              canonicalExercises.map((item, idx) => (
                <div key={item.id || idx} className={c("exerciseItem")} style={{ gap: 8 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#4f46e5" }}>
                      Câu gốc #{idx + 1}
                    </span>
                    <button
                      type="button"
                      className={c("btnSecondary")}
                      style={{ padding: "4px 8px", fontSize: 11.5 }}
                      onClick={() => {
                        setCanonicalExercises((prev) =>
                          prev.filter((_, i) => i !== idx)
                        );
                        setSaveState("Chưa lưu thay đổi...");
                      }}
                    >
                      Xóa
                    </button>
                  </div>
                  <input
                    className={c("metaInput")}
                    placeholder="Câu tiếng Anh hoàn chỉnh (VD: She drinks coffee every morning.)"
                    value={item.sentence || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCanonicalExercises((prev) =>
                        prev.map((q, i) =>
                          i === idx
                            ? {
                                ...q,
                                sentence: val,
                                tokens: val.trim().split(/\s+/).filter(Boolean),
                              }
                            : q
                        )
                      );
                      setSaveState("Chưa lưu thay đổi...");
                    }}
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <input
                      className={c("metaInput")}
                      placeholder="Từ mục tiêu (blankTarget)"
                      value={item.blankTarget || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCanonicalExercises((prev) =>
                          prev.map((q, i) =>
                            i === idx ? { ...q, blankTarget: val } : q
                          )
                        );
                        setSaveState("Chưa lưu thay đổi...");
                      }}
                    />
                    <input
                      className={c("metaInput")}
                      placeholder="Từ sai cho Sửa lỗi (errorWrong)"
                      value={item.errorWrong || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCanonicalExercises((prev) =>
                          prev.map((q, i) =>
                            i === idx ? { ...q, errorWrong: val } : q
                          )
                        );
                        setSaveState("Chưa lưu thay đổi...");
                      }}
                    />
                  </div>
                  <input
                    className={c("metaInput")}
                    placeholder="3 đáp án nhiễu (cách nhau dấu phẩy)"
                    value={(Array.isArray(item.distractors) ? item.distractors : []).join(", ")}
                    onChange={(e) => {
                      const arr = e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean);
                      setCanonicalExercises((prev) =>
                        prev.map((q, i) =>
                          i === idx ? { ...q, distractors: arr } : q
                        )
                      );
                      setSaveState("Chưa lưu thay đổi...");
                    }}
                  />
                  <input
                    className={c("metaInput")}
                    placeholder="Gợi ý Điền từ (hint)"
                    value={item.hint || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCanonicalExercises((prev) =>
                        prev.map((q, i) =>
                          i === idx ? { ...q, hint: val } : q
                        )
                      );
                      setSaveState("Chưa lưu thay đổi...");
                    }}
                  />
                  <input
                    className={c("metaInput")}
                    placeholder="Giải thích đáp án (explanation)"
                    value={item.explanation || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCanonicalExercises((prev) =>
                        prev.map((q, i) =>
                          i === idx ? { ...q, explanation: val } : q
                        )
                      );
                      setSaveState("Chưa lưu thay đổi...");
                    }}
                  />
                </div>
              ))
            )}
          </div>
        )}

        {/* RIGHT METADATA PANEL */}
        {showMeta && (
          <aside className={c("metaSidebar")}>
            <h3 className={c("metaHeading")}>Thông tin bài học</h3>

            <div className={c("field")}>
              <label className={c("fieldLabel")}>Tên bài học</label>
              <input
                className={c("fieldInput")}
                value={meta.title}
                onChange={(e) =>
                  setMeta((m) => ({ ...m, title: e.target.value }))
                }
              />
            </div>

            <div className={c("field")}>
              <label className={c("fieldLabel")}>Slug</label>
              <input
                className={c("fieldInput")}
                value={meta.slug}
                onChange={(e) =>
                  setMeta((m) => ({ ...m, slug: e.target.value }))
                }
              />
            </div>

            <div className={c("field")}>
              <label className={c("fieldLabel")}>Mô tả ngắn</label>
              <textarea
                rows={3}
                className={c("fieldTextarea")}
                value={meta.description}
                onChange={(e) =>
                  setMeta((m) => ({ ...m, description: e.target.value }))
                }
              />
            </div>

            <div className={c("field")}>
              <label className={c("fieldLabel")}>Cấp độ (CEFR)</label>
              <select
                className={c("fieldInput")}
                value={meta.level}
                onChange={(e) =>
                  setMeta((m) => ({ ...m, level: e.target.value }))
                }
              >
                <option value="A0–A1">A0–A1</option>
                <option value="A1–A2">A1–A2</option>
                <option value="A2–B1">A2–B1</option>
                <option value="B1–B2">B1–B2</option>
                <option value="B2–C1">B2–C1</option>
                <option value="C1–C2">C1–C2</option>
              </select>
            </div>

            <div className={c("field")}>
              <label className={c("fieldLabel")}>Chuyên đề / Bộ sưu tập</label>
              <input
                className={c("fieldInput")}
                value={meta.category}
                onChange={(e) =>
                  setMeta((m) => ({ ...m, category: e.target.value }))
                }
              />
            </div>

            <div className={c("field")}>
              <label className={c("fieldLabel")}>Trạng thái xuất bản</label>
              <select
                className={c("fieldInput")}
                value={meta.status}
                onChange={(e) =>
                  setMeta((m) => ({ ...m, status: e.target.value }))
                }
              >
                <option value="PUBLISHED">Published (Đang hiển thị)</option>
                <option value="DRAFT">Draft (Bản nháp)</option>
              </select>
            </div>

            <div className={c("schemaBadge")}>
              <strong>Schema:</strong> Tiptap JSON <code>v1.0</code>
              <br />
              Custom nodes: Formula, Example, Note
            </div>
          </aside>
        )}
      </div>

      {toastMsg && <div className={c("toast")}>{toastMsg}</div>}
    </div>
  );
}

export default GrammarEditorMockup;
