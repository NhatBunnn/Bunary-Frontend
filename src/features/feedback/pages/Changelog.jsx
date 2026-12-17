import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bug, History, Loader2, PenSquare, Rocket, Wrench } from "lucide-react";
import axiosClient from "@/api/axiosClient";
import { useToken } from "@/context/AuthProvider/TokenContext";
import { useUser } from "@/context/UserProvider/UserProvider";

const CHANGE_TYPE_META = {
  ALL: { label: "Tất cả" },
  FEATURE: {
    label: "Tính năng mới",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: Rocket,
  },
  IMPROVEMENT: {
    label: "Cải thiện",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    icon: Wrench,
  },
  FIX: {
    label: "Sửa lỗi",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    icon: Bug,
  },
};

function formatReleaseDate(dateStr) {
  if (!dateStr) return "";
  const parts = String(dateStr).split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

function Changelog() {
  const { user } = useUser();
  const { getRoles } = useToken();

  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }
      try {
        const roles = await getRoles();
        if (active) {
          setIsAdmin(Array.isArray(roles) && roles.includes("ADMIN"));
        }
      } catch {
        if (active) setIsAdmin(false);
      }
    };
    checkAdmin();
    return () => {
      active = false;
    };
  }, [user, getRoles]);

  useEffect(() => {
    let active = true;
    const fetchChangelogs = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axiosClient.get("/api/v1/changelogs");
        const list = res?.data?.data;
        if (active) {
          setReleases(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || "Không thể tải lịch sử cập nhật.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchChangelogs();
    return () => {
      active = false;
    };
  }, []);

  const filteredReleases = useMemo(() => {
    if (typeFilter === "ALL") return releases;
    return releases
      .map((release) => ({
        ...release,
        changes: (release.changes || []).filter((ch) => ch.type === typeFilter),
      }))
      .filter((release) => release.changes.length > 0);
  }, [releases, typeFilter]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <History size={22} />
          </div>
          <div>
            <h1 className="m-0 text-xl font-bold text-slate-900 sm:text-2xl">
              Lịch sử cập nhật
            </h1>
            <p className="mt-1 mb-0 text-sm text-slate-500">
              Theo dõi các tính năng mới, cải tiến hiệu năng và bản vá lỗi mới nhất của Bunary.
            </p>
          </div>
        </div>

        {isAdmin && (
          <Link
            to="/admin/changelog"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white no-underline shadow-sm transition hover:bg-indigo-700"
          >
            <PenSquare size={15} />
            Soạn & Quản lý (Admin)
          </Link>
        )}
      </div>

      {/* Filter Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {Object.entries(CHANGE_TYPE_META).map(([key, meta]) => {
          const active = typeFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTypeFilter(key)}
              className={`cursor-pointer rounded-full border border-solid px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* States */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-14 text-slate-500 shadow-sm">
          <Loader2 size={26} className="mb-2 animate-spin text-indigo-600" />
          <span className="text-sm">Đang tải lịch sử cập nhật...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredReleases.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Chưa có bản cập nhật nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        /* Timeline */
        <div className="relative flex flex-col gap-6 pl-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-slate-200 sm:pl-7 sm:before:left-[9px]">
          {filteredReleases.map((release) => (
            <div key={release.id} className="relative">
              {/* Timeline dot */}
              <span
                className={`absolute top-6 -left-5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm sm:-left-7 sm:h-4 sm:w-4 ${
                  release.isLatest ? "bg-indigo-600 ring-4 ring-indigo-100" : "bg-slate-400"
                }`}
              />

              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                {release.coverImageUrl && (
                  <div className="border-b border-slate-100 bg-slate-50">
                    <img
                      src={release.coverImageUrl}
                      alt={release.title}
                      className="max-h-72 w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="p-5 sm:p-6">
                  <div className="mb-2 flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                      {release.version}
                    </span>
                    {release.isLatest && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        Mới nhất
                      </span>
                    )}
                    <span className="text-xs font-medium text-slate-400">
                      Phát hành {formatReleaseDate(release.releaseDate)}
                    </span>
                  </div>

                  <h2 className="m-0 text-lg font-bold text-slate-900">
                    {release.title}
                  </h2>
                  {release.summary && (
                    <p className="mt-1.5 mb-3 text-sm leading-relaxed text-slate-600">
                      {release.summary}
                    </p>
                  )}

                  {release.contentHtml && (
                    <div
                      className="mt-3 mb-4 rounded-xl bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-slate-900 [&_img]:my-3 [&_img]:max-w-full [&_img]:rounded-xl [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{ __html: release.contentHtml }}
                    />
                  )}

                  {Array.isArray(release.changes) && release.changes.length > 0 && (
                    <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4">
                      {release.changes.map((change, idx) => {
                        const meta = CHANGE_TYPE_META[change.type] || CHANGE_TYPE_META.FEATURE;
                        const Icon = meta.icon;
                        return (
                          <div
                            key={`${release.id}-ch-${idx}`}
                            className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3"
                          >
                            <span
                              className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              <Icon size={12} />
                              {meta.label}
                            </span>
                            <p className="m-0 text-sm text-slate-700">{change.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Changelog;
