import React, { useEffect, useMemo, useRef, useState } from "react";
import { CloseIcon, NavIcon } from "./Icons";

export default function CommandPaletteModal({ open, onClose, items, onSelect }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-[rgba(16,22,23,0.28)] backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
    >
      <div
        className="w-full max-w-[520px] rounded-[var(--r-lg)] bg-[var(--bg)] border border-[var(--line)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--line-soft)]">
          <NavIcon name="search" className="w-4 h-4 text-[var(--ink-3)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pipelines, collections, templates, or queues..."
            className="flex-1 bg-transparent border-0 outline-none text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-4)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-6 h-6 rounded-[var(--r-sm)] flex items-center justify-center text-[var(--ink-3)] hover:bg-[var(--hover)]"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="max-h-[300px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 px-4 text-center text-[13.5px] text-[var(--ink-3)]">
              No matching resources for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--r-sm)] text-left text-[13.5px] text-[var(--ink)] hover:bg-[var(--accent-tint-2)] transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <NavIcon name={item.icon} className="w-4 h-4 text-[var(--ink-3)] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-[12px] text-[var(--ink-4)] ml-3 shrink-0">
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
