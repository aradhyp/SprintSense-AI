const estimateFactors = [
  { id: "effort", label: "Effort", weight: 0.30, help: "Development, QA, UX and integration effort" },
  { id: "complexity", label: "Complexity", weight: 0.25, help: "Logic, architecture, integrations and data complexity" },
  { id: "risk", label: "Risk", weight: 0.20, help: "Security, performance, compliance or release risk" },
  { id: "unknowns", label: "Unknowns", weight: 0.15, help: "Requirement ambiguity and discovery needed" },
  { id: "dependencies", label: "Dependencies", weight: 0.10, help: "External team, API, vendor or architecture dependency" }
];

const wsjfFactors = [
  { id: "businessValue", label: "User / Business Value", defaultValue: 8 },
  { id: "timeCriticality", label: "Time Criticality", defaultValue: 7 },
  { id: "riskReduction", label: "Risk Reduction / Opportunity", defaultValue: 6 },
  { id: "jobSize", label: "Job Size", defaultValue: 8 }
];

const iceFactors = [
  { id: "iceImpact", label: "Impact", defaultValue: 7 },
  { id: "iceConfidence", label: "Confidence", defaultValue: 7 },
  { id: "iceEase", label: "Ease", defaultValue: 5 }
];

const readinessFactors = [
  { id: "clarity", label: "Story Clarity", weight: 0.25, defaultValue: 4 },
  { id: "estimateConfidence", label: "Estimate Confidence", weight: 0.25, defaultValue: 4 },
  { id: "dependencyReadiness", label: "Dependency Readiness", weight: 0.20, defaultValue: 3 },
  { id: "acQuality", label: "Acceptance Criteria Quality", weight: 0.20, defaultValue: 4 },
  { id: "testability", label: "Testability", weight: 0.10, defaultValue: 4 }
];

const techniques = [
  "Planning Poker",
  "Fibonacci Estimation",
  "T-shirt Sizing",
  "Affinity Estimation",
  "Bucket System",
  "Three-point Estimation",
  "PERT",
  "Reference Story Comparison",
  "Complexity-Risk Matrix",
  "Dot Voting",
  "Value vs Effort"
];

const sampleFeature = {
  featureName: "Enable biometric login for mobile app",
  targetRelease: "Sprint 24 / Mobile Experience Release",
  userStory: "As a mobile banking customer, I want to login using fingerprint or face recognition so that I can access my account faster and securely.",
  acceptanceCriteria: "Given a registered mobile banking customer, when biometric login is enabled, then the user can authenticate using supported device biometrics.\nGiven biometric authentication fails three times, when the user retries, then the app falls back to passcode/password login.\nGiven the device biometric configuration changes, when the user opens the app, then biometric login must be re-enabled after successful password authentication.",
  businessOutcome: "Reduce login friction, improve mobile activation, reduce password-reset contacts and increase secure digital engagement.",
  dependenciesText: "Security review, mobile SDK compatibility, QA automation, legal approval and analytics event tracking.",
  effort: 4,
  complexity: 4,
  risk: 3,
  unknowns: 3,
  dependencies: 3,
  riceReach: 50000,
  riceImpact: 2,
  riceConfidence: 80,
  riceEffort: 8,
  businessValue: 8,
  timeCriticality: 7,
  riskReduction: 6,
  jobSize: 8,
  iceImpact: 8,
  iceConfidence: 7,
  iceEase: 5,
  moscow: "Must Have",
  clarity: 4,
  estimateConfidence: 4,
  dependencyReadiness: 3,
  acQuality: 4,
  testability: 4
};

let currentResult = null;
let backlog = JSON.parse(localStorage.getItem("sprintsense-backlog") || "[]");

const $ = (id) => document.getElementById(id);

function createSlider(containerId, factor, min = 1, max = 5) {
  const container = $(containerId);
  const row = document.createElement("div");
  row.className = "slider-row";
  const value = factor.defaultValue || 3;
  row.innerHTML = `
    <div class="slider-top">
      <span>${factor.label}</span>
      <span class="slider-value" id="${factor.id}Value">${value}</span>
    </div>
    <input type="range" min="${min}" max="${max}" value="${value}" id="${factor.id}" aria-label="${factor.label}" />
    ${factor.help ? `<small>${factor.help}</small>` : ""}
  `;
  container.appendChild(row);
  const slider = $(factor.id);
  const valueLabel = $(`${factor.id}Value`);
  slider.addEventListener("input", () => {
    valueLabel.textContent = slider.value;
  });
}

