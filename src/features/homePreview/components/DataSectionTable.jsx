import React from "react";
import { ClockIcon, HourglassIcon, LockIcon, NavIcon } from "./Icons";

function renderCell(col, row) {
  const value = row[col.key];

  switch (col.type) {
    case "pill":
      return (
        <span className="inline-flex items-center gap-[5px] h-[22px] px-2 rounded-[5px] bg-[var(--hover)] text-[var(--ink-2)] text-[12.5px] crestline-tabular">
          {value}
        </span>
      );
    case "goodPill":
      return (
        <span className="inline-flex items-center gap-[5px] h-[22px] px-2 rounded-[5px] bg-[var(--ok-tint)] text-[var(--ok)] text-[12.5px] crestline-tabular">
          {value}
        </span>
      );
    case "clockPill":
      return (
        <span className="inline-flex items-center gap-[5px] h-[22px] px-2 rounded-[5px] bg-[var(--hover)] text-[var(--ink-2)] text-[12.5px] crestline-tabular">
          <ClockIcon />
          {value}
        </span>
      );
    case "playName":
      return (
        <span className="inline-flex items-center">
          <NavIcon
            name="playCircle"
            className="w-[15px] h-[15px] text-[var(--ink-3)] mr-[9px] shrink-0"
          />
          <span>{value}</span>
        </span>
      );
    case "lock":
      return (
        <span className="inline-flex items-center gap-1.5 text-[var(--ink-2)]">
          <LockIcon className="w-[13px] h-[13px] text-[var(--ink-3)]" />
          <span>{value}</span>
        </span>
      );
    case "chip":
      return (
        <span className="inline-flex items-center h-[26px] px-[10px] border border-[var(--line)] rounded-[var(--r-sm)] text-[13px] text-[var(--ink-2)] bg-[var(--bg)]">
          {value}
        </span>
      );
    case "codeLink":
      return (
        <a
          href={`#commit-${value}`}
          onClick={(e) => e.preventDefault()}
          className="text-[13px] text-[var(--ink-2)] border-b border-[var(--ink-4)] pb-[1px] no-underline hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
          style={{ fontFamily: "var(--mono)" }}
        >
          {value}
        </a>
      );
    case "tags":
      return (
        <span className="inline-flex items-center">
          {Array.isArray(value) &&
            value.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center h-6 px-[9px] border border-[var(--line)] rounded-[var(--r-sm)] text-[12.5px] text-[var(--ink-2)] bg-[var(--bg)] mr-1.5"
              >
                {tag}
              </span>
            ))}
        </span>
      );
    default:
      return value;
  }
}

export default function DataSectionTable({ section, onRowClick }) {
  return (
    <section className="mt-8">
      {/* Section Header */}
      <div className="flex items-center gap-3 text-[15px] font-semibold tracking-[-0.012em] text-[var(--ink)]">
        <NavIcon name={section.icon} className="w-4 h-4 text-[var(--ink-3)]" />
        <span>{section.title}</span>
        {section.rangeLabel && (
          <>
            <span className="w-px h-[15px] bg-[var(--line)]" />
            <span className="inline-flex items-center gap-[7px] text-[14px] font-normal text-[var(--ink-2)]">
              <HourglassIcon className="w-[14px] h-[14px] text-[var(--ink-3)]" />
              {section.rangeLabel}
            </span>
          </>
        )}
      </div>

      {/* Full-bleed-right Table Container */}
      <div className="mt-4 border border-[var(--line)] border-r-0 rounded-l-[10px] rounded-r-none bg-[var(--bg)] overflow-x-auto crestline-no-scrollbar">
        <table className="w-full min-w-[1180px] border-collapse">
          <thead>
            <tr>
              {section.columns.map((col, idx) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={`text-left text-[13px] font-medium text-[var(--ink-3)] tracking-[0.004em] py-3 whitespace-nowrap bg-[var(--side)] ${
                    idx === 0 ? "pl-5 rounded-tl-[9px]" : ""
                  } ${idx === section.columns.length - 1 ? "pr-5" : ""}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {section.rows.length === 0 ? (
              <tr>
                <td
                  colSpan={section.columns.length}
                  className="py-8 px-5 text-center text-[13.5px] text-[var(--ink-3)] border-t border-[var(--line-soft)]"
                >
                  No {section.title.toLowerCase()} recorded for this filter yet.
                </td>
              </tr>
            ) : (
              section.rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(section.id, row)}
                  className="transition-colors duration-200 crestline-ease hover:bg-[var(--accent-tint-2)] cursor-pointer"
                >
                  {section.columns.map((col, idx) => (
                    <td
                      key={col.key}
                      className={`text-[14px] py-[15px] whitespace-nowrap border-t border-[var(--line-soft)] crestline-tabular ${
                        col.muted ? "text-[var(--ink-3)]" : "text-[var(--ink)]"
                      } ${idx === 0 ? "pl-5" : ""} ${
                        idx === section.columns.length - 1 ? "pr-5" : ""
                      }`}
                    >
                      {renderCell(col, row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
