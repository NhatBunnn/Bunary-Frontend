import React, { useState } from "react";
import { REVIEW_QUEUE_ITEMS } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function ReviewQueuesView() {
  const [items, setItems] = useState(REVIEW_QUEUE_ITEMS);
  const pendingItems = items.filter((i) => i.status === "pending");

  const handleDecision = (id, status) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  return (
    <div>
      <PageHeader
        icon="pencil"
        title="Review Queues"
        subtitle="Human sign-off for low-confidence responses and weekly calibration."
        actions={
          <span className="inline-flex items-center h-7 px-3 rounded-[var(--r-sm)] bg-[var(--accent-tint-2)] text-[var(--accent-hi)] text-[12.5px] font-medium crestline-tabular">
            {pendingItems.length} pending
          </span>
        }
      />

      <div className="mt-6 mr-6 max-[760px]:mr-4 flex flex-col gap-3">
        {pendingItems.length === 0 ? (
          <div className="rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] py-12 px-6 text-center">
            <div className="text-[15px] font-medium text-[var(--ink)]">
              All caught up
            </div>
            <p className="mt-1 mb-4 text-[13.5px] text-[var(--ink-3)]">
              No pending items remain in your review queues.
            </p>
            <button
              type="button"
              onClick={() => setItems(REVIEW_QUEUE_ITEMS)}
              className="h-8 px-3.5 rounded-[var(--r-sm)] border border-[var(--line)] text-[13px] text-[var(--ink-2)] hover:bg-[var(--hover)]"
            >
              Reset sample queue
            </button>
          </div>
        ) : (
          pendingItems.map((item) => (
            <div
              key={item.id}
              className="rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-5 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center h-6 px-2 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--side)] text-[12px] text-[var(--ink-2)]">
                    {item.queue}
                  </span>
                  <span className="text-[15px] font-semibold text-[var(--ink)]">
                    {item.subject}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[12.5px] text-[var(--ink-3)] crestline-tabular">
                  <span>Confidence {item.confidence}</span>
                  <span>·</span>
                  <span>{item.submittedAt}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-[var(--r-md)] bg-[var(--side)] border border-[var(--line-soft)] text-[13.5px] text-[var(--ink-2)]">
                {item.draftReply}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision(item.id, "flagged")}
                  className="h-8 px-3 rounded-[var(--r-sm)] border border-[var(--line)] text-[13px] text-[var(--ink-2)] hover:bg-[var(--hover)]"
                >
                  Flag for Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision(item.id, "approved")}
                  className="h-8 px-3.5 rounded-[var(--r-sm)] bg-[var(--accent)] text-white text-[13px] font-medium hover:bg-[var(--accent-hi)] transition-colors"
                >
                  Approve &amp; Send
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