function renderControls() {
  estimateFactors.forEach((factor) => createSlider("estimateSliders", { ...factor, defaultValue: 3 }));
  wsjfFactors.forEach((factor) => createSlider("wsjfSliders", factor, 1, 10));
  iceFactors.forEach((factor) => createSlider("iceSliders", factor, 1, 10));
  readinessFactors.forEach((factor) => createSlider("readinessSliders", factor, 1, 5));

  const techniquesContainer = $("techniques");
  techniques.forEach((name, index) => {
    const label = document.createElement("label");
    label.className = "check-card";
    label.innerHTML = `<input type="checkbox" value="${name}" ${index < 5 ? "checked" : ""}/> ${name}`;
    techniquesContainer.appendChild(label);
  });
}

function getNumber(id) {
  const value = Number($(id).value);
  return Number.isFinite(value) ? value : 0;
}

function getSelectedTechniques() {
  return Array.from(document.querySelectorAll("#techniques input:checked")).map((item) => item.value);
}

function mapToStoryPoints(score) {
  if (score <= 1.3) return 1;
  if (score <= 2.0) return 2;
  if (score <= 2.7) return 3;
  if (score <= 3.4) return 5;
  if (score <= 4.2) return 8;
  if (score <= 4.7) return 13;
  return 21;
}

function getReadinessStatus(score, points) {
  if (points >= 21) {
    return { label: "Split Required", className: "status-blocked" };
  }
  if (score >= 85) {
    return { label: "Ready for Sprint", className: "status-ready" };
  }
  if (score >= 70) {
    return { label: "Minor Refinement", className: "status-refine" };
  }
  if (score >= 50) {
    return { label: "Needs Refinement", className: "status-refine" };
  }
  return { label: "Not Sprint Ready", className: "status-blocked" };
}

function getConfidenceLabel(readinessScore, unknowns, dependencies) {
  if (readinessScore >= 85 && unknowns <= 2 && dependencies <= 2) return "High";
  if (readinessScore >= 70 && unknowns <= 3) return "Medium";
  return "Low";
}

function calculate() {
  const weightedScore = estimateFactors.reduce((sum, factor) => sum + getNumber(factor.id) * factor.weight, 0);
  const points = mapToStoryPoints(weightedScore);

  const riceReach = getNumber("riceReach");
  const riceImpact = getNumber("riceImpact");
  const riceConfidence = getNumber("riceConfidence") / 100;
  const riceEffort = Math.max(getNumber("riceEffort"), 1);
  const riceScore = (riceReach * riceImpact * riceConfidence) / riceEffort;

  const costOfDelay = getNumber("businessValue") + getNumber("timeCriticality") + getNumber("riskReduction");
  const jobSize = Math.max(getNumber("jobSize"), 1);
  const wsjfScore = costOfDelay / jobSize;

  const iceScore = getNumber("iceImpact") * getNumber("iceConfidence") * getNumber("iceEase");

  const readinessWeightedFivePoint = readinessFactors.reduce((sum, factor) => sum + getNumber(factor.id) * factor.weight, 0);
  const readinessScore = readinessWeightedFivePoint * 20;
  const status = getReadinessStatus(readinessScore, points);
  const confidence = getConfidenceLabel(readinessScore, getNumber("unknowns"), getNumber("dependencies"));

  const featureName = $("featureName").value.trim() || "Untitled Feature";
  const selectedTechniques = getSelectedTechniques();
  const moscow = $("moscow").value;
  const shouldSplit = points >= 13;
  const needsSpike = getNumber("unknowns") >= 4 || getNumber("risk") >= 4;
  const blockedSignal = getNumber("dependencies") >= 4 || getNumber("dependencyReadiness") <= 2;

  const recommendationTitle = shouldSplit
    ? "Split before sprint commitment"
    : needsSpike
      ? "Run a spike before final estimation"
      : blockedSignal
        ? "Resolve dependencies before sprint commitment"
        : readinessScore >= 85
          ? "Ready for sprint planning discussion"
          : "Refine before sprint planning";

  const recommendationBody = buildRecommendation({
    points,
    weightedScore,
    readinessScore,
    confidence,
    moscow,
    shouldSplit,
    needsSpike,
    blockedSignal,
    selectedTechniques
  });

  currentResult = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    featureName,
    targetRelease: $("targetRelease").value.trim(),
    userStory: $("userStory").value.trim(),
    acceptanceCriteria: $("acceptanceCriteria").value.trim(),
    businessOutcome: $("businessOutcome").value.trim(),
    dependenciesText: $("dependenciesText").value.trim(),
    points,
    weightedScore: round(weightedScore, 2),
    rice: round(riceScore, 2),
    wsjf: round(wsjfScore, 2),
    ice: round(iceScore, 2),
    moscow,
    readiness: round(readinessScore, 0),
    confidence,
    status,
    recommendationTitle,
    recommendationBody,
    techniques: selectedTechniques,
    createdAt: new Date().toISOString()
  };

  renderResults(currentResult);
  return currentResult;
}

