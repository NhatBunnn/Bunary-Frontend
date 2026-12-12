import React, { useState } from "react";
import { TELEMETRY_BY_RANGE } from "../../data/pagesData";
import PageHeader from "../PageHeader";

export default function TelemetryView() {
  const [range, setRange] = useState("7d");
  const current = TELEMETRY_BY_RANGE[range];
  const maxVal = Math.max(...current.series, 1);

  return (
    <div>
      <PageHeader
        icon="bars"
        title="Telemetry"
        subtitle="Throughput, latency trends, and runner saturation across your workspace."
        actions={
          <div className="inline-flex rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--bg)] p-0.5">
            {["24h", "7d", "30d"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`h-7 px-3 rounded-[4px] text-[12.5px] transition-colors ${
                  range === opt
                    ? "bg-[var(--accent)] text-white font-medium"
                    : "text-[var(--ink-2)] hover:bg-[var(--hover)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="mt-6 mr-6 max-[760px]:mr-4 grid grid-cols-4 gap-4 max-[1080px]:grid-cols-2 max-[600px]:grid-cols-1">
        {current.kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-4"
          >
            <div className="text-[12.5px] text-[var(--ink-3)]">{kpi.label}</div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink)] crestline-tabular">
                {kpi.value}
              </span>
              <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[var(--accent-tint-2)] text-[var(--accent-hi)] text-[12px] crestline-tabular">
                {kpi.delta}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Throughput Bar Chart */}
      <div className="mt-6 mr-6 max-[760px]:mr-4 rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-[14.5px] font-semibold text-[var(--ink)]">
            Run Volume ({range})
          </div>
          <div className="text-[12.5px] text-[var(--ink-3)]">
            Peak: {maxVal}k reqs/interval
          </div>
        </div>

        <div className="h-[180px] flex items-end gap-2.5 pt-4 border-b border-[var(--line-soft)]">
          {current.series.map((val, idx) => {
            const pct = Math.round((val / maxVal) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div
                  className="w-full rounded-t-[5px] bg-[var(--accent-tint)] group-hover:bg-[var(--accent)] transition-colors duration-200 relative"
                  style={{ height: `${pct}%` }}
                  title={`${current.labels[idx]}: ${val}`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 mt-2">
          {current.labels.map((lbl, idx) => (
            <div
              key={idx}
              className="flex-1 text-center text-[11.5px] text-[var(--ink-4)] crestline-tabular"
            >
              {lbl}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
