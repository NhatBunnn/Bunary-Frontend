import { useMemo, useState } from "react";
import {
  ChevronUp,
  Lightbulb,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  FEATURE_CATEGORIES,
  FEATURE_STATUS_META,
  INITIAL_FEATURE_REQUESTS,
} from "../data/mockFeedbackData";
import { useNotification } from "@/context/NotificationProvider";

function FeatureRequests() {
  const { showNotification } = useNotification();
  const [requests, setRequests] = useState(INITIAL_FEATURE_REQUESTS);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [sortBy, setSortBy] = useState("TOP");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Học tập");
  const [newDescription, setNewDescription] = useState("");

  const handleToggleVote = (id) => {
    setRequests((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVoted = !item.voted;
        return {
          ...item,
          voted: nextVoted,
          votes: nextVoted ? item.votes + 1 : item.votes - 1,
        };
      })
    );
  };

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    const description = newDescription.trim();
    if (!title || !description) {
      showNotification?.("Vui lòng nhập đầy đủ tiêu đề và mô tả tính năng.", "warning");
      return;
    }

    const created = {
      id: `fr-${Date.now()}`,
      title,
      description,
      category: newCategory,
      status: "UNDER_REVIEW",
      votes: 1,
      voted: true,
      commentsCount: 0,
      author: "Bạn",
      createdAt: "Vừa xong",
    };

    setRequests((prev) => [created, ...prev]);
    setNewTitle("");
    setNewDescription("");
    setNewCategory("Học tập");
    setIsModalOpen(false);
    showNotification?.("Đã gửi đề xuất tính năng (dữ liệu mẫu)!", "success");
  };

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests
      .filter((item) => {
        if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
        if (categoryFilter !== "Tất cả" && item.category !== categoryFilter) {
          return false;
        }
        if (
          q &&
          !item.title.toLowerCase().includes(q) &&
          !item.description.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "TOP") return b.votes - a.votes;
        return 0;
      });
  }, [requests, statusFilter, categoryFilter, search, sortBy]);

  const counts = useMemo(() => {
    return {
      ALL: requests.length,
      UNDER_REVIEW: requests.filter((r) => r.status === "UNDER_REVIEW").length,
      IN_PROGRESS: requests.filter((r) => r.status === "IN_PROGRESS").length,
      COMPLETED: requests.filter((r) => r.status === "COMPLETED").length,
    };
  }, [requests]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Lightbulb size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="m-0 text-xl font-bold text-slate-900 sm:text-2xl">
                Yêu cầu tính năng
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-600">
                <Sparkles size={12} /> Mockup
              </span>
            </div>
            <p className="mt-1 mb-0 text-sm text-slate-500">
              Đề xuất ý tưởng mới hoặc bình chọn cho những tính năng bạn muốn thấy trên Bunary.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Đề xuất tính năng
        </button>
      </div>

      {/* Filters & Search */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(FEATURE_STATUS_META).map(([key, meta]) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {meta.label} ({counts[key]})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm yêu cầu tính năng..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400"
            >
              {FEATURE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "Tất cả" ? "Danh mục: Tất cả" : cat}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400"
            >
              <option value="TOP">Nhiều bình chọn nhất</option>
              <option value="NEWEST">Mới nhất</option>
            </select>
          </div>
        </div>
      </div>

      {/* Request List */}
      <div className="flex flex-col gap-3">
        {filteredRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="m-0 text-sm font-medium text-slate-600">
              Không tìm thấy yêu cầu tính năng nào phù hợp.
            </p>
          </div>
        ) : (
          filteredRequests.map((item) => {
            const statusMeta = FEATURE_STATUS_META[item.status];
            return (
              <div
                key={item.id}
                className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md sm:p-5"
              >
                {/* Upvote */}
                <button
                  type="button"
                  onClick={() => handleToggleVote(item.id)}
                  className={`flex h-16 w-14 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border transition ${
                    item.voted
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-slate-50/80 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/40"
                  }`}
                >
                  <ChevronUp size={18} strokeWidth={2.4} />
                  <span className="text-sm font-bold">{item.votes}</span>
                </button>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.bgClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                      {statusMeta.label}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {item.category}
                    </span>
                  </div>

                  <h3 className="m-0 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 mb-3 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      Đăng bởi <strong className="font-medium text-slate-600">{item.author}</strong> • {item.createdAt}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <MessageSquare size={14} />
                      {item.commentsCount} bình luận
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Request Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="m-0 text-lg font-bold text-slate-900">
                Đề xuất tính năng mới
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer rounded-lg border-0 bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Tiêu đề tính năng
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ví dụ: Thêm widget nhắc học từ vựng trên màn hình chính"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Danh mục
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  {FEATURE_CATEGORIES.filter((c) => c !== "Tất cả").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Mô tả chi tiết
                </label>
                <textarea
                  rows={4}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Tính năng này giúp ích gì cho việc học của bạn?"
                  className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl border-0 bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Gửi đề xuất
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FeatureRequests;
