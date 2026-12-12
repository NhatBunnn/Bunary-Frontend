import React, { useMemo, useState } from "react";
import { PIPELINE_RUNS } from "../../data/pagesData";
import PageHeader from "../PageHeader";
import { ClockIcon, CloseIcon } from "../Icons";

export default function PipelinesView() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedRun, setSelectedRun] = useState(null);

  const filtered = useMemo(() => {
    return PIPELINE_RUNS.filter((r) => {
      const matchesStatus = statusFilter === "All" || r.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [statusFilter, query]);

  return (
    <div>
      <PageHeader
        icon="branch"
        title="Pipelines"
        subtitle="Inspect live execution traces, latency percentiles, and span breakdowns."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter pipelines..."
              className="h-8 px-3 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] outline-none focus:border-[var(--accent)] w-48"
            />
            {["All", "Healthy", "Degraded"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`h-8 px-3 rounded-[var(--r-sm)] text-[13px] border transition-colors ${
                  statusFilter === status
                    ? "bg-[var(--accent-tint)] border-[var(--accent-line)] text-[var(--accent-hi)] font-medium"
                    : "bg-[var(--bg)] border-[var(--line)] text-[var(--ink-2)] hover:bg-[var(--hover)]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        }
      />

      <div className="mt-6 border border-[var(--line)] border-r-0 rounded-l-[10px] bg-[var(--bg)] overflow-x-auto crestline-no-scrollbar">
        <table className="w-full min-w-[980px] border-collapse">
          <thead>
            <tr>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 pl-5 bg-[var(--side)] rounded-tl-[9px]">
                Pipeline
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Status
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Recent Run
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Runs
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Error Rate
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                P50 / P99
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 pr-5 bg-[var(--side)]">
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-10 px-5 text-center text-[13.5px] text-[var(--ink-3)] border-t border-[var(--line-soft)]"
                >
                  No pipelines match your current filter.
                </td>
              </tr>
            ) : (
              filtered.map((run) => (
                <tr
                  key={run.id}
                  onClick={() => setSelectedRun(run)}
                  className="cursor-pointer transition-colors hover:bg-[var(--accent-tint-2)]"
                >
                  <td className="py-[15px] pl-5 border-t border-[var(--line-soft)] font-medium text-[var(--ink)]">
                    {run.name}
                  </td>
                  <td className="py-[15px] border-t border-[var(--line-soft)]">
                    <span
                      className={`inline-flex items-center h-[22px] px-2 rounded-[5px] text-[12.5px] ${
                        run.status === "Healthy"
                          ? "bg-[var(--ok-tint)] text-[var(--ok)]"
                          : "bg-[#fdf3e7] text-[#9a5b13]"
                      }`}
                    >
                      {run.status}
                    </span>
                  </td>
                  <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-3)]">
                    {run.recentRun}
                  </td>
                  <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                    <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[var(--hover)] text-[var(--ink-2)] text-[12.5px]">
                      {run.runCount}
                    </span>
                  </td>
                  <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                    <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[var(--ok-tint)] text-[var(--ok)] text-[12.5px]">
                      {run.errorRate}
                    </span>
                  </td>
                  <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                    <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded-[5px] bg-[var(--hover)] text-[var(--ink-2)] text-[12.5px] mr-1.5">
                      <ClockIcon />
                      {run.p50}
                    </span>
                    <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded-[5px] bg-[var(--hover)] text-[var(--ink-2)] text-[12.5px]">
                      {run.p99}
                    </span>
                  </td>
                  <td className="py-[15px] pr-5 border-t border-[var(--line-soft)] text-[var(--ink-3)]">
                    {run.description}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Slide-over Span Inspector */}
      {selectedRun && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[rgba(16,22,23,0.22)]"
          onClick={() => setSelectedRun(null)}
        >
          <div
            className="w-full max-w-[440px] h-full bg-[var(--bg)] border-l border-[var(--line)] p-6 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--line-soft)]">
              <div>
                <div className="text-[12px] uppercase tracking-[0.06em] text-[var(--ink-3)]">
                  Trace Inspector · {selectedRun.id}
                </div>
                <h2 className="mt-1 mb-0 text-[18px] font-semibold text-[var(--ink)]">
                  {selectedRun.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRun(null)}
                className="w-7 h-7 rounded-[var(--r-sm)] flex items-center justify-center text-[var(--ink-3)] hover:bg-[var(--hover)]"
              >
                <CloseIcon />
              </button>
            </div>

            <p className="mt-4 text-[13.5px] text-[var(--ink-2)]">
              {selectedRun.description}
            </p>

            <div className="mt-5">
              <div className="text-[12.5px] font-semibold text-[var(--ink)] mb-2.5">
                Execution Spans
              </div>
              <div className="flex flex-col gap-2">
                {selectedRun.spans.map((span) => (
                  <div
                    key={span.name}
                    className="flex items-center justify-between px-3 py-2.5 rounded-[var(--r-md)] border border-[var(--line)] bg-[var(--side)]"
                  >
                    <span
                      className="text-[13px] text-[var(--ink)]"
                      style={{ fontFamily: "var(--mono)" }}
                    >
                      {span.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[12.5px] text-[var(--ink-2)] crestline-tabular">
                        {span.duration}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          span.status === "ok" ? "bg-[var(--ok)]" : "bg-[#c97a16]"
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
