import React, { useState } from "react";
import { COLLECTIONS_LIST } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function CollectionsView() {
  const [collections, setCollections] = useState(COLLECTIONS_LIST);
  const [runningId, setRunningId] = useState(null);

  const triggerBenchmark = (id) => {
    setRunningId(id);
    setTimeout(() => {
      setCollections((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, benchmarks: c.benchmarks + 1, lastBenchmark: "just now" }
            : c
        )
      );
      setRunningId(null);
    }, 550);
  };

  return (
    <div>
      <PageHeader
        icon="database"
        title="Collections & Benchmarks"
        subtitle="Versioned test sets and regression suites for your workflows."
      />

      <div className="mt-6 border border-[var(--line)] border-r-0 rounded-l-[10px] bg-[var(--bg)] overflow-x-auto crestline-no-scrollbar">
        <table className="w-full min-w-[980px] border-collapse">
          <thead>
            <tr>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 pl-5 bg-[var(--side)] rounded-tl-[9px]">
                Name
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Description
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Pass Rate
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Benchmarks
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Items
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Last Benchmark
              </th>
              <th className="text-right text-[13px] font-medium text-[var(--ink-3)] py-3 pr-5 bg-[var(--side)]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {collections.map((col) => (
              <tr
                key={col.id}
                className="transition-colors hover:bg-[var(--accent-tint-2)]"
              >
                <td className="py-[15px] pl-5 border-t border-[var(--line-soft)] font-medium text-[var(--ink)]">
                  {col.name}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-3)]">
                  {col.description}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                  <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[var(--ok-tint)] text-[var(--ok)] text-[12.5px]">
                    {col.passRate}
                  </span>
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                  {col.benchmarks}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                  {col.items}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-3)]">
                  {col.lastBenchmark}
                </td>
                <td className="py-[15px] pr-5 border-t border-[var(--line-soft)] text-right">
                  <button
                    type="button"
                    disabled={runningId === col.id}
                    onClick={() => triggerBenchmark(col.id)}
                    className="h-7 px-3 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--bg)] text-[12.5px] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors disabled:opacity-50"
                  >
                    {runningId === col.id ? "Running..." : "Run Benchmark"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
