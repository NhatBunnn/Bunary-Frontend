import { useMemo, useState } from "react";
import { Bug, History, Rocket, Sparkles, Wrench } from "lucide-react";
import { CHANGELOG_RELEASES } from "../data/mockFeedbackData";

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

function Changelog() {
  const [typeFilter, setTypeFilter] = useState("ALL");

  const filteredReleases = useMemo(() => {
    if (typeFilter === "ALL") return CHANGELOG_RELEASES;
    return CHANGELOG_RELEASES.map((release) => ({
      ...release,
      changes: release.changes.filter((ch) => ch.type === typeFilter),
    })).filter((release) => release.changes.length > 0);
  }, [typeFilter]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <History size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="m-0 text-xl font-bold text-slate-900 sm:text-2xl">
                Lịch sử cập nhật
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-600">
                <Sparkles size={12} /> Mockup
              </span>
            </div>
            <p className="mt-1 mb-0 text-sm text-slate-500">
              Theo dõi các tính năng mới, cải tiến hiệu năng và bản vá lỗi mới nhất của Bunary.
            </p>
          </div>
        </div>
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
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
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

      {/* Timeline */}
      <div className="relative flex flex-col gap-6 pl-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-slate-200 sm:pl-7 sm:before:left-[9px]">
        {filteredReleases.map((release) => (
          <div key={release.id} className="relative">
            {/* Timeline dot */}
            <span
              className={`absolute top-6 -left-5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm sm:-left-7 sm:h-4 sm:w-4 ${
                release.isLatest ? "bg-indigo-600 ring-4 ring-indigo-100" : "bg-slate-400"
              }`}
            />

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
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
                  Phát hành {release.date}
                </span>
              </div>

              <h2 className="m-0 text-lg font-bold text-slate-900">
                {release.title}
              </h2>
              <p className="mt-1.5 mb-4 text-sm leading-relaxed text-slate-600">
                {release.summary}
              </p>

              <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4">
                {release.changes.map((change, idx) => {
                  const meta = CHANGE_TYPE_META[change.type];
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
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Changelog;