function buildRecommendation({ points, weightedScore, readinessScore, confidence, moscow, shouldSplit, needsSpike, blockedSignal, selectedTechniques }) {
  const lines = [];
  lines.push(`Baseline estimate is ${points} story points with ${confidence.toLowerCase()} confidence. Relative size score: ${weightedScore.toFixed(2)}.`);
  lines.push(`MoSCoW priority is ${moscow}. Sprint readiness is ${Math.round(readinessScore)}%.`);

  if (shouldSplit) {
    lines.push("The story is too large for a clean sprint commitment. Split into smaller vertical slices such as API enablement, UI flow, validation, analytics, and release controls.");
  }

  if (needsSpike) {
    lines.push("A technical spike is recommended because risk or unknowns are high. Use the spike to validate design, architecture, integration and testability assumptions.");
  }

  if (blockedSignal) {
    lines.push("Dependency readiness is weak. Resolve API, security, vendor, design or stakeholder blockers before sprint commitment.");
  }

  if (!shouldSplit && !needsSpike && !blockedSignal) {
    lines.push("Proceed to backlog refinement and use Planning Poker to validate the AI baseline with Developers, QA, UX and Architecture.");
  }

  lines.push(`Recommended facilitation methods: ${selectedTechniques.slice(0, 4).join(", ")}.`);
  return lines.join(" ");
}

function renderResults(result) {
  $("storyPointsResult").textContent = result.points >= 21 ? "Split" : result.points;
  $("storyPointRationale").textContent = result.points >= 21
    ? "This item exceeds the recommended sprint-ready size. Split before commitment."
    : `Relative size score: ${result.weightedScore}. Confidence: ${result.confidence}.`;
  $("riceResult").textContent = formatNumber(result.rice);
  $("wsjfResult").textContent = result.wsjf;
  $("readinessResult").textContent = `${result.readiness}%`;
  $("readinessStatus").textContent = result.status.label;
  $("recommendationTitle").textContent = result.recommendationTitle;
  $("recommendationBody").textContent = result.recommendationBody;
  $("facilitationScript").textContent = buildFacilitationScript(result);
}

function buildFacilitationScript(result) {
  return `Backlog Refinement Script for: ${result.featureName}

1. Product Owner clarifies business outcome:
   ${result.businessOutcome || "Confirm user/business value and expected outcome."}

2. Review acceptance criteria and Definition of Ready:
   - Are acceptance criteria testable?
   - Are dependencies known?
   - Are edge cases captured?

3. Present AI baseline:
   - Suggested story points: ${result.points >= 21 ? "Split Required" : result.points}
   - RICE: ${result.rice}
   - WSJF: ${result.wsjf}
   - ICE: ${result.ice}
   - Sprint Readiness: ${result.readiness}%

4. Facilitate Planning Poker:
   - Ask each team member to estimate silently.
   - Discuss highest and lowest estimates first.
   - Re-estimate after clarification.
   - Confirm final team-owned estimate.

5. Sprint-planning decision:
   ${result.recommendationTitle}. ${result.recommendationBody}`;
}

function saveBacklog() {
  const result = currentResult || calculate();
  backlog.unshift(result);
  localStorage.setItem("sprintsense-backlog", JSON.stringify(backlog));
  renderBacklog();
  showToast("Backlog item saved");
}

