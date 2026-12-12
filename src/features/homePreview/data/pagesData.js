export const PIPELINE_RUNS = [
  {
    id: "run-9841",
    name: "harbor-intake-router",
    status: "Healthy",
    recentRun: "12 minutes ago",
    runCount: "1,284",
    errorRate: "0.4%",
    p50: "2.94s",
    p99: "7.18s",
    description: "Tier-1 request triage and intent classification",
    spans: [
      { name: "intake.normalize", duration: "140ms", status: "ok" },
      { name: "policy.guardrail_check", duration: "620ms", status: "ok" },
      { name: "router.classify_intent", duration: "1.48s", status: "ok" },
      { name: "dispatch.assign_queue", duration: "700ms", status: "ok" },
    ],
  },
  {
    id: "run-9840",
    name: "payout-compliance-gate",
    status: "Healthy",
    recentRun: "38 minutes ago",
    runCount: "642",
    errorRate: "0.2%",
    p50: "1.82s",
    p99: "4.10s",
    description: "Pre-disbursement invoice and policy verification",
    spans: [
      { name: "invoice.parse_fields", duration: "310ms", status: "ok" },
      { name: "ledger.cross_check", duration: "890ms", status: "ok" },
      { name: "gate.emit_verdict", duration: "620ms", status: "ok" },
    ],
  },
  {
    id: "run-9839",
    name: "escalations-summarizer",
    status: "Degraded",
    recentRun: "2 hours ago",
    runCount: "198",
    errorRate: "2.5%",
    p50: "4.12s",
    p99: "11.40s",
    description: "Multi-turn thread digest for senior reviewers",
    spans: [
      { name: "thread.fetch_history", duration: "480ms", status: "ok" },
      { name: "context.compress", duration: "2.15s", status: "warn" },
      { name: "digest.format_brief", duration: "1.49s", status: "ok" },
    ],
  },
];

