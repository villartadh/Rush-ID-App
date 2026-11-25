(() => {
  "use strict";

  const core = window.DiagnosticCore;
  const retained = core.buffer(5000); // Full sanitized technical evidence remains background-only.
  const bridge = window.RushDiagnostics;
  const $ = id => document.getElementById(id);
  const operatorRows = [];
  const operatorIds = new Set();
  const operatorIdOrder = [];
  const MAX_OPERATOR_ROWS = 80;
  const MAX_OPERATOR_IDS = 500;
  let localSequence = 0;
  let scheduled = false;

  const HIDDEN_INFO_CATEGORIES = new Set([
    "CONSOLE", "MAIN_CONSOLE", "PRELOAD", "MONITOR", "UI_VIEWPORT", "ACCESSIBILITY",
    "IPC_COMPUTE", "SECURITY", "MAIN", "DIAGNOSTIC", "TELEMETRY"
  ]);

  function friendlyProblem(category, level) {
    const key = String(category || "APP").toUpperCase();
    const warning = level === "WARN";
    if (/PRINT/.test(key)) return {
      title: warning ? "Check the print task" : "Print task needs attention",
      message: warning ? "Rush ID Maker found something to review before printing." : "Rush ID Maker could not complete the print task.",
      action: "Check the printer and print settings, then try again. If it continues, create a support report."
    };
    if (/PHOTO|IMAGE|DECODE|FILE/.test(key)) return {
      title: warning ? "Check the photo" : "Photo task needs attention",
      message: warning ? "The selected photo needs review before continuing." : "Rush ID Maker could not complete the photo task.",
      action: "Check the photo file and try again. If it continues, create a support report."
    };
    if (/BACKGROUND|MATT|FACE|FRAMING|GUIDE/.test(key)) return {
      title: warning ? "Check the photo result" : "Photo processing needs attention",
      message: warning ? "The photo result needs a quick review." : "Rush ID Maker could not complete this photo-processing step.",
      action: "Review the photo and retry the step. If it continues, create a support report."
    };
    if (/BACKUP/.test(key)) return {
      title: warning ? "Check the backup" : "Backup needs attention",
      message: warning ? "The backup task needs review." : "Rush ID Maker could not complete the backup task.",
      action: "Check the selected backup location and try again. If it continues, create a support report."
    };
    if (/ADMIN|PRIVACY|HISTORY|PERSISTENCE/.test(key)) return {
      title: warning ? "Check the saved information" : "Saving needs attention",
      message: warning ? "Some saved information needs review." : "Rush ID Maker could not complete a local data task.",
      action: "Try the action again. If it continues, create a support report."
    };
    if (/PRELOAD|IPC|SECURITY|APP|RENDER|CONSOLE|MONITOR/.test(key)) return {
      title: warning ? "Rush ID Maker needs a quick check" : "Rush ID Maker needs attention",
      message: warning ? "A background check found something that may need attention." : "Rush ID Maker encountered a problem while running.",
      action: "Try the action again. If the problem continues, create a support report."
    };
    return {
      title: warning ? "Check needed" : "Action needed",
      message: warning ? "Rush ID Maker found something to review." : "Rush ID Maker encountered a problem.",
      action: "Try the action again. If the problem continues, create a support report."
    };
  }

  function friendlyEvent(e) {
    const level = String(e?.level || "INFO").toUpperCase();
    const category = String(e?.category || "APP").toUpperCase();
    const message = String(e?.message || "");

    if (level === "DEBUG") return null;
    if (level === "ERROR" || level === "WARN") {
      const problem = friendlyProblem(category, level);
      return { ...problem, id: e.id, timestamp: e.timestamp, level, state: level === "ERROR" ? "error" : "warning" };
    }

    if (HIDDEN_INFO_CATEGORIES.has(category)) {
      if (/Diagnostic bridge unavailable/i.test(message)) {
        return {
          id: e.id, timestamp: e.timestamp, level: "WARN", state: "warning",
          title: "Support capture needs attention",
          message: "Background support capture is temporarily unavailable.",
          action: "You can continue working. If this remains unavailable, restart Rush ID Maker and create a support report if needed."
        };
      }
      return null;
    }

    if (/Native dialog canceled/i.test(message)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Photo selection canceled", message: "Your current work was kept.", action: "No action needed."
    };
    if (/Photo workspace updated|Photo loaded|Photo selected/i.test(message) || category === "PHOTO") return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Photo ready", message: "The photo task was updated successfully.", action: "Continue when you are ready."
    };
    if (/Quality CHECK confirmation opened/i.test(message)) return {
      id: e.id, timestamp: e.timestamp, level: "WARN", state: "warning",
      title: "Framing review needed", message: "The current framing needs a quick review before continuing.", action: "Review the frame, then return to framing or continue intentionally."
    };
    if (/Quality CHECK continuation canceled/i.test(message)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Returned to framing", message: "The photo is ready for another framing adjustment.", action: "Adjust the frame, then continue."
    };
    if (/Quality CHECK override accepted/i.test(message)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Framing review accepted", message: "The operator intentionally accepted the framing result.", action: "Continue to the next step."
    };
    if (/FRAMING|GUIDES/.test(category)) return {
      id: e.id, timestamp: e.timestamp, level, state: "working",
      title: "Framing updated", message: "The photo framing was updated.", action: "Review the photo and continue when ready."
    };
    if (/BACKGROUND|MATT|FACE/.test(category)) return {
      id: e.id, timestamp: e.timestamp, level, state: "working",
      title: "Photo processing updated", message: "The photo-processing task is progressing normally.", action: "Wait for the step to finish, then review the result."
    };
    if (/PACKAGE|LAYOUT|PREVIEW/.test(category)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Package updated", message: "The ID-photo package or preview was updated.", action: "Review the layout and continue when ready."
    };
    if (/PRINT/.test(category)) {
      // Raster generation is support telemetry. It is used by previews and print preparation,
      // so it must never become the authoritative operator-facing print state.
      if (/raster preparation started/i.test(message)) return null;
      const ready = /submitted|complete|ready|success/i.test(message);
      const preparing = /submission started|print job started|calibration print started/i.test(message);
      // Unknown informational PRINT events remain in retained technical evidence only.
      if (!ready && !preparing) return null;
      return {
        id: e.id, timestamp: e.timestamp, level, state: ready ? "ready" : "working",
        title: ready ? "Print task ready" : "Preparing print task",
        message: ready ? "The print task completed its current step." : "Rush ID Maker is preparing the print task.",
        action: ready ? "No action needed unless the printer reports a problem." : "Wait for the print step to finish."
      };
    }
    if (/BACKUP/.test(category)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: /valid|verified/i.test(message) ? "Backup verified" : "Backup task updated",
      message: /valid|verified/i.test(message) ? "The selected backup passed its integrity check." : "The backup task was updated successfully.",
      action: "No action needed."
    };
    if (/ADMIN|PRIVACY/.test(category)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Settings updated", message: "The administration or privacy task was updated.", action: "No action needed."
    };
    if (/HISTORY|PERSISTENCE|VAULT/.test(category)) return {
      id: e.id, timestamp: e.timestamp, level, state: "ready",
      title: "Work saved", message: "Rush ID Maker saved the current local work information.", action: "No action needed."
    };
    return null;
  }

  function operatorSignature(item) {
    return [item?.level, item?.state, item?.title, item?.message, item?.action].map(value => String(value || "")).join("\u241f");
  }

  function rememberOperatorId(id) {
    if (!id || operatorIds.has(id)) return false;
    operatorIds.add(id);
    operatorIdOrder.push(id);
    while (operatorIdOrder.length > MAX_OPERATOR_IDS) {
      operatorIds.delete(operatorIdOrder.shift());
    }
    return true;
  }

  function addOperator(item) {
    if (!item || !rememberOperatorId(item.id)) return;
    const latest = operatorRows.at(-1);
    const routineInfo = item.level === "INFO" && (item.state === "ready" || item.state === "working");
    if (routineInfo && latest && latest.level === "INFO" && operatorSignature(latest) === operatorSignature(item)) {
      latest.timestamp = item.timestamp || latest.timestamp;
      latest.id = item.id;
      return;
    }
    operatorRows.push(item);
    while (operatorRows.length > MAX_OPERATOR_ROWS) operatorRows.shift();
  }

  function resetOperatorView() {
    operatorRows.splice(0, operatorRows.length);
    operatorIds.clear();
    operatorIdOrder.splice(0, operatorIdOrder.length);
  }

  function displayTime(timestamp) {
    try {
      return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch { return ""; }
  }

  function currentOperatorState() {
    const latest = operatorRows.at(-1);
    if (!latest) return {
      state: "ready", title: "Ready", message: "Rush ID Maker is ready.", action: "No action needed."
    };
    return latest;
  }

  function summaryText() {
    const current = currentOperatorState();
    const recent = operatorRows.slice(-12);
    return [
      "Rush ID Maker Status Summary",
      `Generated: ${new Date().toISOString()}`,
      "",
      `Current status: ${current.title}`,
      `What is happening: ${current.message}`,
      `What you should do: ${current.action}`,
      "",
      "Recent activity:",
      ...(recent.length ? recent.map(item => `- ${displayTime(item.timestamp)} — ${item.title}: ${item.message}`) : ["- No operator-facing issues or updates to show."]),
      "",
      "Technical diagnostic details are intentionally excluded from this summary.",
      "Full sanitized technical evidence is retained in the background for archived support reports."
    ].join("\n");
  }

  function render() {
    scheduled = false;
    const el = $("diagnosticConsole");
    if (!el) return;
    const oldScroll = el.scrollTop;
    const rows = operatorRows.slice(-30).map(item => {
      const row = document.createElement("div");
      row.className = `monitorLine severity-${item.level}`;
      const time = document.createElement("span");
      time.className = "monitorTime";
      time.textContent = displayTime(item.timestamp);
      const text = document.createElement("span");
      text.textContent = `${item.title} — ${item.message}`;
      row.appendChild(time);
      row.appendChild(text);
      return row;
    });
    if (!rows.length) {
      const row = document.createElement("div");
      row.className = "monitorLine";
      row.textContent = "No issues need your attention.";
      rows.push(row);
    }
    el.replaceChildren(...rows);
    el.scrollTop = rows.length ? el.scrollHeight : oldScroll;

    const current = currentOperatorState();
    $("monitorStatusTitle").textContent = current.title;
    $("monitorStatusMessage").textContent = current.message;
    $("monitorNextAction").textContent = current.action;
    const badge = $("monitorCount");
    badge.textContent = current.state === "error" ? "Action needed" : current.state === "warning" ? "Check needed" : current.state === "working" ? "Working" : "Ready";
    badge.className = `monitorState monitorState-${current.state}`;
  }

  function scheduleRender() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(render, 80);
  }

  function accept(e) {
    retained.add(e);
    addOperator(friendlyEvent(e));
    scheduleRender();
  }

  function local(level, category, message, meta) {
    accept(core.entry(level, category, message, meta, `local-${Date.now()}-${++localSequence}`));
  }

  function emit(level, category, message, meta) {
    const e = core.entry(level, category, message, meta);
    if (!bridge) { local(e.level, e.category, e.message, e.details); return; }
    try {
      bridge.log({ level: e.level, category: e.category, message: e.message, meta: e.details || null })
        .catch(error => { local(e.level, e.category, e.message, e.details); local("ERROR", "MONITOR", "Log IPC failed", error); });
    } catch (error) {
      local(e.level, e.category, e.message, e.details);
      local("ERROR", "MONITOR", "Log IPC failed", error);
    }
  }

  window.DiagnosticMonitor = { emit };

  for (const [method, level] of Object.entries({ log: "INFO", info: "INFO", warn: "WARN", error: "ERROR", debug: "DEBUG" })) {
    const original = console[method].bind(console);
    console[method] = (...args) => { emit(level, "CONSOLE", args.map(core.clean).join(" ")); original(...args); };
  }
  window.addEventListener("error", event => emit("ERROR", "RENDER", "Unhandled renderer error", { message: event.message, stack: event.error?.stack, source: event.filename, line: event.lineno, column: event.colno }));
  window.addEventListener("unhandledrejection", event => emit("ERROR", "RENDER", "Unhandled promise rejection", event.reason));

  function syncMonitorLayoutState() {
    const bodyHidden = Boolean($("monitorBody")?.hidden);
    const activityOpen = Boolean($("operatorActivityDetails")?.open);
    document.body.classList.toggle("monitorCollapsed", bodyHidden);
    document.body.classList.toggle("monitorActivityExpanded", !bodyHidden && activityOpen);
  }

  $("toggleDiagnostics").onclick = () => {
    const hidden = !$("monitorBody").hidden;
    $("monitorBody").hidden = hidden;
    $("toggleDiagnostics").textContent = hidden ? "Show status" : "Hide status";
    $("toggleDiagnostics").setAttribute("aria-expanded", String(!hidden));
    syncMonitorLayoutState();
  };

  const operatorActivityDetails = $("operatorActivityDetails");
  if (operatorActivityDetails?.addEventListener) {
    operatorActivityDetails.addEventListener("toggle", syncMonitorLayoutState);
  }
  syncMonitorLayoutState();

  async function action(task, success) {
    try {
      if (!bridge) throw new Error("Support bridge unavailable");
      const result = await task();
      if (result?.canceled) { $("diagnosticPath").textContent = "Save canceled."; return; }
      if (!result?.ok) throw new Error(result?.error || "Operation failed");
      $("diagnosticPath").textContent = success;
    } catch (error) {
      $("diagnosticPath").textContent = "The support action could not be completed.";
      local("ERROR", "MONITOR", "Monitor action failed", error);
    }
  }

  $("clearDiagnostics").onclick = async () => {
    resetOperatorView();
    render();
    $("diagnosticPath").textContent = "Status view cleared. Background support evidence was kept.";
    emit("INFO", "MONITOR", "Operator status view cleared; technical evidence retained");
  };
  $("copyDiagnostics").onclick = () => action(() => bridge.copy(summaryText()), "Plain-language status summary copied.");
  $("saveDiagnostics").onclick = () => action(() => bridge.save(summaryText()), "Plain-language status summary saved.");

  if (bridge) {
    const unsubscribe = bridge.subscribe(accept);
    window.addEventListener("beforeunload", unsubscribe, { once: true });
    bridge.snapshot().then(entries => {
      entries.forEach(accept);
      $("diagnosticPath").textContent = "Background support capture is active. Technical details are kept for archived reports.";
    }).catch(error => local("ERROR", "MONITOR", "Snapshot failed", error));
  } else {
    local("ERROR", "MONITOR", "Diagnostic bridge unavailable; local capture remains active");
    $("diagnosticPath").textContent = "Background support capture needs attention.";
  }

  render();
  emit("INFO", "APP", "Diagnostic Monitor initialized before application renderer");
})();
