import React, { useState } from "react";
import { BRAND_DATA } from "../../data/homeData";
import PageHeader from "../PageHeader";

export default function SettingsProfileView({ mode = "settings", activeWorkspace }) {
  const [workspaceTitle, setWorkspaceTitle] = useState(activeWorkspace.name);
  const [retentionDays, setRetentionDays] = useState("30");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  if (mode === "profile") {
    return (
      <div>
        <PageHeader
          icon="home"
          title="Account Profile"
          subtitle="Personal identity, notification defaults, and workspace role."
        />

        <div className="mt-6 mr-6 max-[760px]:mr-4 max-w-[640px] rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-6">
          <div className="flex items-center gap-4 pb-5 border-b border-[var(--line-soft)]">
            <span
              className="w-12 h-12 rounded-[10px] text-[#e9f2f2] text-[18px] font-semibold flex items-center justify-center"
              style={{ background: "linear-gradient(160deg, #2b4f66, #14343f)" }}
            >
              {BRAND_DATA.user.initial}
            </span>
            <div>
              <div className="text-[16px] font-semibold text-[var(--ink)]">
                {BRAND_DATA.user.label}
              </div>
              <div className="text-[13.5px] text-[var(--ink-3)]">
                {BRAND_DATA.user.email}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 text-[13.5px] max-[600px]:grid-cols-1">
            <div>
              <div className="text-[var(--ink-3)] text-[12px]">Default Workspace</div>
              <div className="mt-1 font-medium text-[var(--ink)]">{activeWorkspace.name}</div>
            </div>
            <div>
              <div className="text-[var(--ink-3)] text-[12px]">Role</div>
              <div className="mt-1 font-medium text-[var(--ink)]">Workspace Owner</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        icon="settings"
        title="Settings"
        subtitle="Workspace configuration, telemetry retention, and API credentials."
      />

      <form
        onSubmit={handleSave}
        className="mt-6 mr-6 max-[760px]:mr-4 max-w-[680px] rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] p-6 flex flex-col gap-5"
      >
        <div>
          <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
            Workspace Name
          </label>
          <input
            type="text"
            value={workspaceTitle}
            onChange={(e) => setWorkspaceTitle(e.target.value)}
            className="w-full h-9 px-3 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--side)] text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
            Trace Retention Window
          </label>
          <select
            value={retentionDays}
            onChange={(e) => setRetentionDays(e.target.value)}
            className="w-full h-9 px-3 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--side)] text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          >
            <option value="7">7 days</option>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
          </select>
        </div>

        <div>
          <label className="block text-[12.5px] font-medium text-[var(--ink-2)] mb-1.5">
            Workspace API Key
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={showKey ? "crst_live_89f1c2e4a77b03d9182" : "crst_live_•••••••••••••••••••"}
              className="flex-1 h-9 px-3 rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--side)] text-[13px] text-[var(--ink-2)] outline-none"
              style={{ fontFamily: "var(--mono)" }}
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              className="h-9 px-3 rounded-[var(--r-sm)] border border-[var(--line)] text-[13px] text-[var(--ink-2)] hover:bg-[var(--hover)]"
            >
              {showKey ? "Hide" : "Reveal"}
            </button>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          {saved && (
            <span className="text-[13px] text-[var(--ok)] font-medium">
              Settings saved
            </span>
          )}
          <button
            type="submit"
            className="h-9 px-4 rounded-[var(--r-sm)] bg-[var(--accent)] text-white text-[13px] font-medium hover:bg-[var(--accent-hi)] transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
