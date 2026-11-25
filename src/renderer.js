async function syncAppVersion() {
  try {
    const release = await window.RushIDAPI.getAppReleaseInfo();
    const version = release?.version || await window.RushIDAPI.getAppVersion();
    const releaseTitle = release?.releaseTitle || "";
    const label = document.getElementById("appVersionLabel");
    if (label) label.textContent = releaseTitle ? `v${version} — ${releaseTitle}` : `v${version}`;
    document.title = `Rush ID Maker v${version}`;
    logEvent("INFO", "APP", "Application release metadata synchronized", { version, releaseTitle });
  } catch (error) {
    logEvent("WARN", "APP", "Could not synchronize application version", { error: error.message || String(error) });
  }
}
const $ = id => document.getElementById(id);

const state = {
  items: [],
  currentSheet: 0,
  spacingMode: "borderless",
  sourceImage: null,
  sourceUrl: null,
  sourceFileName: "",
  sourceWidth: 0,
  sourceHeight: 0,
  processedImage: null,
  processedUrl: null,
  matteEdits: [],
  matteAppliedCount: 0,
  matteTool: "pan",
  matteDrawing: false,
  previewZoom: 1,
  previewPanX: 0,
  previewPanY: 0,
  previewPanning: false,
  previewPanStartX: 0,
  previewPanStartY: 0,
  previewPanOriginX: 0,
  previewPanOriginY: 0,
  hasTransparentMatte: false,
  backgroundBusy: false,
  backgroundMode: "white",
  backgroundChoice: "remove",
  backgroundEngine: "modnet",
  edgeCleanup: 0.5,
  protectSubjectCore: true,
  backgroundColor: "#ffffff",
  editor: { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0, saturation: 0 },
  framingHistory: [],
  framingHistoryIndex: -1,
  framingPanMode: true,
  framingPanning: false,
  framingPanStartX: 0,
  framingPanStartY: 0,
  framingPanOriginX: 0,
  framingPanOriginY: 0,
  faceSafe: false,
  faceGuide: null,
  detectedFaces: [],
  eyeLineY: null,
  detectorBusy: false,
  framingQuality: null,
  faceAnalysis: null,
  photoQuality: null,
  reviewGuides: false,
  reviewAnalysisCompleted: false,
  showGuides: true,
  jobSession: null,
  adminToken: null,
  printers: [],
  printerProfiles: [],
  selectedPrinter: "",
  printing: false,
  printPreviewSheet: 0,
  reprintReviewPending: false,
  reprintContext: null,
  pendingReturningCustomer: null,
  assetPersistence: { jobId: "", sourceToken: null, processedToken: null }
};

const { calculateLayout, templates: ID_TEMPLATES, planFaceSafeCrop, planHeadPositionedCrop, evaluateFramingQuality, analyzeFace, analyzePhotoQuality, buildFramingRules, buildGuideGeometry, detectFace, removeBackground } = window.RushIDAPI;
const { calculateFramingCrop, panOffsetDelta, getFramingZoomLimits, constrainFramingPan, planAutoFrameTransform } = window.RushIDAPI;
const { createJobSession, updateCustomer, updateSource, customerLabel } = requireJobSessionModule();

function clonePlain(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function deepFreezePlain(value) {
  if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const child of Object.values(value)) deepFreezePlain(child);
  return value;
}

function createWorkingJobId(kind = "JOB") {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 17);
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "0");
  return `JOB-${kind}-${stamp}-${suffix}`;
}

function clearReprintContext() {
  state.reprintContext = null;
  state.reprintReviewPending = false;
}

function beginReprintContext(sourceRecord) {
  const sourceJobId = String(sourceRecord?.jobId || "").trim();
  if (!sourceJobId) throw new Error("A valid historical source job is required for reprint.");
  const activeJobId = createWorkingJobId("RP");
  if (activeJobId === sourceJobId) throw new Error("Reprint working identity must differ from the historical source job.");
  state.reprintContext = {
    mode: "REPRINT",
    sourceJobId,
    sourceCreatedAt: sourceRecord?.createdAt || null,
    activeJobId,
    startedAt: new Date().toISOString(),
    sourceRecord: deepFreezePlain(clonePlain(sourceRecord))
  };
  state.pendingReturningCustomer = null;
  return state.reprintContext;
}

function getWritableJobId() {
  const jobId = String(state.jobSession?.jobId || "").trim();
  if (!jobId) return "";
  const context = state.reprintContext;
  if (context?.mode === "REPRINT") {
    if (!context.activeJobId || jobId !== context.activeJobId || jobId === context.sourceJobId) {
      throw new Error("REPRINT_SOURCE_MUTATION_BLOCKED");
    }
  }
  return jobId;
}

function reprintAuditSnapshot() {
  const context = state.reprintContext;
  if (context?.mode !== "REPRINT") return null;
  return {
    mode: "REPRINT",
    sourceJobId: context.sourceJobId,
    sourceCreatedAt: context.sourceCreatedAt,
    activeJobId: context.activeJobId,
    startedAt: context.startedAt
  };
}

const PACKAGE_PRESETS_KEY = "rush-id-maker.package-presets.v1";
const PACKAGE_PRESETS_LIMIT = 50;
const CUSTOMER_PERSIST_DEBOUNCE_MS = 650;

class JobPersistenceCoordinator {
  constructor(delayMs = CUSTOMER_PERSIST_DEBOUNCE_MS) {
    this.delayMs = delayMs;
    this.timer = null;
    this.pending = null;
  }

  schedule(status = "active", options = {}) {
    if (this.timer) clearTimeout(this.timer);
    this.pending = { status, options: { ...options } };
    this.timer = setTimeout(() => {
      this.flush().catch(error => {
        logEvent("WARN", "PERSISTENCE", "Debounced job persistence failed", { error: error.message || String(error) });
      });
    }, this.delayMs);
  }

  cancel() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.pending = null;
  }

  async flush() {
    const request = this.pending;
    if (!request) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.pending = null;
    return persistJobHistory(request.status, { ...request.options, coalesced: true });
  }
}

const jobPersistence = new JobPersistenceCoordinator();

function requireJobSessionModule() {
  // Browser-safe copy of the small pure job-session model. Kept local to renderer until the persistence layer is introduced.
  return {
    createJobSession(overrides = {}) {
      const now = new Date().toISOString();
      return { schemaVersion: 1, jobId: overrides.jobId || `JOB-${now.replace(/[-:TZ.]/g, '').slice(0, 14)}`, createdAt: now, customer: { name: String(overrides.customer?.name || '').trim(), mobile: String(overrides.customer?.mobile || '').trim(), reference: String(overrides.customer?.reference || '').trim() }, source: { fileName: '', width: 0, height: 0 } };
    },
    updateCustomer(session, fields = {}) { session.customer = { name: String(fields.name ?? session.customer.name).trim(), mobile: String(fields.mobile ?? session.customer.mobile).trim(), reference: String(fields.reference ?? session.customer.reference).trim() }; return session; },
    updateSource(session, source = {}) { session.source = { fileName: String(source.fileName || '').trim(), width: Number(source.width || 0), height: Number(source.height || 0) }; return session; },
    customerLabel(session) { return session?.customer?.name || 'Walk-in Customer'; }
  };
}

