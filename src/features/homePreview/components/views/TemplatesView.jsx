import React, { useState } from "react";
import { TEMPLATES_DATA } from "../../data/pagesData";
import PageHeader from "../PageHeader";
import { LockIcon } from "../Icons";

export default function TemplatesView() {
  const [templates, setTemplates] = useState(TEMPLATES_DATA);
  const [selectedId, setSelectedId] = useState(TEMPLATES_DATA[0].id);
  const [savedNotice, setSavedNotice] = useState(false);

  const selected = templates.find((t) => t.id === selectedId) || templates[0];

  const updateField = (field, value) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === selected.id ? { ...t, [field]: value } : t))
    );
  };

  const handleSaveCommit = () => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === selected.id
          ? {
              ...t,
              commits: t.commits + 1,
              lastCommit: Math.random().toString(16).slice(2, 10),
            }
          : t
      )
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div>
      <PageHeader
        icon="plusCircle"
        title="Templates"
        subtitle="Version-controlled prompt schemas and structured output contracts."
        actions={
          <button
            type="button"
            onClick={handleSaveCommit}
            className="h-8 px-3.5 rounded-[var(--r-sm)] bg-[var(--accent)] text-white text-[13px] font-medium hover:bg-[var(--accent-hi)] transition-colors"
          >
            {savedNotice ? "Committed!" : "Commit Revision"}
          </button>
        }
      />

      <div className="mt-6 mr-6 max-[760px]:mr-4 grid grid-cols-12 gap-5 max-[960px]:grid-cols-1">
        {/* Left List */}
        <div className="col-span-4 max-[960px]:col-span-1 flex flex-col gap-2">
          {templates.map((tpl) => {
            const active = tpl.id === selected.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={`p-3.5 rounded-[var(--r-md)] border text-left transition-colors ${
                  active
                    ? "bg-[var(--accent-tint-2)] border-[var(--accent-line)]"
                    : "bg-[var(--bg)] border-[var(--line)] hover:bg-[var(--hover)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-medium text-[var(--ink)] truncate">
                    {tpl.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-3)]">
                    <LockIcon className="w-3 h-3" />
                    {tpl.visibility}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[12px] text-[var(--ink-3)]">
                  <span>{tpl.type}</span>
                  <span style={{ fontFamily: "var(--mono)" }}>{tpl.lastCommit}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Editor */}
        <div className="col-span-8 max-[960px]:col-span-1 rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line-soft)]">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold text-[var(--ink)]">
                {selected.name}
              </span>
              <span className="text-[12px] text-[var(--ink-3)] crestline-tabular">
                ({selected.commits} commits)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {selected.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center h-6 px-2.5 border border-[var(--line)] rounded-[var(--r-sm)] text-[12px] text-[var(--ink-2)] bg-[var(--side)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
              System Instructions
            </label>
            <textarea
              rows={4}
              value={selected.systemPrompt}
              onChange={(e) => updateField("systemPrompt", e.target.value)}
              className="w-full p-3 rounded-[var(--r-md)] border border-[var(--line)] bg-[var(--side)] text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
              User Template
            </label>
            <textarea
              rows={3}
              value={selected.userPrompt}
              onChange={(e) => updateField("userPrompt", e.target.value)}
              className="w-full p-3 rounded-[var(--r-md)] border border-[var(--line)] bg-[var(--side)] text-[13px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              style={{ fontFamily: "var(--mono)" }}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-[var(--ink-3)]">Variables:</span>
            {selected.variables.map((v) => (
              <span
                key={v}
                className="px-2 py-0.5 rounded-[4px] bg-[var(--accent-tint-2)] text-[var(--accent-hi)] text-[12px]"
                style={{ fontFamily: "var(--mono)" }}
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
