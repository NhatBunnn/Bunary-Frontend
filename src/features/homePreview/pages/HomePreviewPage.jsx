import React, { useEffect, useMemo, useState } from "react";
import "../styles/tokens.css";
import {
  BRAND_DATA,
  INITIAL_ONBOARDING_STEPS,
  NAV_GROUPS,
  TABLE_SECTIONS,
} from "../data/homeData";
import Sidebar from "../components/Sidebar";
import HeroOnboarding from "../components/HeroOnboarding";
import AnnouncementBanner from "../components/AnnouncementBanner";
import DataSectionTable from "../components/DataSectionTable";
import CommandPaletteModal from "../components/CommandPaletteModal";
import FloatingAssistant from "../components/FloatingAssistant";
import { NavIcon } from "../components/Icons";
import PipelinesView from "../components/views/PipelinesView";
import TelemetryView from "../components/views/TelemetryView";
import CollectionsView from "../components/views/CollectionsView";
import QualityChecksView from "../components/views/QualityChecksView";
import ReviewQueuesView from "../components/views/ReviewQueuesView";
import TemplatesView from "../components/views/TemplatesView";
import SandboxView from "../components/views/SandboxView";
import WorkbenchView from "../components/views/WorkbenchView";
import ReleasesView from "../components/views/ReleasesView";
import RunnersView from "../components/views/RunnersView";
import SettingsProfileView from "../components/views/SettingsProfileView";

const NAV_LABELS = {
  home: "Home",
  pipelines: "Pipelines",
  telemetry: "Telemetry",
  collections: "Collections & Benchmarks",
  checks: "Quality Checks",
  queues: "Review Queues",
  templates: "Templates",
  sandbox: "Sandbox",
  workbench: "Workbench",
  releases: "Releases",
  runners: "Runners",
  settings: "Settings",
  profile: "Profile",
};

export default function HomePreviewPage() {
  const [activeNav, setActiveNav] = useState("home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState(BRAND_DATA.workspaces[0]);
  const [steps, setSteps] = useState(INITIAL_ONBOARDING_STEPS);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleToggleStep = (id) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id
          ? { ...step, status: step.status === "done" ? "todo" : "done" }
          : step
      )
    );
  };

  const searchableItems = useMemo(() => {
    const items = [];
    NAV_GROUPS.forEach((group) => {
      group.items.forEach((item) => {
        if (item.id !== "search" && item.id !== "workspace") {
          items.push({
            id: `nav-${item.id}`,
            label: item.label,
            category: "Page",
            icon: item.icon,
            sectionId: item.id,
          });
        }
      });
    });
    TABLE_SECTIONS.forEach((sec) => {
      sec.rows.forEach((row) => {
        items.push({
          id: `${sec.id}-${row.id}`,
          label: row.name,
          category: sec.title,
          icon: sec.icon,
          sectionId: sec.id,
        });
      });
    });
    return items;
  }, []);

  const renderMainContent = () => {
    switch (activeNav) {
      case "pipelines":
        return <PipelinesView />;
      case "telemetry":
        return <TelemetryView />;
      case "collections":
        return <CollectionsView />;
      case "checks":
        return <QualityChecksView />;
      case "queues":
        return <ReviewQueuesView />;
      case "templates":
        return <TemplatesView />;
      case "sandbox":
        return <SandboxView />;
      case "workbench":
        return <WorkbenchView />;
      case "releases":
        return <ReleasesView />;
      case "runners":
        return <RunnersView />;
      case "settings":
        return <SettingsProfileView mode="settings" activeWorkspace={activeWorkspace} />;
      case "profile":
        return <SettingsProfileView mode="profile" activeWorkspace={activeWorkspace} />;
      case "home":
      default:
        return (
          <>
            <HeroOnboarding steps={steps} onToggleStep={handleToggleStep} />

            {bannerVisible && (
              <AnnouncementBanner
                onDismiss={() => setBannerVisible(false)}
                onExplore={() => setActiveNav("workbench")}
              />
            )}

            <div className="h-px bg-[var(--line)] mt-8 mr-6 max-[760px]:mr-4" />

            {TABLE_SECTIONS.map((section) => (
              <DataSectionTable
                key={section.id}
                section={section}
                onRowClick={(secId) => setActiveNav(secId)}
              />
            ))}
          </>
        );
    }
  };

  return (
    <div className={`crestline-shell ${sidebarCollapsed ? "is-collapsed" : ""}`}>
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onOpenSearch={() => setSearchOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
      />

      <main className="flex-1 min-w-0 pt-4 pb-[88px] pl-5 pr-0 flex flex-col max-[760px]:pl-4">
        {/* Top Workspace Breadcrumb */}
        <div className="flex items-center gap-[7px] text-[13.5px] text-[var(--ink-2)] pt-1">
          <button
            type="button"
            onClick={() => setActiveNav("home")}
            className="inline-flex items-center gap-[7px] hover:text-[var(--ink)] transition-colors"
          >
            <NavIcon name="cube" className="w-[14px] h-[14px] text-[var(--ink-3)]" />
            <span>{activeWorkspace.name}</span>
          </button>
          {activeNav !== "home" && (
            <>
              <span className="text-[var(--ink-4)]">/</span>
              <span className="text-[var(--ink)] font-medium">
                {NAV_LABELS[activeNav] || activeNav}
              </span>
            </>
          )}
        </div>

        {renderMainContent()}
      </main>

      <FloatingAssistant />

      <CommandPaletteModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={searchableItems}
        onSelect={(item) => setActiveNav(item.sectionId)}
      />
    </div>
  );
}