const SESSION_STORAGE_KEY = "rush-id-maker.renderer-session-id.v1";
const SESSION_ID = (() => {
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const created = `SESSION-${new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return `SESSION-${new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}`;
  }
})();
async function logEvent(level, category, message, meta = null) {
  window.DiagnosticMonitor.emit(level, category, message, { sessionId: SESSION_ID, ...(meta || {}) });
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function uiViewportCheckpoint(width) {
  const w = Math.round(Number(width) || 0);
  if (w <= 760) return "compact";
  if (w <= 1120) return "stacked-side-rail";
  if (w <= 1280) return "scaled-desktop";
  return "wide-desktop";
}
let lastUiViewportKey = "";
function logUiViewport(reason = "change") {
  const payload = {
    reason,
    width: Math.round(window.innerWidth || 0),
    height: Math.round(window.innerHeight || 0),
    devicePixelRatio: Number((window.devicePixelRatio || 1).toFixed(2)),
    screenWidth: Math.round(window.screen?.width || 0),
    screenHeight: Math.round(window.screen?.height || 0),
    checkpoint: uiViewportCheckpoint(window.innerWidth)
  };
  const key = `${payload.width}|${payload.height}|${payload.devicePixelRatio}|${payload.checkpoint}`;
  if (reason === "resize" && key === lastUiViewportKey) return;
  lastUiViewportKey = key;
  logEvent("INFO", "UI_VIEWPORT", "UI viewport checkpoint", payload);
}


function resetPackage() {
  logEvent("INFO", "LAYOUT", "Package cleared");
  state.items.length = 0;
  state.currentSheet = 0;
}

function readPackagePresets() {
  try {
    const raw = localStorage.getItem(PACKAGE_PRESETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(item => item && typeof item === "object").slice(0, PACKAGE_PRESETS_LIMIT);
  } catch {
    return [];
  }
}

function writePackagePresets(presets) {
  try {
    localStorage.setItem(PACKAGE_PRESETS_KEY, JSON.stringify(presets.slice(0, PACKAGE_PRESETS_LIMIT)));
    return true;
  } catch {
    return false;
  }
}

function renderPackagePresetSelect() {
  const select = $("packagePresetSelect");
  if (!select) return;
  const current = select.value;
  const presets = readPackagePresets();
  select.innerHTML = '<option value="">Choose a saved package…</option>' + presets.map(p => {
    const copies = Array.isArray(p.items) ? p.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0) : 0;
    return `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} · ${copies} copies</option>`;
  }).join("");
  if (presets.some(p => p.id === current)) select.value = current;
}

function savePackagePreset() {
  const name = String($("packagePresetName")?.value || "").trim();
  if (!state.items.length) {
    setMessage("Add at least one photo size before saving a package preset.", true);
    return;
  }
  if (!name) {
    $("packagePresetName")?.focus();
    setMessage("Enter a name for the package preset.", true);
    return;
  }
  try {
    const normalized = window.RushIDAPI.normalizePackagePreset({
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      items: state.items,
      margin: Number($("margin").value),
      gap: Number($("gap").value),
      spacingMode: state.spacingMode,
      rotate: $("rotate").value || "smart"
    });
    const presets = readPackagePresets();
    const duplicateIndex = presets.findIndex(p => p.name.toLowerCase() === normalized.name.toLowerCase());
    if (duplicateIndex >= 0) normalized.id = presets[duplicateIndex].id;
    if (duplicateIndex >= 0) presets[duplicateIndex] = normalized;
    else presets.unshift(normalized);
    if (!writePackagePresets(presets)) throw new Error("Could not save the package preset locally.");
    $("packagePresetName").value = "";
    renderPackagePresetSelect();
    $("packagePresetSelect").value = normalized.id;
    $("packagePresetStatus").textContent = `Saved “${normalized.name}” locally.`;
    logEvent("INFO", "LAYOUT", "Package preset saved", { name: normalized.name, totalCopies: normalized.items.reduce((sum, item) => sum + item.quantity, 0) });
  } catch (error) {
    setMessage(error.message || "Could not save package preset.", true);
  }
}

function loadPackagePreset() {
  const id = $("packagePresetSelect")?.value;
  if (!id) { setMessage("Choose a saved package preset first.", true); return; }
  const preset = readPackagePresets().find(item => item.id === id);
  if (!preset) { renderPackagePresetSelect(); setMessage("That package preset is no longer available.", true); return; }
  try {
    const normalized = window.RushIDAPI.normalizePackagePreset(preset);
    state.items = normalized.items.map(item => ({ ...item }));
    $("margin").value = String(normalized.margin);
    $("gap").value = String(normalized.gap);
    $("rotate").value = normalized.rotate;
    setLayoutSpacingMode(normalized.spacingMode);
    state.currentSheet = 0;
    invalidateFrom(4);
    persistLayoutSnapshot();
    render();
    $("packagePresetStatus").textContent = `Loaded “${normalized.name}”.`;
    logEvent("INFO", "LAYOUT", "Package preset loaded", { name: normalized.name, totalCopies: normalized.items.reduce((sum, item) => sum + item.quantity, 0) });
  } catch (error) {
    setMessage(error.message || "Could not load package preset.", true);
  }
}

function deletePackagePreset() {
  const select = $("packagePresetSelect");
  const id = select?.value;
  if (!id) { setMessage("Choose a saved package preset first.", true); return; }
  const presets = readPackagePresets();
  const target = presets.find(item => item.id === id);
  if (!target) { renderPackagePresetSelect(); return; }
  const next = presets.filter(item => item.id !== id);
  if (!writePackagePresets(next)) { setMessage("Could not delete the package preset.", true); return; }
  renderPackagePresetSelect();
  $("packagePresetStatus").textContent = `Deleted “${target.name}”.`;
  logEvent("INFO", "LAYOUT", "Package preset deleted", { name: target.name });
}

function setEyeLine(value) {
  state.eyeLineY = Number.isFinite(Number(value)) ? Number(value) : null;
  $("eyeLine").value = state.eyeLineY == null ? "" : state.eyeLineY.toFixed(3);
}

function applyDetectedFraming(message = "Face framing applied.") {
  if (!state.faceGuide) {
    setMessage("Detect a face or enter a face guide before auto framing.", true);
    return;
  }
  state.faceSafe = true;
  invalidateFrom(3);
  $("faceSafe").checked = true;
  $("faceGuidePanel").textContent = message;
  render();
}


function normalizeOrientationMode(value) {
  return ["auto", "portrait", "landscape"].includes(value) ? value : "auto";
}

function orientedDimensions(width, height, mode) {
  const w = Number(width);
  const h = Number(height);
  const orientation = normalizeOrientationMode(mode);
  if (!(w > 0 && h > 0)) return { width: w, height: h };
  if (orientation === "portrait" && w > h) return { width: h, height: w };
  if (orientation === "landscape" && h > w) return { width: h, height: w };
  return { width: w, height: h };
}
function inchesFromTemplate(template) {
  return {
    width: Number(template.widthIn.toFixed(4)),
    height: Number(template.heightIn.toFixed(4))
  };
}

const CUSTOM_ID_TEMPLATES_KEY = "rush-id-maker.custom-id-templates.v1";
const CUSTOM_ID_TEMPLATES_LIMIT = 100;
let customTemplateEditingId = null;

function customTemplateToInches(value, unit) {
  const n = Number(value);
  if (!(n > 0) || !Number.isFinite(n)) throw new RangeError("Template dimensions must be positive numbers.");
  if (unit === "cm") return n / 2.54;
  if (unit === "mm") return n / 25.4;
  return n;
}

function normalizeCustomTemplate(data = {}) {
  const name = String(data.name || "").trim();
  const unit = String(data.unit || "in").trim().toLowerCase();
  const category = String(data.category || "Custom").trim() || "Custom";
  if (!name) throw new TypeError("Template name is required.");
  if (!["in", "cm", "mm"].includes(unit)) throw new TypeError("Choose inches, centimeters, or millimeters.");

  // Accept both the editable input shape (width/height) and the canonical
  // persisted shape (widthIn/heightIn + sourceWidth/sourceHeight). v0.12.28
  // wrote canonical templates to localStorage, then tried to read them back
  // as if they still contained width/height. That made every saved custom
  // template fail normalization and disappear from the template list.
  const storedWidth = Number(data.sourceWidth);
  const storedHeight = Number(data.sourceHeight);
  const widthIn = Number(data.widthIn);
  const heightIn = Number(data.heightIn);
  const hasSourceDimensions = Number.isFinite(storedWidth) && storedWidth > 0 && Number.isFinite(storedHeight) && storedHeight > 0;
  const hasCanonicalInches = Number.isFinite(widthIn) && widthIn > 0 && Number.isFinite(heightIn) && heightIn > 0;
  const width = data.width != null ? Number(data.width) : (hasSourceDimensions ? storedWidth : (hasCanonicalInches ? (unit === "cm" ? widthIn * 2.54 : unit === "mm" ? widthIn * 25.4 : widthIn) : NaN));
  const height = data.height != null ? Number(data.height) : (hasSourceDimensions ? storedHeight : (hasCanonicalInches ? (unit === "cm" ? heightIn * 2.54 : unit === "mm" ? heightIn * 25.4 : heightIn) : NaN));
  if (!(width > 0) || !(height > 0) || !Number.isFinite(width) || !Number.isFinite(height)) throw new RangeError("Template width and height must be greater than zero.");
  if (width > 100 || height > 100) throw new RangeError("Template dimensions cannot exceed 100 units.");
  const normalizedWidthIn = hasCanonicalInches && data.width == null && data.height == null ? widthIn : customTemplateToInches(width, unit);
  const normalizedHeightIn = hasCanonicalInches && data.width == null && data.height == null ? heightIn : customTemplateToInches(height, unit);
  return {
    id: String(data.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    name, widthIn: normalizedWidthIn, heightIn: normalizedHeightIn,
    description: String(data.description || `Custom ${width} × ${height} ${unit}`),
    category, unit,
    orientation: Math.abs(normalizedWidthIn - normalizedHeightIn) < 1e-10 ? "square" : (normalizedWidthIn < normalizedHeightIn ? "portrait" : "landscape"),
    tags: ["custom", category.toLowerCase(), `${width}x${height}`], advisory: false, custom: true,
    sourceWidth: width, sourceHeight: height
  };
}

function readCustomIDTemplates() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOM_ID_TEMPLATES_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, CUSTOM_ID_TEMPLATES_LIMIT).map(normalizeCustomTemplate);
  } catch { return []; }
}

function writeCustomIDTemplates(items) {
  try { localStorage.setItem(CUSTOM_ID_TEMPLATES_KEY, JSON.stringify(items.slice(0, CUSTOM_ID_TEMPLATES_LIMIT))); return true; } catch { return false; }
}

function availableIDTemplates() {
  const builtIn = Array.isArray(window.RushIDAPI.listIDTemplates?.()) ? window.RushIDAPI.listIDTemplates() : ID_TEMPLATES;
  return [...builtIn, ...readCustomIDTemplates()];
}

function populateTemplates(preferredId = null) {
  const select = $("template");
  if (!select) return;
  select.innerHTML = "";
  const templates = availableIDTemplates();
  const groups = new Map();
  templates.forEach(template => {
    const category = template.category || "Other";
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(template);
  });
  for (const [category, entries] of groups) {
    const group = document.createElement("optgroup");
    group.label = category;
    entries.forEach(template => {
      const option = document.createElement("option");
      option.value = template.id;
      option.textContent = template.name;
      if (template.advisory) option.textContent += " · verify requirements";
      if (template.custom) option.textContent += " · custom";
      group.appendChild(option);
    });
    select.appendChild(group);
  }
  const custom = document.createElement("option");
  custom.value = "custom";
  custom.textContent = "Custom size (one-time)";
  select.appendChild(custom);
  const target = preferredId && templates.some(t => t.id === preferredId) ? preferredId : (templates.some(t => t.id === "two-inch") ? "two-inch" : templates[0]?.id || "custom");
  // Setting the value after all optgroups/options are attached is important for
  // newly-created custom templates. Keep an explicit verification here so a
  // silent DOM selection failure cannot leave the UI on the previous template.
  select.value = target;
  if (select.value !== target && target !== "custom") {
    const targetOption = [...select.options].find(option => option.value === target);
    if (targetOption) select.selectedIndex = targetOption.index;
  }
  updateTemplateInfo();
  syncCustomTemplateBuilder();
}

function selectedTemplate() {
  return availableIDTemplates().find(template => template.id === $("template")?.value) || null;
}

function getActiveIDTemplate() {
  return getCustomTemplateDraft() || selectedTemplate();
}

function syncCustomTemplateBuilder() {
  const template = selectedTemplate();
  const name = $("customTemplateName");
  const width = $("customTemplateWidth");
  const height = $("customTemplateHeight");
  const unit = $("customTemplateUnit");
  const category = $("customTemplateCategory");
  const deleteButton = $("deleteCustomTemplate");
  const status = $("customTemplateStatus");
  if (!name || !width || !height || !unit || !category) return;
  if (template?.custom) {
    customTemplateEditingId = template.id;
    const factor = template.unit === "cm" ? 2.54 : template.unit === "mm" ? 25.4 : 1;
    name.value = template.name;
    width.value = (template.widthIn * factor).toFixed(2).replace(/\.00$/, "");
    height.value = (template.heightIn * factor).toFixed(2).replace(/\.00$/, "");
    unit.value = template.unit;
    category.value = template.category;
    if (deleteButton) deleteButton.disabled = false;
    if (status) status.textContent = "Editing the selected custom template. Save updates this template.";
  } else {
    customTemplateEditingId = null;
    if (deleteButton) deleteButton.disabled = true;
    if (status) status.textContent = "New custom template. Save creates a new template.";
  }
}

function saveCustomIDTemplate() {
  try {
    const templates = readCustomIDTemplates();
    const editing = customTemplateEditingId ? templates.find(item => item.id === customTemplateEditingId) : null;
    const requestedName = String($("customTemplateName")?.value || "").trim();
    const duplicateName = templates.find(item => item.name.toLowerCase() === requestedName.toLowerCase() && item.id !== customTemplateEditingId);
    if (duplicateName) {
      throw new Error(`A custom template named “${duplicateName.name}” already exists. Choose a different name or select that template to edit it.`);
    }

    const template = normalizeCustomTemplate({
      id: editing?.id,
      name: requestedName,
      width: $("customTemplateWidth")?.value,
      height: $("customTemplateHeight")?.value,
      unit: $("customTemplateUnit")?.value,
      category: $("customTemplateCategory")?.value
    });

    if (editing) {
      const existingIndex = templates.findIndex(item => item.id === editing.id);
      if (existingIndex < 0) throw new Error("The selected template no longer exists. Start a new template.");
      templates[existingIndex] = template;
    } else {
      templates.unshift(template);
    }

    if (!writeCustomIDTemplates(templates)) throw new Error("Could not save the custom template locally.");
    customTemplateEditingId = template.id;
    populateTemplates(template.id);
    const templateSelect = $("template");
    if (!templateSelect || templateSelect.value !== template.id) {
      throw new Error("The template was saved, but could not be selected. Please reopen the template list and try again.");
    }
    const builder = $("customTemplateBuilder");
    if (builder) builder.open = true;
    updateTemplateInfo();
    syncCustomTemplateBuilder();
    useSelectedTemplate();
    invalidateFrom(3);
    renderFramingWorkspace();
    renderPackageTemplateSummary();
    $("customTemplateStatus").textContent = `${editing ? "Updated" : "Saved"} “${template.name}” and selected it for this job.`;
    setMessage(`Custom template “${template.name}” ${editing ? "updated" : "saved"}.`, false);
    logEvent("INFO", "TEMPLATE", editing ? "Custom ID template updated" : "Custom ID template saved", { id: template.id, name: template.name, widthIn: template.widthIn, heightIn: template.heightIn });
  } catch (error) { setMessage(error.message || "Could not save custom template.", true); }
}

function startNewCustomTemplate() {
  customTemplateEditingId = null;
  const templateSelect = $("template");
  if (templateSelect) templateSelect.value = "custom";
  const builder = $("customTemplateBuilder");
  if (builder) builder.open = true;
  $("customTemplateName").value = "";
  $("customTemplateWidth").value = "";
  $("customTemplateHeight").value = "";
  $("customTemplateUnit").value = "mm";
  $("customTemplateCategory").value = "Custom";
  $("deleteCustomTemplate").disabled = true;
  $("customTemplateStatus").textContent = "New custom template. Save creates a new template.";
  setMessage("New custom template ready. Enter its name and dimensions, then save it.", false);
}

function deleteCustomIDTemplate() {
  const template = selectedTemplate();
  if (!template?.custom) { setMessage("Select a saved custom template before deleting it.", true); return; }
  if (!window.confirm(`Delete the custom template “${template.name}”?`)) return;
  const templates = readCustomIDTemplates().filter(item => item.id !== template.id);
  if (!writeCustomIDTemplates(templates)) { setMessage("Could not delete the custom template.", true); return; }
  customTemplateEditingId = null;
  populateTemplates("two-inch");
  useSelectedTemplate();
  invalidateFrom(3);
  syncOrientationCards();
  renderFramingWorkspace();
  renderPackageTemplateSummary();
  $("customTemplateStatus").textContent = `Deleted “${template.name}”.`;
  setMessage(`Custom template “${template.name}” deleted.`, false);
  logEvent("INFO", "TEMPLATE", "Custom ID template deleted", { id: template.id, name: template.name });
}

function updateTemplateInfo() {
  const template = selectedTemplate();
  const info = $("templateInfo");

  if (!template) {
    info.textContent = "Custom size. Enter width and height below.";
    return;
  }

  const advisory = template.advisory ? " Verify the destination authority's requirements before use." : "";
  const orientation = template.orientation === "square" ? "square" : template.orientation;
  info.textContent =
    `${template.description} — ${template.widthIn.toFixed(3)} × ${template.heightIn.toFixed(3)} in · ${orientation} · ${template.unit}${advisory}`;
}

function useSelectedTemplate() {
  const template = getActiveIDTemplate();
  if (!template) {
    $("width").focus();
    setMessage("Custom size selected. Enter width and height manually.", false);
    return;
  }

  const size = orientedDimensions(template.widthIn, template.heightIn, $("photoOrientation").value);
  $("width").value = String(size.width);
  $("height").value = String(size.height);
  setMessage(`${template.name} loaded as ${normalizeOrientationMode($("photoOrientation").value)} orientation.`, false);
}

function syncGuideToggleControls() {
  if ($("livePreviewGuides")) $("livePreviewGuides").checked = !!state.reviewGuides;
  if ($("showGuides")) $("showGuides").checked = !!state.showGuides;
  if ($("framingGuidesQuick")) $("framingGuidesQuick").checked = !!state.showGuides;
  if ($("guideLegend")) $("guideLegend").hidden = !state.showGuides;
}

function setReviewGuidesVisible(visible, source = "step2") {
  const next = !!visible;
  const changed = state.reviewGuides !== next;
  state.reviewGuides = next;
  syncGuideToggleControls();
  if (changed) logEvent("INFO", "GUIDES", "Step 2 guide visibility changed", { visible: next, source, guidesAvailable: !!state.faceGuide });
  renderLivePreview();
}

function setFramingGuidesVisible(visible, source = "step3") {
  const next = !!visible;
  const changed = state.showGuides !== next;
  state.showGuides = next;
  syncGuideToggleControls();
  if (changed) logEvent("INFO", "GUIDES", "Step 3 guide visibility changed", { visible: next, source, guidesAvailable: !!state.faceGuide });
  renderFramingWorkspace();
  renderFramingQuality();
}

function drawFramingGuides(canvas, crop, { visible = state.showGuides } = {}) {
  if (!visible || !state.faceGuide || !buildGuideGeometry) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const geometry = buildGuideGeometry({
    face: state.faceGuide,
    eyeLineY: state.eyeLineY,
    targetEyeLine: Number($("targetEyeLine")?.value || 0.40),
    crop,
    width: w,
    height: h,
    sourceWidth: state.sourceWidth,
    sourceHeight: state.sourceHeight,
    headroom: 0.18
  });

  ctx.save();
  // v0.12.51: thin, readable on-screen guides. Canvas dimensions are backing pixels,
  // so this resolves to roughly a 1–1.5 CSS-pixel stroke at normal DPR values.
  ctx.lineWidth = Math.max(1, Math.round(Math.min(w, h) * 0.0025));
  ctx.setLineDash([Math.max(6, w * 0.012), Math.max(4, w * 0.007)]);

  if (geometry.face) {
    ctx.strokeStyle = "#f2b134";
    ctx.strokeRect(geometry.face.x, geometry.face.y, geometry.face.width, geometry.face.height);
  }

  if (Number.isFinite(geometry.detectedEyeY)) {
    ctx.strokeStyle = "#1264a3";
    ctx.beginPath(); ctx.moveTo(0, geometry.detectedEyeY); ctx.lineTo(w, geometry.detectedEyeY); ctx.stroke();
  }

  if (Number.isFinite(geometry.targetEyeY)) {
    ctx.strokeStyle = "#1b7f3a";
    ctx.beginPath(); ctx.moveTo(0, geometry.targetEyeY); ctx.lineTo(w, geometry.targetEyeY); ctx.stroke();
  }

  ctx.strokeStyle = "#7a4aa8";
  ctx.beginPath(); ctx.moveTo(geometry.centerX, 0); ctx.lineTo(geometry.centerX, h); ctx.stroke();

  if (Number.isFinite(geometry.headroomY)) {
    ctx.strokeStyle = "#c24a2a";
    ctx.beginPath(); ctx.moveTo(0, geometry.headroomY); ctx.lineTo(w, geometry.headroomY); ctx.stroke();
  }

  ctx.setLineDash([]);
  ctx.font = `${Math.max(10, Math.round(w * 0.018))}px Arial`;
  ctx.textBaseline = "top";
  const labels = [];
  if (geometry.face) labels.push(["FACE", geometry.face.x + 4, Math.max(2, geometry.face.y + 4), "#f2b134"]);
  if (Number.isFinite(geometry.detectedEyeY)) labels.push(["EYE", 4, Math.max(2, geometry.detectedEyeY - 16), "#1264a3"]);
  if (Number.isFinite(geometry.targetEyeY)) labels.push(["TARGET", 4, Math.min(h - 16, geometry.targetEyeY + 3), "#1b7f3a"]);
  labels.forEach(([text, x, y, fill]) => {
    const metrics = ctx.measureText(text);
    ctx.fillStyle = "rgba(23,33,43,.82)";
    ctx.fillRect(x - 2, y - 1, metrics.width + 6, 14);
    ctx.fillStyle = fill;
    ctx.fillText(text, x + 1, y);
  });
  ctx.restore();
}

function getBackgroundFill() {
  const mode = state.backgroundMode;
  if (mode === "lightblue") return "#dcecff";
  if (mode === "lightgray") return "#e9edf1";
  if (mode === "custom") return state.backgroundColor || "#ffffff";
  return "#ffffff";
}

function currentFramingRules() {
  return buildFramingRules ? buildFramingRules(selectedTemplate(), {
    targetEyeLine: Number($("targetEyeLine")?.value || 0.40)
  }) : null;
}

function getCurrentFramingZoomLimits() {
  const image = state.processedImage || state.sourceImage;
  const dims = getFramingCanvasDimensions();
  if (!image || !dims || !state.faceGuide || !state.faceSafe || !getFramingZoomLimits) {
    return { min: 1, max: 5, recommendedMin: 1, constrained: false };
  }
  return getFramingZoomLimits({
    sourceWidth: image.naturalWidth, sourceHeight: image.naturalHeight,
    targetWidth: dims.width, targetHeight: dims.height,
    face: state.faceGuide, eyeLineY: state.eyeLineY,
    targetEyeLine: Number($("targetEyeLine")?.value || 0.40),
    rules: currentFramingRules(), maxZoom: 5
  });
}

function syncFramingZoomControls() {
  const limits = getCurrentFramingZoomLimits();
  if ($("zoom")) {
    $("zoom").max = String(Number(limits.max || 5).toFixed(2));
    $("zoom").min = String(Number(limits.min || 1).toFixed(2));
    $("zoom").value = String(state.editor.zoom);
  }
  if ($("framingZoomIn")) $("framingZoomIn").disabled = state.editor.zoom >= limits.max - 1e-8;
  if ($("framingZoomOut")) $("framingZoomOut").disabled = state.editor.zoom <= limits.min + 1e-8;
  return limits;
}

// Apply safety constraints only after an explicit operator framing change.
// Rendering itself must remain side-effect free.
function constrainCurrentFramingTransform() {
  const image = state.processedImage || state.sourceImage;
  const dims = getFramingCanvasDimensions();
  const limits = getCurrentFramingZoomLimits();
  const previousZoom = Number(state.editor.zoom) || 1;
  const previousX = Number(state.editor.offsetX) || 0;
  const previousY = Number(state.editor.offsetY) || 0;
  state.editor.zoom = Math.max(limits.min, Math.min(limits.max, previousZoom));

  if (image && dims && state.faceGuide && state.faceSafe && constrainFramingPan) {
    const constrained = constrainFramingPan({
      sourceWidth: image.naturalWidth, sourceHeight: image.naturalHeight,
      targetWidth: dims.width, targetHeight: dims.height,
      face: state.faceGuide, eyeLineY: state.eyeLineY,
      targetEyeLine: Number($("targetEyeLine")?.value || 0.40),
      faceSafe: true, zoom: state.editor.zoom,
      offsetX: state.editor.offsetX, offsetY: state.editor.offsetY,
      rules: currentFramingRules(), maxZoom: 5
    });
    state.editor.offsetX = constrained.offsetX;
    state.editor.offsetY = constrained.offsetY;
  } else {
    state.editor.offsetX = Math.max(-1, Math.min(1, previousX));
    state.editor.offsetY = Math.max(-1, Math.min(1, previousY));
  }
  syncFramingZoomControls();
  return Math.abs(previousZoom - state.editor.zoom) > 1e-8 ||
    Math.abs(previousX - state.editor.offsetX) > 1e-8 ||
    Math.abs(previousY - state.editor.offsetY) > 1e-8;
}

function drawPhotoCover(canvas, image, slot, { showGuides = state.showGuides } = {}) {
  const ctx = canvas.getContext("2d");
  const cw = canvas.width;
  const ch = canvas.height;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = state.processedImage && image === state.processedImage ? getBackgroundFill() : "#e9edf1";
  ctx.fillRect(0, 0, cw, ch);
  if (!image) return;

  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  if (!(iw > 0 && ih > 0)) return;

  const targetRatio = slot.w / slot.h;
  const sourceRatio = iw / ih;

  // Base crop is the largest centered rectangle with the requested aspect.
  let baseW = iw;
  let baseH = ih;
  if (sourceRatio > targetRatio) {
    baseW = ih * targetRatio;
  } else {
    baseH = iw / targetRatio;
  }

  const zoom = Math.max(1, Number(state.editor.zoom) || 1);
  let cropX;
  let cropY;
  let cropW;
  let cropH;

  try {
    const framing = calculateFramingCrop({
      sourceWidth: iw,
      sourceHeight: ih,
      targetWidth: slot.w,
      targetHeight: slot.h,
      face: state.faceGuide,
      eyeLineY: state.eyeLineY,
      targetEyeLine: Number($('targetEyeLine')?.value || 0.40),
      faceSafe: state.faceSafe,
      zoom,
      offsetX: state.editor.offsetX,
      offsetY: state.editor.offsetY,
      rules: currentFramingRules(),
      maxZoom: 5
    });
    cropX = framing.crop.x;
    cropY = framing.crop.y;
    cropW = framing.crop.width;
    cropH = framing.crop.height;

    if (![cropX, cropY, cropW, cropH].every(Number.isFinite) || cropW <= 0 || cropH <= 0) {
      throw new Error("Calculated crop is invalid.");
    }

    if (state.faceGuide && evaluateFramingQuality) {
      state.framingQuality = evaluateFramingQuality(
        iw, ih, { x: cropX, y: cropY, width: cropW, height: cropH }, state.faceGuide, state.eyeLineY,
        Number($("targetEyeLine")?.value || 0.40), Number(slot.w), Number(slot.h), 300, {
          rules: buildFramingRules ? buildFramingRules(selectedTemplate()) : null,
          faceAnalysis: state.faceAnalysis
        }
      );
      runPhotoQualityInspector("framing-updated");
    }

    const rotation = Number(state.editor.rotation || 0);
    if (rotation) {
      const rotated = document.createElement("canvas");
      rotated.width = cw; rotated.height = ch;
      const rctx = rotated.getContext("2d");
      rctx.filter = `brightness(${1 + Number(state.editor.brightness || 0)}) contrast(${1 + Number(state.editor.contrast || 0)}) saturate(${1 + Number(state.editor.saturation || 0)})`;
      rctx.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, cw, ch);
      rctx.filter = "none";
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.drawImage(rotated, -cw / 2, -ch / 2);
      ctx.restore();
    } else {
      ctx.save();
      ctx.filter = `brightness(${1 + Number(state.editor.brightness || 0)}) contrast(${1 + Number(state.editor.contrast || 0)}) saturate(${1 + Number(state.editor.saturation || 0)})`;
      ctx.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, cw, ch);
      ctx.restore();
    }
    drawFramingGuides(canvas, { x: cropX, y: cropY, width: cropW, height: cropH }, { visible: showGuides });
  } catch (error) {
    // Never leave a blank photo tile because the optional face-safe path failed.
    // Fall back to the standard center crop and expose the problem to the operator.
    cropW = baseW / zoom;
    cropH = baseH / zoom;
    cropX = Math.max(0, Math.min(iw - cropW, (iw - cropW) / 2));
    cropY = Math.max(0, Math.min(ih - cropH, (ih - cropH) / 2));
    const rotation = Number(state.editor.rotation || 0);
    if (rotation) {
      const rotated = document.createElement("canvas"); rotated.width = cw; rotated.height = ch;
      const rctx = rotated.getContext("2d"); rctx.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, cw, ch);
      ctx.save(); ctx.translate(cw / 2, ch / 2); ctx.rotate(rotation * Math.PI / 180); ctx.drawImage(rotated, -cw / 2, -ch / 2); ctx.restore();
    } else { ctx.save(); ctx.filter = `brightness(${1 + Number(state.editor.brightness || 0)}) contrast(${1 + Number(state.editor.contrast || 0)}) saturate(${1 + Number(state.editor.saturation || 0)})`; ctx.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, cw, ch); ctx.restore(); }
    drawFramingGuides(canvas, { x: cropX, y: cropY, width: cropW, height: cropH }, { visible: showGuides });
    setMessage("Face-safe framing failed; standard crop was used. Check the face guide values.", true);
    console.error("Face-safe crop failed:", error);
  }
}

function drawCutGuide(ctx, x, y, width, height, lineWidth = 1) {
  if (!ctx || !(width > 0 && height > 0)) return;
  ctx.save();
  ctx.strokeStyle = "#555555";
  ctx.lineWidth = lineWidth;
  const inset = lineWidth / 2;
  ctx.strokeRect(x + inset, y + inset, Math.max(0, width - lineWidth), Math.max(0, height - lineWidth));
  ctx.restore();
}

function setMessage(text, warning = false) {
  const el = $("message");
  if (!el) return;
  el.className = `sideActionMessage ${warning ? "warn" : "ok"}`;
  el.textContent = text;
}

function getLayout() {
  const borderless = state.spacingMode === "borderless";
  return calculateLayout(state.items, {
    margin: borderless ? 0 : Number($("margin").value),
    gap: borderless ? 0 : Number($("gap").value),
    // Smart and Yes both allow the layout engine to evaluate rotation.
    // No explicitly disables layout rotation.
    autoRotate: $("rotate").value !== "no"
  });
}

function setLayoutSpacingMode(mode) {
  state.spacingMode = mode === "manual" ? "manual" : "borderless";
  const isBorderless = state.spacingMode === "borderless";
  $("spacingBorderless")?.classList.toggle("active", isBorderless);
  $("spacingBorderless")?.setAttribute("aria-pressed", String(isBorderless));
  $("spacingManual")?.classList.toggle("active", !isBorderless);
  $("spacingManual")?.setAttribute("aria-pressed", String(!isBorderless));
  if ($("manualSpacingFields")) $("manualSpacingFields").hidden = isBorderless;
  if ($("spacingModeHint")) $("spacingModeHint").textContent = isBorderless
    ? "Uses zero margin and gap in the app layout. Edge-to-edge printing also depends on the printer setting in the Windows dialog."
    : "Set the sheet margin and space between photos in inches.";
}

function packageSizeLabel(item) {
  return `${Number(item.width).toFixed(2)} × ${Number(item.height).toFixed(2)} in`;
}

function packageBreakdownText() {
  return state.items.map(item => `${packageSizeLabel(item)} × ${Number(item.quantity || 0)}`).join(" · ");
}

function renderPackageList() {
  const items = $("items");
  items.innerHTML = state.items.map((item, index) => `
    <div class="item packageItemRow">
      <div class="packageItemIdentity"><b>${packageSizeLabel(item)}</b><span class="itemDims">${item.orientationMode || "auto"} orientation</span></div>
      <div class="packageItemQuantity"><span>Qty</span><b>${Number(item.quantity || 0)}</b></div>
      <button data-remove="${index}" class="packageRemove" type="button">Remove</button>
    </div>
  `).join("");

  items.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      state.items.splice(Number(button.dataset.remove), 1);
      state.currentSheet = 0;
      invalidateFrom(4);
      persistLayoutSnapshot();
      render();
    });
  });
}

function renderPackageSummary(layout) {
  const summary = $("packageSummary");
  const breakdown = $("jobPackageBreakdown");
  const hasItems = state.items.length > 0;
  const uniqueSizes = new Set(state.items.map(item => `${Number(item.width).toFixed(4)}x${Number(item.height).toFixed(4)}`));
  const typeLabel = !hasItems ? "Not configured" : uniqueSizes.size > 1 ? "Mixed sizes" : packageSizeLabel(state.items[0]);

  if (summary) {
    summary.classList.toggle("empty", !hasItems);
    summary.innerHTML = hasItems
      ? `<b>${layout.totalPhotos} photo${layout.totalPhotos === 1 ? "" : "s"} · ${layout.sheets.length} sheet${layout.sheets.length === 1 ? "" : "s"}</b><span>${escapeHtml(packageBreakdownText())}</span>`
      : `<b>Package not configured</b><span>Add a photo size or load a saved package preset.</span>`;
  }
  if ($("jobTypeStatus")) $("jobTypeStatus").textContent = typeLabel;
  if (breakdown) {
    breakdown.hidden = !hasItems;
    breakdown.textContent = hasItems ? packageBreakdownText() : "";
  }
  if ($("total")) $("total").textContent = hasItems ? String(layout.totalPhotos) : "—";
  if ($("sheets")) $("sheets").textContent = hasItems ? String(layout.sheets.length) : "—";
  if ($("rotated")) $("rotated").textContent = hasItems ? String(layout.rotatedPhotos) : "—";
}

function renderSheet(layout) {
  const paper = $("paper");
  paper.innerHTML = "";

  if (!layout.sheets.length) {
    const empty = document.createElement("div");
    empty.className = "emptyPreview";
    empty.textContent = "Add a package size to generate the 4×6 layout.";
    paper.appendChild(empty);
    return;
  }

  if (state.currentSheet >= layout.sheets.length) {
    state.currentSheet = layout.sheets.length - 1;
  }

  const sheet = layout.sheets[state.currentSheet];
  const stage = document.querySelector(".stage");
  const baseScale = 120;
  const availableWidth = Math.max(240, (stage?.clientWidth || 900) - 28);
  const availableHeight = Math.max(240, (stage?.clientHeight || 650) - 28);
  const widthScale = availableWidth / layout.paperWidth;
  const heightScale = availableHeight / layout.paperHeight;
  const scale = Math.max(1, Math.min(baseScale, widthScale, heightScale));

  paper.style.width = `${layout.paperWidth * scale}px`;
  paper.style.height = `${layout.paperHeight * scale}px`;

  sheet.placed.forEach(placement => {
    const item = state.items[placement.itemIndex];

    const tile = document.createElement("div");
    tile.className = "photo";
    tile.style.left = `${(layout.margin + placement.x) * scale}px`;
    tile.style.top = `${(layout.margin + placement.y) * scale}px`;
    tile.style.width = `${placement.w * scale}px`;
    tile.style.height = `${placement.h * scale}px`;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(placement.w * scale * 2));
    canvas.height = Math.max(1, Math.round(placement.h * scale * 2));

    tile.appendChild(canvas);

    paper.appendChild(tile);
    // v0.12.53: the composed 4×6 sheet is output-only.
    // Per-photo size/orientation annotations stay in package/editor UI, not on the sheet.
    // Framing guides remain available only in Photo Framing & Adjustments.
    drawPhotoCover(canvas, state.processedImage || state.sourceImage, placement, { showGuides: false });
    drawCutGuide(canvas.getContext("2d"), 0, 0, canvas.width, canvas.height, 2);
  });
}

function updateEditorLabels() {
  $("zoomValue").textContent = `${state.editor.zoom.toFixed(2)}×`;
  $("offsetXValue").textContent = state.editor.offsetX.toFixed(2);
  $("offsetYValue").textContent = state.editor.offsetY.toFixed(2);
  if ($("brightnessValue")) $("brightnessValue").textContent = Number(state.editor.brightness || 0).toFixed(2);
  if ($("contrastValue")) $("contrastValue").textContent = Number(state.editor.contrast || 0).toFixed(2);
  if ($("saturationValue")) $("saturationValue").textContent = Number(state.editor.saturation || 0).toFixed(2);
}

function syncEditorControls() {
  $("zoom").value = String(state.editor.zoom);
  $("offsetX").value = String(state.editor.offsetX);
  $("offsetY").value = String(state.editor.offsetY);
  if ($("brightness")) $("brightness").value = String(state.editor.brightness || 0);
  if ($("contrast")) $("contrast").value = String(state.editor.contrast || 0);
  if ($("saturation")) $("saturation").value = String(state.editor.saturation || 0);
  updateEditorLabels();
}

function getLivePreviewDimensions() {
  const w = Number($("width")?.value);
  const h = Number($("height")?.value);
  if (!(w > 0 && h > 0)) return null;
  return orientedDimensions(w, h, $("photoOrientation")?.value || "auto");
}

function getCustomTemplateDraft() {
  const builder = $("customTemplateBuilder");
  // A live draft is authoritative only for explicit custom-entry mode or the
  // currently selected saved custom template being edited. A previously-open
  // builder must never shadow a built-in template selected from the package
  // selector.
  const selected = selectedTemplate();
  const editingSelectedCustom = !!selected?.custom && customTemplateEditingId === selected.id;
  if (!builder?.open || ($("template")?.value !== "custom" && !editingSelectedCustom)) return null;
  const width = Number($("customTemplateWidth")?.value);
  const height = Number($("customTemplateHeight")?.value);
  const unit = String($("customTemplateUnit")?.value || "mm");
  if (!(width > 0 && height > 0) || !["in", "cm", "mm"].includes(unit)) return null;
  try {
    return {
      name: String($("customTemplateName")?.value || "New custom template").trim() || "New custom template",
      widthIn: customTemplateToInches(width, unit),
      heightIn: customTemplateToInches(height, unit),
      unit,
      custom: true
    };
  } catch { return null; }
}

function getOrientationPreviewTemplate() {
  return getCustomTemplateDraft() || selectedTemplate();
}

function getOrientationPreviewDimensions() {
  const template = getOrientationPreviewTemplate();
  if (!template) return null;
  const base = inchesFromTemplate(template);
  return orientedDimensions(base.width, base.height, $("photoOrientation")?.value || "auto");
}

function getSharedTemplatePreviewModel() {
  const template = getOrientationPreviewTemplate();
  if (!template) return null;
  const base = inchesFromTemplate(template);
  const mode = normalizeOrientationMode($("photoOrientation")?.value || "auto");
  const dims = orientedDimensions(base.width, base.height, mode);
  if (!(dims.width > 0 && dims.height > 0)) return null;
  return { template, mode, dims };
}

function renderTemplatePreviewCanvas(canvas, image, dims) {
  if (!canvas || !image || !dims) return;
  const maxW = 760;
  const maxH = 360;
  const ratio = dims.width / dims.height;
  let cssW = maxW;
  let cssH = cssW / ratio;
  if (cssH > maxH) { cssH = maxH; cssW = cssH * ratio; }
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  canvas.style.width = `${Math.round(cssW)}px`;
  canvas.style.height = `${Math.round(cssH)}px`;
  canvas.width = Math.max(1, Math.round(cssW * dpr));
  canvas.height = Math.max(1, Math.round(cssH * dpr));
  drawPhotoCover(canvas, image, { w: dims.width, h: dims.height, layoutRotated: false });
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.strokeStyle = "rgba(18,100,163,.95)";
  ctx.lineWidth = Math.max(1, Math.round(Math.min(canvas.width, canvas.height) * 0.003));
  ctx.setLineDash([Math.max(6, canvas.width * .014), Math.max(4, canvas.width * .008)]);
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, canvas.width - ctx.lineWidth, canvas.height - ctx.lineWidth);
  ctx.setLineDash([]);
  ctx.restore();
}

function renderLivePreview() {
  const canvas = $("livePreviewCanvas");
  const empty = $("livePreviewEmpty");
  const meta = $("livePreviewMeta");
  const panel = canvas?.closest(".livePreviewPanel");
  if (!canvas || !empty || !meta || !panel) return;

  const image = state.processedImage || state.sourceImage;
  if (!image) {
    panel.classList.add("isEmpty");
    panel.classList.remove("isBusy");
    canvas.hidden = true;
    empty.hidden = false;
    meta.textContent = "Choose a photo to preview.";
    return;
  }

  panel.classList.remove("isEmpty");
  canvas.hidden = false;
  empty.hidden = true;
  meta.textContent = `${image.naturalWidth} × ${image.naturalHeight}px · full photo · ${state.processedImage ? "background removed" : "original"}`;
  drawMatteTouchupCanvas();
}

function getFramingSnapshot() {
  return { zoom: Number(state.editor.zoom) || 1, offsetX: Number(state.editor.offsetX) || 0, offsetY: Number(state.editor.offsetY) || 0, faceSafe: !!state.faceSafe, rotation: Number(state.editor.rotation || 0), brightness: Number(state.editor.brightness || 0), contrast: Number(state.editor.contrast || 0), saturation: Number(state.editor.saturation || 0) };
}
function pushFramingHistory() {
  const snap = getFramingSnapshot();
  const current = state.framingHistory[state.framingHistoryIndex];
  if (current && JSON.stringify(current) === JSON.stringify(snap)) return;
  state.framingHistory = state.framingHistory.slice(0, state.framingHistoryIndex + 1);
  state.framingHistory.push(snap);
  if (state.framingHistory.length > 50) state.framingHistory.shift();
  state.framingHistoryIndex = state.framingHistory.length - 1;
  syncFramingHistoryButtons();
}
function restoreFramingStateSilently(snapshot) {
  if (!snapshot) return;
  state.editor.zoom = Number(snapshot.zoom) || 1;
  state.editor.offsetX = Number(snapshot.offsetX) || 0;
  state.editor.offsetY = Number(snapshot.offsetY) || 0;
  state.editor.rotation = Number(snapshot.rotation || 0);
  state.editor.brightness = Number(snapshot.brightness || 0);
  state.editor.contrast = Number(snapshot.contrast || 0);
  state.editor.saturation = Number(snapshot.saturation || 0);
  state.faceSafe = !!snapshot.faceSafe;
}

function restoreFramingSnapshot(snapshot) {
  if (!snapshot) return;
  state.editor.zoom = Number(snapshot.zoom) || 1;
  state.editor.offsetX = Number(snapshot.offsetX) || 0;
  state.editor.offsetY = Number(snapshot.offsetY) || 0;
  state.editor.rotation = Number(snapshot.rotation || 0);
  state.editor.brightness = Number(snapshot.brightness || 0);
  state.editor.contrast = Number(snapshot.contrast || 0);
  state.editor.saturation = Number(snapshot.saturation || 0);
  state.faceSafe = !!snapshot.faceSafe;
  if ($("faceSafe")) $("faceSafe").checked = state.faceSafe;
  syncEditorControls();
  render();
}
function syncFramingHistoryButtons() {
  const undo = $("framingUndo"), redo = $("framingRedo");
  if (undo) undo.disabled = state.framingHistoryIndex <= 0;
  if (redo) redo.disabled = state.framingHistoryIndex < 0 || state.framingHistoryIndex >= state.framingHistory.length - 1;
}
function resetFramingHistory() {
  state.framingHistory = [getFramingSnapshot()];
  state.framingHistoryIndex = 0;
  syncFramingHistoryButtons();
}
function getFramingCanvasDimensions() {
  const template = getActiveIDTemplate();
  const width = template ? Number(template.widthIn) : Number($("width")?.value || 0);
  const height = template ? Number(template.heightIn) : Number($("height")?.value || 0);
  if (!(width > 0 && height > 0)) return null;
  const size = orientedDimensions(width, height, $("photoOrientation")?.value || "auto");
  return size.width > 0 && size.height > 0 ? size : null;
}
function renderFramingWorkspace() {
  const canvas = $("framingCanvas"), empty = $("framingCanvasEmpty"), meta = $("framingWorkspaceMeta");
  if (!canvas || !empty || !meta) return;
  const image = state.processedImage || state.sourceImage;
  const dims = getFramingCanvasDimensions();
  if (!image || !dims) {
    canvas.hidden = true; empty.hidden = false; meta.textContent = !image ? "Choose a photo first." : "Select an ID template to begin.";
    if ($("framingWorkspaceStatus")) $("framingWorkspaceStatus").textContent = "WAITING";
    return;
  }
  canvas.hidden = false; empty.hidden = true;
  const stage = canvas.closest(".framingCanvasStage");
  // v0.12.48: the stage is the stable viewport host. Its CSS height is fixed
  // independently of the canvas, so a render can never feed the transformed
  // photo size back into the layout. Only a window/layout resize or template
  // aspect-ratio change may change the canvas display box.
  const stageRect = stage?.getBoundingClientRect?.();
  const stageW = Math.max(1, Math.round(stageRect?.width || stage?.clientWidth || 760));
  const stageH = Math.max(1, Math.round(stageRect?.height || stage?.clientHeight || 560));
  const maxW = Math.max(240, Math.min(760, stageW - 24));
  const maxH = Math.max(240, Math.min(700, stageH - 24));
  const ratio = dims.width / dims.height;
  let cssW = maxW, cssH = cssW / ratio;
  if (cssH > maxH) { cssH = maxH; cssW = cssH * ratio; }
  cssW = Math.max(1, Math.round(cssW));
  cssH = Math.max(1, Math.round(cssH));
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.max(1, Math.round(cssW * dpr));
  canvas.height = Math.max(1, Math.round(cssH * dpr));
  const viewportTelemetry = { stageWidth: stageW, stageHeight: stageH, canvasWidth: cssW, canvasHeight: cssH, templateWidth: dims.width, templateHeight: dims.height };
  if (!window.RushViewportTelemetry || window.RushViewportTelemetry.shouldLog(viewportTelemetry)) {
    logEvent("DEBUG", "FRAMING_VIEWPORT", "Step 3 viewport geometry changed", viewportTelemetry);
  }
  // state.showGuides is presentation state only; it is intentionally not an input to viewport sizing.
  // v0.12.51: rendering is state-driven. Never overwrite guide visibility from DOM controls.
  syncGuideToggleControls();
  const framingBeforeRender = getFramingSnapshot();
  syncFramingZoomControls();
  drawPhotoCover(canvas, image, { w: dims.width, h: dims.height, layoutRotated: false });
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.strokeStyle = "rgba(18,100,163,.95)";
  ctx.lineWidth = Math.max(1, Math.round(Math.min(canvas.width, canvas.height) * .0025));
  ctx.setLineDash([Math.max(7, canvas.width * .016), Math.max(4, canvas.width * .009)]);
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, canvas.width - ctx.lineWidth, canvas.height - ctx.lineWidth);
  ctx.setLineDash([]);
  ctx.restore();
  meta.textContent = `${getActiveIDTemplate()?.name || "ID photo"} · ${dims.width.toFixed(2)} × ${dims.height.toFixed(2)} in · ${$("photoOrientation")?.value || "auto"}`;
  if ($("framingWorkspaceStatus")) {
    const status = state.faceGuide && state.framingQuality?.status === "ADJUST" ? "ADJUST" : state.faceGuide ? "GUIDED" : "READY";
    $("framingWorkspaceStatus").textContent = status;
  }
  $("framingZoomLabel").textContent = `${Math.round((Number(state.editor.zoom) || 1) * 100)}%`;
  $("framingPan").classList.toggle("active", state.framingPanMode);
  $("framingPan").setAttribute("aria-pressed", String(state.framingPanMode));
  const framingAfterRender = getFramingSnapshot();
  if (JSON.stringify(framingAfterRender) !== JSON.stringify(framingBeforeRender)) {
    restoreFramingStateSilently(framingBeforeRender);
    logEvent("ERROR", "FRAMING", "Pure render attempted to mutate framing state; mutation rejected", { before: framingBeforeRender, after: framingAfterRender });
  }
  syncFramingHistoryButtons();
}

function renderPackageTemplateSummary() {
  const el = $("packageTemplateSummary");
  if (!el) return;
  const draft = getCustomTemplateDraft();
  const template = draft || selectedTemplate();
  if (!template) {
    el.textContent = "No ID template selected.";
    return;
  }
  const size = orientedDimensions(template.widthIn, template.heightIn, $("photoOrientation")?.value || "auto");
  const orientation = size.width === size.height ? "Square" : size.width < size.height ? "Portrait" : "Landscape";
  const status = draft ? " · draft" : "";
  el.innerHTML = `<b>Selected ID template</b><span>${escapeHtml(template.name)}${template.custom ? " · custom" : ""}${status}</span><span>${size.width.toFixed(3)} × ${size.height.toFixed(3)} in · ${orientation}</span>`;
}

function getPhotoQualityRequiredPixels() {
  const template = getActiveIDTemplate?.() || selectedTemplate?.() || null;
  const widthIn = Number(template?.widthIn || 2);
  const heightIn = Number(template?.heightIn || 2);
  return {
    width: Math.max(1, Math.ceil((Number.isFinite(widthIn) && widthIn > 0 ? widthIn : 2) * 300)),
    height: Math.max(1, Math.ceil((Number.isFinite(heightIn) && heightIn > 0 ? heightIn : 2) * 300))
  };
}

function capturePhotoQualitySample(image = state.sourceImage) {
  if (!image) return null;
  const canvas = document.createElement("canvas");
  const maxSide = 96;
  const iw = Math.max(1, Number(image.naturalWidth || image.width || state.sourceWidth || 1));
  const ih = Math.max(1, Number(image.naturalHeight || image.height || state.sourceHeight || 1));
  const scale = Math.min(1, maxSide / Math.max(iw, ih));
  canvas.width = Math.max(3, Math.round(iw * scale));
  canvas.height = Math.max(3, Math.round(ih * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  return { width: canvas.width, height: canvas.height, data: Array.from(pixels) };
}

function renderPhotoQualityInspector() {
  const panel = $("aiQualityInspector"), badge = $("aiQualityBadge"), summary = $("aiQualitySummary"), checks = $("aiQualityChecks"), issues = $("aiQualityIssues");
  if (!panel || !badge || !summary || !checks || !issues) return;
  const q = state.photoQuality;
  if (!state.sourceImage || !q) {
    panel.dataset.status = "WAITING";
    badge.textContent = "WAITING";
    summary.textContent = "Choose a photo to inspect resolution, exposure, sharpness, lighting balance, face and eye readiness.";
    checks.innerHTML = '<span>Resolution — waiting</span><span>Exposure — waiting</span><span>Sharpness — waiting</span><span>Lighting — waiting</span><span>Face / eyes — waiting</span>';
    issues.textContent = "No inspection result yet.";
    return;
  }
  panel.dataset.status = q.status;
  badge.textContent = q.status === "READY" ? `READY · ${q.score}/100` : q.status === "ANALYZING" ? `ANALYZING · ${q.score}/100` : `REVIEW · ${q.score}/100`;
  summary.textContent = q.status === "READY"
    ? "Local quality checks are clear. The operator still reviews the photo before packaging."
    : q.status === "ANALYZING"
      ? "Image quality was checked. Run local face detection to complete face and eye readiness."
      : "One or more local quality checks need operator review. No automatic correction was applied.";
  checks.innerHTML = q.checks.map(check => `<span data-check-status="${check.status}"><b>${check.status === 'PASS' ? '✓' : check.status === 'WAIT' ? '○' : '!'}</b> ${check.label}<br>${check.detail}</span>`).join("");
  issues.innerHTML = q.issues.length ? q.issues.map(item => `<div class="warn">• ${item}</div>`).join("") : '<div class="ok">No quality warnings from the local inspector.</div>';
}

function runPhotoQualityInspector(reason = "operator-workflow") {
  if (!state.sourceImage || typeof analyzePhotoQuality !== "function") {
    state.photoQuality = null;
    renderPhotoQualityInspector();
    return null;
  }
  try {
    const required = getPhotoQualityRequiredPixels();
    const sample = capturePhotoQualitySample(state.sourceImage);
    state.photoQuality = analyzePhotoQuality({
      sourceWidth: state.sourceWidth || state.sourceImage.naturalWidth,
      sourceHeight: state.sourceHeight || state.sourceImage.naturalHeight,
      requiredWidth: required.width,
      requiredHeight: required.height,
      sample,
      faceAnalysis: state.faceAnalysis,
      framingQuality: state.framingQuality
    });
    renderPhotoQualityInspector();
    logEvent("INFO", "AI_QUALITY", "Local AI photo quality inspection completed", {
      reason,
      status: state.photoQuality.status,
      score: state.photoQuality.score,
      advisoryOnly: true,
      issueCount: state.photoQuality.issues.length,
      requiredPixels: state.photoQuality.requiredPixels
    });
    return state.photoQuality;
  } catch (error) {
    state.photoQuality = null;
    renderPhotoQualityInspector();
    logEvent("WARN", "AI_QUALITY", "Local AI photo quality inspection could not complete", { reason, error: error.message || String(error) });
    return null;
  }
}

function renderFramingQuality() {
  const panel = $("framingQuality");
  if (!panel) return;
  if (!state.sourceImage || !state.faceGuide || !state.framingQuality) {
    panel.innerHTML = '<b>ID Quality</b><div class="qualityMuted">Run face detection or Auto Frame to evaluate the ID crop.</div>';
    return;
  }
  const q = state.framingQuality;
  const cls = q.status === "PASS" ? "qualityPass" : q.status === "CHECK" ? "qualityCheck" : "qualityAdjust";
  const headline = q.status === "PASS" ? "Ready to print" : q.status === "CHECK" ? "Review framing" : "Adjustment needed";
  const eyeAligned = q.eyeLine != null && Math.abs(Number(q.eyeLine) - Number(q.targetEyeLine ?? q.rules?.targetEyeLine ?? 0.4)) <= Number(q.rules?.eyeTolerance ?? 0.06);
  const issues = q.issues.length ? `<ul>${q.issues.slice(0, 4).map(i => `<li>${i}</li>`).join("")}</ul>` : '<div class="qualityGood">No framing warnings.</div>';
  panel.innerHTML = `<div class="qualityHeader"><div><b>ID Quality</b><span class="qualityHeadline ${cls}">${headline}</span></div><div class="qualityScore ${cls}">${q.status} · ${q.score}/100</div></div><div class="qualityQuickChecks"><span class="${q.contained ? 'ok' : 'bad'}">${q.contained ? '✓' : '!'} Face inside crop</span><span class="${eyeAligned ? 'ok' : 'warn'}">${eyeAligned ? '✓' : '!'} Eye line ${eyeAligned ? 'aligned' : 'needs review'}</span><span class="${q.resolutionOk ? 'ok' : 'bad'}">${q.resolutionOk ? '✓' : '!'} Resolution ${q.resolutionOk ? 'OK' : 'low'}</span></div><details class="qualityTechnical"><summary>Technical details</summary><div class="qualityGrid"><span>Face detected</span><b>${q.faceDetected ? 'Yes' : 'No'}</b><span>Face inside crop</span><b>${q.contained ? 'Yes' : 'No'}</b><span>Eye line</span><b>${q.eyeLine == null ? '—' : q.eyeLine.toFixed(3)}</b><span>Headroom</span><b>${q.headroom.toFixed(3)}</b><span>Face height</span><b>${(q.faceHeightRatio * 100).toFixed(1)}%</b><span>Eye roll</span><b>${q.eyeRollDeg == null ? '—' : q.eyeRollDeg.toFixed(1) + '°'}</b><span>Resolution</span><b>${q.resolutionOk ? 'OK' : 'Low'}</b></div>${issues}<div class="qualityNote">Technical framing check at ${q.rules?.dpi || 300} DPI. It does not certify compliance with a specific authority's photo rules.</div></details>`;
}


