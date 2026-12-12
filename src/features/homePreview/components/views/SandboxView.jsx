import React, { useState } from "react";
import { TEMPLATES_DATA } from "../../data/pagesData";
import PageHeader from "../PageHeader";
import { ClockIcon } from "../Icons";

export default function SandboxView() {
  const [templateId, setTemplateId] = useState(TEMPLATES_DATA[0].id);
  const [inputText, setInputText] = useState(
    "Customer was billed twice for invoice #8821 within 4 minutes."
  );
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState(null);

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => {
      setOutput({
        verdict: "approve_refund",
        clause: "Clause 7.1 (Duplicate Charges)",
        confidence: "0.96",
        latency: "1.34s",
        tokens: "312 tokens",
        summary: `Evaluated against template "${templateId}": Duplicate authorization confirmed. Eligible for automatic reversal.`,
      });
      setRunning(false);
    }, 450);
  };

  return (
    <div>
      <PageHeader
        icon="playCircle"
        title="Sandbox"
        subtitle="Test templates and inputs interactively before committing to a pipeline."
        actions={
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="h-8 px-4 rounded-[var(--r-sm)] bg-[var(--accent)] text-white text-[13px] font-medium hover:bg-[var(--accent-hi)] transition-colors disabled:opacity-60"
          >
            {running ? "Running..." : "Run Test"}
          </button>
        }
      />

      <div className="mt-6 mr-6 max-[760px]:mr-4 grid grid-cols-2 gap-5 max-[960px]:grid-cols-1">
        {/* Input Pane */}
        <div className="rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-5 flex flex-col gap-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
              Template
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full h-9 px-3 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--side)] text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            >
              {TEMPLATES_DATA.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.lastCommit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
              Input Payload
            </label>
            <textarea
              rows={6}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full p-3 rounded-[var(--r-md)] border border-[var(--line)] bg-[var(--side)] text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Output Pane */}
        <div className="rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-soft)]">
            <span className="text-[14px] font-semibold text-[var(--ink)]">
              Execution Output
            </span>
            {output && (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 h-[22px] px-2 rounded-[5px] bg-[var(--hover)] text-[var(--ink-2)] text-[12px] crestline-tabular">
                  <ClockIcon />
                  {output.latency}
                </span>
                <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[var(--ok-tint)] text-[var(--ok)] text-[12px] crestline-tabular">
                  {output.tokens}
                </span>
              </div>
            )}
          </div>

          {!output ? (
            <div className="flex-1 flex items-center justify-center py-14 text-[13.5px] text-[var(--ink-3)]">
              Click &ldquo;Run Test&rdquo; to inspect structured output and latency.
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              <div className="p-3.5 rounded-[var(--r-md)] bg-[var(--accent-tint-2)] text-[13.5px] text-[var(--ink)]">
                {output.summary}
              </div>
              <pre
                className="m-0 p-3.5 rounded-[var(--r-md)] bg-[var(--side)] border border-[var(--line-soft)] text-[12.5px] text-[var(--ink-2)] overflow-x-auto"
                style={{ fontFamily: "var(--mono)" }}
              >
                {JSON.stringify(
                  {
                    verdict: output.verdict,
                    clause: output.clause,
                    confidence: Number(output.confidence),
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
