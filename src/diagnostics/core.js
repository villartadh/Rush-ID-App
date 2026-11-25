(function(root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DiagnosticCore = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  function clean(value) {
    const seen = new WeakSet();
    try {
      const text = typeof value === "string" ? value : JSON.stringify(value, (key, item) => {
        if (/^(data|dataUrl|imageDataUrl|transparentImageDataUrl|password|pin|confirmPin|token|adminToken|secret|authorization)$/i.test(key)) return "[redacted]";
        if (item instanceof Error) return { message: item.message, stack: item.stack };
        if (typeof item === "bigint") return String(item);
        if (item && typeof item === "object") { if (seen.has(item)) return "[circular]"; seen.add(item); }
        return item;
      });
      return String(text ?? "").replace(/data:image\/[^\s"']+/gi, "[image data redacted]").replace(/[A-Za-z0-9+/=]{160,}/g, "[binary data redacted]").slice(0, 4000);
    } catch { return "[unserializable diagnostic value]"; }
  }
  function entry(level, category, message, meta, id) {
    level = String(level).toUpperCase();
    if (level === "SUCCESS") level = "INFO";
    if (!["INFO", "WARN", "ERROR", "DEBUG"].includes(level)) level = "INFO";
    return { id, timestamp: new Date().toISOString(), level, category: clean(category).slice(0, 60), message: clean(message), details: meta == null ? "" : clean(meta) };
  }
  function format(e) { return `[${e.timestamp}] ${e.level} ${e.category} ${e.message}${e.details ? " " + e.details : ""}`; }
  function buffer(limit = 5000) {
    let entries = [], ids = new Set();
    return {
      add(e) { if (!e || !e.id || ids.has(e.id)) return; ids.add(e.id); entries.push(e); entries.sort((a,b) => a.timestamp.localeCompare(b.timestamp) || String(a.id).localeCompare(String(b.id))); while(entries.length > limit) ids.delete(entries.shift().id); },
      clear() { entries = []; ids.clear(); },
      get entries() { return entries.slice(); },
      text() { return entries.map(format).join("\n"); }
    };
  }
  return { clean, entry, format, buffer };
});
