import React from "react";
import { BRAND_DATA } from "../data/homeData";
import { ArrowUpRightIcon, CheckIcon, StepCheckIcon } from "./Icons";

export default function HeroOnboarding({ steps, onToggleStep }) {
  const totalBoxes = 4;
  const completedCount = Math.min(
    steps.filter((s) => s.status === "done").length,
    totalBoxes
  );

  return (
    <section className="flex items-start gap-7 mt-8 min-w-0 max-[1080px]:flex-col max-[1080px]:gap-6">
      {/* Left Hero Intro */}
      <div className="flex-none w-[300px] pt-0.5 max-[1080px]:w-full">
        <div className="text-[13px] font-semibold tracking-[0.085em] uppercase text-[var(--ink-2)]">
          Let&apos;s get started
        </div>
        <h1 className="mt-4 mb-0 text-[46px] leading-[1.06] tracking-[-0.035em] font-semibold text-[var(--ink)] max-[760px]:text-[34px]">
          Welcome to {BRAND_DATA.name}
        </h1>

        <div className="flex items-center gap-2 mt-6" aria-label={`Onboarding progress ${completedCount} of ${totalBoxes}`}>
          {Array.from({ length: totalBoxes }).map((_, idx) => {
            const isOn = idx < completedCount;
            return (
              <span
                key={idx}
                className={`w-5 h-5 rounded-[5px] border-[1.5px] flex items-center justify-center transition-colors duration-200 ${
                  isOn
                    ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                    : "bg-[var(--bg)] border-[var(--ink-4)]"
                }`}
              >
                {isOn && <CheckIcon />}
              </span>
            );
          })}
          <span className="text-[14px] text-[var(--ink-2)] ml-1.5 crestline-tabular">
            {completedCount}/{totalBoxes}
          </span>
        </div>
      </div>

      {/* Right Horizontal Card Rail */}
      <div className="flex-1 min-w-0 flex gap-[18px] overflow-x-auto pb-1 crestline-no-scrollbar max-[1080px]:w-full">
        {steps.map((step) => {
          const isDone = step.status === "done";
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onToggleStep(step.id)}
              className={`crestline-step-card flex-none w-[257px] h-[230px] rounded-[var(--r-lg)] pt-7 px-[26px] pb-[22px] flex flex-col text-left relative focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                isDone
                  ? "bg-[var(--accent-tint)] border-[1.5px] border-[rgba(19,106,112,0.09)]"
                  : "bg-[var(--bg)] border-[1.5px] border-[var(--accent)]"
              }`}
            >
              <h3
                className={`m-0 text-[17px] leading-[1.32] font-medium tracking-[-0.017em] ${
                  isDone ? "text-[var(--accent-hi)]" : "text-[var(--ink)]"
                }`}
              >
                {step.title}
              </h3>

              {step.description && (
                <p className="mt-2.5 mb-0 text-[14px] leading-[1.45] text-[var(--ink-3)] max-w-[30ch]">
                  {step.description}
                </p>
              )}

              <span
                className={`absolute right-6 bottom-[22px] w-8 h-8 ${
                  isDone ? "text-[var(--accent-hi)]" : "text-[var(--accent)]"
                }`}
                aria-hidden="true"
              >
                {isDone ? <StepCheckIcon /> : <ArrowUpRightIcon />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
