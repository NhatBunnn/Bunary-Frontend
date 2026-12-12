import React, { useState } from "react";
import { RELEASES_DATA } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function ReleasesView() {
  const [releases, setReleases] = useState(RELEASES_DATA);

  const toggleStatus = (id) => {
    setReleases((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "Active" ? "Rolled back" : "Active" }
          : r
      )
    );
  };

  return (
    <div>
      <PageHeader
        icon="rocket"
        title="Releases"
        subtitle="Manage production and staging deployments across your workspace."
      />

      <div className="mt-6 border border-[var(--line)] border-r-0 rounded-l-[10px] bg-[var(--bg)] overflow-x-auto crestline-no-scrollbar">
        <table className="w-full min-w-[920px] border-collapse">
          <thead>
            <tr>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 pl-5 bg-[var(--side)] rounded-tl-[9px]">
                Version
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Pipeline
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Environment
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Status
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Commit
              </th>
              <th className="text-left text-[13px] font-medium text-[var(--ink-3)] py-3 bg-[var(--side)]">
                Deployed
              </th>
              <th className="text-right text-[13px] font-medium text-[var(--ink-3)] py-3 pr-5 bg-[var(--side)]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {releases.map((rel) => (
              <tr
                key={rel.id}
                className="transition-colors hover:bg-[var(--accent-tint-2)]"
              >
                <td className="py-[15px] pl-5 border-t border-[var(--line-soft)] font-semibold text-[var(--ink)] crestline-tabular">
                  {rel.version}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink)]">
                  {rel.pipeline}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)]">
                  <span className="inline-flex items-center h-6 px-2.5 border border-[var(--line)] rounded-[var(--r-sm)] text-[12.5px] text-[var(--ink-2)] bg-[var(--bg)]">
                    {rel.environment}
                  </span>
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)]">
                  <span
                    className={`inline-flex items-center h-[22px] px-2 rounded-[5px] text-[12.5px] ${
                      rel.status === "Active"
                        ? "bg-[var(--ok-tint)] text-[var(--ok)]"
                        : "bg-[var(--hover)] text-[var(--ink-3)]"
                    }`}
                  >
                    {rel.status}
                  </span>
                </td>
                <td
                  className="py-[15px] border-t border-[var(--line-soft)] text-[13px] text-[var(--ink-2)]"
                  style={{ fontFamily: "var(--mono)" }}
                >
                  {rel.commit}
                </td>
                <td className="py-[15px] border-t border-[var(--line-soft)] text-[var(--ink-3)]">
                  {rel.deployedAt}
                </td>
                <td className="py-[15px] pr-5 border-t border-[var(--line-soft)] text-right">
                  <button
                    type="button"
                    onClick={() => toggleStatus(rel.id)}
                    className="h-7 px-3 rounded-[var(--r-sm)] border border-[var(--line)] text-[12.5px] text-[var(--ink-2)] hover:bg-[var(--hover)]"
                  >
                    {rel.status === "Active" ? "Rollback" : "Promote"}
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
