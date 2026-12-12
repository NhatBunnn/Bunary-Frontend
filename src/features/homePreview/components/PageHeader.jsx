import React from "react";
import { NavIcon } from "./Icons";

export default function PageHeader({ icon, title, subtitle, actions }) {
  return (
    <div className="mt-6 mr-6 max-[760px]:mr-4 flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[var(--line)]">
      <div>
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--ink-3)] uppercase tracking-[0.06em]">
          <NavIcon name={icon} className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Workspace Module</span>
        </div>
        <h1 className="mt-1.5 mb-0 text-[28px] leading-[1.15] tracking-[-0.025em] font-semibold text-[var(--ink)]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 mb-0 text-[13.5px] text-[var(--ink-3)]">{subtitle}</p>
        )}
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
