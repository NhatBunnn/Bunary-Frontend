import React, { useState } from "react";
import { BRAND_DATA, NAV_GROUPS } from "../data/homeData";
import { ChevronDownIcon, NavIcon, PanelCollapseIcon } from "./Icons";

export default function Sidebar({
  activeNav,
  onSelectNav,
  onOpenSearch,
  collapsed,
  onToggleCollapse,
  activeWorkspace,
  onSelectWorkspace,
}) {
  const [wsOpen, setWsOpen] = useState(false);

  return (
    <aside
      className={`sticky top-0 h-screen flex flex-col bg-[var(--side)] border-r border-[var(--side-line)] shrink-0 transition-[width,padding] duration-200 crestline-ease ${
        collapsed ? "w-[64px] px-2 pt-[14px] pb-3" : "w-[245px] px-3 pt-[14px] pb-3 max-[760px]:w-[64px] max-[760px]:px-2"
      }`}
    >
      {/* Top Brand & Collapse */}
      <div className="flex items-center justify-between px-1.5 pt-0.5">
        <button
          type="button"
          onClick={() => onSelectNav("home")}
          className={`inline-flex items-center gap-1.5 text-[16.5px] font-[650] tracking-[-0.022em] text-[var(--ink)] rounded-[var(--r-sm)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
            collapsed ? "hidden" : "max-[760px]:hidden"
          }`}
        >
          <span>{BRAND_DATA.name}</span>
          <ChevronDownIcon className="w-[13px] h-[13px] text-[var(--ink-3)]" />
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand panel" : "Collapse panel"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="w-[26px] h-[26px] rounded-[var(--r-sm)] flex items-center justify-center text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink-2)] transition-colors duration-200 crestline-ease focus-visible:outline-2 focus-visible:outline-[var(--accent)] mx-auto min-[761px]:mx-0"
        >
          <PanelCollapseIcon />
        </button>
      </div>

      {/* Section label */}
      <div
        className={`text-[12.5px] text-[var(--ink-4)] px-1.5 pt-[14px] pb-[6px] ${
          collapsed ? "hidden" : "max-[760px]:hidden"
        }`}
      >
        Application
      </div>

      {/* Nav Groups */}
      <nav className="flex flex-col gap-[1px]" aria-label="Primary">
        {NAV_GROUPS.map((group) => (
          <React.Fragment key={group.id}>
            {group.gapBefore && <div className="h-[14px]" />}
            {group.separatorBefore && <div className="h-px bg-[var(--side-line)] my-3 mx-1.5" />}

            {group.items.map((item) => {
              const isWorkspaceItem = item.id === "workspace";
              const isSearchItem = item.id === "search";
              const isActive = activeNav === item.id;

              return (
                <div key={item.id} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (isSearchItem) {
                        onOpenSearch();
                      } else if (isWorkspaceItem) {
                        setWsOpen((prev) => !prev);
                      } else {
                        onSelectNav(item.id);
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-[10px] h-8 px-2 rounded-[var(--r-sm)] text-[14px] w-full text-left transition-colors duration-200 crestline-ease focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:-outline-offset-2 ${
                      collapsed ? "justify-center px-0" : "max-[760px]:justify-center max-[760px]:px-0"
                    } ${
                      isActive
                        ? "crestline-nav-active"
                        : "text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <NavIcon
                      name={item.icon}
                      className={`w-4 h-4 shrink-0 ${isActive ? "text-[var(--accent)]" : "text-[var(--ink-3)]"}`}
                    />
                    <span
                      className={`flex-1 min-w-0 truncate ${
                        collapsed ? "hidden" : "max-[760px]:hidden"
                      }`}
                    >
                      {isWorkspaceItem ? activeWorkspace.name : item.label}
                    </span>

                    {item.count !== undefined && (
                      <span
                        className={`text-[12.5px] text-[var(--ink-4)] crestline-tabular ${
                          collapsed ? "hidden" : "max-[760px]:hidden"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}

                    {item.shortcut && (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[11.5px] text-[var(--ink-4)] ${
                          collapsed ? "hidden" : "max-[760px]:hidden"
                        }`}
                      >
                        {item.shortcut}
                      </span>
                    )}

                    {item.hasChevron && (
                      <ChevronDownIcon
                        className={`w-3.5 h-3.5 text-[var(--ink-4)] transition-transform duration-150 ${
                          wsOpen ? "rotate-180" : ""
                        } ${collapsed ? "hidden" : "max-[760px]:hidden"}`}
                      />
                    )}
                  </button>

                  {/* Workspace switcher popover */}
                  {isWorkspaceItem && wsOpen && !collapsed && (
                    <div className="absolute left-0 right-0 top-9 z-30 rounded-[var(--r-md)] bg-[var(--bg)] border border-[var(--line)] shadow-lg p-1">
                      {BRAND_DATA.workspaces.map((ws) => (
                        <button
                          key={ws.id}
                          type="button"
                          onClick={() => {
                            onSelectWorkspace(ws);
                            setWsOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[var(--r-sm)] text-[13px] text-left transition-colors ${
                            ws.id === activeWorkspace.id
                              ? "bg-[var(--accent-tint-2)] text-[var(--accent-hi)] font-medium"
                              : "text-[var(--ink-2)] hover:bg-[var(--hover)]"
                          }`}
                        >
                          <span className="truncate">{ws.name}</span>
                          <span className="text-[11px] text-[var(--ink-4)] ml-2">{ws.role}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="mt-auto flex flex-col gap-0.5">
        <button
          type="button"
          onClick={() => onSelectNav("settings")}
          title={collapsed ? "Settings" : undefined}
          className={`flex items-center gap-[10px] h-8 px-2 rounded-[var(--r-sm)] text-[14px] w-full text-left transition-colors duration-200 crestline-ease focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
            collapsed ? "justify-center px-0" : "max-[760px]:justify-center max-[760px]:px-0"
          } ${
            activeNav === "settings"
              ? "crestline-nav-active"
              : "text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
          }`}
        >
          <NavIcon
            name="settings"
            className={`w-4 h-4 shrink-0 ${
              activeNav === "settings" ? "text-[var(--accent)]" : "text-[var(--ink-3)]"
            }`}
          />
          <span className={collapsed ? "hidden" : "max-[760px]:hidden"}>Settings</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectNav("profile")}
          className={`flex items-center gap-[10px] p-2 rounded-[var(--r-md)] w-full text-left hover:bg-[var(--hover)] transition-colors duration-200 crestline-ease focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
            collapsed ? "justify-center px-1" : "max-[760px]:justify-center max-[760px]:px-1"
          }`}
        >
          <span
            className="w-[30px] h-[30px] rounded-[7px] shrink-0 text-[#e9f2f2] text-[13px] font-semibold flex items-center justify-center"
            style={{ background: "linear-gradient(160deg, #2b4f66, #14343f)" }}
          >
            {BRAND_DATA.user.initial}
          </span>
          <span
            className={`min-w-0 flex-1 overflow-hidden ${
              collapsed ? "hidden" : "max-[760px]:hidden"
            }`}
          >
            <span className="block text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
              {BRAND_DATA.user.label}
            </span>
            <span className="block text-[12px] text-[var(--ink-4)] truncate">
              {BRAND_DATA.user.email}
            </span>
          </span>
        </button>
      </div>
    </aside>
  );
}
