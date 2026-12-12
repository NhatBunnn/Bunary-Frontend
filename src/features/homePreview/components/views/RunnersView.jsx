import React, { useState } from "react";
import { RUNNERS_DATA } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function RunnersView() {
  const [runners, setRunners] = useState(RUNNERS_DATA);

  const cycleRunner = (id) => {
    setRunners((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: r.status === "Online" ? "Idle" : "Online",
              cpu: r.status === "Online" ? 0 : 44,
              activeJobs: r.status === "Online" ? 0 : 9,
            }
          : r
      )
    );
  };

  return (
    <div>
      <PageHeader
        icon="server"
        title="Runners"
        subtitle="Isolated execution sandboxes and regional compute pools."
      />

      <div className="mt-6 border border-[var(--line)] border-r-0 rounded-l-[10px] bg-[var(--bg)] overflow-x-auto crestline-no-scrollbar">
        <table className="w-full min-w-[860px] border-collapse">
          <thead>
            <tr>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 pl-5 bg-[var(--side)] rounded-tl-[9px]">
                Runner
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Region
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                CPU Utilization
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Memory
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Active Jobs
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Status
              </th>
              <th className="text-right text-[13px] font-medium text-[var(--ink-3)] py-3 pr-5 bg-[var(--side)]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {runners.map((runner) => (
              <tr
                key={runner.id}
                className="transition-colors hover:bg-[var(--accent-tint-2)]"
              >
                <td
                  className="py-[15px] pl-5 border-t border-[var(--line-soft)] font-medium text-[var(--ink)]"
                  style={{ fontFamily: "var(--mono)" }}
                >
                  {runner.name}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-2)]">
                  {runner.region}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-24 h-1.5 rounded-full bg-[var(--hover)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] transition-all duration-300"
                        style={{ width: `${runner.cpu}%` }}
                      />
                    </div>
                    <span className="text-[12.5px] text-[var(--ink-2)] crestline-tabular">
                      {runner.cpu}%
                    </span>
                  </div>
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-3)] crestline-tabular">
                  {runner.memory}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                  {runner.activeJobs}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)]">
                  <span
                    className={`inline-flex items-center h-[22px] px-2 rounded-[5px] text-[12.5px] ${
                      runner.status === "Online"
                        ? "bg-[var(--ok-tint)] text-[var(--ok)]"
                        : "bg-[var(--hover)] text-[var(--ink-3)]"
                    }`}
                  >
                    {runner.status}
                  </span>
                </td>
                <td className="py-[15px] pr-5 border-t border-[var(--line-soft)] text-right">
                  <button
                    type="button"
                    onClick={() => cycleRunner(runner.id)}
                    className="h-7 px-3 rounded-[var(--r-sm)] border border-[var(--line)] text-[12.5px] text-[var(--ink-2)] hover:bg-[var(--hover)]"
                  >
                    {runner.status === "Online" ? "Drain" : "Wake"}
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