function syncStepAwareGuidance(layout) {
  const hasPhoto = !!state.sourceImage;
  const hasItems = state.items.length > 0;
  const step = workflow.current;

  if (step === 1) {
    setMessage(hasPhoto ? "Photo selected. Continue to Review when ready." : "Choose a source photo to begin.");
    return;
  }

  if (step === 2) {
    if (state.backgroundChoice === "keep") {
      setMessage(state.reviewAnalysisCompleted
        ? "Original background retained. Review the photo, then continue to Frame & Package."
        : "Keep original background selected. Analyze the photo before continuing.");
    } else if (state.processedImage) {
      setMessage("Processed result ready. Review the cutout, then continue to Frame & Package.");
    } else {
      setMessage("Remove background selected. Process the photo, then review the result.");
    }
    return;
  }

  if (step === 3) {
    if (layout.impossible.length) {
      setMessage(`${layout.impossible.length} photo(s) cannot fit on a 4×6 sheet.`, true);
    } else if (layout.totalPhotos) {
      setMessage(`Package ready: ${layout.totalPhotos} photo(s) across ${layout.sheets.length} sheet(s). Review the 4×6 preview before continuing.`);
    } else {
      setMessage("Add a package size or load a saved package preset.");
    }
    return;
  }

  if (step === 4) {
    setMessage(hasItems && layout.sheets.length
      ? "Ready to print. Confirm 4×6 paper and Actual Size / 100% in the Windows print dialog."
      : "Complete the package before printing.",
      !(hasItems && layout.sheets.length));
  }
}

function render() {
  renderPackageList();

  const layout = getLayout();

  if ($("entries")) $("entries").textContent = state.items.length;
  renderPackageSummary(layout);

  if (layout.sheets.length === 0) {
    state.currentSheet = 0;
    state.printPreviewSheet = 0;
  } else if (state.printPreviewSheet >= layout.sheets.length) {
    state.printPreviewSheet = layout.sheets.length - 1;
  }

  const hasSheets = layout.sheets.length > 0;
  $("previewTitle").textContent = hasSheets
    ? `4×6 Print Preview — Sheet ${state.currentSheet + 1}`
    : "4×6 Print Preview";
  $("sheetLabel").textContent = hasSheets
    ? `${state.currentSheet + 1} / ${layout.sheets.length}`
    : "";
  if ($("sheetNav")) $("sheetNav").hidden = !hasSheets;

  $("prevSheet").disabled = !hasSheets || state.currentSheet <= 0;
  $("nextSheet").disabled = !hasSheets || state.currentSheet >= layout.sheets.length - 1;

  const current = layout.sheets[state.currentSheet];
  if ($("onSheet")) $("onSheet").textContent = current ? current.placed.length : 0;

  renderSheet(layout);
  if ($("reviewSummary")) {
    if (!layout.sheets.length) {
      $("reviewSummary").textContent = "Build the package above to generate the live 4×6 print preview.";
    } else {
      $("reviewSummary").textContent = `${layout.totalPhotos} photo(s) across ${layout.sheets.length} sheet(s) · ${layout.rotatedPhotos} rotated by layout engine · Review the sheet above before continuing to Print.`;
    }
  }
  renderLivePreview();
  renderFramingWorkspace();
  renderPackageTemplateSummary();
  renderFramingQuality();
  updateWorkflowUI();

  syncStepAwareGuidance(layout);
}

function commitFramingChange(mutator, { recenter = false } = {}) {
  const before = getFramingSnapshot();
  logEvent("DEBUG", "FRAMING", "Framing adjustment requested", { editor: before, recenter });
  pushFramingHistory();
  mutator();
  if (recenter) { state.editor.offsetX = 0; state.editor.offsetY = 0; }
  const afterMutation = getFramingSnapshot();
  const geometryChanged = before.zoom !== afterMutation.zoom || before.offsetX !== afterMutation.offsetX || before.offsetY !== afterMutation.offsetY || before.faceSafe !== afterMutation.faceSafe;
  const constrained = geometryChanged ? constrainCurrentFramingTransform() : false;
  pushFramingHistory();
  invalidateFrom(3);
  updateEditorLabels();
  render();
  logEvent("DEBUG", "FRAMING", "Framing constraints applied", { before, editor: getFramingSnapshot(), constrained, quality: state.framingQuality });
}
$("zoom").addEventListener("input", event => {
  const max = Number(event.target.max) || 5;
  const min = Number(event.target.min) || 1;
  const next = Math.max(min, Math.min(max, Number(event.target.value) || min));
  commitFramingChange(() => { state.editor.zoom = next; });
});
$("offsetX").addEventListener("input", event => { commitFramingChange(() => { state.editor.offsetX = Math.max(-1, Math.min(1, Number(event.target.value) || 0)); }); });
$("offsetY").addEventListener("input", event => { commitFramingChange(() => { state.editor.offsetY = Math.max(-1, Math.min(1, Number(event.target.value) || 0)); }); });
$("brightness")?.addEventListener("input", event => { commitFramingChange(() => { state.editor.brightness = Number(event.target.value) || 0; }); });
$("contrast")?.addEventListener("input", event => { commitFramingChange(() => { state.editor.contrast = Number(event.target.value) || 0; }); });
$("saturation")?.addEventListener("input", event => { commitFramingChange(() => { state.editor.saturation = Number(event.target.value) || 0; }); });
$("resetEditor").addEventListener("click", () => { commitFramingChange(() => { state.editor = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0, saturation: 0 }; }, { recenter: true }); });

$("framingZoomOut")?.addEventListener("click", () => {
  const min = Number($("zoom")?.min) || 1;
  const next = Math.max(min, Math.round(((Number(state.editor.zoom) || min) - .25) * 100) / 100);
  commitFramingChange(() => { state.editor.zoom = next; });
});
$("framingZoomIn")?.addEventListener("click", () => {
  const max = Number($("zoom")?.max) || 5;
  const next = Math.min(max, Math.round(((Number(state.editor.zoom) || 1) + .25) * 100) / 100);
  commitFramingChange(() => { state.editor.zoom = next; });
});
$("framingFit")?.addEventListener("click", () => { commitFramingChange(() => { state.editor.zoom = 1; state.editor.offsetX = 0; state.editor.offsetY = 0; }, { recenter: true }); });
$("framingPan")?.addEventListener("click", () => { state.framingPanMode = !state.framingPanMode; renderFramingWorkspace(); });
$("framingUndo")?.addEventListener("click", () => {
  if (state.framingHistoryIndex <= 0) return;
  state.framingHistoryIndex--;
  restoreFramingSnapshot(state.framingHistory[state.framingHistoryIndex]);
});
$("framingRedo")?.addEventListener("click", () => {
  if (state.framingHistoryIndex >= state.framingHistory.length - 1) return;
  state.framingHistoryIndex++;
  restoreFramingSnapshot(state.framingHistory[state.framingHistoryIndex]);
});

function framingCanvasPoint(event) {
  const canvas = $("framingCanvas"), rect = canvas?.getBoundingClientRect();
  if (!rect) return null;
  return { x: (event.clientX - rect.left) / Math.max(1, rect.width), y: (event.clientY - rect.top) / Math.max(1, rect.height) };
}
$("framingCanvas")?.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !state.framingPanMode || !state.sourceImage) return;
  event.preventDefault();
  const canvas = $("framingCanvas");
  canvas.setPointerCapture(event.pointerId);
  state.framingPanning = true;
  state.framingPanStartX = event.clientX; state.framingPanStartY = event.clientY;
  state.framingPanOriginX = state.editor.offsetX; state.framingPanOriginY = state.editor.offsetY;
  canvas.classList.add("isPanning");
});
$("framingCanvas")?.addEventListener("pointermove", event => {
  if (!state.framingPanning) return;
  const canvas = $("framingCanvas");
  const rect = canvas.getBoundingClientRect();
  // Pan in the same direction as the pointer. The editor offsets represent
  // the crop window position, so the crop must move opposite the pointer
  // to make the photo itself follow the drag. Keep the mapping linear and
  // independent of zoom; the visible crop already changes with zoom.
  const deltaX = event.clientX - state.framingPanStartX;
  const deltaY = event.clientY - state.framingPanStartY;
  const image = state.processedImage || state.sourceImage;
  const dims = getFramingCanvasDimensions();
  if (!image || !dims) return;
  const framing = calculateFramingCrop({
    sourceWidth: image.naturalWidth,
    sourceHeight: image.naturalHeight,
    targetWidth: dims.width,
    targetHeight: dims.height,
    face: state.faceGuide,
    eyeLineY: state.eyeLineY,
    targetEyeLine: Number($("targetEyeLine")?.value || 0.40),
    faceSafe: state.faceSafe,
    zoom: state.editor.zoom,
    offsetX: state.framingPanOriginX,
    offsetY: state.framingPanOriginY
  });
  const delta = panOffsetDelta({
    deltaX,
    deltaY,
    viewportWidth: rect.width,
    viewportHeight: rect.height,
    cropWidth: framing.crop.width,
    cropHeight: framing.crop.height,
    travelX: framing.travel.x,
    travelY: framing.travel.y
  });
  state.editor.offsetX = Math.max(-1, Math.min(1, state.framingPanOriginX + delta.x));
  state.editor.offsetY = Math.max(-1, Math.min(1, state.framingPanOriginY + delta.y));
  constrainCurrentFramingTransform();
  updateEditorLabels(); renderFramingWorkspace();
});
$("framingCanvas")?.addEventListener("wheel", event => {
  if (!state.sourceImage) return;
  event.preventDefault();
  const current = Math.max(1, Number(state.editor.zoom) || 1);
  const direction = event.deltaY < 0 ? 1 : -1;
  const min = Number($("zoom")?.min) || 1;
  const max = Number($("zoom")?.max) || 5;
  const next = Math.max(min, Math.min(max, Math.round((current + direction * 0.25) * 100) / 100));
  if (next === current) return;
  commitFramingChange(() => { state.editor.zoom = next; });
}, { passive: false });

