import React from "react";
import { BANNER_DATA } from "../data/homeData";
import { BulbIcon, CloseIcon } from "./Icons";

export default function AnnouncementBanner({ onDismiss, onExplore }) {
  return (
    <div className="mt-6 mr-6 bg-[var(--accent-tint-2)] rounded-[var(--r-md)] px-[14px] py-[13px] flex items-center gap-2.5 text-[14px] text-[var(--ink-2)] max-[760px]:mr-4">
      <BulbIcon className="w-[17px] h-[17px] shrink-0 text-[var(--accent)]" />
      <span className="flex-1 min-w-0">
        <b className="text-[var(--ink)] font-semibold">{BANNER_DATA.badge}</b>
        <span className="mx-1.5">&nbsp;</span>
        {BANNER_DATA.message}{" "}
        <button
          type="button"
          onClick={onExplore}
          className="text-[var(--ink)] border-b border-[var(--ink-4)] pb-[1px] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors duration-200 crestline-ease"
        >
          {BANNER_DATA.ctaLabel}
        </button>
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="w-6 h-6 rounded-[var(--r-sm)] shrink-0 flex items-center justify-center text-[var(--ink-3)] hover:bg-[var(--accent-tint)] hover:text-[var(--ink)] transition-colors duration-200 crestline-ease focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
