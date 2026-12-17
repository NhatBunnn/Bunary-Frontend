import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bold,
  Bug,
  Copy,
  Eye,
  FileJson,
  Heading2,
  Heading3,
  History,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Pencil,
  Plus,
  Quote,
  RemoveFormatting,
  Rocket,
  Save,
  Sparkles,
  Trash2,
  Underline,
  UploadCloud,
  Wrench,
  X,
} from "lucide-react";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";

const ITEM_TYPE_OPTIONS = [
  { value: "FEATURE", label: "Tính năng mới", icon: Rocket },
  { value: "IMPROVEMENT", label: "Cải thiện", icon: Wrench },
  { value: "FIX", label: "Sửa lỗi", icon: Bug },
];

const EMPTY_FORM = () => ({
  id: null,
  version: "",
  title: "",
  summary: "",
  contentHtml: "",
  coverImageUrl: "",
  releaseDate: new Date().toISOString().slice(0, 10),
  isLatest: true,
  published: true,
  changes: [{ type: "FEATURE", text: "" }],
});

function ChangelogDashboard() {
  const { fetcher } = useFetcher();
  const { showNotification } = useAppBase();

  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [showJsonPanel, setShowJsonPanel] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [importingBatch, setImportingBatch] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const editorRef = useRef(null);
  const coverInputRef = useRef(null);
  const inlineImageInputRef = useRef(null);
  const jsonFileInputRef = useRef(null);

  const loadReleases = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcher({ url: "/api/v1/admin/changelogs", method: "GET" });
      setReleases(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      showNotification(err?.message || "Không thể tải danh sách lịch sử cập nhật", "error");
    } finally {
      setLoading(false);
    }
  }, [fetcher, showNotification]);

  useEffect(() => {
    loadReleases();
  }, [loadReleases]);

  useEffect(() => {
    if (editorRef.current && !previewMode) {
      if (editorRef.current.innerHTML !== (form.contentHtml || "")) {
        editorRef.current.innerHTML = form.contentHtml || "";
      }
    }
  }, [form.id, previewMode]);

  const handleSelectRelease = (release) => {
    setPreviewMode(false);
    setForm({
      id: release.id,
      version: release.version || "",
      title: release.title || "",
      summary: release.summary || "",
      contentHtml: release.contentHtml || "",
      coverImageUrl: release.coverImageUrl || "",
      releaseDate: release.releaseDate || new Date().toISOString().slice(0, 10),
      isLatest: Boolean(release.isLatest),
      published: release.published !== false,
      changes:
        Array.isArray(release.changes) && release.changes.length > 0
          ? release.changes.map((ch) => ({ type: ch.type || "FEATURE", text: ch.text || "" }))
          : [{ type: "FEATURE", text: "" }],
    });
    if (editorRef.current) {
      editorRef.current.innerHTML = release.contentHtml || "";
    }
  };

  const handleNewRelease = () => {
    setPreviewMode(false);
    setForm(EMPTY_FORM());
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
  };

  const syncEditorContent = () => {
    if (editorRef.current) {
      setForm((prev) => ({ ...prev, contentHtml: editorRef.current.innerHTML }));
    }
  };

  const execCmd = (command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    syncEditorContent();
  };

  const handleInsertLink = () => {
    const url = window.prompt("Nhập đường dẫn (URL):", "https://");
    if (url && url.trim()) {
      execCmd("createLink", url.trim());
    }
  };

  const uploadImageFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetcher({
      url: "/api/v1/admin/changelogs/upload-image",
      method: "POST",
      data: formData,
    });
    return res?.data;
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingCover(true);
    try {
      const uploaded = await uploadImageFile(file);
      if (uploaded?.url) {
        setForm((prev) => ({ ...prev, coverImageUrl: uploaded.url }));
        showNotification(`Đã tải ảnh bìa lên (${uploaded.provider || "Cloud"})`, "success");
      }
    } catch (err) {
      showNotification(err?.message || "Tải ảnh bìa thất bại", "error");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleInlineImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingInline(true);
    try {
      const uploaded = await uploadImageFile(file);
      if (uploaded?.url && editorRef.current) {
        editorRef.current.focus();
        const imgHtml = `<p><img src="${uploaded.url}" alt="Changelog image" style="max-width:100%;border-radius:12px;margin:12px 0;" /></p>`;
        document.execCommand("insertHTML", false, imgHtml);
        syncEditorContent();
        showNotification(`Đã chèn ảnh vào bài viết (${uploaded.provider || "Cloud"})`, "success");
      }
    } catch (err) {
      showNotification(err?.message || "Tải ảnh thất bại", "error");
    } finally {
      setUploadingInline(false);
    }
  };

  const handleAddChangeItem = () => {
    setForm((prev) => ({
      ...prev,
      changes: [...prev.changes, { type: "FEATURE", text: "" }],
    }));
  };

  const handleUpdateChangeItem = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      changes: prev.changes.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    }));
  };

  const handleRemoveChangeItem = (index) => {
    setForm((prev) => ({
      ...prev,
      changes: prev.changes.filter((_, idx) => idx !== index),
    }));
  };

  const normalizeJsonToRelease = (obj) => ({
    version: String(obj.version || "").trim(),
    title: String(obj.title || "").trim(),
    summary: String(obj.summary || "").trim(),
    contentHtml: String(obj.contentHtml || obj.content || ""),
    coverImageUrl: obj.coverImageUrl ? String(obj.coverImageUrl).trim() : "",
    releaseDate: obj.releaseDate || obj.date || new Date().toISOString().slice(0, 10),
    isLatest: Boolean(obj.isLatest),
    published: obj.published !== false,
    changes:
      Array.isArray(obj.changes) && obj.changes.length > 0
        ? obj.changes.map((ch) => ({
            type: ["FEATURE", "IMPROVEMENT", "FIX"].includes(ch?.type) ? ch.type : "FEATURE",
            text: String(ch?.text || ""),
          }))
        : [{ type: "FEATURE", text: "" }],
  });

  const handleLoadJsonFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      setJsonInput(text);
      setJsonError("");
    } catch {
      setJsonError("Không thể đọc file JSON.");
    }
  };

  const handleApplyJson = async () => {
    setJsonError("");
    if (!jsonInput.trim()) {
      setJsonError("Vui lòng dán nội dung JSON hoặc chọn file .json.");
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonInput);
    } catch (err) {
      setJsonError(`JSON không hợp lệ: ${err.message}`);
      return;
    }

    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        setJsonError("Mảng JSON đang rỗng.");
        return;
      }
      setImportingBatch(true);
      try {
        let count = 0;
        for (const item of parsed) {
          const normalized = normalizeJsonToRelease(item);
          if (!normalized.version || !normalized.title) continue;
          await fetcher({
            url: "/api/v1/admin/changelogs",
            method: "POST",
            data: {
              ...normalized,
              coverImageUrl: normalized.coverImageUrl || null,
              changes: normalized.changes.filter((c) => c.text.trim()),
            },
          });
          count++;
        }
        showNotification(`Đã import thành công ${count} bản cập nhật từ JSON`, "success");
        setShowJsonPanel(false);
        await loadReleases();
      } catch (err) {
        setJsonError(err?.message || "Import danh sách JSON thất bại.");
      } finally {
        setImportingBatch(false);
      }
      return;
    }

    if (typeof parsed !== "object" || parsed === null) {
      setJsonError("JSON phải là một object bản cập nhật hoặc mảng các bản cập nhật.");
      return;
    }

    const next = normalizeJsonToRelease(parsed);
    setPreviewMode(false);
    setForm((prev) => ({
      ...prev,
      ...next,
    }));
    if (editorRef.current) {
      editorRef.current.innerHTML = next.contentHtml || "";
    }
    setShowJsonPanel(false);
    showNotification("Đã điền dữ liệu từ JSON vào form!", "success");
  };

  const handleFillSampleJson = () => {
    const sample = {
      version: "v2.5.0",
      releaseDate: new Date().toISOString().slice(0, 10),
      title: "Chế độ Luyện gõ câu & Cải thiện hiệu năng",
      summary: "Thêm bài tập luyện gõ câu tiếng Anh theo ngữ cảnh và tối ưu tốc độ tải trang.",
      contentHtml: "<p>Chi tiết bản cập nhật <strong>v2.5.0</strong>...</p><ul><li>Thêm chế độ Sentence Typing</li></ul>",
      coverImageUrl: "",
      isLatest: true,
      published: true,
      changes: [
        { type: "FEATURE", text: "Ra mắt chế độ luyện gõ câu Sentence Typing." },
        { type: "IMPROVEMENT", text: "Giảm thời gian tải trang xuống 40%." },
        { type: "FIX", text: "Sửa lỗi hiển thị streak trên mobile." },
      ],
    };
    setJsonInput(JSON.stringify(sample, null, 2));
    setJsonError("");
  };

  const handleExportCurrentJson = () => {
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : form.contentHtml;
    const data = {
      version: form.version,
      releaseDate: form.releaseDate,
      title: form.title,
      summary: form.summary,
      contentHtml: currentHtml,
      coverImageUrl: form.coverImageUrl || "",
      isLatest: form.isLatest,
      published: form.published,
      changes: form.changes.filter((c) => c.text && c.text.trim()),
    };
    setJsonInput(JSON.stringify(data, null, 2));
    setJsonError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.version.trim() || !form.title.trim()) {
      showNotification("Vui lòng nhập phiên bản và tiêu đề bản cập nhật", "error");
      return;
    }

    const currentHtml = editorRef.current ? editorRef.current.innerHTML : form.contentHtml;
    const payload = {
      version: form.version.trim(),
      title: form.title.trim(),
      summary: form.summary.trim(),
      contentHtml: currentHtml,
      coverImageUrl: form.coverImageUrl.trim() || null,
      releaseDate: form.releaseDate || null,
      isLatest: form.isLatest,
      published: form.published,
      changes: form.changes.filter((ch) => ch.text && ch.text.trim()),
    };

    setSaving(true);
    try {
      if (form.id) {
        const res = await fetcher({
          url: `/api/v1/admin/changelogs/${form.id}`,
          method: "PUT",
          data: payload,
        });
        showNotification("Đã cập nhật bản phát hành", "success");
        if (res?.data) {
          handleSelectRelease(res.data);
        }
      } else {
        const res = await fetcher({
          url: "/api/v1/admin/changelogs",
          method: "POST",
          data: payload,
        });
        showNotification("Đã tạo bản cập nhật mới", "success");
        if (res?.data) {
          handleSelectRelease(res.data);
        }
      }
      await loadReleases();
    } catch (err) {
      showNotification(err?.message || "Lưu bản cập nhật thất bại", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, version) => {
    if (!window.confirm(`Bạn có chắc muốn xóa bản cập nhật ${version}?`)) return;
    try {
      await fetcher({ url: `/api/v1/admin/changelogs/${id}`, method: "DELETE" });
      showNotification("Đã xóa bản cập nhật", "success");
      if (form.id === id) {
        handleNewRelease();
      }
      await loadReleases();
    } catch (err) {
      showNotification(err?.message || "Xóa bản cập nhật thất bại", "error");
    }
  };

  const toolbarBtnClass =
    "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-slate-600 transition hover:bg-slate-200/80 hover:text-slate-900";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-solid border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <History size={22} />
          </div>
          <div>
            <h1 className="m-0 text-xl font-bold text-slate-900">Quản lý Lịch sử cập nhật</h1>
            <p className="mt-1 mb-0 text-sm text-slate-500">
              Chỉ Admin có quyền soạn thảo, tải ảnh (Cloudflare R2) và xuất bản thông báo cập nhật.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleNewRelease}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={16} />
          Tạo bản cập nhật mới
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Releases List */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-solid border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="m-0 text-xs font-bold uppercase tracking-wider text-slate-500">
                Các bản phát hành ({releases.length})
              </h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-400">
                <Loader2 size={22} className="animate-spin" />
              </div>
            ) : releases.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">Chưa có bản cập nhật nào.</p>
            ) : (
              <div className="flex max-h-[680px] flex-col gap-2.5 overflow-y-auto pr-1">
                {releases.map((rel) => {
                  const active = form.id === rel.id;
                  return (
                    <div
                      key={rel.id}
                      onClick={() => handleSelectRelease(rel)}
                      className={`cursor-pointer rounded-xl border border-solid p-3.5 transition ${
                        active
                          ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                            {rel.version}
                          </span>
                          {rel.isLatest && (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              Mới nhất
                            </span>
                          )}
                          {!rel.published && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                              Bản nháp
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(rel.id, rel.version);
                          }}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Xóa bản cập nhật"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="truncate text-sm font-semibold text-slate-800">{rel.title}</div>
                      <div className="mt-1 text-xs text-slate-400">Ngày phát hành: {rel.releaseDate}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Editor Form */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="rounded-2xl border border-solid border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-solid border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Pencil size={16} className="text-indigo-600" />
                <h2 className="m-0 text-base font-bold text-slate-900">
                  {form.id ? `Chỉnh sửa ${form.version}` : "Soạn bản cập nhật mới"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowJsonPanel((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-solid px-3 py-2 text-xs font-semibold transition ${
                    showJsonPanel
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <FileJson size={14} />
                  Điền bằng JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    syncEditorContent();
                    setPreviewMode((prev) => !prev);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-solid px-3 py-2 text-xs font-semibold transition ${
                    previewMode
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Eye size={14} />
                  {previewMode ? "Quay lại soạn thảo" : "Xem trước"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {form.id ? "Lưu thay đổi" : "Xuất bản"}
                </button>
              </div>
            </div>

            {/* JSON Import Panel */}
            {showJsonPanel && (
              <div className="mb-5 rounded-xl border border-solid border-indigo-200 bg-indigo-50/40 p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileJson size={16} className="text-indigo-600" />
                    <span className="text-xs font-bold text-slate-800">
                      Nhập nhanh từ file JSON hoặc dán JSON (1 bản hoặc mảng nhiều bản)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      ref={jsonFileInputRef}
                      type="file"
                      accept=".json,application/json"
                      onChange={handleLoadJsonFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => jsonFileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-solid border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <UploadCloud size={13} /> Chọn file .json
                    </button>
                    <button
                      type="button"
                      onClick={handleFillSampleJson}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-solid border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Copy size={13} /> JSON mẫu
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCurrentJson}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-solid border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Lấy JSON từ form
                    </button>
                  </div>
                </div>

                <textarea
                  rows={7}
                  value={jsonInput}
                  onChange={(e) => {
                    setJsonInput(e.target.value);
                    setJsonError("");
                  }}
                  placeholder='{"version": "v2.5.0", "title": "...", "summary": "...", "changes": [{"type": "FEATURE", "text": "..."}]}'
                  className="w-full rounded-xl border border-solid border-slate-200 bg-white p-3 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />

                {jsonError && (
                  <p className="mt-2 mb-0 text-xs font-medium text-rose-600">{jsonError}</p>
                )}

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowJsonPanel(false)}
                    className="cursor-pointer rounded-lg border border-solid border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyJson}
                    disabled={importingBatch}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {importingBatch && <Loader2 size={13} className="animate-spin" />}
                    Áp dụng JSON
                  </button>
                </div>
              </div>
            )}

            {/* Metadata Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Phiên bản *</label>
                <input
                  type="text"
                  value={form.version}
                  onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
                  placeholder="vd: v2.5.0"
                  className="w-full rounded-xl border border-solid border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Ngày phát hành</label>
                <input
                  type="date"
                  value={form.releaseDate}
                  onChange={(e) => setForm((p) => ({ ...p, releaseDate: e.target.value }))}
                  className="w-full rounded-xl border border-solid border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-col justify-end gap-2 pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isLatest}
                    onChange={(e) => setForm((p) => ({ ...p, isLatest: e.target.checked }))}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  Đánh dấu &quot;Mới nhất&quot;
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                    className="h-4 w-4 rounded accent-indigo-600"
                  />
                  Công khai cho người dùng
                </label>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Tiêu đề *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="vd: Ra mắt chế độ Luyện viết câu & Tối ưu hiệu năng"
                className="w-full rounded-xl border border-solid border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">Tóm tắt ngắn</label>
              <textarea
                rows={2}
                value={form.summary}
                onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Mô tả ngắn gọn điểm nổi bật của bản cập nhật này..."
                className="w-full rounded-xl border border-solid border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Cover Image Upload */}
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Ảnh bìa bản cập nhật (tùy chọn)
              </label>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleCoverUpload}
                className="hidden"
              />
              {form.coverImageUrl ? (
                <div className="relative overflow-hidden rounded-xl border border-solid border-slate-200 bg-slate-50">
                  <img
                    src={form.coverImageUrl}
                    alt="Cover preview"
                    className="max-h-56 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, coverImageUrl: "" }))}
                    className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-slate-900/75 text-white transition hover:bg-rose-600"
                    title="Gỡ ảnh bìa"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 py-5 text-sm font-medium text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50/40"
                >
                  {uploadingCover ? (
                    <>
                      <Loader2 size={18} className="animate-spin text-indigo-600" />
                      Đang tối ưu WebP &amp; tải ảnh lên...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={18} className="text-indigo-600" />
                      Nhấn để tải ảnh bìa lên (tự động nén WebP &amp; lưu Cloudflare R2)
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Rich Text Editor */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-600">
                  Nội dung chi tiết (Soạn thảo văn bản &amp; chèn ảnh)
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Sparkles size={12} /> Hỗ trợ chèn ảnh trực tiếp
                </span>
              </div>

              <input
                ref={inlineImageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleInlineImageUpload}
                className="hidden"
              />

              {!previewMode ? (
                <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white">
                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center gap-1 border-b border-solid border-slate-200 bg-slate-50 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => execCmd("formatBlock", "<h2>")}
                      className={toolbarBtnClass}
                      title="Tiêu đề H2"
                    >
                      <Heading2 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => execCmd("formatBlock", "<h3>")}
                      className={toolbarBtnClass}
                      title="Tiêu đề H3"
                    >
                      <Heading3 size={15} />
                    </button>
                    <div className="mx-1 h-4 w-px bg-slate-300" />
                    <button
                      type="button"
                      onClick={() => execCmd("bold")}
                      className={toolbarBtnClass}
                      title="In đậm"
                    >
                      <Bold size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => execCmd("italic")}
                      className={toolbarBtnClass}
                      title="In nghiêng"
                    >
                      <Italic size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => execCmd("underline")}
                      className={toolbarBtnClass}
                      title="Gạch chân"
                    >
                      <Underline size={15} />
                    </button>
                    <div className="mx-1 h-4 w-px bg-slate-300" />
                    <button
                      type="button"
                      onClick={() => execCmd("insertUnorderedList")}
                      className={toolbarBtnClass}
                      title="Danh sách dấu chấm"
                    >
                      <List size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => execCmd("insertOrderedList")}
                      className={toolbarBtnClass}
                      title="Danh sách đánh số"
                    >
                      <ListOrdered size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => execCmd("formatBlock", "<blockquote>")}
                      className={toolbarBtnClass}
                      title="Trích dẫn"
                    >
                      <Quote size={15} />
                    </button>
                    <div className="mx-1 h-4 w-px bg-slate-300" />
                    <button
                      type="button"
                      onClick={handleInsertLink}
                      className={toolbarBtnClass}
                      title="Chèn liên kết"
                    >
                      <Link2 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => inlineImageInputRef.current?.click()}
                      disabled={uploadingInline}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-indigo-50 px-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                      title="Tải ảnh lên và chèn vào bài viết"
                    >
                      {uploadingInline ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <ImagePlus size={14} />
                      )}
                      Chèn ảnh
                    </button>
                    <button
                      type="button"
                      onClick={() => execCmd("removeFormat")}
                      className={`${toolbarBtnClass} ml-auto`}
                      title="Xóa định dạng"
                    >
                      <RemoveFormatting size={15} />
                    </button>
                  </div>

                  {/* Editable Area */}
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={syncEditorContent}
                    className="min-h-[240px] bg-white p-4 text-sm leading-relaxed text-slate-800 focus:outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                  />
                </div>
              ) : (
                <div className="min-h-[240px] rounded-xl border border-solid border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800">
                  {form.contentHtml ? (
                    <div
                      className="[&_blockquote]:border-l-4 [&_blockquote]:border-indigo-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{ __html: form.contentHtml }}
                    />
                  ) : (
                    <p className="text-slate-400 italic">Chưa có nội dung chi tiết...</p>
                  )}
                </div>
              )}
            </div>

            {/* Structured Change Items */}
            <div className="mt-5 border-t border-solid border-slate-100 pt-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-600">
                  Danh sách các thay đổi theo phân loại (hiển thị bộ lọc trên trang Lịch sử cập nhật)
                </label>
                <button
                  type="button"
                  onClick={handleAddChangeItem}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-solid border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Plus size={13} /> Thêm mục
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {form.changes.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <select
                      value={item.type}
                      onChange={(e) => handleUpdateChangeItem(idx, "type", e.target.value)}
                      className="rounded-xl border border-solid border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none sm:w-40"
                    >
                      {ITEM_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => handleUpdateChangeItem(idx, "text", e.target.value)}
                      placeholder="Mô tả thay đổi..."
                      className="flex-1 rounded-xl border border-solid border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveChangeItem(idx)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center self-end rounded-lg border-0 bg-transparent text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 sm:self-center"
                      title="Xóa mục"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangelogDashboard;