function finishFramingPan(event) {
  if (!state.framingPanning) return;
  state.framingPanning = false; $("framingCanvas")?.classList.remove("isPanning");
  pushFramingHistory(); invalidateFrom(3); render();
}
$("framingCanvas")?.addEventListener("pointerup", finishFramingPan);
$("framingCanvas")?.addEventListener("pointercancel", finishFramingPan);
$("framingRotateLeft")?.addEventListener("click", () => { commitFramingChange(() => { state.editor.rotation = (Number(state.editor.rotation || 0) - 5 + 360) % 360; }); });
$("framingRotateRight")?.addEventListener("click", () => { commitFramingChange(() => { state.editor.rotation = (Number(state.editor.rotation || 0) + 5) % 360; }); });
$("faceSafe").addEventListener("change", event => {
  const before = getFramingSnapshot();
  state.faceSafe = event.target.checked;
  constrainCurrentFramingTransform();
  pushFramingHistory();
  invalidateFrom(3);
  render();
  logEvent("INFO", "FRAMING", "Face-safe framing toggled", { enabled: state.faceSafe, before, after: getFramingSnapshot() });
});

$("applyFaceGuide").addEventListener("click", () => {
  const values = [$("faceX").value, $("faceY").value, $("faceW").value, $("faceH").value].map(Number);
  if (!values.every(Number.isFinite) || values[2] <= 0 || values[3] <= 0 || values[0] < 0 || values[1] < 0 || values[0] + values[2] > 1 || values[1] + values[3] > 1) {
    setMessage("Face guide must be a valid normalized box inside the image.", true);
    return;
  }
  state.faceGuide = { x: values[0], y: values[1], width: values[2], height: values[3] };
  invalidateFrom(3);
  state.framingQuality = null;
    state.faceAnalysis = null;
  setEyeLine(state.eyeLineY);
  applyDetectedFraming(`Face guide applied: X ${state.faceGuide.x.toFixed(2)}, Y ${state.faceGuide.y.toFixed(2)}, W ${state.faceGuide.width.toFixed(2)}, H ${state.faceGuide.height.toFixed(2)}.`);
});

$("clearFaceGuide").addEventListener("click", () => {
  state.faceGuide = null;
  state.faceAnalysis = null;
  invalidateFrom(3);
  state.eyeLineY = null;
  $("faceSafe").checked = false;
  state.faceSafe = false;
  $("eyeLine").value = "";
  $("faceGuidePanel").textContent = "No face guide set. Manual crop positioning is active.";
  $("aiStatus").textContent = "Local Vision: manual face guide mode";
  render();
});

$("autoFrame").addEventListener("click", () => {
  logEvent("INFO", "FRAMING", "Auto Frame requested", { hasFace: !!state.faceGuide });
  if (!state.faceGuide) {
    setMessage("No detected/manual face is available. Detect a face first or enter a guide.", true);
    return;
  }
  const target = Number($("targetEyeLine").value);
  if (!(target >= 0.20 && target <= 0.65)) {
    setMessage("Target eye line must be between 0.20 and 0.65.", true);
    return;
  }
  const image = state.processedImage || state.sourceImage;
  const dims = getFramingCanvasDimensions();
  if (!image || !dims || typeof planAutoFrameTransform !== "function") {
    setMessage("Auto Frame is unavailable because the framing compute service is not ready.", true);
    return;
  }
  const detectedRoll = Number(state.faceAnalysis?.eyeRollDeg);
  const rules = currentFramingRules();
  const rollTolerance = Number(rules?.maxRollDeg || 5);
  const correction = Number.isFinite(detectedRoll) && Math.abs(detectedRoll) > rollTolerance
    ? Math.max(-5, Math.min(5, -detectedRoll))
    : 0;
  let automatic;
  try {
    automatic = planAutoFrameTransform({
      sourceWidth: image.naturalWidth,
      sourceHeight: image.naturalHeight,
      targetWidth: dims.width,
      targetHeight: dims.height,
      targetWidthIn: dims.width,
      targetHeightIn: dims.height,
      targetDpi: 300,
      face: state.faceGuide,
      eyeLineY: state.eyeLineY,
      targetEyeLine: target,
      rules,
      faceAnalysis: state.faceAnalysis,
      maxZoom: 5
    });
  } catch (error) {
    logEvent("ERROR", "FRAMING", "Auto Frame joint optimization failed", { error: error.message || String(error) });
    setMessage(`Auto Frame could not calculate a safe crop: ${error.message || String(error)}`, true);
    return;
  }
  commitFramingChange(() => {
    state.faceSafe = true;
    state.editor.offsetX = Number(automatic.offsetX) || 0;
    state.editor.offsetY = Number(automatic.offsetY) || 0;
    state.editor.zoom = Number(automatic.zoom) || 1;
    state.editor.rotation = correction;
  });
  logEvent("INFO", "FRAMING", "Auto Frame joint optimization selected", {
    strategy: automatic.strategy,
    candidatesEvaluated: automatic.candidatesEvaluated,
    zoom: automatic.zoom,
    offsetX: automatic.offsetX,
    offsetY: automatic.offsetY,
    targetEyeLine: target,
    selectedEyeLine: automatic.quality?.eyeLine ?? null,
    eyeError: automatic.quality?.eyeError ?? null,
    faceHeightRatio: automatic.quality?.faceHeightRatio ?? null,
    status: automatic.quality?.status || null
  });
  $("faceSafe").checked = true;
  $("faceGuidePanel").textContent = automatic.quality?.eyeLine == null
    ? "Automatic head positioning applied using face geometry."
    : `Automatic head positioning applied. Output eye line: ${Number(automatic.quality.eyeLine).toFixed(3)} · target ${target.toFixed(3)} · head scale ${(Number(automatic.quality.faceHeightRatio || 0) * 100).toFixed(1)}%.`;
  $("aiStatus").textContent = "Local Vision: automatic framing applied";
  logEvent("INFO", "FRAMING", "Auto Frame applied", { editor: state.editor, rules: currentFramingRules(), quality: state.framingQuality });
  setMessage(`Auto Frame applied (${state.framingQuality?.status || automatic.quality?.status || "review"}). Review the guides before printing.`, false);
});

function resetFaceDetectionState(message = "No face guide set. Manual crop positioning is active.") {
  state.detectedFaces = [];
  state.faceGuide = null;
  state.faceAnalysis = null;
  invalidateFrom(3);
  state.eyeLineY = null;
  state.framingQuality = null;
  state.faceSafe = false;
  $("faceSafe").checked = false;
  $("faceX").value = "";
  $("faceY").value = "";
  $("faceW").value = "";
  $("faceH").value = "";
  $("eyeLine").value = "";
  $("faceGuidePanel").textContent = message;
  $("faceCandidate").innerHTML = "";
  $("faceCandidatePanel").hidden = true;
}

function populateFaceCandidates(faces, selectedIndex = 0) {
  const panel = $("faceCandidatePanel");
  const select = $("faceCandidate");
  const list = Array.isArray(faces) ? faces : [];
  select.innerHTML = "";
  if (list.length <= 1) { panel.hidden = true; return; }
  list.forEach((face, index) => {
    const option = document.createElement("option");
    const cx = ((face.x + face.width / 2) * 100).toFixed(0);
    const cy = ((face.y + face.height / 2) * 100).toFixed(0);
    const score = Number.isFinite(Number(face.score)) ? ` · ${(Number(face.score) * 100).toFixed(0)}%` : "";
    option.value = String(index);
    option.textContent = `Person ${index + 1} · center ${cx}%, ${cy}%${score}`;
    option.selected = index === selectedIndex;
    select.appendChild(option);
  });
  panel.hidden = false;
}

function applyFaceCandidate(index, source = "operator") {
  const face = state.detectedFaces?.[index];
  if (!face) return false;
  state.faceGuide = { ...face, x: Number(face.x), y: Number(face.y), width: Number(face.width), height: Number(face.height) };
  state.faceAnalysis = analyzeFace ? analyzeFace(state.faceGuide) : null;
  let eyeLine = null;
  if (face.landmarks?.rightEye && face.landmarks?.leftEye) eyeLine = (Number(face.landmarks.rightEye.y) + Number(face.landmarks.leftEye.y)) / 2;
  setEyeLine(Number.isFinite(eyeLine) ? eyeLine : null);
  state.faceSafe = true;
  invalidateFrom(3);
  $("faceSafe").checked = true;
  $("faceX").value = state.faceGuide.x.toFixed(3);
  $("faceY").value = state.faceGuide.y.toFixed(3);
  $("faceW").value = state.faceGuide.width.toFixed(3);
  $("faceH").value = state.faceGuide.height.toFixed(3);
  $("faceGuidePanel").textContent = `${source === "operator" ? "Selected subject applied" : "Primary subject selected"}: X ${state.faceGuide.x.toFixed(2)}, Y ${state.faceGuide.y.toFixed(2)}, W ${state.faceGuide.width.toFixed(2)}, H ${state.faceGuide.height.toFixed(2)}.${eyeLine == null ? " Eye line unavailable." : ` Eye line ${eyeLine.toFixed(2)} detected.`}`;
  $("aiStatus").textContent = eyeLine == null ? "Local Vision: selected face + geometry ready" : "Local Vision: selected face + eye line ready";
  runPhotoQualityInspector("face-candidate-selected");
  render();
  return true;
}

async function detectFaceLocally() {
  if (!state.sourceImage || state.detectorBusy) return;
  logEvent("INFO", "FACE", "Local face/eye detection started", { file: state.sourceFileName, width: state.sourceWidth, height: state.sourceHeight });
  state.detectorBusy = true;
  const button = $("detectFace");
  button.disabled = true;
  button.textContent = "Detecting…";
  $("faceDetectStatus").textContent = "Analyzing the selected photo locally. The image is not uploaded.";
  $("aiStatus").textContent = "Local Vision: face detection in progress";

  try {
    const response = await fetch(state.sourceUrl);
    const buffer = new Uint8Array(await response.arrayBuffer());
    const result = await detectFace(buffer);

    if (!result || !result.ok) {
      logEvent("WARN", "FACE", "Local face/eye detection returned an error", { error: result?.error || "unknown" });
      throw new Error(result?.error || "Local face detector failed.");
    }

    state.detectedFaces = result.faces || [];
    populateFaceCandidates(state.detectedFaces, Number(result.selectedFaceIndex ?? 0));
    logEvent("SUCCESS", "FACE", "Local detection response received", { found: !!result.found, rawFaceDetections: result.rawFaceDetections ?? null, uniqueFaceCount: result.uniqueFaceCount ?? state.detectedFaces.length, clusterCount: result.clusterCount ?? null, duplicateMergeCount: result.duplicateMergeCount ?? null, candidateConsolidation: result.candidateConsolidation ?? null, selectedFace: result.face || null, eyeLineY: result.eyeLineY ?? null, detector: result.detectorVersion || null, inferenceScale: result.inferenceScale ?? null, inferenceSize: result.inferenceSize || null });
    if (!result.found || !result.face) {
      state.faceGuide = null;
      state.eyeLineY = null;
      state.faceSafe = false;
      $("faceSafe").checked = false;
      $("eyeLine").value = "";
      $("faceDetectStatus").textContent = "No frontal face was detected. You can use the manual face guide instead.";
      $("aiStatus").textContent = "Local Vision: no face detected";
      state.faceAnalysis = null;
      runPhotoQualityInspector("face-not-detected");
      render();
      return result;
    }

    state.faceGuide = result.face;
    state.faceAnalysis = analyzeFace ? analyzeFace(result.face) : null;
    logEvent("SUCCESS", "FACE", "Face guide applied from detector", { face: result.face, analysis: state.faceAnalysis });
    logEvent("DEBUG", "GUIDES", "Guide geometry updated from face analysis", { reviewVisible: !!state.reviewGuides, framingVisible: !!state.showGuides, guidesAvailable: true });
    setEyeLine(result.eyeLineY);
    state.faceSafe = false;
    $("faceSafe").checked = false;
    $("faceX").value = result.face.x.toFixed(3);
    $("faceY").value = result.face.y.toFixed(3);
    $("faceW").value = result.face.width.toFixed(3);
    $("faceH").value = result.face.height.toFixed(3);
    const detectorText = result.detectorVersion ? ` Detector ${result.detectorVersion}.` : "";
    const eyeText = result.eyeLineY == null ? "Eye line not detected; face geometry will be used." : `Eye line ${result.eyeLineY.toFixed(2)} detected.`;
    const faceCount = Number(result.uniqueFaceCount ?? state.detectedFaces.length);
    const clusterCount = Number(result.clusterCount ?? faceCount);
    const rawFaceCount = Number(result.rawFaceDetections ?? clusterCount);
    const faceCountText = clusterCount > 1 ? ` ${clusterCount} face candidates detected; the primary subject was selected. Use the selector below to change the subject.` : " One unique face candidate detected.";
    const mergeCount = Number(result.duplicateMergeCount ?? Math.max(0, rawFaceCount - clusterCount));
    const rawNote = rawFaceCount > clusterCount ? ` Raw detections: ${rawFaceCount}; consolidated to ${clusterCount} candidate${clusterCount === 1 ? "" : "s"}${mergeCount ? `; ${mergeCount} duplicate merge${mergeCount === 1 ? "" : "s"}` : ""}.` : "";
    $("faceGuidePanel").textContent =
      `Local face detected: X ${result.face.x.toFixed(2)}, Y ${result.face.y.toFixed(2)}, W ${result.face.width.toFixed(2)}, H ${result.face.height.toFixed(2)}. ${eyeText}${faceCountText}`;
    $("faceDetectStatus").textContent = result.eyeLineY == null
      ? "Face detected locally. Eye-line detection was inconclusive; face-safe framing remains active."
      : "Face and eye line detected locally. Automatic head positioning is available.";
    $("aiStatus").textContent = result.eyeLineY == null
      ? "Local Vision: face detected • eye line unavailable"
      : "Local Vision: face + eye line detected";
    runPhotoQualityInspector("face-detected");
    render();
    return result;
  } catch (error) {
    $("faceDetectStatus").textContent = error.message || String(error);
    $("aiStatus").textContent = "Local Vision: detector unavailable — manual guide remains available";
    setMessage("Local face detection is unavailable. Manual face guide is still available.", true);
  } finally {
    state.detectorBusy = false;
    button.disabled = false;
    button.textContent = "Detect Face & Eyes Locally";
  }
}

$("faceCandidate").addEventListener("change", event => {
  invalidateFrom(3);
  const index = Number(event.target.value);
  if (!Number.isInteger(index)) return;
  logEvent("INFO", "FACE", "Face candidate selected by operator", { index, candidateCount: state.detectedFaces.length });
  applyFaceCandidate(index, "operator");
});

function resetBackgroundProcessing(message = "Original photo restored.") {
  if (state.processedUrl) URL.revokeObjectURL(state.processedUrl);
  state.processedUrl = null;
  state.processedImage = null;
  state.hasTransparentMatte = false;
  state.matteEdits = [];
  state.matteAppliedCount = 0;
  state.previewPanX = 0;
  state.previewPanY = 0;
  state.previewPanning = false;
  state.matteTool = "pan";
  syncMatteTouchupPanel();
  $("sourcePreview").src = state.sourceUrl || "";
  $("sourcePreview").style.background = "#eee";
  $("backgroundStatus").textContent = message;
  $("aiStatus").textContent = state.faceGuide ? "Local Vision: face + framing ready" : "Local Vision: ready for face detection";
  render();
}

function getStep2PrimaryActionState() {
  const keep = state.backgroundChoice === "keep";
  if (!state.sourceImage) {
    return { label: keep ? "Analyze Photo" : "Remove Background", disabled: true };
  }
  if (state.backgroundBusy) {
    return { label: "Updating cutout…", disabled: true };
  }
  if (workflow.processing) {
    return { label: keep ? "Analyzing…" : "Processing locally…", disabled: true };
  }
  if (keep) {
    return { label: state.reviewAnalysisCompleted ? "Analyze Again" : "Analyze Photo", disabled: false };
  }
  return { label: state.processedImage ? "Reprocess Cutout" : "Remove Background", disabled: false };
}

function syncStep2PrimaryAction() {
  const action = $("autoProcess");
  if (!action) return;
  const next = getStep2PrimaryActionState();
  action.textContent = next.label;
  action.disabled = next.disabled;
  action.dataset.backgroundChoice = state.backgroundChoice;
  action.dataset.analysisComplete = String(!!state.reviewAnalysisCompleted);
}

function syncBackgroundProcessingChoice() {
  const keep = state.backgroundChoice === "keep";
  $("keepBackground")?.classList.toggle("active", keep);
  $("keepBackground")?.setAttribute("aria-pressed", String(keep));
  $("removeBackgroundChoice")?.classList.toggle("active", !keep);
  $("removeBackgroundChoice")?.setAttribute("aria-pressed", String(!keep));
  if ($("backgroundColorOptions")) $("backgroundColorOptions").hidden = keep;
  if ($("mattingOptions")) $("mattingOptions").hidden = keep;
  if ($("backgroundChoiceHint")) $("backgroundChoiceHint").textContent = keep
    ? "The original background will be kept. Background-removal controls are hidden because they are not needed."
    : "Local processing will replace the background with the selected color.";
  syncStep2PrimaryAction();
}

function chooseBackgroundProcessing(choice) {
  const next = choice === "keep" ? "keep" : "remove";
  if (state.backgroundChoice === next) return;
  state.backgroundChoice = next;
  syncBackgroundProcessingChoice();
  if (next === "keep") {
    if (state.processedImage) resetBackgroundProcessing("Original background retained by operator.");
    else $("backgroundStatus").textContent = "The original background will be kept in the package.";
    markProcessCheck("background", true, "Original background retained");
    markProcessCheck("quality", "warning", "Visual review recommended");
  } else {
    $("backgroundStatus").textContent = "Run Auto-process to replace the background with the selected color.";
    markProcessCheck("background", false, "Background removal not run");
    markProcessCheck("quality", false, "Quality check");
  }
  invalidateFrom(3);
  persistLayoutSnapshot();
  updateWorkflowUI();
  render();
}

function backgroundPayload() {
  let color = $("backgroundColor").value || "#ffffff";
  if (state.backgroundMode === "white") color = "#ffffff";
  if (state.backgroundMode === "lightblue") color = "#dcecff";
  if (state.backgroundMode === "lightgray") color = "#e9edf1";
  return { mode: state.backgroundMode, color, engine: state.backgroundEngine, edgeCleanup: state.edgeCleanup, protectSubjectCore: state.protectSubjectCore, matteEdits: state.matteEdits };
}

function syncBackgroundEngineChoice() {
  const useFallback = state.backgroundEngine === "grabcut";
  $("backgroundEngineModnet")?.classList.toggle("active", !useFallback);
  $("backgroundEngineModnet")?.setAttribute("aria-pressed", String(!useFallback));
  $("backgroundEngineFallback")?.classList.toggle("active", useFallback);
  $("backgroundEngineFallback")?.setAttribute("aria-pressed", String(useFallback));
  if ($("backgroundEngineHint")) $("backgroundEngineHint").textContent = useFallback
    ? "Classical fallback selected. It may be less precise around hair; review the cutout before packaging."
    : "MODNet runs locally. If it cannot run, the app automatically uses the classical fallback.";
}

$("backgroundEngineModnet")?.addEventListener("click", () => { state.backgroundEngine = "modnet"; syncBackgroundEngineChoice(); });
$("backgroundEngineFallback")?.addEventListener("click", () => { state.backgroundEngine = "grabcut"; syncBackgroundEngineChoice(); });
$("haloCleanup")?.addEventListener("change", event => { state.edgeCleanup = Number(event.target.value); });
$("protectSubjectCore")?.addEventListener("change", event => { state.protectSubjectCore = !!event.target.checked; });

function syncMatteTouchupPanel() {
  const panel = $("matteTouchupPanel");
  if (!panel) return;
  const canEdit = !!state.processedImage && state.backgroundChoice === "remove";
  panel.hidden = !canEdit;
  $("photoReviewWorkspace")?.classList.toggle("hasTouchup", canEdit);
  const hasStrokes = state.matteEdits.length > 0;
  $("matteUndo").disabled = !hasStrokes || state.backgroundBusy;
  $("matteClear").disabled = !hasStrokes || state.backgroundBusy;
  $("matteBrushSizeLabel").textContent = `${$("matteBrushSize").value} px`;
  $("mattePanTool")?.classList.toggle("active", state.matteTool === "pan");
  $("mattePanTool")?.setAttribute("aria-pressed", String(state.matteTool === "pan"));
  syncStep2PrimaryAction();
  drawMatteTouchupCanvas();
}

function drawReviewAIGuides(ctx, canvas) {
  if (!ctx || !canvas || !state.faceGuide) return;
  const face = state.faceGuide;
  const w = canvas.width, h = canvas.height;
  const fx = Number(face.x) * w, fy = Number(face.y) * h;
  const fw = Number(face.width) * w, fh = Number(face.height) * h;
  if (![fx, fy, fw, fh].every(Number.isFinite) || fw <= 0 || fh <= 0) return;
  ctx.save();
  ctx.lineWidth = Math.max(1, Math.round(Math.min(w, h) * 0.0025));
  ctx.setLineDash([Math.max(6, w * 0.011), Math.max(4, w * 0.0065)]);
  ctx.strokeStyle = '#f2b134';
  ctx.strokeRect(fx, fy, fw, fh);
  if (Number.isFinite(Number(state.eyeLineY))) {
    const eyeY = Number(state.eyeLineY) * h;
    ctx.strokeStyle = '#1264a3';
    ctx.beginPath(); ctx.moveTo(0, eyeY); ctx.lineTo(w, eyeY); ctx.stroke();
  }
  const analysis = state.faceAnalysis;
  const points = analysis?.landmarks || {};
  for (const [name, point, fill] of [
    ['L', points.leftEye, '#1264a3'], ['R', points.rightEye, '#1264a3'],
    ['N', points.nose, '#7a4aa8'], ['M', points.leftMouth, '#c24a2a'], ['M', points.rightMouth, '#c24a2a']
  ]) {
    if (!point || !Number.isFinite(Number(point.x)) || !Number.isFinite(Number(point.y))) continue;
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(Number(point.x) * w, Number(point.y) * h, Math.max(2.5, Math.min(w, h) * 0.0075), 0, Math.PI * 2); ctx.fill();
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(122,74,168,.9)';
  ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
  ctx.fillStyle = 'rgba(23,33,43,.82)';
  ctx.font = `${Math.max(11, Math.round(w * 0.018))}px Arial`;
  ctx.fillText('AI FACE', Math.max(4, fx + 4), Math.max(4, fy + 4));
  ctx.restore();
}

function drawMatteTouchupCanvas() {
  const canvas = $("livePreviewCanvas");
  const panel = canvas?.closest(".livePreviewPanel");
  const stage = canvas?.closest(".livePreviewStage");
  const image = state.processedImage || state.sourceImage;
  if (!canvas || !panel || !stage || !image) return;
  const stageRect = stage.getBoundingClientRect();
  const availableWidth = stage.clientWidth || stageRect.width || window.innerWidth - 80;
  const availableHeight = stage.clientHeight || stageRect.height || window.innerHeight * 0.55;
  const maxW = Math.max(220, Math.min(1200, availableWidth - 16));
  const maxH = Math.max(220, Math.min(620, availableHeight - 16));
  const scale = Math.min(maxW / image.naturalWidth, maxH / image.naturalHeight, 1);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const zoom = Math.max(1, Math.min(2.5, Number(state.previewZoom) || 1));
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  // Keep the preview stage and canvas footprint fixed; zoom only the image surface.
  // Using CSS transform scale prevents the zoomed image from enlarging the layout/view itself.
  const scaledWidth = width * zoom;
  const scaledHeight = height * zoom;
  const maxPanX = Math.max(0, (scaledWidth - stage.clientWidth + 16) / 2);
  const maxPanY = Math.max(0, (scaledHeight - stage.clientHeight + 16) / 2);
  state.previewPanX = Math.max(-maxPanX, Math.min(maxPanX, Number(state.previewPanX) || 0));
  state.previewPanY = Math.max(-maxPanY, Math.min(maxPanY, Number(state.previewPanY) || 0));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.style.transform = `translate(${state.previewPanX}px, ${state.previewPanY}px) scale(${zoom})`;
  canvas.style.transformOrigin = 'center center';
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  stage.classList.toggle("isZoomed", zoom > 1);
  canvas.classList.toggle("isPanning", !!state.previewPanning);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = state.processedImage ? getBackgroundFill() : "#e9eff1";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pending = state.processedImage ? state.matteEdits.slice(state.matteAppliedCount) : [];
  for (const stroke of pending) {
    if (!stroke.points?.length) continue;
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.strokeStyle = stroke.mode === "restore" ? "#25b67a" : "#e74646";
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = Math.max(2, stroke.radius * 2 * Math.min(canvas.width, canvas.height));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    stroke.points.forEach(([x, y], index) => index ? ctx.lineTo(x * canvas.width, y * canvas.height) : ctx.moveTo(x * canvas.width, y * canvas.height));
    if (stroke.points.length === 1) {
      ctx.arc(stroke.points[0][0] * canvas.width, stroke.points[0][1] * canvas.height, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    } else ctx.stroke();
    ctx.restore();
  }
  if (state.reviewGuides && state.faceGuide) drawReviewAIGuides(ctx, canvas);
}

let mattePointerPosition = null;
function updateMatteBrushCursor(event) {
  const cursor = $("matteBrushCursor");
  const canvas = $("livePreviewCanvas");
  const stage = canvas?.closest(".livePreviewStage");
  if (!cursor || !canvas || !stage || !state.processedImage || state.backgroundBusy || state.matteTool === "pan") {
    if (cursor) cursor.hidden = true;
    return;
  }
  const rect = canvas.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
    cursor.hidden = true;
    return;
  }
  mattePointerPosition = { clientX: event.clientX, clientY: event.clientY };
  const stageRect = stage.getBoundingClientRect();
  const diameter = Number($("matteBrushSize").value) * (state.previewZoom || 1);
  cursor.style.width = `${diameter}px`;
  cursor.style.height = `${diameter}px`;
  cursor.style.left = `${event.clientX - stageRect.left + stage.scrollLeft}px`;
  cursor.style.top = `${event.clientY - stageRect.top + stage.scrollTop}px`;
  cursor.dataset.tool = state.matteTool;
  cursor.hidden = false;
}

$("livePreviewCanvas")?.addEventListener("pointerenter", updateMatteBrushCursor);
$("livePreviewCanvas")?.addEventListener("pointermove", event => { if (!state.matteDrawing) updateMatteBrushCursor(event); });
$("livePreviewCanvas")?.addEventListener("pointerleave", () => { const cursor = $("matteBrushCursor"); if (cursor && !state.matteDrawing) cursor.hidden = true; });
$("matteBrushSize")?.addEventListener("input", () => { syncMatteTouchupPanel(); if (mattePointerPosition) updateMatteBrushCursor(mattePointerPosition); });

function setMatteBrushTool(tool) {
  state.matteTool = tool === "erase" ? "erase" : tool === "restore" ? "restore" : "pan";
  $("mattePanTool")?.classList.toggle("active", state.matteTool === "pan");
  $("mattePanTool")?.setAttribute("aria-pressed", String(state.matteTool === "pan"));
  $("matteRestoreTool").classList.toggle("active", state.matteTool === "restore");
  $("matteRestoreTool").setAttribute("aria-pressed", String(state.matteTool === "restore"));
  $("matteEraseTool").classList.toggle("active", state.matteTool === "erase");
  $("matteEraseTool").setAttribute("aria-pressed", String(state.matteTool === "erase"));
  if (mattePointerPosition) updateMatteBrushCursor(mattePointerPosition);
  renderLivePreview();
}

function matteEditorPoint(event) {
  const rect = $("livePreviewCanvas").getBoundingClientRect();
  return [Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))];
}

