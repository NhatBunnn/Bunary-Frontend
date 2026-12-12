import React, { useState } from "react";
import { BRAND_DATA } from "../data/homeData";
import { CloseIcon, SparkleStarIcon } from "./Icons";

export default function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);

  const handleAsk = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setReply(`Preview assistant: "${prompt.trim()}" — ready to wire to your backend.`);
    setPrompt("");
  };

  return (
    <div className="fixed right-[26px] bottom-[26px] z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[320px] rounded-[var(--r-lg)] bg-[var(--bg)] border border-[var(--line)] shadow-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13.5px] font-semibold text-[var(--ink)]">
              Ask {BRAND_DATA.name}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="w-6 h-6 rounded-[var(--r-sm)] flex items-center justify-center text-[var(--ink-3)] hover:bg-[var(--hover)]"
            >
              <CloseIcon />
            </button>
          </div>

          <p className="text-[12.5px] text-[var(--ink-3)] mb-3">
            Ask about recent pipeline latency, benchmark regressions, or setup steps.
          </p>

          {reply && (
            <div className="mb-3 p-2.5 rounded-[var(--r-sm)] bg-[var(--accent-tint-2)] text-[12.5px] text-[var(--ink-2)]">
              {reply}
            </div>
          )}

          <form onSubmit={handleAsk} className="flex gap-1.5">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 h-8 px-2.5 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="h-8 px-3 rounded-[var(--r-sm)] bg-[var(--accent)] text-white text-[12.5px] font-medium hover:bg-[var(--accent-hi)] transition-colors"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Ask ${BRAND_DATA.name}`}
        className="crestline-fab w-14 h-14 rounded-full bg-[#132a30] text-[#6fbdb8] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
      >
        <SparkleStarIcon />
      </button>
    </div>
  );
}