function renderBacklog() {
  const tbody = $("backlogTable");
  const sortBy = $("sortBacklog").value;
  const sorted = [...backlog].sort((a, b) => {
    if (sortBy === "wsjf") return b.wsjf - a.wsjf;
    if (sortBy === "rice") return b.rice - a.rice;
    if (sortBy === "readiness") return b.readiness - a.readiness;
    if (sortBy === "points") return b.points - a.points;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No backlog items saved yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted.map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.featureName)}</strong><br><small>${escapeHtml(item.targetRelease || "No release provided")}</small></td>
      <td>${item.points >= 21 ? "Split" : item.points}</td>
      <td>${formatNumber(item.rice)}</td>
      <td>${item.wsjf}</td>
      <td>${escapeHtml(item.moscow)}</td>
      <td>${item.readiness}%</td>
      <td><span class="status-chip ${item.status.className}">${item.status.label}</span></td>
    </tr>
  `).join("");
}

function loadSample() {
  Object.entries(sampleFeature).forEach(([key, value]) => {
    const element = $(key);
    if (element) {
      element.value = value;
      const valueLabel = $(`${key}Value`);
      if (valueLabel) valueLabel.textContent = value;
    }
  });
  calculate();
  document.querySelector("#tool").scrollIntoView({ behavior: "smooth" });
  showToast("Sample feature loaded");
}

function resetForm() {
  $("estimateForm").reset();
  document.querySelectorAll("input[type='range']").forEach((slider) => {
    const label = $(`${slider.id}Value`);
    if (label) label.textContent = slider.value;
  });
  currentResult = null;
  $("storyPointsResult").textContent = "—";
  $("storyPointRationale").textContent = "Run an estimate to generate the story-point baseline.";
  $("riceResult").textContent = "—";
  $("wsjfResult").textContent = "—";
  $("readinessResult").textContent = "—";
  $("readinessStatus").textContent = "Readiness status will appear here.";
  $("recommendationTitle").textContent = "Awaiting feature details";
  $("recommendationBody").textContent = "The recommendation will include split guidance, risk signals, prioritization and next action.";
  $("facilitationScript").textContent = "Generate an estimate to create a facilitation script for backlog refinement.";
  showToast("Workspace reset");
}

function exportJson() {
  const data = backlog.length ? backlog : [currentResult || calculate()];
  downloadFile("sprintsense-backlog.json", JSON.stringify(data, null, 2), "application/json");
}

function exportCsv() {
  if (!backlog.length) {
    showToast("No saved backlog items to export");
    return;
  }
  const headers = ["Feature", "Target Release", "Story Points", "RICE", "WSJF", "ICE", "MoSCoW", "Readiness", "Status", "Confidence", "Recommendation"];
  const rows = backlog.map((item) => [
    item.featureName,
    item.targetRelease,
    item.points >= 21 ? "Split" : item.points,
    item.rice,
    item.wsjf,
    item.ice,
    item.moscow,
    `${item.readiness}%`,
    item.status.label,
    item.confidence,
    item.recommendationTitle
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
  downloadFile("sprintsense-backlog.csv", csv, "text/csv");
}

function copyScript() {
  const text = $("facilitationScript").textContent;
  navigator.clipboard.writeText(text).then(() => showToast("Facilitation script copied"));
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function showToast(message) {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2200);
}

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function formatNumber(value) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function csvEscape(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function bindEvents() {
  $("estimateForm").addEventListener("submit", (event) => {
    event.preventDefault();
    calculate();
    document.querySelector("#resultsSection").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("saveBacklogBtn").addEventListener("click", saveBacklog);
  $("resetBtn").addEventListener("click", resetForm);
  $("loadSampleBtn").addEventListener("click", loadSample);
  $("heroEstimateBtn").addEventListener("click", () => document.querySelector("#tool").scrollIntoView({ behavior: "smooth" }));
  $("scrollToToolBtn").addEventListener("click", () => document.querySelector("#tool").scrollIntoView({ behavior: "smooth" }));
  $("downloadJsonBtn").addEventListener("click", exportJson);
  $("exportCsvBtn").addEventListener("click", exportCsv);
  $("sortBacklog").addEventListener("change", renderBacklog);
  $("clearBacklogBtn").addEventListener("click", () => {
    backlog = [];
    localStorage.removeItem("sprintsense-backlog");
    renderBacklog();
    showToast("Backlog cleared");
  });
  $("copyScriptBtn").addEventListener("click", copyScript);
}

renderControls();
bindEvents();
renderBacklog();