$("mattePanTool")?.addEventListener("click", () => setMatteBrushTool("pan"));
$("matteRestoreTool")?.addEventListener("click", () => setMatteBrushTool("restore"));
$("matteEraseTool")?.addEventListener("click", () => setMatteBrushTool("erase"));
$("livePreviewCanvas")?.addEventListener("pointerdown", event => {
  if (state.backgroundBusy) return;
  event.preventDefault();
  const canvas = $("livePreviewCanvas");
  canvas.setPointerCapture(event.pointerId);
  if (state.matteTool === "restore" || state.matteTool === "erase") {
    if (!state.processedImage) return;
    if (state.matteEdits.length >= 200) { $("matteTouchupStatus").textContent = "Touch-up limit reached. Clear or undo strokes before adding more."; return; }
    const rect = canvas.getBoundingClientRect();
    const radius = Number($("matteBrushSize").value) / (2 * Math.max(1, Math.min(rect.width, rect.height)));
    state.matteEdits.push({ mode: state.matteTool, radius, points: [matteEditorPoint(event)] });
    state.matteDrawing = true;
    $("matteTouchupStatus").textContent = state.matteTool === "restore" ? "Green strokes include subject pixels. The cutout updates when you release the brush." : "Red strokes exclude background pixels. The cutout updates when you release the brush.";
    syncMatteTouchupPanel();
    return;
  }
  state.previewPanning = true;
  state.previewPanStartX = event.clientX;
  state.previewPanStartY = event.clientY;
  state.previewPanOriginX = state.previewPanX;
  state.previewPanOriginY = state.previewPanY;
  canvas.classList.add("isPanning");
});
$("livePreviewCanvas")?.addEventListener("pointermove", event => {
  if (state.matteDrawing) {
    const points = state.matteEdits[state.matteEdits.length - 1]?.points;
    const point = matteEditorPoint(event);
    if (points && points.length < 2000) points.push(point);
    drawMatteTouchupCanvas();
    return;
  }
  if (state.previewPanning) {
    state.previewPanX = state.previewPanOriginX + (event.clientX - state.previewPanStartX);
    state.previewPanY = state.previewPanOriginY + (event.clientY - state.previewPanStartY);
    drawMatteTouchupCanvas();
  }
});
async function finishMatteStroke(event) {
  if (state.previewPanning) {
    state.previewPanning = false;
    $("livePreviewCanvas")?.classList.remove("isPanning");
    drawMatteTouchupCanvas();
  }
  if (!state.matteDrawing) return;
  state.matteDrawing = false;
  syncMatteTouchupPanel();
  if (state.matteEdits.length > state.matteAppliedCount) {
    $("matteTouchupStatus").textContent = "Updating the cutout locally…";
    await removeBackgroundLocally();
  }
}
$("livePreviewCanvas")?.addEventListener("pointerup", finishMatteStroke);
$("livePreviewCanvas")?.addEventListener("pointercancel", finishMatteStroke);
$("matteUndo")?.addEventListener("click", async () => {
  if (!state.matteEdits.length || state.backgroundBusy) return;
  state.matteEdits.pop();
  if (state.matteAppliedCount > state.matteEdits.length) {
    state.matteAppliedCount = 0;
    await removeBackgroundLocally();
  } else syncMatteTouchupPanel();
});
$("matteClear")?.addEventListener("click", async () => {
  if (!state.matteEdits.length || state.backgroundBusy) return;
  state.matteEdits = [];
  if (state.matteAppliedCount > 0) {
    state.matteAppliedCount = 0;
    $("matteTouchupStatus").textContent = "Touch-ups cleared. Rebuilding the automatic cutout…";
    await removeBackgroundLocally();
  } else {
    $("matteTouchupStatus").textContent = "Touch-ups cleared.";
    syncMatteTouchupPanel();
  }
});
async function removeBackgroundLocally() {
  if (!state.sourceImage || state.backgroundBusy) return;
  logEvent("INFO", "BACKGROUND", "Background removal started", { file: state.sourceFileName, mode: state.backgroundMode });
  state.backgroundBusy = true;
  $("matteBrushCursor").hidden = true;
  syncMatteTouchupPanel();
  const button = $("removeBackground");
  const actionButton = $("autoProcess");
  syncStep2PrimaryAction();
  if (button) { button.disabled = true; button.textContent = "Processing…"; }
  $("backgroundStatus").textContent = "Processing locally. The detail level is selected for this PC; higher-detail profiles can take longer.";
  $("aiStatus").textContent = "Local Vision: background segmentation in progress";
  $("livePreviewStatus").textContent = "UPDATING";
  $("livePreviewStatus").classList.add("isBusy");
  try {
    const response = await fetch(state.sourceUrl);
    const buffer = new Uint8Array(await response.arrayBuffer());
    logEvent("DEBUG", "BACKGROUND", "Sending image to local background engine", { bytes: buffer.byteLength });
    const result = await removeBackground({
      data: buffer,
      face: state.faceGuide,
      ...backgroundPayload()
    });
    if (!result || !result.ok || !(result.transparentImageDataUrl || result.imageDataUrl)) { logEvent("WARN", "BACKGROUND", "Background engine returned failure", { error: result?.error || "unknown" }); throw new Error(result?.error || "Local background processor failed."); }
    const processedDataUrl = result.transparentImageDataUrl || result.imageDataUrl;
    const processed = new Image();
    processed.decoding = "async";
    await new Promise((resolve, reject) => { processed.onload = () => { logEvent("INFO", "BACKGROUND", "Processed image onload", { width: processed.naturalWidth, height: processed.naturalHeight }); resolve(); }; processed.onerror = () => { logEvent("ERROR", "BACKGROUND", "Processed image onerror"); reject(new Error("Processed image decode failed")); }; processed.src = processedDataUrl; });
    if (state.processedUrl) URL.revokeObjectURL(state.processedUrl);
    state.processedUrl = processedDataUrl;
    state.processedImage = processed;
    state.hasTransparentMatte = !!result.transparentImageDataUrl;
    state.matteAppliedCount = state.matteEdits.length;
    // Background processing must never alter framing state. Re-sync the visible
    // eye-line field from the detector state before re-rendering the print preview.
    setEyeLine(state.eyeLineY);
    logEvent("SUCCESS", "BACKGROUND", "Processed image loaded and activated", { processor: result.processorVersion || null, coverage: result.foregroundCoverage ?? null, segmentationQuality: result.segmentationQuality || null, processingProfile: result.processingProfile || null, transparentAvailable: !!result.transparentImageDataUrl, mode: state.backgroundMode, color: backgroundPayload().color, edgeCleanup: result.edgeCleanup ?? state.edgeCleanup, subjectCoreProtection: result.subjectCoreProtection ?? false, manualEditsApplied: result.manualEditsApplied ?? 0, eyeLineY: state.eyeLineY, engine: result.engine || null, fallback: !!result.fallback, fallbackReason: result.fallbackReason || null, neuralModel: result.neuralModel || null });
    $("sourcePreview").src = processedDataUrl;
    $("sourcePreview").style.background = getBackgroundFill();
    const coverage = Number(result.foregroundCoverage);
    const quality = result.segmentationQuality || null;
    const review = quality?.reviewRequired ? " Visual review recommended." : "";
    const providerText = result.engine === "neural-local" ? "Local Neural Matting" : "GrabCut fallback";
    const reasons = Array.isArray(quality?.reviewReasons) && quality.reviewReasons.length > 1 ? ` ${quality.reviewReasons.slice(1, 3).join(" ")}` : "";
    const profile = result.processingProfile;
    const profileText = profile ? ` Hardware profile: ${profile.tier}, ${profile.inferenceSize.width}×${profile.inferenceSize.height} input, ${profile.cpuThreads} CPU threads${profile.availableMemoryGiB == null ? "" : `, ${profile.availableMemoryGiB} GiB available RAM`}.` : "";
    const fallbackText = result.fallback && result.fallbackReason ? ` ${result.fallbackReason}` : "";
    const cleanupText = ` Edge cleanup: ${Math.round((result.edgeCleanup ?? state.edgeCleanup) * 100)}%.`;
    const coreProtectionText = result.subjectCoreProtection ? " Subject center protected using the face guide." : "";
    $("backgroundStatus").textContent = `${providerText}: background removed. Foreground coverage: ${Number.isFinite(coverage) ? (coverage * 100).toFixed(1) : "—"}%. ${quality?.qualityStatus ? `Segmentation: ${quality.qualityStatus} ${quality.qualityScore ?? "—"}/100.${review}` : ""}${reasons} ${result.processorVersion || ""}${fallbackText}${cleanupText}${coreProtectionText}${profileText}`.trim();
    $("aiStatus").textContent = profile ? `${providerText}: ${profile.tier} profile active • ${profile.cpuThreads} CPU threads` : `${providerText}: background removed • original preserved`;
    $("matteTouchupStatus").textContent = state.matteEdits.length ? `Applied ${state.matteEdits.length} local touch-up stroke(s). Paint more if needed.` : "Paint over subject areas to restore them, or background leaks to remove them.";
    $("livePreviewStatus").textContent = "RESULT READY";
    $("livePreviewStatus").classList.remove("isBusy");
    $("livePreviewStatus").classList.add("ready");
    syncMatteTouchupPanel();
    setMessage("Background removed locally. Review the result before printing.", false);
    render();
  } catch (error) {
    logEvent("ERROR", "BACKGROUND", "Background removal failed; original retained", { error: error.message || String(error) });
    $("backgroundStatus").textContent = error.message || String(error);
    $("aiStatus").textContent = "Local Vision: background removal unavailable";
    $("livePreviewStatus").textContent = "CHECK CUTOUT";
    $("livePreviewStatus").classList.remove("isBusy", "ready");
    setMessage("Background removal failed; the original photo remains active.", true);
  } finally {
    state.backgroundBusy = false;
    syncMatteTouchupPanel();
    if (mattePointerPosition) updateMatteBrushCursor(mattePointerPosition);
    if (button) { button.disabled = false; button.textContent = "Remove Background Locally"; }
    syncStep2PrimaryAction();
  }
}

$("backgroundMode").addEventListener("change", event => {
  state.backgroundMode = event.target.value;
  invalidateFrom(3);
  const presetColor = backgroundPayload().color;
  if (state.backgroundMode !== "custom") $("backgroundColor").value = presetColor;
  state.backgroundColor = $("backgroundColor").value || presetColor;
  syncBackgroundChoices();
  if (state.processedImage) { $("sourcePreview").style.background = getBackgroundFill(); render(); drawMatteTouchupCanvas(); }
});
$("keepBackground").addEventListener("click", () => chooseBackgroundProcessing("keep"));
$("removeBackgroundChoice").addEventListener("click", () => chooseBackgroundProcessing("remove"));
$("backgroundColor").addEventListener("input", event => {
  state.backgroundColor = event.target.value;
  invalidateFrom(3);
  if (state.processedImage && state.backgroundMode === "custom") { $("sourcePreview").style.background = getBackgroundFill(); render(); drawMatteTouchupCanvas(); }
  renderLivePreview();
});
$("removeBackground").addEventListener("click", () => { invalidateFrom(3); removeBackgroundLocally(); });
if ($("resetBackground")) $("resetBackground").addEventListener("click", () => { invalidateFrom(3); resetBackgroundProcessing(); });

$("targetEyeLine").addEventListener("input", () => {
  invalidateFrom(3);
  if (state.faceGuide && state.faceSafe) render();
  else renderLivePreview();
});

$("livePreviewGuides")?.addEventListener("change", async event => {
  setReviewGuidesVisible(event.target.checked, "step2-footer");
  if (state.reviewGuides && state.sourceImage && !state.faceGuide && !state.detectorBusy) {
    await detectFaceLocally();
    // Detection may populate geometry, but must not override the operator's visibility choice.
    syncGuideToggleControls();
    renderLivePreview();
  }
});

$("showGuides")?.addEventListener("change", event => {
  setFramingGuidesVisible(event.target.checked, "step3-advanced");
});

$("framingGuidesQuick")?.addEventListener("change", event => {
  setFramingGuidesVisible(event.target.checked, "step3-toolbar");
});

$("detectFace").addEventListener("click", async () => { invalidateFrom(3); await detectFaceLocally(); state.reviewAnalysisCompleted = true; syncStep2PrimaryAction(); });

async function loadSelectedPhoto(fileLike) {
  logEvent("INFO", "PHOTO", "Renderer received image", { present: !!fileLike, encodedLength: fileLike?.data?.length || 0 });
  if (!fileLike) return false;
  const file = fileLike.file || fileLike;
  const name = String(fileLike.name || file.name || "selected-photo");
  const type = String(fileLike.type || file.type || "").toLowerCase();
  const extension = name.toLowerCase().match(/\.(jpg|jpeg|png|webp)$/)?.[1] || "";
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const allowedExtensions = ["jpg", "jpeg", "png", "webp"];
  if (!allowedTypes.includes(type) && !allowedExtensions.includes(extension)) {
    logEvent("WARN", "PHOTO", "Unsupported image type selected", { type, file: name });
    $("sourcePreview").style.display = "none";
    $("photoState").textContent = "Unsupported file. Choose JPG, PNG, or WebP.";
    return false;
  }

  let sourceUrl = null;
  try {
    if (fileLike.data) {
      const mime = type || ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }[extension] || "image/jpeg");
      sourceUrl = `data:${mime};base64,${fileLike.data}`;
    } else if (file instanceof Blob) {
      sourceUrl = URL.createObjectURL(file);
    } else {
      throw new Error("No photo data was returned by the file picker.");
    }

    if (state.sourceUrl && state.sourceUrl.startsWith("blob:")) URL.revokeObjectURL(state.sourceUrl);
    state.sourceUrl = sourceUrl;
    state.sourceFileName = name;
    $("photoState").textContent = `Loading: ${name}…`;

    logEvent("INFO", "PHOTO", "Decoding image started", { type, file: name });
    const image = new Image();
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { image.onload = null; image.onerror = null; reject(new Error("Image decode timed out after 30 seconds.")); }, 30000);
      image.onload = () => { clearTimeout(timer); logEvent("INFO", "PHOTO", "Image onload / decode completed", { width: image.naturalWidth, height: image.naturalHeight }); resolve(); };
      image.onerror = () => { clearTimeout(timer); logEvent("ERROR", "PHOTO", "Image onerror / decode failed"); reject(new Error("The selected image could not be decoded.")); };
      image.src = sourceUrl;
    });

    logEvent("DEBUG", "PHOTO", "Updating photo workspace state");
    state.sourceImage = image;
    state.editor = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0, saturation: 0 };
    state.framingPanMode = true;
    resetFramingHistory();
    state.previewZoom = 1;
    state.previewPanX = 0; state.previewPanY = 0; state.previewPanning = false; state.matteTool = "pan";
    const previewStage = $("livePreviewStage");
    if (previewStage) { previewStage.scrollLeft = 0; previewStage.scrollTop = 0; }
    logEvent("SUCCESS", "PHOTO", "Photo loaded", { file: name, width: image.naturalWidth, height: image.naturalHeight, type: type || "detected" });
    state.sourceWidth = image.naturalWidth;
    state.sourceHeight = image.naturalHeight;
    if (state.processedUrl) URL.revokeObjectURL(state.processedUrl);
    state.processedUrl = null;
    state.processedImage = null;
    state.hasTransparentMatte = false;
    state.matteEdits = [];
    state.matteAppliedCount = 0;
    syncMatteTouchupPanel();
    state.backgroundMode = "white";
    state.backgroundChoice = "remove";
    state.backgroundColor = "#ffffff";
    $("backgroundMode").value = "white";
    $("backgroundColor").value = "#ffffff";
    state.backgroundEngine = "modnet";
    state.edgeCleanup = 0.5;
    $("haloCleanup").value = "0.5";
    state.protectSubjectCore = true;
    $("protectSubjectCore").checked = true;
    syncBackgroundEngineChoice();
    $("backgroundStatus").textContent = "Choose whether to keep the original background or replace it during local processing.";
    syncBackgroundProcessingChoice();
    resetFaceDetectionState("Photo loaded. Detect a face or enter a manual face guide.");
    $("faceDetectStatus").textContent = "Photo loaded. Click Detect Face & Eyes Locally to find a face and eye line on this PC.";
    $("aiStatus").textContent = "Local Vision: ready for face detection";
    state.photoQuality = null;
    runPhotoQualityInspector("photo-loaded");
    $("sourcePreview").onload = () => logEvent("INFO", "PHOTO", "Visible preview onload");
    $("sourcePreview").onerror = () => logEvent("ERROR", "PHOTO", "Visible preview onerror");
    $("sourcePreview").src = state.sourceUrl;
    $("sourcePreview").style.display = "block";
    $("photoState").textContent = `Loaded: ${name} — ${image.naturalWidth} × ${image.naturalHeight}px`;
    initializePhotoJob();
    logEvent("DEBUG", "PHOTO", "Rendering photo workspace");
    render();
    logEvent("INFO", "PHOTO", "Photo workspace updated");
    return true;
  } catch (error) {
    if (sourceUrl?.startsWith("blob:")) URL.revokeObjectURL(sourceUrl);
    state.sourceImage = null;
    state.sourceUrl = null;
    state.photoQuality = null;
    $("sourcePreview").style.display = "none";
    $("photoState").textContent = error?.message || "The selected image could not be decoded.";
    logEvent("ERROR", "PHOTO", "Photo load failed", { file: name, error: error?.stack || String(error) });
    render();
    return false;
  }
}

$("file").addEventListener("click", async event => {
  // Use Electron's native file dialog instead of Chromium's file input on Windows.
  // This avoids cases where the selected file is shown in the dialog but the
  // renderer does not receive a usable File/Blob after the dialog closes.
  logEvent("INFO", "PHOTO", "Photo picker requested");
  if (typeof window.RushIDAPI?.choosePhoto !== "function") { logEvent("WARN", "PHOTO", "Native bridge unavailable; using HTML file input"); return; }
  event.preventDefault();
  if (state.photoPickerBusy) return;
  state.photoPickerBusy = true;
  try {
    logEvent("DEBUG", "PHOTO", "Native photo-picker IPC request sent");
    const result = await window.RushIDAPI.choosePhoto();
    logEvent("INFO", "PHOTO", "Native photo-picker IPC response received", { ok: !!result?.ok, canceled: !!result?.canceled, type: result?.type, encodedLength: result?.data?.length || 0 });
    if (result?.ok) await loadSelectedPhoto(result);
    else if (result?.canceled) logEvent("INFO", "PHOTO", "Photo selection canceled");
    else throw new Error(result?.error || "Photo selection failed.");
  } catch (error) {
    $("photoState").textContent = error.message || "Photo selection failed.";
    logEvent("ERROR", "PHOTO", "Native photo-picker IPC/load failed", { message: error.message, stack: error.stack });
  } finally { state.photoPickerBusy = false; }
});

$("file").addEventListener("change", async event => {
  // Fallback for environments that still deliver a normal HTML File object.
  const file = event.target.files && event.target.files[0];
  logEvent("INFO", "PHOTO", "HTML file input change", { selected: !!file, size: file?.size, type: file?.type });
  if (file) await loadSelectedPhoto(file);
});

$("add").addEventListener("click", () => {
  logEvent("INFO", "PACKAGE", "Package item generation requested");
  try {
    const w = Number($("width").value);
    const h = Number($("height").value);
    const q = Math.floor(Number($("quantity").value));

    if (!(w > 0 && h > 0 && q > 0)) {
      throw new Error("Width, height, and quantity must be positive.");
    }

    const template = getActiveIDTemplate();
    const templateName = template ? template.name : "Custom";
    const orientationMode = normalizeOrientationMode($("photoOrientation").value);
    const oriented = orientedDimensions(w, h, orientationMode);
    const actualW = oriented.width;
    const actualH = oriented.height;

    const existing = state.items.find(
      item => Math.abs(item.width - actualW) < 1e-8 &&
              Math.abs(item.height - actualH) < 1e-8 &&
              normalizeOrientationMode(item.orientationMode) === orientationMode
    );

    if (existing) {
      existing.quantity += q;
      if (existing.templateName === "Custom" && template) {
        existing.templateName = templateName;
      }
    } else {
      state.items.push({
        width: actualW,
        height: actualH,
        quantity: q,
        orientationMode,
        templateId: template ? template.id : "custom",
        templateName
      });
    }

    state.currentSheet = 0;
    render();
  } catch (error) {
    setMessage(error.message, true);
  }
});

$("clear").addEventListener("click", () => {
  resetPackage();
  render();
});

$("prevSheet").addEventListener("click", () => {
  if (state.currentSheet > 0) {
    state.currentSheet--;
    render();
  }
});

$("nextSheet").addEventListener("click", () => {
  const layout = getLayout();
  if (state.currentSheet < layout.sheets.length - 1) {
    state.currentSheet++;
    render();
  }
});

["margin", "gap", "rotate"].forEach(id => {
  $(id).addEventListener("change", () => {
    invalidateFrom(4);
    state.currentSheet = 0;
    persistLayoutSnapshot();
    render();
  });
});

$("spacingBorderless").addEventListener("click", () => {
  setLayoutSpacingMode("borderless");
  invalidateFrom(4);
  state.currentSheet = 0;
  persistLayoutSnapshot();
  render();
});
$("spacingManual").addEventListener("click", () => {
  setLayoutSpacingMode("manual");
  invalidateFrom(4);
  state.currentSheet = 0;
  persistLayoutSnapshot();
  render();
});

$("savePackagePreset")?.addEventListener("click", savePackagePreset);
$("loadPackagePreset")?.addEventListener("click", loadPackagePreset);
$("deletePackagePreset")?.addEventListener("click", deletePackagePreset);
renderPackagePresetSelect();

