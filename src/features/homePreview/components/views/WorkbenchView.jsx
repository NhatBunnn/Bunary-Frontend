import React, { useState } from "react";
import { WORKBENCH_NODES } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function WorkbenchView() {
  const [selectedId, setSelectedId] = useState(WORKBENCH_NODES[0].id);
  const selected = WORKBENCH_NODES.find((n) => n.id === selectedId) || WORKBENCH_NODES[0];

  return (
    <div>
      <PageHeader
        icon="flow"
        title="Workbench"
        subtitle="Visual orchestration graph for multi-step routing and guardrails."
      />

      <div className="mt-6 mr-6 max-[760px]:mr-4 grid grid-cols-12 gap-5 max-[1080px]:grid-cols-1">
        {/* Flow Canvas */}
        <div className="col-span-8 max-[1080px]:col-span-1 rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--side)] p-6 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-[680px]">
            {WORKBENCH_NODES.map((node, idx) => {
              const isSelected = node.id === selected.id;
              return (
                <React.Fragment key={node.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    className={`flex-1 min-w-[155px] p-4 rounded-[var(--r-md)] border text-left transition-all ${
                      isSelected
                        ? "bg-[var(--bg)] border-[var(--accent)] shadow-sm"
                        : "bg-[var(--bg)] border-[var(--line)] hover:border-[var(--accent-line)]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11.5px] text-[var(--ink-3)]">
                      <span className="uppercase tracking-[0.05em]">{node.kind}</span>
                      <span className="crestline-tabular">{node.latency}</span>
                    </div>
                    <div className="mt-2 text-[14px] font-semibold text-[var(--ink)]">
                      {node.title}
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--ink-3)] line-clamp-2">
                      {node.summary}
                    </div>
                  </button>

                  {idx < WORKBENCH_NODES.length - 1 && (
                    <div className="w-6 h-px bg-[var(--accent-line)] shrink-0 relative">
                      <span className="absolute right-0 -top-[3px] w-1.5 h-1.5 border-t border-r border-[var(--accent)] rotate-45" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Node Inspector */}
        <div className="col-span-4 max-[1080px]:col-span-1 rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-5">
          <div className="text-[12px] uppercase tracking-[0.06em] text-[var(--ink-3)]">
            Node Inspector
          </div>
          <h3 className="mt-1 mb-0 text-[16px] font-semibold text-[var(--ink)]">
            {selected.title}
          </h3>
          <p className="mt-1.5 text-[13px] text-[var(--ink-2)]">
            {selected.summary}
          </p>

          <div className="mt-4 pt-4 border-t border-[var(--line-soft)] flex flex-col gap-2.5">
            {Object.entries(selected.config).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between text-[13px]">
                <span className="text-[var(--ink-3)]">{k}</span>
                <span
                  className="px-2 py-0.5 rounded-[4px] bg-[var(--side)] border border-[var(--line-soft)] text-[var(--ink)]"
                  style={{ fontFamily: "var(--mono)" }}
                >
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