export const TELEMETRY_BY_RANGE = {
  "24h": {
    kpis: [
      { label: "Total Runs", value: "2,124", delta: "+12.4%" },
      { label: "Median Latency (P50)", value: "2.48s", delta: "-0.18s" },
      { label: "Error Rate", value: "0.42%", delta: "-0.08%" },
      { label: "Active Runners", value: "6 / 8", delta: "75% util" },
    ],
    series: [42, 58, 51, 66, 74, 63, 81, 79, 92, 85, 76, 88],
    labels: ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"],
  },
  "7d": {
    kpis: [
      { label: "Total Runs", value: "14,890", delta: "+8.1%" },
      { label: "Median Latency (P50)", value: "2.71s", delta: "-0.11s" },
      { label: "Error Rate", value: "0.48%", delta: "-0.03%" },
      { label: "Active Runners", value: "6 / 8", delta: "72% util" },
    ],
    series: [64, 72, 68, 84, 91, 77, 86],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  "30d": {
    kpis: [
      { label: "Total Runs", value: "61,420", delta: "+21.6%" },
      { label: "Median Latency (P50)", value: "2.89s", delta: "-0.34s" },
      { label: "Error Rate", value: "0.55%", delta: "-0.14%" },
      { label: "Active Runners", value: "7 / 8", delta: "81% util" },
    ],
    series: [48, 55, 61, 59, 72, 78, 84, 82, 90, 94],
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"],
  },
};

export const COLLECTIONS_LIST = [
  {
    id: "billing-edge-cases",
    name: "billing-edge-cases",
    description: "Cases that trip the policy check",
    benchmarks: 3,
    lastBenchmark: "22 minutes ago",
    items: 48,
    type: "kv",
    passRate: "94.2%",
    updatedAt: "a day ago",
  },
  {
    id: "refund-multilingual",
    name: "refund-multilingual",
    description: "Cross-locale refund eligibility scenarios",
    benchmarks: 5,
    lastBenchmark: "3 hours ago",
    items: 120,
    type: "chat",
    passRate: "91.8%",
    updatedAt: "2 days ago",
  },
  {
    id: "tone-calibration-gold",
    name: "tone-calibration-gold",
    description: "Golden responses vetted by support leads",
    benchmarks: 2,
    lastBenchmark: "yesterday",
    items: 36,
    type: "kv",
    passRate: "97.5%",
    updatedAt: "4 days ago",
  },
];

export const QUALITY_CHECKS = [
  {
    id: "chk-policy",
    name: "Policy Citation Required",
    kind: "Deterministic",
    target: "harbor-intake-router",
    passRate: "98.4%",
    lastRun: "14 minutes ago",
    enabled: true,
  },
  {
    id: "chk-tone",
    name: "Empathetic & Concise Tone",
    kind: "Rubric Judge",
    target: "escalations-summarizer",
    passRate: "92.1%",
    lastRun: "42 minutes ago",
    enabled: true,
  },
  {
    id: "chk-pii",
    name: "Zero Unmasked Account IDs",
    kind: "Regex Guard",
    target: "All Pipelines",
    passRate: "100%",
    lastRun: "5 minutes ago",
    enabled: true,
  },
  {
    id: "chk-latency",
    name: "P95 Under 6.0s SLA",
    kind: "Threshold",
    target: "payout-compliance-gate",
    passRate: "89.0%",
    lastRun: "1 hour ago",
    enabled: false,
  },
];

export const REVIEW_QUEUE_ITEMS = [
  {
    id: "rev-101",
    queue: "escalation-review",
    subject: "Order #48291 — Duplicate charge dispute",
    confidence: "0.74",
    draftReply:
      "We verified the duplicate authorization on May 14 and initiated an automatic reversal to your original card. It will settle within 2–3 business days.",
    submittedAt: "18 minutes ago",
    status: "pending",
  },
  {
    id: "rev-102",
    queue: "escalation-review",
    subject: "Order #48304 — Partial shipment credit",
    confidence: "0.68",
    draftReply:
      "Item #2 was backordered beyond our 5-day window. We have issued a \$24.00 store credit and expedited the remaining package.",
    submittedAt: "41 minutes ago",
    status: "pending",
  },
  {
    id: "rev-103",
    queue: "tone-spotcheck",
    subject: "Thread #9912 — Subscription pause request",
    confidence: "0.91",
    draftReply:
      "Your workspace plan has been paused until July 1. All saved collections and templates remain intact.",
    submittedAt: "2 hours ago",
    status: "pending",
  },
];

export const TEMPLATES_DATA = [
  {
    id: "policy_audit_reviewer",
    name: "policy_audit_reviewer",
    visibility: "Private",
    type: "StructuredTemplate",
    commits: 4,
    lastCommit: "b7f04ce1",
    tags: ["development", "staging"],
    systemPrompt:
      "You are a policy compliance reviewer. Check the request against Clause 4.2 (Refund Window) and Clause 7.1 (Duplicate Charges). Return a structured verdict and cite the exact clause.",
    userPrompt:
      "Ticket ID: {{ticket_id}}\nCustomer tier: {{tier}}\nSummary: {{summary}}",
    variables: ["ticket_id", "tier", "summary"],
  },
  {
    id: "intake_intent_classifier",
    name: "intake_intent_classifier",
    visibility: "Workspace",
    type: "ChatTemplate",
    commits: 9,
    lastCommit: "91d3a802",
    tags: ["production"],
    systemPrompt:
      "Classify the incoming customer message into one of: billing, technical, account_access, or feedback. Output JSON with intent and confidence.",
    userPrompt: "Message: {{message_body}}",
    variables: ["message_body"],
  },
];

export const WORKBENCH_NODES = [
  {
    id: "node-trigger",
    title: "Webhook Intake",
    kind: "Trigger",
    latency: "12ms",
    summary: "Receives signed JSON payload from support portal",
    config: { endpoint: "/v1/hooks/intake", auth: "HMAC-SHA256" },
  },
  {
    id: "node-guard",
    title: "Policy Guardrail",
    kind: "Check",
    latency: "340ms",
    summary: "Validates PII masking and schema constraints",
    config: { ruleSet: "zero-pii-v3", strictMode: "enabled" },
  },
  {
    id: "node-router",
    title: "Intent Router",
    kind: "Template",
    latency: "1.42s",
    summary: "Runs policy_audit_reviewer @ b7f04ce1",
    config: { template: "policy_audit_reviewer", temperature: "0.1" },
  },
  {
    id: "node-dispatch",
    title: "Queue Dispatch",
    kind: "Output",
    latency: "85ms",
    summary: "Routes low-confidence cases to escalation-review",
    config: { threshold: "0.80", fallbackQueue: "escalation-review" },
  },
];

export const RELEASES_DATA = [
  {
    id: "rel-241",
    version: "v2.4.1",
    pipeline: "harbor-intake-router",
    environment: "production",
    status: "Active",
    deployedBy: "maya.chen@crestline…",
    deployedAt: "3 hours ago",
    commit: "b7f04ce1",
  },
  {
    id: "rel-240",
    version: "v2.4.0",
    pipeline: "payout-compliance-gate",
    environment: "staging",
    status: "Active",
    deployedBy: "maya.chen@crestline…",
    deployedAt: "2 days ago",
    commit: "91d3a802",
  },
  {
    id: "rel-239",
    version: "v2.3.9",
    pipeline: "escalations-summarizer",
    environment: "production",
    status: "Rolled back",
    deployedBy: "alex.rivera@crestline…",
    deployedAt: "5 days ago",
    commit: "44e19bc0",
  },
];

export const RUNNERS_DATA = [
  {
    id: "run-us-east-1",
    name: "crest-runner-east-01",
    region: "us-east-1",
    cpu: 62,
    memory: "4.2 / 8.0 GB",
    activeJobs: 14,
    status: "Online",
  },
  {
    id: "run-eu-west-1",
    name: "crest-runner-eu-02",
    region: "eu-west-1",
    cpu: 38,
    memory: "2.8 / 8.0 GB",
    activeJobs: 7,
    status: "Online",
  },
  {
    id: "run-ap-se-1",
    name: "crest-runner-ap-01",
    region: "ap-southeast-1",
    cpu: 0,
    memory: "0.4 / 4.0 GB",
    activeJobs: 0,
    status: "Idle",
  },
];