$("template").addEventListener("change", () => {
  const selectedValue = $("template").value;
  const builder = $("customTemplateBuilder");

  if ($("template").value === "custom") {
    if (builder) builder.open = true;
  } else {
    // Built-in/saved templates must immediately become authoritative. A
    // previously-open custom builder must not continue to supply stale draft
    // dimensions or orientation-preview data.
    if (builder) builder.open = false;
    const selected = selectedTemplate();
    customTemplateEditingId = selected?.custom ? selected.id : null;
  }

  updateTemplateInfo();
  syncCustomTemplateBuilder();
  if (selectedTemplate()) useSelectedTemplate();

  // Template changes affect the Package and downstream Print state, not the
  // already-completed Review step. Do not navigate the operator backwards.
  invalidateFrom(3);
  constrainCurrentFramingTransform();

  syncOrientationCards();
  renderFramingWorkspace();
  renderPackageTemplateSummary();
  updateWorkflowUI();
});
$("photoOrientation").addEventListener("change", () => {
  const template = getActiveIDTemplate();
  const base = template ? inchesFromTemplate(template) : { width: Number($("width").value), height: Number($("height").value) };
  const size = orientedDimensions(base.width, base.height, $("photoOrientation").value);
  if (size.width > 0 && size.height > 0) {
    $("width").value = String(size.width);
    $("height").value = String(size.height);
  }
  updateTemplateInfo();
  syncOrientationCards();
  renderPackageTemplateSummary();
  invalidateFrom(3);
  constrainCurrentFramingTransform();
  renderFramingWorkspace();
  updateWorkflowUI();
});
if ($("applyTemplate")) $("applyTemplate").addEventListener("click", useSelectedTemplate);


// Startup is deferred until workflow and persistence constants are initialized.

const stageElement = document.querySelector(".stage");
if (stageElement && typeof ResizeObserver !== "undefined") {
  let resizeTimer = null;
  const observer = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => render(), 50);
  });
  observer.observe(stageElement);
}

syncAppVersion();

let workspaceResizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(workspaceResizeTimer);
  workspaceResizeTimer = setTimeout(() => { renderLivePreview(); drawMatteTouchupCanvas(); logUiViewport("resize"); }, 80);
});

const photoReviewWorkspace = document.querySelector("#photoReviewWorkspace");
if (photoReviewWorkspace && typeof ResizeObserver !== "undefined") {
  let reviewResizeFrame = 0;
  const reviewObserver = new ResizeObserver(() => {
    if (reviewResizeFrame) cancelAnimationFrame(reviewResizeFrame);
    reviewResizeFrame = requestAnimationFrame(() => {
      reviewResizeFrame = 0;
      renderLivePreview();
    });
  });
  reviewObserver.observe(photoReviewWorkspace);
}

/* v0.10.0 Guided Workflow ------------------------------------------------- */
function savedWorkflowMode() {
  try {
    const value = localStorage.getItem('rush-id-maker:workflow-mode:v1');
    return ['rush', 'standard', 'advanced'].includes(value) ? value : 'rush';
  } catch { return 'rush'; }
}
const workflow = {
  current: 1,
  completed: new Set(),
  mode: savedWorkflowMode(),
  processing: false
};

function workflowStatus(step) {
  if (workflow.current === step) return "current";
  if (workflow.completed.has(step)) return "complete";
  if (step === 1 || workflow.completed.has(step - 1)) return "available";
  return "locked";
}

function updateWorkflowUI() {
  document.querySelectorAll("[data-step-nav]").forEach(node => {
    const n = Number(node.dataset.stepNav);
    node.classList.remove("current", "complete", "available", "locked");
    node.classList.add(workflowStatus(n));
    node.disabled = workflowStatus(n) === "locked";
    node.setAttribute("aria-current", workflow.current === n ? "step" : "false");
  });
  document.querySelectorAll("[data-step]").forEach(panel => {
    const n = Number(panel.dataset.step);
    panel.classList.remove("current", "complete", "locked", "available");
    panel.classList.add(workflowStatus(n));
  });
  const photoReady = !!state.sourceImage;
  const idReady = !!getActiveIDTemplate() || ($("width") && Number($("width").value) > 0 && Number($("height").value) > 0);

  const packageReady = state.items.length > 0;
  const map = { photo: photoReady ? "Ready" : "Waiting" };
  if ($("jobPhotoStatus")) $("jobPhotoStatus").textContent = map.photo;
  if ($("jobIdStatus")) $("jobIdStatus").textContent = state.jobSession?.jobId || "NEW";
  if ($("jobCustomerStatus")) $("jobCustomerStatus").textContent = customerLabel(state.jobSession);
  const stepNames = { 1: "Photo", 2: "Review", 3: "Frame & Package", 4: "Print" };
  const stepHints = {
    1: "Choose the source photo and add customer details only when useful.",
    2: "Review the photo, background and cutout before packaging.",
    3: "Frame the photo, build the package and confirm the 4×6 sheet.",
    4: "Verify the final 4×6 output, then print the job."
  };
  if ($("workflowStepBadge")) $("workflowStepBadge").textContent = `STEP ${workflow.current} / 4`;
  if ($("workflowStepName")) $("workflowStepName").textContent = stepNames[workflow.current] || "Job";
  if ($("workflowStepHint")) $("workflowStepHint").textContent = stepHints[workflow.current] || "Continue the current job.";
  if ($("step1Continue")) $("step1Continue").disabled = !photoReady;
  syncStep2PrimaryAction();
  if ($("step2Continue")) {
    $("step2Continue").disabled = !photoReady;
    $("step2Continue").textContent = state.processedImage
      ? "Continue to Frame & Package →"
      : state.backgroundChoice === "keep"
        ? "Continue with Original Background →"
        : "Skip Auto-process — Use Original →";
  }
  const framingBlocked = !!state.faceGuide && state.faceSafe && state.framingQuality?.status === "ADJUST";
  if ($("step3Continue")) {
    $("step3Continue").disabled = !(packageReady && getLayout().sheets.length) || framingBlocked;
    $("step3Continue").title = framingBlocked ? "Adjust the framing until Final ID Quality is no longer ADJUST." : "";
  }
  const next = workflow.current + 1;
  document.body.dataset.workflowStep = String(workflow.current);
}

