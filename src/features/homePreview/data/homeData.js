export const BRAND_DATA = {
  name: "Crestline",
  workspace: "Harbor Workspace",
  workspaces: [
    { id: "harbor", name: "Harbor Workspace", role: "Production" },
    { id: "ridge", name: "Ridge Staging", role: "Staging" },
    { id: "sandbox", name: "Personal Lab", role: "Dev" },
  ],
  user: {
    initial: "m",
    label: "Core Team",
    email: "maya.chen@crestline.example",
  },
};

export const NAV_GROUPS = [
  {
    id: "top",
    items: [
      { id: "workspace", label: "Harbor Workspace", icon: "cube", hasChevron: true },
      { id: "search", label: "Search", icon: "search", shortcut: "⌘ K" },
      { id: "home", label: "Home", icon: "home", active: true },
    ],
  },
  {
    id: "observe",
    gapBefore: true,
    items: [
      { id: "pipelines", label: "Pipelines", icon: "branch", count: 1 },
      { id: "telemetry", label: "Telemetry", icon: "bars" },
      { id: "collections", label: "Collections & Benchmarks", icon: "database", count: 1 },
      { id: "checks", label: "Quality Checks", icon: "nodes", count: 1 },
      { id: "queues", label: "Review Queues", icon: "pencil", count: 2 },
    ],
  },
  {
    id: "build",
    gapBefore: true,
    items: [
      { id: "templates", label: "Templates", icon: "plusCircle", count: 1 },
      { id: "sandbox", label: "Sandbox", icon: "playCircle" },
      { id: "workbench", label: "Workbench", icon: "flow" },
    ],
  },
  {
    id: "ship",
    separatorBefore: true,
    items: [
      { id: "releases", label: "Releases", icon: "rocket" },
      { id: "runners", label: "Runners", icon: "server" },
    ],
  },
];

export const INITIAL_ONBOARDING_STEPS = [
  {
    id: "connect-pipeline",
    status: "todo",
    title: "Get started with Pipelines",
    description: "Set up telemetry with a pre-built routing workflow",
  },
  {
    id: "run-workbench",
    status: "done",
    title: "You've successfully run a flow in Workbench",
    description: null,
  },
  {
    id: "try-sandbox",
    status: "done",
    title: "You've tried out the Sandbox",
    description: null,
  },
  {
    id: "run-benchmark",
    status: "todo",
    title: "Run a Benchmark",
    description: "Measure output quality and catch regressions early",
  },
  {
    id: "invite-team",
    status: "todo",
    title: "Invite your team",
    description: "Share runs and collections across the workspace",
  },
];

export const BANNER_DATA = {
  id: "crestline-flow-launch",
  badge: "New: Crestline Flow",
  message: "Compose and ship workflows without writing orchestration glue code.",
  ctaLabel: "Try it now",
};

export const TABLE_SECTIONS = [
  {
    id: "pipelines",
    title: "Pipelines",
    icon: "branch",
    rangeLabel: "Last 7 days",
    columns: [
      { key: "name", label: "Name", width: "34%" },
      { key: "recentRun", label: "Most Recent Run", width: "12%", muted: true },
      { key: "runCount", label: "Run Count", width: "9%", type: "pill" },
      { key: "errorRate", label: "Error Rate", width: "9%", type: "goodPill" },
      { key: "p50", label: "P50 Latency", width: "10%", type: "clockPill" },
      { key: "p99", label: "P99 Latency", width: "10%", type: "clockPill" },
      { key: "description", label: "Description", muted: true },
    ],
    rows: [
      {
        id: "harbor-intake-router",
        name: "harbor-intake-router",
        recentRun: "a day ago",
        runCount: "6",
        errorRate: "0.4%",
        p50: "2.94s",
        p99: "7.18s",
        description: "Tier-1 request triage",
      },
    ],
  },
  {
    id: "collections",
    title: "Collections & Benchmarks",
    icon: "database",
    columns: [
      { key: "name", label: "Name", width: "24%" },
      { key: "description", label: "Description", width: "22%", muted: true },
      { key: "runs", label: "Benchmarks", width: "9%" },
      { key: "lastRun", label: "Last Benchmark", width: "12%", muted: true },
      { key: "items", label: "Items", width: "8%" },
      { key: "type", label: "Type", width: "6%", muted: true },
      { key: "updatedAt", label: "Updated At", width: "11%", muted: true },
      { key: "createdAt", label: "Created At", muted: true },
    ],
    rows: [
      {
        id: "billing-edge-cases",
        name: "billing-edge-cases",
        description: "Cases that trip the policy check",
        runs: "3",
        lastRun: "22 minutes ago",
        items: "48",
        type: "kv",
        updatedAt: "a day ago",
        createdAt: "3 weeks ago",
      },
    ],
  },
  {
    id: "templates",
    title: "Templates",
    icon: "plusCircle",
    columns: [
      { key: "name", label: "Name", width: "22%", type: "playName" },
      { key: "visibility", label: "Visibility", width: "9%", type: "lock" },
      { key: "templateType", label: "Template Type", width: "15%", type: "chip" },
      { key: "createdBy", label: "Created By", width: "15%", muted: true },
      { key: "lastUpdated", label: "Last Updated", width: "11%", muted: true },
      { key: "commits", label: "Commits", width: "7%" },
      { key: "lastCommit", label: "Last Commit", width: "10%", type: "codeLink" },
      { key: "tags", label: "Commit Tags", type: "tags" },
    ],
    rows: [
      {
        id: "policy_audit_reviewer",
        name: "policy_audit_reviewer",
        visibility: "Private",
        templateType: "StructuredTemplate",
        createdBy: "maya.chen@crestline…",
        lastUpdated: "an hour ago",
        commits: "4",
        lastCommit: "b7f04ce1",
        tags: ["development", "staging"],
      },
    ],
  },
  {
    id: "queues",
    title: "Review Queues",
    icon: "pencil",
    columns: [
      { key: "name", label: "Name", width: "24%" },
      { key: "total", label: "Total", width: "9%" },
      { key: "turnaround", label: "Turnaround", width: "12%", muted: true },
      { key: "reviewers", label: "Assigned Reviewers", width: "14%", muted: true },
      { key: "updatedAt", label: "Updated At", width: "12%", muted: true },
      { key: "createdAt", label: "Created At", width: "12%", muted: true },
      { key: "description", label: "Description", muted: true },
    ],
    rows: [
      {
        id: "escalation-review",
        name: "escalation-review",
        total: "27",
        turnaround: "1.4 days",
        reviewers: "3 reviewers",
        updatedAt: "6 hours ago",
        createdAt: "2 weeks ago",
        description: "Human sign-off before payouts",
      },
      {
        id: "tone-spotcheck",
        name: "tone-spotcheck",
        total: "9",
        turnaround: "4 hours",
        reviewers: "2 reviewers",
        updatedAt: "yesterday",
        createdAt: "a month ago",
        description: "Weekly sample of closed threads",
      },
    ],
  },
];
