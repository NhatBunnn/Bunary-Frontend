import React, { useState } from "react";
import { QUALITY_CHECKS } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function QualityChecksView() {
  const [checks, setChecks] = useState(QUALITY_CHECKS);

  const toggleCheck = (id) => {
    setChecks((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  return (
    <div>
      <PageHeader
        icon="nodes"
        title="Quality Checks"
        subtitle="Automated evaluators and guardrails attached to production pipelines."
      />

      <div className="mt-6 border border-[var(--line)] border-r-0 rounded-l-[10px] bg-[var(--bg)] overflow-x-auto crestline-no-scrollbar">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 pl-5 bg-[var(--side)] rounded-tl-[9px]">
                Evaluator
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Type
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Target
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Pass Rate
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Last Evaluated
              </th>
              <th className="text-right text-[13px] font-medium text-[var(--ink-3)] py-3 pr-5 bg-[var(--side)]">
                Active
              </th>
            </tr>
          </thead>
          <tbody>
            {checks.map((chk) => (
              <tr
                key={chk.id}
                className="transition-colors hover:bg-[var(--accent-tint-2)]"
              >
                <td className="py-[15px] pl-5 border-t border-[var(--line-soft)] font-medium text-[var(--ink)]">
                  {chk.name}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)]">
                  <span className="inline-flex items-center h-[26px] px-2.5 border border-[var(--line)] rounded-[var(--r-sm)] text-[12.5px] text-[var(--ink-2)] bg-[var(--bg)]">
                    {chk.kind}
                  </span>
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-2)]">
                  {chk.target}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] crestline-tabular">
                  <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[var(--ok-tint)] text-[var(--ok)] text-[12.5px]">
                    {chk.passRate}
                  </span>
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-3)]">
                  {chk.lastRun}
                </td>
                <td className="py-[15px] pr-5 border-t border-[var(--line-soft)] text-right">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={chk.enabled}
                    onClick={() => toggleCheck(chk.id)}
                    className={`inline-flex items-center w-9 h-5 rounded-full p-0.5 transition-colors ${
                      chk.enabled ? "bg-[var(--accent)]" : "bg-[var(--ink-4)]"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        chk.enabled ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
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