function enterWorkflowStep(step, { allowLocked = false } = {}) {
  const n = Number(step);
  if (!(n >= 1 && n <= 4)) return false;
  if (n === 4 && state.reprintReviewPending) {
    workflow.current = 3;
    updateWorkflowUI();
    logEvent("WARN", "REPRINT", "Direct Step 4 entry blocked until restored reprint is reviewed in Step 3", { jobId: state.jobSession?.jobId || "" });
    setMessage("Review the restored framing in Step 3, then use Continue to Print.", true);
    return false;
  }
  if (!allowLocked && n > 1 && !workflow.completed.has(n - 1) && !workflow.completed.has(n)) return false;
  workflow.current = n;
  updateWorkflowUI();

  // Re-entering Package must reconstruct its derived template/orientation
  // preview from the current authoritative selection. This also covers the
  // common path: Package → Review → Package.
  if (n === 2) {
    renderLivePreview();
    }
  if (n === 3) {
    updateTemplateInfo();
    syncCustomTemplateBuilder();
    syncOrientationCards();
    renderFramingWorkspace();
    renderPackageTemplateSummary();
    if (state.framingHistory.length === 0) resetFramingHistory();
  }
  if (n === 4) { updatePrintValidation(); renderPrintPreview(); }
  if (n === 4) {
    const previewReady = !!$("printPreviewImage")?.src && !$("printPreviewImage")?.hidden;
    logEvent(previewReady ? "SUCCESS" : "ERROR", "PACKAGE_PREVIEW", previewReady ? "Step 4 preview readiness confirmed" : "Step 4 preview readiness failed", { step: 4, items: state.items.length, sheets: getLayout().sheets.length });
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
  logEvent("INFO", "WORKFLOW", "Workflow step opened", { step: n });
  return true;
}

function completeWorkflowStep(step) {
  const n = Number(step);
  if (n === 1 && !state.sourceImage) return false;
  if (n === 2 && !state.sourceImage) return false;
  if (n === 3 && (!state.items.length || !getLayout().sheets.length)) return false;
  if (n === 3 && state.faceGuide && state.faceSafe && state.framingQuality?.status === "ADJUST") {
    setMessage("Framing needs adjustment before continuing to Package & Print.", true);
    renderFramingQuality();
    return false;
  }
  if (n === 4 && (!state.items.length || !getLayout().sheets.length)) return false;
  workflow.completed.add(n);
  if (n === 3 && state.reprintReviewPending) {
    state.reprintReviewPending = false;
    logEvent("SUCCESS", "REPRINT", "Restored reprint framing review completed", { jobId: state.jobSession?.jobId || "" });
  }
  if (n < 4) workflow.current = n + 1;
  updateWorkflowUI();
  if (n === 2 && !state.processedImage) logEvent("INFO", "WORKFLOW", "Operator skipped automatic processing and continued with the original photo" );
  logEvent("SUCCESS", "WORKFLOW", "Workflow step completed", { step: n });
  return true;
}

function invalidateFrom(step) {
  for (const n of [...workflow.completed]) if (n >= step) workflow.completed.delete(n);
  if (workflow.current > step) workflow.current = step;
  updateWorkflowUI();
}

function markProcessCheck(name, ok, text = null) {
  const el = document.querySelector(`[data-check="${name}"]`);
  if (!el) return;
  el.textContent = `${ok ? "✓" : "○"} ${text || ({face:"Face detection",subject:"Subject selection",frame:"Framing",background:"Background",quality:"Quality check"}[name] || name)}`;
  el.classList.toggle("done", !!ok);
  el.classList.toggle("warning", ok === "warning");
}

function syncOrientationCards() {
  const mode = normalizeOrientationMode($("photoOrientation")?.value || "auto");
  document.querySelectorAll("[data-orientation-choice]").forEach(btn => {
    const selected = btn.dataset.orientationChoice === mode;
    btn.classList.toggle("active", selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
}
function syncBackgroundChoices() {
  const mode = state.backgroundMode;
  document.querySelectorAll("[data-bg]").forEach(btn => {
    const selected = btn.dataset.bg === mode;
    btn.classList.toggle("active", selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
}

async function runAutoProcess() {
  if (!state.sourceImage || workflow.processing) return;
  workflow.processing = true;
  syncStep2PrimaryAction();
  $("processBusy").hidden = false;
  markProcessCheck("face", false, "Face detection");
  markProcessCheck("subject", false, "Subject selection");
  markProcessCheck("frame", false, "Framing");
  markProcessCheck("background", false, "Background");
  markProcessCheck("quality", false, "Quality check");
  try {
    const result = await detectFaceLocally();
    state.reviewAnalysisCompleted = true;
    if (result?.found) {
      markProcessCheck("face", true);
      const multi = state.detectedFaces.length > 1;
      markProcessCheck("subject", !multi, multi ? "Subject selection — choose a person" : "Subject selection");
      if (multi) {
        $("faceCandidatePanel").hidden = false;
        $("faceCandidate").focus();
        $("faceDetectStatus").textContent = "Multiple people detected. Select the customer, then run Auto Process again.";
        setMessage("Select the customer in the face list, then continue processing.", true);
        return;
      }
      markProcessCheck("subject", true);
      markProcessCheck("frame", true);
    } else {
      markProcessCheck("face", false, "Face detection — not found");
      markProcessCheck("subject", true, "Subject selection — manual mode");
      markProcessCheck("frame", false, "Framing — manual review");
      $("faceDetectStatus").textContent = state.backgroundChoice === "remove"
        ? "No face detected. Background removal can continue; continue to Frame & Package for manual framing."
        : "No face detected. The original background will be retained; continue to Frame & Package for manual framing.";
    }
    if (state.backgroundChoice === "remove") {
      await removeBackgroundLocally();
      if (state.processedImage) {
        markProcessCheck("background", true);
        markProcessCheck("quality", true);
      }
    } else {
      resetBackgroundProcessing("Original background retained by operator.");
      markProcessCheck("background", true, "Original background retained");
      markProcessCheck("quality", "warning", "Visual review recommended");
    }
    runPhotoQualityInspector("auto-process-complete");
    if (state.photoQuality?.status === "READY") markProcessCheck("quality", true, "Quality check — ready");
    else if (state.photoQuality) markProcessCheck("quality", "warning", "Quality check — review");
    if (state.processedImage || state.sourceImage) {
      // Do not advance from Step 3 automatically. The operator must review the original or processed result before proceeding.
      workflow.completed.delete(2);
      workflow.current = 2;
      $("livePreviewStatus").textContent = state.processedImage ? "RESULT READY" : "ORIGINAL PHOTO";
      $("livePreviewStatus").classList.toggle("ready", !!state.processedImage);
      $("livePreviewHint").textContent = state.processedImage
        ? "Review the processed result above. Adjust if needed, then continue to Frame & Package."
        : "Review the original photo above, then continue to Frame & Package.";
      setMessage(state.processedImage
        ? "Photo processing complete. Review the result in the preview, then continue to Frame & Package."
        : state.backgroundChoice === "keep"
          ? "Face/framing review complete. The original background is retained; review the photo before continuing."
          : "Background removal did not create a new result. The original photo is available to review or continue with.", !state.processedImage && state.backgroundChoice === "remove");
      logEvent("SUCCESS", "WORKFLOW", state.processedImage
        ? "Automatic photo processing completed; awaiting operator review"
        : "Photo review completed with original background retained");
      renderLivePreview();
    }
  } finally {
    workflow.processing = false;
    syncStep2PrimaryAction();
    $("processBusy").hidden = true;
    updateWorkflowUI();
    render();
  }
}

/* v0.11.1 Epson L11050 Printing ----------------------------------------- */
function printPaperPixels() {
  // v0.12.x uses the Windows print dialog for printer/driver settings.
  // The app's production raster remains fixed at 300 DPI for the 4 × 6 workflow.
  const dpi = 300;
  return { dpi, width: 6 * dpi, height: 4 * dpi };
}

function drawPrintSheetCanvas(layout, sheetIndex, dpi = 300) {
  const canvas = document.createElement('canvas');
  canvas.width = 6 * dpi; canvas.height = 4 * dpi;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const sheet = layout.sheets[sheetIndex];
    if (!sheet) throw new Error(`Sheet ${sheetIndex + 1} does not exist.`);
    sheet.placed.forEach(placement => {
      const item = state.items[placement.itemIndex];
      if (!item) throw new Error(`Layout item ${placement.itemIndex} is missing.`);
      const x = Math.round((layout.margin + placement.x) * dpi);
      const y = Math.round((layout.margin + placement.y) * dpi);
      const w = Math.max(1, Math.round(placement.w * dpi));
      const h = Math.max(1, Math.round(placement.h * dpi));
      const tile = document.createElement('canvas'); tile.width = w; tile.height = h;
      drawPhotoCover(tile, state.processedImage || state.sourceImage, placement, { showGuides: false });
      ctx.drawImage(tile, x, y, w, h);
      drawCutGuide(ctx, x, y, w, h, Math.max(1, dpi / 300));
    });
  return canvas;
}

function renderPrintRaster() {
  logEvent("INFO", "PRINT", "Print raster preparation started");
  const layout = getLayout();
  if (!layout.sheets.length) throw new Error('No 4×6 layout is available.');
  if (!(state.processedImage || state.sourceImage)) throw new Error('No photo is available for printing.');
  const { dpi } = printPaperPixels();
  const canvases = layout.sheets.map((_sheet, index) => drawPrintSheetCanvas(layout, index, dpi));
  const pages = canvases.map(canvas => canvas.toDataURL('image/png'));
  return { pages, dpi, layout, canvases };
}

function renderPrintPreview() {
  const image = $('printPreviewImage');
  const empty = $('printPreviewEmpty');
  const label = $('printPreviewSheetLabel');
  const meta = $('printPreviewMeta');
  const prev = $('printPreviewPrev');
  const next = $('printPreviewNext');
  const nav = $('printPreviewNav');
  if (!image || !empty || !label || !meta || !prev || !next) return false;

  logEvent('INFO', 'PACKAGE_PREVIEW', 'Step 4 package preview generation started', { items: state.items.length, hasPhoto: !!(state.processedImage || state.sourceImage) });
  const layout = getLayout();
  const hasPhoto = !!(state.processedImage || state.sourceImage);
  if (!layout.sheets.length || !hasPhoto) {
    state.printPreviewSheet = 0;
    image.hidden = true;
    image.removeAttribute('src');
    empty.hidden = false;
    const reason = !hasPhoto
      ? 'The saved photo asset is unavailable. Return to Step 3 or restore the job photo before printing.'
      : 'The restored package has no printable 4×6 sheet. Return to Step 3 and rebuild the package.';
    empty.textContent = reason;
    label.textContent = '—';
    meta.textContent = '4×6 · 1800 × 1200 px · 300 DPI';
    prev.disabled = true;
    next.disabled = true;
    if (nav) nav.hidden = true;
    if ($('printValidation')) { $('printValidation').className='printValidation warn'; $('printValidation').textContent=reason; }
    logEvent('ERROR', 'PACKAGE_PREVIEW', 'Step 4 package preview not ready', { reason: !hasPhoto ? 'missing-photo' : 'missing-layout', items: state.items.length, sheets: layout.sheets.length });
    return false;
  }

  try {
    state.printPreviewSheet = Math.max(0, Math.min(state.printPreviewSheet, layout.sheets.length - 1));
    const { dpi } = printPaperPixels();
    const canvas = drawPrintSheetCanvas(layout, state.printPreviewSheet, dpi);
    const dataUrl = canvas.toDataURL('image/png');
    if (!dataUrl || dataUrl.length < 64) throw new Error('Generated print preview raster is empty.');
    image.src = dataUrl;
    image.hidden = false;
    empty.hidden = true;
    empty.textContent = 'Complete the package and 4×6 layout to generate the print preview.';
    label.textContent = `${state.printPreviewSheet + 1} / ${layout.sheets.length}`;
    meta.textContent = `4×6 · ${canvas.width} × ${canvas.height} px · ${dpi} DPI · Sheet ${state.printPreviewSheet + 1} of ${layout.sheets.length}`;
    prev.disabled = state.printPreviewSheet <= 0;
    next.disabled = state.printPreviewSheet >= layout.sheets.length - 1;
    if (nav) nav.hidden = layout.sheets.length <= 1;
    logEvent('SUCCESS', 'PACKAGE_PREVIEW', 'Step 4 package preview ready', { sheet: state.printPreviewSheet + 1, sheets: layout.sheets.length, width: canvas.width, height: canvas.height, dpi });
    return true;
  } catch (error) {
    image.hidden = true;
    image.removeAttribute('src');
    empty.hidden = false;
    empty.textContent = `Print preview could not be generated: ${error.message || String(error)}`;
    if ($('printValidation')) { $('printValidation').className='printValidation warn'; $('printValidation').textContent=empty.textContent; }
    logEvent('ERROR', 'PACKAGE_PREVIEW', 'Step 4 package preview generation failed', { error: error.message || String(error) });
    return false;
  }
}

function renderPrintTestPage() {
  const { dpi } = printPaperPixels();
  const canvas = document.createElement('canvas'); canvas.width = 6*dpi; canvas.height = 4*dpi;
  const ctx = canvas.getContext('2d', { alpha:false });
  ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle='#111'; ctx.lineWidth=Math.max(2,dpi/150); ctx.strokeRect(0,0,canvas.width-1,canvas.height-1);
  ctx.strokeStyle='#888'; ctx.lineWidth=Math.max(1,dpi/300);
  for(let x=dpi;x<canvas.width;x+=dpi){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,canvas.height);ctx.stroke();}
  for(let y=dpi;y<canvas.height;y+=dpi){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(canvas.width,y);ctx.stroke();}
  ctx.strokeStyle='#1264a3'; ctx.lineWidth=Math.max(2,dpi/120); ctx.strokeRect(2*dpi,1*dpi,2*dpi,2*dpi);
  ctx.beginPath();ctx.moveTo(3*dpi,0);ctx.lineTo(3*dpi,4*dpi);ctx.moveTo(0,2*dpi);ctx.lineTo(6*dpi,2*dpi);ctx.stroke();
  ctx.fillStyle='#17212b'; ctx.font=`${Math.max(16,Math.round(dpi*.16))}px Arial`; ctx.fillText('RUSH ID MAKER — 4 × 6 CALIBRATION TEST',Math.round(.2*dpi),Math.round(.35*dpi));
  ctx.font=`${Math.max(11,Math.round(dpi*.09))}px Arial`; ctx.fillText('Grid = 1 inch · Blue square = 2 × 2 inches · Center lines shown',Math.round(.2*dpi),Math.round(.62*dpi));
  return canvas.toDataURL('image/png');
}

function activePrinterProfile() {
  return { id:'', printerName:'', paper:{id:'4x6',name:'4 × 6 in',widthIn:6,heightIn:4}, dpi:300, borderless:false, color:true, quality:'high', calibration:{scaleX:1,scaleY:1,offsetXIn:0,offsetYIn:0} };
}
function updatePrintValidation() {
  const el=$('printValidation'), button=$('printJob'), icon=$('printReadyIcon'); if(!el||!button)return;
  const layout=getLayout(), hasPhoto=!!(state.processedImage||state.sourceImage); const ready=!!layout.sheets.length&&hasPhoto&&!state.printing; button.disabled=!ready;
  if(icon){ icon.textContent = ready ? '✓' : state.printing ? '…' : '!'; icon.dataset.state = ready ? 'ready' : state.printing ? 'busy' : 'waiting'; }
  if(state.printing){el.className='printValidation info';el.textContent='Preparing the print job…';return;}
  if(!layout.sheets.length){el.className='printValidation warn';el.textContent='The package does not contain a printable 4×6 sheet.';return;}
  if(!hasPhoto){el.className='printValidation warn';el.textContent='Load and prepare a photo before printing.';return;}
  el.className='printValidation ok'; el.textContent=`Ready to print · ${layout.sheets.length} sheet(s).`;
}
async function submitPrintJob({testPage=false}={}){
  if(state.printing)return;const profile=activePrinterProfile();state.printing=true;updatePrintValidation();const resultEl=$('printResult');if(resultEl)resultEl.textContent=testPage?'Preparing 4×6 calibration page…':'Preparing the 4×6 print job…';
  logEvent('INFO','PRINT',testPage?'Calibration print started':'Print job submission started',{testPage});
  try{const pages=testPage?[renderPrintTestPage()]:renderPrintRaster().pages;const writableJobId=testPage?(state.jobSession?.jobId||''):getWritableJobId();const result=await window.RushIDAPI.printJob({jobId:writableJobId,pages,copies:1,profile,usePrintDialog:true});if(!result?.ok){if(resultEl)resultEl.textContent=result?.error||'Print job failed.';setMessage(result?.error||'Print job failed.',true);logEvent('ERROR','PRINT','Print job failed',result);return;}if(resultEl)resultEl.textContent=testPage?'Print dialog completed for the calibration page.':`Print dialog completed for ${pages.length} sheet(s).`;setMessage(testPage?'Calibration page sent to the selected printer.':'Print job sent to the selected printer.',false);logEvent('SUCCESS','PRINT',testPage?'Calibration page submitted':'Print job submitted',{...result,sheets:pages.length});if(!testPage&&state.jobSession){state.jobSession.print={...profile,copies:1,submittedAt:new Date().toISOString(),sheets:pages.length};await persistJobHistory('printed');}}
  catch(error){if(resultEl)resultEl.textContent=error.message||String(error);setMessage(error.message||'Printing failed.',true);logEvent('ERROR','PRINT','Print operation failed',{error:error.message||String(error)});}finally{state.printing=false;updatePrintValidation();}
}
function initializePrinting(){
  $('testPrint')?.addEventListener('click',()=>submitPrintJob({testPage:true}));
  $('printJob')?.addEventListener('click',()=>submitPrintJob({testPage:false}));
  $('printPreviewPrev')?.addEventListener('click',()=>{ state.printPreviewSheet=Math.max(0,state.printPreviewSheet-1); renderPrintPreview(); });
  $('printPreviewNext')?.addEventListener('click',()=>{ const count=getLayout().sheets.length; state.printPreviewSheet=Math.min(Math.max(0,count-1),state.printPreviewSheet+1); renderPrintPreview(); });
  updatePrintValidation();
}

function confirmFramingQualityCheck() {
  const quality = state.framingQuality;
  if (!quality || quality.status !== "CHECK") return Promise.resolve(true);
  const modal = $("qualityCheckModal");
  const issues = $("qualityCheckModalIssues");
  const returnButton = $("qualityCheckReturn");
  const continueButton = $("qualityCheckContinue");
  if (!modal || !issues || !returnButton || !continueButton) {
    setMessage("Final ID Quality needs review before printing.", true);
    return Promise.resolve(false);
  }
  const issueList = Array.isArray(quality.issues) && quality.issues.length
    ? quality.issues.join(" ")
    : "The current frame is outside one or more recommended guide targets.";
  issues.textContent = issueList;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  logEvent("INFO", "FRAMING", "Quality CHECK confirmation opened", { score: quality.score, issues: quality.issues || [] });

  return new Promise(resolve => {
    let settled = false;
    const close = (approved, reason) => {
      if (settled) return;
      settled = true;
      modal.classList.add("hidden");
      modal.setAttribute("aria-hidden", "true");
      document.removeEventListener("keydown", onKey, true);
      modal.removeEventListener("pointerdown", onPointerDown, true);
      returnButton.removeEventListener("click", onReturn);
      continueButton.removeEventListener("click", onContinue);
      logEvent(approved ? "WARN" : "INFO", "FRAMING", approved ? "Quality CHECK override accepted" : "Quality CHECK continuation canceled", { reason, score: quality.score, issues: quality.issues || [] });
      if (approved) $("step3Continue")?.focus();
      else $("autoFrame")?.focus();
      resolve(approved);
    };
    const onReturn = () => close(false, "return-to-framing");
    const onContinue = () => close(true, "operator-override");
    const onPointerDown = event => { if (event.target === modal) close(false, "backdrop"); };
    const onKey = event => {
      if (modal.classList.contains("hidden")) return;
      if (event.key === "Escape") { event.preventDefault(); close(false, "escape"); return; }
      if (event.key !== "Tab") return;
      const focusable = [returnButton, continueButton].filter(button => !button.disabled);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    returnButton.addEventListener("click", onReturn);
    continueButton.addEventListener("click", onContinue);
    modal.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKey, true);
    returnButton.focus();
  });
}

// Navigation: completed steps remain editable; future steps remain locked.
document.querySelectorAll("[data-step-nav]").forEach(node => node.addEventListener("click", () => {
  const n = Number(node.dataset.stepNav);
  if (workflowStatus(n) !== "locked") enterWorkflowStep(n);
}));
$("step1Continue").addEventListener("click", () => { if (completeWorkflowStep(1)) enterWorkflowStep(2); });
$("step2Back").addEventListener("click", () => enterWorkflowStep(1));
$("step2Continue").addEventListener("click", () => { if (completeWorkflowStep(2)) enterWorkflowStep(3); });
$("step3Back").addEventListener("click", () => enterWorkflowStep(2));
$("step3Continue").addEventListener("click", async () => {
  useSelectedTemplate();
  renderPackageTemplateSummary();
  if (state.framingQuality?.status === "CHECK") {
    const approved = await confirmFramingQualityCheck();
    if (!approved) return;
  }
  if (completeWorkflowStep(3)) {
    persistJobHistory("ready-to-print");
    const session = state.jobSession;
    const customer = customerLabel(session);
    $("printSummary").textContent = `Final 4×6 raster ready for ${getLayout().totalPhotos} photo(s) across ${getLayout().sheets.length} sheet(s). Verify the preview, then print.`;
    enterWorkflowStep(4);
  }
});
$("step4Back").addEventListener("click", () => enterWorkflowStep(3));
$("newJob").addEventListener("click", () => { location.reload(); });
$("autoProcess").addEventListener("click", runAutoProcess);

document.querySelectorAll("[data-orientation-choice]").forEach(btn => btn.addEventListener("click", () => {
  $("photoOrientation").value = btn.dataset.orientationChoice;
  $("photoOrientation").dispatchEvent(new Event("change"));
  syncOrientationCards();
  renderLivePreview();
}));
document.querySelectorAll("[data-bg]").forEach(btn => btn.addEventListener("click", () => {
  state.backgroundMode = btn.dataset.bg;
  $("backgroundMode").value = state.backgroundMode;
  const preset = backgroundPayload().color;
  if (state.backgroundMode !== "custom") $("backgroundColor").value = preset;
  state.backgroundColor = $("backgroundColor").value || preset;
  syncBackgroundChoices();
  updateWorkflowUI();
  if (state.processedImage) $("sourcePreview").style.background = getBackgroundFill();
  render();
  drawMatteTouchupCanvas();
}));

$("rushMode").addEventListener("click", () => setWorkflowMode("rush"));
$("standardMode").addEventListener("click", () => setWorkflowMode("standard"));
$("advancedMode").addEventListener("click", () => setWorkflowMode("advanced"));
function setWorkflowMode(mode) {
  if (!['rush', 'standard', 'advanced'].includes(mode)) mode = 'rush';
  workflow.mode = mode;
  document.querySelectorAll(".modeBtn").forEach(btn => {
    const selected = btn.id === mode + 'Mode';
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
  document.body.dataset.workflowMode = mode;
  document.querySelectorAll('.guidedWorkflow .advancedDetails').forEach(details => {
    details.open = mode === 'advanced' || (mode === 'standard' && details.classList.contains('standardControls'));
  });
  const additionalJobDetails = $('additionalJobDetails');
  if (additionalJobDetails) additionalJobDetails.open = mode !== 'rush';
  const customerHistory = $('customerHistory');
  if (customerHistory && mode === 'rush') customerHistory.open = false;
  const operatorUpdates = $('operatorUpdates');
  if (operatorUpdates) operatorUpdates.open = mode === 'advanced';
  try { localStorage.setItem('rush-id-maker:workflow-mode:v1', mode); } catch {}
  logEvent("INFO", "WORKFLOW", "Operator mode changed", { mode });
}

let previousSettingsFocus = null;
function setSettingsOpen(open) {
  const drawer = $('settingsDrawer');
  if (!drawer) return;
  drawer.hidden = !open;
  drawer.setAttribute('aria-hidden', String(!open));
  $('settingsOpen')?.setAttribute('aria-expanded', String(open));
  if (open) {
    previousSettingsFocus = document.activeElement;
    $('settingsClose')?.focus();
    logEvent("INFO", "ACCESSIBILITY", "Settings dialog opened", { focusTarget: document.activeElement?.id || document.activeElement?.tagName || "" });
  } else {
    previousSettingsFocus?.focus?.();
    const focusReturnedTo = document.activeElement?.id || document.activeElement?.tagName || "";
    previousSettingsFocus = null;
    logEvent("INFO", "ACCESSIBILITY", "Settings dialog closed and focus restored", { focusReturnedTo });
  }
}
$('settingsOpen')?.addEventListener('click', () => setSettingsOpen(true));
$('settingsClose')?.addEventListener('click', () => setSettingsOpen(false));
$('settingsDrawer')?.addEventListener('click', event => { if (event.target === $('settingsDrawer')) setSettingsOpen(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('settingsDrawer') && !$('settingsDrawer').hidden) setSettingsOpen(false);
  if (event.key === 'Tab' && $('settingsDrawer') && !$('settingsDrawer').hidden) {
    const drawer = $('settingsDrawer');
    const focusable = [...drawer.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), summary, [tabindex]:not([tabindex="-1"])')].filter(element => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

const LAST_LAYOUT_PREFS_KEY = "rush-id-maker:last-layout:v1";

function readLastLayoutPreferences() {
  try {
    const raw = localStorage.getItem(LAST_LAYOUT_PREFS_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const margin = Number(value.margin);
    const gap = Number(value.gap);
    const rotate = ["smart", "yes", "no"].includes(value.rotate) ? value.rotate : "smart";
    return {
      margin: Number.isFinite(margin) ? Math.max(0, Math.min(1, margin)) : 0.05,
      gap: Number.isFinite(gap) ? Math.max(0, Math.min(1, gap)) : 0.05,
      spacingMode: ["borderless", "manual"].includes(value.spacingMode) ? value.spacingMode : (margin === 0 && gap === 0 ? "borderless" : "manual"),
      rotate
    };
  } catch { return null; }
}

function saveLastLayoutPreferences() {
  try {
    localStorage.setItem(LAST_LAYOUT_PREFS_KEY, JSON.stringify({
      margin: Number($("margin").value),
      gap: Number($("gap").value),
      spacingMode: state.spacingMode,
      rotate: $("rotate").value || "smart"
    }));
  } catch {}
}

function restoreLastLayoutPreferences() {
  const saved = readLastLayoutPreferences();
  if (!saved) return;
  $("margin").value = String(saved.margin);
  $("gap").value = String(saved.gap);
  $("rotate").value = saved.rotate;
  setLayoutSpacingMode(saved.spacingMode);
}

function persistLayoutSnapshot() {
  saveLastLayoutPreferences();
  if (!state.jobSession || !window.RushIDAPI.saveJobHistory) return;
  try {
    getWritableJobId();
    state.jobSession.snapshot = currentJobSnapshot();
    // Keep the already-recorded encrypted asset flags. This updates the layout
    // snapshot without forcing the photo bytes to be re-encrypted on every edit.
    window.RushIDAPI.saveJobHistory(state.jobSession);
  } catch (error) {
    logEvent("WARN", "LAYOUT", "Could not persist latest layout", { error: error.message || String(error) });
  }
}

async function dataUrlToBytes(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const response = await fetch(dataUrl);
  return new Uint8Array(await response.arrayBuffer());
}

function currentJobSnapshot() {
  const template = getActiveIDTemplate();
  return {
    package: {
      templateId: template?.id || 'custom',
      template: template ? { id: template.id || 'custom-draft', name: template.name, widthIn: Number(template.widthIn), heightIn: Number(template.heightIn), unit: template.unit || 'in', category: template.category || 'Custom', custom: template.custom === true, draft: !selectedTemplate() && !!getCustomTemplateDraft() } : null,
      width: Number($("width").value || 0),
      height: Number($("height").value || 0),
      orientation: normalizeOrientationMode($("photoOrientation").value || 'auto'),
      items: state.items.map(item => ({...item}))
    },
    idSetup: {
      templateId: template?.id || 'custom',
      template: template ? {
        id: template.id || 'custom-draft',
        name: template.name,
        widthIn: Number(template.widthIn),
        heightIn: Number(template.heightIn),
        unit: template.unit || 'in',
        category: template.category || 'Custom',
        custom: template.custom === true,
        draft: !selectedTemplate() && !!getCustomTemplateDraft()
      } : null,
      width: Number($("width").value || 0),
      height: Number($("height").value || 0),
      orientation: normalizeOrientationMode($("photoOrientation").value || 'auto')
    },
    processing: {
      backgroundMode: state.backgroundMode,
      backgroundColor: backgroundPayload().color,
      backgroundChoice: state.backgroundChoice,
      backgroundEngine: state.backgroundEngine,
      edgeCleanup: state.edgeCleanup,
      protectSubjectCore: state.protectSubjectCore,
      processedMatteAvailable: state.hasTransparentMatte,
      editor: { ...state.editor },
      faceSafe: !!state.faceSafe,
      faceGuide: state.faceGuide ? JSON.parse(JSON.stringify(state.faceGuide)) : null,
      faceAnalysis: state.faceAnalysis ? JSON.parse(JSON.stringify(state.faceAnalysis)) : null,
      eyeLineY: state.eyeLineY,
      targetEyeLine: Number($("targetEyeLine").value || 0),
      showGuides: !!state.showGuides,
      matteEdits: state.matteEdits.map(stroke => ({ mode: stroke.mode, radius: stroke.radius, points: stroke.points.map(point => [...point]) }))
    },
    package: {
      items: state.items.map(item => ({ ...item })),
      margin: Number($("margin").value),
      gap: Number($("gap").value),
      spacingMode: state.spacingMode,
      rotate: $("rotate").value || 'smart',
      currentSheet: Number.isInteger(state.currentSheet) ? state.currentSheet : 0
    },
    reprint: reprintAuditSnapshot(),
    printing: {
      mode: "windows-dialog",
      paper: { id: "4x6", widthIn: 6, heightIn: 4 },
      dpi: 300,
      copies: 1,
      actualSizePercent: 100,
      lastSubmission: state.jobSession?.print ? clonePlain(state.jobSession.print) : null
    }
  };
}

async function persistJobAssets() {
  if (!state.jobSession || !window.RushIDAPI.savePhotoVault) return { source:false, processed:false, sourceMime:'', processedMime:'' };
  const jobId = getWritableJobId();
  if (!jobId) return { source:false, processed:false, sourceMime:'', processedMime:'' };
  if (state.assetPersistence.jobId !== jobId) {
    state.assetPersistence = { jobId, sourceToken: null, processedToken: null };
  }

  const previous = state.jobSession.assets && typeof state.jobSession.assets === 'object'
    ? { source: !!state.jobSession.assets.source, processed: !!state.jobSession.assets.processed, sourceMime: String(state.jobSession.assets.sourceMime || ''), processedMime: String(state.jobSession.assets.processedMime || '') }
    : { source:false, processed:false, sourceMime:'', processedMime:'' };
  const result = { ...previous };

  try {
    if (state.sourceUrl) {
      const sourceToken = state.sourceUrl;
      const sourceChanged = state.assetPersistence.sourceToken !== sourceToken || !previous.source;
      if (sourceChanged) {
        const response = await fetch(state.sourceUrl);
        const bytes = new Uint8Array(await response.arrayBuffer());
        const saved = await window.RushIDAPI.savePhotoVault(jobId, 'source', bytes);
        result.source = !!saved?.ok;
        result.sourceMime = String(response.headers.get('content-type') || '').split(';')[0] || inferImageMime(state.sourceFileName);
        if (saved?.ok) state.assetPersistence.sourceToken = sourceToken;
      }
    } else {
      result.source = false;
      result.sourceMime = '';
      state.assetPersistence.sourceToken = null;
    }

    if (state.processedUrl && String(state.processedUrl).startsWith('data:')) {
      const processedToken = state.processedUrl;
      const processedChanged = state.assetPersistence.processedToken !== processedToken || !previous.processed;
      if (processedChanged) {
        const bytes = await dataUrlToBytes(state.processedUrl);
        const saved = await window.RushIDAPI.savePhotoVault(jobId, 'processed', bytes);
        result.processed = !!saved?.ok;
        result.processedMime = 'image/png';
        if (saved?.ok) state.assetPersistence.processedToken = processedToken;
      }
    } else {
      result.processed = false;
      result.processedMime = '';
      state.assetPersistence.processedToken = null;
    }
  } catch (error) {
    logEvent('WARN', 'PHOTO_VAULT', 'Photo asset persistence failed', { error:error.message || String(error) });
  }
  return result;
}

function inferImageMime(fileName = '') {
  const name = String(fileName || '').toLowerCase();
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg';
  if (name.endsWith('.webp')) return 'image/webp';
  if (name.endsWith('.gif')) return 'image/gif';
  return 'image/png';
}

function bytesToObjectUrl(base64, mime = 'image/png') {
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  const blob = new Blob([bytes], { type: mime || 'image/png' });
  return { blob, url: URL.createObjectURL(blob) };
}

async function persistJobHistory(status = 'active', options = {}) {
  if (!state.jobSession || !window.RushIDAPI.saveJobHistory) return;
  const { includeAssets = true, reason = 'workflow', coalesced = false } = options || {};
  if (!coalesced) jobPersistence.cancel();
  try {
    getWritableJobId();
    state.jobSession.status = status;
    state.jobSession.snapshot = currentJobSnapshot();
    if (includeAssets) state.jobSession.assets = await persistJobAssets();
    const result = await window.RushIDAPI.saveJobHistory(state.jobSession);
    if (!result?.ok) {
      logEvent('WARN', 'HISTORY', 'Customer/job history was not saved', { error: result?.error || 'Unknown error' });
      return result;
    }
    if (coalesced) {
      logEvent('INFO', 'PERSISTENCE', 'Coalesced customer/job metadata persisted', {
        jobId: state.jobSession.jobId,
        reason,
        includeAssets,
        hasName: !!state.jobSession.customer?.name,
        hasMobile: !!state.jobSession.customer?.mobile,
        hasReference: !!state.jobSession.customer?.reference
      });
    }
    return result;
  } catch (error) {
    logEvent('WARN', 'HISTORY', 'Customer/job history save unavailable', { error: error.message || String(error) });
  }
}

function scheduleCustomerMetadataPersistence() {
  if (!state.jobSession) return;
  jobPersistence.schedule('active', { includeAssets: false, reason: 'customer-input' });
}

function flushCustomerMetadataPersistence() {
  return jobPersistence.flush();
}

function renderHistoryResults(records = []) {
  const el = $("historyResults");
  if (!el) return;
  if (!records.length) { el.innerHTML = '<span class="small">No matching customer history.</span>'; return; }
  el.innerHTML = records.map(record => {
    const name = escapeHtml(record.customer?.name || "Walk-in Customer");
    const mobile = escapeHtml(record.customer?.mobile || "No mobile");
    const ref = escapeHtml(record.customer?.reference || "");
    const id = escapeHtml(record.jobId || "");
    const reprintSourceId = escapeHtml(record.snapshot?.reprint?.sourceJobId || "");
    const reprintRelation = reprintSourceId ? ` · Reprint of ${reprintSourceId}` : "";
    return `<div class="historyResult"><div class="historyResultMeta"><div class="historyResultName">${name}</div><div class="historyResultSub">${mobile}${ref ? ` · ${ref}` : ""} · ${id}${reprintRelation}</div></div><div class="historyResultActions"><div class="historyWorkflowActions"><button type="button" data-history-job="${id}">Use Customer</button><button type="button" class="historyReprintAction" data-reprint-job="${id}" ${(record.assets?.processed || record.assets?.source) ? "" : "disabled"}>Reprint</button></div><div class="historyDataActions" aria-label="Saved job data actions"><button type="button" data-export-job="${id}">Export</button><button type="button" data-delete-job="${id}" class="dangerButton">Delete Data</button></div></div></div>`;
  }).join("");
  el.querySelectorAll("[data-history-job]").forEach(btn => btn.addEventListener("click", async () => {
    const result = await window.RushIDAPI.getJobHistory(btn.dataset.historyJob);
    if (!result?.ok || !result.record) return;
    const r = result.record;
    jobPersistence.cancel();
    clearReprintContext();
    const activeJobId = createWorkingJobId("RET");
    state.jobSession = createJobSession({ jobId: activeJobId, customer: r.customer });
    state.pendingReturningCustomer = { sourceJobId: r.jobId, activeJobId };
    syncJobSessionUI();
    setMessage(`Returning customer loaded: ${customerLabel(state.jobSession)}. Select a new photo to begin the new job.`, false);
    logEvent("INFO", "HISTORY", "Returning customer record selected", { sourceJobId: r.jobId, activeJobId, customer: customerLabel(state.jobSession) });
  }));

  el.querySelectorAll('[data-reprint-job]').forEach(btn => btn.addEventListener('click', async () => {
    const id = btn.dataset.reprintJob;
    logEvent('INFO', 'REPRINT', 'Reprint requested', { jobId: id });
    try {
      logEvent('INFO', 'REPRINT', 'Historical job hydration started', { jobId: id });
      const result = await window.RushIDAPI.getJobHistory(id);
      if (!result?.ok || !result.record) throw new Error('Saved job record is unavailable.');
      const r = result.record;
      jobPersistence.cancel();
      const sourceAsset = r.assets?.source ? await window.RushIDAPI.readPhotoVault(id, 'source') : { ok:false };
      const processedAsset = r.assets?.processed ? await window.RushIDAPI.readPhotoVault(id, 'processed') : { ok:false };
      if ((!sourceAsset?.ok || !sourceAsset.data) && (!processedAsset?.ok || !processedAsset.data)) {
        const technicalReason = 'Saved photo assets are unavailable. Reprint cannot continue.';
        const message = 'The photo for this historical job is no longer available. The job information can still be reviewed, but it cannot be reprinted.';
        setMessage(message, true);
        logEvent('ERROR', 'REPRINT', 'Historical job hydration failed', { jobId: id, reason: 'missing-photo-assets', technicalReason });
        return;
      }

      const sourceMime = r.assets?.sourceMime || inferImageMime(r.source?.fileName);
      const processedMime = r.assets?.processedMime || 'image/png';

      if (state.sourceUrl && String(state.sourceUrl).startsWith('blob:')) URL.revokeObjectURL(state.sourceUrl);
      state.sourceUrl = null;
      state.sourceImage = null;
      state.processedUrl = null;
      state.processedImage = null;

      if (sourceAsset?.ok && sourceAsset.data) {
        const restoredSource = bytesToObjectUrl(sourceAsset.data, sourceMime);
        state.sourceUrl = restoredSource.url;
        const image = new Image(); image.src = state.sourceUrl;
        await new Promise((resolve,reject)=>{ image.onload=resolve; image.onerror=()=>reject(new Error('Saved source photo could not be decoded.')); });
        state.sourceImage = image;
        state.sourceFileName = r.source?.fileName || 'reprint-source';
        state.sourceWidth = image.naturalWidth;
        state.sourceHeight = image.naturalHeight;
      }

      if (processedAsset?.ok && processedAsset.data) {
        state.processedUrl = `data:${processedMime};base64,${processedAsset.data}`;
        const processed = new Image(); processed.src=state.processedUrl;
        await new Promise((resolve,reject)=>{ processed.onload=resolve; processed.onerror=()=>reject(new Error('Saved processed photo could not be decoded.')); });
        state.processedImage = processed;
      }

      // Backward compatibility: older jobs may have only a processed asset.
      if (!state.sourceImage && state.processedImage) {
        state.sourceImage = state.processedImage;
        state.sourceUrl = state.processedUrl;
        state.sourceFileName = r.source?.fileName || 'reprint-processed.png';
        state.sourceWidth = state.processedImage.naturalWidth;
        state.sourceHeight = state.processedImage.naturalHeight;
      }

      const reprintContext = beginReprintContext(r);
      state.jobSession=createJobSession({jobId:reprintContext.activeJobId,customer:r.customer});
      state.jobSession.operationMode='REPRINT';
      state.jobSession.sourceJobId=reprintContext.sourceJobId;
      state.jobSession.sourceCreatedAt=reprintContext.sourceCreatedAt;
      updateSource(state.jobSession,r.source||{});
      state.jobSession.snapshot=clonePlain(r.snapshot)||null;
      // Preserve the historical asset flags for compatibility/audit, but do not
      // treat those source-job assets as already persisted under activeJobId.
      // Null active tokens force the first active persistence to copy restored
      // photo bytes into the new working identity.
      state.jobSession.assets = r.assets && typeof r.assets === 'object' ? { ...r.assets } : { source:false, processed:false, sourceMime, processedMime };
      const restoredAssetPersistence = {
        sourceToken: state.jobSession.assets.source ? state.sourceUrl : null,
        processedToken: state.jobSession.assets.processed ? state.processedUrl : null
      };
      state.assetPersistence = {
        jobId: reprintContext.activeJobId,
        sourceToken: null,
        processedToken: null,
        restoredSourceToken: restoredAssetPersistence.sourceToken,
        restoredProcessedToken: restoredAssetPersistence.processedToken
      };
      const snap=r.snapshot||{}; const idSetup=snap.idSetup||{}; const proc=snap.processing||{}; const pkg=snap.package||{};
      if (idSetup.templateId && $("template")) {
        const requestedTemplate = idSetup.templateId;
        $("template").value = requestedTemplate;
        if ($("template").value !== requestedTemplate) {
          $("template").value = "custom";
          logEvent("WARN", "REPRINT", "Saved ID template is unavailable; restored saved dimensions as a one-time custom size", { jobId: id, templateId: requestedTemplate, width: idSetup.width, height: idSetup.height });
        }
      }
      if($("photoOrientation")) $("photoOrientation").value=idSetup.orientation||'auto';
      if(Number.isFinite(idSetup.width) && idSetup.width>0) $("width").value=idSetup.width;
      if(Number.isFinite(idSetup.height) && idSetup.height>0) $("height").value=idSetup.height;
      state.backgroundMode=proc.backgroundMode||'white'; $("backgroundMode").value=state.backgroundMode; $("backgroundColor").value=proc.backgroundColor||'#ffffff'; state.backgroundColor=$("backgroundColor").value;
      state.backgroundChoice=proc.backgroundChoice === 'keep' ? 'keep' : 'remove'; syncBackgroundProcessingChoice();
      state.backgroundEngine=proc.backgroundEngine === 'grabcut' ? 'grabcut' : 'modnet'; syncBackgroundEngineChoice();
      state.hasTransparentMatte=proc.processedMatteAvailable === true;
      state.edgeCleanup=Number.isFinite(Number(proc.edgeCleanup)) ? Math.max(0,Math.min(1,Number(proc.edgeCleanup))) : 0.5; $("haloCleanup").value=String(state.edgeCleanup);
      state.protectSubjectCore=proc.protectSubjectCore !== false; $("protectSubjectCore").checked=state.protectSubjectCore;
      state.matteEdits=Array.isArray(proc.matteEdits) ? proc.matteEdits : []; state.matteAppliedCount=state.matteEdits.length; syncMatteTouchupPanel();
      if(state.backgroundChoice === 'keep' && state.processedImage) resetBackgroundProcessing("Original background retained in this job.");
      state.editor={zoom:Number(proc.editor?.zoom||1),offsetX:Number(proc.editor?.offsetX||0),offsetY:Number(proc.editor?.offsetY||0),rotation:Number(proc.editor?.rotation||0),brightness:Number(proc.editor?.brightness||0),contrast:Number(proc.editor?.contrast||0),saturation:Number(proc.editor?.saturation||0)};
      state.faceGuide=proc.faceGuide||null;
      state.faceAnalysis=proc.faceAnalysis|| (state.faceGuide ? analyzeFace(state.faceGuide) : null);
      state.eyeLineY=proc.eyeLineY??state.faceAnalysis?.eyeLineY??null;
      state.reviewAnalysisCompleted=!!(state.faceGuide || state.faceAnalysis || Number.isFinite(Number(state.eyeLineY)));
      state.faceSafe=typeof proc.faceSafe === 'boolean' ? proc.faceSafe : !!state.faceGuide;
      state.showGuides=proc.showGuides === true;
      state.items=Array.isArray(pkg.items)?pkg.items.map(x=>({...x})):[];
      const savedMargin = Number(pkg.margin); const savedGap = Number(pkg.gap);
      $("margin").value = Number.isFinite(savedMargin) ? String(savedMargin) : "0.05";
      $("gap").value = Number.isFinite(savedGap) ? String(savedGap) : "0.05";
      setLayoutSpacingMode(["borderless", "manual"].includes(pkg.spacingMode) ? pkg.spacingMode : (savedMargin === 0 && savedGap === 0 ? "borderless" : "manual"));
      $("rotate").value = ["smart","yes","no"].includes(pkg.rotate) ? pkg.rotate : "smart";
      state.currentSheet = Number.isInteger(pkg.currentSheet) ? Math.max(0, pkg.currentSheet) : 0;
      state.printPreviewSheet = state.currentSheet;
      syncGuideToggleControls();
      if ($("faceSafe")) $("faceSafe").checked = state.faceSafe;
      syncEditorControls();
      resetFramingHistory();
      syncJobSessionUI(); updateTemplateInfo(); syncOrientationCards(); syncBackgroundChoices();

      // Reprint always returns to Step 3 so the operator reviews the restored
      // framing before a new print raster/preview is generated.
      state.reprintReviewPending = true;
      workflow.completed=new Set([1,2]);
      workflow.current=3;
      render();
      enterWorkflowStep(3, { allowLocked: true });
      logEvent('SUCCESS','REPRINT','Historical job hydration completed',{sourceJobId:id, activeJobId:state.jobSession.jobId, source:!!state.sourceImage, processed:!!state.processedImage, items:state.items.length, faceSafe:state.faceSafe, editor:getFramingSnapshot()});
      logEvent('INFO','REPRINT','Reprint routed to Step 3 for framing review',{sourceJobId:id, activeJobId:state.jobSession.jobId});
      setMessage(`Reprint job restored: ${customerLabel(state.jobSession)}. Review Frame & Package, then continue to Print.`, false);
    } catch(error) {
      setMessage(`Could not restore reprint: ${error.message||String(error)}`, true);
      logEvent('ERROR','REPRINT','Historical job hydration failed',{jobId:id,error:error.message||String(error)});
    }
  }));

  el.querySelectorAll('[data-export-job]').forEach(btn => btn.addEventListener('click', async () => {
    if (!(await ensureAdminAccess('export customer data'))) return;
    const result = await window.RushIDAPI.exportJobData(btn.dataset.exportJob, state.adminToken);
    if (result?.ok) setMessage(`Customer/job data exported to: ${result.target}`, false);
    else if (!result?.canceled) setMessage(result?.error || 'Data export failed.', true);
  }));

  el.querySelectorAll('[data-delete-job]').forEach(btn => btn.addEventListener('click', async () => {
    const id = btn.dataset.deleteJob;
    if (!id) return;
    if (!(await ensureAdminAccess('delete customer data'))) return;
    const confirmed = window.confirm(`Delete all saved data for job ${id}? This removes the job record and its encrypted source/processed photo assets.`);
    if (!confirmed) return;
    const result = await window.RushIDAPI.deleteJobHistory(id, state.adminToken);
    if (result?.ok) {
      setMessage(`Job ${id} deleted.`, false);
      logEvent('INFO', 'PRIVACY', 'Customer/job data deleted from history UI', { jobId: id, photoAssetsRemoved: result.photoAssetsRemoved || 0 });
      searchHistory();
    } else {
      setMessage(result?.error || 'Could not delete job data.', true);
    }
  }));
}

async function searchHistory() {
  const query = $("historySearch")?.value || "";
  try {
    const result = await window.RushIDAPI.searchJobHistory(query, 20);
    renderHistoryResults(result?.records || []);
  } catch (error) {
    renderHistoryResults([]);
    logEvent("WARN", "HISTORY", "Customer history search failed", { error: error.message || String(error) });
  }
}

function syncJobSessionUI() {
  const session = state.jobSession;
  if (!session) return;
  if ($("jobIdBadge")) $("jobIdBadge").textContent = session.jobId;
  if ($("jobSessionStatus")) $("jobSessionStatus").textContent = `${customerLabel(session)} · ${session.jobId}`;
  if ($("customerName")) $("customerName").value = session.customer.name;
  if ($("customerMobile")) $("customerMobile").value = session.customer.mobile;
  if ($("customerReference")) $("customerReference").value = session.customer.reference;
  updateWorkflowUI();
}

function updateSessionCustomer() {
  if (!state.jobSession) return;
  updateCustomer(state.jobSession, { name: $("customerName")?.value, mobile: $("customerMobile")?.value, reference: $("customerReference")?.value });
  if ($("jobCustomerStatus")) $("jobCustomerStatus").textContent = customerLabel(state.jobSession);
  if ($("jobSessionStatus")) $("jobSessionStatus").textContent = `${customerLabel(state.jobSession)} · ${state.jobSession.jobId}`;
  scheduleCustomerMetadataPersistence();
}

// Called after successful decode for both native and HTML input paths.
function initializePhotoJob() {
  jobPersistence.cancel();
  const returning = state.pendingReturningCustomer;
  const preserveReturningJob = !!(returning && state.jobSession?.jobId === returning.activeJobId);
  clearReprintContext();
  if (!preserveReturningJob) state.jobSession = createJobSession();
  state.pendingReturningCustomer = null;
  state.assetPersistence = { jobId: state.jobSession.jobId, sourceToken: null, processedToken: null };
  state.reviewAnalysisCompleted = false;
  updateSource(state.jobSession, { fileName: state.sourceFileName, width: state.sourceWidth, height: state.sourceHeight });
  syncJobSessionUI();
  persistJobHistory();
  workflow.completed.clear();
  workflow.current = 1;
  markProcessCheck("face", false); markProcessCheck("subject", false); markProcessCheck("frame", false); markProcessCheck("background", false); markProcessCheck("quality", false);
  updateWorkflowUI();
  logEvent("INFO", "WORKFLOW", "New job initialized from selected photo", { file: state.sourceFileName });
}

async function refreshAdminStatus() {
  try {
    const result = await window.RushIDAPI.getAdminStatus();
    if (!result?.authorized) state.adminToken = null;
    const statusEl = $("adminStatus");
    const messageEl = $("adminSecurityMessage");
    if (statusEl) {
      if (!result?.configured) { statusEl.textContent = "NOT CONFIGURED"; statusEl.dataset.state = "unconfigured"; }
      else if (result.authorized) { statusEl.textContent = "UNLOCKED"; statusEl.dataset.state = "unlocked"; }
      else if (result.lockedOut) { statusEl.textContent = `LOCKED OUT (${result.lockoutSeconds}s)`; statusEl.dataset.state = "lockedout"; }
      else { statusEl.textContent = "LOCKED"; statusEl.dataset.state = "locked"; }
    }
    if (messageEl) {
      if (!result?.configured) messageEl.textContent = result?.encryptionAvailable ? "Set a 6-digit Admin PIN to protect privacy operations." : "Admin PIN setup requires OS-backed encryption support.";
      else if (result.authorized) messageEl.textContent = `Admin session unlocked until ${new Date(result.expiresAt).toLocaleTimeString([], { hour12: false })}.`;
      else if (result.lockedOut) messageEl.textContent = `Too many failed attempts. Try again in ${result.lockoutSeconds}s.`;
      else messageEl.textContent = "Admin session locked.";
    }
    updateAdminSecurityUI(result);
    return result;
  } catch (error) {
    logEvent("WARN", "ADMIN", "Could not read Admin security status", { error: error.message || String(error) });
    return null;
  }
}

let adminChangePinMode = false;

function updateAdminSecurityUI(result) {
  const configured = !!result?.configured;
  const authorized = !!result?.authorized;
  const lockedOut = !!result?.lockedOut;
  const grid = $("adminPinGrid"), setup = $("setupAdminPin"), unlock = $("unlockAdmin"), change = $("changeAdminPin"), lock = $("lockAdmin"), pin = $("adminPin"), confirm = $("adminPinConfirm");
  const showSetupFields = !configured;
  const showChangeFields = configured && authorized && adminChangePinMode;
  if (grid) grid.classList.toggle('hidden', !(showSetupFields || showChangeFields));
  if (setup) setup.classList.toggle('hidden', configured);
  if (unlock) { unlock.classList.toggle('hidden', !configured || authorized); unlock.disabled = !configured || authorized || lockedOut; }
  if (change) { change.classList.toggle('hidden', !authorized); change.disabled = !authorized; change.textContent = adminChangePinMode ? 'Save New PIN' : 'Change PIN'; }
  if (lock) { lock.classList.toggle('hidden', !authorized); lock.disabled = !authorized; }
  if (pin) pin.disabled = false;
  if (confirm) confirm.disabled = false;
  const pinLabel = document.querySelector('label[for="adminPin"]');
  const confirmLabel = document.querySelector('label[for="adminPinConfirm"]');
  if (pinLabel) pinLabel.textContent = authorized ? 'New Admin PIN' : 'Admin PIN';
  if (confirmLabel) confirmLabel.textContent = authorized ? 'Confirm New PIN' : 'Confirm PIN';
}

async function ensureAdminAccess(action = 'perform this operation') {
  const status = await refreshAdminStatus();
  if (status?.authorized && state.adminToken) return true;
  if (!status?.configured) { setMessage('Configure an Admin PIN in Privacy & Data Management before attempting to ' + action + '.', true); return false; }
  if (status?.lockedOut) { setMessage(status?.lockoutSeconds ? `Admin unlock temporarily locked. Try again in ${status.lockoutSeconds}s.` : 'Admin unlock temporarily locked.', true); return false; }
  const modal = $("adminPinModal"), input = $("adminPinModalInput"), message = $("adminPinModalMessage"), confirm = $("adminPinModalConfirm"), cancel = $("adminPinModalCancel");
  if (!modal || !input || !confirm || !cancel) { setMessage("Administrator authorization dialog is unavailable.", true); return false; }
  message.textContent = `Enter the 6-digit Admin PIN to ${action}.`;
  input.value = ''; input.disabled = false; input.readOnly = false; input.tabIndex = 0;
  modal.classList.remove('hidden'); modal.setAttribute('aria-hidden', 'false');
  return await new Promise((resolve) => {
    let settled = false;
    const focusInput = () => { if (settled) return; input.disabled=false; input.readOnly=false; try { input.focus({preventScroll:true}); } catch { input.focus(); } try { input.setSelectionRange(input.value.length,input.value.length); } catch {} };
    const closeModal = () => { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); document.removeEventListener('keydown',onDocumentKey,true); modal.removeEventListener('pointerdown',onModalPointerDown,true); input.removeEventListener('input',onInput); input.removeEventListener('keydown',onKey); confirm.removeEventListener('click',onConfirm); cancel.removeEventListener('click',onCancel); };
    const finish = async (approved) => { if (settled) return; settled=true; closeModal(); if (!approved) { resolve(false); return; } const pin=String(input.value||'').replace(/\D/g,'').slice(0,6); if(pin.length!==6){setMessage('Enter all 6 digits of the Admin PIN.',true); await refreshAdminStatus(); resolve(false); return;} const result=await window.RushIDAPI.unlockAdmin(pin); if(result?.ok){state.adminToken=result.token; await refreshAdminStatus(); setMessage(`Admin authorization granted for ${action}.`,false); logEvent('INFO','ADMIN','Admin authorization granted',{action}); resolve(true);}else{setMessage(result?.error||'Admin authorization failed.',true); await refreshAdminStatus(); resolve(false);} };
    const onConfirm=()=>finish(true), onCancel=()=>finish(false);
    const onInput=()=>{const digits=String(input.value||'').replace(/\D/g,'').slice(0,6); if(input.value!==digits) input.value=digits;};
    const onKey=(event)=>{if(event.key==='Enter'){event.preventDefault();onConfirm();}else if(event.key==='Escape'){event.preventDefault();onCancel();}};
    const onModalPointerDown=(event)=>{if(event.target===input||event.target===confirm||event.target===cancel)setTimeout(focusInput,0);};
    const onDocumentKey=(event)=>{if(settled||modal.classList.contains('hidden'))return; if(event.key==='Enter'){event.preventDefault();onConfirm();return;} if(event.key==='Escape'){event.preventDefault();onCancel();return;} if(/^\d$/.test(event.key)){if(document.activeElement!==input)focusInput();if(input.value.length<6){input.value+=event.key;input.dispatchEvent(new Event('input',{bubbles:true}));}event.preventDefault();}};
    confirm.addEventListener('click',onConfirm); cancel.addEventListener('click',onCancel); input.addEventListener('input',onInput); input.addEventListener('keydown',onKey); modal.addEventListener('pointerdown',onModalPointerDown,true); document.addEventListener('keydown',onDocumentKey,true);
    requestAnimationFrame(focusInput); setTimeout(focusInput,0); setTimeout(focusInput,50); setTimeout(focusInput,150);
  });
}

async function setupAdminPin() {
  const pin = String($("adminPin")?.value || '').trim();
  const confirmPin = String($("adminPinConfirm")?.value || '').trim();
  const result = await window.RushIDAPI.setupAdminPin(pin, confirmPin);
  if (result?.ok) {
    $("adminPin").value = '';
    $("adminPinConfirm").value = '';
    adminChangePinMode = false;
    setMessage('Admin PIN configured. Unlock it when protected privacy operations are needed.', false);
    logEvent('INFO', 'ADMIN', 'Admin PIN configured');
    await refreshAdminStatus();
  } else setMessage(result?.error || 'Could not configure Admin PIN.', true);
}

async function unlockAdmin() {
  const status = await refreshAdminStatus();
  if (!status?.configured) {
    setMessage('Configure an Admin PIN before unlocking the Admin session.', true);
    return;
  }
  if (status?.authorized && state.adminToken) {
    setMessage('Admin session is already unlocked.', false);
    return;
  }
  const granted = await ensureAdminAccess('unlock the Admin session');
  if (granted) {
    adminChangePinMode = false;
    $("adminPin").value = '';
    $("adminPinConfirm").value = '';
  }
}

async function changeAdminPin() {
  const status = await refreshAdminStatus();
  if (!status?.authorized || !state.adminToken) return;
  if (!adminChangePinMode) {
    adminChangePinMode = true;
    $("adminPin").value = '';
    $("adminPinConfirm").value = '';
    await refreshAdminStatus();
    try { $("adminPin").focus({ preventScroll: true }); } catch { $("adminPin").focus(); }
    return;
  }
  const pin = String($("adminPin")?.value || '').trim();
  const confirmPin = String($("adminPinConfirm")?.value || '').trim();
  const result = await window.RushIDAPI.changeAdminPin(state.adminToken, pin, confirmPin);
  if (result?.ok) {
    state.adminToken = result.token;
    $("adminPin").value = '';
    $("adminPinConfirm").value = '';
    adminChangePinMode = false;
    setMessage('Admin PIN changed successfully.', false);
    logEvent('INFO', 'ADMIN', 'Admin PIN changed');
    await refreshAdminStatus();
  } else setMessage(result?.error || 'Could not change Admin PIN.', true);
}

async function lockAdmin() {
  if (state.adminToken) await window.RushIDAPI.lockAdmin(state.adminToken);
  state.adminToken = null;
  adminChangePinMode = false;
  $("adminPin").value = '';
  $("adminPinConfirm").value = '';
  setMessage('Admin session locked.', false);
  logEvent('INFO', 'ADMIN', 'Admin session locked');
  await refreshAdminStatus();
}

async function loadPrivacySettings() {
  try {
    const result = await window.RushIDAPI.getPrivacySettings();
    const settings = result?.settings || { retentionDays: 90, autoCleanup: false };
    if ($("retentionDays")) $("retentionDays").value = String(settings.retentionDays || 0);
    if ($("autoRetention")) $("autoRetention").checked = settings.autoCleanup === true;
    updatePrivacyStatus(settings);
    await refreshAdminStatus();
  } catch (error) {
    if ($("privacyStatus")) $("privacyStatus").textContent = `Privacy settings unavailable: ${error.message || error}`;
  }
}

function updatePrivacyStatus(settings) {
  if (!$("privacyStatus")) return;
  const days = Number(settings?.retentionDays || 0);
  const label = days ? `${days} days` : 'manual cleanup only';
  $("privacyStatus").textContent = `Retention: ${label} · Automatic startup cleanup: ${settings?.autoCleanup ? 'ON' : 'OFF'}`;
}

async function savePrivacyPolicy() {
  if (!(await ensureAdminAccess('change the privacy policy'))) return;
  const settings = {
    retentionDays: Number($("retentionDays")?.value || 0),
    autoCleanup: !!$("autoRetention")?.checked
  };
  const result = await window.RushIDAPI.savePrivacySettings(settings, state.adminToken);
  if (result?.ok) {
    updatePrivacyStatus(result.settings);
    setMessage('Privacy policy saved.', false);
    logEvent('INFO', 'PRIVACY', 'Privacy retention policy saved', result.settings);
  } else {
    if (result?.code === 'ADMIN_REQUIRED') state.adminToken = null;
    setMessage(result?.error || 'Could not save privacy policy.', true);
    await refreshAdminStatus();
  }
}

async function runRetentionCleanupNow() {
  const days = Number($("retentionDays")?.value || 0);
  if (![30, 90, 180, 365].includes(days)) {
    setMessage('Choose a retention period before running cleanup.', true);
    return;
  }
  const confirmed = window.confirm(`Delete saved jobs and photo assets older than ${days} days? This cannot be undone.`);
  if (!confirmed) return;
  if (!(await ensureAdminAccess('run retention cleanup'))) return;
  const result = await window.RushIDAPI.runRetentionCleanup(days, state.adminToken);
  if (result?.ok) {
    setMessage(`Retention cleanup complete: ${result.jobsDeleted} job(s) and ${result.photoAssetsRemoved} photo asset(s) removed.`, false);
    logEvent('INFO', 'PRIVACY', 'Manual retention cleanup completed', result);
    searchHistory();
  } else {
    if (result?.code === 'ADMIN_REQUIRED') state.adminToken = null;
    setMessage(result?.error || 'Retention cleanup failed.', true);
    await refreshAdminStatus();
  }
}

function collectBackupRendererState() {
  const keys = [
    'rush-id-maker.package-presets.v1',
    'rush-id-maker.custom-id-templates.v1',
    'rush-id-maker:workflow-mode:v1',
    'rush-id-maker:last-layout:v1'
  ];
  const values = {};
  for (const key of keys) {
    try {
      const value = localStorage.getItem(key);
      if (value != null) values[key] = value;
    } catch {}
  }
  return values;
}

function formatBackupBytes(bytes) {
  const value = Math.max(0, Number(bytes || 0));
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

async function createLocalBackup() {
  if (!(await ensureAdminAccess('create a local backup'))) return;
  const status = $('backupStatus');
  if (status) status.textContent = 'Creating and verifying backup…';
  const result = await window.RushIDAPI.createLocalBackup(collectBackupRendererState(), state.adminToken);
  if (result?.ok) {
    if (status) status.textContent = `Backup created and verified: ${result.fileCount} file(s), ${formatBackupBytes(result.totalBytes)}. Folder: ${result.folderName || 'Rush-ID-Maker-Backup-…'}. Store it securely.`;
    setMessage('Local backup created and verified.', false);
    logEvent('INFO', 'BACKUP', 'Local managed-data backup created and verified', { fileCount: result.fileCount, totalBytes: result.totalBytes });
    return;
  }
  if (result?.canceled) {
    if (status) status.textContent = 'Backup creation canceled.';
    return;
  }
  if (result?.code === 'ADMIN_REQUIRED') state.adminToken = null;
  if (status) status.textContent = `Backup failed: ${result?.error || 'Unknown error'}`;
  setMessage(result?.error || 'Backup creation failed.', true);
  await refreshAdminStatus();
}

async function validateLocalBackup() {
  if (!(await ensureAdminAccess('validate a local backup'))) return;
  const status = $('backupStatus');
  if (status) status.textContent = 'Validating backup integrity…';
  const result = await window.RushIDAPI.validateLocalBackup(state.adminToken);
  if (result?.ok) {
    const versionText = result.exactVersionMatch ? `v${result.backupVersion}` : `v${result.backupVersion} (current v${result.currentVersion}; review before future restore)`;
    if (status) status.textContent = `Backup valid: ${result.fileCount} file(s), ${formatBackupBytes(result.totalBytes)}, ${versionText}.${result.selectionMode === 'parent-folder-single-backup' ? ` Resolved ${result.folderName} inside the selected parent folder.` : ''} Restore remains disabled until a separately accepted restore release.`;
    setMessage('Backup integrity validation passed.', false);
    logEvent('INFO', 'BACKUP', 'Backup integrity validation passed', { fileCount: result.fileCount, totalBytes: result.totalBytes, exactVersionMatch: result.exactVersionMatch });
    return;
  }
  if (result?.canceled) {
    if (status) status.textContent = 'Backup validation canceled.';
    return;
  }
  if (result?.code === 'ADMIN_REQUIRED') state.adminToken = null;
  if (status) status.textContent = `Backup validation failed: ${result?.error || 'Integrity check failed'}`;
  setMessage(result?.error || 'Backup validation failed.', true);
  await refreshAdminStatus();
}

$("setupAdminPin")?.addEventListener("click", setupAdminPin);
$("unlockAdmin")?.addEventListener("click", unlockAdmin);
$("changeAdminPin")?.addEventListener("click", changeAdminPin);
$("lockAdmin")?.addEventListener("click", lockAdmin);
$("savePrivacy")?.addEventListener("click", savePrivacyPolicy);
$("runRetention")?.addEventListener("click", runRetentionCleanupNow);
$("createBackup")?.addEventListener("click", createLocalBackup);
$("validateBackup")?.addEventListener("click", validateLocalBackup);

["customerName", "customerMobile", "customerReference"].forEach(id => {
  const input = $(id);
  input?.addEventListener("input", updateSessionCustomer);
  input?.addEventListener("change", flushCustomerMetadataPersistence);
  input?.addEventListener("blur", flushCustomerMetadataPersistence);
});

// Existing package/template changes invalidate only downstream steps, never the source photo.
["template", "photoOrientation"].forEach(id => $(id)?.addEventListener("change", () => {
  if (state.sourceImage) invalidateFrom(3);
  syncOrientationCards();
  updateWorkflowUI();
  renderPackageTemplateSummary();
}));
$("saveCustomTemplate")?.addEventListener("click", saveCustomIDTemplate);
$("newCustomTemplate")?.addEventListener("click", startNewCustomTemplate);
$("deleteCustomTemplate")?.addEventListener("click", deleteCustomIDTemplate);
["customTemplateWidth", "customTemplateHeight", "customTemplateUnit", "customTemplateName"].forEach(id => {
  $(id)?.addEventListener("input", () => {
    window.cancelAnimationFrame(window.__templatePreviewFrame || 0);
    window.__templatePreviewFrame = window.requestAnimationFrame(() => {
      const draft = getCustomTemplateDraft();
      if (draft) useSelectedTemplate();
            renderPackageTemplateSummary();
      updateWorkflowUI();
    });
  });
  $(id)?.addEventListener("change", () => { renderFramingWorkspace(); renderPackageTemplateSummary(); });
});
$("add")?.addEventListener("click", () => { invalidateFrom(3); setTimeout(updateWorkflowUI, 0); });
$("clear")?.addEventListener("click", () => { invalidateFrom(3); updateWorkflowUI(); });

$("historyRefresh")?.addEventListener("click", searchHistory);
$("historySearch")?.addEventListener("input", () => { clearTimeout(window.__historyTimer); window.__historyTimer = setTimeout(searchHistory, 180); });
populateTemplates();
useSelectedTemplate();
restoreLastLayoutPreferences();
syncEditorControls();
render();
logEvent("INFO", "APP", "Application renderer initialized");
logUiViewport("startup");
setWorkflowMode(workflow.mode);
searchHistory();
loadPrivacySettings();

syncOrientationCards();
syncBackgroundChoices();
resetFramingHistory();
renderPackageTemplateSummary();
initializePrinting();
updateWorkflowUI();
